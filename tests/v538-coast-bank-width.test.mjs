import test from 'node:test';import assert from 'node:assert/strict';
import {planWaterBanks} from '../scenic-v30/shore-transition-model.js';
test('same straight natural bank retains same width regardless of source vertex density',()=>{
 const line=[0,.01,.02,.1,.25,1,2].map(x=>[x,0]),edges=line.slice(1).map((p,i)=>[line[i],p]);
 const r=planWaterBanks(edges,(x,z)=>z>0,()=>true,.22);
 assert.equal(r.banks.length,edges.length);assert.equal(r.fallback.length,0);
 for(const q of r.banks){assert.ok(Math.abs(q.u[1]-.22)<1e-9);assert.ok(Math.abs(q.v[1]-.22)<1e-9);}
});
test('bridge and dry-land constraints still take precedence over styling width',()=>{
 const r=planWaterBanks([[[0,0],[1,0]]],(x,z)=>z>0&&z<.14,()=>true,.22);
 assert.equal(r.banks.length,1);assert.ok(r.banks[0].u[1]<.14);
 assert.equal(planWaterBanks([[[0,0],[1,0]]],(x,z)=>z>0,()=>false,.22).fallback.length,1);
});
