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
export function mountRivers(scene,{geo,heightAt,skip}){
 const water=[],bank=[],waterCol=[],bankCol=[],stats={ways:0,major:0,quads:0};
 for(const w of sourceLayers.river){
  if(w.kind==='tunnel'||w.points.length<2)continue;
  const pts=smoothPolyline(w.points.map(p=>geo(...p))),major=MAJOR.has(w.name);
  const wr=ribbon(pts,major?.36:.15,.022,heightAt,skip,k=>k===0||k===2?'#3f97a6':'#4fa9b3');
  const br=ribbon(pts,(major?.36:.15)+.12,.012,heightAt,skip,()=>'#cdbf98');
  water.push(...wr.pos);waterCol.push(...wr.col);bank.push(...br.pos);bankCol.push(...br.col);
  stats.ways++;if(major)stats.major++;stats.quads+=wr.quads;
 }
 mesh(scene,bank,bankCol,'OSM 河川沙岸（美術示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 mesh(scene,water,waterCol,'OSM 河川連續水面（寬度示意）',new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.04,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 return stats;
}
// ring: closed world-space polygon of the modelled land edge. Continuous
// strip with smoothed per-vertex normals, so a stair-stepped source edge
// still gives one even beach instead of separate wedges.
export function mountBeaches(scene,rings,{heightAt,landAt,avoid=()=>false}){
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
  let flag=pts.map((p,i)=>{const [nx,nz]=nrm[i];return [.3,.5,.8].some(d=>!landAt(p[0]+nx*d,p[1]+nz*d))&&[.2,.35].some(d=>!!landAt(p[0]-nx*d,p[1]-nz*d))&&!avoid(...p)&&Math.max(0,heightAt(...p))<.6;});
  // Close short interruptions (up to 3 vertices) between beach runs.
  for(let pass=0;pass<6;pass++)flag=flag.map((f,i)=>f||(flag[(i-1+N)%N]&&(flag[(i+1)%N]||flag[(i+2)%N]||flag[(i+3)%N]))||(flag[(i+1)%N]&&(flag[(i-2+N)%N]||flag[(i-3+N)%N])));
  flag=flag.map((f,i)=>f&&(flag[(i-1+N)%N]||flag[(i+1)%N]));
  stats.vertices+=N;
  const rows=[[-.15,.008],[0,.006],[.32,-.3]],shade=[dry,wet,under];
  const at=(i,r)=>{const p=pts[i],[nx,nz]=nrm[i],[o,y]=rows[r],x=p[0]+nx*o,z=p[1]+nz*o;return [x,r===0?Math.max(0,heightAt(x,z))+y:y,z];};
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
