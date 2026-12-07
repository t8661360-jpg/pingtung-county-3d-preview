// Illustrative regional landscape. The geometry is decorative, not surveyed
// farmland parcels, land cover or individual tree locations. Terrain and routes
// remain the authoritative geography. Keep additions bounded and instanced.
import * as T from 'three';
const hash=(i,j,k=0)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x);};
export function mountLandscapeMosaic(scene,{geo,heightAt,landAt,clear,mobile=false}){
 const patches=[],woods=[];
 const box=(a,b)=>{const p=geo(...a),q=geo(...b);return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];};
 const flat=box([120.445,22.78],[120.64,22.43]);
 // Jitter the cells but keep an open lane between each rectangular miniature.
 const [x0,z0,x1,z1]=flat;
 const fieldStep=5.0;
 for(let i=0;x0+i*fieldStep<x1;i++)for(let j=0;z0+j*fieldStep<z1;j++){
  if(patches.length>=(mobile?195:300))break;
  const x=x0+(i+.5)*fieldStep+(hash(i,j)-.5)*.7,z=z0+(j+.5)*fieldStep+(hash(j,i,1)-.5)*.7;
  const clump=.56+.21*Math.sin(i*.69+j*.36)+.17*Math.cos(j*.52-i*.37);
  if(hash(i,j,3)>clump)continue;
  const width=2.7+hash(i,j,2)*1.35,depth=2.6+hash(j,i,2)*1.15;
  const radius=Math.hypot(width,depth)*.5+.15;
  const y=heightAt(x,z);
  if(!Number.isFinite(y)||y>.07||!clear(x,z,radius))continue;
  const samples=[[0,0],[-width/2,-depth/2],[-width/2,depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,0],[width/2,0],[0,-depth/2],[0,depth/2]];
  if(!samples.every(([u,v])=>landAt(x+u,z+v)==='main'&&Math.abs(heightAt(x+u,z+v)-y)<.035))continue;
  patches.push({x,z,y,width,depth,tone:Math.floor(hash(i,j,4)*5),rows:hash(i,j,5)>.55});
 }
 const g=new T.Group();g.name='屏東平原｜田園地景示意';scene.add(g);
 const stamp=new T.Object3D(),tone=new T.Color();
 const apply=(m,i,x,y,z,sx,sy,sz,c,angle=0)=>{stamp.position.set(x,y,z);stamp.scale.set(sx,sy,sz);stamp.rotation.set(0,angle,0);stamp.updateMatrix();m.setMatrixAt(i,stamp.matrix);if(c)m.setColorAt(i,tone.set(c));};
 const fieldPalette=['#779b4d','#a8b760','#c7ae66','#628b62','#91ad77'];
 const rowPalette=['#adc577','#d0cb7e','#e2cb8b','#8bb184','#c1d49b'];
 const make=(geometry,count,name)=>{const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0xffffff,roughness:.96}),count);m.name=name;m.receiveShadow=true;g.add(m);return m;};
 if(patches.length){
  const tiles=make(new T.BoxGeometry(1,1,1),patches.length,'農田色塊與田埂');
  const rows=make(new T.BoxGeometry(1,1,1),patches.length*6,'立體作物細列');
  const edges=make(new T.BoxGeometry(1,1,1),patches.length*4,'田埂邊界');
  let k=0,b=0;
  patches.forEach((p,i)=>{
   const {x,y,z,width:w,depth:d,tone:t}=p;
   apply(tiles,i,x,y+.032,z,w,.045,d,fieldPalette[t]);
   for(let n=0;n<6;n++){
    const offset=(n-2.5)/6;
    if(p.rows)apply(rows,k++,x+offset*w,y+.071,z,w*.065,.035,d*.88,rowPalette[t]);
    else apply(rows,k++,x,y+.071,z+offset*d,w*.88,.035,d*.065,rowPalette[t]);
   }
   for(const sign of [-1,1]){
    apply(edges,b++,x,y+.051,z+sign*d*.5,w,.062,.09,'#bcaf7d');
    apply(edges,b++,x+sign*w*.5,y+.051,z,.09,.062,d,'#bcaf7d');
   }
  });
  for(const m of [tiles,rows,edges]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
 }
 // Forest islands follow the existing elevation surface. Sample only playable
 // mainland, keeping roads, waterways and the original art footprints clear.
 const [a,b,c,d]=box([120.62,22.86],[120.88,22.19]);
 const step=mobile?3.7:3.0;
 for(let i=0;a+i*step<c;i++)for(let j=0;b+j*step<d;j++){
  if(woods.length>=(mobile?310:540))break;
  const x=a+(i+.5)*step+(hash(i,j,8)-.5)*step*.8,z=b+(j+.5)*step+(hash(j,i,9)-.5)*step*.8;
  const clump=.48+.26*Math.sin(i*.38+j*.42)+.2*Math.cos(j*.6-i*.32);
  if(hash(i,j,10)>clump||landAt(x,z)!=='main')continue;
  const y=heightAt(x,z),size=.80+hash(i,j,11)*.62,r=size*.49;
  if(!Number.isFinite(y)||y<.65||y>9.5||!clear(x,z,r))continue;
  if(![[r,0],[-r,0],[0,r],[0,-r]].every(([u,v])=>landAt(x+u,z+v)==='main'&&Math.abs(heightAt(x+u,z+v)-y)<.70))continue;
  woods.push({x,z,y,size,tone:Math.floor(hash(i,j,12)*4),radius:.13*size,kind:'landscape-tree'});
 }
 const forests=new T.Group();forests.name='山麓與山區｜闊葉林景觀示意';scene.add(forests);
 if(woods.length){
  const dark=['#3e7350','#4c8258','#668e55','#51765c'];
  const light=['#749f68','#84aa6a','#96b56c','#76a480'];
  const stem=new T.InstancedMesh(new T.CylinderGeometry(.055,.085,.58,7),new T.MeshStandardMaterial({color:'#927253',roughness:1}),woods.length);
  const crown=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),woods.length*3);
  woods.forEach((p,i)=>{
   const {x,y,z,size:s,tone:k}=p,angle=hash(i,k,13)*Math.PI*2;
   apply(stem,i,x,y+.28*s,z,s,s,s,null);
   apply(crown,i*3,x,y+.72*s,z,.43*s,.40*s,.42*s,dark[k],angle);
   apply(crown,i*3+1,x+Math.cos(angle)*.20*s,y+.89*s,z+Math.sin(angle)*.20*s,.33*s,.35*s,.31*s,light[k],angle);
   apply(crown,i*3+2,x-Math.cos(angle)*.16*s,y+1.00*s,z-Math.sin(angle)*.16*s,.27*s,.30*s,.29*s,light[(k+1)%4],angle);
  });
  for(const m of [stem,crown]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.receiveShadow=true;m.computeBoundingSphere();forests.add(m);}
 }
 const desired=geo(120.55,22.64);
 const focus=patches.reduce((best,p)=>!best||Math.hypot(p.x-desired[0],p.z-desired[1])<Math.hypot(best.x-desired[0],best.z-desired[1])?p:best,null);
 return {fields:patches.length,trees:woods.length,footprints:woods,focus:focus?[focus.x,focus.z]:desired};
}
