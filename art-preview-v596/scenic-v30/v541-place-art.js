import * as T from 'three';
import {LandmarkLODManager} from './LandmarkLODManager.js?v=v571';
import {PLACES,placeMiniature,riverBoundarySegments} from './v541-place-model.js?v=v561';
import {fixedSitePolicy,footprintRects} from './fixed-ground-v561.js?v=v561';
import {foundationSkirt} from './ground-contact-v560.js?v=v560';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v560';
const gold='#d7ad55',red='#a84432',stone='#b9b3a2',wood='#825d3d',cream='#eee6d3',teal='#538c91';
function buildModel(kind,g,straddle=false){
 const mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}));return mats.get(c)};
 const mesh=(geo,x,y,z,c)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.receiveShadow=true;g.add(m);return m};
 const box=(w,h,d,x,y,z,c)=>mesh(new T.BoxGeometry(w,h,d),x,y,z,c);
 const cyl=(r,h,x,y,z,c,n=12)=>mesh(new T.CylinderGeometry(r,r,h,n),x,y,z,c);
 const roof=(w,d,y,z,c,rise=.32)=>{
  const N=12,pos=[],idx=[];
  for(let side=0;side<2;side++)for(let i=0;i<=N;i++)for(let j=0;j<=4;j++){
   const u=i/N,v=j/4;pos.push((u-.5)*w*(.83+.17*v),y+rise*(1-v**1.6)+.13*(Math.abs(u-.5)*2)**5,z+(side?1:-1)*v*d*.5);
  }
  for(let side=0;side<2;side++)for(let i=0;i<N;i++)for(let j=0;j<4;j++){const k=side*(N+1)*5+i*5+j;if(side)idx.push(k,k+1,k+5,k+1,k+6,k+5);else idx.push(k,k+5,k+1,k+1,k+5,k+6)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,0,0,0,c).material.side=T.DoubleSide;
  box(w*.80,.065,.07,0,y+rise,z,gold);
 };
 const board=(title,sub,w,h,y,z,back=false)=>{
  const cv=document.createElement('canvas');cv.width=768;cv.height=256;const ctx=cv.getContext('2d');
  ctx.fillStyle='#254f50';ctx.fillRect(0,0,768,256);ctx.strokeStyle='#e9c779';ctx.lineWidth=10;ctx.strokeRect(8,8,752,240);
  ctx.fillStyle='#fff5d8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 74px system-ui';ctx.fillText(title,384,91,730);
  ctx.font='bold 33px system-ui';ctx.fillStyle='#e9c779';ctx.fillText(sub,384,182,730);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(0,y,z);if(back)m.rotation.y=Math.PI;g.add(m);
 };
 const anim=[];
 if(kind==='welcome'){
  /* V5.96 U53: a gate standing over a road keeps the road surface clear — plinths only under the posts. */
  if(straddle){for(const x of [-.78,.78])box(.42,.09,.62,x,.045,0,stone)}else box(1.88,.09,.62,0,.045,0,stone);
  for(const x of [-.78,.78]){box(.27,.25,.31,x,.175,0,stone);box(.15,1.16,.19,x,.87,0,cream);box(.06,.96,.22,x+Math.sign(x)*.10,.85,0,teal)}
  box(1.93,.53,.16,0,1.43,0,'#254f50');box(2.01,.07,.24,0,1.73,0,gold);
  board('歡迎蒞臨屏東縣','WELCOME TO PINGTUNG · 遊戲設計',1.88,.48,1.43,.086);board('屏東感謝您','一路順風 · 遊戲設計',1.88,.48,1.43,-.086,true);
 }else if(kind==='deck'){
  box(2.10,.17,1.68,0,.20,0,wood);
  for(let i=0;i<12;i++)box(.025,.015,1.62,-1+i*.18,.294,0,'#b79769');
  for(const x of [-.94,.94])for(const z of [-.72,.72])box(.09,.77,.09,x,.66,z,wood);
  box(1.94,.08,.08,0,.99,.75,wood);for(const x of [-.94,.94])box(.08,.08,1.5,x,.99,0,wood);
  for(const x of [-.82,-.16])for(const z of [-.57,.12])box(.08,.90,.08,x,.74,z,wood);
  box(.98,.10,.94,-.49,1.23,-.22,cream);cyl(.06,.55,.47,.57,.52,'#465858');box(.28,.15,.24,.47,.87,.52,teal);board('大尖山','遊戲觀景台',.85,.31,.72,.77);
 }else if(kind==='park'){
  box(3.0,.10,2.35,0,.05,0,'#d6cbb3');box(1.35,.025,.98,.60,.112,.55,teal);
  for(const x of [-1.15,-.62,-.08])for(const z of [-.8,-.18,.4])box(.095,1.25,.095,x,.72,z,'#9e6448');
  for(const x of [-1.15,-.62,-.08])box(.08,.10,1.36,x,1.35,-.2,'#9e6448');
  for(const z of [-.8,-.18,.4])box(1.22,.10,.08,-.60,1.35,z,'#9e6448');
  cyl(.13,1.83,-1.09,.99,.82,'#965942');box(1.31,.10,.83,.69,.91,-.61,cream);
  for(const x of [.15,1.22])cyl(.055,.85,x,.50,-.61,cream);
 }else if(kind==='museum'){
  box(3.2,.10,2.14,0,.05,0,cream);box(1.86,.055,.82,0,.13,.53,'#8caeae');box(1.72,.02,.70,0,.165,.53,'#67b7bb');
  for(const x of [-.87,.87]){
   box(1.55,.81,.92,x,.51,-.53,'#80a8ae');for(let j=0;j<6;j++)box(.045,.8,.034,x-.63+j*.25,.51,-.053,cream);
   const geo=new T.PlaneGeometry(1.65,1.03,20,6);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.13*Math.sin(p.getX(i)*5)+.07*Math.cos(p.getZ(i)*4));
   geo.computeVertexNormals();mesh(geo,x,.99,-.53,teal).material.side=T.DoubleSide;
  }
  for(const [x,z,s] of [[-.32,.53,1],[.37,.62,.61]]){
   const body=mesh(new T.SphereGeometry(.24,16,10),x,.28,z,'#536a70');body.scale.set(.71*s,1.1*s,1.8*s);body.rotation.x=.45;
   const tail=mesh(new T.SphereGeometry(.17,10,6),x,.24,z-.35*s,'#536a70');tail.scale.set(1.65*s,.19,.68*s);
   for(const k of [-1,1]){const fin=mesh(new T.SphereGeometry(.12,8,6),x+k*.20*s,.24,z,'#536a70');fin.scale.set(1.7*s,.25,.58*s)}
  }
  for(const x of [-.67,.08,.66]){const jet=mesh(new T.CylinderGeometry(.018,.045,.34,8),x,.30,.77,'#d8f1ef');jet.userData.staticRenderSkip=true;anim.push(t=>{const h=.15+.17*Math.abs(Math.sin(t*2.8+x*4));jet.scale.y=h/.34;jet.position.y=.17+h/2;});}
 }else if(kind==='oldgate'){
  const w=1.85,h=.96,rad=.39,s=.39;const shape=new T.Shape();
  shape.moveTo(-w/2,0);shape.lineTo(-rad,0);shape.lineTo(-rad,s);shape.absarc(0,s,rad,Math.PI,0,true);shape.lineTo(rad,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h);shape.lineTo(-w/2,h);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.72,bevelEnabled:false,curveSegments:20});geo.translate(0,0,-.36);mesh(geo,0,0,0,'#a5755b');
  box(1.88,.12,.78,0,1.02,0,stone);for(const x of [-.8,-.48,-.16,.16,.48,.8])for(const z of [-.37,.37])box(.17,.14,.09,x,1.14,z,stone);
  box(1.02,.47,.57,0,1.29,0,cream);for(const x of [-.51,.51])for(const z of [-.29,.29])cyl(.035,.5,x,1.28,z,red);
  roof(1.30,.84,1.55,0,'#495958',.27);board('南門','明都門',.46,.20,.86,.375);
 }else if(kind==='temple'){
  box(2.9,.10,2.36,0,.05,0,stone);
  for(const [i,z] of [[0,.42],[1,-.23],[2,-.88]]){
   const h=.62+i*.39,w=2.05+i*.14;box(w,h,.66,0,.10+h/2,z,cream);for(let j=0;j<6;j++)cyl(.055,h,-w*.43+j*w*.172,.1+h/2,z+.34,red);
   roof(w+.32,.95,h+.12,z,gold,.25);if(i)roof(w*.87,.75,h+.53,z,gold,.22);
  }
  board('福安宮','車城 · 遊戲縮景',.68,.28,.65,.77);
  for(let i=0;i<3;i++){const r=.25-i*.04;cyl(r,.23,1.1,.23+i*.31,.72,red,8);mesh(new T.ConeGeometry(r*1.45,.19,8),1.1,.4+i*.31,.72,gold)}
 }
 return anim;
}
// V5.96 U53: concept welcome gates were placed by clearance search, which always drops them into open fields
// beside the road. A gate only reads as a gate when the road runs between its posts, so find the closest
// drawn, level road stretch near the concept anchor and stand the gate across it (art only; anchors unchanged).
export function gatewayOnRoad(anchor,paths,{heightAt,landAt,nearWater,reserved,maxDist=6,halfSpan=.44}){
 let best=null;
 const segs=[];for(const pts of paths)for(let i=0;i+1<pts.length;i++)segs.push([pts[i],pts[i+1],pts]);
 const distSeg=(q,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/L));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dz)};
 for(const pts of paths){
  let run=0;const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const total=len[len.length-1];if(total<1.4)continue;
  for(let i=0;i+1<pts.length;i++){
   const a=pts[i],b=pts[i+1],L=len[i+1]-len[i];if(L<1e-6)continue;
   for(let k=0;k<=Math.ceil(L/.2);k++){
    const t=Math.min(1,k*.2/L),at=len[i]+t*L;if(at<.6||total-at<.6)continue;
    const p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],d=Math.hypot(p[0]-anchor[0],p[1]-anchor[1]);
    if(d>maxDist||(best&&d>=best.d))continue;
    const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]],y=heightAt(...p);if(!Number.isFinite(y)||landAt(...p)!=='main'||nearWater(...p))continue;
    const posts=[[p[0]+n[0]*halfSpan,p[1]+n[1]*halfSpan],[p[0]-n[0]*halfSpan,p[1]-n[1]*halfSpan]];
    const probes=[...posts,[p[0]+u[0]*.6,p[1]+u[1]*.6],[p[0]-u[0]*.6,p[1]-u[1]*.6]];
    if(probes.some(q=>!Number.isFinite(heightAt(...q))||Math.abs(heightAt(...q)-y)>.05))continue;
    // straight stretch only, and no other road running into the posts
    const j=i+(t>.5?1:0),c=pts[Math.max(0,j-1)],e=pts[Math.min(pts.length-1,j+1)];
    const turn=Math.abs(Math.atan2((e[1]-p[1]),(e[0]-p[0]))-Math.atan2((p[1]-c[1]),(p[0]-c[0])));if(Math.min(turn,2*Math.PI-turn)>.35)continue;
    if(posts.some(q=>segs.some(sg=>sg[0]!==a&&distSeg(q,sg)<.16)))continue;
    // keep clear of junctions: no other road within .8 of the gate centre
    if(segs.some(sg=>{if(sg[2]===pts||distSeg(p,sg)>=.8)return false;const sx=sg[1][0]-sg[0][0],sz=sg[1][1]-sg[0][1],sl=Math.hypot(sx,sz)||1;return Math.abs((sx*u[0]+sz*u[1])/sl)<.9}))continue;
    if(reserved.some(f=>Math.hypot(p[0]-f.point[0],p[1]-f.point[1])<f.radius+.5))continue;
    best={p,u,d,y};
   }
  }
 }
 return best;
}
// V5.96 U62: a welcome gate whose anchor sits on an elevated expressway (no
// ground road to straddle) is squared to the deck and widened so both
// carriageways pass between its posts, instead of standing skewed with the
// viaduct cutting through a post and plinth.
export function gatewayOverDeck(anchor,paths,{heightAt,landAt,nearWater,reserved,maxDist=1.2}){
 const segs=[];for(const w of paths){const l=w.points||[];const hw=w.drawHalfWidth??w.halfWidth??.1;for(let i=0;i+1<l.length;i++)segs.push({a:l[i],b:l[i+1],hw});}
 const closest=(q,s)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((q[0]-s.a[0])*dx+(q[1]-s.a[1])*dz)/L));return [s.a[0]+t*dx,s.a[1]+t*dz];};
 let near=null;for(const s of segs){const c=closest(anchor,s),d=Math.hypot(c[0]-anchor[0],c[1]-anchor[1]);if(d<=maxDist&&(!near||d<near.d))near={d,c,s};}
 if(!near)return null;
 const L0=Math.hypot(near.s.b[0]-near.s.a[0],near.s.b[1]-near.s.a[1])||1,u=[(near.s.b[0]-near.s.a[0])/L0,(near.s.b[1]-near.s.a[1])/L0],n=[-u[1],u[0]];
 for(let k=0;k<=30;k++){
  const s=(k%2?1:-1)*Math.ceil(k/2)*.1,q=[near.c[0]+u[0]*s,near.c[1]+u[1]*s];
  const local=segs.filter(g=>{const c=closest(q,g);return Math.hypot(c[0]-q[0],c[1]-q[1])<.7;});
  if(!local.length)continue;
  if(local.some(g=>{const gx=g.b[0]-g.a[0],gz=g.b[1]-g.a[1],gl=Math.hypot(gx,gz)||1;return Math.abs((gx*u[0]+gz*u[1])/gl)<.94;}))continue;
  let lo=Infinity,hi=-Infinity;for(const g of local){const c=closest(q,g),o=(c[0]-q[0])*n[0]+(c[1]-q[1])*n[1];lo=Math.min(lo,o-g.hw);hi=Math.max(hi,o+g.hw);}
  // never smaller than the usual gate (.45), so the sign clears the deck top
  const m=(lo+hi)/2,scale=Math.max(.45,((hi-lo)/2+.12)/.78),halfSpan=scale*.78,p=[q[0]+n[0]*m,q[1]+n[1]*m];
  if(scale>.75)continue;
  const y=heightAt(...p);if(!Number.isFinite(y)||landAt(...p)!=='main'||nearWater(...p))continue;
  const posts=[1,-1].map(sg=>[p[0]+n[0]*halfSpan*sg,p[1]+n[1]*halfSpan*sg]);
  if(posts.some(t=>!Number.isFinite(heightAt(...t))||Math.abs(heightAt(...t)-y)>.08||landAt(...t)!=='main'))continue;
  if(reserved.some(f=>Math.hypot(p[0]-f.point[0],p[1]-f.point[1])<f.radius+.5))continue;
  return {p,u,y,scale,halfSpan,d:Math.hypot(p[0]-anchor[0],p[1]-anchor[1])};
 }
 return null;
}
export function mountV541Places(scene,{geo,townAt,landAt,heightAt,clear,clearFixed=clear,reserved,existing,shore,nearWater,reduceMotion,gatewayRoads=[],gatewayDecks=[]}){
 const group=new T.Group();group.name='V541地標與原創迎賓設施';scene.add(group);
 const entries=[],animations=[],footprints=[],staticTargets=[],foundationBuffer={positions:[],indices:[]},fixedAudit=[];
 for(const spec of PLACES){
  const fixedSpec=fixedSitePolicy(spec);
  const gate=spec.kind==='welcome'&&!fixedSpec?gatewayOnRoad(geo(...spec.at),gatewayRoads,{heightAt,landAt,nearWater,reserved}):null;
  const deck=!gate&&spec.kind==='welcome'&&!fixedSpec&&gatewayDecks.length?gatewayOverDeck(geo(...spec.at),gatewayDecks,{heightAt,landAt,nearWater,reserved}):null;
  const deckLegacy=deck?placeMiniature(spec,{geo,townAt,landAt,heightAt,clear:(x,z,r)=>clear(x,z,r)&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.15)}):null;
  const p=gate?{point:gate.p,anchor:geo(...spec.at),y:gate.y,scale:1.25,radius:.6,offset:gate.d,onRoad:true,yaw:Math.atan2(gate.u[0],gate.u[1])}:deck?{point:deck.p,anchor:geo(...spec.at),y:deck.y,scale:deck.scale/.45,radius:deck.halfSpan+.1,offset:deck.d,onRoad:true,overDeck:true,yaw:Math.atan2(deck.u[0],deck.u[1])}:placeMiniature(spec,{geo,townAt,landAt,heightAt,clear:(x,z,r)=>(fixedSitePolicy(spec)?clearFixed:clear)(x,z,r)&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.15)});
  const fixed=fixedSitePolicy(spec),anchor=geo(...spec.at);
  const pending=reason=>{entries.push({...spec,point:anchor,anchor,placed:false,referenceLabel:fixed,placementMode:fixed?'source-reference-only':'concept-unplaced',reason});if(fixed)fixedAudit.push({id:spec.id,anchor,placed:false,reason});};
  if(!p){pending('source-footprint-clearance-or-terrain');continue}
  const target=new T.Group();target.name=spec.id;target.position.set(p.point[0],p.y,p.point[1]);target.rotation.y=p.onRoad?p.yaw:spec.yaw;target.scale.setScalar(p.scale*.45);/* V5.96 proportion pass */group.add(target);
  const modelAnimations=buildModel(spec.kind,target,Boolean(p.onRoad));
  if(fixed){
   target.updateWorldMatrix(true,true);
   const rings=footprintRects(spec.kind).map(([cx,cz,w,d])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>{const q=target.localToWorld(new T.Vector3(cx+x*w/2,0,cz+z*d/2));return [q.x,q.z];}));
   const initial=rings.map(r=>foundationSkirt(r,p.y,heightAt,.06));
   if(!initial.length||initial.some(q=>!q||q.maxIntrusion>.18)){target.removeFromParent();pending('source-foundation-unresolved');continue;}
   const lift=Math.max(0,...initial.map(q=>q.maxIntrusion));target.position.y=p.y+lift;
   const plans=rings.map(r=>foundationSkirt(r,target.position.y,heightAt,.06));
   if(plans.some(q=>!q||q.maxGap>.36||q.maxIntrusion>1e-6)){target.removeFromParent();pending('source-foundation-slope');continue;}
   for(const plan of plans)appendSkirt(foundationBuffer,plan);
   fixedAudit.push({id:spec.id,anchor,point:p.point,offset:0,placed:true,scale:p.scale,lift,foundationParts:plans.length,foundationSamples:plans.reduce((n,q)=>n+q.samples,0),maxOriginalGap:Math.max(...initial.map(q=>q.maxGap))});
  }
  animations.push(...modelAnimations);staticTargets.push(target);const entry={...spec,...p,y:target.position.y,placed:true,target};entries.push(entry);
  // U62: a gate squared over a deck keeps the clearance footprint it held before
  // (which still contains it), so houses, trees and piers around it stay put.
  const keep=p.overDeck&&deckLegacy&&Math.hypot(deckLegacy.point[0]-p.point[0],deckLegacy.point[1]-p.point[1])+p.radius<=deckLegacy.radius+.05?deckLegacy:p;
  reserved.push({point:keep.point,radius:keep.radius});footprints.push({x:keep.point[0],z:keep.point[1],radius:keep.radius});
 }
 mountSkirts(group,foundationBuffer,new T.MeshStandardMaterial({color:'#c4b79c',roughness:.96,side:T.DoubleSide}),'真實景點原位地基補面');
 for(const e of existing){if(e.point)entries.push({...e,placed:Boolean(e.target)});}
 const border=new T.Group();border.name='高屏溪附近既有行政外框（模型參考）';border.visible=false;group.add(border);
 const segments=riverBoundarySegments(shore,{nearWater,minZ:geo(120.45,22.84)[1],maxZ:geo(120.43,22.49)[1]});
 const coords=segments.flatMap(pair=>pair.map(p=>new T.Vector3(p[0],Math.max(0,heightAt(...p))+.10,p[1])));
 if(coords.length)border.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(coords),new T.LineBasicMaterial({color:0xf0cc76,depthWrite:false})));
 const lod=new LandmarkLODManager(scene,entries,{heightAt});
 return {entries:lod.entries,staticTargets,footprints,fixedAudit,border,segments:segments.length,lod,pick:ray=>lod.pick(ray),update(clock,camera,canvas,activeId){if(!reduceMotion())for(const a of animations)a(clock);lod.update(camera,canvas,activeId);}};
}
