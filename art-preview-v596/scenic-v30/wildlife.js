import {SEA_Y} from './coast-profile.js';
import * as THREE from 'three';
import {ISLANDS} from './islands.js';
import {RAIL_CONTROL_POINTS} from './railway.js';
import {planOffshoreHabitat} from './wildlife-placement.js';
import {ferryRoute} from './ferry.js';
import {JIADONG_COAST} from './coastal-zones.js';
// Fantasy miniature marine encounters. Each location is a themed coast, not a
// claim that these animals are guaranteed to occur there in the wild.
export const WILDLIFE_REGIONS=[
 {id:'donggang',species:'blacktuna',name:'黑鮪魚',color:0x274b64,accent:0xa8d5da,scale:.52,angle:.95,period:21000,visible:10500,phase:900},
 {id:'jiadong',species:'dolphin',name:'海豚',color:0x789eae,accent:0xd8e7e5,scale:.65,angle:Math.PI/2,period:24000,visible:11200,phase:6000},
 {id:'xiaoliuqiu',species:'turtle',name:'綠蠵龜',color:0x697460,accent:0xc0b68c,scale:.68,angle:Math.PI*.69,period:26000,visible:12700,phase:3600},
 {id:'fangliao',species:'grouper',name:'石斑魚',color:0x798c73,accent:0xe2c28e,scale:.52,angle:Math.PI*.29,period:23000,visible:11000,phase:7400},
 {id:'hengchun',species:'whale',name:'鯨魚',color:0x66869c,accent:0xc4e1e6,scale:.86,angle:-Math.PI*.24,period:31000,visible:12500,phase:13500}
];
const ball=(group,m,x,y,z,sx,sy,sz,detail=12)=>{
 const object=new THREE.Mesh(new THREE.SphereGeometry(1,detail,9),m);
 object.position.set(x,y,z);object.scale.set(sx,sy,sz);group.add(object);return object;
};
const cone=(g,m,r,h,x,y,z,rotX=0,rotZ=0)=>{
 const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,5),m);o.position.set(x,y,z);o.rotation.set(rotX,0,rotZ);g.add(o);return o;
};
function creature(def){
 const g=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:def.color,roughness:.64,metalness:.05}),
 belly=new THREE.MeshStandardMaterial({color:def.accent,roughness:.71}),
 fin=new THREE.MeshStandardMaterial({color:def.species==='blacktuna'?0xb6a76b:def.color,roughness:.8}),
 eye=new THREE.MeshStandardMaterial({color:0x142e38,roughness:.4});
 const bits={fins:[],spout:[]};
 if(def.species==='turtle'){
  const carapace=new THREE.MeshStandardMaterial({color:0x4e5032,roughness:.69});
  const border=new THREE.MeshStandardMaterial({color:0x99946d,roughness:.82});
  const plates=[0x636642,0x5a5936,0x74704b,0x545234].map(color=>new THREE.MeshStandardMaterial({color,roughness:.94}));
  ball(g,belly,.018,-.037,0,.57,.083,.376);
  ball(g,border,-.025,.038,0,.594,.076,.384);
  ball(g,carapace,-.037,.08,0,.573,.236,.367);
  for(const [i,[x,z,a,w]] of [[-.39,0,.15,.101],[-.138,0,.14,.117],[.124,0,.15,.109],[.33,0,.09,.095],[-.27,-.20,.174,.105],[-.01,-.235,.168,.094],[.225,-.17,.136,.085],[-.27,.20,.174,.105],[-.01,.235,.168,.094],[.225,.17,.136,.085]].entries()){
   const y=.08+.235*Math.sqrt(Math.max(0,1-((x+.037)/.573)**2-(z/.367)**2));
   const panel=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.066,6),plates[i%plates.length]);
   panel.position.set(x,y-.014,z);panel.scale.set(a,1,w);panel.rotation.z=-.42*x;panel.rotation.x=.96*z;g.add(panel);
  }
  ball(g,skin,.51,-.007,0,.19,.085,.102);
  ball(g,skin,.67,.014,0,.158,.103,.100);
  ball(g,belly,.681,-.034,0,.137,.040,.087);
  for(const z of [-.081,.081]){
   ball(g,eye,.73,.051,z,.025,.023,.013);
   ball(g,border,.667,.082,z*.54,.031,.012,.031,8);
  }
  for(const side of [-1,1]){
   const front=new THREE.Group();front.position.set(.245,-.015,side*.274);g.add(front);
   const f=ball(front,skin,-.106,-.04,side*.195,.114,.036,.30);f.rotation.y=-side*.60;
   ball(front,belly,-.124,-.062,side*.201,.099,.018,.253).rotation.y=-side*.60;bits.fins.push(front);
   const rear=new THREE.Group();rear.position.set(-.367,-.061,side*.246);g.add(rear);
   const r=ball(rear,skin,-.088,-.015,side*.093,.107,.025,.166);r.rotation.y=-side*.53;bits.fins.push(rear);
  }
  cone(g,skin,.041,.145,-.642,-.026,0,0,Math.PI/2);
 }else if(def.species==='blacktuna'||def.species==='grouper'){
  const tuna=def.species==='blacktuna',size=tuna?1.05:.81;
  ball(g,skin,0,0,0,size,.28,tuna?.27:.36);
  ball(g,belly,.05,-.16,0,size*.75,.09,tuna?.23:.3);
  cone(g,skin,.24,.58,size*.78,.02,0,0,-Math.PI/2);
  cone(g,fin,.24,.50,-.05,.32,0,0,.2);
  for(const z of [-.24,.24]){
   const p=cone(g,fin,.12,.35,-.30,-.10,z,z<0?.5:-.5,.4);bits.fins.push(p);
  }
  for(const y of [-.20,.20]){
   const tail=cone(g,fin,.18,.44,-size-.27,y,0,0,y<0?-.6:.6);
   bits.fins.push(tail);
  }
  ball(g,eye,size*.64,.12,-.22,.044,.044,.036);
  if(tuna){
   for(let k=0;k<7;k++)cone(g,fin,.046,.10,-.37+k*.15,.275-k*.02,0,0,-.1);
   const stripe=new THREE.MeshStandardMaterial({color:0xc9c797,roughness:.8});
   ball(g,stripe,.02,-.05,-.28,.75,.018,.018);
  }else{
   const spot=new THREE.MeshStandardMaterial({color:0xe1bd80,roughness:.9});
   for(let k=0;k<18;k++){
    const x=-.52+(k%6)*.2,y=.05+(Math.floor(k/6)-1)*.095;
    ball(g,spot,x,y,-.285+Math.abs(x)*.04,.035,.035,.024,7);
   }
  }
 }else{
  const whale=def.species==='whale',size=whale?1.42:1.0;
  ball(g,skin,0,0,0,size,.30,whale?.43:.32);
  ball(g,belly,.18,-.17,0,size*.68,.13,whale?.33:.26);
  ball(g,skin,size*.85,-.055,0,whale?.38:.32,.17,whale?.31:.20);
  const dorsal=cone(g,skin,.18,.37,-.22,.34,0,0,-.16);bits.fins.push(dorsal);
  for(const z of [-.40,.40]){
   const flipper=cone(g,skin,.13,.5,-.17,-.16,z,z<0?1.0:-1.0,.28);
   bits.fins.push(flipper);
  }
  for(const z of [-.28,.28])ball(g,skin,-size-.14,-.03,z,.40,.075,.17);
  ball(g,eye,size*.65,.095,-(whale?.34:.24),.042,.042,.027);
  if(whale){
   const spray=new THREE.MeshStandardMaterial({color:0xd1f5ef,transparent:true,opacity:.65,depthWrite:false});
   for(let i=0;i<4;i++){
    const puff=ball(g,spray,.4+Math.sin(i)*.1,.46+i*.14,.03+Math.cos(i)*.12,.04+i*.012,.08+i*.03,.04+i*.012);
    bits.spout.push(puff);
   }
  }
 }
 g.scale.setScalar(def.scale);return {g,bits};
}
function makeLabel(text){
 const canvas=document.createElement('canvas');canvas.width=350;canvas.height=90;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff7e5';ctx.fillRect(0,0,350,90);
 ctx.strokeStyle='#90c9ba';ctx.lineWidth=6;ctx.strokeRect(4,4,342,82);
 ctx.fillStyle='#2d685f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 33px sans-serif';ctx.fillText(text,175,45,333);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 sprite.scale.set(1.26,.32,1);return sprite;
}
// One gentle surface breath per lap, then a dive; rotation follows the oval tangent.
export function turtleBreath(ms){
 const u=((ms%26000)+26000)%26000/26000, angle=u*Math.PI*2;
 const t=Math.max(0,1-Math.abs(u-.29)/.105), rise=t*t*(3-2*t);
 return {x:.89*Math.cos(angle),z:.43*Math.sin(angle),y:-.257+.35*rise,
  pitch:.09*Math.sin((u-.29)*Math.PI*14)*rise,heading:Math.atan2(.43*Math.cos(angle),-.89*Math.sin(angle)),
  visible:rise>.045,labeled:rise>.48};
}
export function mountWildlife(world){
 const sightings=WILDLIFE_REGIONS.map(def=>{
  const coast=def.id==='jiadong'?JIADONG_COAST:ISLANDS.find(island=>island.id===def.id);
  if(!coast)throw Error('Unknown habitat '+def.id);
  const lane=def.species==='turtle'?ferryRoute('donggang','xiaoliuqiu'):[];
  const plan=planOffshoreHabitat(coast,def.angle,RAIL_CONTROL_POINTS,lane);
  if(!plan)return null;
  const {g,bits}=creature(def),{x:cx,z:cz,angle}=plan;
  const label=makeLabel((def.id==='jiadong'?'佳冬':coast.name)+'｜'+def.name);
  g.visible=false;label.visible=false;world.add(g,label);
  return {def,g,bits,label,cx,cz,angle};
 }).filter(Boolean);
 let turtleOffset=0;
 function updateWildlife(t){
  for(const {def,g,bits,label,cx,cz,angle} of sightings){
   if(def.species==='turtle'){
    const m=turtleBreath(t+def.phase+turtleOffset);
    const c=Math.cos(angle),s=Math.sin(angle);
    g.visible=m.visible;label.visible=m.labeled;
    if(m.visible){g.position.set(cx+c*m.x-s*m.z,SEA_Y+m.y,cz+s*m.x+c*m.z);g.rotation.set(0,-angle-m.heading,m.pitch);label.position.set(g.position.x,SEA_Y+.75,g.position.z);}
    for(let i=0;i<bits.fins.length;i++){
     const side=i<2?-1:1;
     bits.fins[i].rotation.x=side*Math.sin(t*.0046+i%2*.91)*.22;
     bits.fins[i].rotation.y=side*Math.sin(t*.0038-i%2*1.3)*.20;
    }
    continue;
   }
   const phase=((t+def.phase)%def.period+def.period)%def.period;
   const active=phase<def.visible;g.visible=label.visible=active;if(!active)continue;
   const u=phase/def.visible,flow=Math.sin(u*Math.PI*2),swing=Math.cos(u*Math.PI*2);
   const x=cx+.34*Math.sin(u*Math.PI*2),z=cz+.24*Math.cos(u*Math.PI*2);
   // Marine water uses the same tide level as the coast. Marine animals stay near the surface;
   // dolphins leap occasionally, while whales emerge for a water spout.
   const jump=def.species==='dolphin'?Math.max(0,Math.sin(u*Math.PI*2))*.49:0;
   const y=SEA_Y+.08+jump+(def.species==='whale'?.10:0)+Math.sin(t*.002)*.035;
   g.position.set(x,y,z);g.rotation.y=angle+Math.PI/2+(swing<0?Math.PI:0);
   g.rotation.z=def.species==='dolphin'?Math.sin(u*Math.PI*4)*.10:Math.sin(t*.003)*.03;
   for(const fin of bits.fins)fin.rotation.y=Math.sin(t*.007+def.phase)*.14;
   for(let j=0;j<bits.spout.length;j++)bits.spout[j].scale.y=.65+.35*Math.sin(t*.005+j);
   label.position.set(x,y+def.scale*1.8+.18,z);label.visible=active;
  }
 }
 updateWildlife.observeTurtle=(t)=>{
  const h=sightings.find(item=>item.def.species==='turtle');if(!h)return null;
  turtleOffset=5750-t-h.def.phase;
  return {x:h.cx,z:h.cz};
 };
 return updateWildlife;
}
