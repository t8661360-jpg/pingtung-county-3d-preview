import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,modelRoads,railwayPoints,FANGSHAN_PORTAL_WORLD} from '../scenic-v30/county-geography.js';
import {makeFangshanRelief} from '../scenic-v30/fangshan-relief-model.js';
import {measureRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
const route=measureRoute(railwayPoints);
const idx=route.points.findIndex(p=>Math.hypot(p[0]-FANGSHAN_PORTAL_WORLD[0],p[1]-FANGSHAN_PORTAL_WORLD[1])<1e-8);
const p=sampleRoute(route,route.prefix[idx]+.08),s=Math.sin(p.heading),c=Math.cos(p.heading);
const pilot=makeFangshanRelief(geo,()=>true,()=>0,{point:[p.x,p.z],direction:p.heading},[
 {points:route.points.slice(0,idx+1),exposedApproach:true,halfWidth:.82,buffer:.45},
 ...modelRoads.map(r=>({points:r.points,halfWidth:.69,buffer:.55})),
]);
const at=(a,b)=>pilot.heightAt(p.x+a*s+b*c,p.z+a*c-b*s);
test('measured pilot leaves the open rail approach clear and has uneven connected shoulders',()=>{
 for(const d of [-5,-3,-1,-.3,0])assert.ok(at(d,0)<.06);
 assert.ok(at(0,3)>1);
 assert.ok(Math.abs(at(0,3)-at(0,-3))>.4);
 assert.ok(at(.85,0)>2.6,'continuous terrain above bore');
 assert.ok(pilot.faces.length>15000);
 assert.equal(pilot.heightAt(...geo(120.6,22.5)),0);
});
