import * as T from 'three';
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.79});
export function addPingtungNorthStations(scene,profile){
 const prominent=profile.section(profile.town), returnGate=profile.section(profile.gui), west=profile.section(profile.start), lin=profile.section(profile.lin);
 const names=[['屏東',prominent,true],['歸來',returnGate,false],['麟洛',lin,false],['六塊厝',west,false]];
 const paint={stone:material('#d6cbb6'),dark:material('#7d8b87'),glass:material('#8bbcb7'),roof:material('#93b7b4'),trim:material('#e5d6bd'),floor:material('#be9f72'),wood:material('#9b765d')};
 for(const [name,loc,isCity] of names){
  const group=new T.Group();group.position.set(loc.x,0,loc.z);group.rotation.y=loc.heading;scene.add(group);
  const b=(x,y,z,w,h,d,mat)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),paint[mat]);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
  const level=loc.rise,span=isCity?5.35:2.5;
  // Ground-level foyer and separated long raised platforms; keep the center train corridor unobstructed.
  b(-1.22,.11,0,isCity?2.14:1.18,.22,span+.38,'stone');
  if(isCity){
   b(-1.35,.58,0,1.96,.87,span*.89,'glass');
   for(const z of [-2.1,-1.38,-.7,0,.7,1.38,2.1])b(-2.34,.6,z,.13,.94,.09,'stone');
   b(-2.53,.25,0,.54,.25,2.4,'trim');
   // Broad, translucent roof strips with the railway ventilation slot left open.
   for(const side of [-1,1])for(let j=0;j<8;j++){
    const z=-2.32+j*.675;
    const roof=b(side*1.14,level+1.12,z,1.71,.095,.667,j%3===0?'glass':'roof');
    roof.rotation.z=side*.13;roof.position.y+=j%2?.024:0;
   }
  }
  for(const side of (isCity?[-1,1]:[-1])){
   b(side*1.01,level+.15,0,1.02,.24,span,'floor');
   b(side*.55,level+.283,0,.075,.025,span,'trim');
   for(const z of [-.37*span,0,.37*span]){b(side*1.46,(level+.68)/2,z,.12,level+.70,.11,'dark');}
   if(!isCity)b(side*1.03,level+.83,0,1.17,.12,span*.88,name==='六塊厝'?'wood':'roof');
  }
  const ink=document.createElement('canvas');ink.width=384;ink.height=130;const ctx=ink.getContext('2d');ctx.fillStyle='#295e59';ctx.fillRect(0,0,384,130);
  ctx.fillStyle='#fff2d4';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='700 58px sans-serif';ctx.fillText(name+'站',192,65);
  const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(ink),depthWrite:false}));
  label.position.set(-1.28,level+(isCity?1.94:1.30),0);label.scale.set(isCity?1.75:1.30,isCity?.57:.42,1);group.add(label);
 }
 return {x:prominent.x,z:prominent.z,rise:prominent.rise};
}
