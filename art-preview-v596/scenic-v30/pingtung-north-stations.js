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
  const junction0=name==='潮州',across=isCity?.25:junction0?.45:.6,along=isCity?.22:junction0?.5:.6;
  const b=(x,y,z,w,h,d,mat)=>{const mesh=new T.Mesh(new T.BoxGeometry(w*across,h,d*along),paint[mat]);mesh.position.set(x*across,y,z*along);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const level=loc.rise,junction=name==='潮州',span=junction?5.10:isCity?5.35:2.5;
  const k=Math.min(1,level/1.24);/* ground-level halls follow the lower V5.96 deck */
  const support=(kind,x,y,z,w,h,l,material)=>{const m=b(x,y,z,w,h,l,material);supportPads.push(stationPad({name,kind,origin:[loc.x,loc.z],heading:loc.heading,x:x*across,z:z*along,width:w*across,length:l*along,bottom:y-h/2,top:y+h/2}));return m;};
  // Ground-level foyer and separated long raised platforms; keep the center train corridor unobstructed.
  const slim=!isCity&&!junction0;/* V5.96: regular stations drawn slim (were thick stacked slabs) */
  if(slim){
   // V5.96 station rebuild: one small station house on the ground, a stair
   // tower, and a side platform that touches the viaduct at rail level with a
   // light canopy — instead of loose slabs floating beside the track.
   const hz=.22*span;
   support('ground-foyer',-1.3,.09,hz,.66,.18,span*.36,'stone');
   b(-1.3,.2,hz,.74,.04,span*.40,'trim');
   for(const s2 of [-1,1]){const r=b(-1.3+s2*.19,.27,hz,.44,.035,span*.42,'roof');r.rotation.z=-s2*.42;}
   b(-1.3,.1,hz-span*.181,.2,.13,.01,'glass');
   if(level>.1){support('ground-column',-.86,level/2,.02*span,.18,level,.2,'trim');b(-.86,level+.03,.02*span,.24,.04,.26,'roof');}/* ground-level 六塊厝 needs no stair tower */
   // V5.96 hourly (:31, U48): at-grade stations (六塊厝) had the thin platform
   // slab hovering just above the grass; low decks now get a solid platform
   // body down to the ground with a stone kerb face.
   if(level<.4){b(-.45,(level+.095)/2,0,.5,level+.095,span*.92,'floor');b(-.2,(level+.085)/2,0,.012,level+.085,span*.92,'stone');}
   else b(-.45,level+.07,0,.5,.05,span*.92,'floor');
   b(-.22,level+.1,0,.05,.012,span*.92,'trim');
   // V5.96 hourly (:31, U61): the canopy sat .25 above the platform (twice the
   // .13 train height) and read as a board on stilts; it now clears the train
   // roof by a little under a train height.
   for(const z of [-.36*span,0,.36*span]){support('ground-column',-.66,(level+.04)/2,z,.06,level+.05,.06,'dark');b(-.6,level+.165,z,.035,.15,.035,'dark');}
   const roof=b(-.47,level+.245,0,.62,.03,span*.8,name==='六塊厝'?'wood':'roof');roof.rotation.z=-.12;
  }else support('ground-foyer',isCity?-1.44:-1.22,.11,0,isCity?2.14:1.18,.22,span+.38,'stone');
  if(junction){
   // Three raised island platforms with a spacious ground level, based on TRA's station material.
   for(const dx of [-1.88,-.88,1.01]){
    b(dx,level+.1,0,.74,.07,span,'trim');
    // V5.96 hourly (:31): island platforms stood on nothing (only roof posts
    // above). Slim piers and a deck beam now carry each one down to the ground.
    b(dx,level+.045,0,.5,.05,span*.96,'stone');
    for(const z of [-1.75,0,1.75])b(dx,(level+.02)/2-.03,z,.16,level+.08,.2,'stone');
    for(const z of [-1.9,-.95,.95,1.9])b(dx,level+.31,z,.06,.36,.06,'dark');
    for(let j=0;j<6;j++)b(dx,level+.5+(j%2?-.008:.008),-2.09+j*.836,.82,.04,.838,'roof');
   }
   for(const z of [-2.22,-1.32,1.32,2.22])support('ground-pier',-2.35,.36*k,z,.18,.53*k,.25,'stone');
   // V5.96 hourly (:31): the ground hall was a stone block with a loose tan
   // slab on top (read as stacked boxes); now a glazed hall under one thin roof.
   b(-1.22,.33,0,1.08,.2,span*.92,'glass');
   b(-1.22,.45,0,1.3,.04,span*1.0,'roof');
   for(const z of [-2.3,-1.15,0,1.15,2.3])b(-1.76,.33,z,.07,.2,.07,'stone');
  }
  if(isCity){
   // V5.96 (U8): one glazed concourse that rises from the foyer to the
   // underside of the platforms (no floating gap = no "stacked boxes"), thin
   // platforms at rail level and one continuous canopy per side.
   const hallTop=level+.05,hallBottom=.21;
   b(-1.35,(hallTop+hallBottom)/2,0,1.96,hallTop-hallBottom,span*.89,'glass');
   for(const z of [-2.1,-1.38,-.7,0,.7,1.38,2.1])b(-2.34,(hallTop+hallBottom)/2,z,.13,hallTop-hallBottom,.09,'stone');
   b(-1.35,hallTop+.012,0,2.04,.024,span*.92,'trim');
   for(const side of [-1,1]){
    const roof=b(side*1.14,level+.55,0,1.71,.04,span*.98,'roof');roof.rotation.z=side*.13;
    b(side*.33,level+.565,0,.3,.012,span*.98,'glass');
   }
  }
  for(const side of (junction||slim?[]:isCity?[-1,1]:[-1])){
   b(side*1.01,level+(slim?.09:isCity?.09:.15),0,slim?.62:1.02,slim||isCity?.06:.24,span,'floor');
   b(side*.55,level+(isCity?.125:.283),0,.075,.02,span,'trim');
   const columnTop=level+(isCity?.56:.69);
   for(const z of [-.37*span,0,.37*span]){support('ground-column',side*(slim?1.22:1.46),(columnTop-.01)/2,z,slim?.06:.12,columnTop+.01,slim?.06:.11,'dark');}
   if(!isCity){const roof=b(side*1.0,level+(slim?.5:.83),0,slim?.82:1.17,slim?.03:.12,span*.88,name==='六塊厝'?'wood':'roof');if(slim)roof.rotation.z=side*.1;}
  }
  const ink=document.createElement('canvas');ink.width=384;ink.height=130;const ctx=ink.getContext('2d');ctx.fillStyle='#295e59';ctx.fillRect(0,0,384,130);
  ctx.fillStyle='#fff2d4';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='700 58px sans-serif';ctx.fillText(name+'站',192,65);
  const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(ink),depthWrite:false}));
  label.position.set(junction?-2.16*across:slim?-1.3*across:-1.28*across,slim?.62:level+(isCity?.98:junction?1.2:.8),slim?.22*span*along:0);label.scale.set(isCity?.86:.78,isCity?.29:.25,1);group.add(label);
 }
 return {supportPads,x:prominent.x,z:prominent.z,rise:prominent.rise,chao:{x:chao.x,z:chao.z,rise:chao.rise}};
}
