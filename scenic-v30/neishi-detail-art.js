import * as T from 'three';
import {measureRoute,sampleRoute,hasClearFootprint} from './county-world-model.js';
const std=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.84,...options});
export function makeNeishiDetail(m){
 const sc=new T.Scene();sc.background=new T.Color('#c8e3de');sc.fog=new T.Fog('#c8e3de',32,72);
 const cam=new T.PerspectiveCamera(40,1,.05,125);
 sc.add(new T.HemisphereLight('#fff3d8','#91ac96',2.15));
 const sun=new T.DirectionalLight('#ffeac4',2.4);sun.position.set(-12,22,13);sc.add(sun);
 // Separate shallow water from solid rocky/sandy shore; no photo/map texture.
 const sea=new T.Mesh(new T.PlaneGeometry(110,110),std('#81bfbd',{roughness:.68}));
 sea.rotation.x=-Math.PI/2;sea.position.y=-.205;sc.add(sea);
 const landGeo=new T.PlaneGeometry(m.limit*2,m.limit*2,114,114);
 landGeo.rotateX(-Math.PI/2);
 const p=landGeo.getAttribute('position'),rgb=[];
 const green=new T.Color('#a9bc80'),forest=new T.Color('#618660'),clay=new T.Color('#d8c38e'),color=new T.Color();
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),shore=m.shore(z),u=(p.getX(i)+m.limit)/(2*m.limit);
  // Keep a vertex row exactly on the local shoreline so the shallow edge
  // cannot pick up a sawtooth from the county terrain grid.
  const x=u<=.5?T.MathUtils.lerp(-m.limit,shore,2*u):T.MathUtils.lerp(shore,m.limit,2*u-1);
  const land=x>=shore;
  p.setX(i,x);
  const sandDistance=x-m.shore(z);
  let h=m.elevation(x,z);
  if(land)h-=.27*(1-T.MathUtils.smoothstep(sandDistance,0,.96));
  const distance=m.channel(x,z);
  if(land)h-=.30*(1-T.MathUtils.smoothstep(distance,.13,.79));
  p.setY(i,h);
  const edge=land?(1-T.MathUtils.smoothstep(sandDistance,.10,1.19)):1;
  color.copy(green).lerp(forest,T.MathUtils.smoothstep(h,.14,2.4)*.7)
   .lerp(clay,Math.max(edge*.89,(1-T.MathUtils.smoothstep(distance,.42,1.18))*.73))
   .multiplyScalar(1+.06*Math.sin(x*.76+z*.28)*Math.cos(z*.71));
  rgb.push(color.r,color.g,color.b);
 }
 landGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));landGeo.computeVertexNormals();
 sc.add(new T.Mesh(landGeo,std('#ffffff',{vertexColors:true})));
 function ribbon(line,width,h,material){
  const verts=[],ind=[];
  for(let i=0;i<line.length;i++){
   const [x,z]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
   for(const side of [-1,1]){
    const nx=x-side*width*dz/d,nz=z+side*width*dx/d;
    verts.push(nx,h(nx,nz),nz);
   }
   if(i){const a=i*2;ind.push(a-2,a,a-1,a-1,a,a+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ind);g.computeVertexNormals();
  sc.add(new T.Mesh(g,material));return g;
 }
 const hWater=(x,z)=>m.land(x,z)?Math.max(-.198,m.elevation(x,z)-.145-.26*(1-T.MathUtils.smoothstep(x-m.shore(z),0,.96))):-.198;
 for(const [i,line] of m.creeks.entries()){
  ribbon(line,i?.24:.62,(x,z)=>hWater(x,z)-.007,std('#82b7a4',{side:T.DoubleSide}));
  ribbon(line,i?.135:.31,hWater,std('#418e8b',{side:T.DoubleSide}));
 }
 // Pale shoreline ripple ribbons follow the coast rather than repeating
 // diagonal square terrain pixels. They fade before reaching the creek mouth.
 const cfoam=std('#e4f3dd',{side:T.DoubleSide,transparent:true,opacity:.49,depthWrite:false});
 const cshoal=std('#a8d5c4',{side:T.DoubleSide,transparent:true,opacity:.52,depthWrite:false});
 for(const [lead,amp,wide,paint] of [[.54,.09,.13,cshoal],[.42,.10,.038,cfoam],[.96,.15,.045,cfoam],[1.62,.22,.033,cfoam]]){
  const sections=[];let run=[];
  for(let z=-m.limit+.6;z<m.limit-.6;z+=.15){
   const x=m.shore(z)-lead+amp*Math.sin(z*1.06+lead*3);
   if(m.channel(x,z)<.83||x < -m.limit){if(run.length>6)sections.push(run);run=[];}else run.push([x,z]);
  }
  if(run.length>6)sections.push(run);
  for(const line of sections)ribbon(line,wide/2,()=>-.189,paint);
 }
 const asphalt=std('#5a6260',{side:T.DoubleSide}),shoulder=std('#ccc5a9',{side:T.DoubleSide}),bed=std('#806a59',{side:T.DoubleSide}),steel=std('#e3e2cc',{side:T.DoubleSide}),mark=std('#f0d37b',{side:T.DoubleSide});
 const roadY=(x,z)=>m.elevation(x,z)+.065;
 const railY=(x,z)=>m.elevation(x,z)+.078;
 ribbon(m.road,.25,(x,z)=>roadY(x,z)-.01,shoulder);
 ribbon(m.road,.19,roadY,asphalt);ribbon(m.road,.014,(x,z)=>roadY(x,z)+.008,mark);
 ribbon(m.rail,.103,railY,bed);
 function offset(line,value){return line.map(([x,z],i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],norm=Math.hypot(dx,dz)||1;
  return [x-dz*value/norm,z+dx*value/norm];
 });}
 for(const sign of [-1,1])ribbon(offset(m.rail,sign*.037),.011,(x,z)=>railY(x,z)+.027,steel);
 // Simple game-model abutments only at the two documented crossings. The relief
 // cut shows the creek under both decks, not a fictional long elevated highway.
 const block=(x,y,z,w,h,d,col)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),std(col));mesh.position.set(x,y,z);sc.add(mesh);return mesh;};
 const rr=measureRoute(m.rail);
 const ties=new T.InstancedMesh(new T.BoxGeometry(.18,.028,.045),std('#957656'),Math.floor(rr.length/.14));
 const pose=new T.Object3D();
 for(let i=0;i<ties.count;i++){const q=sampleRoute(rr,i*.14+.035);pose.position.set(q.x,railY(q.x,q.z)+.012,q.z);pose.rotation.y=q.heading;pose.updateMatrix();ties.setMatrixAt(i,pose.matrix);}
 sc.add(ties);
 for(const [line,center,w,y] of [[m.road,m.roadCross,.45,roadY],[m.rail,m.railCross,.23,railY]]){
  const near=line.map((p,i)=>[Math.hypot(p[0]-center[0],p[1]-center[1]),i]).sort((a,b)=>a[0]-b[0])[0]?.[1];
  if(near<1||near>=line.length-1)continue;
  const a=line[near-1],b=line[near+1],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const deckBase=block(center[0],y(...center)-.088,center[1],w,.13,1.17,'#a8ada0');deckBase.rotation.y=yaw;
 }
 // Keep vegetation away from both independent route envelopes and the water.
 const routes=[{points:m.road,halfWidth:.27,buffer:.32},{points:m.rail,halfWidth:.12,buffer:.32}];
 const leafy=new T.IcosahedronGeometry(.42,1),leafA=std('#6e995f'),leafB=std('#9bb175'),trunk=new T.CylinderGeometry(.051,.071,.40,7),bark=std('#8f7853');
 for(let i=0;i<108;i++){
  const x=Math.sin(i*6.131+.8)*17.3,z=Math.sin(i*3.897-.24)*16.8;
  if(!m.land(x,z)||m.channel(x,z)<.93||!hasClearFootprint([x,z],.46,routes))continue;
  const y=m.elevation(x,z),k=.66+.32*Math.abs(Math.sin(i*3));
  const t=new T.Mesh(trunk,bark),c=new T.Mesh(leafy,i%3?leafA:leafB);
  t.position.set(x,y+.2*k,z);c.position.set(x,y+.55*k,z);t.scale.setScalar(k);c.scale.setScalar(k);sc.add(t,c);
 }
 let az=-.95, tilt=.76;
 return {rotate(dx,dy){az-=dx*.007;tilt=T.MathUtils.clamp(tilt+dy*.004,.45,1.22);},render(renderer,aspect,zoom,mobile){
  cam.aspect=aspect;cam.updateProjectionMatrix();
  const f=Math.max(.7,Math.min(1.6,zoom/.78))*(mobile?1.25:1);
  const d=17*f;cam.position.set(-2+Math.sin(az)*Math.cos(tilt)*d,Math.sin(tilt)*d,-.2+Math.cos(az)*Math.cos(tilt)*d);cam.lookAt(-2,0,-.2);
  renderer.render(sc,cam);
 }};
}
