import test from 'node:test';
import assert from 'node:assert/strict';
import {dawuHighlandElevation} from '../scenic-v30/dawu-highland-elevation-field.js';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
const p=(lon,lat)=>[(lon-120.5)*340,(22.6-lat)*373];
test('Dawu highland field retains the measured ridge-to-trailhead difference',()=>{
 const peak=dawuHighlandElevation(120.7613889,22.6269444,0),trail=dawuHighlandElevation(120.7145,22.6245,0);
 assert.ok(peak>2950&&peak<3130,peak);assert.ok(peak>trail+1300);
 assert.equal(dawuHighlandElevation(120.4,22.72,196),196);
});
test('add one northern refinement without changing navigable boundary or southern and Linbian bands',()=>{
 const edge=p(120.753,22.70)[0];
 const g=pilotSurface(p,(x,z)=>x<edge?'main':null,[],()=>false,(x,z)=>x>=edge?1:0);
 assert.ok(g.dawuFaces>11000,g.dawuFaces);
 assert.ok(g.regionalFaces>6000&&g.linbianFaces>18000);
 const [x,z]=p(120.7613889,22.6269444);
 const near=[];
 for(let i=178*306;i<g.verts.length/3;i++){const [X,Y,Z]=g.verts.subarray(3*i,3*i+3);if(Math.hypot(X-x,Z-z)<.8)near.push(Y);}
 assert.ok(near.length>2&&Math.max(...near)>9.35,JSON.stringify(near));
 assert.equal(g.heightAt(x,z),0);
 assert.ok(g.heightAt(...p(120.7145,22.6245))>3);
});
