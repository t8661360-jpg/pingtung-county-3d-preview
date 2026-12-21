import * as T from 'three';
import {marketRoof} from './market-roof-v556.js?v=v556';
import {marketFacadePlan,MARKET_FACADE_COLORS} from './market-facade-v586.js?v=v586';
import {batchWaterfrontPrimitives} from './waterfront-static-batch-v587.js?v=v587';
import {planWaterBanks} from './shore-transition-model.js?v=v596-room';
import {inShape,exteriorWallSegments} from './waterfront-v524-model.js?v=v596-round';
import {HARBOR_FOOTPRINTS} from './harbor-source-v564.js?v=v564';
import {splitQuayWaterline} from './quay-waterline-v583.js';
import {planJindeArch} from './geography-art-v567.js?v=v567';
import {inRing} from './footprint-support-v566.js?v=v566';
const mat=color=>new T.MeshStandardMaterial({color,roughness:.88});
export function waterfrontMask(rings,namespace='wf',resolution=2048){
 if(!/^[a-z][a-z0-9]*$/.test(namespace))throw Error('invalid mask namespace');
 const all=rings.flat(),x=Math.min(...all.map(p=>p[0]))-.12,z=Math.min(...all.map(p=>p[1]))-.12,w=Math.max(...all.map(p=>p[0]))-x+.12,h=Math.max(...all.map(p=>p[1]))-z+.12;
 const cv=document.createElement('canvas');cv.width=cv.height=resolution;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,resolution,resolution);c.fillStyle='#fff';
 for(const ring of rings){c.beginPath();ring.forEach(([a,b],i)=>c[i?'lineTo':'moveTo']((a-x)/w*resolution,(b-z)/h*resolution));c.closePath();c.fill();}
 // Linear sampling of the anti-aliased canvas fill puts the .5 threshold on the
 // source edge; NearestFilter left 0.01-unit stair steps along every harbour shore.
 const tex=new T.CanvasTexture(cv);tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;
 return m=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(s,r){old.call(this,s,r);s.uniforms[namespace+'Tex']={value:tex};s.uniforms[namespace+'Box']={value:new T.Vector4(x,z,w,h)};
 const xy=namespace+'XZ',uv=namespace+'UV',tx=namespace+'Tex',box=namespace+'Box';
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec2 ${xy};`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>\n${xy}=(modelMatrix*vec4(transformed,1.)).xz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 ${xy};uniform sampler2D ${tx};uniform vec4 ${box};`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nvec2 ${uv}=(${xy}-${box}.xy)/${box}.zw;if(all(greaterThanEqual(${uv},vec2(0.)))&&all(lessThanEqual(${uv},vec2(1.)))&&texture2D(${tx},vec2(${uv}.x,1.-${uv}.y)).r>.5)discard;`);};m.customProgramCacheKey=()=>key()+'-mask-'+namespace+'-'+resolution;m.needsUpdate=true;return m;};
}
const shape=r=>new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
function flat(g,r,y,material,name){const geo=new T.ShapeGeometry(shape(r));geo.rotateX(-Math.PI/2);const m=new T.Mesh(geo,material);m.position.y=y;m.name=name;m.receiveShadow=true;g.add(m);}
function beam(g,a,b,y,w,h,material){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.001)return;const m=new T.Mesh(new T.BoxGeometry(w,h,l+.003),material);m.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);m.rotation.y=Math.atan2(dx,dz);g.add(m);return m;}
function wall(g,ring,y,closed,material,skip=()=>false){const pos=[],ix=[];for(const [x,z] of ring)pos.push(x,.003,z,x,y,z);for(let i=0;i<ring.length-(closed?0:1);i++){const j=(i+1)%ring.length,a=ring[i],b=ring[j];if(skip((a[0]+b[0])/2,(a[1]+b[1])/2))continue;ix.push(i*2,j*2,i*2+1,i*2+1,j*2,j*2+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();g.add(new T.Mesh(geo,material));}
function segmentedWall(g,segments,y,material,name,top=.003){
 // U35 (:41): the harbour edge drops .73 from the land to the county sea plane;
 // as one flat-lit pale stone face every source corner read as a stacked block
 // (華僑市場 close-ups). Keep a thin pale coping at land level, darken the face
 // to wet stone and fade it into the water tint toward the waterline, and tilt
 // the shading normals up so differently facing segments no longer alternate
 // light/dark. Geometry (plan and heights) is unchanged.
 const pos=[],col=[],ix=[],tint=['#ddd6c0','#b3ad94','#7f9a8e','#5aa3a9','#4fa3ad'].map(c=>new T.Color(c));
 for(const [a,b,t=top,bot=y] of segments){const k=pos.length/3,bands=[t,t-.043,t-.133,t+(bot-t)*.55,bot];bands.forEach((h,i)=>{for(const q of [a,b]){pos.push(q[0],h,q[1]);col.push(tint[i].r,tint[i].g,tint[i].b);}});
  for(let i=0;i<4;i++){const o=k+i*2;ix.push(o,o+1,o+2,o+2,o+1,o+3,o,o+2,o+1,o+2,o+3,o+1);}}/* both windings, front side only: DoubleSide flipped the up-tilted normal on back faces and drew them near black */
 if(!ix.length)return;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals();
 {const n=geo.getAttribute('normal');for(let i=0;i<n.count;i++){const x=n.getX(i)*.3,ny=.7,z=n.getZ(i)*.3,l=Math.hypot(x,ny,z);n.setXYZ(i,x/l,ny/l,z/l);}}
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.FrontSide,roughness:.94});
 const mesh=new T.Mesh(geo,m);mesh.name=name;g.add(mesh);
}
function sign(g,p,name){const cv=document.createElement('canvas');cv.width=512;cv.height=112;const c=cv.getContext('2d');c.fillStyle='#f9efd5';c.fillRect(0,0,512,112);c.strokeStyle='#496e65';c.lineWidth=6;c.strokeRect(3,3,506,106);c.fillStyle='#344b42';c.font='bold 43px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(name,256,56,490);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false}));s.position.set(p[0],.55,p[1]);s.scale.set(1.05,.23,1);g.add(s);return s;}
export function mountWaterfront(scene,m,bay,geo){
 const g=new T.Group(),labels=[];g.name='東港溪及雙港來源水岸';scene.add(g);
 // Same tint/finish as the county sea plane (#429eac, -.73): the old darker
 // #4e9497 ended in a straight edge at 進德大橋 and read as a pale slab (U20).
 flat(g,m.river.ring,-.30,new T.MeshStandardMaterial({color:'#429eac',roughness:.62,metalness:.02}),'東港溪下游');
 const stone=new T.MeshStandardMaterial({color:'#b4ae95',side:T.DoubleSide,roughness:.96});
 segmentedWall(g,m.coastWalls,-.73,stone,'雙港海岸外緣');
 segmentedWall(g,m.riverWalls,-.30,stone,'東港溪外緣');
 const banks=planWaterBanks(m.lagoonWalls,(x,z)=>inShape(m.lagoon,x,z)&&!inShape(m.sea,x,z),p=>!bay.withinDeck(...p),.46,2.4);
 const bp=[],bc=[],bi=[],c0=new T.Color('#97b96c'),c1=new T.Color('#8ea468'),c2=new T.Color('#6e9886');// V5.96 manual: grassy lip and slope, darker wet foot (the pale sand slope read as large pale wedges at the inlets)
 for(const {a,b,u,v} of banks.banks){
  const o=bp.length/3;
  for(const [p,y,c] of [[a,.005,c0],[b,.005,c0],[a.map((x,i)=>(x+u[i])*.5),-.28,c1],[b.map((x,i)=>(x+v[i])*.5),-.28,c1],[u,-.721,c2],[v,-.721,c2]]){bp.push(p[0],y,p[1]);bc.push(c.r,c.g,c.b);}
  bi.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5);
 }
 // U26: a bank whose neighbour is a vertical fallback (or no wall) left an open
 // V notch between its sloped side and the wall; close it with a side wing.
 {const k=p=>p[0].toFixed(6)+','+p[1].toFixed(6),use=new Map();
  for(const {a,b,u,v} of banks.banks)for(const [p,f] of [[a,u],[b,v]]){const id=k(p),e=use.get(id)??{p,feet:[]};e.feet.push(f);use.set(id,e);}
  for(const {p,feet} of use.values()){if(feet.length>1&&feet.every(f=>Math.hypot(f[0]-feet[0][0],f[1]-feet[0][1])<1e-6))continue;
   for(const f of feet){const o=bp.length/3,m=[(p[0]+f[0])*.5,(p[1]+f[1])*.5];
    for(const [q,y,c] of [[p,.005,c0],[m,-.28,c1],[f,-.721,c1],[p,-.721,c1]]){bp.push(q[0],y,q[1]);bc.push(c.r,c.g,c.b);}
    bi.push(o,o+1,o+3,o+1,o+2,o+3);}}}
 if(bi.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(bp,3));geo.setAttribute('color',new T.Float32BufferAttribute(bc,3));geo.setIndex(bi);geo.computeVertexNormals();{const n=geo.getAttribute('normal');for(let i=0;i<n.count;i++){const x=n.getX(i)*.35,y=Math.abs(n.getY(i))*.35+.65,z=n.getZ(i)*.35,l=Math.hypot(x,y,z);n.setXYZ(i,x/l,y/l,z/l);}}/* U26: lit like a sloping beach, not a shaded wall */const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.FrontSide,roughness:.95}));/* V5.96 manual: folded bank pieces seen from behind drew as dark slivers in the inlet close-ups; back faces now show the water instead */mesh.name='大鵬灣來源岸線淺坡（高程示意）';mesh.receiveShadow=true;g.add(mesh);}
 // V5.96 manual: the vertical fallback edges (no room for a slope) read as a
 // long dark wall across the water from the bay bridge; shade them with the
 // bank's grass-to-water gradient and the same upward-lit normals.
 {const fp=[],fc=[],fi=[];
  for(const [a,b] of banks.fallback){const o=fp.length/3;for(const [y,c] of [[.003,c0],[-.28,c1],[-.73,c1]])for(const q of [a,b]){fp.push(q[0],y,q[1]);fc.push(c.r,c.g,c.b);}fi.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5);}
  // U67: a few source walls dip into the land as tiny round notches (radius ~.1);
  // with no room for a slope they became vertical shafts that read as pale pits
  // in the grass. Cap such a short, strongly curved fallback chain with grass at
  // land level and close its mouth with the same graded edge.
  {const k=p=>p[0].toFixed(6)+','+p[1].toFixed(6),next=new Map(),prev=new Set(),seen=new Set(),footAt=new Map();
   for(const {a,b,u,v} of banks.banks)for(const [p,f] of [[a,u],[b,v]]){const e=footAt.get(k(p))??[];e.push(f);footAt.set(k(p),e);}
   for(const s of banks.fallback){next.set(k(s[0]),s);prev.add(k(s[1]));}
   for(const s0 of banks.fallback){if(prev.has(k(s0[0]))||seen.has(s0))continue;const chain=[s0[0]];let s=s0,len=0;
    while(s&&!seen.has(s)){seen.add(s);chain.push(s[1]);len+=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]);s=next.get(k(s[1]));}
    const a=chain[0],b=chain[chain.length-1],chord=Math.hypot(b[0]-a[0],b[1]-a[1]);
    // U67 (:41): the banks either side of a short fallback run often slope away in
    // crossing directions, so the vertical edge left an open triangle (pale lagoon
    // floor) between the run and where the two slopes cross. Find that crossing.
    const fa=footAt.get(k(a)),fb=footAt.get(k(b));let X=null;
    if(chord<.35&&fa?.length===1&&fb?.length===1){const A=fa[0],B=fb[0],rx=A[0]-a[0],rz=A[1]-a[1],sx=B[0]-b[0],sz=B[1]-b[1],den=rx*sz-rz*sx;
     if(Math.abs(den)>1e-9){const t=((b[0]-a[0])*sz-(b[1]-a[1])*sx)/den,s=((b[0]-a[0])*rz-(b[1]-a[1])*rx)/den;
      if(t>.02&&t<1&&s>.02&&s<1){const y=t<=.5?.005-.285*t/.5:-.28-.441*(t-.5)/.5;X=[a[0]+rx*t,y,a[1]+rz*t];}}}
    const slopeTo=pts=>{const w=fp.length/3,cx=c0.clone().lerp(c1,Math.min(1,(.005-X[1])/.285));fp.push(X[0],X[1],X[2]);fc.push(cx.r,cx.g,cx.b);for(const q of pts){fp.push(q[0],.003,q[1]);fc.push(c0.r,c0.g,c0.b);}
     for(let i=1;i<pts.length;i++){const B=pts[i-1],C=pts[i],up=(B[1]-X[2])*(C[0]-X[0])-(B[0]-X[0])*(C[1]-X[2]);fi.push(...(up>=0?[w,w+i,w+i+1]:[w,w+i+1,w+i]));}
     g.userData.fallbackGapSlopes=(g.userData.fallbackGapSlopes||0)+1;};
    if(chain.length<5||chord>.3||len<1.15*chord||len>.8){if(X)slopeTo(chain);continue;}
    const o=fp.length/3;for(const q of chain){fp.push(q[0],.003,q[1]);fc.push(c0.r,c0.g,c0.b);}
    for(let i=1;i<chain.length-1;i++){const A=chain[0],B=chain[i],C=chain[i+1],up=(B[1]-A[1])*(C[0]-A[0])-(B[0]-A[0])*(C[1]-A[1]);fi.push(...(up>=0?[o,o+i,o+i+1]:[o,o+i+1,o+i]));}/* face up: DoubleSide lights a back face from below (dark) */
    // Notch cap: slope its mouth down to the crossing; vertical mouth only when the banks don't cross.
    if(X)slopeTo([a,b]);
    else{const w=fp.length/3;for(const [y,c] of [[.003,c0],[-.28,c1],[-.73,c1]])for(const q of [a,b]){fp.push(q[0],y,q[1]);fc.push(c.r,c.g,c.b);}fi.push(w,w+2,w+1,w+1,w+2,w+3,w+2,w+4,w+3,w+3,w+4,w+5);}
    g.userData.notchCaps=(g.userData.notchCaps||0)+1;}}
  if(fi.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(fp,3));geo.setAttribute('color',new T.Float32BufferAttribute(fc,3));geo.setIndex(fi);geo.computeVertexNormals();const n=geo.getAttribute('normal');for(let i=0;i<n.count;i++){const x=n.getX(i)*.35,y=Math.abs(n.getY(i))*.35+.65,z=n.getZ(i)*.35,l=Math.hypot(x,y,z);n.setXYZ(i,x/l,y/l,z/l);}const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95}));mesh.name='潟湖未核岸段保留外緣';g.add(mesh);}}
 const concrete=mat('#c5c0ad'),quay=mat('#d5c9aa'),deck=mat('#797f79'),breakwaterMeshes=[],approachMeshes=[],archMeshes=[],hangerMeshes=[];
 const enroll=(list,m)=>{if(m)list.push(m);};
 for(const line of m.breakwaters)for(let i=1;i<line.length;i++)enroll(breakwaterMeshes,beam(g,line[i-1],line[i],-.27,.055,.46,concrete));
 const quayAudit=[],waters=[{id:'river',ring:m.river.ring,level:-.30},{id:'sea',ring:m.sea.ring,level:-.73},{id:'lagoon',ring:m.lagoon.ring,level:-.73}];
 for(const [i,r] of m.piers.entries()){
  flat(g,r,.012,quay,'碼頭來源輪廓');
  const p=splitQuayWaterline(r,waters);
  if(!p){quayAudit.push({index:i,mode:'unresolved-invalid-ring'});continue;}
  // U35 (:41): same coping-to-water fade as the harbour edge; the flat stone
  // pier sides read as dark olive boxes in phone close-ups. Plan/heights unchanged.
  if(p.faces.length){const segs=[];for(let f=0;f+1<p.faces.length;f+=2){const [u,d,v]=p.faces[f];segs.push([[u[0],u[2]],[v[0],v[2]],u[1],d[1]]);}segmentedWall(g,segs,-.73,stone,'碼頭原位可見水線側壁（非基樁）');}
  quayAudit.push({index:i,mode:p.mode,clipMode:p.clipMode,sideFaces:p.faces.length,wetSegments:p.spans.length,wetLength:p.wetLength,totalLength:p.totalLength,pendingLength:p.pendingLength,pendingSegments:p.pending.length,cutCount:p.cutCount,lengths:p.lengths,accountingError:p.accountingError,pendingReasons:p.pending.reduce((o,s)=>(o[s.reason]=(o[s.reason]??0)+1,o),{}),sourceRingUnchanged:true,engineeringSurvey:false});
 }
 // Archived OSM deck planform is retained; its bridge-type tag conflicts with
 // the Highway Bureau photograph and the documented red forked steel arch.
 const jindeFootprint=[[120.4466414,22.4691317],[120.4468979,22.4692653],[120.4465808,22.4700454],[120.4465202,22.4700324],[120.4454475,22.4725535],[120.445247,22.4725233],[120.4466041,22.4692998]].map(p=>geo(...p));
 const cableMat=mat('#ddd7c8'),archMat=new T.MeshStandardMaterial({color:'#b73b35',roughness:.68,metalness:.18});
 let jindeArch=null;
 const donggangSource=HARBOR_FOOTPRINTS.find(s=>s.id==='1080860702'),donggangRing=donggangSource.ring.map(p=>geo(...p));
 const donggangShape={ring:donggangRing,bounds:[Math.min(...donggangRing.map(p=>p[0])),Math.min(...donggangRing.map(p=>p[1])),Math.max(...donggangRing.map(p=>p[0])),Math.max(...donggangRing.map(p=>p[1]))]};
 const donggangDeck=new T.ExtrudeGeometry(shape(donggangRing),{depth:.08,bevelEnabled:false});donggangDeck.rotateX(-Math.PI/2);const donggangMesh=new T.Mesh(donggangDeck,deck);donggangMesh.position.y=-.055;donggangMesh.name='東港大橋來源橋面輪廓（高程示意）';g.add(donggangMesh);
 // V5.96 :21 (U59): the .06-.14 source slab sat above the .03 county road
 // surface, so phones saw a dark box laid on the river with stepped ends.
 // The outline now sits just under the asphalt and the river span gets a
 // road-width fascia with two slim parapets, like the other river bridges.
 {const pts=[...donggangRing];let a=pts[0],b=pts[0],far=-1;for(const p of pts)for(const q of pts){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d>far){far=d;a=p;b=q;}}
  const ux=(b[0]-a[0])/far,uz=(b[1]-a[1])/far,proj=p=>(p[0]-a[0])*ux+(p[1]-a[1])*uz;pts.sort((p,q)=>proj(p)-proj(q));
  const centre=[];if(pts.length%2===0)for(let i=0;i<pts.length;i+=2)centre.push([(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2]);else centre.push(a,b);
  const fascia=mat('#8d918a'),rail=mat('#d9d6cc');
  for(let i=1;i<centre.length;i++){const p=centre[i-1],q=centre[i],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<.001)continue;const nx=-dz/l*.1,nz=dx/l*.1;
   const ext=(i===1?.02:0),ext2=(i===centre.length-1?.02:0),p2=[p[0]-dx/l*ext,p[1]-dz/l*ext],q2=[q[0]+dx/l*ext2,q[1]+dz/l*ext2];
   const f=beam(g,p2,q2,-.03,.22,.1,fascia);if(f)f.name='東港大橋跨河橋身（美術示意）';
   for(const s of [1,-1]){const r=beam(g,[p2[0]+nx*s,p2[1]+nz*s],[q2[0]+nx*s,q2[1]+nz*s],.044,.012,.03,rail);if(r)r.name='東港大橋細欄杆（美術示意）';}}}
 let donggangApproaches=0;
 const connect=(a,b,r,material)=>{const d=b.clone().sub(a),l=d.length();if(l<.0001)return;const mesh=new T.Mesh(new T.CylinderGeometry(r,r,l,6),material);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(mesh);return mesh;};
 for(const b of m.bridges){
  if(['39762299','59843737'].includes(b.id)){for(const [a,c] of exteriorWallSegments(b.line,donggangShape)){enroll(approachMeshes,beam(g,a,c,-.015,.15,.08,deck));donggangApproaches++;}continue;}
  if(b.id!=='222746703'){for(let i=1;i<b.line.length;i++)enroll(approachMeshes,beam(g,b.line[i-1],b.line[i],.10,.15,.08,deck));continue;}
  // A zero-thickness deck read as a grey stripe painted on the water at low
  // angles; a .05 slab keeps the .14 top and shows a fascia above the river.
  {const jg=new T.ExtrudeGeometry(shape(jindeFootprint),{depth:.05,bevelEnabled:false});jg.rotateX(-Math.PI/2);const jm=new T.Mesh(jg,deck);jm.position.y=.09;jm.name='進德大橋來源橋面輪廓（高程示意）';jm.receiveShadow=true;g.add(jm);}
  const a=b.line[0],end=b.line.at(-1);
  const plan=planJindeArch(b.line,jindeFootprint,inRing);
  if(plan){
   const steel=(a,b)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),l=d.length();if(l<1e-7)return;const m=new T.Mesh(new T.BoxGeometry(.011,l+.001,.011),archMat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;m.name='進德大橋紅色單拱與分叉鋼構';g.add(m);return m;};
   for(const [p,q] of plan.ribs)enroll(archMeshes,steel(p,q));
   for(const [p,q] of plan.hangers)enroll(hangerMeshes,connect(new T.Vector3(...p),new T.Vector3(...q),.00135,cableMat));
   jindeArch={style:plan.mode,source:plan.source,archSegments:plan.ribs.length,hangers:plan.hangers.length,forkFeet:plan.feet.length,nominalSpan:plan.span,nominalRise:plan.rise,sourceFootprint:true,grade:'illustrative-not-surveyed'};
  }else jindeArch={style:'source-outline-only',reason:'arch-anchor-geometry-unresolved'};
  labels.push(sign(g,[(a[0]+end[0])/2,(a[1]+end[1])/2],b.name));
 }
 // Batch only these known static primitives, before coastal shader/depth patching.
 const batches=[[breakwaterMeshes,'雙港防波堤合併網格'],[approachMeshes,'來源橋面接續合併網格'],[archMeshes,'進德大橋紅色鋼構合併網格'],[hangerMeshes,'進德大橋吊桿合併網格']].map(([list,name])=>batchWaterfrontPrimitives(g,list,name));
 const staticBatching={mode:'same-material-static-vertices-v587',entries:batches,original:batches.reduce((n,e)=>n+e.original,0),batches:batches.reduce((n,e)=>n+e.batches,0),removed:batches.reduce((n,e)=>n+e.removed,0),geometryPositionsUnchanged:batches.every(e=>e.status==='batched'||e.status==='retained')};
 // The actual mapped footprint replaces the invented rectangular market.
 const facade=marketFacadePlan(m.market);
 if(!facade)throw Error('invalid archived market facade');
 const wallPos=[],wallColors=[],wallIndex=[],facadePalette=Object.fromEntries(Object.entries(MARKET_FACADE_COLORS).map(([k,c])=>[k,new T.Color(c)]));
 for(const q of facade.quads){
  const o=wallPos.length/3,c=facadePalette[q.kind];
  for(const p of q.vertices){wallPos.push(...p);wallColors.push(c.r,c.g,c.b);}
  wallIndex.push(o,o+1,o+2,o,o+2,o+3);
 }
 // Cap the original volume without moving any wall or roof coordinates.
 const capTriangles=T.ShapeUtils.triangulateShape(m.market.map(p=>new T.Vector2(...p)),[]);
 for(const y of [facade.bottom,facade.top])for(const tri of capTriangles){
  const o=wallPos.length/3,c=facadePalette.trim;
  for(const i of tri){const [x,z]=m.market[i];wallPos.push(x,y,z);wallColors.push(c.r,c.g,c.b);}wallIndex.push(o,o+1,o+2);
 }
 const walls=new T.BufferGeometry();walls.setAttribute('position',new T.Float32BufferAttribute(wallPos,3));walls.setAttribute('color',new T.Float32BufferAttribute(wallColors,3));walls.setIndex(wallIndex);walls.computeVertexNormals();
 const building=new T.Mesh(walls,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}));building.name='華僑市場來源建築輪廓（兩層立面色帶縮景）';g.add(building);
 const {quads:facadeQuads,...facadeReceipt}=facade;
 const triangles=T.ShapeUtils.triangulateShape(m.market.map(p=>new T.Vector2(...p)),[]);
 const roof=marketRoof(m.market,triangles);
 const surface=(faces,color,name)=>{if(!faces.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(faces.flat(2),3));q.computeVertexNormals();const mesh=new T.Mesh(q,new T.MeshStandardMaterial({color,roughness:.86,side:T.DoubleSide}));mesh.name=name;g.add(mesh);};
 surface(roof.faces,'#557c7e','華僑市場雙坡屋頂（美術示意，來源輪廓內）');surface(roof.edgeFaces,'#d9c9a9','華僑市場山牆（美術示意）');
 labels.push(sign(g,geo(120.43733,22.47047),'鹽埔漁港'),sign(g,geo(120.4442,22.4669),'東港漁港'));
 return {setLabelsVisible(visible){for(const label of labels)label.visible=Boolean(visible);return labels.filter(label=>label.visible).length;},labelCount:labels.length,staticBatching,coast:m.coast.length,bridges:m.bridges.length,piers:m.piers.length,quayAudit,breakwaters:m.breakwaters.length,market:m.market.length,jindeBridgeStyle:jindeArch?.style??'source-outline-only',jindeFootprintVertices:jindeFootprint.length,jindeCables:0,jindeArch,donggangBridgeFootprint:{id:donggangSource.id,version:donggangSource.version,vertices:donggangRing.length,approachSpans:donggangApproaches,mode:'source-planform-existing-illustrative-deck-height'},marketFacade:{...facadeReceipt,faces:wallIndex.length/3,wallQuads:facadeQuads.length,capTriangles:capTriangles.length*2,meshes:1,illustrative:true,entranceOrientationVerified:false},marketRoofFaces:roof.faces.length,marketRoofStyle:'footprint-clipped-gable-illustrative',marketCenter:roof.center,lagoonSlopeEdges:banks.banks.length,lagoonFallbackEdges:banks.fallback.length};
}
