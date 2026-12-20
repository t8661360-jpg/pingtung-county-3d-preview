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
// Continuous river strips (V5.96 river rewrite). Shared vertices along the
// whole run, so bends no longer split into teeth. The water level follows a
// smoothed local minimum of the bare ground (never bridge decks or ramps), so
// it cannot climb onto a bridge. A run stops where the river enters a water
// body that is already modelled (Gaoping, carved channels, sea) after reaching
// one sample into it, so tributaries join instead of ending short.
export function mountRivers(scene,{geo,groundAt,skip,inWater=()=>false,wetCore=inWater,omitWay=()=>false,sea=null,mouths=null,noMouth=()=>false}){
 const stats={ways:0,major:0,runs:0,vertices:0},lift=.03;
 const W={pos:[],col:[],idx:[]},B={pos:[],col:[],idx:[]};
 // V5.96 hourly: fold-free ribbons. Normals come from a wider tangent window and
 // the half-width stays under the local bend radius, so tight OSM bends no longer
 // fold the strip into dark fans; banks are two side ribbons that never cross the
 // water (one wide bank strip lay over the channel in V-shaped valleys).
 const frame=(pts,half)=>{
  const n=pts.length,tan=[],hw=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-2)],b=pts[Math.min(n-1,i+2)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;tan.push([dx/l,dz/l]);}
  for(let i=0;i<n;i++){
   const h0=Array.isArray(half)?half[i]:half,p=Math.max(0,i-1),q=Math.min(n-1,i+1),c=tan[p][0]*tan[q][0]+tan[p][1]*tan[q][1],turn=Math.acos(Math.max(-1,Math.min(1,c))),len=Math.hypot(pts[q][0]-pts[p][0],pts[q][1]-pts[p][1]);
   hw.push(turn>1e-4?Math.max(.03,Math.min(h0,.8*len/turn)):h0);
  }
  const lo=hw.map((_,i)=>Math.min(...hw.slice(Math.max(0,i-3),i+4)));
  return {tan,hw:lo.map((_,i)=>{const k=lo.slice(Math.max(0,i-2),i+3);return k.reduce((a,b)=>a+b,0)/k.length;})};
 };
 const band=(G,pts,ys,fr,off0,off1,color,drop)=>{
  const base=G.pos.length/3,c=new T.Color(color),n=pts.length;
  for(let i=0;i<n;i++){
   const nx=-fr.tan[i][1],nz=fr.tan[i][0],y=ys[i]-drop;
   for(const o of [off0(i),off1(i)]){const x=pts[i][0]+nx*o,z=pts[i][1]+nz*o;G.pos.push(x,Math.max(y,(groundAt(x,z)||0)+lift-drop),z);}
   G.col.push(c.r,c.g,c.b,c.r*.92,c.g*.96,c.b*.98);
   if(i)G.idx.push(base+2*i-2,base+2*i-1,base+2*i,base+2*i-1,base+2*i+1,base+2*i);
  }
 };
 for(const w of sourceLayers.river){
  if(w.points.length<2)continue;
  // V5.96 hourly: short culverts under roads and rails are drawn, so the river
  // passes under the crossing instead of stopping on both sides of it.
  if(w.kind==='tunnel'){let len=0;for(let k=1;k<w.points.length;k++){const a=geo(...w.points[k-1]),b=geo(...w.points[k]);len+=Math.hypot(b[0]-a[0],b[1]-a[1]);}if(len>.8)continue;stats.culverts=(stats.culverts||0)+1;}
  // V5.96 hourly: a way already drawn in full by a dedicated channel mesh is not drawn twice.
  if(omitWay(w))stats.omitted=(stats.omitted||0)+1;if(omitWay(w))continue;
  const major=MAJOR.has(w.name),half=major?.18:.08;
  // resample at .07
  const src=smoothPolyline(w.points.map(p=>geo(...p))),pts=[src[0]];
  for(let i=1;i<src.length;i++){const a=src[i-1],b=src[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(l/.07));for(let j=1;j<=k;j++)pts.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}
  // V5.96 hourly: round tight surveyed bends a little more (ends stay fixed).
  for(let pass=0;pass<2;pass++){const q=pts.map((p,i)=>{if(i<3||i>pts.length-4)return p;let x=0,z=0;for(let k=-3;k<=3;k++){x+=pts[i+k][0];z+=pts[i+k][1];}return [x/7,z/7];});pts.splice(0,pts.length,...q);}
  const ok=pts.map(p=>{const g=groundAt(...p);return Number.isFinite(g)&&!skip(...p)&&!inWater(...p)&&g>-.03;});
  let i=0;
  while(i<pts.length){
   while(i<pts.length&&!ok[i])i++;
   let j=i;while(j<pts.length&&ok[j])j++;
   // Lead the ends on into the modelled channel so tributaries meet it.
   let from=i,to=j;
   if(from>0&&inWater(...pts[from-1])){let k=from-1;while(k>0&&from-k<7&&!wetCore(...pts[k])&&!skip(...pts[k]))k--;from=k;}else from=Math.max(0,i-1);
   if(to<pts.length&&inWater(...pts[to])){let k=to;while(k<pts.length-1&&k-to<7&&!wetCore(...pts[k])&&!skip(...pts[k]))k++;to=k+1;}else to=Math.min(pts.length,j+1);
   // V5.96 hourly: crumbs shorter than ~.35 beside a modelled channel read as a dashed line; whole short ways (culverts) stay.
   if(to-from>=3&&to-from<6&&!(from===0&&to===pts.length)){stats.crumbs=(stats.crumbs||0)+1;i=j;continue;}
   if(to-from>=3||to-from===2&&from===0&&to===pts.length){
    let run=pts.slice(from,to),bankN=run.length;
    // V5.96 hourly: a river whose surveyed line stops on the beach just short of
    // the open sea (楓港溪) is led straight on along its last reach into the sea,
    // widening a little, with the sand bank stopping at the shore.
    const seaward=(end,dirFrom)=>{if(!sea||noMouth(w))return null;const e=run[end];if(!((groundAt(...e)||0)<.08))return null;const b=run[dirFrom],dx=e[0]-b[0],dz=e[1]-b[1],l=Math.hypot(dx,dz);if(l<.15)return null;const ux=dx/l,uz=dz/l;let r=.07;while(r<=.9&&!sea(e[0]+ux*r,e[1]+uz*r))r+=.07;if(r>.9||!sea(e[0]+ux*(r+.5),e[1]+uz*(r+.5))||!sea(e[0]+ux*(r+1),e[1]+uz*(r+1)))return null;/* open sea beyond, not a pond or lake hole */const ext=[];for(let q=.07;q<=r+.25;q+=.07)ext.push([e[0]+ux*q,e[1]+uz*q]);return {ext,shore:Math.round(r/.07)};};
    const back=k=>{let d=0,m=k;while(m>0&&d<.45){d+=Math.hypot(run[m][0]-run[m-1][0],run[m][1]-run[m-1][1]);m--;}return m;};
    let mouth=null;
    if(to>=pts.length-14&&!(to<pts.length&&inWater(...pts[to]))&&run.length>8){const m=seaward(run.length-1,back(run.length-1));if(m){run=run.concat(m.ext);bankN=run.length-m.ext.length+m.shore;mouth=run[run.length-m.ext.length-1+m.shore];}}
    if(!mouth&&from<=14&&!(from>0&&inWater(...pts[from-1]))&&run.length>8){run=run.slice().reverse();const m=seaward(run.length-1,back(run.length-1));if(m){run=run.concat(m.ext);bankN=run.length-m.ext.length+m.shore;mouth=run[run.length-m.ext.length-1+m.shore];}else run.reverse();}
    if(mouth){stats.seaMouths=(stats.seaMouths||0)+1;if(mouths)mouths.push(mouth);}
    const raw=run.map(p=>Math.max(0,groundAt(...p)||0));
    const lo=raw.map((_,k)=>Math.min(...raw.slice(Math.max(0,k-2),k+3)));
    const ys=lo.map((_,k)=>{const s=lo.slice(Math.max(0,k-2),k+3);return Math.max(raw[k],s.reduce((a,b)=>a+b,0)/s.length)+lift;});
    const widen=mouth?run.map((_,k)=>half*(1+.5*Math.max(0,Math.min(1,(k-(bankN-4))/(run.length-bankN+4))))):half;
    const fr=frame(run,widen),bf={tan:fr.tan.slice(0,bankN),hw:fr.hw.slice(0,bankN)},bankRun=run.slice(0,bankN),bankYs=ys.slice(0,bankN);
    band(B,bankRun,bankYs,bf,k=>bf.hw[k]+.06,k=>bf.hw[k],'#cdbf98',.008);
    band(B,bankRun,bankYs,bf,k=>-bf.hw[k],k=>-bf.hw[k]-.06,'#cdbf98',.008);
    band(W,run,ys,fr,k=>fr.hw[k],k=>-fr.hw[k],'#43a0ad',0);
    stats.runs++;stats.vertices+=run.length*2;
   }
   i=j;
  }
  stats.ways++;if(major)stats.major++;
 }
 const build=(G,name,material)=>{if(!G.pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(G.col,3));g.setIndex(G.idx);g.computeVertexNormals();const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);};
 build(B,'OSM 河川沙岸（美術示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 build(W,'OSM 河川連續水面（寬度示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.04,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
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
  let flag=pts.map((p,i)=>{const [nx,nz]=nrm[i];return [.3,.5,.8].some(d=>!landAt(p[0]+nx*d,p[1]+nz*d))&&[.2,.35].some(d=>!!landAt(p[0]-nx*d,p[1]-nz*d))&&!avoid(...p)&&![.3,.6,1].some(d=>riverWater(p[0]+nx*d,p[1]+nz*d))&&Math.max(0,heightAt(...p))<.6;});/* V5.96 hourly: no sea beach on a river bank */
  // Close short interruptions (up to 3 vertices) between beach runs.
  for(let pass=0;pass<6;pass++)flag=flag.map((f,i)=>f||(flag[(i-1+N)%N]&&(flag[(i+1)%N]||flag[(i+2)%N]||flag[(i+3)%N]))||(flag[(i+1)%N]&&(flag[(i-2+N)%N]||flag[(i-3+N)%N])));
  flag=flag.map((f,i)=>f&&(flag[(i-1+N)%N]||flag[(i+1)%N]));
  stats.vertices+=N;
  const rows=[[-.15,.008],[0,.006],[.32,-.3]],shade=[dry,wet,under];
  // V5.96 hourly: taper each beach run over its last few vertices instead of a square cut.
  const run=flag.map((f,i)=>{if(!f)return 0;let e=1;while(e<4&&flag[(i+e)%N]&&flag[(i-e+N)%N])e++;return e;});
  const at=(i,r)=>{const p=pts[i],[nx,nz]=nrm[i],[o0,y]=rows[r],o=r===1?o0:o0*(.15+.85*Math.min(1,(run[i]-1)/3)),x=p[0]+nx*o,z=p[1]+nz*o;return [x,r===0?Math.max(0,heightAt(x,z))+y:y,z];};
  for(let i=0;i<N;i++){
   const j=(i+1)%N;if(!flag[i]||!flag[j])continue;stats.beach++;
   for(let r=0;r<2;r++){
    const A=at(i,r),B=at(j,r),C=at(i,r+1),D=at(j,r+1),ca=shade[r],cb=shade[r+1];
    for(const [v,c] of [[A,ca],[C,cb],[B,ca],[B,ca],[C,cb],[D,cb]]){pos.push(...v);col.push(c.r,c.g,c.b);}
   }
  }
 }
 mesh(scene,pos,col,'沿岸沙灘（美術示意，非實測潮線）',new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 return stats;
}
