const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
function observe(){
 const request=window.requestAnimationFrame.bind(window);
 const rows=window.__waitRows=[];
 let last;
 window.requestAnimationFrame=fn=>request(function(ts){
  const probe=window.__countyRenderCostProbe;
  if(!probe?.collect)return fn.call(this,ts);
  const index=probe.records.length,start=performance.now();
  const result=fn.call(this,ts),end=performance.now();
  if(probe.records.length!==index+1)return result;
  const row={index,start,end,callbackMs:end-start,gapMs:last===undefined?null:start-last};
  last=end;rows.push(row);
  const gl=document.querySelector('#world > canvas').getContext('webgl2');
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!sync){row.status='no-sync';return result}
  const inserted=performance.now();
  gl.flush();row.flushMs=performance.now()-inserted;
  row.status='pending';row.polls=0;
  function poll(){
   const status=gl.clientWaitSync(sync,0,0),elapsed=performance.now()-inserted;
   row.polls++;
   if(status===gl.TIMEOUT_EXPIRED&&elapsed<30000){setTimeout(poll,16);return}
   row.status=status===gl.TIMEOUT_EXPIRED?'timeout':status===gl.WAIT_FAILED?'failed':'signaled';
   if(row.status==='signaled')row.observedWithinMs=elapsed;
   gl.deleteSync(sync);
  }
  setTimeout(poll,0);
  return result;
 });
}
(async()=>{
 const {installFixedSceneClock}=await import('../scripts/qa-simulation-clock-v596.mjs');
 const {captureRenderCost}=await import('../scripts/qa-render-cost-v596.mjs');
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const sha={8365:'21b75f7f6dc76e8db6d8c2a29720272bfa01f92e',8366:'421623caa0c93f746208163d5a814ff790c0f7bf'};
 try{
  for(const [i,port] of [8365,8366,8366,8365].entries()){
   const path='audit/wait/'+i;
   if(fs.existsSync(path+'.json')){
    const old=JSON.parse(fs.readFileSync(path+'.json'));assert.equal(old.sha,sha[port]);assert.equal(old.browser,b.version());continue;
   }
   const viewport={width:390,height:844},p=await b.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript('('+installFixedSceneClock.toString()+')();('+observe.toString()+')();');
   await p.goto('http://127.0.0.1:'+port+'/?v=v596-native&mode=qa&perfOptimize=1&perfProfile=1',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.querySelector('#world')?.dataset.previewStatus==='ready',null,{timeout:200000});
   await p.locator('#overview').evaluate(el=>el.click());
   await p.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(el=>{el.click();delete document.querySelector('#world').dataset.renderPerformance});
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#world').dataset.renderPerformance||'null')?.samples>=12,null,{timeout:160000});
   const cost=await captureRenderCost(p,{frames:12});
   assert.ok(cost.available,cost.error);
   await p.waitForFunction(()=>window.__waitRows.every(r=>r.status!=='pending'),null,{timeout:60000});
   const data=await p.locator('#world').evaluate(el=>{
    const c=el.querySelector('canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {rows:window.__waitRows,size:[c.width,c.height],renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),camera:el.dataset.cameraPosition,perf:JSON.parse(el.dataset.renderPerformance),profile:JSON.parse(el.dataset.renderLayerProfile),trunks:JSON.parse(el.dataset.trunkBatch)};
   });
   assert.equal(data.rows.length,12);assert.equal(data.perf.tier,'LOW_MOBILE');
   assert.equal(data.trunks.saved,64);assert.deepEqual(errors,[]);
   await p.screenshot({path:path+'.png',timeout:120000});
   fs.writeFileSync(path+'.tmp',JSON.stringify({sha:sha[port],browser:b.version(),viewport,utc:new Date().toISOString(),cost,...data},null,2));
   fs.renameSync(path+'.tmp',path+'.json');
   console.log(i,cost.capabilities,data.rows[1]);await p.close();
  }
 }finally{await b.close()}
})();
