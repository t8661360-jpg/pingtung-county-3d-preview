import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
import {geo} from '../scenic-v30/county-geography.js';

// Emulate an administrative boundary across an inland ridge: render extends to
// the east for geographic context but the gameplay height remains county-only.
test('visible eastern ridge can cross the county line without adding walkable land',()=>{
 const [boundary]=geo(120.748,22.64);
 const [x,z]=geo(120.741,22.64),[out]=geo(120.753,22.64);
 const land=(x,z)=>x<boundary?'main':null;
 const base=pilotSurface(geo,land,[]);
 const full=pilotSurface(geo,land,[],()=>false,(x,z)=>x>=boundary);
 assert.ok(full.faces.length>base.faces.length);
 assert.equal(full.heightAt(out,z),0);
 assert.ok(full.heightAt(x,z)>base.heightAt(x,z));
});
test('river surface and the core traffic corridor stay clear of extra relief',()=>{
 const [x,z]=geo(120.76,22.64),land=()=> 'main';
 const a=pilotSurface(geo,land,[{points:[[x,z-5],[x,z+5]],halfWidth:.7,buffer:.6}],(u,v)=>Math.hypot(u-x-8,v-z)<2);
 assert.equal(a.heightAt(x,z),0);
 assert.equal(a.heightAt(x+8,z),0);
});
