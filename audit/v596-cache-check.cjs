const assert=require('node:assert/strict');
const samples=require('./cache/timing.json');
const before='21b75f7f6dc76e8db6d8c2a29720272bfa01f92e',after='421623caa0c93f746208163d5a814ff790c0f7bf';
const pairs=[[0,1],[3,2],[5,4],[6,7]];
assert.equal(samples.length,8);
const report=[];
for(const [i,j] of pairs){
 const a=samples[i],b=samples[j];
 assert.deepEqual([a.sha,b.sha,a.port,b.port],[before,after,8363,8364]);
 assert.equal(a.viewport.width,i===0||i===5?1280:390);
 for(const key of ['camera','size','focus','renderer','browser','viewport','trunks'])assert.deepEqual(a[key],b[key],key);
 assert.match(a.renderer,/SwiftShader/);
 for(const x of [a,b]){
  const p=x.perf;
  assert.equal(p.triangles,x.viewport.width===1280?1519062:1320390);
  assert.equal(p.viewportDpr,.7);assert.equal(p.drawCalls,1511);
  assert.equal(p.samples,60);assert.equal(p.tier,'LOW_MOBILE');assert.ok(p.manual);
  assert.ok(p.p95FrameMs>0&&Math.abs(p.fps*p.averageFrameMs-1000)<1e-6);
  assert.equal(JSON.parse(x.trunks).saved,64);
 }
 if(i<4){
  assert.equal(a.station.camera,b.station.camera);
  assert.equal(JSON.parse(b.station.trunks).saved,0);
  for(const k of ['drawCalls','triangles','viewportDpr','tier'])assert.equal(a.station.perf[k],b.station.perf[k]);
 }
 report.push({width:a.viewport.width,baseFirst:i<j,...Object.fromEntries(['averageFrameMs','p95FrameMs','fps'].map(k=>[k,[a.perf[k],b.perf[k],100*(b.perf[k]/a.perf[k]-1)]]))});
}
console.log(JSON.stringify(report,null,2));
