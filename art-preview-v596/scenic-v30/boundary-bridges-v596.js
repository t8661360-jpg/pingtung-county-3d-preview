import * as T from 'three';
// V5.96 boundary bridges (art only, not surveyed decks).
// The county model stops at the middle of 高屏溪, so roads that cross it ended
// in mid-river (台1 deck with two piers), at the water's edge (台22) or in the
// air above the far bank (台88). Each is carried on to the far bank here and
// brought down to the ground on a short ramp with an earth embankment.
// Nothing here changes routing, decks used for walking, or audit data.
const MAT={
 deck:new T.MeshStandardMaterial({color:'#5f6363',roughness:.85}),
 fascia:new T.MeshStandardMaterial({color:'#bdb6a4',roughness:.9}),
 rail:new T.MeshStandardMaterial({color:'#dcd6c6',roughness:.8}),
 pier:new T.MeshStandardMaterial({color:'#a8a292',roughness:.9}),
 earth:new T.MeshStandardMaterial({color:'#a3b190',emissive:'#1c2418',roughness:1}),
 paint:new T.MeshBasicMaterial({color:'#e0c35a'}),
 // V5.96 hourly :01 (U42): county-road look for a deck that continues a drawn
 // 道路連續表面 ribbon (same shoulder / asphalt / edge-line colours and widths).
 shoulder:new T.MeshStandardMaterial({color:'#b4aa96',roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
 asphalt:new T.MeshStandardMaterial({color:'#434d52',roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
 edges:new T.MeshStandardMaterial({color:'#f2f0de',roughness:.95,side:T.DoubleSide}),
 guard:new T.MeshStandardMaterial({color:'#c5c0af',roughness:.9}),
 center:new T.MeshStandardMaterial({color:'#f1ca67',roughness:.95})
};
// One road end carried on along `dir`.
//  start: [x,z] end of the drawn road; y0: its deck height there.
//  wet(x,z): inside the river; ground(x,z): visible ground height.
//  water(x,z): river surface height (pier feet).
//  ramp: length of the descent on the far bank.
const BERM=.12;
function carry(group,{start,dir,y0,width,wet,ground,water,ramp=1.8,maxSpan=9,lowDeck=false,countySurface=false}){
 const l=Math.hypot(dir[0],dir[1])||1,u=[dir[0]/l,dir[1]/l],n=[-u[1],u[0]];
 // Walk to the far bank: three dry samples in a row.
 let s=0,dry=0,inRiver=false;
 for(;s<maxSpan;s+=.1){const x=start[0]+u[0]*s,z=start[1]+u[1]*s;if(wet(x,z)){inRiver=true;dry=0;}else if(++dry>=3&&(inRiver||s>.3))break;}
 const bank=Math.max(.3,s-.2);
 // Deck profile along the line: flat (or low arch) across, then a ramp down.
 const g0=ground(start[0]+u[0]*(bank+ramp),start[1]+u[1]*(bank+ramp));
 const yEnd=g0+.015,total=bank+ramp;
 const yAt=d=>{if(d<=bank)return lowDeck?y0+.05*Math.sin(Math.PI*Math.min(1,d/bank)):y0;const t=(d-bank)/ramp;return y0+(yEnd-y0)*(t*t*(3-2*t));};
 const N=Math.max(4,Math.ceil(total/.12)),pos=[],idx=[],epos=[],eidx=[];
 for(let k=0;k<=N;k++){
  const d=total*k/N,x=start[0]+u[0]*d,z=start[1]+u[1]*d,y=yAt(d);
  pos.push(x+n[0]*width,y,z+n[1]*width,x-n[0]*width,y,z-n[1]*width);
  if(k)idx.push(2*k-2,2*k,2*k-1,2*k-1,2*k,2*k+1);
  // Embankment under the ramp: from the deck edges down to the ground.
  // V5.96 hourly (U21): a low berm only (≤ BERM above ground); where the ramp is
  // higher it stands on piers, so no tall earth wedge hangs off the deck.
  if(d>=bank-.01){const gl=ground(x+n[0]*width*1.6,z+n[1]*width*1.6),gr=ground(x-n[0]*width*1.6,z-n[1]*width*1.6),gc=ground(x,z),top=Math.min(y-.01,Math.max(gc,gl,gr)+BERM);
   const b=epos.length/3;epos.push(x+n[0]*width,top,z+n[1]*width,x+n[0]*width*1.9,Math.min(top,gl)-.01,z+n[1]*width*1.9,x-n[0]*width,top,z-n[1]*width,x-n[0]*width*1.9,Math.min(top,gr)-.01,z-n[1]*width*1.9);
   if(b)eidx.push(b-4,b,b-3,b-3,b,b+1,b-2,b-1,b+2,b-1,b+3,b+2);}
 }
 const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(pos,3));deck.setIndex(idx);deck.computeVertexNormals();
 const dm=new T.Mesh(deck,countySurface?MAT.shoulder:MAT.deck);dm.receiveShadow=true;dm.castShadow=true;group.add(dm);
 if(countySurface){
  // Same cross-section as the county ribbon it continues: shoulder edge, asphalt
  // over 83 % of the width (+.009), white edge lines at 69–73 % (+.008 more).
  const strip=(k0,k1,dy,mat)=>{const sp=[],si=[];for(let k=0;k<=N;k++){const d=total*k/N,x=start[0]+u[0]*d,z=start[1]+u[1]*d,y=yAt(d)+dy;sp.push(x+n[0]*width*k1,y,z+n[1]*width*k1,x+n[0]*width*k0,y,z+n[1]*width*k0);if(k)si.push(2*k-2,2*k,2*k-1,2*k-1,2*k,2*k+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sp,3));g.setIndex(si);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;group.add(m);};
  strip(-.83,.83,.009,MAT.asphalt);strip(-.73,-.69,.0125,MAT.edges);strip(.69,.73,.0125,MAT.edges);
 }
 if(epos.length>12){const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(epos,3));e.setIndex(eidx);e.computeVertexNormals();const em=new T.Mesh(e,MAT.earth);em.material.side=T.DoubleSide;em.receiveShadow=true;group.add(em);}
 // Fascia, railings and centre paint over the river span; piers in the water.
 const boxes={fascia:[],rail:[],paint:[]},piers=[];
 const piece=(d0,d1)=>{const a=[start[0]+u[0]*d0,start[1]+u[1]*d0],b=[start[0]+u[0]*d1,start[1]+u[1]*d1],ya=yAt(d0),yb=yAt(d1);return {a,b,ya,yb};};
 const step=.3;
 for(let d=0;d<total-.01;d+=step){
  const {a,b,ya,yb}=piece(d,Math.min(total,d+step)),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],ym=(ya+yb)/2,len=Math.hypot(b[0]-a[0],b[1]-a[1]),pitch=Math.atan2(yb-ya,len);
  boxes.fascia.push(countySurface?{m,y:ym-.021,len:len+.01,w:width*2+.004,h:.03,pitch}:{m,y:ym-.042,len:len+.01,w:width*2+.012,h:.05,pitch});/* county look: thin deck edge like the county bridge shell */
  for(const side of [-1,1])boxes.rail.push({m:[m[0]+n[0]*side*(countySurface?width*.95:width+.006),m[1]+n[1]*side*(countySurface?width*.95:width+.006)],y:ym+.016,len:len+.01,w:countySurface?.008:.012,h:countySurface?.022:.026,pitch});
  if(Math.round(d/step)%2===0)boxes.paint.push({m,y:ym+(countySurface?.0115:.002),len:len*.55,w:countySurface?width*.054:.008,h:.002,pitch});
 }
 for(let d=bank+.3;d<total-.2;d+=.5){const x=start[0]+u[0]*d,z=start[1]+u[1]*d,top=yAt(d)-(countySurface?.034:.055),foot=Math.max(ground(x,z),-.16)+BERM*.5;if(top-foot>.08)piers.push([x,z,foot,top,.8]);}
 for(let d=.45;d<bank-.1;d+=.62){const x=start[0]+u[0]*d,z=start[1]+u[1]*d,top=yAt(d)-(countySurface?.034:.055),foot=Math.min(water(x,z),top-.05)-.03;if(top-foot>.06)for(const side of [-1,1])piers.push([x+n[0]*side*width*.55,z+n[1]*side*width*.55,foot,top]);}
 const angle=Math.atan2(-u[1],u[0]);
 for(const [kind,list] of Object.entries(boxes)){
  if(!list.length)continue;
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),countySurface&&kind==='rail'?MAT.guard:countySurface&&kind==='paint'?MAT.center:MAT[kind],list.length),o=new T.Object3D();
  list.forEach((b,k)=>{o.position.set(b.m[0],b.y,b.m[1]);o.rotation.set(0,angle,0,'YZX');o.rotateZ(b.pitch);o.scale.set(b.len,b.h,b.w);o.updateMatrix();m.setMatrixAt(k,o.matrix);});
  m.castShadow=kind!=='paint';m.receiveShadow=true;group.add(m);
 }
 if(piers.length){const m=new T.InstancedMesh(new T.CylinderGeometry(.024,.03,1,8),MAT.pier,piers.length),o=new T.Object3D();piers.forEach(([x,z,f,t,r=1],k)=>{o.position.set(x,(f+t)/2,z);o.rotation.set(0,0,0);o.scale.set(r,t-f,r);o.updateMatrix();m.setMatrixAt(k,o.matrix);});m.castShadow=true;group.add(m);}
 return {span:+bank.toFixed(2),ramp,piers:piers.length};
}
export function addBoundaryBridges(scene,ends,{wet,ground,water}){
 const group=new T.Group();group.name='高屏溪縣界外橋段延伸（美術示意，非實測）';scene.add(group);
 const receipt=[];
 for(const e of ends){try{receipt.push({name:e.name,...carry(group,{...e,wet,ground,water})});}catch(err){receipt.push({name:e.name,error:String(err).slice(0,80)});}}
 return receipt;
}
