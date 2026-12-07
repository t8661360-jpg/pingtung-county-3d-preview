import * as T from 'three';
import {labelOpacity} from './scene-qa-v571-model.js?v=v571';
import {displayHeight} from './coastal-render-datum.js?v=v536';
import {labelGeometry,intersectsRect,unifyLandmarks} from './LandmarkMenuAndLODSync.js?v=v542';
export function measuredBounds(target){
 if(!target)return null;
 target.updateWorldMatrix(true,true);
 const b=new T.Box3().setFromObject(target,true);
 if(b.isEmpty())return null;
 return {min:[b.min.x,displayHeight(b.min.y),b.min.z],max:[b.max.x,displayHeight(b.max.y),b.max.z]};
}
export class LandmarkLODManager{
 constructor(scene,entries,{heightAt}){
  this.entries=unifyLandmarks([],[],entries);this.group=new T.Group();this.group.name='V542 unified landmark labels';scene.add(this.group);
  this.targets=[];this.labels=[];this.projected=new T.Vector3();this.corner=new T.Vector3();this.right=new T.Vector3();this.up=new T.Vector3();
  for(const e of this.entries){
   if(e.target){
    const bounds=measuredBounds(e.target);if(bounds){e.bounds=bounds;e.labelProfile=labelGeometry(bounds);this.targets.push(e.target);e.target.userData.landmarkEntry=e;}
   }
   // No ghost building label if placement failed. The separate peak has an explicit reference label.
   if(!e.labelProfile&&e.referenceLabel){const [x,z]=e.point,y=displayHeight(heightAt(x,z));e.labelProfile={x,z,top:y,gap:.25,width:2.35,height:.46,y:y+1.45,lowerBound:y+.25};}
   if(!e.labelProfile)continue;
   const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle=e.placed?'#274d46':'#435b66';ctx.fillRect(0,0,512,100);ctx.strokeStyle='#e0bd72';ctx.lineWidth=5;ctx.strokeRect(3,3,506,94);ctx.font='bold 32px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff5db';ctx.fillText(e.placed?e.name:e.name+'｜參考點',256,50,490);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true,depthWrite:false,transparent:true}));const q=e.labelProfile;sprite.position.set(q.x,q.y,q.z);sprite.scale.set(q.width,q.height,1);sprite.visible=false;sprite.userData.landmarkEntry=e;this.group.add(sprite);e.label=sprite;this.labels.push(sprite);
  }
 }
 audit(){return this.entries.map(e=>({id:e.id,placed:e.placed,hasModel:Boolean(e.bounds),top:e.labelProfile?.top??null,y:e.labelProfile?.y??null,gap:e.labelProfile?.gap??null,lowerBound:e.labelProfile?.lowerBound??null}));}
 update(camera,canvas,activeId){
  camera.updateMatrixWorld();const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
  this.right.setFromMatrixColumn(camera.matrixWorld,0);this.up.setFromMatrixColumn(camera.matrixWorld,1);
  const candidates=[];
  for(const sprite of this.labels){
   sprite.visible=false;const e=sprite.userData.landmarkEntry,p=sprite.position;
   const distance=camera.position.distanceTo(p),active=e.id===activeId;
   if(!active&&(distance>44||camera.position.y>100))continue;
   this.projected.copy(p).project(camera);
   if(!Number.isFinite(this.projected.x+this.projected.y+this.projected.z)||Math.abs(this.projected.z)>1)continue;
   const bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
   let valid=true;
   for(const x of [-1,1])for(const y of [-1,1]){
    const c=this.corner.copy(p).addScaledVector(this.right,x*sprite.scale.x/2).addScaledVector(this.up,y*sprite.scale.y/2).project(camera);
    if(!Number.isFinite(c.x+c.y+c.z)||Math.abs(c.z)>1){valid=false;continue;}
    const px=(c.x+1)*w/2,py=(1-c.y)*h/2;
    bounds.left=Math.min(bounds.left,px);bounds.right=Math.max(bounds.right,px);bounds.top=Math.min(bounds.top,py);bounds.bottom=Math.max(bounds.bottom,py);
   }
   if(!valid||bounds.left<0||bounds.top<0||bounds.right>w||bounds.bottom>h)continue;
   const opacity=labelOpacity(distance,camera.position.y,bounds.right-bounds.left,active);if(opacity<=.02)continue;
   candidates.push({sprite,bounds,distance,active,opacity});
  }
  candidates.sort((a,b)=>Number(b.active)-Number(a.active)||a.distance-b.distance);
  const used=[];
  for(const c of candidates){if(used.some(b=>intersectsRect(b,c.bounds)))continue;c.sprite.material.opacity=c.opacity;c.sprite.visible=true;used.push(c.bounds);}
 }
 pick(ray){
  for(const hit of ray.intersectObjects([...this.labels.filter(o=>o.visible),...this.targets],true)){
   let node=hit.object;while(node){if(node.userData.landmarkEntry)return node.userData.landmarkEntry;node=node.parent;}
  }return null;
 }
 dispose(){for(const s of this.labels){s.material.map?.dispose();s.material.dispose();}this.group.removeFromParent();this.labels=[];this.targets=[];}
}
