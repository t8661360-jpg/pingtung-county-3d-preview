// Optional diagnostic-only timings. Never install this in the profile=0 timing context.
// CPU spans include their own measurement overhead. GPU elapsed is an asynchronous
// timer-query result, when supported; it is not a physical-device FPS claim.
export async function captureRenderCost(page,{frames=5}={}){
 try{
  await page.evaluate(async()=>{
   if(window.__countyRenderCostProbe)return;
   const T=await import('three');
   const updateDescriptor=Object.getOwnPropertyDescriptor(T.Scene.prototype,'updateMatrixWorld');
   const originalUpdate=T.Scene.prototype.updateMatrixWorld;
   const probe=window.__countyRenderCostProbe={ready:false,collect:false,records:[],pending:[],current:null};
   // The culling plan owns scene.onAfterRender. Discover the scene at its
   // ordinary world update, then wrap and restore that actual callback once.
   T.Scene.prototype.updateMatrixWorld=function(...updateArgs){
    if(updateDescriptor)Object.defineProperty(T.Scene.prototype,'updateMatrixWorld',updateDescriptor);else delete T.Scene.prototype.updateMatrixWorld;
    const updated=originalUpdate.apply(this,updateArgs);
    const descriptor=Object.getOwnPropertyDescriptor(this,'onAfterRender'),originalAfter=this.onAfterRender;
    this.onAfterRender=function(renderer,scene,camera,...rest){
    if(descriptor)Object.defineProperty(this,'onAfterRender',descriptor);else delete this.onAfterRender;
    const result=originalAfter.call(this,renderer,scene,camera,...rest);
    if(renderer.domElement!==document.querySelector('#world > canvas'))return result;
    const gl=renderer.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const originalRender=renderer.render,originalBatch=T.BatchedMesh.prototype.onBeforeRender;
    probe.capabilities={webgl2:typeof gl.createQuery==='function',gpuTimer:Boolean(timer&&gl.createQuery),renderer:gl.getParameter(gl.RENDERER)};
    T.BatchedMesh.prototype.onBeforeRender=function(...args){
     if(!probe.current)return originalBatch.apply(this,args);
     const start=performance.now();try{return originalBatch.apply(this,args);}finally{probe.current.threeBatchPrepareCpuMs+=performance.now()-start;}
    };
    scene.traverse(object=>{
     if(!object.isBatchedMesh)return;const original=object.onBeforeRender;
     object.onBeforeRender=function(...args){
      if(!probe.current)return original.apply(this,args);
      const start=performance.now();try{return original.apply(this,args);}finally{probe.current.batchOnBeforeRenderCpuMs+=performance.now()-start;probe.current.batchCallbacks++;}
     };
    });
    const poll=()=>{
     if(!timer)return;
     const disjoint=Boolean(gl.getParameter(timer.GPU_DISJOINT_EXT));
     for(const pending of probe.pending){
      if(pending.done)continue;
      if(disjoint){pending.record.gpuStatus='disjoint';gl.deleteQuery(pending.query);pending.done=true;continue;}
      if(gl.getQueryParameter(pending.query,gl.QUERY_RESULT_AVAILABLE)){
       pending.record.gpuElapsedMs=gl.getQueryParameter(pending.query,gl.QUERY_RESULT)/1e6;
       pending.record.gpuStatus='available';gl.deleteQuery(pending.query);pending.done=true;
      }
     }
    };
    renderer.render=function(...args){
     poll();
     if(!probe.collect||args[0]!==scene)return originalRender.apply(this,args);
     const record={cpuRenderMs:null,batchOnBeforeRenderCpuMs:0,threeBatchPrepareCpuMs:0,customBatchCullEstimatedCpuMs:null,batchCallbacks:0,gpuElapsedMs:null,gpuStatus:probe.capabilities.gpuTimer?'pending':'unsupported'};
     let query=null;
     if(timer&&gl.createQuery&&!gl.getQuery(timer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
      query=gl.createQuery();gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
     }else if(timer)record.gpuStatus='another-query-active';
     probe.current=record;const start=performance.now();
     try{return originalRender.apply(this,args);}
     finally{
      record.cpuRenderMs=performance.now()-start;
      record.customBatchCullEstimatedCpuMs=Math.max(0,record.batchOnBeforeRenderCpuMs-record.threeBatchPrepareCpuMs);
      record.nativeMain={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
      probe.current=null;
      if(query){gl.endQuery(timer.TIME_ELAPSED_EXT);probe.pending.push({query,record,done:false});}
      probe.records.push(record);if(probe.records.length>=probe.requested)probe.collect=false;
     }
    };
    probe.start=count=>{probe.requested=count;probe.records=[];probe.collect=true;};
    probe.result=async()=>{
     for(let i=0;i<12&&probe.pending.some(p=>!p.done);i++){await new Promise(requestAnimationFrame);poll();}
     for(const pending of probe.pending)if(!pending.done){pending.record.gpuStatus='not-ready';gl.deleteQuery(pending.query);pending.done=true;}
     probe.pending=[];
     return {available:true,diagnosticOnly:true,capabilities:probe.capabilities,frames:probe.records,note:'CPU spans include profiler overhead and nested batch timers. customBatchCullEstimatedCpuMs is inclusive batch callbacks minus Three preparation, not an independent production timer. GPU elapsed may include idle gaps between submitted commands; unavailable or disjoint queries are not converted to CPU estimates.'};
    };
    probe.ready=true;return result;
    };
    return updated;
   };
  });
  await page.waitForFunction(()=>window.__countyRenderCostProbe?.ready,null,{timeout:30000});
  await page.evaluate(count=>window.__countyRenderCostProbe.start(count),frames);
  await page.waitForFunction(count=>window.__countyRenderCostProbe?.records.length>=count,frames,{timeout:60000});
  return await page.evaluate(()=>window.__countyRenderCostProbe.result());
 }catch(error){return {available:false,diagnosticOnly:true,error:String(error),note:'No CPU/GPU attribution is claimed when this optional diagnostic cannot be collected.'};}
}
