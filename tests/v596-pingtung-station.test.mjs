import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('three');
const {addPingtungNorthStations}=await import('../scenic-v30/pingtung-north-stations.js');
test('Pingtung elevated station fits mapped bridge ends and roof bears on all six columns',t=>{
 const scene=new T.Scene(),level=1.24;
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 const station=addPingtungNorthStations(scene,{section:()=>({x:0,z:0,heading:0,rise:level})});
 const boxes=scene.children[0].children.filter(o=>o.isMesh);
 const pads=station.supportPads.filter(p=>p.name==='屏東');
 assert.equal(pads.length,7);
 for(const mesh of boxes){
  const box=new T.Box3().setFromObject(mesh);
  for(const x of [box.min.x,box.max.x])for(const z of [box.min.z,box.max.z]){
   assert.ok(Math.abs(z)<.81&&Math.hypot(x,z)<1.20);
  }
  if(box.max.y>=level&&box.min.y<=level+.234)assert.ok(box.min.x>.055||box.max.x<-.055);
 }
 for(const pad of pads.filter(p=>p.kind==='ground-column')){
  const [x,z]=pad.point;
  assert.ok(boxes.some(m=>m.rotation.z!==0&&m.geometry.boundingBox.containsPoint(m.worldToLocal(new T.Vector3(x,pad.top,z)))));
 }
});
