import * as T from 'three';
import {stationPad} from './station-support-v565.js?v=v565';
import {pierPlan} from './rail-contact-v565.js?v=v565';
import {railFootprintIndex} from './footprint-support-v566.js?v=v566';
import {triangleSupportIndex} from './ground-contact-v560.js?v=v562';
import {buildContinuousRail} from './continuous-rail-ribbons.js?v=v596-u72';
const std=(color,roughness=.86)=>new T.MeshStandardMaterial({color,roughness});
const place=new T.Object3D(),forward=new T.Vector3(0,0,1);
function batched(scene,items,material){
 if(!items.length)return null;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
 for(const [i,p] of items.entries()){
  place.position.set(...p.at);place.scale.set(...p.scale);
  if(p.dir)place.quaternion.setFromUnitVectors(forward,new T.Vector3(...p.dir).normalize());else place.rotation.set(0,p.yaw??0,0);
  place.updateMatrix();mesh.setMatrixAt(i,place.matrix);
 }
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);return mesh;
}
export function plantRailSection(scene,route,profile,mayPlacePier){
 const ties=[],pierCandidates=[],nodes=[];
 const surfaceEnd=Math.min(route.length,profile.surfaceEnd??route.length);
 const cut=Array.from(new Set([0,surfaceEnd,...route.prefix,profile.rampStart,profile.rampTop,profile.rampDown,profile.rampEnd,profile.riverStart,profile.riverEnd,...(profile.otherAnchors??[])]));
 const stops=cut.filter(d=>Number.isFinite(d)&&d>=0&&d<=surfaceEnd).sort((a,b)=>a-b);
 function node(d){const q=profile.section(d);return q?{...q,d,fit:profile.scaledTrack?.(d)??1,detail:profile.miniatureAt?.(d)??1}:null;}
 if(stops.length)nodes.push(node(stops[0]));
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i],count=Math.max(1,Math.ceil((b-a)/.16));
  for(let j=1;j<=count;j++)nodes.push(node(j===count?b:a+(b-a)*j/count));
 }
 const continuous=buildContinuousRail(nodes,(d,y)=>profile.groundedAt?.(d)?false:y>.28?true:y>.035?'ramp':false);
 for(let d=.42;d<surfaceEnd;){
  const q=profile.section(d),detail=profile.miniatureAt?.(d)??1,fit=profile.scaledTrack?.(d)??1;
  if(q)ties.push({at:[q.x,q.rise+.226*detail,q.z],scale:[.80*fit,.053*detail,.153*detail],yaw:q.heading});
  d+=Math.max(.075,.96*detail);
 }
 const supportAt=[];
 const pierIntervals=[[profile.rampStart,profile.rampEnd],...(profile.otherPierIntervals??[])];
 for(const [from,to] of pierIntervals)for(let d=from+.47;d<to;d+=1.58){
  const riverMid=(profile.riverStart+profile.riverEnd)/2;
  for(const delta of [0,-.24,.24,-.51,.51,-.72,.72]){
   const at=d+delta,a=profile.section(at);
   if(!a||a.rise<.32||Math.abs(at-riverMid)<.59||supportAt.some(v=>Math.abs(v-at)<.82)||!mayPlacePier(a.x,a.z,.34))continue;
   supportAt.push(at);
   const fit=profile.scaledTrack?.(at)??1;
   pierCandidates.push({at,x:a.x,z:a.z,rise:a.rise,heading:a.heading,fit,linbian:at>=profile.rampStart&&at<=profile.rampEnd});
   break;
  }
 }
 const colors={ballast:'#77746b',leftRail:'#a4aaa8',rightRail:'#a4aaa8',deck:'#bbb4a2',leftGuard:'#c9c2ab',rightGuard:'#c9c2ab'};
 for(const [key,m] of Object.entries(continuous.meshes)){
  if(!m.indices.length)continue;
  const shared=new T.BufferGeometry();shared.setAttribute('position',new T.Float32BufferAttribute(m.vertices,3));shared.setIndex(m.indices);/* V5.96 hourly :31 (U81): each box face gets its own normal; shared corners averaged top, side and underside, so ramp walls and deck sides read as sawtooth folds */const geo=shared.toNonIndexed();shared.dispose();boxFaceNormals(geo);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:colors[key],roughness:key.endsWith('Rail')?.62:.86,side:T.DoubleSide}));
  mesh.name='連續固定鐵道-'+key;mesh.receiveShadow=true;scene.add(mesh);
 }
 batched(scene,ties,std('#655e53'));
 const railTriangles=[];for(const name of ['leftRail','rightRail']){const m=continuous.meshes[name];for(let i=0;i<m.indices.length;i+=3)railTriangles.push(m.indices.slice(i,i+3).map(j=>m.vertices.slice(j*3,j*3+3)));}
 const railTop=triangleSupportIndex(railTriangles,1);
 return {width:continuous.width,ties:ties.length,pierCandidates,railTop,railTriangleCount:railTriangles.length,railEnvelope:railFootprintIndex(nodes),deck:continuous.deck};
}
// Art only: the miniature viaduct is far taller than the cartographic track is
// wide, so a straight shaft reads as a needle. Each shaft keeps its checked
// position, top and heading, and flares toward the ground like a pylon; the
// foot is buried slightly so the wider base never floats on a slope.
function taperedShafts(shafts,material){
 if(!shafts.length)return null;
 const pos=[];
 for(const {at:[x,y,z],scale:[w,h,d],yaw} of shafts){
  const c=Math.cos(yaw),s=Math.sin(yaw),y1=y+h/2,y0=y-h/2-.04,H=y1-y0;
  const tu=w*.72,tv=d*.5,bu=tu+H*.058,bv=tv+H*.02;
  const P=(u,v,yy)=>[x+u*c+v*s,yy,z-u*s+v*c];
  const ring=(u,v,yy)=>[P(-u,-v,yy),P(u,-v,yy),P(u,v,yy),P(-u,v,yy)];
  const b=ring(bu,bv,y0),t=ring(tu,tv,y1);
  for(let i=0;i<4;i++){const j=(i+1)%4;pos.push(...b[i],...t[j],...b[j],...b[i],...t[i],...t[j]);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);material.side=T.DoubleSide;mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
export function mountRailPierSupports(scene,candidates,supportAt){
 const pieces=[],shafts=[],entries=[];for(const p of candidates){const r=pierPlan(p,supportAt);const {shaft,cap,...evidence}=r;entries.push({at:p.at,point:[p.x,p.z],linbian:p.linbian,...evidence});if(shaft&&cap){pieces.push(cap);shafts.push(shaft);}}
 const mesh=batched(scene,pieces,std('#aaa692'));if(mesh)mesh.name='鐵路既有橋墩位置貼地支撐（高程示意）';
 const pylons=taperedShafts(shafts,std('#aaa692'));if(pylons){pylons.name='鐵路橋墩錐形墩身（造型示意，位置同上）';scene.add(pylons);}
 const installed=entries.filter(e=>e.status!=='unresolved');return {mode:'existing-pier-anchor-natural-ground-or-visible-waterline',checked:entries.length,installed:installed.length,ground:installed.filter(e=>e.status==='ground-fitted').length,waterline:installed.filter(e=>e.status==='waterline-illustration').length,unresolved:entries.length-installed.length,linbianPiers:installed.filter(e=>e.linbian).length,otherPiers:installed.filter(e=>!e.linbian).length,entries,coveragePending:['actual pier locations and engineering foundations','river bed/bathymetry','bridge structural verification and other road bridges']};
}
// V5.96 hourly :31 (U81): continuous-rail strips are 4 faces (top, two sides,
// underside) of 6 corners each. Every face gets one outward normal (sides tilted
// a little skyward so the wall keeps a mid tone in the default light), signed to
// its winding because the material is double sided.
function boxFaceNormals(geo){
 const P=geo.attributes.position.array,N=new Float32Array(P.length);
 const cen=(o)=>{const c=[0,0,0];for(let i=0;i<6;i++)for(let j=0;j<3;j++)c[j]+=P[(o+i)*3+j]/6;return c;};
 for(let s=0;s+24<=P.length/3;s+=24){
  const L=cen(s+6),R=cen(s+12);let hx=L[0]-R[0],hz=L[2]-R[2];const hl=Math.hypot(hx,hz)||1;hx/=hl;hz/=hl;
  const up=.4,k=1/Math.hypot(1,up);
  const want=[[0,1,0],[hx*k,up*k,hz*k],[-hx*k,up*k,-hz*k],[0,-1,0]];
  for(let f=0;f<4;f++){const o=want[f];for(let t=0;t<2;t++){const v=s+f*6+t*3,a=v*3,b=a+3,c=a+6;
   const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2];
   const dot=(uy*wz-uz*wy)*o[0]+(uz*wx-ux*wz)*o[1]+(ux*wy-uy*wx)*o[2],sg=dot<0?-1:1;
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)N[(v+i)*3+j]=o[j]*sg;}}
 }
 geo.setAttribute('normal',new T.BufferAttribute(N,3));
}
export function addLinbianStation(scene,profile){
 const g=new T.Group(),a=profile.section(profile.station);
 g.position.set(a.x,0,a.z);g.rotation.y=a.heading;scene.add(g);
 const block=(x,y,z,w,h,l,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),std(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const rise=a.rise,supportPads=[],k=Math.min(1,rise/1.38);/* ground-level hall follows the lower deck */
 // V5.96: footprint drawn at SX x SZ (was about 3.2 long, 1.8 wide); pads follow.
 // V5.96 hourly: the hall/stair side (local x<0) is drawn narrower (SXH) about its
 // inner edge, so the track-side platform keeps its place; length SZ .42 -> .32.
 const SX=.5,SXH=.3,SZ=.27,EDGE=.365,fx=x=>x<0?x*SXH+EDGE*(SXH-SX):x*SX,sx=x=>x<0?SXH:SX;
 const support=(kind,x,y,z,w,h,l,c)=>{const m=block(x,y,z,w,h,l,c);supportPads.push(stationPad({name:'林邊',kind,origin:[a.x,a.z],heading:a.heading,x:fx(x),z:z*SZ,width:w*sx(x),length:l*SZ,bottom:y-h/2,top:y+h/2}));return m;};
 // V5.96 hourly (U49): the ground hall was a low wide foyer box with a smaller
 // box on top, stopping well short of the raised deck (read as stacked boxes
 // floating apart). Now a thin plinth and one hall block that runs up to the
 // deck underside, with a teal fascia band, so the station reads as one building.
 support('ground-foyer',-1.02,.04,.01,1.42,.08,2.74,'#c0b39b');
 block(-1.03,(.08+rise+.10)/2,.02,1.33,rise+.02,2.60,'#ddd4bd');
 block(-1.03,.08+(rise+.02)*.42,.02,1.35,.05,2.62,'#659493');
 block(-1.03,rise+.21,.02,1.09,.22,3.21,'#dfccac');
 // Stylized high-level island platform, stair approach and scale-like scalloped canopy.
 const roofColors=['#659792','#78a7a0','#87b3a9'];
 const roofPaint=roofColors.map(c=>new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.68}));
 for(let j=0;j<13;j++){
  const along=-1.65+j*.255,crown=.15*Math.sin(Math.PI*j/12),xyz=[],idx=[];
  for(let k=0;k<=10;k++){
   const x=-1.84+k*.142,arch=.36*Math.sin(Math.PI*k/10),bow=.093*Math.sin(Math.PI*k/10);
   xyz.push(x,rise+.27+crown*.12+arch*.13,along+bow,x,rise+.27+crown*.12+arch*.13,along+bow+.271);/* V5.96 manual: lower, flatter vault */
   if(k){const a=k*2;idx.push(a-2,a,a-1,a-1,a,a+1);}
  }
  const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g0.setIndex(idx);g0.computeVertexNormals();
  const tile=new T.Mesh(g0,roofPaint[j%3]);tile.castShadow=true;tile.receiveShadow=true;g.add(tile);
 }
 // V5.96 manual: one enclosed stair tower instead of ten stacked steps (read
 // as a pile of boxes beside the line).
 support('ground-stair',-2.02,(rise+.08)/2,.34,.34,rise+.08,.62,'#c9bfa7');
 block(-2.02,rise+.1,.34,.4,.04,.7,'#659493');
 for(const z of [-1.62,1.63]){
  block(-1.83,rise+.3,z,.035,.2,.20,'#527f79');
  block(-.53,rise+.3,z,.035,.2,.20,'#527f79');
 }
 block(.92,rise+.20,0,.78,.18,2.96,'#d1c2a2');
 for(const z of [-1.03,0,1.03]){block(.91,rise+.31,z,.06,.3,.06,'#828b7a');}
 block(.89,rise+.47,0,.89,.04,2.68,'#659493');
 for(const z of [-1.09,-.35,.35,1.09])block(-1.06,rise+.3,z,.08,.24,.06,'#878d7f');
 // Alternating shallow metal tiles echo, rather than reproduce, the documented fish-scale cladding.
 // V5.96 manual: the fish-scale tile rows are left out at this scale (busy, read as clutter).
 block(-1.76,.34*k,1.20,.075,.51*k,.50,'#668d88');
 const ink=document.createElement('canvas');ink.width=384;ink.height=144;const c=ink.getContext('2d');
 c.fillStyle='#265957';c.fillRect(0,0,384,144);c.fillStyle='#fff4d5';c.font='700 62px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('林邊站',192,72);
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(ink),depthWrite:false}));tag.position.set(fx(-1.03),rise+.62,.0);tag.scale.set(.78,.24,1);g.remove(...g.children.filter(c=>c===tag));
 const mid=new T.Vector3();
 for(const c of g.children){c.geometry.computeBoundingBox();c.geometry.boundingBox.getCenter(mid);const hall=c.position.x+mid.x*c.scale.x<0,k=hall?SXH:SX;c.position.x=hall?c.position.x*SXH+EDGE*(SXH-SX):c.position.x*SX;c.position.z*=SZ;c.scale.x*=k;c.scale.z*=SZ;}
 g.add(tag);
 return {x:a.x,z:a.z,rise,supportPads};
}
export function addBridgeWaterStudy(scene,profile,onLand,clearBank=()=>true,roadSpan){
 const a=profile.section(profile.riverStart),b=profile.section(profile.riverEnd);
 const x=(a.x+b.x)/2,z=(a.z+b.z)/2,w=Math.hypot(a.x-b.x,a.z-b.z)*.70;
 // Center anchored by the surveyed railway crossing; channel and vegetation are a miniature.
 const roadMiddle=roadSpan?roadSpan[Math.floor(roadSpan.length/2)]:[-10.842,-8.541];
 const pts=[[-10.53,-12.597],roadMiddle,[x,z],[-12.051,-6.825],
  [-13.455,-5.538],[-14.82,-4.407],[-15.834,-1.833],[-16.58,-.30],[-17.33,.8]];
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)));
 const coast=Array.from({length:62},(_,i)=>i/61).slice(25).find(f=>{const q=curve.getPoint(f);return !onLand(q.x,q.z);})??.97;
 const sand=new T.Color('#c7c598'),rim=new T.Color('#869460'),shallows=new T.Color('#699d89'),deep=new T.Color('#2d7e78');
 function section(f,k){
  const p=curve.getPoint(f),t=curve.getTangent(f);
  const reach=.5*w*Math.min(1,.075+f*6)*(.91+.33*f*f)*(1+.055*Math.sin(f*21));
  return {x:p.x-t.z*k*reach,z:p.z+t.x*k*reach};
 }
 function ribbon(rows,order,water){
  const xyz=[],faces=[],rgb=[],stride=rows.length;
  for(let i=0;i<=60;i++){
   const f=i/60;
   for(const [k,y,color,weight] of rows){
    const p=section(f,k);
    xyz.push(p.x,y,p.z);
    const m=color.clone().multiplyScalar(.995+.055*Math.sin(f*31+k*5)).lerp(shallows,water?T.MathUtils.smoothstep(f,coast-.13,coast+.03)*.43:0);
    const fade=1-T.MathUtils.smoothstep(f,coast-(water?.012:.055),coast+(water?.14:.015));
    rgb.push(m.r,m.g,m.b,weight*fade*T.MathUtils.smoothstep(f,0,.16)*(water||onLand(p.x,p.z)?1:0));
   }
   const k=i*stride;if(i)for(let j=0;j<stride-1;j++){const n=k+j;faces.push(n-stride,n,n-stride+1,n-stride+1,n,n+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces);g.computeVertexNormals();
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));
  const surface=new T.Mesh(g,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,transparent:true,depthWrite:false,roughness:water?.64:.95,side:T.DoubleSide}));
  surface.renderOrder=order;surface.receiveShadow=true;scene.add(surface);
 }
 ribbon([[-1.65,.020,rim,0],[-1.48,.070,rim,.70],[-1.29,.092,sand,.94],[-.91,.026,sand,.90]],3,false);
 ribbon([[.91,.026,sand,.90],[1.29,.092,sand,.94],[1.48,.070,rim,.70],[1.65,.020,rim,0]],3,false);
 ribbon([[-1.03,.033,shallows,.89],[-.70,.035,shallows,.96],[-.34,.037,deep,1],[.40,.037,deep,1],[.71,.035,shallows,.96],[1.03,.033,shallows,.89]],4,true);
 // Small deterministic clusters stay above the waterline and clear of travel corridors.
 const reedGeo=new T.CylinderGeometry(.025,.046,1,5),stoneGeo=new T.DodecahedronGeometry(1,0);
 const stems=[],stones=[],roots=[];
 for(let i=0;i<44;i++)for(const side of [-1,1]){
  const f=.11+i*.017,phase=Math.sin(i*29.8+side*4.1),k=side*(1.33+.16*phase);
  if(f>coast-.06)continue;
  const p=section(f,k);
  if(!onLand(p.x,p.z)||!clearBank(p.x,p.z,.22))continue;
  roots.push([p.x,p.z]);
  if(i%3===0){
   stones.push({x:p.x,z:p.z,y:.110+.012*phase,scale:[.17+.05*phase,.088,.125],turn:i*1.23});
  }else for(let j=0;j<4;j++){
   const h=.13+.065*(1+Math.cos(i*3.2+j*8.6));
   stems.push({x:p.x+(j-1.5)*.06,z:p.z+Math.sin(j*4)*.075,y:.070+h/2,scale:[.79,h,.86],turn:i*3+j});
  }
 }
 const scatter=(rows,g,color,reed)=>{
  if(!rows.length)return;
  const m=new T.InstancedMesh(g,std(color),rows.length);
  for(const [i,e] of rows.entries()){
   place.position.set(e.x,e.y,e.z);place.rotation.set(reed?.22*Math.sin(e.turn):0,e.turn,reed?.18*Math.cos(e.turn):0);
   place.scale.set(...e.scale);place.updateMatrix();m.setMatrixAt(i,place.matrix);
   m.setColorAt(i,new T.Color('#ffffff').multiplyScalar(.77+.20*(.5+.5*Math.cos(i*3.8))));
  }
  m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;scene.add(m);
 };
 scatter(stems,reedGeo,'#69834e',true);scatter(stones,stoneGeo,'#a9a087',false);
 return {x,z,coast,roots,stems:stems.length,stones:stones.length};
}

// The verified short provincial-road bridge is a distinct structure from the railway.
export function addLinbianRoadBridge(scene,span,fit=1,top=.575){
 const kerbs=[],spans=[],posts=[];
 for(let i=1;i<span.length;i++){
  const a=span[i-1],b=span[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  if(l<.013)continue;
  const u=-dz/l,v=dx/l,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  // V5.96 proportion pass: slim deck and low railings (were a .23 slab with
  // .13 walls, which read as a box rather than a bridge). Deck top unchanged.
  // V5.96 hourly: the deck sits just under the road surface (top .49 on the
  // river spans) so the asphalt runs over it; the box used to cover the road.
  spans.push({at:[x,top-.04,z],scale:[.56*fit,.08,l+.018],dir:[dx,0,dz]});
  for(const side of [-1,1])kerbs.push({at:[x+side*u*.27*fit,top+.025,z+side*v*.27*fit],scale:[.03*fit,.05,l+.025],dir:[dx,0,dz]});
 }
 const a=span[0],b=span.at(-1),angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
 for(const k of [.11,.89]){
  const x=(1-k)*a[0]+k*b[0],z=(1-k)*a[1]+k*b[1];
  posts.push({at:[x,.25,z],scale:[.4*fit,.5,.07*fit],yaw:angle});
 }
 batched(scene,spans,std('#b8ad91'));batched(scene,kerbs,std('#eee0c2'));batched(scene,posts,std('#9e9984'));
 return spans.length;
}
