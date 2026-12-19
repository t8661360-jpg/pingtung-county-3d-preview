import * as T from 'three';
import {planCoastalWaterCells} from './v549-visual-model.js?v=v551';
// One draw batch per material. No independent loop, extra camera or projection.
export function mountCoastalWaterArt(scene,cover,options){
 const plan=planCoastalWaterCells(cover,options),g=new T.Group();g.name='沿海水域分類縮景（非魚塭實測界址）';scene.add(g);
 const n=plan.cells.length,unit=new T.BoxGeometry(1,1,1),o=new T.Object3D(),color=new T.Color();
 if(n){
  // V5.96 visual pass. Same planned cells and checked footprints; only the
  // drawing changed. Each cell is a low earthen pad holding one to three
  // ponds of different widths and water tones, turned a few degrees, with a
  // paddle aerator and foam on some of them, so the coast no longer reads as
  // one stamped grid of identical squares.
  const bank=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),n);
  const water=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.06,polygonOffset:true,polygonOffsetFactor:-1}),n*3);
  const glint=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.6}),n*3);
  const put=(mesh,i,x,y,z,w,h,d,tint,yaw=0)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.set(tint));};
  const hide=(mesh,i)=>put(mesh,i,0,-9,0,0,0,0,'#000000');
  const banks=['#b7ab82','#aaa57a','#a3ab7c','#bfb08a'],waters=['#2f8d88','#46a498','#5fb4a0','#3a8c9c','#79bda4','#62a78c','#3f9a8e'];
  const rand=(a,b,k)=>{const v=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return v-Math.floor(v);};
  plan.cells.forEach((p,i)=>{
   const {x,z,hx,hz,y}=p,yaw=(rand(p.i,p.j,1)-.5)*.3,c=Math.cos(yaw),s=Math.sin(yaw);
   const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
   put(bank,i,x,y+.004,z,2*hx,.05,2*hz,banks[Math.floor(rand(p.i,p.j,2)*banks.length)],yaw);
   const alongX=hx>=hz,long=alongX?hx:hz,short=alongX?hz:hx,rim=Math.min(.03,short*.2);
   const count=Math.max(1,Math.min(3,Math.floor((long-rim)/.07),1+Math.floor(rand(p.i,p.j,3)*3)));
   const usable=2*long-rim*(count+1),weights=Array.from({length:count},(_,k)=>.7+rand(p.i,p.j,4+k)*.6),total=weights.reduce((a,b)=>a+b,0);
   let cursor=-long+rim;
   for(let k=0;k<3;k++){
    if(k>=count){hide(water,i*3+k);hide(glint,i*3+k);continue;}
    const len=usable*weights[k]/total,mid=cursor+len/2;cursor+=len+rim;
    const [px,pz]=alongX?at(mid,0):at(0,mid),w=alongX?len:2*(short-rim),d=alongX?2*(short-rim):len;
    put(water,i*3+k,px,y+.0225,pz,w,.016,d,waters[Math.floor(rand(p.i,p.j,8+k)*waters.length)],yaw);
    // Paddle aerator with a foam patch on roughly half of the ponds.
    if(rand(p.i,p.j,12+k)<.5&&Math.min(w,d)>.07){const [fx,fz]=alongX?at(mid+len*.18,short*.25):at(short*.25,mid+len*.18);put(glint,i*3+k,fx,y+.032,fz,Math.min(.05,w*.3),.006,Math.min(.03,d*.22),'#f3f6ee',yaw);}
    else hide(glint,i*3+k);
   }
  });
  for(const mesh of [bank,water,glint]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;g.add(mesh);}
  bank.name='分類水域示意堤埂';water.name='分類水域藍綠水面';glint.name='分類水域水車白沫';
 }
 const {cells,...receipt}=plan;
 return {...receipt,rendered:n,footprints:cells.map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-water-miniature'}))};
}
