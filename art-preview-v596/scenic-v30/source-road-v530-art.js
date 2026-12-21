import * as T from 'three';
import {planSourceRoad,sourceRoadJoins} from './source-road-v530.js?v=v594';
import {drapeRoadJoin} from './road-turn-v573.js?v=v573';
import {drapeRoadSpan,clearanceReason} from './surface-detail-v565.js?v=v565b';
// Art continuity (V5.96 visual pass). A road that passes the support checks on
// both sides of a short rejected run used to stop and restart, which reads as
// a broken road or a half-built bridge. Such runs are drawn as a plain low
// slab between the two accepted ends; short rejected tails are completed the
// same way. Checks, ledgers and accepted segments are unchanged, and the
// bridged length is reported separately. Long or isolated runs stay hidden.
const GAP_MAX=30,TAIL_MAX=1.5;
const pointKey=p=>p[0].toFixed(6)+','+p[1].toFixed(6);
function bridgedRuns(result){
 const starts=new Set(result.segments.map(s=>pointKey(s.p))),ends=new Set(result.segments.map(s=>pointKey(s.q)));
 const runs=[];let run=null;
 for(const s of result.unresolved){
  if(!(Math.hypot(s.q[0]-s.p[0],s.q[1]-s.p[1])>1e-9))continue;
  if(run&&pointKey(run.at(-1).q)===pointKey(s.p))run.push(s);else runs.push(run=[s]);
 }
 return runs.map(pieces=>({pieces,length:pieces.reduce((n,s)=>n+Math.hypot(s.q[0]-s.p[0],s.q[1]-s.p[1]),0),from:ends.has(pointKey(pieces[0].p)),to:starts.has(pointKey(pieces.at(-1).q))}))
  .filter(r=>(r.from&&r.to&&r.length<=GAP_MAX)||((r.from||r.to)&&r.length<=TAIL_MAX));
}
// V5.96 hourly (U19): the plain (non-bridge) street sides were vertical
// walls from the .052-high surface straight down, so a .07-wide street read as
// a dark box from low phone angles (潮州路 at the 台1 and 台88 ends). Lean the
// sides out into a low verge and slope the free ends down to the ground.
// Road top, paint, clearance and ledgers are unchanged.
// (U23) The foot always reaches .02 below the road base: where heightAt sat
// above the drawn terrain (鵝鑾鼻) the verge floated as pale flaps. The verge
// is tinted toward grass (vertex colour, same mesh) so the verge fades into the
// ground instead of reading as pale blocks between turn joins.
const VERGE_TOP=[.66,.68,.49],VERGE_FOOT=[.55,.68,.40];
const FLARE=.045;
// V5.96 hourly :11 (U73): on hillside source roads (霧台、三地門) the road top
// sits well above the drawn slope, so a fixed .045 flare made the verge an
// almost vertical pale wall. The flare now widens with the drop (about 34°,
// capped), and the outside-turn wedges get the same verge (vergeJoin), so
// hairpins no longer show a fence of separate panels with gaps between them.
// Wide (tall) verges take the grass foot tint all the way up.
const FLARE_MAX=.16;
// V5.96 hourly :31 (U75): the drop to the foot is never below .072 (road .052
// over flat ground plus the .02 embed), so every plains road got the wide
// .108 verge and read as a pale levee band. Only the height of the road above
// the ground beyond the plains .052 now widens the verge: plains keep .045,
// from ~.09 above the ground up the full U73 slope applies.
function flareFoot(a,dx,dz,ground){
 const l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;let w=FLARE,y=a[1]-.072;
 for(let k=0;k<2;k++){const x=a[0]+ux*w,z=a[2]+uz*w,g=ground(x,z),h=Number.isFinite(g)?a[1]-g:.052;y=Math.min(Number.isFinite(g)?g:a[1]-.052,a[1]-.052)-.02;const t=Math.max(0,Math.min(1,(h-.056)/.034));w=FLARE+t*(Math.min(FLARE_MAX,Math.max(FLARE,(a[1]-y)*1.5))-FLARE);}
 const f=[a[0]+ux*w,y,a[2]+uz*w];f.foot=1;f.wide=w>.07;return f;
}
function vergeJoin(patch,face,ground){
 const V=patch.vertices,p=face[0],out=[],ft=i=>flareFoot(V[i],V[i][0]-p[0],V[i][2]-p[1],ground),f1=ft(1),f4=ft(4),f2=ft(2);
 out.push([V[1],f1,V[4]],[V[4],f1,f4],[V[4],f4,V[2]],[V[2],f4,f2]);
 for(const f of out)f.verge=1;
 return out;
}
function flareSkirts(patch,ground,seg,draw,aprons=[]){
 const V=patch.vertices,out=[],foot=(a,dx,dz)=>flareFoot(a,dx,dz,ground);
 const side=(i,j)=>{const a=V[i*3+j],c=V[i*3+1];return foot(a,a[0]-c[0],a[2]-c[2]);};
 for(const j of [0,2])for(let i=0;i<2;i++){const a=V[i*3+j],b=V[(i+1)*3+j],c=side(i,j),d=side(i+1,j);out.push([a,c,b],[b,c,d]);}
 const near=p=>draw.some(o=>o!==seg&&[o.p,o.q].some(e=>Math.hypot(e[0]-p[0],e[1]-p[1])<.02));
 for(const [row,next,pt] of [[0,1,seg.p],[2,1,seg.q]]){
  if(near(pt)||aprons.some(e=>Math.hypot(e[0]-pt[0],e[1]-pt[1])<.02))continue;
  const c=V[row*3+1],n=V[next*3+1],dx=c[0]-n[0],dz=c[2]-n[2],e=[0,1,2].map(j=>foot(V[row*3+j],dx,dz));
  for(let j=0;j<2;j++){const a=V[row*3+j],b=V[row*3+j+1];out.push([a,e[j],b],[b,e[j],e[j+1]]);}
  for(const j of [0,2])out.push([V[row*3+j],side(row,j),e[j]]);
 }
 for(const f of out)f.verge=1;
 return out;
}
export function mountSourceRoads(scene,paths,defaults){
 const vertices=[],indices=[],paint=[],paintIndices=[],edge=[],edgeIndices=[],edgeTint=[],stats=[];
 // V5.96 hourly :11 (U79): a source street is often split into several OSM
 // ways at one node (187丙 under 國3 at 長治交流道). When both rejected tails
 // meet at that shared node, U60 sank each "free" end to the ground, so the
 // road dropped into a notch and restarted as a square raised stub. Ends shared
 // with another way of the same road name are continuations, not free ends.
 const baseName=n=>String(n??'').split(' OSM')[0],endNames=new Map();
 for(const p of paths){if(!p.points?.length)continue;for(const q of [p.points[0],p.points.at(-1)]){const k=pointKey(q);if(!endNames.has(k))endNames.set(k,[]);endNames.get(k).push(p.name);}}
 const continued=(q,name)=>(endNames.get(pointKey(q))||[]).some(n=>n!==name&&baseName(n)===baseName(name)&&baseName(name));
 const addFaces=(dest,ix,faces)=>{for(const face of faces){const o=dest.length/3;dest.push(...face.flat());if(dest===edge)for(const q of face)edgeTint.push(face.verge?(q.foot||face.some(v=>v.wide)?2:1):0);ix.push(o,o+1,o+2);}};
 for(const {name,points,halfWidth=.11,status,bridge=false,apron} of paths){
  if(status==='horizontal-reference-only')continue;
  const opts=defaults.forWay?.(name)??defaults;
  const result=planSourceRoad(points,{...opts,halfWidth});opts.onPlan?.({name,result});
  // Optional wider drawn surface; planning and clearance keep halfWidth.
  const drawHalfWidth=paths.find(p=>p.name===name)?.drawHalfWidth;
  const draw=drawHalfWidth?result.segments.map(s=>({...s,halfWidth:drawHalfWidth,...(s.startWidth!=null?{startWidth:s.startWidth*drawHalfWidth/halfWidth,endWidth:s.endWidth*drawHalfWidth/halfWidth}:{})})):result.segments;
  if(opts.onAccepted)for(const s of result.segments)opts.onAccepted({points:[s.p,s.q],halfWidth,buffer:.04});
  const tie=opts.deckTie?.({name,result,width:halfWidth});
  const surface=tie?.rise??opts.heightAt;
  const pavement=opts.liftAt?(x,z)=>surface(x,z)+opts.liftAt(x,z)-.052:surface;
  if(tie){
   for(let i=1;i<tie.rows.length;i++){
    const a=tie.rows[i-1],b=tie.rows[i];
    for(let j=0;j<2;j++)addFaces(vertices,indices,[[a[j],b[j],a[j+1]],[b[j],b[j+1],a[j+1]]]);
    for(const j of [0,2]){
     const u=a[j],v=b[j],bottom=p=>[p[0],-.005,p[2]];
     addFaces(edge,edgeIndices,[[u,v,bottom(u)],[v,bottom(v),bottom(u)]]);
    }
   }
  }
  let draped=0,topFaces=0,paintFaces=0,edgeFaces=0,maxMidpointAdjustment=0;
  // V5.96 hourly :11 (U63): a street trimmed short for art (潮州路 at the
  // 台88 竹田端 ramp, U2) ended as a raised square block in the field. Its
  // flagged end ('start'/'end') now runs on into a short apron that slopes
  // from the road top down to the ground, so the lanes ease down to grade.
  const apronEnds=[];
  if(apron&&!bridge&&!tie&&!opts.liftAt&&draw.length)for(const which of [].concat(apron)){
   const tip=which==='start'?points[0]:points.at(-1);
   let best=null;for(const s of draw)for(const [e,o] of [[s.p,s.q],[s.q,s.p]]){const d=Math.hypot(e[0]-tip[0],e[1]-tip[1]);if(d<.02&&(!best||d<best.d))best={d,e,o};}
   if(best)apronEnds.push(best);
  }
  // V5.96 hourly :11 (U84): where an accepted span runs on into a bridged
  // tail or gap (麟洛交流道 ramps), the span's sloped end cap stuck out beside
  // the thin bridged slab as a pale cone. Those ends get no cap; the bridged
  // pieces below carry the same leaning verge instead of thin vertical sides.
  const runs=opts.bridgeGaps!==false&&result.segments.length?bridgedRuns(result):[];
  const runEnds=runs.flatMap(r=>[...(r.from?[r.pieces[0].p]:[]),...(r.to?[r.pieces.at(-1).q]:[])]);
  for(const s of draw){
   const patch=drapeRoadSpan(s,pavement,.052,opts.liftAt?surface:null);
   if(!patch)throw Error('accepted road span lost finite support: '+name);
   const o=vertices.length/3;vertices.push(...patch.vertices.flat());indices.push(...patch.triangles.flat().map(i=>i+o));
   opts.onSurface?.(patch);
   if(opts.paintFilter)patch.markings=patch.markings.filter(opts.paintFilter);
   addFaces(paint,paintIndices,patch.markings);
   if(tie)for(const face of patch.skirts)for(const p of face){
    const base=opts.heightAt(p[0],p[2]);
    if(Math.abs(p[1]-surface(p[0],p[2])-.008)<1e-7)p[1]=base-.005;
   }
   if(bridge||s.bridge){
    // A shallow closed slab, open below. Retain the same road top and edge paint.
    const lower=([x,y,z])=>[x,y-.009,z];
    addFaces(edge,edgeIndices,patch.triangles.map(t=>t.map(i=>lower(patch.vertices[i])).reverse()));
    for(const j of [0,2])for(const i of [0,3]){
     const a=patch.vertices[i+j],b=patch.vertices[i+j+3];
     const rail=p=>[p[0],p[1]+.005,p[2]];
     addFaces(edge,edgeIndices,[[rail(a),lower(a),rail(b)],[rail(b),lower(a),lower(b)]]);
    }
    // Close the exposed ends of the embankments, never the channel between them.
    for(const i of [0,6]){
     if(!(i===0?s.abutStart:s.abutEnd))continue;
     for(const j of [i,i+1]){
      const a=lower(patch.vertices[j]),b=lower(patch.vertices[j+1]);
      const foot=([x,y,z])=>[x,surface(x,z),z];
      addFaces(edge,edgeIndices,[[a,foot(a),b],[b,foot(a),foot(b)]]);
      edgeFaces+=2;
     }
    }
   }else if(tie||opts.liftAt)addFaces(edge,edgeIndices,patch.skirts);
   else{patch.skirts=flareSkirts(patch,surface,s,draw,[...apronEnds.map(a=>a.e),...runEnds]);addFaces(edge,edgeIndices,patch.skirts);}
   draped++;topFaces+=patch.triangles.length;paintFaces+=patch.markings.length;edgeFaces+=(bridge||s.bridge)?patch.triangles.length+8:patch.skirts.length;maxMidpointAdjustment=Math.max(maxMidpointAdjustment,patch.maxMidpointAdjustment);
  }
  const APRON=.24;
  for(const {e,o} of apronEnds){
   const dx=e[0]-o[0],dz=e[1]-o[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,hw=drawHalfWidth??halfWidth,nx=-uz,nz=ux;
   const y0=pavement(...e)+.052,t=[e[0]+ux*APRON,e[1]+uz*APRON],g=opts.heightAt(...t);if(!Number.isFinite(y0)||!Number.isFinite(g))continue;
   const y1=g+.004,k=.8;
   const A=[[e[0]+nx*hw,y0,e[1]+nz*hw],[e[0]-nx*hw,y0,e[1]-nz*hw]],B=[[t[0]+nx*hw*k,y1,t[1]+nz*hw*k],[t[0]-nx*hw*k,y1,t[1]-nz*hw*k]];
   addFaces(vertices,indices,[[A[0],B[0],A[1]],[B[0],B[1],A[1]]]);
   const footAt=(p,s)=>{const x=p[0]+nx*s*FLARE,z=p[2]+nz*s*FLARE,h=opts.heightAt(x,z);const f=[x,Math.min(Number.isFinite(h)?h:p[1]-.052,p[1]-.01)-.02,z];f.foot=1;return f;};
   const faces=[];
   for(const [j,sgn] of [[0,1],[1,-1]]){const fa=footAt(A[j],sgn),fb=footAt(B[j],sgn*.4);faces.push([A[j],fa,B[j]],[B[j],fa,fb]);}
   for(const f of faces)f.verge=1;
   addFaces(edge,edgeIndices,faces);edgeFaces+=faces.length;
  }
  let bridgedGaps=0,bridgedLength=0;const bridged=[];
  for(const run of runs){
   const first=run.pieces[0].p,last=run.pieces.at(-1).q,top=q=>pavement(...q)+.052;
   let y0=run.from?top(first):NaN,y1=run.to?top(last):NaN;
   // V5.96 hourly (U60): a short tail whose free end was rejected because it
   // runs onto another road (台27 at the 東港大橋 south head) used to stay at
   // road height and end square on top of that road's asphalt, a raised khaki
   // slab. Tails now sink to just under the neighbouring pavement at the free
   // end, so the road tucks under the road it meets. Gaps keep both ends.
   const FREE=.02,g0=opts.heightAt(...first),g1=opts.heightAt(...last),held0=!run.from&&continued(first,name),held1=!run.to&&continued(last,name);
   if(!run.from&&!held0&&run.to&&Number.isFinite(g0)&&Number.isFinite(y1))y0=Math.min(y1,g0+FREE);
   if(!run.to&&!held1&&run.from&&Number.isFinite(g1)&&Number.isFinite(y0))y1=Math.min(y0,g1+FREE);
   if(!Number.isFinite(y0))y0=y1;if(!Number.isFinite(y1))y1=y0;if(!Number.isFinite(y0))continue;
   let travelled=0;const flaredRun=!bridge&&!tie&&!opts.liftAt;
   const la=run.from||held0?.052:FREE,lb=run.to||held1?.052:FREE;
   const level=(q,d)=>{const g=opts.heightAt(...q),t=d/run.length,y=y0+(y1-y0)*t;return Number.isFinite(g)?Math.max(y,g+la+(lb-la)*t):y;};
   for(const piece of run.pieces){
    const dx=piece.q[0]-piece.p[0],dz=piece.q[1]-piece.p[1],len=Math.hypot(dx,dz),hw=drawHalfWidth??halfWidth,nx=-dz/len*hw,nz=dx/len*hw;
    const ya=level(piece.p,travelled),yb=level(piece.q,travelled+=len);
    const a=[[piece.p[0]+nx,ya,piece.p[1]+nz],[piece.p[0]-nx,ya,piece.p[1]-nz]],b=[[piece.q[0]+nx,yb,piece.q[1]+nz],[piece.q[0]-nx,yb,piece.q[1]-nz]];
    addFaces(vertices,indices,[[a[0],b[0],a[1]],[b[0],b[1],a[1]]]);
    const low=([x,y,z])=>[x,y-.014,z];
    addFaces(edge,edgeIndices,[[low(a[0]),low(a[1]),low(b[0])],[low(b[0]),low(a[1]),low(b[1])]]);
    if(flaredRun){const g=opts.heightAt,side=(p,o)=>flareFoot(p,p[0]-o[0],p[2]-o[2],g),faces=[];for(const j of [0,1]){const fa=side(a[j],a[1-j]),fb=side(b[j],b[1-j]);faces.push(j?[a[j],b[j],fa]:[a[j],fa,b[j]],j?[b[j],fb,fa]:[b[j],fa,fb]);}for(const f of faces)f.verge=1;addFaces(edge,edgeIndices,faces);}
    else for(const j of [0,1])addFaces(edge,edgeIndices,[[a[j],low(a[j]),b[j]],[b[j],low(a[j]),low(b[j])]]);
   }
   bridgedGaps++;bridgedLength+=run.length;bridged.push([+first[0].toFixed(2),+first[1].toFixed(2),+run.length.toFixed(2)]);
  }
  const join=sourceRoadJoins(draw,opts.clear,opts.clearPolygon);
  let fittedJoins=0,joinFaces=0,joinPaintFaces=0,unknownJoins=0,maxJoinMidpointAdjustment=0;
  const flared=!bridge&&!tie&&!opts.liftAt;
  for(const face of join.joins){const patch=drapeRoadJoin(face,pavement);if(!patch){unknownJoins++;continue;}const o=vertices.length/3;vertices.push(...patch.vertices.flat());indices.push(...patch.triangles.flat().map(i=>i+o));if(flared)addFaces(edge,edgeIndices,vergeJoin(patch,face,pavement));if(opts.paintFilter)patch.markings=patch.markings.filter(opts.paintFilter);addFaces(paint,paintIndices,patch.markings);fittedJoins++;joinFaces+=patch.triangles.length;joinPaintFaces+=patch.markings.length;maxJoinMidpointAdjustment=Math.max(maxJoinMidpointAdjustment,patch.midpointError);}
  const reasons={},obstructionLengths={};let clearancePendingLength=0;
  for(const s of result.unresolved){reasons[s.reason]=(reasons[s.reason]??0)+1;if(s.reason!=='water-or-clearance'||!opts.classifyClearance)continue;const dx=s.q[0]-s.p[0],dz=s.q[1]-s.p[1],l=Math.hypot(dx,dz);if(!(l>0))continue;const samples=[0,.5,1].flatMap(t=>[-1,0,1].map(f=>[s.p[0]+dx*t-dz/l*halfWidth*f,s.p[1]+dz*t+dx/l*halfWidth*f,.025]));const classes=clearanceReason(samples,opts.classifyClearance),polygon=[samples[2].slice(0,2),samples[8].slice(0,2),samples[6].slice(0,2),samples[0].slice(0,2)];for(const hit of opts.classifyPolygon?.(polygon)??[]){const kind=hit.startsWith('reserved-site:')?'reserved-site':'existing-object';if(!classes.includes(kind))classes.push(kind);}classes.sort();const key=classes.length?classes.join('+'):'undetermined';obstructionLengths[key]=(obstructionLengths[key]??0)+l;clearancePendingLength+=l;}
  stats.push({name,halfWidth,bridgedGaps,bridgedLength,bridged,shown:result.shown,pending:result.pending,joins:fittedJoins,rejectedJoins:join.rejected+unknownJoins,turnSupport:{mode:'exterior-only-shared-cross-section',fittedJoins,joinFaces,joinPaintFaces,unknownJoins,maxJoinMidpointAdjustment},reasons,baseShown:result.baseShown,basePending:result.basePending,baseReasons:result.baseReasons,sourceLength:result.sourceLength,shownLength:result.shownLength,pendingLength:result.pendingLength,recoveredLength:result.recoveredLength,drape:{mode:'nine-sample-accepted-source-strip',spans:draped,topFaces,paintFaces,edgeFaces,maxMidpointAdjustment},obstructions:{clearancePendingLength,byCombinedClass:obstructionLengths},mode:'horizontal-source-surface-approximation'});
 }
 if(defaults.analysisOnly)return stats;
 if(indices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:defaults.color??'#777a76',roughness:.96,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name=defaults.meshName??'來源道路平面縮景（橋隧及高程待核）';scene.add(m);}
 if(edgeIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(edge,3));const base=new T.Color(defaults.edgeColor??'#a39b82'),tint=[base,new T.Color().setRGB(...VERGE_TOP,T.SRGBColorSpace),new T.Color().setRGB(...VERGE_FOOT,T.SRGBColorSpace)],cols=new Float32Array(edgeTint.length*3);edgeTint.forEach((t,i)=>{const c=tint[t];cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b;});g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(edgeIndices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,side:T.DoubleSide}));m.name='來源道路貼地側緣（美術示意）';scene.add(m);}
 if(paintIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(paint,3));g.setIndex(paintIndices);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xdad7bf,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name='已通過貼地道路之邊線縮景';scene.add(m);}
 return stats;
}
