import * as T from 'three';
import {planCoastalWaterCells} from './v549-visual-model.js?v=v551';
// One draw batch per material. No independent loop, extra camera or projection.
export function mountCoastalWaterArt(scene,cover,options){
 const plan=planCoastalWaterCells(cover,options),g=new T.Group();g.name='沿海水域分類縮景（非魚塭實測界址）';scene.add(g);
 const n=plan.cells.length,unit=new T.BoxGeometry(1,1,1),o=new T.Object3D(),color=new T.Color();
 let expanded=0;
 if(n){
  // V5.96 fish-pond redesign (same planned cells and audit footprints). Each
  // cell grows to its full source-cell size where the same clearance test
  // passes, so neighbouring cells meet and share dikes and the coast reads as
  // continuous aquaculture blocks. Ponds sit in an aligned 2x2 (or 2x1) grid
  // with narrow dikes and a calm, consistent teal palette.
  const bank=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.96}),n);
  const water=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.22,metalness:.05,polygonOffset:true,polygonOffsetFactor:-1}),n*4);
  const glint=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.6}),n);
  const put=(mesh,i,x,y,z,w,h,d,tint)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.set(tint));};
  const hide=(mesh,i)=>put(mesh,i,0,-9,0,0,0,0,'#000000');
  const waters=['#3d9a98','#46a39c','#3a9090','#4aa7a0','#5aae9c'];
  const rand=(a,b,k)=>{const v=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return v-Math.floor(v);};
  plan.cells.forEach((p,i)=>{
   let {x,z,hx,hz,y}=p;
   const fx=hx/p.scale*1.46,fz=hz/p.scale*1.46;
   if(options.clear?.(x,z,Math.hypot(fx,fz))){hx=fx;hz=fz;expanded++;}
   put(bank,i,x,y+.002,z,2*hx,.034,2*hz,'#b3a77e');
   const dike=Math.min(.028,Math.min(hx,hz)*.14),nx=hx>.11?2:1,nz=hz>.11?2:1;
   for(let k=0;k<4;k++){
    const a=k%2,b=Math.floor(k/2);
    if(a>=nx||b>=nz){hide(water,i*4+k);continue;}
    const w=(2*hx-dike*(nx+1))/nx,d=(2*hz-dike*(nz+1))/nz;
    const px=x-hx+dike+w/2+a*(w+dike),pz=z-hz+dike+d/2+b*(d+dike);
    put(water,i*4+k,px,y+.016,pz,w,.012,d,waters[Math.floor(rand(p.i*2+a,p.j*2+b,1)*waters.length)]);
   }
   if(rand(p.i,p.j,7)<.45){const w=(2*hx-dike*(nx+1))/nx;put(glint,i,x-hx+dike+w*.7,y+.024,z,Math.min(.05,w*.25),.005,.026,'#f2f5ee');}else hide(glint,i);
  });
  for(const mesh of [bank,water,glint]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;g.add(mesh);}
  bank.name='分類水域示意堤埂';water.name='分類水域藍綠水面';glint.name='分類水域水車白沫';
 }
 const {cells,...receipt}=plan;
 return {...receipt,rendered:n,expandedToSourceCell:expanded,footprints:cells.map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-water-miniature'}))};
}
