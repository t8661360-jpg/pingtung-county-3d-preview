import test from 'node:test';import assert from 'node:assert/strict';
import {continuousRoadRibbon,renderRoadLine} from '../scenic-v30/road-ribbon-topology.js';
import {TRANSPORT_STYLE,roadScale,railScale,ribbonWidthAudit} from '../scenic-v30/unified-transport-scale.js';
import {modelRoads,geo,mapToWorld,worldToMap} from '../scenic-v30/county-geography.js';
import {densifyRoute} from '../scenic-v30/route-rounded-corners.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {portCountyEdge} from '../scenic-v30/fangliao-harbor-model.js';
import {shoreSlices,GRAVEL_BAND_SCALE} from '../scenic-v30/southwest-shore-profile.js';
import {makeJialeshuiLedge} from '../scenic-v30/jialeshui-shore-model.js';
test('constant perpendicular major road width, including sharp and reversing segments',()=>{
 const lines=[...modelRoads.map(r=>renderRoadLine(densifyRoute(r.points))),[[0,0],[0,.1],[.1,.1],[.1,.2],[0,.2],[0,.4]],[[0,0],[0,1],[0,0],[0,-1]]];
 for(const line of lines){const r=continuousRoadRibbon(line,1.16,roadScale),a=ribbonWidthAudit(r,line);
  assert.equal(r.omitted,0);assert.equal(a.invalid,0);assert.ok(Math.abs(a.min-TRANSPORT_STYLE.roadFull)<1e-8&&Math.abs(a.max-TRANSPORT_STYLE.roadFull)<1e-8,JSON.stringify(a));}
 assert.equal(railScale(0),railScale(1000));assert.ok(TRANSPORT_STYLE.roadFull/2+TRANSPORT_STYLE.railDeckFull/2<.15);
});
test('same coastal type no periodic width or viewport changes before curvature safety',()=>{
 const ring=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap);
 const a=shoreSlices(ring,mapToWorld,{spacing:.24});
 assert.ok(a.length>80);
 for(const s of a){const p=s.bands.at(-1);assert.ok(Math.abs(Math.hypot(p.x-s.p[0],p.z-s.p[1])-4.6*GRAVEL_BAND_SCALE)<1e-8);}
 const b=makeJialeshuiLedge(COUNTY_SHORES[0],mapToWorld,geo(120.846075,21.987575),()=>false,{spacing:.22});
 assert.ok(b.length>45);
 for(const s of b){const [x,,z]=s.rows.at(-1);assert.ok(Math.abs(Math.hypot(x-s.p[0],z-s.p[1])-2.38*.24)<1e-8);}
});
