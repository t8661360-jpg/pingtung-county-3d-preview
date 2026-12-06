import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {HENGCHUN_DSM,loadHengchunDsm} from '../scenic-v30/hengchun-dsm-source.js';
import {compressExplicitCoastalShader} from '../scenic-v30/coastal-render-datum.js';
import {makeJialeshuiLedge,JIALESHUI_ARC} from '../scenic-v30/jialeshui-shore-model.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {geo,mapToWorld} from '../scenic-v30/county-geography.js';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
test('actual Copernicus subset matches independent GIS receipt and source extent',async()=>{
 const d=await loadHengchunDsm();assert.equal(d.values.length,3000);assert.equal(createHash('sha256').update(d.raw).digest('hex'),HENGCHUN_DSM.sha256);
 assert.equal(Math.max(...d.values),658);assert.equal(d.values.filter(v=>v>0).length,2654);
 assert.equal(d.sample(120.1,21.99,-99),-99);assert.ok(d.sample(120.82,21.98)>10);
});
test('source refinement replaces coarse cells, shares seam normals and preserves protected corridor',async()=>{
 const d=await loadHengchunDsm(),p=geo(120.80,21.99);
 const region=(x,z)=>{const a=geo(120.738,22.042),b=geo(120.862,21.938);return x>=a[0]&&x<=b[0]&&z>=a[1]&&z<=b[1]?'main':null;};
 const road=[{points:[[p[0]-9,p[1]],[p[0]+9,p[1]]],halfWidth:.3,buffer:.2}];
 const m=pilotSurface(geo,region,road,()=>false,()=>false,{hengchunField:d.sample});
 assert.ok(m.hengchunFaces>0);assert.equal(m.heightAt(...p),0);assert.ok(m.verts.every(Number.isFinite));assert.ok(m.faces.every(i=>i<m.verts.length/3));
 assert.ok(m.normalSeam.length>0);
});
test('Jialeshui anchored arc resists vertex insertion elsewhere',()=>{
 const r=COUNTY_SHORES[0],estuary=geo(120.846075,21.987575),a=makeJialeshuiLedge(r,mapToWorld,estuary,()=>false);
 const b=makeJialeshuiLedge([[0,0],[1,1],...r],mapToWorld,estuary,()=>false);
 assert.ok(a.length>45);assert.deepEqual(a,b);assert.deepEqual(a[0].p,mapToWorld(...JIALESHUI_ARC.start));
 assert.deepEqual(makeJialeshuiLedge([[0,0]],mapToWorld,estuary,()=>false),[]);
});
test('custom animated water uses identical world datum, unknown shader remains rejected',()=>{
 const s='void main(){f=aFoam; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
 const q=compressExplicitCoastalShader(s);assert.ok(q.includes('modelMatrix*vec4(position,1.0)'));assert.ok(q.includes('0.120000'));assert.ok(q.includes('projectionMatrix*viewMatrix*countyDisplayPosition'));
 assert.equal(compressExplicitCoastalShader('gl_Position=vec4(0.0);'),null);
});
