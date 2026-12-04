import * as T from 'three';
import {OVERPASS_DECK_RISE,OVERPASS_RAMP} from './fangliao-overpass-profile.js';
export function mountFangliaoOverpass(scene,span,clearRail) {
 const concrete=new T.MeshStandardMaterial({color:'#a49f8f',roughness:.91});
 const rail=new T.MeshStandardMaterial({color:'#d6d2be',roughness:.8});
 const edge=new T.MeshStandardMaterial({color:'#b7ad95',roughness:.92});
 const bar=(s,t,offset,width,thick,dY,material)=>{
  const [x,z]=span.point(s,offset),[u,v]=span.point(t,offset);
  const a=new T.Vector3(x,span.at(s)+dY,z),b=new T.Vector3(u,span.at(t)+dY,v);
  const direction=b.clone().sub(a);
  const mesh=new T.Mesh(new T.BoxGeometry(width,thick,direction.length()+.015),material);
  mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),direction.normalize());
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 };
 const bounds=[-OVERPASS_RAMP,0,span.length,span.length+OVERPASS_RAMP];
 for(let i=1;i<bounds.length;i++){
  const a=bounds[i-1],b=bounds[i],n=Math.ceil((b-a)/.42);
  for(let j=0;j<n;j++){
   const s=a+(b-a)*j/n,t=a+(b-a)*(j+1)/n;
   if(span.at((s+t)/2)<.08)continue;
   bar(s,t,0,1.12,.18,.034,concrete);
   for(const sign of [-1,1]){bar(s,t,sign*.51,.068,.13,.205,rail);bar(s,t,sign*.51,.084,.036,.28,edge);}
  }
 }
 let posts=0;
 for(let s=-OVERPASS_RAMP+.6;s<span.length+OVERPASS_RAMP;s+=.78){
  const h=span.at(s),p=span.point(s);
  if(h<.42||!clearRail(p,.37))continue;
  const m=new T.Mesh(new T.BoxGeometry(.34,h,.31),concrete);
  m.position.set(p[0],h*.5,p[1]);m.castShadow=true;scene.add(m);posts++;
 }
 return {posts,clearance:OVERPASS_DECK_RISE-.056};
}
