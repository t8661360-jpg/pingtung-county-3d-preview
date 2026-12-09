import * as T from 'three';
import {planCoastalWaterCells} from './v549-visual-model.js?v=v551';
// One draw batch per material. No independent loop, extra camera or projection.
export function mountCoastalWaterArt(scene,cover,options){
 const plan=planCoastalWaterCells(cover,options),g=new T.Group();g.name='沿海水域分類縮景（非魚塭實測界址）';scene.add(g);
 const n=plan.cells.length,unit=new T.BoxGeometry(1,1,1),o=new T.Object3D(),color=new T.Color();
 if(n){
  const bank=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.94}),n*4);
  const water=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.05,polygonOffset:true,polygonOffsetFactor:-1}),n);
  const glint=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xffffff,roughness:.65}),n*2);
  const put=(mesh,i,x,y,z,w,h,d,tint)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.set(tint));};
  plan.cells.forEach((p,i)=>{
   const {x,z,hx,hz,y,tone}=p,t=Math.min(.065,hx*.16,hz*.16),h=.067;
   put(water,i,x,y,z,2*(hx-t),.023,2*(hz-t),tone>.5?'#3e9393':'#4eaaa0');
   put(bank,i*4,x,y+.014,z-hz+t/2,2*hx,h,t,'#a59a70');put(bank,i*4+1,x,y+.014,z+hz-t/2,2*hx,h,t,'#b5a67e');
   put(bank,i*4+2,x-hx+t/2,y+.014,z,t,h,2*(hz-t),'#938d67');put(bank,i*4+3,x+hx-t/2,y+.014,z,t,h,2*(hz-t),'#b3a47a');
   for(let k=0;k<2;k++)put(glint,i*2+k,x+hx*(k-.5)*.56,y+.016,z+hz*(k-.5)*.62,hx*.38,.004,Math.min(.014,hz*.06),'#7ec2b8');
  });
  for(const mesh of [bank,water,glint]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;g.add(mesh);}
  bank.name='分類水域示意堤埂';water.name='分類水域藍綠水面';glint.name='分類水域水光';
 }
 const {cells,...receipt}=plan;
 return {...receipt,rendered:n,footprints:cells.map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-water-miniature'}))};
}
