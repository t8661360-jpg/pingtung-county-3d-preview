import test from 'node:test';import assert from 'node:assert/strict';
import {geo,mapToWorld,worldToMap,modelRoads,railwayPoints} from '../scenic-v30/county-geography.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {portCountyEdge} from '../scenic-v30/fangliao-harbor-model.js';
import {insideSurveyShore} from '../scenic-v30/south-hillside-rail.js';
import {nanwanShoreRows,validBeachPatch} from '../scenic-v30/nanwan-source-shore.js';
import {makeRouteClearance} from '../scenic-v30/route-clearance-index.js';
import {hasClearFootprint} from '../scenic-v30/county-world-model.js';
import {planSourceRoad,sourceRoadJoins} from '../scenic-v30/source-road-v530.js';
import {loadWorldcover,planCoverScenery} from '../scenic-v30/worldcover-v530-model.js';
test('real county outline at Nanwan produces beach rows without road overlap',()=>{
 const shore=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap).map(p=>mapToWorld(...p)),land=(x,z)=>insideSurveyShore([x,z],shore)?'main':null;
 const clear=makeRouteClearance([...modelRoads.map(r=>({points:r.points,halfWidth:.58*.64*(r.name.startsWith('台26線')?.63:1),buffer:.035})),{points:railwayPoints,halfWidth:.48,buffer:.035}]);
 const v=nanwanShoreRows(shore,geo,land,p=>clear(p));let n=0;
 for(let i=1;i<v.rows.length;i++)if(validBeachPatch(v.rows[i-1],v.rows[i],p=>clear(p)))n++;
 assert.ok(v.closest<.04);assert.ok(n>=40);assert.equal(nanwanShoreRows(shore,geo,land,()=>false).rows.filter(Boolean).length,0);
});
test('indexed route clearance agrees with original exact geometry',()=>{
 const routes=[{points:[[0,0],[3,5],[7,5]],halfWidth:.5,buffer:.2},{points:[[-4,2],[-3,7]],halfWidth:.2,buffer:.3}];
 const fast=makeRouteClearance(routes,1.1);
 for(let i=0;i<1400;i++){const p=[Math.sin(i*2.12)*9,Math.cos(i*3.14)*9],r=(i%12)/13;assert.equal(fast(p,r),hasClearFootprint(p,r,routes));}
});
test('surface joins cannot bridge a rejected source interval',()=>{
 const data=planSourceRoad([[0,0],[1,0],[1,1]],{heightAt:()=>0,clear:()=>true});const turn=sourceRoadJoins(data.segments,()=>true);assert.equal(turn.joins.length,1);assert.ok(turn.joins[0].slice(1).every(p=>p[0]>=1-1e-9&&p[1]<=1e-9),'only exterior gap needs a face');
 assert.ok(sourceRoadJoins(data.segments,()=>false).rejected>0);
 const gap=planSourceRoad([[0,0],[1,0],[1,1]],{heightAt:()=>0,clear:(x,z)=>x<.4||z>.6});assert.ok(gap.pending>0);assert.equal(gap.unresolved.length,gap.pending);assert.equal(sourceRoadJoins(gap.segments,()=>true).joins.length,0);
});
test('class-guided geometry has nonoverlapping full footprint envelopes',async()=>{
 const c=await loadWorldcover(),d=planCoverScenery(c,{geo,heightAt:()=>0,landAt:()=> 'main',clear:()=>true,mobile:true});
 const arr=[...d.fields,...d.buildings,...d.trees];assert.ok(d.fields.length>100&&d.buildings.length>100&&d.trees.length>100);
 for(let i=0;i<arr.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(arr[i].x-arr[j].x,arr[i].z-arr[j].z)+1e-9>=arr[i].radius+arr[j].radius+.025);
});
