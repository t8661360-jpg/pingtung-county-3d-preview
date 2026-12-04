// From south of Fangliao harbor toward Fangshan, on only the west-facing arc.
// Shoreline positions are the existing dissolved county silhouette; material
// types are a stylized reading of the NLMA coastal inventory, not access data.
export const SOUTHWEST_ARC={start:578,end:702};
export const SEA_PLANE=-.73;
const mag=v=>Math.hypot(...v);
const unit=v=>{const l=mag(v)||1;return v.map(x=>x/l);};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{let q=clamp(x);return q*q*(3-2*q);};
const lerp=(a,b,t)=>a+(b-a)*t;
export function marineArc(ring,{start=SOUTHWEST_ARC.start,end=SOUTHWEST_ARC.end}={}){
 const i=ring.findIndex((b,j)=>j>0&&ring[j-1][1]<start&&b[1]>=start);
 if(i<1)return [];
 const k=ring.findIndex((b,j)=>j>=i&&ring[j-1][1]<end&&b[1]>=end);
 if(k<i)return [];
 const cut=(a,b,y)=>[lerp(a[0],b[0],(y-a[1])/(b[1]-a[1])),y];
 return [cut(ring[i-1],ring[i],start),...ring.slice(i,k),cut(ring[k-1],ring[k],end)].filter((p,j,all)=>j===0||mag([p[0]-all[j-1][0],p[1]-all[j-1][1]])>1e-6);
}
export function shoreSlices(ring,mapToWorld,{spacing=.46,mouths=[]}={}){
 const path=marineArc(ring).map(p=>mapToWorld(...p));
 const dense=[];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(mag([b[0]-a[0],b[1]-a[1]])/spacing));
  for(let j=0;j<n;j++)dense.push([lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)]);
 }
 if(path.length)dense.push(path.at(-1));
 let d=0;
 return dense.map((p,i)=>{
  const prev=dense[Math.max(0,i-3)],next=dense[Math.min(i+3,dense.length-1)];
  if(i)d+=mag([p[0]-dense[i-1][0],p[1]-dense[i-1][1]]);
  const normal=unit([prev[1]-next[1],next[0]-prev[0]]);
  const seam=smooth(i/9)*smooth((dense.length-1-i)/9);
  const gap=mouths.reduce((f,{at,radius})=>Math.min(f,smooth((mag([p[0]-at[0],p[1]-at[1]])-radius)/1.85)),1);
  const ends=seam*gap;
  const relief=1+.1*Math.cos(d*.21)+.08*Math.sin(d*.69);
  const layout=[
   // Offsets are game units along the local shore normal, not chart depths.
   [-.16,.012,'bank'],[.07,.003,'dry'],[.56,-.035,'gravel'],
   [1.02,-.18,'gravel'],[1.76,-.42,'wet'],[2.70,-.68,'swash'],
   [3.7,-.76,'submerged'],[4.6,-.82,'submerged'],
  ];
  const bands=layout.map(([r,y,kind])=>{const s=r*(r<=0?1:ends*relief);return {x:p[0]+normal[0]*s,z:p[1]+normal[1]*s,y:lerp(-.1,y,ends),kind};});
  return {p,d,normal,ends,gap,bands};
 });
}

// Shore fades at the sheltered water edge and longitudinally at each mouth.
// These weights affect only rendered color, never walkable ground or water depth.
export function shoreOpacity(band,mouthWeight){
 const transverse=[.62,1,1,1,.91,.54,.03,0][band]??0;
 return transverse*Math.pow(clamp(mouthWeight),1.45);
}
