import test from 'node:test';
import assert from 'node:assert/strict';
import {overviewCenter,overviewFit} from '../scenic-v30/county-overview-fit.js';
const contour=[[-130,-20],[-20,-185],[70,-134],[108,10],[90,180],[20,192],[-128,2]];
test('portrait whole-county shot includes a west offshore point and far eastern hills',()=>{
 const center=overviewCenter(contour),v={x:38,z:272,height:555};
 const landscape=overviewFit(contour,center,v,1.5);
 const portrait=overviewFit(contour,center,v,390/844);
 assert.ok(portrait>landscape);
 const horizontal=Math.tan(40*Math.PI/360)*390/844;
 const distance=portrait*Math.hypot(v.x,v.height,v.z);
 for(const [x,z] of contour){
  const dx=x-center[0],dz=z-center[1];
  const across=(dx*v.z-dz*v.x)/Math.hypot(v.x,v.z);
  const depth=distance-(dx*v.x+dz*v.z)/Math.hypot(v.x,v.height,v.z);
  assert.ok(Math.abs(across)/(horizontal*depth)<.89);
 }
});

import {applyMapOrbit} from '../scenic-v30/county-camera-orbit.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {mapToWorld} from '../scenic-v30/county-geography.js';
test('the real county mainland and offshore island both fit portrait and desktop at rotated bearings',()=>{
 const outline=COUNTY_SHORES.flatMap(ring=>ring.map(p=>mapToWorld(...p))),c=overviewCenter(outline);
 for(const aspect of [.40,.47,1.15,1.78])for(const yaw of [-2.4,-.8,0,.8,1.57,3.1])for(const tilt of [-.4,0,.23]){
  const view=applyMapOrbit(38,272,555,yaw,tilt),R=Math.hypot(view.x,view.height,view.z);
  const D=overviewFit(outline,c,view,aspect)*R,flat=Math.hypot(view.x,view.z);
  for(const [x,z] of outline){
   const dx=x-c[0],dz=z-c[1],depth=D-(dx*view.x+dz*view.z)/R;
   const xx=(dx*view.z-dz*view.x)/flat/Math.tan(Math.PI/9)/aspect/depth;
   const yy=-(dx*view.x+dz*view.z)*view.height/(R*flat)/Math.tan(Math.PI/9)/depth;
   assert.ok(depth>0&&Math.abs(xx)<.89&&Math.abs(yy)<.85);
  }
 }
});
