const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const git=(...args)=>require('node:child_process').execFileSync('git',args,{encoding:'utf8'}).trim();
(async()=>{
 const {installFixedSceneClock}=await import('../scripts/qa-simulation-clock-v596.mjs');
 const runtime=git('rev-parse','HEAD:scenic-v30'),head=git('rev-parse','HEAD');
 assert.equal(git('status','--porcelain','--','scenic-v30','index.html','scripts/qa-simulation-clock-v596.mjs'),'');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 for(const width of [1280,390]){
  const viewport={width,height:width===390?844:800};
  const p=await b.newPage({viewport,isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await p.addInitScript(installFixedSceneClock);
  await p.goto('http://127.0.0.1:8358/?v=v596-native&mode=qa&perfOptimize=1&perfProfile=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#world')?.dataset.previewStatus==='ready',null,{timeout:250000});
  await p.locator('#overview').evaluate(el=>el.click());
  await p.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(el=>{el.click();delete document.querySelector('#world').dataset.renderPerformance});
  await p.waitForFunction(()=>JSON.parse(document.querySelector('#world').dataset.renderPerformance||'null')?.samples>=6,null,{timeout:180000});
  console.log('sampling',width);const data=await p.evaluate(async()=>{
   const T=await import('three'),host=document.querySelector('#world');
   const update=T.Scene.prototype.updateMatrixWorld;
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('no scene sample')),60000);
    T.Scene.prototype.updateMatrixWorld=function(...params){
     const result=update.apply(this,params);
     if(this.children.length<10)return result;
     T.Scene.prototype.updateMatrixWorld=update;
     const before=this.onBeforeRender,after=this.onAfterRender;
     this.onBeforeRender=function(renderer,scene,cam,...args){
     before.call(this,renderer,scene,cam,...args);
     if(!host.contains(renderer.domElement)||!cam.isPerspectiveCamera)return;
     scene.onBeforeRender=before;
     const original=renderer.renderBufferDirect;
     const groups=new Map(),materials=new Map(),geometries=new Map();
     const number=(map,x)=>{if(!map.has(x))map.set(x,map.size);return map.get(x)};
     renderer.renderBufferDirect=function(camera,s,g,m,o,group){
      const r=this.info.render,c=r.calls,t=r.triangles;
      const result=original.call(this,camera,s,g,m,o,group);
      if(r.calls>c){
       let parent=o;while(parent&&!parent.name)parent=parent.parent;
       const key=[cam===camera?'main':'other',parent?.name||'',o.type,g.type,m.type,m.color?.getHexString(),m.transparent,m.side,o.castShadow,o.receiveShadow,!!m.map];
       const id=JSON.stringify(key);
       if(!groups.has(id))groups.set(id,{key,calls:0,triangles:0,materials:new Set(),geometries:new Set()});
       const row=groups.get(id);row.calls+=r.calls-c;row.triangles+=r.triangles-t;
       row.materials.add(number(materials,m));row.geometries.add(number(geometries,g));
      }
      return result;
     };
     scene.onAfterRender=function(...a){
      after.apply(this,a);
      if(this!==scene)return;
      scene.onAfterRender=after;
      renderer.renderBufferDirect=original;
      const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      const native={...renderer.info.render},rows=[...groups.values()].map(r=>({...r,materials:r.materials.size,geometries:r.geometries.size})).sort((a,b)=>b.calls-a.calls);
      queueMicrotask(()=>resolve({native,rows,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),camera:cam.position.toArray(),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],profile:JSON.parse(host.dataset.renderLayerProfile),perf:JSON.parse(host.dataset.renderPerformance),lod:host.dataset.platformLightDetail}));
     };
    };
     return result;
    };
   });
  });
  const totals={};
  for(const pass of ['main','other']){
   totals[pass]={};
   for(const field of ['calls','triangles']){
    const sum=rows=>rows.reduce((n,r)=>n+r[field],0);
    const value=sum(data.rows.filter(r=>r.key[0]===pass));
    assert.equal(value,sum(Object.values(data.profile[pass])));
    if(pass==='main')assert.equal(value,data.native[field]);
    totals[pass][field]=value;
   }
  }
  assert.deepEqual(errors,[]);assert.equal(data.lod,'subpixel');assert.equal(data.perf.tier,'LOW_MOBILE');
  assert.equal(data.native.calls,data.perf.drawCalls);assert.equal(data.native.triangles,data.perf.triangles);
  const file='audit/v596-draw-'+width;
  console.log('validated',totals);await p.screenshot({path:file+'.png',timeout:120000});
  fs.writeFileSync(file+'.json',JSON.stringify({head,runtime,viewport,browser:b.version(),totals,...data},null,1));
  console.log(width,totals);await p.close();
 }
 }finally{await b.close()}
})();
