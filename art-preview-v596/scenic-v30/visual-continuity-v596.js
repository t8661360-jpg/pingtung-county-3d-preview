import * as T from 'three';
import {sourceLayers} from './county-osm-v596.js';
// V5.96 visual continuity pass. Art layers only: no walking, routing or audit
// data depend on them.
//  - Rivers: the OSM river layer (103 ways) was only used for a few reaches,
//    so rivers appeared as isolated pieces. Every non-tunnel way is drawn as a
//    terrain-draped ribbon with a sand bank, wider for the main rivers.
//  - Beaches: a sand band along the modelled mainland edge, sloping into the
//    sea, wherever the edge meets open water.
// Rounds corners of a sparse polyline with a centripetal Catmull-Rom curve that
// passes through every original vertex (so junction and seat nodes stay put).
// Nearly straight spans are left as they are.
export function smoothPolyline(points,{step=.1,minTurn=.06}={}){
 if(!points||points.length<3)return points;
 const n=points.length,out=[points[0]];
 const turn=i=>{if(i<=0||i>=n-1)return 0;const a=points[i-1],b=points[i],c=points[i+1],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);if(!(lu>1e-9&&lv>1e-9))return 0;return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(lu*lv))));};
 for(let i=0;i<n-1;i++){
  const p1=points[i],p2=points[i+1],len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);
  if(Math.max(turn(i),turn(i+1))<minTurn||len<step*1.5){out.push(p2);continue;}
  const p0=points[i-1]??[2*p1[0]-p2[0],2*p1[1]-p2[1]],p3=points[i+2]??[2*p2[0]-p1[0],2*p2[1]-p1[1]];
  const d=(a,b)=>Math.max(1e-6,Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1])));
  const t0=0,t1=t0+d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3),k=Math.min(24,Math.ceil(len/step));
  const L=(a,b,ta,tb,t)=>[a[0]*(tb-t)/(tb-ta)+b[0]*(t-ta)/(tb-ta),a[1]*(tb-t)/(tb-ta)+b[1]*(t-ta)/(tb-ta)];
  for(let j=1;j<k;j++){
   const t=t1+(t2-t1)*j/k,A1=L(p0,p1,t0,t1,t),A2=L(p1,p2,t1,t2,t),A3=L(p2,p3,t2,t3,t),B1=L(A1,A2,t0,t2,t),B2=L(A2,A3,t1,t3,t);
   out.push(L(B1,B2,t1,t2,t));
  }
  out.push(p2);
 }
 return out;
}
const MAJOR=new Set(['東港溪','林邊溪','隘寮溪','四重溪','楓港溪','率芒溪','牛稠溪','隘寮北溪','隘寮南溪','武洛溪','士文溪','港口溪','枋山溪','力里溪','七佳溪','南勢湖溪']);
function ribbon(points,width,lift,heightAt,skip,colorOf){
 const pos=[],col=[],c=new T.Color();let quads=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(!(len>1e-6))continue;
  const steps=Math.max(1,Math.ceil(len/.12));
  for(let s=0;s<steps;s++){
   const t0=s/steps,t1=(s+1)/steps,p=[a[0]+dx*t0,a[1]+dz*t0],q=[a[0]+dx*t1,a[1]+dz*t1];
   if(skip&&(skip(...p)||skip(...q)))continue;
   const nx=-dz/len*width/2,nz=dx/len*width/2;
   const v=[[p[0]+nx,p[1]+nz],[p[0]-nx,p[1]-nz],[q[0]+nx,q[1]+nz],[q[0]-nx,q[1]-nz]].map(([x,z])=>{const h=heightAt(x,z);return Number.isFinite(h)?[x,Math.max(h,0)+lift,z]:null;});
   if(v.some(x=>!x))continue;
   for(const k of [0,2,1,1,2,3]){pos.push(...v[k]);c.set(colorOf(k));col.push(c.r,c.g,c.b);}
   quads++;
  }
 }
 return {pos,col,quads};
}
function mesh(scene,pos,col,name,material){
 if(!pos.length)return null;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);return m;
}
// V5.96 river pass 3 (manual, 2026-12-21).
//  - Ways of the same river that meet end to end are chained into one line, so
//    the joints no longer show as dark seams; a tributary end that stops just
//    short of another river is led into it (confluence), and the overlapping
//    tip sits a little lower so the two surfaces do not flicker.
//  - Each reach is one cross-section mesh: sand bank | water | sand bank, with
//    the bank's inner edge on the water edge. The bank can no longer show
//    through the water (sand patches) and inner bends cannot fold over (dark
//    cracks, white triangles): an offset point that would run backwards is
//    held on the previous one.
//  - Levels follow the bare ground along the river, but narrow bumps (road
//    aprons, embankments) are opened out, so the water passes under roads
//    instead of climbing over them. Where a drawn road crosses, the water dips
//    below the road surface and low railings mark a small bridge.
//  - A reach that ends in a field (not at another river, a modelled channel
//    or the sea) tapers to a point instead of a square cut.
export function mountRivers(scene,{geo,groundAt,gap=null,skip,inWater=()=>false,wetCore=inWater,omitWay=()=>false,sea=null,mouths=null,noMouth=()=>false,roads=[],lake=null}){
 const STEP=.07,lift=.03,BANK=.06;
 // V5.96 :51 (U41): a drawn inland lake (牡丹水庫) with its sandy rim takes over
 // from the rivers: reaches under the lake and its rim are left out and the
 // river ends taper just outside the rim, instead of the river crossing the
 // lake and cutting jagged shards into the rim at the shore (same heights).
 const stats={ways:0,major:0,chains:0,joined:0,confluences:0,runs:0,vertices:0,tapered:0,crossings:0,rails:0,rejected:{skip:0,water:0,low:0},gapFilled:0};
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 // 1. Ways in world space.
 let ways=[];
 for(const w of sourceLayers.river){
  if(w.points.length<2)continue;
  // V5.96 hourly (kept): short culverts under roads and rails are drawn, so the
  // river passes under the crossing instead of stopping on both sides of it.
  if(w.kind==='tunnel'){let len=0;for(let k=1;k<w.points.length;k++){const a=geo(...w.points[k-1]),b=geo(...w.points[k]);len+=Math.hypot(b[0]-a[0],b[1]-a[1]);}if(len>.8)continue;stats.culverts=(stats.culverts||0)+1;}
  // V5.96 hourly: a way already drawn in full by a dedicated channel mesh is not drawn twice.
  if(omitWay(w)){stats.omitted=(stats.omitted||0)+1;continue;}
  ways.push({name:w.name||'',major:MAJOR.has(w.name),noMouth:noMouth(w),pts:w.points.map(p=>geo(...p))});
  stats.ways++;if(MAJOR.has(w.name))stats.major++;
 }
 // 2. Chain ways of the same river meeting end to end (only where exactly two
 //    way ends meet, so a fork stays a fork).
 const pathLen=l=>{let s=0;for(let k=1;k<l.length;k++)s+=dist(l[k-1],l[k]);return s;};
 const endsNear=p=>ways.reduce((n,w)=>n+(dist(w.pts[0],p)<.04)+(dist(w.pts.at(-1),p)<.04),0);
 for(let changed=true;changed;){
  changed=false;
  for(let i=0;i<ways.length&&!changed;i++)for(let j=0;j<ways.length&&!changed;j++){
   if(i===j)continue;const A=ways[i],B=ways[j];
   // V5.96 :21 (U64): a short unnamed-class connector of another name carrying a
   // major river on (汝仍溪 dam reach → 四重溪) is chained into it, so the wide
   // river no longer stops in a square cut beside a thin ribbon.
   const bridgeLink=A.major&&!B.major&&pathLen(B.pts)<2;
   if(!bridgeLink&&((A.name!==B.name&&A.name&&B.name)||A.major!==B.major&&A.name&&B.name))continue;
   const a=A.pts,b=B.pts;let joined=null;
   if(dist(a.at(-1),b[0])<.04&&endsNear(b[0])===2)joined=a.concat(b.slice(1));
   else if(dist(a.at(-1),b.at(-1))<.04&&endsNear(b.at(-1))===2)joined=a.concat(b.slice(0,-1).reverse());
   else if(bridgeLink&&dist(a[0],b.at(-1))<.04&&endsNear(a[0])===2)joined=b.concat(a.slice(1));
   else if(bridgeLink&&dist(a[0],b[0])<.04&&endsNear(a[0])===2)joined=b.slice().reverse().concat(a.slice(1));
   if(joined){A.pts=joined;A.noMouth=A.noMouth||B.noMouth;A.major=A.major||B.major;A.name=A.name||B.name;ways.splice(j,1);stats.joined++;if(bridgeLink)stats.majorLinks=(stats.majorLinks||0)+1;changed=true;}
  }
 }
 stats.chains=ways.length;
 // 3. Smooth, resample evenly and relax tight wiggles a little.
 const resample=src=>{
  const out=[src[0]];let carry=0;
  for(let i=1;i<src.length;i++){
   const a=src[i-1],b=src[i],l=dist(a,b);if(!(l>1e-9))continue;
   let t=STEP-carry;
   while(t<=l){out.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);t+=STEP;}
   carry=l-(t-STEP);
  }
  if(dist(out.at(-1),src.at(-1))>STEP*.35)out.push(src.at(-1));else out[out.length-1]=src.at(-1);
  return out;
 };
 for(const w of ways){
  let p=resample(smoothPolyline(w.pts));
  for(let it=0;it<3;it++)p=p.map((q,k)=>k===0||k===p.length-1?q:[q[0]+.5*((p[k-1][0]+p[k+1][0])/2-q[0]),q[1]+.5*((p[k-1][1]+p[k+1][1])/2-q[1])]);
  w.line=p;w.half=w.major?.18:.08;
 }
 // 4. Confluences: an end within .35 of another river is led onto it.
 const nearestOn=(p,self)=>{let best=null;for(const w of ways){if(w===self)continue;const l=w.line;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L)),q=[a[0]+dx*t,a[1]+dz*t],d=dist(p,q);if(!best||d<best.d)best={d,q,w};}}return best;};
 for(const w of ways){
  w.joinStart=0;w.joinEnd=0;w.linkStart=false;w.linkEnd=false;
  for(const atEnd of [false,true]){
   const p=atEnd?w.line.at(-1):w.line[0],hit=nearestOn(p,w);
   if(!hit||hit.d>.35)continue;
   if(atEnd)w.linkEnd=true;else w.linkStart=true;
   if(hit.d<STEP*.5)continue;
   const n=Math.max(1,Math.ceil(hit.d/STEP)),ext=[];for(let k=1;k<=n;k++)ext.push([p[0]+(hit.q[0]-p[0])*k/n,p[1]+(hit.q[1]-p[1])*k/n]);
   if(atEnd){w.line=w.line.concat(ext);w.joinEnd=ext.length;}else{w.line=ext.reverse().concat(w.line);w.joinStart=ext.length;}
   stats.confluences++;
  }
 }
 // 5. Road segments for crossings (drawn source roads only).
 const CELL=1,grid=new Map(),key=(i,j)=>i+','+j;
 for(const r of roads){const l=r.points;if(!l||l.length<2)continue;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],seg={a,b,half:r.half??.03,deck:r.deck};for(let i=Math.floor(Math.min(a[0],b[0])/CELL);i<=Math.floor(Math.max(a[0],b[0])/CELL);i++)for(let j=Math.floor(Math.min(a[1],b[1])/CELL);j<=Math.floor(Math.max(a[1],b[1])/CELL);j++){const kk=key(i,j);if(!grid.has(kk))grid.set(kk,[]);grid.get(kk).push(seg);}}}
 const crossSeg=(p,q)=>{const out=[],seen=new Set();for(let i=Math.floor(Math.min(p[0],q[0])/CELL);i<=Math.floor(Math.max(p[0],q[0])/CELL);i++)for(let j=Math.floor(Math.min(p[1],q[1])/CELL);j<=Math.floor(Math.max(p[1],q[1])/CELL);j++)for(const s of grid.get(key(i,j))||[]){if(seen.has(s))continue;seen.add(s);const r=[q[0]-p[0],q[1]-p[1]],d=[s.b[0]-s.a[0],s.b[1]-s.a[1]],den=r[0]*d[1]-r[1]*d[0];if(Math.abs(den)<1e-12)continue;const t=((s.a[0]-p[0])*d[1]-(s.a[1]-p[1])*d[0])/den,u=((s.a[0]-p[0])*r[1]-(s.a[1]-p[1])*r[0])/den;if(t>=0&&t<=1&&u>=0&&u<=1)out.push({s,at:[p[0]+r[0]*t,p[1]+r[1]*t]});}return out;};
 const segDist=(p,s)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dz)/L));return Math.hypot(s.a[0]+dx*t-p[0],s.a[1]+dz*t-p[1]);};
 // 6. Runs, levels and the cross-section mesh.
 const Wflat=[];/* U74: mouth-ramp water vertices lit flat */
 const W={pos:[],col:[],idx:[]},B={pos:[],col:[],idx:[]},rails=[];
 const seaTone=new T.Color('#3f939c');/* U74: flat-lit plume end fades to the sea's lit tone */
 const deep=new T.Color('#3d97a6'),shallow=new T.Color('#5cb2bb'),sandIn=new T.Color('#d6c8a1'),sandOut=new T.Color('#c3bd93');
 const open=(v,R)=>v.map((x,k)=>{let l=Infinity,r=Infinity;for(let m=Math.max(0,k-R);m<=k;m++)l=Math.min(l,v[m]);for(let m=k;m<=Math.min(v.length-1,k+R);m++)r=Math.min(r,v[m]);return Math.min(x,Math.max(l,r));});
 const smooth=(v,R)=>v.map((_,k)=>{let s=0,n=0;for(let m=Math.max(0,k-R);m<=Math.min(v.length-1,k+R);m++){s+=v[m];n++;}return s/n;});
 const emit=(run,half,{bankN=run.length,dipTip=[0,0],taper=[false,false],mouthK=null}={})=>{
  const n=run.length;if(n<2)return;
  // V5.96 :21 (U85): a free (field) end closes to a rounded point over ~8
  // samples, and its sand bank narrows with it, instead of stopping at a quarter
  // width with a full-width sand band (楓港溪 upstream end read as a square cut).
  const ease=u=>Math.sin(Math.PI/2*Math.min(1,Math.max(0,u)));
  const tf=run.map((_,k)=>{const f0=typeof taper[0]==='number'?taper[0]:.06,f1=typeof taper[1]==='number'?taper[1]:.06,N0=typeof taper[0]==='number'?6:8,N1=typeof taper[1]==='number'?6:8,s=taper[0]?f0+(1-f0)*(typeof taper[0]==='number'?Math.min(1,k/N0):ease(k/N0)):1,e=taper[1]?f1+(1-f1)*(typeof taper[1]==='number'?Math.min(1,(n-1-k)/N1):ease((n-1-k)/N1)):1;return Math.min(s,e);});
  const hw=run.map((_,k)=>{let h=Array.isArray(half)?half[k]:half;return h*tf[k];});
  const tan=run.map((_,k)=>{const a=run[Math.max(0,k-1)],b=run[Math.min(n-1,k+1)],l=dist(a,b)||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l];});
  // V5.96 hourly (kept): the half-width stays under .8 of the local bend radius.
  {const cap=run.map((_,k)=>{const p=Math.max(0,k-1),q=Math.min(n-1,k+1),c=tan[p][0]*tan[q][0]+tan[p][1]*tan[q][1],turn=Math.acos(Math.max(-1,Math.min(1,c))),len=dist(run[p],run[q]);return turn>1e-4?Math.max(.03,.8*len/turn):Infinity;});
   const lo=cap.map((_,k)=>{let m=Infinity;for(let j=Math.max(0,k-3);j<=Math.min(n-1,k+3);j++)m=Math.min(m,cap[j]);return m;});
   for(let k=0;k<n;k++){let s=0,c=0;for(let j=Math.max(0,k-2);j<=Math.min(n-1,k+2);j++){s+=Math.min(hw[j],lo[j]);c++;}hw[k]=Math.min(hw[k],s/c);}}
  const lat=[-1,-.999,0,.999,1],TILT=.03;// bank, water edge, centre, water edge, bank (sign x offset)
  const off=k=>{const B=k<bankN?BANK*Math.max(.35,tf[k]):0;return [-(hw[k]+B),-hw[k],0,hw[k],hw[k]+B];};
  // Cross-section points with a fold guard per column.
  const P=[];for(let c=0;c<5;c++){const col=[];for(let k=0;k<n;k++){const o=off(k)[c],q=[run[k][0]-tan[k][1]*o,run[k][1]+tan[k][0]*o];if(k&&((q[0]-col[k-1][0])*tan[k][0]+(q[1]-col[k-1][1])*tan[k][1])<STEP*.15)col.push(col[k-1]);else col.push(q);}P.push(col);}
  // Ground per column; near a drawn road, narrow bumps (its apron or
  // embankment) are opened out so the river passes under the road. Elsewhere
  // the ground is followed as it is (hill patches stay over the water).
  const nearRoad=run.map(q=>{for(let i=Math.floor((q[0]-.5)/CELL);i<=Math.floor((q[0]+.5)/CELL);i++)for(let j=Math.floor((q[1]-.5)/CELL);j<=Math.floor((q[1]+.5)/CELL);j++)for(const s of grid.get(key(i,j))||[])if(segDist(q,s)<s.half+.3)return true;return false;});
  // V5.96 manual: a road running alongside a river (港口溪 upstream) opened
  // out the real hillside too and buried the water under it in dashes. The
  // wide opening now applies only around actual crossings; elsewhere next to a
  // road only narrow aprons (radius 3 samples) are opened.
  const crossAt=[];for(let k=1;k<n;k++)if(crossSeg(run[k-1],run[k]).length)crossAt.push(k);
  const crossWin=run.map((_,k)=>crossAt.some(c=>Math.abs(c-k)<=8));
  const roadWin=run.map((_,k)=>{for(let m=Math.max(0,k-3);m<=Math.min(n-1,k+3);m++)if(nearRoad[m])return true;return false;});
  // V5.96 hourly :21 (U80): small land-mask cells cut off by a river channel
  // ('isle' pockets on a hillside) report zero height while the drawn hill mesh
  // runs straight over them, so the water dropped into a pit and a green wedge
  // of hillside covered the river. Those samples take the ground interpolated
  // from the nearest real samples on both sides (up to 12 samples away).
  const fillGap=(col,raw)=>{if(!gap)return raw;const g=col.map(q=>gap(...q));if(!g.some(Boolean))return raw;return raw.map((v,k)=>{if(!g[k])return v;let l=-1,r=-1;for(let m=k-1;m>=Math.max(0,k-12);m--)if(!g[m]){l=m;break;}for(let m=k+1;m<=Math.min(raw.length-1,k+12);m++)if(!g[m]){r=m;break;}if(l<0&&r<0)return v;stats.gapFilled++;if(l<0)return Math.max(v,raw[r]);if(r<0)return Math.max(v,raw[l]);return Math.max(v,raw[l]+(raw[r]-raw[l])*(k-l)/(r-l));});};
  const G=P.map(col=>{const raw=fillGap(col,col.map(q=>Math.max(0,groundAt(...q)||0))),o=open(raw,8),o3=open(raw,3);return raw.map((v,k)=>crossWin[k]?o[k]:roadWin[k]?o3[k]:v);});
  const yc=smooth(G[2],2).map((v,k)=>Math.max(v,G[2][k]));
  // Drawn roads crossing this reach: dip the water under them, add railings.
  const dip=new Array(n).fill(false);
  for(let k=1;k<n;k++)for(const {s,at} of crossSeg(run[k-1],run[k])){
   stats.crossings++;
   for(let m=Math.max(0,k-8);m<Math.min(n,k+8);m++)if(segDist(run[m],s)<s.half+.014)dip[m]=true;
   const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=Math.hypot(dx,dz)||1,d=[dx/L,dz/L],sin=Math.abs(d[0]*tan[k][1]-d[1]*tan[k][0]);
   if(sin<.25||rails.some(r=>dist(r.at,at)<.25))continue;
   // Parapet and fascia from just under the water up to a little above the road.
   const span=2*(hw[k]+BANK+.03)/Math.max(.45,sin),road=(groundAt(...at)||0)+(s.deck??.052),top=road+.024,bottom=Math.min(road-.02,yc[k]+lift-.02);
   for(const side of [-1,1])rails.push({at,side,n:[-d[1]*side,d[0]*side],c:[at[0]-d[1]*side*(s.half+.01),at[1]+d[0]*side*(s.half+.01)],d,span,road,top,bottom,y:(top+bottom)/2,h:top-bottom});
  }
  const base=W.pos.length/3,bb=B.pos.length/3,mouthT=new Array(n).fill(-1);
  for(let k=0;k<n;k++){
   const tip=k<dipTip[0]||k>=n-dipTip[1];
   const y=[0,1,2,3,4].map(c=>{let v=Math.max(yc[k],G[c][k])+(c===0||c===4?lift*.4:lift);if(c!==2&&c!==0&&c!==4)v=Math.max(v,yc[k]+lift);if(tip)v-=.006;if(dip[k])v=Math.min(v,(groundAt(...P[c][k])||0)-.004);return v;});
   // V5.96 hourly :51 (U82): on a steep cross-slope (霧台 hairpins) the water edges
   // climbed the hillside up to .14 above the centre, so the surface tilted ~40° and
   // read as shards. The surface is levelled by raising (never lowering, which let
   // the hillside cut through it): centre and low edge come up to within .03 of the
   // high edge; the sand bank still runs down to the ground on the low side.
   if(!dip[k]){const hi=Math.max(y[1],y[3])-TILT;if(hi>y[2]){stats.tiltLevelled=(stats.tiltLevelled||0)+1;for(const c of [1,2,3])y[c]=Math.max(y[c],hi);}}
   // V5.96 :21 (U71): past the shore the river mouth follows the beach's outer profile down
   // to the sea (~-.73) instead of staying at land height like a diving board over the sea.
   if(mouthK!==null&&k>=mouthK){const q=(k-mouthK+1)*STEP,prof=[[0,0],[.12,-.004],[.32,-.33],[.4,-.85]];let d=-.85;for(let m=1;m<prof.length;m++)if(q<=prof[m][0]){const [q0,d0]=prof[m-1],[q1,d1]=prof[m];d=d0+(d1-d0)*(q-q0)/(q1-q0);break;}for(let c=0;c<5;c++)y[c]+=d;
    // V5.96 hourly :21 (U74): the edges drop faster than the centre so the waterline
    // with the sea is a rounded plume, not a square plank end; the ramp is lit flat
    // and the deep centre streak fades out so the tongue blends into the sea.
    const t=Math.min(1,q/.4);y[1]-=.15*t*t;y[3]-=.15*t*t;mouthT[k]=t;}
   for(const c of [1,2,3]){const q=P[c][k];if(mouthT[k]>=0)Wflat.push(W.pos.length/3);W.pos.push(q[0],y[c],q[1]);const t=!(mouthT[k]>0)?(c===2?deep:shallow):(c===2?deep.clone().lerp(shallow,Math.min(1,mouthT[k]*2.5)):shallow.clone()).lerp(seaTone,Math.min(1,mouthT[k]*1.4));W.col.push(t.r,t.g,t.b);}
   if(k<bankN)for(const c of [0,1,3,4]){const q=P[c][k],t=c===0||c===4?sandOut:sandIn;B.pos.push(q[0],c===1||c===3?y[c]-.004:y[c],q[1]);B.col.push(t.r,t.g,t.b);}
   if(k){
    const a=base+3*(k-1),b=base+3*k;W.idx.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);
    if(k<bankN){const c=bb+4*(k-1),d=bb+4*k;B.idx.push(c,d,c+1,c+1,d,d+1,c+2,d+2,c+3,c+3,d+2,d+3);}
   }
  }
  stats.runs++;stats.vertices+=n*(3+(bankN>0?4:0));
 };
 for(const w of ways){
  const pts=w.line,half=w.half;
  const dbg=globalThis.__riverDebugList;
  const ok=pts.map(p=>{const g=groundAt(...p);if(!Number.isFinite(g)||g<=-.03){stats.rejected.low++;dbg?.push(['low',p]);return false;}if(skip(...p)){stats.rejected.skip++;dbg?.push(['skip',p]);return false;}if(inWater(...p)){stats.rejected.water++;dbg?.push(['water',p]);return false;}if(lake&&lake(...p)){stats.rejected.lake=(stats.rejected.lake||0)+1;return false;}return true;});
  let i=0;
  while(i<pts.length){
   while(i<pts.length&&!ok[i])i++;
   let j=i;while(j<pts.length&&ok[j])j++;
   if(i>=pts.length)break;
   // Lead the ends on into the modelled channel so tributaries meet it.
   let from=i,to=j,intoStart=false,intoEnd=false;
   if(from>0&&inWater(...pts[from-1])){let k=from-1;while(k>0&&from-k<7&&!wetCore(...pts[k])&&!skip(...pts[k]))k--;from=k;intoStart=true;}else from=Math.max(0,i-1);
   if(to<pts.length&&inWater(...pts[to])){let k=to;while(k<pts.length-1&&k-to<7&&!wetCore(...pts[k])&&!skip(...pts[k]))k++;to=k+1;intoEnd=true;}else to=Math.min(pts.length,j+1);
   // V5.96 :21 (U64): an end that stops at a drawn lake runs one more sample
   // under the lake rim and only narrows a little, so the river meets the rim
   // instead of a thin point stopping on the grass short of it.
   const lakeS=!!lake&&!intoStart&&from>0&&from===i-1&&lake(...pts[from]),lakeE=!!lake&&!intoEnd&&to<pts.length&&to===j+1&&lake(...pts[to-1]);
   if(lakeS)from--;if(lakeE)to++;
   // V5.96 hourly (kept): crumbs shorter than ~.35 beside a modelled channel
   // read as a dashed line; whole short ways (culverts) stay.
   if(to-from>=3&&to-from<6&&!(from===0&&to===pts.length)){stats.crumbs=(stats.crumbs||0)+1;i=j;continue;}
   if(to-from>=3||to-from===2&&from===0&&to===pts.length){
    let run=pts.slice(from,to),bankN=run.length,reversed=false;
    // V5.96 hourly: a river whose surveyed line stops on the beach just short of
    // the open sea (楓港溪) is led straight on along its last reach into the sea,
    // widening a little, with the sand bank stopping at the shore.
    const seaward=(end,dirFrom)=>{if(!sea||w.noMouth)return null;const e=run[end];if(!((groundAt(...e)||0)<.08))return null;const b=run[dirFrom],dx=e[0]-b[0],dz=e[1]-b[1],l=Math.hypot(dx,dz);if(l<.15)return null;const ux=dx/l,uz=dz/l;let r=.07;while(r<=.9&&!sea(e[0]+ux*r,e[1]+uz*r))r+=.07;if(r>.9||!sea(e[0]+ux*(r+.5),e[1]+uz*(r+.5))||!sea(e[0]+ux*(r+1),e[1]+uz*(r+1)))return null;/* open sea beyond, not a pond or lake hole */const ext=[];for(let q=.07;q<=r+.42;q+=.07)ext.push([e[0]+ux*q,e[1]+uz*q]);return {ext,shore:Math.round(r/.07)};};
    const back=k=>{let d=0,m=k;while(m>0&&d<.45){d+=dist(run[m],run[m-1]);m--;}return m;};
    let mouth=null;
    if(to>=pts.length-14&&!intoEnd&&run.length>8){const m=seaward(run.length-1,back(run.length-1));if(m){run=run.concat(m.ext);bankN=run.length-m.ext.length+m.shore;mouth=run[run.length-m.ext.length-1+m.shore];}}
    if(!mouth&&from<=14&&!intoStart&&run.length>8){run=run.slice().reverse();const m=seaward(run.length-1,back(run.length-1));if(m){run=run.concat(m.ext);bankN=run.length-m.ext.length+m.shore;mouth=run[run.length-m.ext.length-1+m.shore];reversed=true;}else run.reverse();}
    if(mouth){stats.seaMouths=(stats.seaMouths||0)+1;if(mouths)mouths.push(mouth);}
    // Which ends are free (in a field) and taper; which tips overlap another river.
    const startFree=from===0?!(w.linkStart||w.joinStart):!(intoStart||skip(...pts[from-1]||pts[from])),endFree=to===pts.length?!(w.linkEnd||w.joinEnd):!(intoEnd||skip(...pts[to]||pts[to-1]));
    let taper=[startFree,endFree],dipTip=[from===0?w.joinStart:0,to===pts.length?w.joinEnd:0];
    if(lakeS&&taper[0])taper[0]=.65;if(lakeE&&taper[1])taper[1]=.65;stats.lakeEnds=(stats.lakeEnds||0)+lakeS+lakeE;
    if(reversed){taper=[taper[1],false];dipTip=[dipTip[1],0];}else if(mouth)taper=[taper[0],false];
    stats.tapered+=taper.filter(Boolean).length;
    const widen=mouth?run.map((_,k)=>{const w0=half*(1+.5*Math.max(0,Math.min(1,(k-(bankN-4))/(run.length-bankN+4))));if(k<bankN)return w0;/* U74: past the shore the tongue closes in a rounded plume end */const u=(k-bankN+1)/(run.length-bankN);return w0*Math.sqrt(Math.max(.04,1-u*u));}):half;
    emit(run,widen,{bankN,dipTip,taper,mouthK:mouth?bankN:null});
   }
   i=j;
  }
 }
 const build=(G,name,material)=>{if(!G.pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(G.col,3));g.setIndex(G.idx);g.computeVertexNormals();if(G===W&&Wflat.length){const nn=g.getAttribute('normal');for(const v of Wflat)nn.setXYZ(v,0,nn.getY(v)<0?-1:1,0);nn.needsUpdate=true;}const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);};
 // V5.96 manual: the hill relief mesh draws with polygonOffsetFactor -1, which on
 // slopes pulled it in front of the river (港口溪 upstream showed as dashes).
 // Match its factor; the units keep water over bank over relief.
 build(B,'OSM 河川沙岸（美術示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 build(W,'OSM 河川連續水面（寬度示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.04,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 if(rails.length){
  // V5.96 manual (mobile close-ups): one light box from the water up to the
  // rail read as a thick slab wall. Now a slim railing, a concrete deck edge
  // and a dark shaded opening under the deck, so it reads as a small bridge.
  const o=new T.Object3D();
  const part=(name,color,f)=>{const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color,roughness:.85}),rails.length);let k=0;
   for(const r of rails){const b=f(r);if(!b){o.scale.set(0,0,0);}else{o.position.set(r.c[0]+r.n[0]*b.inset,b.y,r.c[1]+r.n[1]*b.inset);o.rotation.set(0,Math.atan2(-r.d[1],r.d[0]),0);o.scale.set(b.span,b.h,b.t);}o.updateMatrix();m.setMatrixAt(k++,o.matrix);}
   m.name=name;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;};
  part('河川跨越道路小橋護欄（美術示意）','#ebe6d8',r=>({y:r.road+.014,h:.016,t:.008,span:r.span,inset:0}));
  part('河川跨越道路小橋橋面側緣（美術示意）','#a9a596',r=>({y:r.road-.006,h:.024,t:.016,span:r.span+.012,inset:.002}));
  part('河川跨越道路小橋橋下陰影（美術示意）','#43514b',r=>r.bottom<r.road-.022?{y:(r.bottom+r.road-.018)/2,h:r.road-.018-r.bottom,t:.01,span:r.span*.9,inset:-.012}:null);
  stats.rails=rails.length;
 }
 return stats;
}
// ring: closed world-space polygon of the modelled land edge. Continuous
// strip with smoothed per-vertex normals, so a stair-stepped source edge
// still gives one even beach instead of separate wedges.
export function mountBeaches(scene,rings,{heightAt,landAt,avoid=()=>false,riverWater=()=>false}){
 const pos=[],col=[],stats={vertices:0,beach:0};
 const dry=new T.Color('#f0dfb2'),wet=new T.Color('#d9c59a'),under=new T.Color('#b9c9a8');
 for(const ring of rings){
  let area=0;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];area+=a[0]*b[1]-b[0]*a[1];}
  const out=area>0?-1:1,pts=[];
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/.18));for(let k=0;k<n;k++)pts.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
  let N=pts.length;if(N<4)continue;
  // Round the stair-stepped source edge: positions averaged along the ring
  // (corners get a radius of roughly .3); the strip's inland lip covers the gap.
  for(let pass=0;pass<3;pass++){const q=pts.map((_,i)=>{let x=0,z=0;for(let k=-2;k<=2;k++){const r=pts[(i+k+N)%N];x+=r[0];z+=r[1];}return [x/5,z/5];});pts.splice(0,N,...q);}
  let nrm=pts.map((p,i)=>{const a=pts[(i-1+N)%N],b=pts[(i+1)%N],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l*out,dx/l*out];});
  for(let pass=0;pass<4;pass++)nrm=nrm.map((_,i)=>{let x=0,z=0;for(let k=-2;k<=2;k++){const q=nrm[(i+k+N)%N];x+=q[0];z+=q[1];}const l=Math.hypot(x,z)||1;return [x/l,z/l];});
  let flag=pts.map((p,i)=>{const [nx,nz]=nrm[i];return [.3,.5,.8].some(d=>!landAt(p[0]+nx*d,p[1]+nz*d))&&([.2,.35].some(d=>!!landAt(p[0]-nx*d,p[1]-nz*d))||[.55,.8].some(d=>landAt(p[0]-nx*d,p[1]-nz*d)==='isle'))/* V5.96 :41 (U50): 小琉球's shore ring sits ~.4 outside the island mask on its SE side */&&!avoid(...p)&&![.3,.6,1].some(d=>riverWater(p[0]+nx*d,p[1]+nz*d))&&Math.max(0,heightAt(...p))<.6;});/* V5.96 hourly: no sea beach on a river bank */
  // Close short interruptions (up to 3 vertices) between beach runs.
  for(let pass=0;pass<6;pass++)flag=flag.map((f,i)=>f||(flag[(i-1+N)%N]&&(flag[(i+1)%N]||flag[(i+2)%N]||flag[(i+3)%N]))||(flag[(i+1)%N]&&(flag[(i-2+N)%N]||flag[(i-3+N)%N])));
  flag=flag.map((f,i)=>f&&(flag[(i-1+N)%N]||flag[(i+1)%N]));
  // V5.96 :51 (U37): a run of only a few vertices (< ~1 unit of coast) on a
  // stair-stepped edge read as loose pale slabs (南灣 west, "broken breakwater").
  // Drop such short runs; a real beach stretch is longer than this.
  {const MIN=6;let s0=flag.findIndex(f=>!f);if(s0>=0)for(let k=1;k<=N;k++){const i=(s0+k)%N;if(flag[i]&&!flag[(i-1+N)%N]){let e=0;while(e<N&&flag[(i+e)%N])e++;if(e<MIN){for(let q=0;q<e;q++)flag[(i+q)%N]=false;stats.shortRunsDropped=(stats.shortRunsDropped||0)+1;}}}}
  stats.vertices+=N;
  // V5.96 :41 (U55): 小琉球's plain is the town outline with sharp corners, while
  // this ring is rounded; at convex corners the green plain poked out between the
  // wet edge and the under-water slope. On the island keep the wet sand flat a
  // little further (.16) before it dips, so it covers those corner slivers.
  let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1];}const isle=landAt(cx/N,cz/N)==='isle';
  // V5.96 :41 (U66): on the mainland the township plains also poke a little past the
  // rounded ring (枋山 south coast showed green triangles in the sand); keep the wet
  // sand flat to .12 there before it dips.
  // V5.96 :51 (U56): where the coast is a raised edge over open sea (sea surface ~-.73,
  // e.g. 南灣 west after the notch fill) the strip's outer lip at -.3 hung in the air like a
  // paper flap. Add a short steep skirt down to just below the sea; where the seabed is
  // higher the skirt stays hidden under the terrain.
  const rows=isle?[[-.15,.008],[0,.006],[.16,.004],[.32,-.3],[.38,-.8]]:[[-.15,.008],[0,.006],[.12,.004],[.32,-.3],[.38,-.8]],shade=[dry,wet,wet,under,under];
  // V5.96 hourly: taper each beach run over its last few vertices instead of a square cut.
  // V5.96 :41 (U22): the taper runs over 8 vertices (~1.4) with an eased width, so a beach
  // that stops (枋寮漁港, river mouths) thins out into a point instead of a blunt sand wedge.
  const TAPER=8,run=flag.map((f,i)=>{if(!f)return 0;let e=1;while(e<TAPER&&flag[(i+e)%N]&&flag[(i-e+N)%N])e++;return e;});
  const ease=e=>{const t=Math.min(1,(e-1)/(TAPER-1));return .06+.94*t*t*(3-2*t);};
  const at=(i,r)=>{const p=pts[i],[nx,nz]=nrm[i],[o0,y]=rows[r],o=r===1?o0:o0*ease(run[i]),x=p[0]+nx*o,z=p[1]+nz*o;return [x,r===0?Math.max(0,heightAt(x,z))+y:y,z];};
  for(let i=0;i<N;i++){
   const j=(i+1)%N;if(!flag[i]||!flag[j])continue;stats.beach++;
   for(let r=0;r<rows.length-1;r++){
    const A=at(i,r),B=at(j,r),C=at(i,r+1),D=at(j,r+1),ca=shade[r],cb=shade[r+1];
    for(const [v,c] of [[A,ca],[C,cb],[B,ca],[B,ca],[C,cb],[D,cb]]){pos.push(...v);col.push(c.r,c.g,c.b);}
   }
  }
 }
 mesh(scene,pos,col,'沿岸沙灘（美術示意，非實測潮線）',new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 return stats;
}
