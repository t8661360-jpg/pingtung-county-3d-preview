const assert=require('node:assert/strict');
const {overview:o,views}=require('./v596-draw-paired.json');
assert.equal(o.candidateSha,'61e574dc244a7540066807d95d38dca362e97b5a');
assert.equal(o.baselineSha,'9a64af3ad9102fb05a3d0e2acf5b60886dc8e4c9');
assert.deepEqual([o.sampleCount,o.diagnosticSampleCount,o.comparisonCount,views.length],[42,42,28,28]);
assert.equal(new Set(views.map(r=>[r.device,r.kind,r.view].join('/'))).size,28);
for(const [device,width] of [['desktop',1280],['mobile-viewport',390]]){
 const data=require('./v596-draw-'+width+'.json');
 assert.equal(data.head,o.candidateSha);
 assert.equal(data.viewport.width,width);
 assert.match(data.renderer,/SwiftShader/);
 const current=views.filter(v=>v.device===device);
 for(const kind of ['optimization-on-vs-off','new-vs-published']){
  const batch=current.filter(v=>v.kind===kind);
  assert.equal(batch.length,7);
  const summary=o.timingSummary.find(v=>v.kind===kind&&v.device===device);
  for(const [key,flag] of [['averageFrameMs','averageFrameTimeIncreased'],['p95FrameMs','p95FrameTimeIncreased']]){
   for(const v of batch){
    assert.ok(v.before[key]>0&&v.after[key]>0);
    assert.equal(v.timingRegressionFlags[flag],v.after[key]>v.before[key]);
   }
   assert.equal(batch.filter(v=>v.after[key]>v.before[key]).length,summary[flag]);
  }
  const scene=batch.find(v=>v.view==='county-overview').after;
  assert.equal(data.native.calls,scene.drawCalls);
  assert.equal(data.native.triangles,scene.triangles);
 }
 for(const pass of ['main','other'])for(const field of ['calls','triangles']){
  const sum=rows=>rows.reduce((n,r)=>n+r[field],0);
  const value=sum(data.rows.filter(r=>r.key[0]===pass));
  assert.equal(value,sum(Object.values(data.profile[pass])));
  assert.equal(value,data.totals[pass][field]);
  if(pass==='main')assert.equal(value,data.native[field]);
 }
 const trees=data.rows.filter(r=>r.key[0]==="main"&&r.key[1]==="原創綠帶同材質樹木分區實例");
 assert.equal(trees.length,9);
 assert.equal(trees.reduce((n,r)=>n+r.calls,0),336);
 const trunk=trees.find(r=>r.key[3]==="CylinderGeometry");
 assert.deepEqual([trunk.calls,trunk.materials,trunk.geometries],[87,1,1]);
 console.log(device,data.totals);
}
