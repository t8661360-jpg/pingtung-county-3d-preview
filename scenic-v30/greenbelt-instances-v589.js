import * as T from 'three';
import {treeInstanceGroups,coalesceSingletonTreeGroups,affineBoxError} from './tree-instance-plan-v589.js';
// Only greenbelt parts explicitly enrolled at creation. Never traverse or
// replace interactive venue objects, moving agents, or source landmarks.
export function mountGreenbeltInstances(world,meshes,{name='原創綠帶同材質樹木分區實例'}={}){
 const receipt={mode:'tiled-static-greenbelt-instances-v589',cell:16,secondaryCell:32,secondaryBatches:0,secondaryParts:0,original:meshes.length,instancedParts:0,batches:0,retained:0,removedMeshes:0,maxCornerError:0,retainedReasons:{},footprintsUnchanged:true};
 const reason=(s,n=1)=>{receipt.retained+=n;receipt.retainedReasons[s]=(receipt.retainedReasons[s]??0)+n;};
 world.updateWorldMatrix(true,false);
 const inverse=world.matrixWorld.clone().invert(),parts=[];
 for(const m of meshes){
  let p=m.parent,visible=m.visible,attached=false;
  while(p){visible=visible&&p.visible;if(p===world){attached=true;break;}p=p.parent;}
  if(!attached||!visible||m.children.length||!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||Array.isArray(m.material)||!m.material||m.material.transparent||m.customDepthMaterial||m.customDistanceMaterial||!m.frustumCulled||m.geometry.morphAttributes.position){reason('unsupported-state');continue;}
  m.updateWorldMatrix(true,false);
  const matrix=inverse.clone().multiply(m.matrixWorld);
  parts.push({mesh:m,geometry:m.geometry,material:m.material,matrix:matrix.toArray(),castShadow:m.castShadow,receiveShadow:m.receiveShadow,layers:m.layers.mask,renderOrder:m.renderOrder});
 }
 const plan=coalesceSingletonTreeGroups(treeInstanceGroups(parts,receipt.cell),receipt.secondaryCell);if(plan.retained.length)reason('unsupported-transform',plan.retained.length);
 const mat=new T.Matrix4(),read=new T.Matrix4();
 for(const g of plan.groups){
  const n=g.parts.length;if(n<2){reason('single-in-tile',n);continue;}
  if(!g.geometry.boundingBox)g.geometry.computeBoundingBox();
  const box=g.geometry.boundingBox,min=box.min.toArray(),max=box.max.toArray();
  const inst=new T.InstancedMesh(g.geometry,g.material,n),first=g.parts[0];
  inst.position.set(...g.anchor);inst.castShadow=first.castShadow;inst.receiveShadow=first.receiveShadow;inst.layers.mask=first.layers;inst.renderOrder=first.renderOrder;inst.name=name;
  let worst=0;
  for(let i=0;i<n;i++){
   const p=g.parts[i];mat.fromArray(p.matrix);for(let j=0;j<3;j++)mat.elements[j+12]-=g.anchor[j];
   inst.setMatrixAt(i,mat);inst.getMatrixAt(i,read);
   worst=Math.max(worst,affineBoxError(p.matrix,read.elements,min,max,g.anchor));
  }
  if(!Number.isFinite(worst)||worst>2e-6){inst.dispose();reason('corner-error',n);continue;}
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingBox();
  // Conservative bounds also contain the existing render-only negative-y
  // compression towards zero; no position or model height is changed.
  inst.boundingBox.min.y=Math.min(inst.boundingBox.min.y,0);inst.boundingBox.max.y=Math.max(inst.boundingBox.max.y,0);
  inst.boundingSphere=inst.boundingBox.getBoundingSphere(new T.Sphere());
  world.add(inst);for(const p of g.parts)p.mesh.parent.remove(p.mesh);
  receipt.instancedParts+=n;receipt.batches++;if(g.secondary){receipt.secondaryBatches++;receipt.secondaryParts+=n;}receipt.removedMeshes+=n-1;receipt.maxCornerError=Math.max(receipt.maxCornerError,worst);
 }
 return receipt;
}
