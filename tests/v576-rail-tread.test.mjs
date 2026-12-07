import test from 'node:test';import assert from 'node:assert/strict';import {treadPolygon,fitRailTreads,axleHeadingDelta,preferRailPose} from '../scenic-v30/rail-tread-v576.js';
function verify(){
 const tests=[],ok=(n,v)=>{if(!v)throw Error(n);tests.push(n);},near=(a,b)=>Math.abs(a-b)<1e-9;
 const poly=treadPolygon(.1);ok('actual faceted rim 24 samples',poly.length===24&&poly.every(p=>p[1]===0));ok('midpoints inside polygon',poly.every(p=>Math.hypot(p[0],p[2])<=.100000001));ok('bottom vertex exists',poly.some(p=>near(p[0],-.1)));
 const groups=[[-.19,-.5],[.19,-.5],[-.19,.5],[.19,.5]].map(([x,z])=>[[x,.005,z],[x,.006,z+.01],[x,.04,z+.08]]);
 const flat=fitRailTreads(groups,()=>0);ok('four exact treads',flat.status==='supported'&&flat.matched===4&&near(flat.shift,-.005));ok('contact evidence',flat.wheels.every(w=>w.probes===2&&w.hits===2&&near(w.gapAfter,0)));ok('no upper rim false match',fitRailTreads(groups,(x,z)=>Math.abs(z)>.55?0:NaN).matched===0);
 const missing=fitRailTreads(groups,(x,z)=>x<0?0:NaN);ok('missing rail stays unresolved',missing.status==='unresolved'&&missing.matched===2&&missing.unmatched===2);
 ok('large vertical jump refused',fitRailTreads(groups,()=>.08).reason==='correction-or-spread-limit');ok('large axle gap refused',fitRailTreads(groups,(x,z)=>z>0?.02:0).status==='unresolved');
 ok('nearby alternative cannot bypass spread',fitRailTreads(groups,(x,z)=>x>0?.02:0).status==='unresolved');
 ok('straight chord zero yaw',near(axleHeadingDelta(0,{x:0,z:-1},{x:0,z:1}),0));ok('turn chord bounded',near(axleHeadingDelta(0,{x:-1,z:0},{x:1,z:0}),.20));ok('wraparound yaw',Math.abs(axleHeadingDelta(Math.PI-.01,{x:.01,z:1},{x:-.01,z:-1}))<.03);
 ok('unsupported trial never selected',!preferRailPose(flat,missing));ok('supported trial preferred to unresolved',preferRailPose(missing,flat));ok('no needless yaw',!preferRailPose(flat,flat));ok('four wheel groups required',fitRailTreads(groups.slice(1),()=>0).reason==='invalid-tread');
 return tests;
}
test('actual tread polygon and conservative four-wheel fit',()=>assert.equal(verify().length,17));
