import * as T from 'three';
import {contactCorrection,triangleSupportIndex} from './ground-contact-v560.js?v=v562';
// Contact samples are vertices of the actual soles and tyres, never the avatar origin.
const cached=new WeakMap(),v=new T.Vector3();
function lowerVertices(mesh){
 let points=cached.get(mesh.geometry);if(points)return points;
 const a=mesh.geometry.getAttribute('position'),min=mesh.geometry.boundingBox??(mesh.geometry.computeBoundingBox(),mesh.geometry.boundingBox);
 // For rotating soles retain the complete lower face and nearby side vertices.
 const bottom=min.min.y,limit=bottom+(min.max.y-bottom)*.12+1e-5;
 points=[];for(let i=0;i<a.count;i++)if(a.getY(i)<=limit)points.push([a.getX(i),a.getY(i),a.getZ(i)]);
 if(!points.length)points.push([0,bottom,0]);cached.set(mesh.geometry,points);return points;
}
// Cylinders used as scooter tyres have an axle along local Y; their local
// minimum Y is not the bottom in world coordinates. For tyres use all vertices,
// select the actual lowest band after the complete world transform.
export function settleContact(root,meshes,heightAt,tyres=false){
 root.updateWorldMatrix(true,true);
 const points=[];
 for(const mesh of meshes){
  const a=mesh.geometry.getAttribute('position'),world=[];
  if(tyres){
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);world.push([v.x,v.y,v.z]);}
   const lo=Math.min(...world.map(p=>p[1]));points.push(...world.filter(p=>p[1]<=lo+.005));
  }else for(const p of lowerVertices(mesh)){v.set(...p).applyMatrix4(mesh.matrixWorld);points.push([v.x,v.y,v.z]);}
 }
 const correction=contactCorrection(points,heightAt);
 if(!correction)return {status:'unresolved',samples:points.length};
 root.position.y+=correction.shift;root.updateWorldMatrix(true,true);
 return {status:'supported',contactMeshes:meshes.length,samples:correction.valid,correction:correction.shift,minGap:correction.minGapAfter,maxGap:correction.maxGapAfter,mode:'contact-vertices-on-model-support'};
}
export function roadTopSampler(scene){
 const triangles=[];
 scene.updateMatrixWorld(true);
 scene.traverse(mesh=>{
  if(!mesh.isMesh||!['道路連續表面-shoulder','道路連續表面-asphalt','來源道路平面縮景（橋隧及高程待核）','國道3號地表分類縮景（非實測標高）'].includes(mesh.name))return;
  const g=mesh.geometry,p=g.getAttribute('position'),ix=g.index;if(!p)return;
  const n=ix?.count??p.count;
  for(let i=0;i+2<n;i+=3){const t=[];for(let k=0;k<3;k++){v.fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld);t.push([v.x,v.y,v.z]);}triangles.push(t);}
 });
 const at=triangleSupportIndex(triangles);
 return {at,triangles:triangles.length};
}
export function appendSkirt(buffer,plan){
 if(!plan)return false;
 const start=buffer.positions.length/3;buffer.positions.push(...plan.positions);buffer.indices.push(...plan.indices.map(i=>i+start));return true;
}
export function mountSkirts(scene,buffer,material,name){
 if(!buffer.indices.length)return;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(buffer.positions,3));g.setIndex(buffer.indices);g.computeVertexNormals();
 const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);
}
