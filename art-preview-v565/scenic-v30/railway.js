import {createLoopSchedule} from './train-timetable.js';
import * as THREE from 'three';
import {ISLANDS,BRIDGES,bridgeSegment,insideIsland} from './islands.js';
import {distanceToSegment} from './roads.js';
import {SEA_Y} from './coast-profile.js';
import {COACH_SPACING,mountDetailedConsist} from './railway-models.js';

import {buildRailLayout,railStationWalkPosition} from './railway-route.js';
import {createRailAlignment} from './railway-spline.js';
export {railStationWalkPosition};
const layout=buildRailLayout(ISLANDS);
export const RAIL_STATIONS=layout.stations;
export const RAIL_CONTROL_POINTS=layout.points;
export const TRAIN_STOP_DWELL_MS=3600;
export const TRAIN_LAP_TRAVEL_MS=110000;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// Frame-by-frame following is needed only while a passenger actually rides.
// A scene key avoids leaking callbacks across a rebuilt WebGL world.
const rideSubscribers=new WeakMap();
export function followRailRide(world,listener){
 rideSubscribers.set(world,listener);
 return ()=>{if(rideSubscribers.get(world)===listener)rideSubscribers.delete(world)};
}
export function mountRailway(world){
 const rail=new THREE.Group();rail.name='屏東山海鐵道｜八站探索環線';world.add(rail);
 const path=createRailAlignment(RAIL_CONTROL_POINTS,RAIL_STATIONS);
 const metal=new THREE.MeshStandardMaterial({color:0x536c71,metalness:.48,roughness:.43});
 const railTop=new THREE.MeshStandardMaterial({color:0xb5babb,metalness:.73,roughness:.37});
 const railWeb=new THREE.MeshStandardMaterial({color:0x5f6569,metalness:.50,roughness:.67});
 const rust=new THREE.MeshStandardMaterial({color:0x8d664d,metalness:.40,roughness:.72});
 const safety=new THREE.MeshStandardMaterial({color:0xf0da98,roughness:.88});
 const stone=new THREE.MeshStandardMaterial({color:0xadb0a6,roughness:.87});
 const sleepers=new THREE.MeshStandardMaterial({color:0x60574e,roughness:.95});
 const concrete=new THREE.MeshStandardMaterial({color:0xd8d4bf,roughness:.83});
 const ballast=new THREE.MeshStandardMaterial({color:0x665e53,roughness:.97});
 const crossingDeck=new THREE.MeshStandardMaterial({color:0x565958,roughness:.94});
 const crossingBeam=new THREE.MeshStandardMaterial({color:0x3e4747,roughness:.87,metalness:.16});
 const crossingPier=new THREE.MeshStandardMaterial({color:0x74746a,roughness:.99});
 // Two tiny baked luminance surfaces: coarse ballast and finer tie grain.
 // Mipmaps remove shimmer when islands are viewed from far above.
 function trackTexture(wood){
  const size=64,data=new Uint8Array(size*size*4);
  let state=wood?9181:13371;
  const seed=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const n=seed(),p=(y*size+x)*4;
   const v=wood?224+8*Math.sin((y+3*Math.sin(x*.16))*.64)+15*n:Math.round(185+62*n);
   data[p]=v;data[p+1]=v;data[p+2]=v;data[p+3]=255;
  }
  const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  map.colorSpace=THREE.SRGBColorSpace;map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;return map;
 }
 sleepers.map=trackTexture(true);ballast.map=trackTexture(false);
 const gold=new THREE.MeshStandardMaterial({color:0xe6b96c,roughness:.7});
 const cream=new THREE.MeshStandardMaterial({color:0xfff4d7,roughness:.8});
 const teal=new THREE.MeshStandardMaterial({color:0x3d9a91,roughness:.55});
 const glass=new THREE.MeshStandardMaterial({color:0x84cbd7,metalness:.1,roughness:.28});
 const red=new THREE.MeshStandardMaterial({color:0xcf6c57,roughness:.7});
 const stationWood=new THREE.MeshStandardMaterial({color:0x956a4e,roughness:.87});
 const slate=new THREE.MeshStandardMaterial({color:0x63778a,roughness:.78});
 const color=(value)=>new THREE.MeshStandardMaterial({color:value,roughness:.67});
 const districtRoof={linluo:color(0xd38955),kanding:color(0x8b775f),nanzhou:color(0x446a54),linbian:color(0x527e99)};
 const parkGreen=new THREE.MeshStandardMaterial({color:0x7ead83,roughness:.92});
 const add=(parent,geo,material,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m};
 const unitBox=new THREE.BoxGeometry(1,1,1);
 const fixtureLamp=new THREE.SphereGeometry(.055,8,6);
 const platformLamp=new THREE.SphereGeometry(.078,10,8);
 const topiary=new THREE.SphereGeometry(.18,10,7);
 const warmLamp=new THREE.MeshStandardMaterial({color:0xffcf78,emissive:0x80501b});
 const staticSolid=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.81});
 const staticSteel=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.48,roughness:.46});
 const staticFinish=material=>material===warmLamp?material:material.metalness>.3?staticSteel:staticSolid;
 const shape=new THREE.Object3D();
 function queuePart(batches,base,parent,geometry,material,x,y,z,sx=1,sy=1,sz=1,roll=0){
  let byMaterial=batches.get(geometry);
  if(!byMaterial){byMaterial=new Map();batches.set(geometry,byMaterial)}
  const surface=staticFinish(material);
  let places=byMaterial.get(surface);
  if(!places){places=[];byMaterial.set(surface,places)}
  shape.position.set(x,y,z);shape.scale.set(sx,sy,sz);shape.rotation.set(0,0,roll);shape.updateMatrix();
  const transform=shape.matrix.clone();
  for(let cursor=parent;cursor!==base;cursor=cursor.parent){
   cursor.updateMatrix();
   transform.premultiply(cursor.matrix);
  }
  places.push({matrix:transform,color:surface===material?null:material.color});
 }
 function flushParts(batches,parent){
  for(const [geometry,byMaterial] of batches)for(const [material,places] of byMaterial){
   const parts=new THREE.InstancedMesh(geometry,material,places.length);
   parts.name='車站固定設施';
   for(let i=0;i<places.length;i++){
    parts.setMatrixAt(i,places[i].matrix);
    if(places[i].color)parts.setColorAt(i,places[i].color);
   }
   parts.instanceMatrix.needsUpdate=true;
   if(parts.instanceColor)parts.instanceColor.needsUpdate=true;
   parent.add(parts);
  }
 }
 const staticBatches=new Map();
 const staticShape=(p,geometry,m,x,y,z)=>queuePart(staticBatches,rail,p,geometry,m,x,y,z);
 const staticBox=(p,w,h,d,m,x=0,y=0,z=0)=>queuePart(staticBatches,rail,p,unitBox,m,x,y,z,w,h,d);
 const label=(txt)=>{
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fef7e6';ctx.fillRect(0,0,384,96);
  ctx.strokeStyle='#649e97';ctx.lineWidth=6;ctx.strokeRect(3,3,378,90);
  ctx.fillStyle='#315d56';ctx.font='bold 35px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,192,48,365);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false}));sprite.scale.set(2.4,.6,1);return sprite;
 };

 const length=path.getLength(),N=Math.ceil(length/.21);
 const lookup=path.getSpacedPoints(Math.ceil(length/.062));
 const stationProgress=RAIL_STATIONS.map(st=>st.distance/length);
 // Pure timetable allows exact arrival estimates and station dwell verification.
 const schedule=createLoopSchedule(stationProgress,TRAIN_STOP_DWELL_MS,TRAIN_LAP_TRAVEL_MS);
 const stationDetails=RAIL_STATIONS.map((station,i)=>({...station,u:stationProgress[i]}));
 // Reuse a packed arc-length lookup. It approximates the existing spline to
 // within a small fraction of one sleeper spacing, not at a lower frame rate.
 const lookupN=lookup.length-1;
 const samples=new Float32Array(lookup.length*6);
 for(let i=0;i<=lookupN;i++){
  const p=lookup[i],a=lookup[(i+lookupN-1)%lookupN],b=lookup[(i+1)%lookupN],j=i*6;
  samples[j]=p.x;samples[j+1]=p.y;samples[j+2]=p.z;
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,inv=1/Math.hypot(dx,dy,dz);
  samples[j+3]=dx*inv;samples[j+4]=dy*inv;samples[j+5]=dz*inv;
 }
 // Continuous railway. The gravel shoulder is trapezoidal and blends into
 // cut banks; over water it narrows onto a recessed, dark box girder.
 const trackBatches={},railSection=[];
 const temp=new THREE.Object3D();
 const trackPart=(key,w,h,d,mat,x,y,z,yaw=0,pitch=0,sy=1)=>{
  let batch=trackBatches[key];
  if(!batch)batch=trackBatches[key]={geometry:new THREE.BoxGeometry(w,h,d),material:mat,matrices:[]};
  temp.position.set(x,y,z);temp.scale.set(1,sy,1);temp.rotation.set(pitch,yaw,0,'YXZ');temp.updateMatrix();
  batch.matrices.push(temp.matrix.clone());
 };
 const gauge=.269,railStride=2;
 const bridgeSpans=BRIDGES.map(([a,b])=>bridgeSegment(a,b));
 const onDry=(x,z)=>ISLANDS.some((_,j)=>insideIsland(x,z,j));
 const raised=Array.from({length:N},(_,i)=>{
  const p=layout.sample(i/N*length);
  return !onDry(p.x,p.z)||p.y>.48?1:0;
 });
 function bridgeMix(i){
  let wet=0;
  for(let j=-5;j<=5;j++)wet+=raised[(i+j+N)%N];
  return wet/11;
 }
 function addStrip(name,profiles,material,materialIndex=()=>0){
  const vertices=[],uv=[],indices=[],groups=[[],[],[]];
  for(let face=0;face<profiles[0].length;face++){
   const next=(face+1)%profiles[0].length,base=vertices.length/3;
   for(let i=0;i<railSection.length;i++){
    const {p,nx,nz,tx,tz,ty,up}=railSection[i],bx=-tx*ty/up,bz=-tz*ty/up;
    for(const [u,v] of [profiles[i][face],profiles[i][next]]){
     vertices.push(p.x+nx*u+bx*v,p.y+up*v,p.z+nz*u+bz*v);
     uv.push(u*2,i*.29);
    }
   }
   for(let i=0;i<railSection.length-1;i++){
    const slot=materialIndex(face,i);
    if(slot<0)continue;
    const a=base+i*2;
    groups[slot].push(a,a+1,a+2,a+1,a+3,a+2);
   }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  for(let i=0;i<groups.length;i++)if(groups[i].length){
   geometry.addGroup(indices.length,groups[i].length,i);
   indices.push(...groups[i]);
  }
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const strip=new THREE.Mesh(geometry,material);strip.name=name;strip.receiveShadow=true;rail.add(strip);
 }
 for(let i=0;i<=N;i++){
  const t=i/N,p=path.getPointAt(t),tangent=path.getTangentAt(t).normalize();
  const horizontal=Math.hypot(tangent.x,tangent.z);
  const nx=-tangent.z/horizontal,nz=tangent.x/horizontal;
  if(i%railStride===0||i===N)railSection.push({p,nx,nz,tx:tangent.x,tz:tangent.z,ty:tangent.y,up:horizontal,wet:bridgeMix(i%N)});
  if(i===N)continue;
  const yaw=Math.atan2(tangent.x,tangent.z),pitch=-Math.asin(tangent.y);
  if(i%2===0){
   const weatheredY=.020+.003*Math.sin(i*.613);
   trackPart('深色木枕',.743,.047,.103,sleepers,p.x,p.y-weatheredY,p.z,yaw,pitch);
   for(const side of [-1,1]){
    const offset=side*gauge;
    trackPart('鋼軌扣件',.103,.024,.092,rust,p.x+nx*offset,p.y+.010,p.z+nz*offset,yaw,pitch);
   }
  }
  if(i%23!==0||bridgeMix(i)<.52)continue;
  if(bridgeSpans.some(s=>distanceToSegment(p.x,p.z,[s.ax,s.az],[s.bx,s.bz])<1.16))continue;
  const base=raised[i]&&!onDry(p.x,p.z)?SEA_Y-.67:.05,top=p.y-.295;
  if(top-base<.10)continue;
  // Long spans on tapered single-column capitals, not evenly packed bright stakes.
  trackPart('鐵道墩身',.34,1,.23,crossingPier,p.x,(base+top)/2,p.z,yaw,0,top-base);
  trackPart('鐵道墩帽',.72,.066,.34,crossingPier,p.x,top-.004,p.z,yaw,pitch);
  trackPart('鐵道橋支承',.44,.040,.28,crossingBeam,p.x,top+.049,p.z,yaw,pitch);
 }
 addStrip('級配碎石｜低斜肩',railSection.map(({wet})=>{
  const toe=.69-.242*wet,bottom=-.32+.20*wet;
  return [[-toe,bottom],[-.418,-.04],[.418,-.04],[toe,bottom]];
 }),[ballast],face=>face===3?-1:0);
 addStrip('水上鐵道｜內縮箱梁與低緣',railSection.map(({wet})=>{
  const a=.05+.514*wet,b=.04+.319*wet;
  return [[-b,-.318],[-a,-.236],[-a,.078],[-a+.055,.078],[-a+.055,-.043],[a-.055,-.043],[a-.055,.078],[a,.078],[a,-.236],[b,-.318]];
 }),[crossingDeck,crossingBeam],(face,i)=>{
  if(railSection[i].wet<.45&&railSection[i+1].wet<.45)return -1;
  return face===1||face===7||face===9?1:0;
 });
 for(const [name,batch] of Object.entries(trackBatches)){
  const inst=new THREE.InstancedMesh(batch.geometry,batch.material,batch.matrices.length);
  inst.name=name;batch.matrices.forEach((matrix,j)=>inst.setMatrixAt(j,matrix));
  inst.instanceMatrix.needsUpdate=true;inst.receiveShadow=true;rail.add(inst);
 }
 // Indexed I-section ribbon on the same bank-free spline as the wheel motion.
 // Flat faces keep steel glints on the rail head, with darker webs and feet.
 const section=[[-.048,.015],[.048,.015],[.048,.030],[.019,.038],[.019,.084],[.037,.087],[.037,.110],[-.037,.110],[-.037,.087],[-.019,.084],[-.019,.038],[-.048,.030]];
 const railVerts=[],railNormals=[],webIndices=[],topIndices=[];
 for(const side of [-1,1])for(let face=0;face<section.length;face++){
  const a=section[face],b=section[(face+1)%section.length],dx=b[0]-a[0],dy=b[1]-a[1];
  const inv=1/Math.hypot(dx,dy),hn=dy*inv,vn=-dx*inv,start=railVerts.length/3;
  for(const q of railSection){
   const bx=-q.tx*q.ty/q.up,bz=-q.tz*q.ty/q.up;
   for(const [sx,sy] of [a,b]){
    const along=side*gauge+sx;
    railVerts.push(q.p.x+q.nx*along+bx*sy,q.p.y+q.up*sy,q.p.z+q.nz*along+bz*sy);
    railNormals.push(q.nx*hn+bx*vn,q.up*vn,q.nz*hn+bz*vn);
   }
  }
  const indices=face>=5&&face<=7?topIndices:webIndices;
  for(let k=0;k<railSection.length-1;k++){
   const i=start+k*2;
   indices.push(i,i+2,i+1,i+1,i+2,i+3);
  }
 }
 const railGeometry=new THREE.BufferGeometry();
 railGeometry.setAttribute('position',new THREE.Float32BufferAttribute(railVerts,3));
 railGeometry.setAttribute('normal',new THREE.Float32BufferAttribute(railNormals,3));
 railGeometry.setIndex(webIndices.concat(topIndices));
 railGeometry.addGroup(0,webIndices.length,0);
 railGeometry.addGroup(webIndices.length,topIndices.length,1);
 const steelRail=new THREE.Mesh(railGeometry,[railWeb,railTop]);steelRail.name='金屬鋼軌・軌頭／軌腹／軌底';rail.add(steelRail);
 // Platform shelter, raised edges and illuminated block signals.
 const signalFaces=[],signalHousing=new THREE.MeshStandardMaterial({color:0x373f42,roughness:.67});
 for(let i=0;i<RAIL_STATIONS.length;i++){
  const station=RAIL_STATIONS[i];
  const g=new THREE.Group();g.name=station.name;g.userData.stationId=station.id;g.position.set(station.x,-.38,station.z);
  // Orient the platform along its local rail tangent, facing the island interior.
  const tangent=path.getTangentAt(stationProgress[i]);
  let angle=Math.atan2(-tangent.z,tangent.x);
  if((station.platformX-station.x)*(-Math.sin(angle))+(station.platformZ-station.z)*(-Math.cos(angle))<0)angle+=Math.PI;
  g.rotation.y=angle;
  rail.add(g);
  const side=(Math.cos(angle)*tangent.x-Math.sin(angle)*tangent.z)>0?1:-1;
  const platformCenter=side*station.platformBias,platformLength=station.platformLength;
  add(g,new THREE.BoxGeometry(platformLength,.19,.90),concrete,platformCenter,.66,-.88);
  staticBox(g,platformLength,.033,.89,stone,platformCenter,.769,-.88);
  staticBox(g,platformLength,.016,.047,safety,platformCenter,.794,-.463);
  for(let k=0;k<18;k++)staticBox(g,.110,.007,.034,safety,platformCenter-1.86+k*.219,.798,-.547);
  for(const x of [-1.48,-.62,.32,1.25]){
   staticBox(g,.071,.83,.071,metal,platformCenter+x,1.21,-1.37);
   staticBox(g,.108,.082,.109,stone,platformCenter+x,.82,-1.37);
  }
  const roofTone=station.id==='zhutian'?stationWood:station.id==='chaozhou'?slate:(districtRoof[station.id]||teal);
  staticBox(g,3.33,.091,.88,roofTone,platformCenter,1.65,-1.57);
  staticBox(g,3.31,.052,.035,slate,platformCenter,1.623,-1.113);
  for(let k=0;k<9;k++)staticBox(g,.022,.022,.88,slate,platformCenter-1.57+k*.39,1.706,-1.57);
  staticBox(g,3.25,.031,.054,metal,platformCenter,1.645,-2.00);
  staticBox(g,.317,.495,.049,metal,platformCenter-.59,1.04,-1.16);
  staticBox(g,.270,.307,.015,cream,platformCenter-.59,1.12,-1.126);
  for(let k=0;k<4;k++)staticBox(g,.184,.014,.007,slate,platformCenter-.59,1.025+k*.055,-1.114);
  // A compact local station foyer instead of an identical featureless canopy:
  // Zhutian uses heritage-inspired warm wood; the other stations have regional palettes.
  const house=new THREE.Group();house.position.x=station.houseShift;g.add(house);
  staticBox(house,1.03,.68,.64,cream,0,.81,-1.79);
  staticBox(house,1.26,.105,.95,roofTone,0,1.28,-1.79);
  staticBox(house,1.22,.105,.49,roofTone,0,1.328,-1.79);
  staticBox(house,1.20,.037,.059,slate,0,1.391,-1.79);
  for(const r of [-1,1]){
   staticBox(house,1.26,.043,.052,slate,0,1.24,-1.79+r*.47);
   for(let k=0;k<7;k++)staticBox(house,.017,.028,.231,stone,-.53+k*.176,1.339,-1.79+r*.347);
  }
  staticBox(house,.31,.42,.035,stationWood,0,.74,-1.43);
  for(const x of [-.36,.36]){
   staticBox(house,.19,.22,.04,glass,x,.94,-1.43);
   staticBox(house,.09,.15,.09,parkGreen,x,.43,-2.16);
  }
  if(districtRoof[station.id]){
   staticBox(g,1.42,.09,1.05,concrete,0,.38,-1.76);
   staticBox(g,1.32,.12,.13,roofTone,0,1.20,-1.28);
   for(const x of [-.54,.54])staticBox(g,.06,.67,.06,stationWood,x,.79,-1.39);
   if(station.id==='linbian')staticBox(g,.48,.10,.21,glass,0,1.27,-1.79);
   if(station.id==='nanzhou'){
    staticBox(g,.24,.27,.16,roofTone,0,1.35,-1.80);
    staticBox(g,.27,.05,.21,cream,0,1.51,-1.80);
   }
  }
  if(station.id==='linluo'){
   // Fictional red-brick waiting shelter; all trim is inside the station envelope.
   const craft=new THREE.Group();craft.name='麟洛站・紅磚木格窗';house.add(craft);
   const clay=[color(0xa9583d),color(0xcd7e59),color(0x9e573f)];
   const oak=color(0x6d5142),porcelain=color(0xdccaa6),windowBlue=color(0x47707a);
   staticBox(craft,1.02,.036,.023,porcelain,0,.501,-1.452);
   for(let row=0;row<4;row++){
    for(let k=0;k<8;k++){
     const xx=-.456+k*.126+(row%2===0?.052:0);
     if(xx>-.19&&xx<.19)continue;
     staticBox(craft,.115,.041,.020,clay[(k*3+row*2+k%3)%3],xx,.533+row*.049,-1.439);
    }
   }
   for(const x of [-.36,.36]){
    staticBox(craft,.204,.222,.017,oak,x,.943,-1.436);
    staticBox(craft,.170,.184,.012,windowBlue,x,.943,-1.422);
    staticBox(craft,.018,.184,.013,porcelain,x,.943,-1.412);
    staticBox(craft,.173,.015,.013,porcelain,x,.959,-1.412);
    staticBox(craft,.221,.026,.055,stationWood,x,.823,-1.423);
   }
   for(const x of [-.49,.49])staticBox(craft,.043,.686,.031,clay[0],x,.824,-1.451);
   staticBox(craft,.331,.027,.035,porcelain,0,1.113,-1.432);
   staticBox(craft,.095,.075,.045,metal,0,1.16,-1.44);
   staticShape(craft,fixtureLamp,warmLamp,0,1.126,-1.420);
   staticBox(craft,.86,.024,.19,oak,0,1.218,-1.392);
   // Visible from the pedestrian bridge as well as from the track side.
   staticBox(craft,.99,.24,.034,clay[0],0,.607,-2.115);
   for(let row=0;row<4;row++)for(let k=0;k<8;k++){
    const xx=-.44+k*.123+(row%2===0?.028:0);
    staticBox(craft,.115,.048,.017,clay[(k+row*2)%3],xx,.519+row*.055,-2.143);
   }
   for(const x of [-.33,.33]){
    staticBox(craft,.21,.228,.029,oak,x,.931,-2.124);
    staticBox(craft,.169,.184,.020,windowBlue,x,.938,-2.146);
    staticBox(craft,.017,.187,.014,porcelain,x,.938,-2.159);
    staticBox(craft,.174,.017,.014,porcelain,x,.950,-2.159);
    staticBox(craft,.223,.028,.048,stationWood,x,.809,-2.146);
   }
   for(const sign of [-1,1]){
    staticBox(craft,.025,.231,.616,clay[0],sign*.523,.603,-1.795);
    for(let row=0;row<4;row++)for(let k=0;k<5;k++){
     const zz=-2.04+k*.124+(row%2===0?.018:0);
     staticBox(craft,.016,.046,.113,clay[(k+row)%3],sign*.541,.519+row*.055,zz);
    }
   }

  }
  if(station.id==='zhutian'){
   for(const x of [-.49,.49])staticBox(house,.045,.72,.045,stationWood,x,.77,-1.40);
   staticBox(house,1.3,.045,.12,gold,0,1.3,-1.48);
  }
  if(station.id==='fangliao'){
   for(const x of [-.31,.31])staticBox(house,.13,.2,.13,red,x,.46,-2.15);
  }
  staticBox(g,.75,.11,.15,gold,0,1.22,-1.28);
  const sign=label(station.name);sign.position.set(0,2.25,-2.18);g.add(sign);
  for(const x of [-.75,.75])staticBox(g,.16,.2,.18,red,x,.83,-1.08);
  // Platform details: seats, route board, signal lamps and greenery.
  for(const x of [-.47,.47]){
   staticBox(g,.34,.045,.16,sleepers,x,.87,-1.14);
   staticBox(g,.34,.2,.045,teal,x,1.0,-1.24);
   staticBox(g,.035,.21,.035,metal,x-.12,.76,-1.14);
   staticBox(g,.035,.21,.035,metal,x+.12,.76,-1.14);
  }
  staticBox(g,.075,.68,.075,metal,1.08,.97,-1.04);
  staticShape(g,platformLamp,warmLamp,1.08,1.35,-1.04);

  staticBox(g,.24,.14,.12,metal,-1.07,.97,-1.05);
  staticShape(g,fixtureLamp,red,-1.07,1.0,-1.00);
  for(const x of [-1.53,1.52]){
   staticBox(g,.253,.18,.24,concrete,platformCenter+x,.844,-1.36);
   staticShape(g,topiary,parkGreen,platformCenter+x,1.03,-1.36);
  }
  const signalX=side*1.55;
  staticBox(g,.14,.09,.14,concrete,signalX,.53,-1.26);
  staticBox(g,.049,.83,.049,metal,signalX,.91,-1.26);
  staticBox(g,.115,.26,.124,signalHousing,signalX,1.34,-1.26);
  staticBox(g,.19,.07,.147,signalHousing,signalX-side*.069,1.449,-1.26);
  g.updateMatrix();
  for(const y of [1.30,1.395])signalFaces.push(V(signalX-side*.057,y,-1.219).applyMatrix4(g.matrix));
 }
 flushParts(staticBatches,rail);
 const signalMaterial=new THREE.MeshBasicMaterial({color:0xffffff});
 const signalLights=new THREE.InstancedMesh(fixtureLamp,signalMaterial,signalFaces.length);
 signalLights.name='進站閉塞號誌';
 const signMatrix=new THREE.Matrix4();
 for(let i=0;i<signalFaces.length;i++){
  const pos=signalFaces[i];signMatrix.makeTranslation(pos.x,pos.y,pos.z);
  signalLights.setMatrixAt(i,signMatrix);
 }
 signalLights.instanceMatrix.needsUpdate=true;
 rail.add(signalLights);
 const greenLight=new THREE.Color(0x5ada8d),redLight=new THREE.Color(0xfe6f60),unlit=new THREE.Color(0x3e4642),yellowLight=new THREE.Color(0xffc270);
 function showSignals(phaseIndex){
  const blocking=Math.floor(phaseIndex/2),rolling=phaseIndex%2!==0;
  const approaching=(blocking+1)%RAIL_STATIONS.length;
  for(let i=0;i<RAIL_STATIONS.length;i++){
   signalLights.setColorAt(i*2,i===approaching?(rolling?greenLight:yellowLight):unlit);
   signalLights.setColorAt(i*2+1,i===blocking?redLight:unlit);
  }
  signalLights.instanceColor.needsUpdate=true;
 }
 showSignals(0);
 // Original period tank engine and four individually liveried coaches.
 const train=new THREE.Group();train.name='山海蒸汽列車';rail.add(train);
 const {carriages,updateMechanics}=mountDetailedConsist(THREE,train);
 const smokeMat=new THREE.MeshStandardMaterial({color:0xe4e8df,transparent:true,opacity:.40,depthWrite:false});
 const smoke=[];
 for(let i=0;i<5;i++){
  const puff=add(train,new THREE.SphereGeometry(.12+i*.035,9,6),smokeMat,0,0,0);
  puff.visible=false;smoke.push(puff);
 }
 const {durationMs,timetable}=schedule;
 const positions=carriages.map(car=>car.position);
 const carriageOffset=COACH_SPACING/length;
 const riderFrame={x:0,y:0,z:0,heading:0,stopped:false,stationId:null};
 const lerpSample=(a,b,n,f)=>samples[a+n]+(samples[b+n]-samples[a+n])*f;
 let phaseIndex=0,lastSignalPhase=0,lastU=-1,lastPublished=-Infinity,lastPublishedStation;
 const update=(time)=>{
  const clock=((time%durationMs)+durationMs)%durationMs;
  let phase=timetable[phaseIndex];
  if(clock<phase.start||clock>=phase.end){
   phaseIndex=clock<phase.start?0:phaseIndex;
   while(clock>=timetable[phaseIndex].end)phaseIndex++;
   phase=timetable[phaseIndex];
  }
  if(lastSignalPhase!==phaseIndex){showSignals(phaseIndex);lastSignalPhase=phaseIndex;}
  const stopped=phase.stationIndex>=0;
  const stationId=stopped?RAIL_STATIONS[phase.stationIndex].id:null;
  const travel=stopped?0:(clock-phase.start)/(phase.end-phase.start);
  const ease=.16;
  const motion=travel<ease?travel*travel/(2*ease):
   travel>1-ease?1-ease-(1-travel)*(1-travel)/(2*ease):travel-ease*.5;
  const arc=stopped?phase.u:phase.from+(phase.to-phase.from)*motion/(1-ease);
  const u=arc%1;
  if(u!==lastU){
   // Preserve constant arc spacing and smooth heading even on steep sections.
   for(let i=0;i<5;i++){
    const t=(u+1-i*carriageOffset)%1;
    const at=t*lookupN,lo=Math.floor(at),frac=at-lo;
    const a=lo*6,b=(lo+1)*6;
    positions[i].set(lerpSample(a,b,0,frac),lerpSample(a,b,1,frac)+.126,lerpSample(a,b,2,frac));
    const dx=lerpSample(a,b,3,frac),dy=lerpSample(a,b,4,frac),dz=lerpSample(a,b,5,frac);
    carriages[i].rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz)+Math.PI,0,'YXZ');
   }
   updateMechanics(u*length);
   lastU=u;
  }
  const subscriber=rideSubscribers.get(world);
  if(subscriber){
   const passenger=positions[2];
   riderFrame.x=passenger.x;riderFrame.y=passenger.y+.2;riderFrame.z=passenger.z;
   riderFrame.heading=carriages[0].rotation.y;riderFrame.stopped=stopped;riderFrame.stationId=stationId;
   subscriber(riderFrame);
  }
  // Public DOM/ETA updates are sparse; arrival/departure always publish immediately.
  if(typeof window!=='undefined'&&(time-lastPublished>=400||stationId!==lastPublishedStation)){
   lastPublished=time;lastPublishedStation=stationId;
   const pose=schedule.pose(time);
   window.dispatchEvent(new CustomEvent('happiness-train-tick',{detail:{
    time,progress:u,forward:true,loop:true,stopped,stationId,
    x:positions[0].x,z:positions[0].z,heading:carriages[0].rotation.y,
    passengerX:carriages[2].position.x,passengerY:carriages[2].position.y+.2,passengerZ:carriages[2].position.z,
    stations:stationDetails.map((station,i)=>({...station,etaSeconds:pose.etaSeconds(i)}))
   }}));
  }
  const engine=positions[0];
  for(let i=0;i<smoke.length;i++){
   const puff=smoke[i],phase=(time*.0005+i/smoke.length)%1;
   if(!puff.visible)puff.visible=true;
   const heading=carriages[0].rotation.y;
   const drift=.46-phase*.86;
   puff.position.set(engine.x-Math.sin(heading)*drift,engine.y+.96+phase*.93,engine.z-Math.cos(heading)*drift);
   puff.scale.setScalar(.5+phase*1.5);
  }
 };
 return {update,stations:RAIL_STATIONS,group:rail};
}
