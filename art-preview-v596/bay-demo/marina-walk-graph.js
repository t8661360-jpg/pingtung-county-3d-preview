import {marinaWalkProfile} from './bay-marina.js';
import {trailMovement} from './bay-trail.js';
// The rendered T-shaped dock is a scene model, not a surveyed walking route.
export const dockWings=Object.freeze({halfWidth:36.5,halfDepth:3.5,walkInset:1.6});
export function marinaWalkGraph(g){
 const main=trailMovement(marinaWalkProfile(g),{useProfile:true,pickRadius:g.width*.5});
 const junction=main.pick(g.e,g.cantilever),arm=dockWings.halfWidth-dockWings.walkInset;
 const west=main.length+40,east=west+arm+40;
 const loc=d=>d>=east?{branch:1,x:Math.min(arm,d-east)}:d>=west?{branch:-1,x:Math.min(arm,d-west)}:{branch:0,x:Math.max(0,Math.min(d,main.length))};
 const encode=(b,x)=>b<0?west+x:b>0?east+x:x;
 function point(d){
  const {branch,x}=loc(d);
  return branch?{e:g.e+branch*x,n:g.cantilever,y:g.deck}:main.point(x);
 }
 function pick(e,n){
  const dx=e-g.e,dy=n-g.cantilever;
  if(Math.abs(dx)>g.width*.5&&Math.abs(dx)<=dockWings.halfWidth&&Math.abs(dy)<dockWings.halfDepth-.12)return encode(Math.sign(dx),Math.min(arm,Math.abs(dx)));
  return main.pick(e,n);
 }
 function segments(from,to){
  const a=loc(from),b=loc(to);
  if(a.branch===b.branch)return [{b:a.branch,a:a.x,z:b.x}];
  return [{b:a.branch,a:a.x,z:a.branch?0:junction},{b:b.branch,a:b.branch?0:junction,z:b.x}];
 }
 function peek(from,to,metres){
  if(from===to||metres<=0)return from;
  for(const {b,a,z} of segments(from,to)){
   const span=Math.abs(z-a);
   if(metres<span)return encode(b,a+Math.sign(z-a)*metres);
   metres-=span;
  }
  return to;
 }
 return {length:main.length,junction,point,pick,peek,step:(at,goal,secs)=>peek(at,goal,Math.max(0,Math.min(1,secs))*1.4)};
}
