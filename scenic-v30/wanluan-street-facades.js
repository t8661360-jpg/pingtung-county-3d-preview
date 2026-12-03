import * as T from 'three';
import {WANLUAN_STREET,WANLUAN_SHOPS,clearWanluanShop} from './wanluan-street-model.js';

// Roads, arcades and shared masonry palette are original game assets; no businesses depicted.
export function buildWanluanFacades(){
 const scene=new T.Group(),materials=new Map(),cube=new T.BoxGeometry(1,1,1);
 const make=(parent,color,x,y,z,w,h,d)=>{
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.94}));
  const o=new T.Mesh(cube,materials.get(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 };
 const span=WANLUAN_STREET.length+.8,z=2-WANLUAN_STREET.length/2;
 make(scene,'#c3ad91',0,-.16,z,15,.30,span);
 make(scene,'#867a70',0,-.013,z,4.9,.024,span);
 for(let side of [-1,1]){
  make(scene,'#b8a08c',side*2.73,.05,z,.55,.11,span);
  make(scene,'#e1bf98',side*2.49,.061,z,.07,.017,span);
 }
 // Original stamped-brick accents at the street edge; flat, shared and off the travel lane.
 const bricks=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:'#d5b69e',roughness:.98}),160);
 const brick=new T.Object3D();let mark=0;
 for(const side of [-1,1])for(let i=0;i<40;i++)for(let row=0;row<2;row++){
  brick.position.set(side*(2.63+row*.21),.116,1.88-i*.722-row*.23);
  brick.scale.set(.145,.011,.53);brick.rotation.set(0,0,0);brick.updateMatrix();bricks.setMatrixAt(mark,brick.matrix);
  bricks.setColorAt(mark++,new T.Color((i+row)%4===0?'#bd9b81':'#d9bba4'));
 }
 bricks.instanceMatrix.needsUpdate=true;if(bricks.instanceColor)bricks.instanceColor.needsUpdate=true;scene.add(bricks);
 for(const shop of WANLUAN_SHOPS){
  if(!clearWanluanShop(shop))continue;
  const frontage=new T.Group(),h=shop.stories===2?3.82:2.79;
  frontage.position.set(shop.x,0,shop.z);frontage.rotation.y=shop.x>0?-Math.PI/2:Math.PI/2;scene.add(frontage);
  const w=shop.depth,d=shop.width,edge=d/2;
  make(frontage,shop.paint,0,h/2,0,w,h,d);
  make(frontage,'#6a5044',0,h+.105,0,w+.19,.21,d+.17);
  make(frontage,'#51443b',0,1.00,edge+.025,1.40,1.92,.06);
  make(frontage,shop.trim,0,2.24,edge+.06,2.25,.32,.13);
  make(frontage,'#e6c587',0,2.25,edge+.142,1.87,.12,.035);
  // Modest colour variation and a suspended fixture attached to the awning frame.
  for(const side of [-1,1]){
   make(frontage,'#cbb288',side*1.33,.25,edge+.13,.61,.23,.26);
   make(frontage,'#514c40',side*1.36,1.65,edge+.126,.53,.072,.19);
  }
  if(shop.stories===2){
   make(frontage,'#75604e',1.02,1.94,edge+.65,.035,.24,.035);
   make(frontage,'#bf785d',1.02,1.77,edge+.65,.19,.19,.17);
   make(frontage,'#e0ae7c',1.02,1.66,edge+.65,.19,.035,.17);
  }

  for(const s of [-1,1]){
   make(frontage,'#725a4d',s*1.39,.98,edge+.05,.53,1.48,.10);
   if(shop.stories===2)make(frontage,'#506e66',s*.82,3.11,edge+.041,.81,.90,.088);
   make(frontage,'#8c7561',s*1.52,1.03,edge+.78,.10,2.06,.10);
  }
  const segments=10;
  for(let i=0;i<segments;i++) {
   const awn=make(frontage,i%2?'#e4c79c':shop.trim,(i+.5-segments/2)*.33,2.075,edge+.47,.332,.055,.93);
   awn.rotation.x=.14;
  }
 }
 // Unnamed low roofs and greenery suggest the street continues beyond the walkable vignette.
 // Their projected footprint always stays outside the street; no visitable shops or new routes.
 const far=-WANLUAN_STREET.length-5,tree=new T.IcosahedronGeometry(1,1);
 make(scene,'#c3ad91',0,-.16,far,19,.30,13.25);
 make(scene,'#867a70',0,-.013,far,4.9,.024,13.25);
 for(const side of [-1,1]){
  make(scene,'#c5ae98',side*2.73,.012,far,.55,.06,13.25);
  for(let i=0;i<3;i++){
   const near=side*(5.25+i*1.95),back=-28.5-i*4.25+(side===1?-.7:0),height=[2.54,2.08,2.85][i];
   make(scene,['#aa9a7d','#b3a68d','#a7aa90'][i],near,height*.5,back,2.85,height,2.32);
   make(scene,['#705d4d','#786758','#617367'][i],near,height+.09,back-.03,3.05,.18,2.48);
  }
  for (let i=0;i<3;i++){
   const x=side*(4.65+i*2.38), zz=-31.2-i*4.1+(side===1?.8:0), h=[2.60,3.24,2.98][i];
   make(scene,'#7c6852',x,h*.38,zz,.17,h*.76,.17);
   for(const [dx,dy,dz,scale,color] of [[0,0,0,.87,'#7c9369'],[.55,-.28,.13,.69,'#8b9f75'],[-.46,-.24,-.20,.67,'#6d8764']]){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.95}));
    const crown=new T.Mesh(tree,materials.get(color));crown.position.set(x+dx,h+dy,zz+dz);
    crown.scale.set(scale,scale*.87,scale*.88);scene.add(crown);
   }
  }
 }
 return scene;
}
