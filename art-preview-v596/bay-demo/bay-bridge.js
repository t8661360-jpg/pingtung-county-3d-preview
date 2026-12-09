// Art-blockout geometry; only the inlet and Qingzhou references are geographical.
import {terrain,waterDistance} from './lagoon-terrain.js';
const A=[-125,103], B=[91,-227], C=[22,11];
export function bridgeBlockout(segments=40){
 return Array.from({length:segments+1},(_,i)=>{
  const t=i/segments,r=1-t,e=r*r*A[0]+2*r*t*C[0]+t*t*B[0],n=r*r*A[1]+2*r*t*C[1]+t*t*B[1];
  const deckY=(1-t)*terrain(...A)+t*terrain(...B)+16*Math.sin(Math.PI*t)**2;
  return {e,n,deckY,water:waterDistance(e,n),t};
 });
}

// Recognizable cable-stayed silhouette; dimensions are illustrative, not survey data.
export function sailFrame(){
 const deck=bridgeBlockout(),p=deck[21],before=deck[20],after=deck[22];
 const de=after.e-before.e,dn=after.n-before.n,len=Math.hypot(de,dn);
 const pt=(s,h)=>({e:p.e-s*dn/len,n:p.n+s*de/len,deckY:p.deckY+h});
 const apex=pt(0,34),feet=[pt(-7.4,-.7),pt(7.4,-.7)],arms=feet.map(f=>[f,apex]);
 const stays=[14,16,18,24,26,28].flatMap((i,j)=>[-1,1].map(side=>{
  const q=deck[i], attachment={e:q.e-side*4.4*dn/len,n:q.n+side*4.4*de/len,deckY:q.deckY+.9};
  return [attachment,pt(side*.8,14+5*Math.abs(2.5-j))];
 }));
 return {arms,stays};
}

export function bridgeApproaches(){
 const b=bridgeBlockout();
 return [[b[0],b[1]],[b.at(-1),b.at(-2)]].map(([a,next])=>{
  const dx=next.e-a.e,dy=next.n-a.n,k=Math.hypot(dx,dy);
  const e=a.e-dx/k*4,n=a.n-dy/k*4,base=terrain(e,n)-.22;
  return {e,n,base,top:a.deckY+.04,heading:Math.atan2(dx,dy),water:waterDistance(e,n)};
 });
}

export function dryApproachStrips(){
 const b=bridgeBlockout();
 return [[b[0],b[1]],[b.at(-1),b.at(-2)]].map(([p,q])=>{
  const dx=p.e-q.e,dy=p.n-q.n,k=Math.hypot(dx,dy);
  return Array.from({length:9},(_,i)=>[-1,1].map(s=>{
   const w=5.2-.2*i,e=p.e+dx/k*i*4-s*dy/k*w,n=p.n+dy/k*i*4+s*dx/k*w;
   return {e,n,y:i===0?p.deckY:terrain(e,n),water:waterDistance(e,n)};
  }));
 });
}

export function bridgeWalkProfile(){
 const b=bridgeBlockout().map(p=>({e:p.e,n:p.n,y:p.deckY}));
 const [near,far]=dryApproachStrips().map(strip=>strip.slice(1).map(([l,r])=>({e:(l.e+r.e)/2,n:(l.n+r.n)/2,y:(l.y+r.y)/2})));
 return [...near.reverse(),...b,...far];
}

// Progress gate stays on the central deck, never at a shore or ferry marker.
export function canEnterAtCrest(at,total){
 return Number.isFinite(at)&&Number.isFinite(total)&&total>0&&Math.abs(at-total*.51)<=12;
}
