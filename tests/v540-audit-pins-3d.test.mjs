import test from 'node:test';import assert from 'node:assert/strict';
import {pinStyle,pinBase,declutterLabels} from '../scenic-v30/audit-pin-model.js';
test('selected, pass, fail, blocked and pending remain distinct; filtered labels not interactive',()=>{
 const p={id:'C-05',category:'海岸線'};
 assert.equal(pinStyle(p).color,'#f59e0b');assert.equal(pinStyle(p,{review:{'C-05':{status:'pass'}}}).color,'#22c55e');
 assert.equal(pinStyle(p,{review:{'C-05':{status:'fail'}}}).color,'#f87171');assert.equal(pinStyle(p,{review:{'C-05':{status:'blocked'}}}).color,'#a78bfa');
 const s=pinStyle(p,{activePinId:'C-05',category:'道路',review:{'C-05':{status:'pass'}}});assert.equal(s.color,'#38bdf8');assert.equal(s.status,'pass');assert.equal(s.dimmed,true);
});
test('pins respect existing negative sea datum, not DSM or port bed',()=>{
 const o={groundY:()=>7,isWater:x=>x<0,waterY:-.73,displayHeight:y=>y<0?y*.12:y};
 assert.deepEqual(pinBase([-1,2],o),{x:-1,y:-.0876,z:2,wet:true});assert.equal(pinBase([1,2],o).y,7);assert.equal(pinBase([NaN,2],o),null);
});
test('label declutter keeps selected, rejects offscreen and hidden filters',()=>{
 const c=(id,l,t,active=false,dimmed=false,depth=.5)=>({id,left:l,right:l+90,top:t,bottom:t+30,depth,active,dimmed});
 assert.deepEqual(declutterLabels([c('A',0,0),c('B',1,1,true),c('C',120,0),c('D',230,0,false,true),c('E',500,0),c('F',0,100,false,false,1.1)],300,200),['B','C']);
});
