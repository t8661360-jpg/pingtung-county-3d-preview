import {terrain,waterDistance} from './lagoon-terrain.js';
import {trailMovement} from './bay-trail.js';
import {sailingMarina,marinaWalkProfile} from './bay-marina.js';
export function makeVerge(){
 const tr=trailMovement(), plants=[];
 for(let i=0;i<28;i++){
  const d=20+i*14.1,t=tr.point(d),s=tr.point(d+6);
  const e=s.e-t.e,n=s.n-t.n,k=Math.hypot(e,n);
  for(const side of [-1,1]){
   const type=(i+(side===1?2:0))%5;
   const radius=type===0?8:type===3?6:3.3;
   const width=19+((i*23+side*13+104)%18);
   const x=t.e-side*width*n/k,y=t.n+side*width*e/k;
   // Keep the entire crown outside the path, not just its trunk.
   if(tr.pick(x,y)!==null||waterDistance(x,y)<Math.max(40,radius+25))continue;
   if(plants.some(p=>Math.hypot(p.e-x,p.n-y)<(p.radius+radius)*1.35))continue;
   plants.push({e:x,n:y,height:terrain(x,y),radius,type,scale:.82+(i%6)*.052});
  }
 }
 return plants;
}

// Decorative coastal vegetation on dry ground, not a claim of recorded species.
// The complete footprint is kept outside the hut, plaza and traffic routes.
export function marinaVerge(g=sailingMarina()){
 const path=trailMovement(marinaWalkProfile(g),{pickRadius:9}), shore=trailMovement(),out=[];
 const hut={e:g.e+16,n:g.start-16};
 for(const [e,n,type,radius] of [[-26,-13,0,7],[-17,-20,3,6],[-18,-31,1,4],[-10,-38,2,4],[-21,-3,2,4],[3,-45,1,4],[23,-49,3,6],[31,-35,1,4],[36,-23,0,7],[35,-5,2,4],[-23,-42,4,4],[30,-59,4,4]]){
  const x=g.e+e,y=g.start+n, border=radius+3;
  const samples=Array.from({length:20},(_,i)=>[x+border*Math.cos(i*Math.PI/10),y+border*Math.sin(i*Math.PI/10)]);
  samples.push([x,y]);
  if(samples.some(([e,n])=>Math.abs(e-hut.e)<11&&Math.abs(n-hut.n)<7||waterDistance(e,n)<40||path.pick(e,n)!==null||shore.pick(e,n)!==null))continue;
  out.push({e:x,n:y,height:terrain(x,y),radius,type,scale:1});
 }
 return out;
}
