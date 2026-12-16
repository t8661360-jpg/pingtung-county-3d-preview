const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {installFixedSceneClock}=await import(process.cwd()+'/scripts/qa-simulation-clock-v596.mjs');
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const results=[];
  for(const [width,port] of [[1280,8361],[1280,8362],[390,8362],[390,8361]]){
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
   results.push({viewport,port,browser:b.version(),...data});console.log(width,port,data.perf.drawCalls,data.perf.fps,data.perf.averageFrameMs,data.perf.p95FrameMs);
   fs.writeFileSync('timing57.json',JSON.stringify(results,null,2));await page.close();
  }
 }finally{await b.close()}
})();
