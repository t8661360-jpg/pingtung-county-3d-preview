import * as THREE from 'three';
import {getIndoorGame,nextMiniGameState} from './indoor-games.js';
import {getVenueGuide} from './venue-guide.js';

// Original miniature environments inspired by known services, NOT real floor plans.
// Reuses shared geometries/materials where possible for mobile GPU performance.
export function createIndoorWorld(scene,venueId,onProgress){
 const spec=getIndoorGame(venueId),guide=getVenueGuide(venueId);
 const root=new THREE.Group();root.name='3D '+spec.title;scene.add(root);
 const palette={
 orchard:['#dbeebd','#83ae7d','#f8d2a5'],playroom:['#fff0c1','#ecaaab','#85c6bf'],
 community:['#dfebe3','#9ec5b6','#f1c27f'],accessibility:['#e3f1e8','#8dbcbc','#d8b8a0'],
 senior:['#f5e6c4','#c3d8b0','#e7b5a0'],fitness:['#e4eee8','#8bb6ae','#b8a5d1'],
 robotics:['#dbecf3','#87c0d0','#f1b18a'],music:['#f5e6cb','#b0cbac','#ceab93'],
 coast:['#ddf0ed','#86cabb','#f6d28d'],heritage:['#f5e4cc','#c5b798','#aecebe'],
 marine:['#d5f0eb','#83becd','#ebd79b']}[spec.zone]||['#f6ead3','#a9cabb','#edc19d'];
 const colors=['#e99c87','#72bdb1','#f5cf7b','#b5a0cf','#82add6','#b7d480'];
 const mats=new Map();
 const mat=(c,roughness=.82)=>{const key=c+'@'+roughness;if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness,metalness:roughness<.5?.15:0}));return mats.get(key)};
 const cube=(parent,w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o};
 const ball=(parent,r,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),mat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o};
 const cylinder=(parent,r,h,c,x,y,z,sides=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,sides),mat(c));o.position.set(x,y,z);parent.add(o);return o};
 const torus=(parent,r,thickness,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(r,thickness,7,18),mat(c));o.position.set(x,y,z);parent.add(o);return o};
 const group=(x,y,z,parent=root)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
 const textSprite=(text,x,y,z,width=2.7)=>{
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=155;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff9e8';ctx.fillRect(0,0,1024,155);ctx.strokeStyle='#9dc5ad';ctx.lineWidth=12;ctx.strokeRect(7,7,1010,141);
  ctx.fillStyle='#315f51';ctx.font='bold 63px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,512,78,960);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
  const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));o.position.set(x,y,z);o.scale.set(width,.43,1);root.add(o);return o;
 };
 // Shell: brighter daylight, distinctive wall colors, tactile timber / rubber floors.
 scene.background=new THREE.Color(palette[0]);scene.fog=null;
 cube(root,9.5,.16,7.4,'#e9d5af',0,-.10,0);
 cube(root,9.15,.025,7.1,spec.zone==='fitness'?'#879b97':'#f5e3c7',0,.008,0);
 cube(root,9.5,3.1,.19,palette[0],0,1.55,-3.67);
 cube(root,.18,3.1,7.4,palette[0],-4.75,1.55,0);
 cube(root,.18,3.1,7.4,palette[0],4.75,1.55,0);
 cube(root,9.3,.12,.14,'#f4f2e8',0,3.04,-3.57);
 for(let i=-3;i<=3;i++){
  const x=i*1.17;
  cube(root,.035,.014,7.06,'#e2c8a5',x,.029,0);
 }
 for(const x of [-3.1,-.1,3]){
  cube(root,1.3,1.38,.04,'#ecf6ec',x,1.88,-3.54);
  cube(root,1.17,1.20,.046,'#a9d9db',x,1.90,-3.506);
  cube(root,.06,1.30,.05,'#f5f8f2',x,1.9,-3.475);
  cube(root,1.25,.06,.05,'#f5f8f2',x,1.91,-3.47);
 }
 for(const x of [-3.6,3.6]){
  cylinder(root,.18,.42,'#c98f76',x,.22,-2.55);
  ball(root,.36,'#6fb88e',x,.67,-2.55,1,.85,1);
  ball(root,.26,'#8fd0a0',x,.99,-2.55,1,.8,1);
 }
 if(spec.type==='music'){
  for(const x of [-3.97,3.97]){
   cube(root,.22,.39,.12,'#bd8f64',x,2.23,-3.49);
   cube(root,.16,.27,.13,'#ffdf99',x,2.23,-3.40);
  }
 }else for(const x of [-2.9,0,2.9]){
  cube(root,.94,.08,.58,'#fff9e8',x,2.93,-.8);
  cube(root,.67,.018,.44,'#fff3cd',x,2.87,-.8);
 }
 const carpet=cylinder(root,2.55,.045,palette[1],0,.043,.65,48);
 carpet.scale.z=.73;
 textSprite(spec.title,0,2.45,-3.35,3.6);
 cube(root,3.5,.38,.5,palette[2],0,.35,-2.75);
 cube(root,3.7,.07,.72,'#fff5df',0,.58,-2.75);
 // Individual service-zone furniture, selected from real service types, with
 // simplified creative props rather than claiming exact verified interior mapping.
 function shelves(){
  for(const x of [-3.6,3.4]){
   cube(root,.87,1.6,.34,'#b69370',x,1.1,-1.75);
   for(const y of [.62,1.11,1.6]){
    cube(root,.82,.08,.4,'#f7dab4',x,y,-1.72);
    for(let k=0;k<4;k++)cube(root,.10,.24,.19,colors[(k+Math.round(x*3)+12)%colors.length],x-.3+k*.18,y+.17,-1.68);
   }
  }
 }
 function seats(){
  for(const x of [-3.15,3.15]){
   cube(root,.72,.12,.5,palette[1],x,.45,-.75);
   cube(root,.73,.63,.13,palette[2],x,.76,-1.02);
   for(const z of [-.94,-.56])for(const dx of [-.23,.23])cube(root,.052,.43,.055,'#9d8062',x+dx,.23,z);
  }
 }
 function children(){
  for(let k=0;k<5;k++){
   const x=-3.25+k*1.6;
   cube(root,.57,.14,.57,colors[k],x,.11,-1.2);
   ball(root,.24,colors[(k+2)%colors.length],x,.42,-1.2);
  }
  cube(root,1.15,.24,.68,'#b9dbd7',-2.6,.14,2.5);
 }
 function fitness(){
  for(const x of [-3,-1.65,1.65,3]){
   cube(root,.66,.05,1.4,'#8295a6',x,.06,-1.08);
   cylinder(root,.095,.52,'#6d8194',x,.35,-1.2);
  }
  for(const x of [-2.9,-2.25,2.25,2.9]){
   cube(root,.065,1.03,.065,'#627d8b',x,2.35,-.8);
   torus(root,.17,.055,'#8fc1a9',x,1.67,-.8);
  }
 }
 function craft(){
  for(const x of [-3.05,3.05]){
   cube(root,1.14,.11,.75,'#d6b18a',x,.49,-1.15);
   for(const z of [-1.38,-.9])for(const dx of [-.42,.42])cube(root,.055,.8,.06,'#a58669',x+dx,.23,z);
  }
  for(let j=0;j<4;j++)cube(root,.20,.24,.24,colors[j],-1.5+j*.28,.20,-2.25);
 }
 function kitchen(){
  cube(root,2.15,.9,.68,'#93b9ad',2.7,.52,-2.28);
  cube(root,2.26,.10,.78,'#f9eee0',2.7,1.02,-2.28);
  for(const x of [2.05,2.6,3.15])cylinder(root,.2,.07,colors[Math.round(x)%colors.length],x,1.12,-2.26);
 }
 function sea(){
  cube(root,3.1,.08,1.15,'#94c8cb',0,.10,-1.45);
  for(let k=0;k<7;k++){
   const x=-1.3+k*.44;ball(root,.12,k%2?'#6ab1ae':'#aadacc',x,.21,-1.5);
  }
  for(const x of [-3.5,3.5])cube(root,.22,.25,.22,'#e0c69c',x,.25,1.3);
 }
 function ramp(){
  for(const x of [-3,3]){
   cube(root,1.0,.12,.83,'#aecfc9',x,.09,-1.0);
   for(const side of [-.4,.4])cube(root,.045,.6,.06,'#73979e',x+side,.43,-1.25);
  }
  cube(root,1.05,.30,.7,'#95bdbc',2.95,.3,-2.5);
 }
 function heritage(){
  for(const x of [-3.3,3.3]){
   cube(root,.79,1.47,.56,'#cba67d',x,.75,-2);
   cube(root,.98,.18,.7,'#b88569',x,1.58,-2);
  }
  cube(root,7.6,.10,.2,'#b88162',0,2.68,-3.47);
 }
 if(['playroom','robotics'].includes(spec.zone))children();
 if(['fitness','senior'].includes(spec.zone))fitness();
 if(['orchard','community','music'].includes(spec.zone)){shelves();seats()}
 if(['heritage'].includes(spec.zone))heritage();
 if(['coast','marine'].includes(spec.zone))sea();
 if(['accessibility'].includes(spec.zone))ramp();
 if(['robotics','playroom','music','community'].includes(spec.zone))craft();
 if(venueId==='donggang_hall')kitchen();
 if(venueId==='neipu_hall')textSprite('運動空間 · 4D PRO 靈感',-1,1.75,-3.35,2.7);
 if(venueId==='donggang_hall')textSprite('親子共學 · PLAY 基地',-1,1.75,-3.35,2.7);
 const hitRoots=[],dynamic=[];
 let state={done:[],step:0,completed:false};
 const mark=(g,index,kind)=>{g.userData.gameIndex=index;g.userData.gameKind=kind;hitRoots.push(g);return g};
 const groundGoals=[],items=[];
 const n=spec.count;
 const paint=(parent,c,x,y,z)=>ball(parent,.10,c,x,y,z);
 function progress(action){
  const next=nextMiniGameState(spec,state,action);
  if(next===state)return false;
  state=next;onProgress({state,spec,action});return true;
 }
 if(['stack','stars','ramp','parcels','fort'].includes(spec.type)){
  const width=n<=3?.94:.82;
  for(let i=0;i<n;i++){
   const z=-.58+i*width,x0=-2.45,x1=2.20,c=colors[i%colors.length];
   const goal=group(x1,.11,z);
   const rim=torus(goal,.34,.065,c,0,.08,0);rim.rotation.x=Math.PI/2;
   if(spec.type==='fort')cube(goal,.52,.19,.53,'#b7a18a',0,-.03,0);
   if(spec.type==='ramp')cube(goal,.72,.10,.62,'#d3dfe0',0,-.03,0);
   groundGoals.push(goal);
   const item=mark(group(x0,.37,z),i,'drag');item.userData.origin=[x0,.37,z];
   if(spec.type==='stack')cube(item,.49,.49,.49,c,0,.01,0);
   else if(spec.type==='stars'){
    const star=new THREE.Mesh(new THREE.OctahedronGeometry(.32),mat(c));item.add(star);
    paint(item,'#fffbe7',.15,.18,.16);
   }else if(spec.type==='ramp'){
    const wedge=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.48,3),mat(c));
    wedge.rotation.z=Math.PI/2;wedge.scale.z=.9;item.add(wedge);
    cube(item,.52,.06,.3,'#f6efe4',0,.12,0);
   }else if(spec.type==='fort'){
    cube(item,.58,.35,.52,'#c9aa80',0,.01,0);
    cube(item,.64,.075,.54,c,0,.22,0);
   }else{
    cube(item,.46,.42,.43,c,0,.01,0);
    cube(item,.15,.04,.35,'#fff1ce',0,.24,0);
   }
   items.push(item);
  }
  textSprite('拖動 3D 物件 → 配對底座',0,1.58,-2.03,3.4);
 }else if(spec.type==='robot'){
  const obstacles=new Set(['1,1','2,1','3,1','1,3','3,3','2,3']);
  const board=group(0,.08,.55);
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){
   const tile=mark(group((col-2)*.75,.15,(row-2)*.73,board),row*5+col,'tile');
   cube(tile,.69,.045,.67,obstacles.has(col+','+row)?'#c7a3a0':((col+row)%2?'#c3e5d8':'#e1f1df'),0,0,0);
   if(obstacles.has(col+','+row))cylinder(tile,.18,.21,'#bb7e79',0,.15,0);
  }
  const robot=group(-1.5,.32,-1.46,board);
  cube(robot,.36,.39,.36,'#7daed5',0,.29,0);
  ball(robot,.23,'#f3cf82',0,.61,0);
  for(const x of [-.11,.11])ball(robot,.045,'#263e4b',x,.65,.19);
  const end=group(1.5,.28,1.46,board);
  const beacon=torus(end,.32,.06,'#ffcf7c',0,.20,0);beacon.rotation.x=Math.PI/2;
  const robotState={col:0,row:0,robot,board,obstacles,end};
  dynamic.push({type:'beacon',mesh:beacon});
  return {
   spec,root,pickables:hitRoots,getState:()=>state,drag:false,
   tap(index){
    if(state.completed)return false;
    const col=index%5,row=Math.floor(index/5);
    if(Math.abs(col-robotState.col)+Math.abs(row-robotState.row)!==1)return false;
    return this.move(col-robotState.col,row-robotState.row);
   },
   move(dx,dy){
    if(state.completed)return false;
    const col=robotState.col+dx,row=robotState.row+dy;
    if(col<0||col>4||row<0||row>4||obstacles.has(col+','+row))return false;
    robotState.col=col;robotState.row=row;
    robot.position.set((col-2)*.75,.32,(row-2)*.73);
    if(col===4&&row===4)progress({kind:'goal',index:0});
    else onProgress({state,spec,move:true});
    return true;
   },
   tick(time){end.rotation.y=time*.0007;beacon.scale.setScalar(1+Math.sin(time*.004)*.08)},
   dispose(){}
  };
 }else{
  // Touch-focused 3D activities: harvest, rhythmic workout, ring toss, cleanup,
  // music and turtle-navigation all use physical scene objects, not answer buttons.
  const cols=n<=5?n:3;
  for(let i=0;i<n;i++){
   const row=Math.floor(i/cols),col=i%cols;
   const x=(col-(cols-1)/2)*1.05,z=.45+row*1.0;
   const c=colors[i%colors.length];
   const item=mark(group(x,.38,z),i,'tap');
   if(spec.type==='harvest'){
    cylinder(item,.04,.7,'#8c744f',0,.08,0);
    ball(item,.27,'#81bd79',0,.52,0,1.25,.83,1.1);
    ball(item,.16,i%2?'#f2af50':'#d97854',.15,.33,.19);
   }else if(spec.type==='rings'){
    const ring=torus(item,.22,.078,c,0,.07,0);ring.rotation.x=Math.PI/2;
    cylinder(root,.055,.51,'#a48a73',x,.40,z+.75);
    dynamic.push({type:'ring',mesh:ring,index:i,baseY:.07});
   }else if(spec.type==='exercise'){
    const orb=ball(item,.27,c,0,.12,0);
    cylinder(root,.038,.73,'#8a99a0',x,.57,z);
    dynamic.push({type:'exercise',mesh:orb,index:i});
   }else if(spec.type==='cleanup'){
    cube(item,.17,.37,.22,c,0,.1,0);
    cylinder(item,.11,.06,'#f8f5e9',0,.32,0);
    const puddle=cylinder(root,.41,.016,'#9bd9d6',x,.07,z);
    puddle.scale.z=.75;dynamic.push({type:'wave',mesh:puddle,index:i});
   }else if(spec.type==='music'){
    const barTones=['#b57e49','#c28c52','#d2a469','#e0b87c','#edcb9a'];
    const length=.76-i*.057;
    cube(item,.76,.12,length,barTones[i],0,.08,0);
    for(const dz of [-length*.29,0,length*.29])cube(item,.68,.012,.018,c,0,.144,dz);
    for(const x of [-.28,.28])cylinder(item,.038,.019,'#fff1cc',x,.151,0);
    const glow=cube(item,.52,.015,.083,'#fff5bd',0,.157,0);
    item.userData.cue=glow;glow.visible=false;

    cube(item,.07,.34,.08,'#c09c79',-.25,-.12,0);
    cube(item,.07,.34,.08,'#c09c79',.25,-.12,0);
   }else if(spec.type==='turtle'){
    cylinder(item,.26,.33,c,0,.06,0);
    ball(item,.12,'#fbf3ce',0,.30,0);
    dynamic.push({type:'buoy',mesh:item,index:i,baseY:.38});
   }
   items.push(item);
  }
  if(spec.type==='harvest'){
   const basket=group(2.65,.3,2.55);cylinder(basket,.42,.35,'#b68a5b',0,.13,0);torus(basket,.35,.045,'#f2ddb2',0,.38,0).rotation.x=Math.PI/2;
  }
  if(spec.type==='music')textSprite('竹音入門 · 敲出五個音',0,1.72,-2.05,2.8);
  if(spec.type==='turtle'){
   const turtle=group(-2.95,.25,1.9);
   ball(turtle,.32,'#548b72',0,.09,0,1.1,.65,1.0);
   ball(turtle,.16,'#8cbd92',.38,.06,0);
   for(const x of [-.20,.20])for(const z of [-.28,.28])ball(turtle,.12,'#83bb99',x,-.04,z,1.2,.4,1.3);
   dynamic.push({type:'turtle',mesh:turtle});
  }
 }
 const sequence=spec.type==='music'?[0,2,1,4,3]:null;
 function tap(index){
  if(index<0||index>=n||state.completed)return false;
  const logical=spec.type==='music'?sequence.indexOf(index):index;
  if(spec.type==='music'&&logical!==state.step)return false;
  const item=items[index],success=progress({kind:'tap',index:logical,physicalIndex:index});
  if(!success)return false;
  if(spec.type==='harvest'||spec.type==='cleanup'){item.visible=false}
  else if(spec.type==='exercise'){item.scale.setScalar(1.35);item.userData.hit=true}
  else if(spec.type==='rings'){item.position.set(item.position.x,.53,item.position.z+.75);item.userData.hit=true}
  else if(spec.type==='music'){item.scale.y=1.4;item.userData.hit=true}
  else if(spec.type==='turtle'){item.userData.hit=true;item.scale.setScalar(1.2)}
  return true;
 }
 function drop(index,x,z){
  const item=items[index],goal=groundGoals[index];
  if(!item||!goal||state.completed)return false;
  if(Math.hypot(x-goal.position.x,z-goal.position.z)>.74){
   item.position.fromArray(item.userData.origin);return false;
  }
  if(!progress({kind:'drop',index,target:index})){item.position.fromArray(item.userData.origin);return false}
  item.position.set(goal.position.x,.34,goal.position.z);
  item.userData.fixed=true;return true;
 }
 function match(index,target){
  if(!['stack','parcels'].includes(spec.type)||!Number.isInteger(index)||index!==target||state.done.includes(index)||!groundGoals[target])return false;
  const goal=groundGoals[target];
  return drop(index,goal.position.x,goal.position.z);
 }
 function tick(time){
  for(const d of dynamic){
   if(d.mesh.visible===false)continue;
   if(d.type==='exercise'&&!d.mesh.parent?.userData.hit)d.mesh.position.y=.12+Math.sin(time*.0037+d.index)*.09;
   else if(d.type==='buoy')d.mesh.position.y=d.baseY+Math.sin(time*.002+d.index)*.07;
   else if(d.type==='wave')d.mesh.scale.x=1+Math.sin(time*.002+d.index)*.1;
   else if(d.type==='turtle')d.mesh.position.x=-2.95+state.step*.95;
  }
  if(spec.type==='music'){for(let i=0;i<items.length;i++){
   const upcoming=!state.completed&&sequence[state.step]===i;
   items[i].scale.setScalar(upcoming?1.1:1);
   if(items[i].userData.cue)items[i].userData.cue.visible=upcoming;
  }}
 }
 return {spec,root,pickables:hitRoots,getState:()=>state,drag:['stack','stars','ramp','parcels','fort'].includes(spec.type),
  tap,drop,match,move:()=>false,tick,dispose(){}};
}
