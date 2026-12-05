import * as THREE from 'three';
import {DAWU_ISLAND,DAWU_TRAIL,DAWU_SPOTS,dawuHeight,dawuPoint} from './dawu-terrain.js';
import {surfaceFinish} from './detail-materials.js';
import {buildDawuSerow,SEROW_SHELF} from './dawu-serow.js';
import {railFootprintClear} from './terrain-rail-clearance.js';

const tau=Math.PI*2;
const [serowX,serowZ]=SEROW_SHELF;
const hash=(a,b=0)=>{const n=Math.sin(a*14.47+b*29.63+1.23)*48213.109;return n-Math.floor(n);};
const smooth=(a,b,v)=>{const t=THREE.MathUtils.clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export function mountDawuIsland(world,{mobile=false}={}){
 const root=new THREE.Group();root.name='大武山島｜遊戲地景';root.position.set(DAWU_ISLAND.cx,0,DAWU_ISLAND.cz);world.add(root);
 const steps=mobile?42:68,meshGeometry=new THREE.PlaneGeometry(11.8,9.8,steps,steps);
 meshGeometry.rotateX(-Math.PI/2);meshGeometry.translate(-.85,0,-1.72);
 const pos=meshGeometry.getAttribute('position'),colors=[];
 const meadow=new THREE.Color('#778d65'),grass=new THREE.Color('#647b58'),forest=new THREE.Color('#526849'),slate=new THREE.Color('#777c72'),stone=new THREE.Color('#566466');
 const tmp=new THREE.Color();
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=dawuHeight(x,z),d=.16;
  pos.setY(i,y-.016);
  const slope=Math.hypot(dawuHeight(x+d,z)-dawuHeight(x-d,z),dawuHeight(x,z+d)-dawuHeight(x,z-d))/(2*d);
  const vein=.52+.22*Math.sin(x*2.6+z*1.37)+.17*Math.sin(x*5.38-z*2.04)+.055*(hash(i)-.5);
  tmp.copy(grass).lerp(forest,smooth(.10,1.4,y));
  tmp.lerp(stone,smooth(.53,1.63,slope)*(.61+.28*vein));
  tmp.lerp(slate,smooth(2.2,4.5,y)*(.55+vein*.31));
  tmp.lerp(meadow,1-smooth(.12,.58,y));
  tmp.multiplyScalar(.91+.18*vein);colors.push(tmp.r,tmp.g,tmp.b);
 }
 meshGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));meshGeometry.computeVertexNormals();
 const shape=new THREE.Mesh(meshGeometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98}));
 shape.name='雙峰與侵蝕山稜';shape.receiveShadow=true;shape.castShadow=!mobile;root.add(shape);
 const route=new THREE.CatmullRomCurve3(DAWU_TRAIL.map(([x,z])=>new THREE.Vector3(x,.111,z)));
 const samples=route.getSpacedPoints(85),lane=[],indices=[];
 for(let i=0;i<samples.length;i++){
  const p=samples[i],a=samples[Math.max(0,i-1)],b=samples[Math.min(i+1,samples.length-1)],dx=b.x-a.x,dz=b.z-a.z,q=Math.hypot(dx,dz);
  const width=.24+.055*Math.sin(i*.43)+.018*hash(i);
  for(const side of [-1,1])lane.push(p.x+side*dz/q*width,p.y,p.z-side*dx/q*width);
  if(i){const k=i*2;indices.push(k-2,k-1,k,k,k-1,k+1);}
 }
 const roadG=new THREE.BufferGeometry();roadG.setAttribute('position',new THREE.Float32BufferAttribute(lane,3));roadG.setIndex(indices);roadG.computeVertexNormals();
 const gravel=new THREE.MeshStandardMaterial({color:'#9c9078',side:THREE.DoubleSide,roughness:1});
 surfaceFinish(gravel,'stone');
 const trail=new THREE.Mesh(roadG,gravel);trail.name='山麓碎石步道';root.add(trail);
 const canopy=new THREE.ConeGeometry(1,1,8,2);const bark=new THREE.CylinderGeometry(.56,1,1,6);
 const pineMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.91});
 const barkMat=new THREE.MeshStandardMaterial({color:'#544b3d',roughness:.94});
 const n=mobile?76:112,branches=new THREE.InstancedMesh(canopy,pineMat,n*3),trunks=new THREE.InstancedMesh(bark,barkMat,n);
 branches.name='鐵杉樹冠';trunks.name='鐵杉樹幹';root.add(branches,trunks);
 const part=new THREE.Object3D();let trees=0;
 function put(mesh,i,x,y,z,sx,sy,sz,yaw=0,lean=0,color){
  part.position.set(x,y,z);part.scale.set(sx,sy,sz);part.rotation.set(lean,yaw,lean*.3);part.updateMatrix();
  mesh.setMatrixAt(i,part.matrix);if(color)mesh.setColorAt(i,color);
 }
 const palette=['#344f42','#40604d','#4b6750','#576e53'].map(c=>new THREE.Color(c));
 for(let i=0;trees<n&&i<n*6;i++){
  const x=-6.3+12.6*hash(i,2),z=-6.35+10.15*hash(i,3),y=dawuHeight(x,z);
  if(Math.hypot(x-serowX,z-serowZ)<.90||(y<.28&&!(hash(i,13)>.52&&z<2.5&&x*x/39+z*z/45<1))||y>4.75||samples.some(p=>Math.hypot(p.x-x,p.z-z)<.78)||!railFootprintClear(root.position.x+x,root.position.z+z,.45,.45))continue;
  const h=.72+hash(i,4)*.93,r=h*(.23+hash(i,5)*.07),yaw=hash(i,6)*tau,lean=(hash(i,8)-.5)*.12;
  put(trunks,trees,x,y+h*.47,z,.055,h,.051,yaw,lean);
  for(let j=0;j<3;j++){
   const s=1-j*.22;
   put(branches,trees*3+j,x+(j-1)*.04,y+h*(.54+j*.178),z,r*s,h*.54,r*s*.9,yaw+j*.19,lean,palette[(i+j)%palette.length]);
  }
  trees++;
 }
 trunks.count=trees;branches.count=trees*3;trunks.instanceMatrix.needsUpdate=true;branches.instanceMatrix.needsUpdate=true;branches.instanceColor.needsUpdate=true;
 trunks.castShadow=!mobile;branches.castShadow=!mobile;
 const timber=new THREE.MeshStandardMaterial({color:'#78644e',roughness:.82});surfaceFinish(timber,'timber');
 const railing=new THREE.MeshStandardMaterial({color:'#565f56',roughness:.67,metalness:.22});
 const rock=new THREE.MeshStandardMaterial({color:'#7c806f',roughness:.91});surfaceFinish(rock,'stone');
 const box=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;root.add(o);return o;};
 const [ox,oz]=DAWU_SPOTS.overlook.at;
 box(1.78,.10,1.52,ox,.13,oz,rock);
 for(let i=0;i<8;i++)box(.203,.045,1.45,ox+(.21*i-.735),.204,oz,timber);
 for(const x of [-.78,.78])for(const z of [-.65,.64])box(.048,.53,.052,ox+x,.42,oz+z,railing);
 box(1.62,.045,.041,ox,.662,oz-.64,timber);
 for(const s of [-1,1])box(.43,.045,.041,ox+s*.57,.662,oz+.63,timber);
 box(.042,.045,1.29,ox+.78,.662,oz,timber);
 box(.84,.055,.15,ox+.50,.35,oz-.39,timber);
 const rockCount=mobile?20:32,crags=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),rock,rockCount);
 crags.name='裸露板岩與風化石塊';root.add(crags);
 for(let i=0;i<rockCount;i++){
  let x,z,y;for(let j=0;j<16;j++){
   x=-3.8+7.5*hash(i,53+j),z=-4.8+5.0*hash(i,87+j);y=dawuHeight(x,z);
   if(y>.62&&y<4.4&&Math.hypot(x-serowX,z-serowZ)>.82)break;
  }
  const scale=Math.hypot(x-serowX,z-serowZ)>.82?.19+.25*hash(i,28):0;
  put(crags,i,x,y+.03,z,scale,.13+scale*.65,scale*.69,hash(i,54)*tau,.38);
 }
 crags.instanceMatrix.needsUpdate=true;
 const serow=buildDawuSerow();root.add(serow);
 const hits=[];
 for(const [id,{name,at:[x,z]}] of Object.entries(DAWU_SPOTS)){
  const [px,pz]=id==='overlook'?[x+.51,z-.42]:[x-.36,z-.38];
  box(.067,.66,.063,px,.41,pz,timber);
  const canvas=document.createElement('canvas');canvas.width=400;canvas.height=112;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#304a43';ctx.fillRect(0,0,400,112);ctx.strokeStyle='#ad9f7d';ctx.lineWidth=8;ctx.strokeRect(4,4,392,104);ctx.fillStyle='#f5eed9';ctx.font='bold 39px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,200,58,362);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Sprite(new THREE.SpriteMaterial({map,depthWrite:false}));sign.scale.set(1.56,.437,1);sign.position.set(px,.95,pz);sign.userData.dawuSpot=id;root.add(sign);hits.push(sign);
 }
 const size=64,data=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=2*i/(size-1)-1,z=2*j/(size-1)-1;
  const p=Math.max(0,1-x*x-z*z);
  const puffs=Math.max(Math.exp(-((x+.30)**2*8+(z+.08)**2*6)),.81*Math.exp(-((x-.26)**2*6+(z-.22)**2*11)));
  const k=(j*size+i)*4;data[k]=237;data[k+1]=246;data[k+2]=240;data[k+3]=Math.round(255*p**1.36*puffs*(.73+.27*hash(i,j)));
 }
 const tex=new THREE.DataTexture(data,size,size);tex.needsUpdate=true;tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;
 const clouds=[];
 for(let i=0;i<11;i++){
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,opacity:.38+(i%3)*.060,depthWrite:false}));
  sprite.scale.set(3.5+hash(i,9)*2.4,.61+hash(i,10)*.55,1);
  const offsets=[[-7.4,-1.4],[-6.0,.1],[-5.0,1.5],[-3.5,1.75],[-1.5,1.31],[.10,.46],[2.8,-3.6],[4.05,-4.2],[5.65,-3.5],[6.8,-2.55],[6.3,-1.15]];
  const [x,z]=offsets[i],y=.82+hash(i,12)*.92;
  sprite.position.set(x,y,z);root.add(sprite);clouds.push({sprite,x,y,z});
 }
 const update=(t)=>clouds.forEach(({sprite,x,y,z},i)=>{sprite.position.set(x+.58*Math.sin(t*.29+i*.8),y+.07*Math.sin(t*.26+i),z+.25*Math.sin(t*.20+i*.5));});
 return {hits,update,trail,shape,trees};
}
