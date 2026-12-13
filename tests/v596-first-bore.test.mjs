import test from 'node:test';
import assert from 'node:assert/strict';
import {firstBore,firstBoreProfile} from '../scenic-v30/first-bore-model-v596.js';
import {geo,railwayPoints} from '../scenic-v30/county-geography.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
import {railScale} from '../scenic-v30/unified-transport-scale.js';
const route=measureRoute(railwayPoints);
const plan=firstBore(route,geo,()=>0);
test('west and east mouths follow the rounded track at Fangshan No. 1',()=>{
 assert.equal(plan.way,107157358);
 assert.ok(plan.errors.every(d=>d<.003));
 assert.ok(plan.length>1.07&&plan.length<1.08);
 assert.equal(plan.rows.length,33);
 assert.ok(plan.rows.every((r,i,a)=>i===0||r.x>a[i-1].x));
});
test('nominal train envelope clears arch on the sampled alignment',()=>{
 const edge=railScale()*2.05*.27+.015;
 const roof=plan.spring+Math.sqrt(plan.half**2-edge**2);
 assert.ok(roof>railScale()*(2.05*1.015+.26));
 for(const [i,r] of plan.rows.entries())if(i)assert.ok(Math.abs(r.yaw-plan.rows[i-1].yaw)<.1);
});
test('no detached tunnel on a shifted, reversed or invalid route',()=>{
 assert.equal(firstBore(route,(...p)=>geo(...p).map(v=>v+2),()=>0),null);
 assert.equal(firstBore(measureRoute([...railwayPoints].reverse()),geo,()=>0),null);
 assert.equal(firstBore(route,geo,()=>NaN),null);
});

test('both portals retain nominal clearance at the actual arch chords',()=>{
 const {segments,half,outer,spring,edge,top,clearance}=plan;
 assert.ok(half<.116&&outer<.149&&outer>half&&clearance>.01);
 for(const sign of [-1,1]){
  const x=edge*sign;
  const chord=j=>[-half*Math.cos(Math.PI*j/segments),spring+half*Math.sin(Math.PI*j/segments)];
  let y;
  for(let i=1;i<=segments;i++){
   const [a,b]=chord(i-1),[c,d]=chord(i);
   if(a<=x&&x<=c)y=b+(d-b)*(x-a)/(c-a);
  }
  assert.ok(y>=top+clearance-1e-10);
 }
});
test('reject unsupported deck or scale instead of drawing a blocked portal',()=>{
 const style={railGauge:.038,railScale:.1,railDeckFull:.108};
 assert.equal(firstBoreProfile({...style,railDeckFull:.25}),null);
 assert.equal(firstBoreProfile({...style,railScale:NaN}),null);
 assert.equal(firstBoreProfile({...style,railGauge:0}),null);
});
