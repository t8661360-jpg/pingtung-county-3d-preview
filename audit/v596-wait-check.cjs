const assert=require('node:assert/strict'),fs=require('node:fs');
const a='21b75f7f6dc76e8db6d8c2a29720272bfa01f92e',b='421623caa0c93f746208163d5a814ff790c0f7bf';
const data=[0,1,2,3].map(i=>require('./wait/'+i+'.json'));
function stats(xs){
 if(!xs.length)return null;
 xs.forEach(x=>assert.ok(Number.isFinite(x)&&x>=0));
 xs.sort((a,b)=>a-b);
 const n=xs.length,round=x=>+x.toFixed(2);
 return {n,mean:round(xs.reduce((s,x)=>s+x,0)/n),median:round((xs[Math.floor(n/2)]+xs[Math.floor((n-1)/2)])/2),max:round(xs[n-1])};
}
const summary=data.map((d,i)=>{
 assert.equal(d.sha,[a,b,b,a][i]);
 assert.match(d.renderer,/SwiftShader/);
 for(const key of ['browser','renderer','size','camera','viewport'])assert.deepEqual(d[key],data[0][key]);
 assert.deepEqual(d.viewport,{width:390,height:844});
 assert.equal(d.perf.tier,'LOW_MOBILE');
 assert.equal(d.trunks.saved,64);
 assert.equal(d.perf.viewportDpr,0.7);
 assert.deepEqual(d.size,[273,590]);
 assert.equal(d.camera,'72.95,681.48,340.54');
 for(const [key,expected] of [['main',[1511,1320390]],['other',[157,50924]]]){
  assert.deepEqual(['calls','triangles'].map(k=>Object.values(d.profile[key]).reduce((sum,x)=>sum+x[k],0)),expected);
 }
 const f=d.cost.frames,r=d.rows;
 assert.equal(f.length,12);assert.equal(r.length,12);
 const statuses={};
 r.forEach((row,j)=>{
  assert.equal(row.index,j);
  assert.equal(row.status,'signaled');
  assert.equal(row.callbackMs,row.end-row.start);
  assert.equal(row.gapMs,j?row.start-r[j-1].end:null);
  const frame=f[j];
  assert.ok(frame.cpuRenderMs<=row.callbackMs);
  assert.deepEqual(frame.nativeMain,data[0].cost.frames[0].nativeMain);
  assert.deepEqual(frame.nativeMain,{calls:1511,triangles:1320390});
  statuses[frame.gpuStatus]=(statuses[frame.gpuStatus]||0)+1;
  if(frame.gpuStatus!=='available')assert.equal(frame.gpuElapsedMs,null);
 });
 const intervals=r.slice(1).map((x,k)=>x.start-r[k].start);
 const gaps=r.slice(1).map(x=>x.gapMs);
 // Same nine intervals for each lag. Diagnostic only, no attribution.
 const lagMAE=[0,1,2].map(lag=>stats(intervals.slice(2).flatMap((interval,j)=>{
  const frame=f[j+2-lag];
  return frame.gpuStatus==='available'?[Math.abs(interval-frame.gpuElapsedMs)]:[];
 }))?.mean);
 return {lagMAE,sha:d.sha,utc:d.utc,interval:stats(intervals),callback:stats(r.slice(0,-1).map(x=>x.callbackMs)),
  render:stats(f.slice(0,-1).map(x=>x.cpuRenderMs)),gap:stats(gaps),
  flush:stats(r.map(x=>x.flushMs)),observedWithin:stats(r.map(x=>x.observedWithinMs)),
  statuses,query:stats(f.filter(x=>x.gpuStatus==='available').map(x=>x.gpuElapsedMs))};
});
fs.writeFileSync(__dirname+'/wait/summary.json',JSON.stringify(summary,null,2)+'\n');
console.table(summary.map(x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v?.mean??v]))));
