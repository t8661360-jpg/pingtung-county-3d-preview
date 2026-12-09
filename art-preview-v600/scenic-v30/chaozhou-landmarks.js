import * as THREE from 'three';
import {ISLANDS,insideIsland} from './islands.js';
import {isProtectedRoad} from './roads.js';
import {railClear,railFootprintClear} from './terrain-rail-clearance.js';
// Two real-world-inspired miniature attractions, independent of welfare venues.
export const CHAOZHOU_LANDMARKS=[
 {id:'linhou-silin',name:'林後四林平地森林園區',source:'https://www.forest.gov.tw/0000212'},
 {id:'dachaozhou-lake',name:'大潮州人工湖',source:'https://service.cca.gov.tw/File/Get/cca/zh-tw/bQEd1gS2cq4qsKC'}
];
export function mountChaozhouLandmarks(world){
 const island=ISLANDS.find(a=>a.id==='chaozhou'),index=ISLANDS.indexOf(island);
 const root=new THREE.Group();root.name='潮州森林與人工湖景觀';world.add(root);
 const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.86,...extra});
 const dark=mat(0x478a6d),light=mat(0x82bb86),trunk=mat(0x91795c),sand=mat(0xded5a9),blue=mat(0x71c6cf,{roughness:.26,metalness:.08}),wood=mat(0xb88c63),white=mat(0xfff0d6);
 const add=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o};
 const plaque=(text,x,z)=>{
  const c=document.createElement('canvas');c.width=640;c.height=110;
  const ctx=c.getContext('2d');ctx.fillStyle='#fff7df';ctx.fillRect(0,0,640,110);
  ctx.strokeStyle='#5b9881';ctx.lineWidth=8;ctx.strokeRect(4,4,632,102);
  ctx.fillStyle='#326954';ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,320,56,610);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));sprite.position.set(x,1.45,z);sprite.scale.set(2.45,.42,1);root.add(sprite);
 };
 // The compact lake occupies the south-eastern green belt; no player collision objects.
 const lakeX=island.cx-1.5,lakeZ=island.cz+1.65;
 if(insideIsland(lakeX,lakeZ,index)&&!isProtectedRoad(lakeX,lakeZ,.65)&&railFootprintClear(lakeX,lakeZ,.97,.73)){
  const ring=add(root,new THREE.CircleGeometry(1,40),sand,lakeX,.105,lakeZ);ring.rotation.x=-Math.PI/2;ring.scale.set(.82,.54,1);
  const lake=add(root,new THREE.CircleGeometry(1,40),blue,lakeX,.115,lakeZ);lake.rotation.x=-Math.PI/2;lake.scale.set(.7,.43,1);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5,x=lakeX+Math.cos(a)*.86,z=lakeZ+Math.sin(a)*.58;
   if(isProtectedRoad(x,z,.25)||!railClear(x,z,.89))continue;
   add(root,new THREE.CylinderGeometry(.018,.025,.23,5),light,x,.20,z);
  }
  plaque('大潮州人工湖',lakeX,lakeZ-.7);
 }
 // Linhou Silin: a modest forest patch with open pedestrian gaps and low visual density.
 const fx=island.cx-1.5,fz=island.cz-1.0;
 for(let i=0;i<17;i++){
  const a=i*2.399963,r=.3+(i%5)*.27,x=fx+Math.cos(a)*r,z=fz+Math.sin(a)*r;
  if(!insideIsland(x,z,index)||isProtectedRoad(x,z,.57)||!railClear(x,z,1.16))continue;
  add(root,new THREE.CylinderGeometry(.038,.055,.39,7),trunk,x,.29,z);
  add(root,new THREE.IcosahedronGeometry(.23+(i%3)*.04,1),i%3?light:dark,x,.62,z);
 }
 if(insideIsland(fx,fz,index))plaque('林後四林平地森林園區',fx,fz-1.3);
 // Forest-stage inspiration: a small low platform, no oversized props.
 const sx=fx+.1,sz=fz+.3;
 if(!isProtectedRoad(sx,sz,.5)&&railClear(sx,sz,1.24))
  add(root,new THREE.CylinderGeometry(.38,.4,.09,20),wood,sx,.15,sz);
 return root;
}
