import * as THREE from 'three';
import {ISLANDS,coastRadius,insideIsland,insideDonggangLagoon} from './islands.js';
import {isProtectedRoad,distanceToSegment,VENUE_OFFSETS} from './roads.js';
import {planPonds} from './pond-layout.js';
import {RAIL_CONTROL_POINTS,RAIL_STATIONS} from './railway.js';
import {createRailAlignment} from './railway-spline.js';
import {landmarkPlacements} from './district-landmark-layout.js';
import {surfaceFinish} from './detail-materials.js';
import {railFootprintClear} from './terrain-rail-clearance.js';

export const GREEN_THEMES={
 yanpu:{kind:'orchard',leaf:0x577348,under:0x7c844f,bloom:0xd9caa9},
 pingtung:{kind:'urban-park',leaf:0x52704c,under:0x758457,bloom:0xcba1a0},
 neipu:{kind:'hakka-garden',leaf:0x586c41,under:0x7d894c,bloom:0xd0bd9d},
 donggang:{kind:'mangrove',leaf:0x496454,under:0x71784c,bloom:0xd2c393},
 chaozhou:{kind:'forest',leaf:0x456448,under:0x707b48,bloom:0xbcab9f},
 fangliao:{kind:'sea-garden',leaf:0x526d50,under:0x7d875d,bloom:0xcaaa8d},
 hengchun:{kind:'windbreak',leaf:0x526d51,under:0x829063,bloom:0xceba95},
 jiuru:{kind:'orchard',leaf:0x607643,under:0x7f8c4c,bloom:0xd6c48e},
 zhutian:{kind:'bamboo',leaf:0x62754b,under:0x79844d,bloom:0xc6bfa2},
 xiaoliuqiu:{kind:'coastal',leaf:0x4f7256,under:0x70825a,bloom:0xd4c0a5},
 linluo:{kind:'park',leaf:0x4f764a,under:0x7f9155,bloom:0xbca294},
 kanding:{kind:'farmbelt',leaf:0x647d47,under:0x819152,bloom:0xcdbb92},
 nanzhou:{kind:'shade-grove',leaf:0x4e6c4a,under:0x75854d,bloom:0xcebb93},
 linbian:{kind:'windbreak',leaf:0x5a714f,under:0x738459,bloom:0xd1c492}
};

const GOLDEN=2.3999632297, TAU=2*Math.PI;
const hash=(a,b=0)=>{const n=Math.sin(51.8*a+147.27*b+1.31)*41873.243;return n-Math.floor(n)};
const linear=(a,b,t)=>a+(b-a)*t;
const make=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;return o};

// A smooth 20-triangle organic form, not a sphere. Its facets have softly
// varying normals; lobes rotate and overlap to form one mature tree crown.
function lobeGeometry(level=0){
 const g=new THREE.IcosahedronGeometry(1,level),p=g.getAttribute('position'),n=g.getAttribute('normal');
 const v=new THREE.Vector3(),tones=[];
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  const n1=Math.sin(v.x*6.4+v.y*2.7),n2=Math.cos(v.z*8.8-v.x*3.8);
  const j=.88+.13*n1+.08*n2;
  p.setXYZ(i,v.x*j+.17*v.y,v.y*j*(.92+.12*n2),v.z*j+.070*v.x);
  const softness=.70+.16*(v.y*.5+.5)+.12*(n1*.5+.5)+.08*(n2*.5+.5);
  tones.push(softness,softness*(1.009+.024*v.y),softness*(.977-.029*v.y));
  v.normalize();n.setXYZ(i,v.x,v.y,v.z);
 }
 g.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
 g.computeBoundingSphere();return g;
}

function tuftGeometry(){
 const verts=[],ix=[];
 for(let j=0;j<6;j++){
  const a=j*GOLDEN,h=.20+.17*hash(j,9),dx=Math.cos(a),dz=Math.sin(a),w=.021+.013*hash(j,52);
  const x0=dx*.018,z0=dz*.018,x1=dx*(.085+.04*hash(j,71)),z1=dz*(.085+.04*hash(j,71));
  const k=verts.length/3;
  verts.push(x0-dz*w,0,z0+dx*w,x0+dz*w,0,z0-dx*w,x1*.36+dz*w*.66,h*.60,z1*.36-dx*w*.66,
   x1*.36-dz*w*.54,h*.66,z1*.36+dx*w*.54,x1,h,z1);
  ix.push(k,k+2,k+1,k,k+3,k+2,k+3,k+4,k+2);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();
 return g;
}

function groundSpot(mobile){
 const g=new THREE.CircleGeometry(1,mobile?11:17),a=[];
 for(let i=0;i<g.attributes.position.count;i++)a.push(1,1,1,i===0?.59:0);
 g.setAttribute('color',new THREE.Float32BufferAttribute(a,4));g.rotateX(-Math.PI/2);return g;
}

// Stream-side shapes taper softly into the meadow, asymmetrical even when seen
// from far above. Mesh heights are deliberately only millimeters above terrain.
function pondMesh({rx,rz,index},liquid,mobile){
 const N=mobile?23:36, rings=liquid?[.03,.39,.77,.91,.97]:[.87,.985,1.08,1.12];
 const colors=liquid?[0x385d5b,0x456c65,0x65917c,0x789a7a,0x677d65]:[0x5f7556,0x64765c,0x888869,0x85936f];
 const positions=[], c=[], ix=[];
 for(let j=0;j<rings.length;j++)for(let k=0;k<N;k++){
  const a=k*TAU/N,r=rings[j]*(1+.082*Math.sin(a*3+index*.97)+.052*Math.sin(a*5-index*.57)+.032*Math.cos(a*2+index));
  const y=liquid?.094:.091+j*.001;
  positions.push(Math.cos(a)*rx*r,y,Math.sin(a)*rz*r);
  const color=new THREE.Color(colors[j]).multiplyScalar(.89+.14*Math.sin(a*3.8+j)+.16*hash(k,index));
  c.push(color.r,color.g,color.b);
 }
 if(liquid)for(let k=1;k<N-1;k++)ix.push(0,k+1,k);
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){
  const u=j*N+k,v=j*N+(k+1)%N,w=(j+1)*N+k,q=(j+1)*N+(k+1)%N;
  ix.push(u,v,w,w,v,q);
 }
 const g=new THREE.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
 return g;
}

function batching(parent,geo,mat,size,name){
 const mesh=new THREE.InstancedMesh(geo,mat,size);mesh.name=name;mesh.count=0;parent.add(mesh);
 return {mesh,size,count:0};
}

function transformAxis(dummy,axis,dx,dy,dz){
 axis.set(dx,dy,dz).normalize();dummy.quaternion.setFromUnitVectors(UP,axis);
}
const UP=new THREE.Vector3(0,1,0);

// Reusable metadata makes the woodland pattern inspectable without the renderer.
export function planGreenLandscape({mobile=false}={}){
 const rail=createRailAlignment(RAIL_CONTROL_POINTS,RAIL_STATIONS);
 const curvePoints=rail.getSpacedPoints(480).slice(0,-1).map(p=>[p.x,p.z]);
 const segments=curvePoints.map((p,i)=>[p,curvePoints[(i+1)%curvePoints.length]]);
 const landmarks=landmarkPlacements({rail:{points:RAIL_CONTROL_POINTS,stations:RAIL_STATIONS},track:curvePoints});
 const ponds=planPonds(curvePoints);
 const maxWetExtent=1.34;
 const findPond=(island,index,prefer)=>{
  const size=[prefer.rx,prefer.rz];
  const keep=(x,z)=> Number.isFinite(x)&&Number.isFinite(z)&&
   railFootprintClear(x,z,size[0]*maxWetExtent,size[1]*maxWetExtent,0,.92)&&
   !isProtectedRoad(x,z,Math.max(...size)*maxWetExtent+.22)&&
   !insideDonggangLagoon(x,z)&&
   (VENUE_OFFSETS[island.id]||[[0,0]]).every(([dx,dz])=>Math.hypot(x-island.cx-dx,z-island.cz-dz)>1.43)&&
   [[-1,-1],[-1,1],[1,-1],[1,1]].every(([a,b])=>insideIsland(x+a*size[0]*maxWetExtent,z+b*size[1]*maxWetExtent,index));
  if(keep(prefer.x,prefer.z))return prefer;
  for(let j=0;j<75;j++){
   const theta=j*GOLDEN+.37*index, f=.43+(j%7)*.057;
   const x=island.cx+Math.cos(theta)*island.rx*f,z=island.cz+Math.sin(theta)*island.rz*f;
   if(keep(x,z))return {...prefer,x,z};
  }
  return {...prefer,x:null,z:null};
 };
 const summaries=[];
 for(const [idx,island] of ISLANDS.entries()){
  const theme=GREEN_THEMES[island.id];if(!theme)continue; // Dawu has dedicated forest geometry.
  const pond=findPond(island,idx,ponds[idx]), landmark=landmarks.find(m=>m.id===island.id);
  const stop=RAIL_STATIONS.find(st=>st.id===island.id), venues=(VENUE_OFFSETS[island.id]||[[0,0]]).map(([x,z])=>[island.cx+x,island.cz+z]);
  const closeToTrees=(x,z,canopy)=>plantings.some(f=>Math.hypot(f.x-x,f.z-z)<(f.canopy+canopy)*.67);
  const nearRail=(x,z,r)=>segments.some(([a,b])=>distanceToSegment(x,z,a,b)<r);
  const safe=(x,z,r,nearWater=false)=>{
   const dx=x-island.cx,dz=z-island.cz,length=Math.hypot(dx,dz);
   if(!insideIsland(x,z,idx)||isProtectedRoad(x,z,r+.23)||nearRail(x,z,r+.66)||insideDonggangLagoon(x,z))return false;
   if(length>.1&&length+r>coastRadius(idx,dx/length,dz/length)*.90)return false;
   if(stop&&(Math.hypot(x-stop.x,z-stop.z)<.98+r||Math.hypot(x-stop.foyerX,z-stop.foyerZ)<.97+r))return false;
   if(venues.some(([a,b])=>Math.hypot(x-a,z-b)<1.23+r))return false;
   if(!nearWater&&Number.isFinite(pond.x)&&Math.hypot(x-pond.x,z-pond.z)<pond.rx+r+.23)return false;
   if(landmark&&!landmark.def.shore&&Math.hypot(x-landmark.x,z-landmark.z)<Math.hypot(...landmark.def.size)*landmark.scale+r+.18)return false;
   for(let j=0;j<6;j++){const a=j*TAU/6;if(!insideIsland(x+Math.cos(a)*r,z+Math.sin(a)*r,idx))return false;}
   return true;
  };
  const groves=[],plantings=[],understory=[],edges=[];
  // Pockets are placed independently, away from the wide primary sight and access
  // route. Outer neighborhoods read as woodland bands instead of a circular hedge.
  for(let n=0;n<90&&groves.length<(island.rx>6?4:3);n++){
   const t=n*GOLDEN+idx*.24,rad=.43+hash(n,idx+6)*.28,
    x=island.cx+island.rx*rad*Math.cos(t),z=island.cz+island.rz*rad*Math.sin(t);
   if(!safe(x,z,.42)||groves.some(g=>Math.hypot(g.x-x,g.z-z)<2.08)||Math.hypot(x-island.cx,z-island.cz)<1.85)continue;
   groves.push({x,z,theta:t});
  }
  const orchard=theme.kind==='orchard'||theme.kind==='farmbelt';
  for(let g=0;g<groves.length;g++){
   const here=groves[g],rules=orchard&&g===0?'row':theme.kind==='bamboo'&&g!==0?'bamboo':theme.kind==='windbreak'&&g%2===0?'conifer':'canopy';
   here.rules=rules;
   const count=(mobile?12:19),width=(mobile?1.15:1.24)+(island.rx>6?.29:0);
   for(let j=0;j<60&&plantings.filter(p=>p.grove===g).length<count;j++){
    const u=hash(j,idx+g*11),v=hash(j,g+54),a=j*GOLDEN+here.theta;
    const ox=rules==='row'?((j%5)-2)*.48+(u-.5)*.1:Math.cos(a)*width*Math.sqrt(u)*(1+.10*Math.cos(a*2+g)),
     oz=rules==='row'?(Math.floor(j/5)%4-1.5)*.45+(v-.5)*.12:Math.sin(a)*width*Math.sqrt(u)*(.66+.18*Math.sin(a+g));
    const dx=ox*Math.cos(here.theta)-oz*Math.sin(here.theta),dz=ox*Math.sin(here.theta)+oz*Math.cos(here.theta);
    const x=here.x+dx,z=here.z+dz,s=hash(j+g*21,idx+4),tall=linear(.59,1.31,s**.78)*(g===1?1.13:1),
     h=(rules==='bamboo'?1.36:rules==='conifer'?1.12:rules==='row'?.77:1)*tall,
     canopy=(rules==='bamboo'?.19:rules==='conifer'?.27:rules==='row'?.34:.41)*(.86+s*.24);
    if(closeToTrees(x,z,canopy)||!safe(x,z,canopy+.14))continue;
    plantings.push({x,z,h,canopy,seed:j+g*91,kind:rules,grove:g,theta:a});
   }
   for(let j=0;j<(mobile?20:32);j++){
    const a=(j+2)*GOLDEN+idx,frac=.62+hash(j,idx+g)*.89,
     x=here.x+Math.cos(a)*frac,z=here.z+Math.sin(a)*frac*.92,r=.10+hash(j,idx+61)*.18;
    if(safe(x,z,r)&&!closeToTrees(x,z,.03))understory.push({x,z,r,seed:j+g*34});
   }
  }
  // A shoreline transition of low scrub and scattered weathered stone. Leave
  // the pale walkable shore itself open as a deliberate negative space.
  for(let n=0;n<(mobile?25:43);n++){
   const bit=Math.floor(n/7),a=bit*GOLDEN+idx*.39+(hash(n,17)-.5)*.62,rad=.73+hash(n,idx+28)*.111,
    x=island.cx+Math.cos(a)*rad*island.rx,z=island.cz+Math.sin(a)*rad*island.rz;
   if(safe(x,z,.19)&&!closeToTrees(x,z,.04))edges.push({x,z,seed:n,size:.08+.10*hash(n,idx+77)});
  }
  summaries.push({island,index:idx,theme,pond,groves,plantings,understory,edges});
 }
 return summaries;
}

// Scenery remains non-blocking for avatars; trunks are placed outside the
// walking clearance at design time, so planted coves don't need new nav nodes.
export function mountLandscape(world,{mobile=false}={}){
 const mats={
  bark:surfaceFinish(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),'bark'),
  leaf:surfaceFinish(new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1}),'canopy'),
  ground:new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide}),
  rock:surfaceFinish(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),'cliff'),
  bank:surfaceFinish(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),'cliff'),
  pool:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.04,side:THREE.DoubleSide}),
  shadow:new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.6}),
 };
 const kinds={
  lobe:lobeGeometry(0),
  small:lobeGeometry(0),
  trunk:new THREE.CylinderGeometry(.48,.70,1,5,1,true),
  tuft:tuftGeometry(),
  stone:new THREE.IcosahedronGeometry(1,0),
  shadow:groundSpot(mobile),
 };
 const dummy=new THREE.Object3D(),axis=new THREE.Vector3(),color=new THREE.Color(),worldBox=new THREE.Box3();
 const clearMesh=(geometry,matrix,margin=.92)=>{
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  worldBox.copy(geometry.boundingBox).applyMatrix4(matrix);
  return railFootprintClear((worldBox.min.x+worldBox.max.x)/2,(worldBox.min.z+worldBox.max.z)/2,
   (worldBox.max.x-worldBox.min.x)/2,(worldBox.max.z-worldBox.min.z)/2,0,margin);
 };
 const set=(batch,x,y,z,sx,sy,sz,hue,mult=1,angle=0,tilt=0)=>{
  if(batch.count>=batch.size)return;
  dummy.position.set(x,y,z);dummy.rotation.set(tilt,angle,tilt*.5);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
  if(!clearMesh(batch.mesh.geometry,dummy.matrix))return;
  batch.mesh.setMatrixAt(batch.count,dummy.matrix);color.setHex(hue).multiplyScalar(mult);batch.mesh.setColorAt(batch.count++,color);
 };
 const branch=(batch,a,b,w,hue,mult=1)=>{
  if(batch.count>=batch.size)return;
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
  if(len<.01)return;
  dummy.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
  transformAxis(dummy,axis,dx,dy,dz);dummy.scale.set(w,len,w);dummy.updateMatrix();
  if(!clearMesh(batch.mesh.geometry,dummy.matrix))return;
  batch.mesh.setMatrixAt(batch.count,dummy.matrix);color.setHex(hue).multiplyScalar(mult);
  batch.mesh.setColorAt(batch.count++,color);
 };
 const visiblePonds=[];
 let ponds=0, flowerCount=0, treeCount=0, shrubCount=0, batches=0, groveCount=0;
 const landscape=planGreenLandscape({mobile});
 for(const part of landscape){
  const {island,index,theme,pond,groves,plantings,understory,edges}=part;
  const root=new THREE.Group();root.name=island.name+'綠帶與水岸';world.add(root);
  const cap=plantings.length;
  const wood=batching(root,kinds.trunk,mats.bark,cap*5,'枝幹');
  const canopy=batching(root,kinds.lobe,mats.leaf,cap*(mobile?5:6),'樹冠');
  const shadow=batching(root,kinds.shadow,mats.shadow,cap+groves.length,'林下陰影');
  const tuft=batching(root,kinds.tuft,mats.ground,understory.length*2+edges.length+35,'芒草及灌叢');
  const rock=batching(root,kinds.stone,mats.rock,edges.length*3+14,'風化石與礫石');
  const accents=batching(root,kinds.small,mats.ground,understory.length+20,'花穗與葉簇');
  groveCount+=groves.length;
  for(const cluster of groves)
   set(shadow,cluster.x,.086,cluster.z,1.14,1,.80,0x62754e,.85,cluster.theta);
  for(const item of plantings){
   const {x,z,h,canopy:r,seed,kind,theta}=item,dawn=.85+hash(seed,11)*.32;
   const base=.081,lean=(kind==='conifer'?.27:kind==='bamboo'?.13:kind==='row'?.055:.16)*h,
    ux=Math.cos(theta),uz=Math.sin(theta),tint=kind==='bamboo'?0x7c7c43:0x6d5941;
   set(shadow,x+.09,.087,z+.14,r*1.79,1,r*1.33,0x465741,1,theta);
   if(kind==='bamboo'){
    for(let k=0;k<4;k++){
     const a=k*GOLDEN+theta,xx=x+Math.cos(a)*.077,zz=z+Math.sin(a)*.077,yy=h*(.72+k*.092);
     branch(wood,[xx,base,zz],[xx+ux*lean,base+yy,zz+uz*lean],.025+k*.003,tint,.8+k*.08);
     set(canopy,xx+ux*lean,base+yy*.75,zz+uz*lean,.22,.165,.202,theme.leaf,.85+hash(seed,k)*.28,a,.29);
    }
   }else{
    branch(wood,[x,base,z],[x+ux*lean,base+h*.83,z+uz*lean],.055+h*.049,tint,dawn);
    const pieces=kind==='row'?3:mobile?3:5;
    for(let k=0;k<pieces;k++){
     const t=k*GOLDEN+theta,rand=hash(seed,k+6),dist=r*(.24+rand*.42),
      xx=x+ux*lean*.79+Math.cos(t)*dist,zz=z+uz*lean*.79+Math.sin(t)*dist;
     const yy=base+h*(.67+rand*.21);
     if(k<(mobile?2:3))branch(wood,[x+ux*lean*.40,base+h*.36,z+uz*lean*.40],[xx,yy,zz],.031+h*.024,tint,dawn*.87);
     const v=r*(.73+hash(k,seed)*.30);
     const fat=kind==='conifer'? .54+k*.12 :1;
     set(canopy,xx,yy,zz,v*fat,v*(kind==='conifer'?1.55:.66+rand*.22),v*(.78+rand*.24),theme.leaf,(.75+hash(k,seed+6)*.38)*dawn,t,kind==='conifer'?.20:.13);
    }
    const cy=base+h*.94;
    set(canopy,x+ux*lean,cy,z+uz*lean,r*.67,r*(kind==='conifer'?1.47:.81),r*.61,theme.leaf,dawn*1.16,theta,.16);
   }
  }
  treeCount+=plantings.length;
  for(const n of understory){
   const {x,z,seed,r}=n;
   set(tuft,x,.080,z,r*3.9,r*2.1,r*3.1,theme.under,.86+hash(seed,7)*.27,hash(seed,9)*TAU);
   if(seed%3===0){
    const flower=seed%8!==0, u=r*(flower?.13:.44);
    set(accents,x+.08,.11+r*.40,z-.05,u,u*.69,u,flower?theme.bloom:theme.under,1.07,seed,.24);
    if(flower)flowerCount++;
   }
   if(seed%5===1)set(tuft,x-.06,.083,z+.08,r*5.2,r*1.9,r*3.9,theme.under,.81,seed+1.5);
  }
  shrubCount+=understory.length;
  for(const edge of edges){
   const {x,z,seed,size:r}=edge,a=hash(seed,index)*TAU;
   if(seed%3!==2)set(tuft,x,.080,z,r*4.6,.31+r*1.2,r*4.2,theme.under,.88+hash(seed,61)*.26,a);
   if(seed%4<=1){
    const stoneTint=theme.kind==='coastal'||theme.kind==='sea-garden'?0xa8a48e:0x999786;
    for(let i=0;i<2+(seed%2);i++)
     set(rock,x+i*.073,.088,z+i*.055,r*(1.04-i*.20),r*(.36-i*.05),r*(.83-i*.079),stoneTint,.77+hash(i,seed)*.38,seed+i,hash(i,seed)*.5);
   }
  }
  if(Number.isFinite(pond.x)){
   const {x,z,rx,rz}=pond;
   const shore=make(pondMesh(pond,false,mobile),mats.bank,'不規則濕岸');
   const lake=make(pondMesh(pond,true,mobile),mats.pool,'林間淺池');
   shore.position.set(x,0,z);lake.position.set(x,0,z);shore.updateMatrix();lake.updateMatrix();
   if(clearMesh(shore.geometry,shore.matrix)&&clearMesh(lake.geometry,lake.matrix)){
    root.add(shore,lake);visiblePonds.push(pond);ponds++;batches+=2;
   }
   const deepSide=index*.81;
   for(let n=0;n<(mobile?12:20);n++){
    const a=n*GOLDEN+deepSide;
    if(hash(n,index)>.6+Math.cos(a-deepSide)*.20)continue;
    const f=.93+hash(n,2)*.11,u=x+Math.cos(a)*rx*f,v=z+Math.sin(a)*rz*f;
    if(isProtectedRoad(u,v,.16))continue;
    const s=.44+hash(n,3)*.55;
    set(tuft,u,.096,v,s,s,s,theme.under,.77+hash(index,n)*.22,a);
    if(n%3===1)set(rock,u-.021,.095,v+.06,.07,.042,.051,0x9e9a86,.92+hash(n,8)*.16,a,.13);
   }
   for(let n=0;n<6;n++){
    const u=x+(hash(n,62)-.5)*rx*1.3,v=z+(hash(n,94)-.5)*rz*1.3;
    set(accents,u,.098,v,.035,.006,.025,0x779069,.90+hash(n,4)*.24,n);
   }
  }
  for(const batch of [wood,canopy,shadow,tuft,rock,accents]){
   const {mesh,count}=batch;
   if(!count){root.remove(mesh);mesh.dispose();continue;}
   mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
   mesh.computeBoundingSphere();
   if(batch===shadow)mesh.renderOrder=1;
   batches++;
  }
 }
 return {ponds,visiblePonds,flowerCount,treeCount,shrubCount,groveCount,batches};
}
