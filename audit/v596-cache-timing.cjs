const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {installFixedSceneClock}=await import(process.cwd()+'/scripts/qa-simulation-clock-v596.mjs');
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const fileName='audit/cache/timing.json';
  const results=fs.existsSync(fileName)?JSON.parse(fs.readFileSync(fileName)):[],resume=results.length;
  const sha={8363:'21b75f7f6dc76e8db6d8c2a29720272bfa01f92e',8364:'421623caa0c93f746208163d5a814ff790c0f7bf'};
  let step=0;
  for(const [width,port] of [[1280,8363],[1280,8364],[390,8364],[390,8363],[1280,8364],[1280,8363],[390,8363],[390,8364]]){
   if(step++<resume){
    const r=results[step-1];assert.equal(r.sha,sha[port]);assert.equal(r.viewport.width,width);
    assert.equal(r.browser,b.version());assert.equal(r.perf.samples,60);continue;
   }
   const viewport={width,height:width===390?844:800},page=await b.newPage({viewport,isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(installFixedSceneClock);
   await page.goto('http://127.0.0.1:'+port+'/?v=v596-native&mode=qa&perfOptimize=1&perfProfile=0',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('#world')?.dataset.previewStatus==='ready',null,{timeout:200000});
   await page.locator('#overview').evaluate(el=>el.click());
   for(const min of [30,60]){
    await page.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(button=>{button.click();delete document.querySelector('#world').dataset.renderPerformance});
    await page.waitForFunction(n=>JSON.parse(document.querySelector('#world').dataset.renderPerformance||'null')?.samples>=n,min,{timeout:360000});
   }
   const data=await page.locator('#world').evaluate(el=>{
    const c=el.querySelector('canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {renderer:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),size:[c.width,c.height],camera:el.dataset.cameraPosition,focus:el.dataset.cameraFocus,trunks:el.dataset.trunkBatch,perf:JSON.parse(el.dataset.renderPerformance)};
   });
   assert.deepEqual(errors,[]);assert.ok(data.perf.manual&&data.perf.tier==='LOW_MOBILE'&&data.perf.samples>=60);
   assert.equal(data.perf.drawCalls,1511);
   if(results.length<4){
    const file='audit/cache/view-'+width+'-'+port;
    await page.screenshot({path:file+'-overview.png',timeout:120000});
    await page.locator('#station-530977645-view').evaluate(el=>el.click());
    await page.waitForFunction(()=>JSON.parse(document.querySelector('#world').dataset.trunkBatch).saved===0,null,{timeout:90000});
    await page.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(button=>{button.click();delete document.querySelector('#world').dataset.renderPerformance});
    await page.waitForFunction(()=>JSON.parse(document.querySelector('#world').dataset.renderPerformance||'null')?.samples>=6,null,{timeout:120000});
    data.station=await page.locator('#world').evaluate(e=>({camera:e.dataset.cameraPosition,perf:JSON.parse(e.dataset.renderPerformance),trunks:e.dataset.trunkBatch}));
    await page.screenshot({path:file+'-station.png',timeout:120000});
   }
   assert.deepEqual(errors,[]);
   results.push({sha:sha[port],utc:new Date().toISOString(),viewport,port,browser:b.version(),...data});console.log(width,port,data.perf.drawCalls,data.perf.fps,data.perf.averageFrameMs,data.perf.p95FrameMs);
   fs.writeFileSync(fileName+'.tmp',JSON.stringify(results,null,2));fs.renameSync(fileName+'.tmp',fileName);await page.close();
  }
 }finally{await b.close()}
})();
