import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
const project=(lon,lat)=>[(lon-120.5)*340,(22.6-lat)*373];
test('fine nonplayable terrain preserves the opacity and height fade of context terrain',()=>{
 const land=(x,z)=>x<project(120.72,22.55)[0]?'main':null;
 const full=pilotSurface(project,land,[],()=>false,(x,z)=>land(x,z)?0:1);
 const faded=pilotSurface(project,land,[],()=>false,(x,z)=>land(x,z)?0:.35);
 const [x,z]=project(120.742,22.55);let found=0;
 for(let i=178*306;i<faded.verts.length/3;i++){
  const p=faded.verts.subarray(3*i,3*i+3);
  if(Math.hypot(p[0]-x,p[2]-z)<.8&&full.verts[3*i+1]>.2){found++;assert.ok(faded.opacity[i]<=.351);assert.ok(faded.verts[3*i+1]<full.verts[3*i+1]*.5);}
 }
 assert.ok(found>0);assert.equal(faded.heightAt(x,z),0);
});
