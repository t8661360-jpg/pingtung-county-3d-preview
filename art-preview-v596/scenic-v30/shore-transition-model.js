// Render-only approximation. Keep source lines, water polygons and movement masks.
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const ESTUARY_WATER=-.717;
export function locateEstuary(samples,shoreAt){
 if(samples.length<2||shoreAt(...samples[0].p))return null;
 for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i];
  if(shoreAt(...a.p)||!shoreAt(...b.p)||i+1<samples.length&&!shoreAt(...samples[i+1].p))continue;
  let lo=0,hi=1;for(let k=0;k<24;k++){const t=(lo+hi)/2;if(shoreAt(...lerp(a.p,b.p,t)))hi=t;else lo=t;}
  const t=(lo+hi)/2;return {distance:mix(a.d,b.d,t),point:lerp(a.p,b.p,t)};
 }return null;
}
export function estuaryHeight(d,ground,onLand,fraction,crossing){
 const y=Number.isFinite(ground)?Math.max(0,ground):0;
 if(!onLand)return ESTUARY_WATER;
 if(!crossing)return y+.028;
 return mix(mix(ESTUARY_WATER,y+.028,smooth((d-crossing.distance)/.48)),y+.016,smooth((fraction-.70)/.30));
}
export function estuaryCutRing(rows,samples,crossing,clear=()=>true){
 if(!crossing)return [];
 const n=samples.findIndex(p=>p.d>=crossing.distance+.48);
 if(n<2)return [];
 const selected=rows.slice(0,n+1);
 if(!selected.every(r=>r.every(p=>clear(p))))return [];
 return selected.map(r=>r[0]).concat(selected.map(r=>r.at(-1)).reverse());
}
// Shared water-side feet at each source vertex. Refuse folds, land crossings,
// and protected bridge overlaps. Retain vertical fallbacks, never fill gaps.
export function planWaterBanks(segments,wet,clear=()=>true,maxWidth=.22,room=0){
 const keys=new Map(),key=p=>p.map(x=>x.toFixed(8)).join(','),edges=[];
 for(const [a,b] of segments){
  const len=dist(a,b);if(len<1e-8)continue;
  const mid=lerp(a,b,.5),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;
  const side=[1,-1].find(s=>wet(mid[0]+s*nx*.012,mid[1]+s*nz*.012)&&!wet(mid[0]-s*nx*.012,mid[1]-s*nz*.012));
  const normal=side===undefined?null:[nx*side,nz*side];edges.push({a,b,normal});if(!normal)continue;
  for(const p of [a,b]){const k=key(p),v=keys.get(k)??{p,n:[0,0],shortest:Infinity};v.n[0]+=normal[0];v.n[1]+=normal[1];v.shortest=Math.min(v.shortest,len);keys.set(k,v);}
 }
 const feet=new Map();
 for(const [k,{p,n,shortest}] of keys){
  const l=Math.hypot(...n);let q=p;
  if(l>1e-8)for(const scale of [1,.65,.35,.15]){
   // Source vertex spacing is not a physical bank width. Prefer one target
   // independent of segmentation, reduce only if the water/bridge mask requires it.
   const w=maxWidth*scale,candidate=p.map((x,i)=>x+n[i]/l*w);
   // V5.96 manual: with room>0 a bank may use at most 1/room of the open water
   // ahead, so a narrow inlet keeps water down its middle instead of being
   // filled wall to wall by the two banks.
   if([.25,.5,.75,1].every(t=>{const v=lerp(p,candidate,t);return wet(...v)&&clear(v)})&&(!room||wet(...p.map((x,i)=>x+n[i]/l*w*room)))){q=candidate;break;}
  }feet.set(k,q);
 }
 const banks=[],fallback=[],area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 for(const {a,b,normal} of edges){
  const u=feet.get(key(a))??a,v=feet.get(key(b))??b,sa=area(a,b,u),sb=area(u,b,v);
  if(!normal||sa*sb<=0||Math.abs(sa)<1e-10||Math.abs(sb)<1e-10){fallback.push([a,b]);continue;}
  let safe=true;for(let j=0;j<=5;j++)for(let k=1;k<=4;k++){const p=lerp(lerp(a,b,j/5),lerp(u,v,j/5),k/4);if(!wet(...p)||!clear(p))safe=false;}
  if(safe)banks.push({a,b,u,v});else fallback.push([a,b]);
 }return {banks,fallback};
}
