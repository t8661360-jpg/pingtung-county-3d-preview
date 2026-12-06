import test from 'node:test';
import assert from 'node:assert/strict';
import {MAJOR_IDS,unifyLandmarks,menuGroups,labelGeometry,fitLandmarkFront,intersectsRect} from '../scenic-v30/LandmarkMenuAndLODSync.js';
test('seven legacy building aliases replace by canonical ID; separate peak and deck; bridges retained',()=>{
 const legacy=['LM-22','LM-15','LM-11','LM-04','LM-19','LM-14','LM-17','LM-20'].map(id=>({id,name:id}));
 const models=MAJOR_IDS.map(id=>({id,placed:true,name:id}));const all=unifyLandmarks(legacy,[{id:'BR-02'}],models);
 assert.equal(all.length,10);assert.equal(menuGroups(all)[0].entries.length,8);assert.ok(all.some(x=>x.id==='dajian-peak'));assert.ok(all.some(x=>x.id==='dajian-deck'));assert.ok(all.some(x=>x.id==='BR-02'));
 assert.equal(unifyLandmarks([],[{id:'BR-02',placed:true}],[{id:'BR-02',placed:false}])[0].placed,true);
});
test('label bottom conservatively clears a transformed roof; tiny model and offshore rock use finite bounds',()=>{
 for(const bounds of [{min:[0,3,0],max:[3,8.5,2]},{min:[0,-.09,0],max:[1,.89,1]},{min:[0,0,0],max:[.7,.6,.4]}]){
  const q=labelGeometry(bounds);assert.ok(q.y-Math.hypot(q.width,q.height)/2>=q.top+q.gap-1e-10);assert.ok(q.gap>=.18&&q.gap<=.42);
 }
 assert.equal(labelGeometry({min:[0,0,0],max:[0,NaN,0]}),null);
});
test('front view fits portrait and landscape and honors model orientation',()=>{
 const b={min:[0,0,0],max:[2,5,2]},a=fitLandmarkFront(b,{aspect:1.7,yaw:Math.PI/2}),p=fitLandmarkFront(b,{aspect:.45,yaw:Math.PI/2});
 assert.ok(p.distance>a.distance);assert.ok(a.x>0&&Math.abs(a.z)<1e-10);assert.deepEqual(p.center,[1,2.5,1]);
});
test('label collision priority can exclude overlapping boxes',()=>{
 assert.equal(intersectsRect({left:0,right:30,top:0,bottom:15},{left:29,right:60,top:2,bottom:18}),true);
 assert.equal(intersectsRect({left:0,right:30,top:0,bottom:15},{left:40,right:60,top:25,bottom:40}),false);
});
