// Art-only woods for the Wutai shoulder pilot: not a claim about land cover or species.
import * as T from 'three';
import {fitGroundedStem,groundedAudit,recordRoot} from './grounded-vegetation-v574.js?v=v574';
export function mountRidgeForest(parent,center,heightAt,clear,landAt){
 const trees=[];
 const x0=center[0],z0=center[1],hash=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n);};
 for(let i=-19;i<=21;i++)for(let j=-17;j<=15;j++){
  const x=x0+i*1.12+(hash(i,j)-.5)*.62,z=z0+j*1.07+(hash(j,i)-.5)*.58;
  const dx=x-x0,dz=z-z0;
  if(Math.hypot(dx,dz)<2.35||Math.hypot(dx-1.8,dz+1.0)<1.4)continue;
  const shoreFade=Math.max(0,Math.min(1,(1.04-Math.max(Math.abs(dx*.79+dz*.66)/27,Math.abs(dz*.79-dx*.66)/16))/.40));
  const clump=.48+.24*Math.sin(i*.48+j*.32+Math.cos(j*.73))+.20*Math.cos(j*.50-i*.71);
  if(hash(i+22,j-34)>(.08+.38*clump)*shoreFade)continue;
  const h=heightAt(x,z),size=.84+hash(i-11,j+6)*.81, r=.46*size;
  if(h<.68||!clear(x,z,r))continue;
  // Keep trunk upright and buried slightly in the rendered slope. Verify the
  // footprint is continuous terrain, not above a mesh edge or another surface.
  if(![[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>{const y=heightAt(x+a,z+b);return y>.55&&Math.abs(y-h)<.65;}))continue;
  trees.push({x,z,y:h,size,radius:.12*size,kind:'ridge-tree',tone:hash(i,j+1)});
 }
 // Keep the original checked planting locations and trunk collision radius.
 // Four instanced parts: tapered stem and an asymmetric broadleaf silhouette.
 // Per-tree yaw, crown proportions and palette are deterministic.
 const specs=[
  [new T.CylinderGeometry(.025,.055,.48,7),'#8b694c',0,.20,0,1,1,1],
  [new T.IcosahedronGeometry(.30,2),'#47795c',0,.55,0,1.03,.87,.96],
  [new T.IcosahedronGeometry(.23,1),'#6b9b66',.15,.64,-.06,.95,1.06,.90],
  [new T.IcosahedronGeometry(.19,1),'#89aa68',-.12,.72,.09,.91,.88,1.04]
 ];
 const rootAudit=groundedAudit(),grounded=[];trees.forEach((d,i)=>{const breadth=.88+hash(i+17,i-3)*.22,stretch=.91+hash(i-9,i+2)*.25;const fit=fitGroundedStem({x:d.x,z:d.z,oldBottom:d.y+(.20-.24)*d.size*stretch,top:d.y+(.20+.24)*d.size*stretch,radius:.055*d.size*breadth,heightAt,landAt,maxExtension:.55});if(recordRoot(rootAudit,fit))grounded.push({...d,breadth,stretch,fit});});
 const t=new T.Object3D(),color=new T.Color();
 for(const [geo,base,x,y,z,sx,sy,sz] of specs){
  if(!grounded.length)break;
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.94}),grounded.length);
  mesh.name='霧臺山坡｜多層闊葉林';mesh.receiveShadow=true;
  grounded.forEach((d,i)=>{
   const angle=d.tone*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle),{breadth,stretch,fit}=d;
   const stem=geo===specs[0][0];
   t.position.set(d.x+(x*c-z*s)*d.size,stem?fit.centerY:d.y+y*d.size*stretch,d.z+(x*s+z*c)*d.size);
   t.scale.set(d.size*sx*breadth,stem?fit.height/.48:d.size*sy*stretch,d.size*sz*breadth);
   t.rotation.set(0,-angle,0);t.updateMatrix();
   mesh.setMatrixAt(i,t.matrix);
   color.set(base).multiplyScalar(.82+.29*d.tone);mesh.setColorAt(i,color);
  });
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();parent.add(mesh);
 }
 grounded.audit=rootAudit;return grounded;
}
