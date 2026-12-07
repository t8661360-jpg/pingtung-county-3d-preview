import test from 'node:test';import assert from 'node:assert/strict';
import {drapeRoadJoin,outsideTurnSign} from '../scenic-v30/road-turn-v573.js';
import {planSourceRoad,sourceRoadJoins} from '../scenic-v30/source-road-v530.js';
function verify(){
 const results=[],ok=(name,val)=>{if(!val)throw Error(name);results.push(name);},near=(a,b)=>Math.abs(a-b)<1e-9;
 const a={nx:0,nz:1},left={nx:-1,nz:0},right={nx:1,nz:0};
 ok("left exterior",outsideTurnSign(a,left)===-1);
 ok("right exterior",outsideTurnSign(a,right)===1);
 ok("straight no wedge",outsideTurnSign(a,a)===0);
 ok("reverse no invented wedge",outsideTurnSign(a,{nx:0,nz:-1})===0);
 const f=[[0,0],[0,-.1],[.1,0]],h=(x,z)=>8*x*x+3*z*z;
 const p=drapeRoadJoin(f,h);
 ok("four surface triangles",p.vertices.length===6&&p.triangles.length===4);
 ok("all vertices sampled",p.vertices.every(([x,y,z])=>near(y,h(x,z)+.052)));
 ok("shared cross-section midpoints",near(p.vertices[3][2],-.05)&&near(p.vertices[5][0],.05));
 ok("no expanded footprint",p.vertices.every(([x,y,z])=>x>=0&&z<=0&&x-z<=.10000001));
 ok("nonplanar correction",p.midpointError>.01);
 ok("marking exists and bounded",p.markings.length>0&&p.markings.flat().every(([x,y,z])=>x-z>=.067999&&x-z<=.080001));
 ok("no unknown support",drapeRoadJoin(f,()=>NaN)===null);
 ok("degenerate join rejected",drapeRoadJoin([[0,0],[1,0],[2,0]],h)===null);
 return results;
}
test('exterior bevel and terrain-sampled seam invariants',()=>assert.equal(verify().length,12));
test('actual planner creates only the exterior corner; never bridges an unresolved span',()=>{const opts={heightAt:()=>0,clear:()=>true,halfWidth:.075};for(const z of [-1,1]){const plan=planSourceRoad([[0,0],[1,0],[1,z]],opts);const j=sourceRoadJoins(plan.segments,()=>true);assert.equal(j.joins.length,1);assert.ok(j.joins[0].slice(1).every(p=>p[0]>=1-1e-9&&p[1]*z<=1e-9));assert.equal(sourceRoadJoins(plan.segments,()=>false).joins.length,0);}const plan=planSourceRoad([[0,0],[1,0],[1,1]],{...opts,clear:(x,z)=>x<.9||z>.1});assert.equal(sourceRoadJoins(plan.segments,()=>true).joins.length,0);});
