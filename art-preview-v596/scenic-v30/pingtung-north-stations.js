import * as T from 'three';
import {stationPad} from './station-support-v565.js?v=v565';
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.79});
export function addPingtungNorthStations(scene,profile){
 const prominent=profile.section(profile.town), returnGate=profile.section(profile.gui), west=profile.section(profile.start), lin=profile.section(profile.lin);
 const chao=profile.section(profile.chao);
 const names=[['屏東',prominent,true],['歸來',returnGate,false],['麟洛',lin,false],['六塊厝',west,false],['西勢',profile.section(profile.xishi),false],['竹田',profile.section(profile.zhutian),false],['潮州',chao,false]];
 const supportPads=[];
 const paint={stone:material('#d6cbb6'),dark:material('#7d8b87'),glass:material('#8bbcb7'),roof:material('#93b7b4'),trim:material('#e5d6bd'),floor:material('#be9f72'),wood:material('#9b765d')};
 for(const [name,loc,isCity] of names){
  const group=new T.Group();group.position.set(loc.x,0,loc.z);group.rotation.y=loc.heading;scene.add(group);
  // Model fit within the mapped elevated section. Keep vertical rail datum unchanged.
  // V5.96 proportion pass: 潮州 (three 5.1-long island platforms about 4 units
  // across) and the regular stations (2.5 long) now share one miniature scale.
  const junction0=name==='潮州',across=isCity?.32:junction0?.45:.6,along=isCity?.27:junction0?.5:.6;
  const b=(x,y,z,w,h,d,mat)=>{const mesh=new T.Mesh(new T.BoxGeometry(w*across,h,d*along),paint[mat]);mesh.position.set(x*across,y,z*along);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const level=loc.rise,junction=name==='潮州',span=junction?5.10:isCity?5.35:2.5;
  const k=Math.min(1,level/1.24);/* ground-level halls follow the lower V5.96 deck */
  const support=(kind,x,y,z,w,h,l,material)=>{const m=b(x,y,z,w,h,l,material);supportPads.push(stationPad({name,kind,origin:[loc.x,loc.z],heading:loc.heading,x:x*across,z:z*along,width:w*across,length:l*along,bottom:y-h/2,top:y+h/2}));return m;};
  // Ground-level foyer and separated long raised platforms; keep the center train corridor unobstructed.
  support('ground-foyer',isCity?-1.44:-1.22,.11,0,isCity?2.14:1.18,.22,span+.38,'stone');
  if(junction){
   // Three raised island platforms with a spacious ground level, based on TRA's station material.
   for(const dx of [-1.88,-.88,1.01]){
    b(dx,level+.13,0,.74,.15,span,'trim');
    for(const z of [-1.9,-.95,.95,1.9])b(dx,level+.63,z,.095,.87,.088,'dark');
    for(let j=0;j<6;j++)b(dx,level+1.04+(j%2?-.018:.016),-2.09+j*.836,.82,.096,.838,'roof');
   }
   for(const z of [-2.22,-1.32,1.32,2.22])support('ground-pier',-2.35,.36*k,z,.18,.53*k,.25,'stone');
   b(-1.97,.25,0,1.52,.15,2.70,'floor');
  }
  if(isCity){
   b(-1.35,.58*k,0,1.96,.87*k,span*.89,'glass');
   for(const z of [-2.1,-1.38,-.7,0,.7,1.38,2.1])b(-2.34,.6*k,z,.13,.94*k,.09,'stone');
   b(-2.53,.25,0,.54,.25,2.4,'trim');
   // Broad, translucent roof strips with the railway ventilation slot left open.
   for(const side of [-1,1])for(let j=0;j<8;j++){
    const z=-2.32+j*.675;
    const roof=b(side*1.14,level+.55,z,1.71,.05,.677,j%3===0?'glass':'roof');
    roof.rotation.z=side*.13;roof.position.y+=j%2?.008:0;
   }
  }
  for(const side of (junction?[]:isCity?[-1,1]:[-1])){
   b(side*1.01,level+.15,0,1.02,.24,span,'floor');
   b(side*.55,level+.283,0,.075,.025,span,'trim');
   const columnTop=level+(isCity?.56:.69);
   for(const z of [-.37*span,0,.37*span]){support('ground-column',side*1.46,(columnTop-.01)/2,z,.12,columnTop+.01,.11,'dark');}
   if(!isCity)b(side*1.03,level+.83,0,1.17,.12,span*.88,name==='六塊厝'?'wood':'roof');
  }
  const ink=document.createElement('canvas');ink.width=384;ink.height=130;const ctx=ink.getContext('2d');ctx.fillStyle='#295e59';ctx.fillRect(0,0,384,130);
  ctx.fillStyle='#fff2d4';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='700 58px sans-serif';ctx.fillText(name+'站',192,65);
  const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(ink),depthWrite:false}));
  label.position.set(junction?-2.16:-1.28*across,level+(isCity?.98:junction?1.94:1.30),0);label.scale.set(isCity?.86:1.30,isCity?.29:.42,1);group.add(label);
 }
 return {supportPads,x:prominent.x,z:prominent.z,rise:prominent.rise,chao:{x:chao.x,z:chao.z,rise:chao.rise}};
}
