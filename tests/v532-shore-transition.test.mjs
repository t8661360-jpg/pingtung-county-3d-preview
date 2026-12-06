import test from 'node:test';import assert from 'node:assert/strict';
import {geo,mapToWorld,worldToMap} from '../scenic-v30/county-geography.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {portCountyEdge} from '../scenic-v30/fangliao-harbor-model.js';
import {insideSurveyShore} from '../scenic-v30/south-hillside-rail.js';
import {makeGangkouRiver} from '../scenic-v30/gangkou-river-model.js';
import {locateEstuary,estuaryHeight,estuaryCutRing,ESTUARY_WATER,planWaterBanks} from '../scenic-v30/shore-transition-model.js';
import {waterfrontModel,inShape} from '../scenic-v30/waterfront-v524-model.js';
import {dapengLagoon} from '../scenic-v30/dapeng-lagoon-model.js';
import {isMouthSegment} from '../scenic-v30/dapeng-v530-source.js';
test('source estuary stays at sea height until model shoreline',()=>{
 const shore=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap).map(p=>mapToWorld(...p)),samples=makeGangkouRiver(geo).profile(.11),cross=locateEstuary(samples,(x,z)=>insideSurveyShore([x,z],shore));
 assert.ok(cross&&cross.distance>.5&&cross.distance<1.3,JSON.stringify(cross));
 assert.equal(estuaryHeight(cross.distance-.1,4,false,0,cross),ESTUARY_WATER);
 assert.equal(estuaryHeight(cross.distance,0,true,0,cross),ESTUARY_WATER);
 assert.ok(estuaryHeight(cross.distance+.49,.1,true,0,cross)>.12);
 const rows=samples.map(s=>[s.p.map((v,k)=>v+s.right[k]*.1),s.p,s.p.map((v,k)=>v-s.right[k]*.1)]);
 assert.ok(estuaryCutRing(rows,samples,cross).length>6);assert.equal(estuaryCutRing(rows,samples,cross,()=>false).length,0);
});
test('lagoon slopes stay in source water and never close the mouth or cover bridge',()=>{
 const m=waterfrontModel(geo),bay=dapengLagoon(geo),wet=(x,z)=>inShape(m.lagoon,x,z)&&!inShape(m.sea,x,z);
 const p=planWaterBanks(m.lagoonWalls,wet,v=>!bay.withinDeck(...v));assert.ok(p.banks.length>0);assert.equal(p.banks.length+p.fallback.length,m.lagoonWalls.length);
 for(const b of p.banks){assert.ok(!isMouthSegment(b.a,b.b,m.mouth));assert.ok(wet(...b.u)&&wet(...b.v));assert.ok(!bay.withinDeck(...b.u)&&!bay.withinDeck(...b.v));}
 assert.equal(planWaterBanks(m.lagoonWalls,wet,()=>false).banks.length,0);
});
