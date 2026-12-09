import * as THREE from 'three';
import {AVATAR_COLORS,normalizeAvatar} from './avatar-wardrobe.js';

// Original customizable low-poly figure; all clothes and accessories work with
// every gender option. Limb pivots support walk animation and wheelchair mode.
export function buildAvatarModel(group,raw,{articulatedWalk=false}={}){
 const state=normalizeAvatar(raw);
 const oldMaterials=new Set(),oldGeometries=new Set();
 group.traverse(obj=>{if(obj.isMesh){oldGeometries.add(obj.geometry);if(Array.isArray(obj.material))obj.material.forEach(m=>oldMaterials.add(m));else oldMaterials.add(obj.material)}});
 oldGeometries.forEach(g=>g?.dispose());oldMaterials.forEach(m=>m?.dispose());group.clear();
 const materials=new Map(),mat=(c,r=.85)=>{const key=c+'-'+r;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:r<.6?.10:0}));return materials.get(key)};
 const ball=(parent,r,c,x,y,z,sx=1,sy=1,sz=1)=>{
  const obj=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat(c));
  obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);parent.add(obj);return obj;
 };
 const box=(parent,w,h,d,c,x,y,z)=>{
  const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));obj.position.set(x,y,z);parent.add(obj);return obj;
 };
 const cylinder=(parent,rTop,rBottom,h,c,x,y,z)=>{
  const obj=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,h,10),mat(c));
  obj.position.set(x,y,z);parent.add(obj);return obj;
 };
 const skin=AVATAR_COLORS.skin[state.skin],eye=AVATAR_COLORS.eyeColor[state.eyeColor],hair=AVATAR_COLORS.hairColor[state.hairColor];
 const top=AVATAR_COLORS.top[state.top],pants=AVATAR_COLORS.bottom[state.bottom],shoe=AVATAR_COLORS.shoes[state.shoes];
 const silhouette=state.gender==='男'?1.04:state.gender==='女'?.97:1;
 const bodyScale={標準:1,高挑:1.13,圓潤:1.16,嬌小:.88,健美:1.11}[state.body];
 group.scale.set((state.body==='圓潤'?1.16:state.body==='健美'?1.12:1)*silhouette,bodyScale,1);
 const head=ball(group,.229,skin,0,1.17,0,state.gender==='女'?.95:1,1.06,.98);
 for(const side of [-1,1]){
  ball(group,.058,skin,side*.225,1.17,.01,.75,1,.7);
  ball(group,.061,'#fff9ef',side*.085,1.18,.201,1,.88,.65);
  ball(group,.036,eye,side*.085,1.178,.234,1,.96,.54);
  ball(group,.015,'#ffffff',side*.072,1.191,.254);
  const brow=box(group,.085,.018,.024,hair,side*.087,1.271,.191);
  brow.rotation.z=side*(state.face==='英氣'?.14:.055);
  if(state.face==='圓眼'||state.face==='柔和')
   ball(group,.015,'#5c4a40',side*.145,1.155,.19);
  ball(group,.025,'#cf8d79',side*.162,1.125,.145,1,.48,.62);
 }
 const nose=ball(group,.029,skin,0,1.108,.220,.75,.9,1.0);
 const smile=state.face==='微笑'||state.face==='柔和';
 const mouthCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.058,1.057,.214),new THREE.Vector3(0,smile?1.044:1.057,.234),
  new THREE.Vector3(.058,1.057,.214)
 ]);
 const mouth=new THREE.Mesh(new THREE.TubeGeometry(mouthCurve,10,.008,5,false),mat('#975a53'));group.add(mouth);
 // Neck and outfit, with distinctive garment topology rather than recoloring.
 cylinder(group,.077,.080,.15,skin,0,.952,0);
 const dressed=state.outfit==='正式西裝'||state.outfit==='襯衫'||state.outfit==='客家花布'||state.outfit==='水手風';
 const shirtColor=state.outfit==='正式西裝'?'#516c78':state.outfit==='襯衫'?'#f1f2e9':top;
 const torso=box(group,.40,.46,.245,shirtColor,0,.74,0);
 torso.scale.x=state.body==='健美'?1.13:state.body==='圓潤'?1.16:1;
 if(state.outfit==='正式西裝'){
  box(group,.14,.30,.032,'#f8f6eb',0,.79,.146);
  for(const side of [-1,1]){const lapel=box(group,.15,.29,.035,'#8b9ea6',side*.108,.80,.158);lapel.rotation.z=side*.24}
  for(const y of [.66,.76,.86])ball(group,.012,'#dbbd8e',0,y,.170);
 }else if(state.outfit==='襯衫'||dressed){
  const collar=box(group,.23,.055,.04,state.outfit==='客家花布'?'#efbb9e':'#f3f0e5',0,.945,.132);
  collar.rotation.z=.09;
  for(const y of [.68,.78,.88])ball(group,.014,'#d8bf91',0,y,.145);
 }else if(state.outfit==='探索背心'){
  box(group,.17,.35,.045,'#ddbe8c',-.103,.78,.15);
  box(group,.17,.35,.045,'#ddbe8c',.103,.78,.15);
  box(group,.31,.14,.06,'#bc875c',0,.62,.152);
 }else if(state.outfit==='運動服'){
  box(group,.39,.067,.025,'#f5f5e7',0,.82,.13);
  for(const side of [-1,1])box(group,.07,.27,.03,'#e1eded',side*.145,.73,.145);
 }else if(state.outfit==='水手風'){
  box(group,.4,.12,.04,'#f6f4e9',0,.9,.132);
  box(group,.28,.03,.06,'#4b81a8',0,.85,.166);
 }else if(state.outfit==='節慶服飾'){
  for(let i=0;i<5;i++)ball(group,.035,i%2?'#f8c9a2':'#dce9a7',-.16+i*.08,.67,.13);
 }
 if(state.outfit==='連身洋裝'){
  const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,.40,12),mat(top));
  skirt.position.set(0,.50,0);group.add(skirt);
  box(group,.42,.037,.26,'#f1e3ba',0,.69,0);
 }
 const arms=[],legs=[],soles=[],wheelContacts=[],walkJoints=[];
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.247,.87,0);group.add(shoulder);arms.push(shoulder);
  box(shoulder,.145,.31,.155,state.outfit==='運動服'?top:shirtColor,0,-.15,0);
  ball(shoulder,.072,skin,0,-.343,.017);
  if(state.outfit==='正式西裝')box(shoulder,.14,.08,.16,'#e7e4db',0,-.29,0);
  const hip=new THREE.Group();hip.position.set(side*.116,.54,0);group.add(hip);legs.push(hip);
  const shorts=state.bottom==='藍色短褲'||state.bottom==='運動短褲';
  const boot=state.shoes==='棕色短靴';
  if(articulatedWalk&&state.mobility!=='輪椅'){
   // Same neutral leg volume and exact old shoe/sole positions.
   const knee=new THREE.Group(),ankle=new THREE.Group();knee.position.y=-.19;ankle.position.y=-.20;hip.add(knee);knee.add(ankle);
   box(hip,.156,shorts?.20:.18,.175,pants,0,shorts?-.09:-.10,0);
   if(shorts)box(knee,.14,.14,.15,skin,0,-.09,0);
   else box(knee,.156,.17,.175,pants,0,-.075,0);
   box(ankle,.19,boot?.17:.12,.255,shoe,0,0,.043);
   soles.push(box(ankle,.20,.025,.285,'#f3f1e7',0,-.057,.051));
   walkJoints.push({hip,knee,ankle});
  }else{
   box(hip,.156,shorts?.20:.34,.175,pants,0,shorts?-.09:-.18,0);
   if(shorts)box(hip,.14,.14,.15,skin,0,-.28,0);
   box(hip,.19,boot?.17:.12,.255,shoe,0,-.39,.043);
   soles.push(box(hip,.20,.025,.285,'#f3f1e7',0,-.447,.051));
  }
 }
 if(['粉色裙','格紋裙'].includes(state.bottom)&&state.outfit!=='連身洋裝'){
  const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.23,.315,.32,12),mat(pants));
  skirt.position.set(0,.48,0);group.add(skirt);
  if(state.bottom==='格紋裙')for(const side of [-1,1])box(group,.028,.25,.018,'#ead8db',side*.13,.50,.25);
 }
 // Hair type is actual 3D geometry with separate strands, not just a color switch.
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.225,18,10),mat(hair));
 cap.scale.set(1,state.hair==='平頭'?.22:.49,1);cap.position.set(0,1.335,-.03);group.add(cap);
 const strand=(x,y,z,sx=.08,sy=.18,sz=.09)=>ball(group,.12,hair,x,y,z,sx/.12,sy/.12,sz/.12);
 if(['長髮','波波頭','編髮','日系層次','韓系微捲'].includes(state.hair)){
  for(const side of [-1,1]){
   strand(side*.19,1.07,-.08,.10,state.hair==='波波頭'?.20:.36,.13);
   if(state.hair==='編髮'){
    for(let i=0;i<3;i++)ball(group,.068,hair,side*.19,1.10-i*.12,-.11,.85,1,.83);
   }
  }
 }
 if(state.hair==='捲髮'||state.hair==='韓系微捲'){
  for(let i=0;i<11;i++){
   const a=i*2.39996;
   ball(group,.085,hair,Math.sin(a)*.19,1.34+Math.cos(a*2)*.055,Math.cos(a)*.10);
  }
 }
 if(state.hair==='丸子頭')ball(group,.134,hair,0,1.51,-.065);
 if(state.hair==='馬尾'){
  ball(group,.13,hair,0,1.34,-.20);
  strand(0,1.13,-.27,.11,.27,.12);
 }
 if(state.hair==='側分瀏海'||state.hair==='日系層次'||state.hair==='俐落油頭'){
  const fringe=ball(group,.14,hair,-.06,1.35,.137,1.15,.34,.80);
  fringe.rotation.z=state.hair==='俐落油頭'?.28:-.16;
 }
 if(state.hair==='平頭')for(let i=-2;i<=2;i++)strand(i*.07,1.34,.02,.055,.055,.065);
 if(state.hat!=='無'){
  const capColor=state.hat==='草帽'?'#d9b66b':state.hat==='貝雷帽'?'#a97988':state.hat==='針織帽'?'#7f9fa0':'#e7a06c';
  const hat=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.16,16),mat(capColor));hat.position.y=1.42;group.add(hat);
  if(state.hat==='草帽'||state.hat==='遮陽帽')cylinder(group,.36,.35,.052,capColor,0,1.34,0);
  if(state.hat==='棒球帽'||state.hat==='遮陽帽')box(group,.35,.037,.24,capColor,0,1.365,.26);
  if(state.hat==='貝雷帽')ball(group,.14,capColor,-.12,1.50,0);
  if(state.hat==='小禮帽')cylinder(group,.18,.20,.17,capColor,0,1.56,0);
 }
 if(['背包','斜背包'].includes(state.accessory)){
  box(group,.31,.37,.16,'#b57b5c',0,.78,-.207);
  for(const x of [-.13,.13])box(group,.03,.33,.03,'#ead3a8',x,.79,-.09);
  if(state.accessory==='斜背包'){const strap=box(group,.045,.48,.035,'#f1d7ab',.03,.82,.16);strap.rotation.z=.5}
 }
 if(['眼鏡','太陽眼鏡'].includes(state.accessory)){
  const tone=state.accessory==='太陽眼鏡'?'#334b57':'#d5edf0';
  for(const x of [-.087,.087])box(group,.126,.077,.026,tone,x,1.17,.226);
  box(group,.035,.014,.038,'#56616d',0,1.18,.243);
 }
 if(state.accessory==='圍巾')box(group,.38,.105,.28,'#dfbb6e',0,.96,0);
 if(state.accessory==='耳環')for(const x of [-.21,.21])ball(group,.032,'#f0cd7e',x,1.105,.12);
 if(state.accessory==='手錶')box(arms[1],.16,.07,.16,'#e2bc83',0,-.28,0);
 if(state.accessory==='蝴蝶結'){for(const x of [-.06,.06])ball(group,.068,'#eab5c5',x,.965,.14,1,.6,.5)}
 if(state.mobility==='輪椅'){
  box(group,.5,.08,.46,'#597987',0,.38,0);
  box(group,.48,.45,.075,'#728b90',0,.57,-.20);
  for(const x of [-.32,.32]){
   const wheel=new THREE.Mesh(new THREE.TorusGeometry(.22,.042,8,22),mat('#3d505a'));wheel.rotation.y=Math.PI/2;wheel.position.set(x,.26,-.03);group.add(wheel);wheelContacts.push(wheel);
   const hub=ball(group,.04,'#ccd7d6',x,.26,-.03);
  }
  // Small front casters share the rear tyre's designed bottom plane (-.002).
  for(const x of [-.265,.265]){
   const wheel=new THREE.Mesh(new THREE.TorusGeometry(.067,.017,8,18),mat('#3d505a'));wheel.rotation.y=Math.PI/2;wheel.position.set(x,.082,.245);group.add(wheel);wheelContacts.push(wheel);
   ball(group,.021,'#ccd7d6',x,.082,.245);
   box(group,.045,.092,.045,'#728b90',x,.155,.245);
  }
  box(group,.42,.05,.23,'#a2b7bd',0,.13,.27);
  box(group,.55,.045,.25,'#5b6d7a',0,.06,.35);
 }
 group.userData.walkArms=arms;
 group.userData.walkLegs=legs;
 group.userData.modelGender=state.gender;
 return {arms,legs,walkJoints,contacts:state.mobility==='輪椅'?wheelContacts:soles,gender:state.gender,outfit:state.outfit};
}
