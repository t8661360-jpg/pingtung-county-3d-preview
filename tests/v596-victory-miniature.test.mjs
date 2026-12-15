import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {outsideVillage,villageModel} from '../scenic-v30/victory-miniature-v596.js';

test('Victory courtyard retains two grounded houses with ridges above eaves and a walkable middle path',()=>{
 const origin=[-24,-102];
 const g=villageModel(T,()=>new T.MeshBasicMaterial(),origin);
 g.updateMatrixWorld();
 const bounds=o=>new T.Box3().setFromObject(o);
 const site=bounds(g);
 assert.ok(site.max.y<.47&&site.min.y<=0);
 assert.ok(site.max.x-site.min.x<1.96);
 assert.equal(g.children.length,24);
 const boxes=g.children.map(bounds);
 for(const start of [2,13]){
  const [base,wall,brick,roof,ridge]=boxes.slice(start,start+5);
  for(const [lower,upper] of [[boxes[0],base],[base,wall],[base,brick],[wall,roof],[roof,ridge]]){
   assert.ok(lower.intersectsBox(upper));
  }
  const mesh=g.children[start+3],pos=mesh.geometry.attributes.position;
  const center=roof.getCenter(new T.Vector3());
  for(let i=0;i<pos.count;i++){
   const p=mesh.localToWorld(new T.Vector3().fromBufferAttribute(pos,i));
   if(p.y>center.y)assert.ok(Math.abs(p.z-center.z)<1e-6);
  }
  assert.equal(outsideVillage(center.x,center.z,origin),false);
  assert.equal(outsideVillage(origin[0],center.z,origin),true);
 }
 assert.ok(outsideVillage(origin[0],origin[1]+.45,origin));
 assert.ok(outsideVillage(origin[0]+1.6,origin[1]-.5,origin));
});
