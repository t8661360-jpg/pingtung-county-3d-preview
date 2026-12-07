import * as THREE from 'three';
import {SEA_Y} from './coast-profile.js';
import {ISLANDS} from './islands.js';
import {buildRailLayout} from './railway-route.js';
import {createRailAlignment} from './railway-spline.js';
import {surfaceFinish} from './detail-materials.js';
import {registerObstacle,getObstacles} from './obstacles.js';
import {DISTRICT_SIGHTS,landmarkPlacements} from './district-landmark-layout.js';
export {DISTRICT_SIGHTS,landmarkPlacements};

// One mesh per landmark + a separate water surface where needed. Reused unit
// shapes are baked into each mesh with vertex color and normals for shading.
const SHAPES={box:new THREE.BoxGeometry(1,1,1),rock:new THREE.IcosahedronGeometry(1,1),leaf:new THREE.IcosahedronGeometry(1,0),cyl:new THREE.CylinderGeometry(.5,.5,1,10),disc:new THREE.CylinderGeometry(.5,.5,1,24),trunk:new THREE.CylinderGeometry(.38,.5,1,7),rod:new THREE.CylinderGeometry(.44,.5,1,5,1,true),ball:new THREE.SphereGeometry(.5,10,7),torus:new THREE.TorusGeometry(.5,.075,6,24)};
const COLOR={
 stone:0x898776, granite:0xb6afa1, brick:0x956d58, mortar:0xb0a08b, terra:0x924e3f, terraLight:0xb16648, slate:0x444c4a, dark:0x262e2c,
 wood:0x85664f, timber:0x644e3b, sand:0xcfc19d, white:0xe5ddcb, pane:0x76938c, orange:0xb87445, brass:0xb88941, gilt:0xdab85f,
 leaf:0x64814a, moss:0x496638, grass:0x789250, cold:0x536f4c, bark:0x655945, reed:0x959851, water:0x69958a, gloss:0x94b7a5
};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const noise=(a,b=0)=>{const r=Math.sin(a*148.79+b*56.01+12.3)*10090.593;return r-Math.floor(r)};
const named=c=>COLOR[c]??c;
const source=new Map(Object.values(SHAPES).map(g=>[g,g.index?g.toNonIndexed():g]));
class Sculpt{
 constructor(mobile){this.mobile=mobile;this.groups=[{p:[],n:[],c:[]},{p:[],n:[],c:[]}];this.height=0;this.collisions=[];}
 triangle(a,b,c,hue,quality=1,wet=0){
  const o=this.groups[wet],a1=new THREE.Vector3(...a),b1=new THREE.Vector3(...b),c1=new THREE.Vector3(...c),normal=b1.sub(a1).cross(c1.sub(a1)).normalize();
  const color=new THREE.Color(named(hue)).multiplyScalar(quality);
  for(const v of [a,b,c]){o.p.push(...v);o.n.push(normal.x,normal.y,normal.z);o.c.push(color.r,color.g,color.b);this.height=Math.max(this.height,v[1]);}
 }
 quad(a,b,c,d,hue,details=1,wet=0){this.triangle(a,b,c,hue,details,wet);this.triangle(a,c,d,hue,details,wet);}
 part(kind,px,py,pz,sx,sy,sz,hue,rx=0,ry=0,rz=0,shade=1,wet=0){
  const geo=source.get(SHAPES[kind]),v=geo.getAttribute('position'),n=geo.getAttribute('normal');
  const loc=new THREE.Vector3(px,py,pz),scale=new THREE.Vector3(sx,sy,sz),
   rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),matrix=new THREE.Matrix4().compose(loc,rot,scale),
   normal=new THREE.Matrix3().getNormalMatrix(matrix),point=new THREE.Vector3(),direction=new THREE.Vector3(),color=new THREE.Color(named(hue)).multiplyScalar(shade),o=this.groups[wet];
  for(let i=0;i<v.count;i++){
   point.fromBufferAttribute(v,i).applyMatrix4(matrix);direction.fromBufferAttribute(n,i).applyNormalMatrix(normal);
   o.p.push(point.x,point.y,point.z);o.n.push(direction.x,direction.y,direction.z);o.c.push(color.r,color.g,color.b);
   this.height=Math.max(this.height,point.y);
  }
 }
 box(x,y,z,w,h,d,hue,rx=0,ry=0,rz=0,shade=1){this.part('box',x,y,z,w,h,d,hue,rx,ry,rz,shade);}
 col(x,y,z,w,h,hue,sy=w){this.part('cyl',x,y,z,w,h,sy,hue);}
 beam(a,b,w,hue){
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),delta=v.clone().sub(u),
   q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize()),
   r=new THREE.Euler().setFromQuaternion(q),mid=u.clone().add(v).multiplyScalar(.5);
  this.part(w>.061?'trunk':'rod',mid.x,mid.y,mid.z,w,delta.length(),w,hue,r.x,r.y,r.z);
 }
 solid(x,z,r){this.collisions.push([x,z,r]);}
 footprint(){
  let w=0,d=0;
  for(const {p} of this.groups)for(let i=0;i<p.length;i+=3){
   w=Math.max(w,Math.abs(p[i]));d=Math.max(d,Math.abs(p[i+2]));
  }
  return [w,d];
 }
 finish(parent,materials){
  this.groups.forEach((o,i)=>{
   if(!o.p.length)return;
   const g=new THREE.BufferGeometry();
   for(const [key,value] of [['position',o.p],['normal',o.n],['color',o.c]])g.setAttribute(key,new THREE.Float32BufferAttribute(value,3));
   g.computeBoundingSphere();const mesh=new THREE.Mesh(g,materials[i]);mesh.receiveShadow=true;mesh.castShadow=!this.mobile&&i===0;
   parent.add(mesh);
  });
 }
}
function roof(b,x,y,z,w,d,rise,hue,{curve=0,ridge=0,gold=false,hip=.10}={}){
 const N=b.mobile?10:18,M=4;
 const roofPoint=(u,v,side)=>[x+(u-.5)*w*(1-hip*(1-v)),y+rise*(1-v**1.55)+curve*((Math.abs(u-.5)*2)**5)*(.64+.36*v),
  z+side*v*d/2];
 for(const side of [-1,1])for(let j=0;j<N;j++)for(let k=0;k<M;k++){
  const u=j/N,v=k/M,dn=(j+1)/N,vn=(k+1)/M;
  const points=[roofPoint(u,v,side),roofPoint(dn,v,side),roofPoint(dn,vn,side),roofPoint(u,vn,side)];
  if(side===1)points.reverse();
  b.quad(...points,hue,.90+.20*noise(j,k));
 }
 for(const side of [-1,1])for(let j=0;j<N;j++){
  const start=roofPoint(j/N,1,side),end=roofPoint((j+1)/N,1,side);
  b.beam(start,end,gold?.043:.037,gold?'gilt':hue);
  if(j%2===0||!b.mobile&&j%3!==0)for(let k=0;k<3;k++)
   b.beam(roofPoint(j/N,k/3,side),roofPoint(j/N,(k+1)/3,side),.021,hue);
 }
 // The gable planes close the pavilion so the roof has a solid weight, not a floating shell.
 for(const u of [0,1])for(const side of [-1,1])for(let k=0;k<M;k++){
  const a=roofPoint(u,k/M,side),c=roofPoint(u,(k+1)/M,side);
  const p=[a,c,[c[0],y-.024,c[2]],[a[0],y-.024,a[2]]];
  if((u===0)===(side<0))p.reverse();
  b.quad(...p,hue,.76+.09*noise(u,k));
 }
 const trim=gold?'gilt':hue==='slate'?'dark':'terraLight';
 for(let j=0;j<N;j++){
  const A=roofPoint(j/N,0,1),B=roofPoint((j+1)/N,0,1);A[1]+=ridge;B[1]+=ridge;
  b.beam(A,B,.06,trim);
 }
}
function window(b,x,y,z,w,h,kind='wood'){
 b.box(x,y,z,w+.04,h+.04,.027,kind);
 b.box(x,y,z+.017,w,h,.015,'pane');
 for(const s of [-.5,0,.5])b.box(x+s*w,y,z+.032,.017,h,.017,kind);
 b.box(x,y,z+.033,w,.024,.018,kind);b.box(x,y-h/2,z+.035,w+.075,.038,.07,'granite');
}
function door(b,x,y,z,w,h,hue='timber'){
 b.box(x,y,z,w+.075,h+.06,.031,'wood');
 b.box(x,y,z+.019,w,h,.024,hue);
 for(const s of [-.24,.24])b.box(x+s*w,y,z+.037,w*.31,h*.87,.012,hue,0,0,0,.78);
 b.box(x,y,z+.044,.019,.021,.015,'brass');
}
function masonry(b,x,y,z,w,h,c='brick',horiz=true,d=.02){
 const rows=Math.max(3,Math.floor(h/.075)),cols=Math.max(2,Math.floor(w/.15));
 const wall=!!horiz;
 for(let k=0;k<rows;k++)for(let j=0;j<=cols;j++){
  const wid=w/cols,start=x-w/2+(j-(k%2)*.5)*wid,end=clamp(start+wid-.008,x-w/2,x+w/2),left=clamp(start,x-w/2,x+w/2);
  if(end-left<.017)continue;
  const at=(left+end)/2,Y=y-h/2+(k+.5)*h/rows,H=h/rows-.007;
  if(wall)b.box(at,Y,z,end-left,H,d,c,0,0,0,.78+.31*noise(j,k));
  else b.box(x,Y,z+at,end-left,H,d,c,0,Math.PI/2,0,.78+.31*noise(j,k));
 }
}
function court(b,w,d,hue='sand',z=.15){
 b.box(0,.014,z,w,.028,d,hue);
 const N=Math.floor(w/.25);
 for(let i=0;i<N;i++)for(let j=0;j<Math.floor(d/.21);j++){
  if(noise(i,j)<(b.mobile?.65:.25))continue;
  b.box(-w/2+.125+i*.25,.030,z-d/2+.13+j*.21,.242,.008,.200,hue,0,0,0,.88+.25*noise(i,5*j));
 }
}
function tree(b,x,z,h=1,c='leaf',seed=0,lean=0){
 b.beam([x,0,z],[x+lean,h*.77,z],h*.082,'bark');
 for(let i=0;i<(b.mobile?4:7);i++){
  const a=i*2.39996+seed,s=(.12+noise(i,seed)*.11)*h,u=x+lean+Math.cos(a)*s,v=z+Math.sin(a)*s,y=h*(.73+noise(2*i,seed)*.17);
  b.beam([x+lean*.7,h*.58,z],[u,y,v],.035*h,'bark');
  b.part('rock',u,y+.06*h,v,s*.87,s*.70,s*.96,c,0,a,0,.72+.47*noise(seed,i+8));
 }
 b.solid(x,z,h*.06);
}
function flowers(b,x,z,count=5){
 for(let i=0;i<count;i++){
  const u=x+(noise(i,37)-.5)*.38,v=z+(noise(i,71)-.5)*.34;
  b.part('leaf',u,.077,v,.075,.080,.075,'leaf');
  const bloom=.035+.018*noise(i,4);
  b.part('ball',u+.015,.128,v,bloom,bloom*.62,bloom,i%2?'white':'orange');
 }
}
function signpost(b,x,z){
 b.col(x-.15,.20,z,.033,.40,'timber');
 b.col(x+.15,.20,z,.033,.40,'timber');
 b.box(x,.32,z,.36,.17,.06,'wood');
 b.box(x,.32,z+.031,.31,.125,.009,'white');
}
function chalet(b,x,z,w,d,h,{walls='white',tiles='slate',annex=false}={}){
 b.box(x,.06,z,w+.13,.12,d+.10,'stone');b.box(x,.12+h/2,z,w,h,d,walls);
 const f=z+d/2+.003;
 for(let i=0;i<Math.floor(w/.105);i++){
  const px=x-w/2+.06+i*.105;
  b.box(px,.16,f,.009,.10,.012,'timber');
 }
 window(b,x-w*.28,.41,f,w*.22,h*.46);
 window(b,x+w*.28,.41,f,w*.22,h*.46);
 door(b,x,.34,f,w*.16,h*.68);
 b.box(x+w*.505,.27,z,.014,.31,d,'wood');
 b.box(x-w*.505,.27,z,.014,.31,d,'wood');
 roof(b,x,h+.13,z,w+.30,d+.30,.29,tiles,{hip:.16});
 if(annex){
  b.box(x+w*.48,.17,z+.24,.28,.34,.35,'white');
  roof(b,x+w*.48,.35,z+.24,.39,.47,.15,tiles,{hip:0});
 }
 b.solid(x,z,Math.min(w*.46,d*.53));
}
function temple(b,{style='neipu'}={}){
 const j=style==='jiuru',gold=style==='donggang',baseW=j?1.26:1.62;
 court(b,gold?2.2:1.9,1.69,'sand',.07);
 const terrace=gold?.09:.13;
 b.box(0,terrace/2,-.10,baseW+.15,terrace,.94,'granite');
 if(!gold){
  b.box(0,.39,-.35,baseW,.55,.57,'brick');
  masonry(b,0,.39,-.062,baseW,.55,'brick');
  door(b,0,.36,-.046,.34,.47,'terra');
  for(const s of [-1,1])window(b,s*baseW*.29,.37,-.045,.20,.23);
 }
 for(let i=0;i<4;i++){
  const x=baseW*(i/3-.5);
  b.col(x,.14,.18,.18,.09,'granite');
  b.col(x,.45,.18,.117,.62,gold?'gilt':'terra');
  b.col(x,.73,.18,.165,.08,gold?'brass':'wood');
  if(gold)for(let j=0;j<6;j++)b.col(x,.27+j*.065,.18,.127,.014,j%2?'gilt':'brass');
 }
 b.box(0,.76,.06,baseW+.16,.09,.48,gold?'brass':'terra');
 b.box(0,.735,.31,.43,.107,.03,gold?'dark':'timber');
 b.box(0,.737,.329,.33,.065,.009,'brass');
 roof(b,0,.82,-.14,baseW+.34,.96,.23,gold?'brass':'terra',{curve:.13,ridge:.01,gold,hip:.08});
 if(gold||j){
  const t=gold?.66:.64;
  for(const s of [-1,1]){
   b.box(s*t,.42,-.43,.34,.61,.48,gold?'brass':'brick');
   roof(b,s*t,.72,-.43,.61,.65,.15,gold?'brass':'terra',{curve:.10,gold,hip:.05});
  }
 }
 if(gold){b.box(0,1.11,-.14,.58,.28,.42,'brass');
  roof(b,0,1.24,-.14,1.01,.70,.19,'brass',{curve:.14,gold,hip:.23});
  for(const s of [-1,1]){
   b.part('ball',s*.33,1.49,-.14,.15,.085,.08,'gilt',0,0,s*.46);
   b.part('rock',s*.41,1.54,-.14,.067,.043,.058,'brass');
  }
 }else if(j){
  for(const s of [-1,1]){
   b.box(s*.72,.24,.49,.24,.43,.71,'brick');roof(b,s*.72,.48,.49,.38,.91,.13,'slate',{hip:.10});
   masonry(b,s*.72,.26,.857,.23,.39);
  }
 }else{
  for(const s of [-1,1]){
   b.box(s*.22,.09,.70,.16,.16,.14,'stone');
   b.col(s*.22,.25,.70,.13,.23,'stone');
   b.part('ball',s*.22,.38,.70,.19,.13,.17,'granite',0,0,0,.87);
   b.part('rock',s*.22,.445,.75,.079,.070,.067,'granite');
  }
 }
 for(const s of [-1,1]){
  b.part('ball',s*.48,.58,.28,.116,.14,.115,gold?'brass':'orange');
  b.col(s*.48,.68,.28,.019,.12,'wood');
  b.solid(s*.4,.13,.22);
 }
}
function arch(b,rx=.41,rise=.43,base=.48,y=.24,depth=.94){
 const a=(t,outer,z)=>[(rx+outer)*Math.cos(t),y+base+(rise+outer)*Math.sin(t),z];
 const n=16,w=.10;
 for(let j=0;j<n;j++){
  const t=j*Math.PI/n,u=(j+1)*Math.PI/n;
  for(const s of [-1,1]){
   const z=s*depth/2;
   const pts=[a(t,0,z),a(u,0,z),a(u,w,z),a(t,w,z)];
   if(s===1)pts.reverse();
   b.quad(...pts,'granite',.79+.22*noise(j,15));
  }
  b.quad(a(t,0,-depth/2),a(u,0,-depth/2),a(u,0,depth/2),a(t,0,depth/2),'stone',.87+.16*noise(j));
  // Fill the masonry above each segment, leaving the arched passage open.
  for(const s of [-1,1]){
   const z=s*(depth/2-.008),p=a(t,w-.007,z),q=a(u,w-.007,z);
   const pts=[p,q,[q[0],y+base+rise+.17,z],[p[0],y+base+rise+.17,z]];
   if(s<0)pts.reverse();b.quad(...pts,'brick',.84+.12*noise(j));
  }
 }
 for(const s of [-1,1]){
  const x=s*(rx+w/2);
  b.box(x,(y+base)/2,0,w,y+base,depth,'granite');
  const pw=.50;
  b.box(s*(rx+w+pw/2),.53,0,pw,1.06,depth*.98,'brick');
  masonry(b,s*(rx+w+pw/2),.53,depth/2,pw,1.06,'brick');
 }
}
function pond(b,x,z,rx,rz){
 const n=b.mobile?20:32;
 const P=(i,r,y)=>{const t=i*2*Math.PI/n,w=1+.070*Math.sin(t*3)+.046*Math.sin(t*5);return [x+rx*r*w*Math.cos(t),y,z+rz*r*w*Math.sin(t)]};
 for(let i=0;i<n;i++){
  b.quad(P(i,1.09,.033),P(i,1.20,.026),P(i+1,1.20,.028),P(i+1,1.09,.033),'moss',.85+.22*noise(i));
  b.quad(P(i,.89,.047),P(i,1.10,.033),P(i+1,1.10,.033),P(i+1,.89,.047),'reed',.75+.23*noise(i,79));
  b.triangle([x,.044,z],P(i+1,1.005,.044),P(i,1.005,.044),'water',.86+.19*noise(i),1);
 }
 for(let i=0;i<8;i++){
  const u=x+(.5-noise(i,66))*rx*1.26,v=z+(.5-noise(i,78))*rz;
  b.box(u,.053,v,.12*rx*(1+noise(i)),.004,.009,'gloss',0,0,0,.89+noise(i)*.25);
 }
}
function reeds(b,x,z,n=7){
 for(let i=0;i<n;i++){
  const u=x+(noise(i,91)-.5)*.23,v=z+(noise(i,76)-.5)*.17,h=.088+noise(i,82)*.13;
  b.beam([u,.031,v],[u+.028,h,v-.017],.016,i%3?'reed':'moss');
  if(i%3===0)b.part('ball',u+.028,h,v-.017,.022,.047,.021,'wood');
 }
}
function boardwalk(b,path,width=.23,y=.13){
 for(let j=1;j<path.length;j++){
  const A=path[j-1],B=path[j],dx=B[0]-A[0],dz=B[1]-A[1],d=Math.hypot(dx,dz),angle=Math.atan2(dx,dz),nx=dz/d,nz=-dx/d,
   steps=Math.ceil(d/.065);
  for(let k=0;k<steps;k++){
   const t=(k+.5)/steps;
   b.box(A[0]+dx*t,y,A[1]+dz*t,width,.034,d/steps+.006,'wood',0,angle,0,.80+.31*noise(k,84));
  }
  for(const sign of [-1,1]){
   const px=nx*sign*(width/2-.014),pz=nz*sign*(width/2-.014);
   for(const h of [.10,.19])b.beam([A[0]+px,y+h,A[1]+pz],[B[0]+px,y+h,B[1]+pz],.028,'timber');
   for(let k=0;k<=2;k++)b.col(A[0]+dx*k/2+px,.19,A[1]+dz*k/2+pz,.036,.36,'timber');
  }
 }
}
function fence(b,x1,z1,x2,z2,h=.29){
 for(let j=0;j<9;j++)b.col(x1+(x2-x1)*j/8,h/2,z1+(z2-z1)*j/8,.031,h,'timber');
 for(const y of [h*.40,h*.82])b.beam([x1,y,z1],[x2,y,z2],.027,'wood');
}
function flowerStone(b){
 const profile=[[0,.53,.45],[.135,.44,.38],[.28,.27,.25],[.48,.21,.196],[.67,.25,.25],[.89,.39,.37],
  [1.10,.53,.48],[1.34,.56,.48],[1.53,.45,.39],[1.61,.295,.28],[1.68,0.005,0.005]];
 const n=b.mobile?18:28;
 const ring=(j,k)=>{const [y,w,d]=profile[j],a=k*2*Math.PI/n;
  const l=(1+.13*Math.sin(a*5+y)+.10*Math.sin(a*3+1.8*y)+.052*(noise(j,k%n)-.5));
  return [-.057*Math.sin(y*2)+Math.cos(a)*w*l,y+Math.sin(a*4+j)*.023,Math.sin(a)*d*l];};
 for(let j=0;j<profile.length-1;j++)for(let k=0;k<n;k++){
  const tone=j<2?'stone':j>7?'granite':j%3?'granite':'stone';
  const pat=.73+.33*noise(j,41)+.19*noise(j,k);
  b.quad(ring(j,k),ring(j+1,k),ring(j+1,k+1),ring(j,k+1),tone,pat);
 }
 for(let j=0;j<16;j++){
  const a=j*2.39996,r=.17*noise(j,3)+.03;
  b.part('rock',Math.cos(a)*r,1.59+noise(j,76)*.12,Math.sin(a)*r,.102,.05+(j%4)*.02,.08,j%3?'leaf':'moss');
 }
 for(let i=0;i<9;i++){
  const a=i*2.39996,r=.41+noise(i,62)*.08;
  b.part('rock',Math.cos(a)*r,.13,Math.sin(a)*r,.09+noise(i)*.13,.09,.085,'stone',0,i,0,.75+noise(i,30)*.3);
 }
 
}
const designs={
 yanpu(b){
  b.box(0,.018,0,2.44,.037,.34,'stone',0,0,0,.91);
  b.box(0,.038,0,2.43,.012,.302,'sand');
  for(let j=0;j<10;j++)b.box(-1.05+.225*j,.046,0,.10,.003,.015,'white');
  for(const s of [-1,1]){
   fence(b,-1.25,s*.30,1.28,s*.30,.255);
   for(let j=0;j<5;j++){const x=(j-2)*.52;tree(b,x,s*(.42+(j%2)*.055),.63+noise(j,s)*.37,j%2?'cold':'leaf',j+s,s*(.02-j*.016));}
  }
  for(let i=0;i<3;i++)flowers(b,-1.08+i*.67,.55,3);
  signpost(b,.99,-.40);
 },
 pingtung(b){
  court(b,2.68,1.87,'sand',.05);
  chalet(b,-.64,-.28,1.15,.78,.59,{annex:true});
  chalet(b,.69,-.26,.86,.73,.50,{walls:'brick'});
  fence(b,-1.28,.70,-.28,.70);fence(b,.19,.70,1.37,.70);
  for(const x of [-.68,.52]){flowers(b,x,.55,5);b.box(x,.058,.53,.36,.034,.24,'moss');}
  tree(b,1.15,.39,.64,'cold',4,-.08);
  b.box(.67,.117,.53,.31,.064,.13,'wood');b.box(.56,.061,.53,.034,.105,.11,'stone');b.box(.79,.061,.53,.034,.105,.11,'stone');
  signpost(b,0,.59);
 },
 neipu:b=>temple(b),
 donggang:b=>temple(b,{style:'donggang'}),
 jiuru:b=>temple(b,{style:'jiuru'}),
 chaozhou(b){
  court(b,2.05,1.43,'stone',.11);
  const cx=0,z=-.19,d=.88,w=1.56,H=.71;
  b.box(cx,.079,z,w+.14,.145,d+.12,'granite');b.box(cx,.155+H/2,z,w,H,d,'mortar');
  masonry(b,0,.49,z+d/2+.014,w,.66,'brick');
  for(const s of [-1,1]){
   b.box(s*.68,.49,.27,.11,.66,.043,'granite');window(b,s*.45,.52,.292,.24,.35,'white');
   b.box(s*.67,.145,.455,.075,.30,.22,'brick');
  }
  b.box(0,.58,.29,.50,.43,.08,'brick');door(b,0,.44,.344,.28,.49);
  b.box(0,.736,.343,.46,.08,.016,'granite');
  roof(b,0,.87,z,1.91,1.13,.32,'slate',{hip:.22});
  roof(b,0,.81,.45,.63,.42,.17,'slate',{hip:.06});
  b.box(.001,.127,.57,.52,.19,.25,'granite');b.box(.001,.054,.68,.55,.09,.15,'stone');
  flowers(b,-.77,.50);flowers(b,.77,.50);b.solid(0,-.16,.53);
 },
 fangliao(b){
  court(b,2.42,1.59,'sand',.055);
  chalet(b,-.25,-.28,1.75,.72,.51,{walls:'white',tiles:'slate'});
  for(let i=0;i<8;i++){
   const hue=[0xc07754,0xa7b767,0x72a1a1,0x777bb1][i%4];
   b.box(-1.12+.284*i,.34,.51,.14,.45,.027,hue,0,0,i%2?-.31:.13);
   b.box(-1.12+.284*i,.48,.535,.098,.079,.019,0xe7d5a7,0,0,i%2?-.31:.13);
  }
  for(let j=0;j<5;j++)b.box(-.90+j*.156,.066,.72,.124,.05,.148,'brick',0,(j%2)*.19);
  b.box(.88,.07,-.38,.31,.12,.28,'stone');
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7,u=(i+1)*Math.PI*2/7;
   b.beam([.88+Math.cos(a)*.21,.38+Math.sin(a)*.21,-.37],[.88+Math.cos(u)*.21,.38+Math.sin(u)*.21,-.37],.052,i%2?'orange':'pane');
  }
  b.solid(.89,-.36,.20);
 },
 hengchun(b){
  court(b,2.45,1.43,'stone',0);
  arch(b,.42,.33,.46,.16,.79);
  b.box(0,1.07,0,2.02,.17,.88,'brick');b.box(0,1.164,0,2.09,.071,.94,'granite');
  for(let i=0;i<12;i++)for(const s of [-1,1])if(i<3||i>8)b.box(-.96+i*.174,1.26,s*.38,.106,.15,.16,'brick');
  b.box(0,1.33,-.04,.96,.24,.55,'brick');masonry(b,0,1.33,.24,.96,.23);
  for(const x of [-.34,0,.34])b.box(x,1.35,.254,.14,.15,.025,'dark');
  roof(b,0,1.49,-.033,1.26,.78,.263,'slate',{curve:.10,hip:.10});
  b.box(0,.98,.405,.33,.13,.024,'granite');b.box(0,.98,.423,.25,.063,.017,'stone');
  for(const s of [-1,1]){b.solid(s*.70,0,.36);b.box(s*1.08,.115,.54,.10,.17,.11,'stone');}
 },
 zhutian(b){
  court(b,1.96,1.28,'sand',.03);
  chalet(b,-.16,-.25,1.40,.62,.48,{walls:'wood',tiles:'slate'});
  for(let i=0;i<11;i++)b.box(-.94+i*.167,.04,.51,.06,.028,.29,'timber');
  for(const s of [-1,1])b.box(-.10,.06,.51+s*.102,1.77,.024,.023,'stone');
  b.part('torus',.64,.11,.27,.35,.35,.35,'stone',Math.PI/2);
  b.col(.64,.076,.27,.29,.139,'granite');b.col(.64,.148,.27,.222,.008,'dark');
  for(const s of [-1,1])b.col(.64+s*.122,.27,.27,.038,.39,'wood');
  roof(b,.64,.473,.27,.40,.32,.13,'slate',{hip:0});
  b.solid(.64,.28,.18);
 },
 xiaoliuqiu:flowerStone,
 linluo(b){
  court(b,1.97,1.72,'brick',.02);
  b.box(-.12,.31,-.36,1.56,.58,.61,'mortar');
  masonry(b,-.12,.31,-.047,1.55,.57,'brick');
  door(b,-.12,.28,-.021,.31,.41,'terra');
  for(const s of [-1,1]){
   window(b,-.12+s*.52,.34,-.022,.205,.22,'wood');
   b.box(-.12+s*.68,.25,.41,.055,.42,.056,'terra');
  }
  roof(b,-.12,.61,-.34,1.75,.80,.25,'terra',{curve:.17,ridge:.008,hip:.018});
  b.box(-.73,.25,.36,.37,.47,.85,'mortar');
  roof(b,-.73,.48,.37,.54,.99,.16,'terra',{curve:.06,hip:.02});
  b.box(.56,.19,.64,.36,.33,.095,'brick');b.box(.56,.38,.64,.44,.068,.14,'granite');
  b.box(-.65,.19,.77,.29,.35,.095,'brick');b.box(-.65,.39,.77,.36,.051,.117,'granite');
  b.solid(-.12,-.37,.36);b.solid(-.72,.33,.22);
 },
 kanding(b){
  pond(b,.56,.22,.61,.43);pond(b,-.66,-.21,.44,.33);
  for(const t of [[-1.08,-.42,.73],[-.89,.37,.64],[-.23,-.61,.79],[.55,-.72,.69],[1.11,-.38,.64]]){
   tree(b,...t,'cold',t[0]*13,.09);
  }
  boardwalk(b,[[-1.01,.63],[-.39,.41],[.06,.18],[.68,.38],[1.18,.55]],.21);
  for(const q of [[-.77,-.50],[-.32,-.15],[.75,.66],[1.06,.22],[.19,.44]])reeds(b,...q,5);
  b.part('torus',.49,.45,-.32,.65,.65,.65,'wood');b.part('torus',.49,.45,-.372,.65,.65,.65,'wood');
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=.49+Math.sin(a)*.24,y=.45+Math.cos(a)*.24;
   b.box(x,y,-.347,.075,.036,.15,'timber',0,0,-a);
   b.beam([.49,.45,-.347],[x,y,-.347],.043,'wood');
  }
  b.col(.49,.18,-.347,.072,.37,'stone');
  signpost(b,-.68,.76);
 },
 nanzhou(b){
  court(b,2.28,1.68,'stone',.02);
  const x=-.12,z=-.30,w=1.58,d=.73;
  b.box(x,.33,z,w,.60,d,'mortar');masonry(b,x,.33,z+d/2+.006,w,.58,'brick');
  roof(b,x,.65,z,w+.2,d+.24,.24,'slate',{hip:.04});
  for(const f of [-.50,.6])window(b,x+f,.44,z+d*.5+.025,.23,.24,'timber');
  door(b,x,.25,z+d*.5+.025,.34,.40,'dark');
  b.part('trunk',.83,.64,-.56,.29,1.28,.29,'brick');
  b.col(.83,1.24,-.56,.253,.10,'stone');b.col(.83,1.30,-.56,.19,.035,'dark');
  for(let j=0;j<6;j++)b.col(.83,.25+j*.16,-.56,.273-.014*j,.017,'mortar');
  for(let j=0;j<9;j++)b.box(-.97+j*.213,.04,.55,.062,.028,.27,'timber');
  for(const s of [-1,1])b.box(-.07,.058,.55+s*.094,1.89,.025,.021,'slate');
  b.box(.22,.21,.55,.47,.22,.202,'orange');b.box(.03,.32,.55,.22,.19,.21,'orange');
  b.box(.018,.422,.55,.275,.045,.25,'dark');b.box(.014,.349,.659,.104,.075,.009,'pane');
  for(const x of [.02,.37,.67])b.part('cyl',x,.104,.55,.109,.23,.109,'dark',Math.PI/2);
  b.box(.68,.148,.55,.27,.056,.21,'wood');
  for(let j=0;j<6;j++)b.beam([.57+j*.047,.185,.462],[.57+j*.047,.24,.638],.026,'reed');
  b.solid(-.12,-.33,.5);b.solid(.83,-.55,.16);
 },
 linbian(b){
  pond(b,.03,.05,.88,.65);
  for(const t of [[-.85,-.40],[-.80,.25],[-.43,-.57],[.34,-.51],[.92,.26],[.30,.61],[-.30,.66],[.63,.50]])reeds(b,...t,8);
  boardwalk(b,[[-1.12,.78],[-.62,.52],[-.31,.21],[.14,.35],[.43,.11],[.84,.24],[.84,-.41]],.23,.145);
  const x=.80,z=-.56;
  for(const tx of [-.195,.195])for(const tz of [-.17,.17])b.col(x+tx,.33,z+tz,.059,.67,'timber');
  for(const t of [-.17,.17]){
   b.beam([x-.19,.08,z+t],[x+.19,.62,z+t],.043,'timber');
   b.beam([x+.19,.08,z+t],[x-.19,.62,z+t],.043,'timber');
  }
  b.box(x,.63,z,.56,.071,.50,'wood');b.box(x,.79,z-.237,.56,.30,.038,'timber');
  b.box(x,.80,z+.242,.56,.10,.043,'wood');
  roof(b,x,1.035,z,.69,.58,.19,'timber',{hip:.12});
  for(let j=0;j<8;j++)b.box(x,.16+j*.066,z+.53-j*.042,.208,.041,.072,'wood');
  b.solid(x,z,.18);
  for(const [u,v] of [[-.76,-.60],[.19,-.72]])tree(b,u,v,.48,'cold',u*100,.017);
 },
};

const MATERIALS=[
 surfaceFinish(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:THREE.DoubleSide}),'heritage'),
 new THREE.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:0,side:THREE.DoubleSide}),
];
const ground=.084;
export function mountDistrictLandmarks(world,{mobile=false}={}){
 const layouts=[],hits=[],root=new THREE.Group();
 root.name='屏東鄉鎮微縮景點';world.add(root);
 const rail=buildRailLayout(ISLANDS);
 const path=createRailAlignment(rail.points,rail.stations);
 const track=path.getSpacedPoints(480).slice(0,-1).map(({x,z})=>[x,z]);
 const models={},modelExtents={};
 for(const island of ISLANDS){
  if(!designs[island.id])continue;
  const sculpt=new Sculpt(mobile);designs[island.id](sculpt);
  models[island.id]=sculpt;modelExtents[island.id]=sculpt.footprint();
 }
 for(const plan of landmarkPlacements({obstacles:getObstacles(),rail,track,modelExtents})){
  const {id,x,z,yaw,scale}=plan,s=models[id],model=new THREE.Group();
  model.name=plan.name;model.position.set(x,plan.def.shore?SEA_Y-.12:ground,z);model.rotation.y=yaw;model.scale.setScalar(scale);
  s.finish(model,MATERIALS);root.add(model);
  for(const [u,v,r] of s.collisions)registerObstacle(x+(u*Math.cos(yaw)+v*Math.sin(yaw))*scale,
   z+(v*Math.cos(yaw)-u*Math.sin(yaw))*scale,r*scale,'district-landmark');
  const hitWidth=plan.def.size[0]*1.80,hitDepth=plan.def.size[1]*1.7,hitHeight=Math.max(.40,s.height);
  // Unrendered tap proxy avoids raycasting thousands of miniature detail faces.
  const hit=new THREE.Mesh(new THREE.BoxGeometry(hitWidth,hitHeight,hitDepth),new THREE.MeshBasicMaterial({visible:false}));
  hit.position.y=hitHeight/2;hit.userData={districtSight:id};model.add(hit);hits.push(hit);
  layouts.push({...plan,model,height:s.height});
 }
 return {root,layouts,hits};
}
