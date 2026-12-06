import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,railwayPoints,modelRoads,FANG_LIAO_OVERPASS_W} from '../scenic-v30/county-geography.js';
import {measureRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
import {makeNeishiCreek} from '../scenic-v30/neishi-creek-model.js';
import {makeNeishiRailBridge,NEISHI_RAIL_CROSS} from '../scenic-v30/neishi-crossing-profile.js';
import {makeFangliaoOverpass,OVERPASS_DECK_RISE,overpassShellSection} from '../scenic-v30/fangliao-overpass-profile.js';
test('source-aligned rail bridge stays centered at the existing surveyed cross reference',()=>{
 const route=measureRoute(railwayPoints),p=makeNeishiRailBridge(geo,route,makeNeishiCreek(geo));
 assert.equal(p.active,true);assert.ok(p.sourceGap<.025&&p.waterGap<.025);
 const q=sampleRoute(route,p.center),anchor=geo(...NEISHI_RAIL_CROSS);
 assert.ok(Math.hypot(q.x-anchor[0],q.z-anchor[1])<.025);
 assert.equal(p.height(p.center),p.rise);assert.ok(p.rise>.28);
 assert.ok(p.height(p.start)<1e-12&&p.height(p.end)<1e-12);
 assert.ok(p.height(p.center-.5)>0&&p.height(p.center-.5)<p.rise);
 assert.ok(p.height(p.center+1.5)===0);
 assert.equal(makeNeishiRailBridge(geo,route,{distanceTo:()=>1}).active,false);
});
test('bridge shell remains below unique shoulder and asphalt across the ramp',()=>{
 const span=makeFangliaoOverpass(FANG_LIAO_OVERPASS_W,modelRoads.find(r=>r.name.startsWith('台1線')).points);
 for(let i=0;i<=100;i++){
  const h=span.at(-4.85+(span.length+9.7)*i/100),s=overpassShellSection(h);
  assert.ok(s.bottom<=s.shoulder&&s.shoulder<.082);
  assert.ok(s.barrierTop>=s.shoulder&&s.barrierTop<=.222);
 }
 assert.equal(overpassShellSection(0).weight,0);
 assert.ok(OVERPASS_DECK_RISE+overpassShellSection(OVERPASS_DECK_RISE).bottom>2.35);
});
