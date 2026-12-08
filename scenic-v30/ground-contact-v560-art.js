import * as T from 'three';
import {triangleSupportIndex} from './ground-contact-v560.js?v=v562';
import {groupContactPlan,wheelPitchProposal,betterContactPose,wheelchairTiltProposal} from './mobile-contact-v575.js?v=v584';
// Cache unique geometry vertices, transform after all pose updates. Shoes use all
// corners; round tyres sample the lower half plus the equator (not just lowest ring).
const cached=new WeakMap(),v=new T.Vector3(),axisX=new T.Vector3(1,0,0),axisZ=new T.Vector3(0,0,1);
function contactVertices(mesh){
 let points=cached.get(mesh.geometry);if(points)return points;
 const a=mesh.geometry.getAttribute('position'),seen=new Set();points=[];
 for(let i=0;i<a.count;i++){const p=[a.getX(i),a.getY(i),a.getZ(i)],key=p.map(x=>Math.round(x*1e6)).join(',');if(!seen.has(key)){seen.add(key);points.push(p);}}
 cached.set(mesh.geometry,points);return points;
}
function sampleGroups(root,meshes,tyres){
 root.updateWorldMatrix(true,true);
 return meshes.map(mesh=>{
  const points=contactVertices(mesh).map(p=>{v.set(...p).applyMatrix4(mesh.matrixWorld);return [v.x,v.y,v.z];});
  if(!tyres||!points.length)return points;
  let lo=Infinity,hi=-Infinity;for(const p of points){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);}
  return points.filter(p=>p[1]<=(lo+hi)*.5+.005);
 });
}
export function settleContact(root,meshes,heightAt,tyres=false,{pitch=false,chairPose=null}={}){
 const original=root.quaternion.clone();
 let groups=sampleGroups(root,meshes,tyres),plan=groupContactPlan(groups,heightAt);
 if(!plan)return {status:'unresolved',samples:groups.reduce((n,g)=>n+g.length,0)};
 const baseGap=plan.worstContactGap;let appliedPitch=0,appliedRoll=0,chairFit=null;
 if(pitch&&tyres&&meshes.length===2&&baseGap>.004){
  const proposed=wheelPitchProposal(plan,meshes[0].position.z,meshes[1].position.z);
  if(Math.abs(proposed)>.002){
   root.quaternion.copy(original).multiply(new T.Quaternion().setFromAxisAngle(axisX,proposed));
   const trial=groupContactPlan(sampleGroups(root,meshes,true),heightAt);
   if(betterContactPose(plan,trial)){plan=trial;appliedPitch=proposed;}else{root.quaternion.copy(original);root.updateWorldMatrix(true,true);}
  }
 }
 // Wheelchair: tilt the visual child, not the navigation root, preserving heading
 // and the actual horizontal pawn position. One candidate per frame, no forced fit.
 if(tyres&&meshes.length===4&&chairPose?.parent===root){
  const centres=meshes.map(mesh=>{const p=root.worldToLocal(mesh.getWorldPosition(new T.Vector3()));return [p.x,p.z];});
  const proposal=wheelchairTiltProposal(plan,centres);
  chairFit={mode:'rigid-four-wheel-bounded-tilt-v584',attempted:false,accepted:false,proposal,candidateGap:null,baseGap};
  if(proposal&&baseGap>.004&&Math.hypot(proposal.pitch,proposal.roll)>.002){
   chairFit.attempted=true;
   const upright=chairPose.quaternion.clone();
   chairPose.quaternion.copy(upright).multiply(new T.Quaternion().setFromAxisAngle(axisX,proposal.pitch)).multiply(new T.Quaternion().setFromAxisAngle(axisZ,proposal.roll));
   const trial=groupContactPlan(sampleGroups(root,meshes,true),heightAt);
   chairFit.candidateGap=trial?.worstContactGap??null;
   if(betterContactPose(plan,trial)){
    plan=trial;appliedPitch=proposal.pitch;appliedRoll=proposal.roll;chairFit.accepted=true;
   }else{chairPose.quaternion.copy(upright);root.updateWorldMatrix(true,true);}
  }
  chairFit.residual=plan.worstContactGap;
  chairFit.state=plan.worstContactGap<=.004?'sampled-treads-close':'residual-gap';
  // maxGap still describes the lower tyre envelope, not a floating tyre.
  chairFit.treadEnvelopeMaxGap=plan.maxGapAfter;
 }
 root.position.y+=plan.shift;root.updateWorldMatrix(true,true);
 return {status:'supported',contactMeshes:meshes.length,samples:plan.valid,correction:plan.shift,minGap:plan.minGapAfter,maxGap:plan.maxGapAfter,worstContactGap:plan.worstContactGap,contacts:plan.groupsAfter,baseWorstContactGap:baseGap,pitchRadians:appliedPitch,rollRadians:appliedRoll,...(chairFit?{chairFit}:{}),supportModel:'analytic-terrain-and-road-triangles',mode:'contact-vertices-on-model-support'};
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
