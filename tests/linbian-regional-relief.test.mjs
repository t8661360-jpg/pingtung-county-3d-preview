import test from 'node:test';
import assert from 'node:assert/strict';
import {linbianElevation} from '../scenic-v30/linbian-elevation-field.js';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
const project=(lon,lat)=>[(lon-120.5)*340,(22.6-lat)*373];
test('finer Copernicus strip preserves a valley lower than both shoulders at the checked transect',()=>{
 const low=linbianElevation(120.67,22.530,0);
 assert.ok(low>130&&low<240);
 assert.ok(linbianElevation(120.67,22.525,0)>low+170);
 assert.ok(linbianElevation(120.67,22.540,0)>low+300);
 assert.equal(linbianElevation(120.4,22.5,137),137);
});
test('both checked regional meshes share one field, keep the old control and protection',()=>{
 const land=(x,z)=>x>-80?'main':null;
 const g=pilotSurface(project,land,[]);
 assert.ok(g.linbianFaces>20000);
 assert.ok(g.regionalFaces>6000);
 const v=g.heightAt(...project(120.67,22.530));
 const banks=[g.heightAt(...project(120.67,22.525)),g.heightAt(...project(120.67,22.540))];
 assert.ok(Math.min(...banks)>v+.3);
 assert.equal(g.regionalOwns(...project(120.4,22.5)),0);
 assert.ok(g.normalSeam.length>350);
 const limit=[[120.664,22.53],[120.674,22.53]].map(k=>project(...k));
 const protectedGround=pilotSurface(project,land,[{points:limit,halfWidth:.4,buffer:.35}]);
 assert.ok(protectedGround.heightAt(...project(120.67,22.53))<.08);
});
test('non-walkable mountain background is not cut into a cliff at the fine-grid edge',()=>{
 const edgeX=project(120.72,22.55)[0];
 const g=pilotSurface(project,(x,z)=>x<edgeX?'main':null,[],()=>false,(x,z)=>x>=edgeX?1:0);
 const [x,z]=project(120.742,22.55);
 // Hidden coarse triangles may be present in the vertex list; use the actual fine vertices.
 const fine=[];
 for(let i=178*306;i<g.verts.length/3;i++){
  const p=g.verts.subarray(3*i,3*i+3);
  if(Math.hypot(p[0]-x,p[2]-z)<1.8)fine.push(p[1]);
 }
 assert.ok(fine.length>12&&Math.min(...fine)>1,JSON.stringify(fine));
 assert.equal(g.heightAt(x,z),0);
});
