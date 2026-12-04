import {ANCHORS,terrain} from './lagoon-terrain.js';
// The official site confirms the marina use; form here is a stylized study, not a survey.
export function sailingMarina(){
  const [e,n]=ANCHORS.sailingHarbor,start=n+33,end=n+140,rampEnd=n+76,width=8;
  const deck=.20/ .065,root=terrain(e,start),cantilever=n+118;
  const posts=[];
  const add=(e,n)=>posts.push({e,n,bottom:terrain(e,n)-.25,top:deck});
  for(let y=rampEnd;y<=end;y+=12){add(e-width*.35,y);add(e+width*.35,y);}
  for(const x of [-32,-20,20,32])add(e+x,cantilever);
  return {e,start,end,rampEnd,width,deck,root,cantilever,posts};
}

// One test corridor along the actual rendered dock center line; not a ferry route.
// A short, dry pedestrian approach, curved toward the harbor hut rather than
// starting the visitor on raised boards. Not a surveyed approach road.
export function marinaApproach(g=sailingMarina()){
 return Array.from({length:13},(_,i)=>{
  const t=i/12,e=g.e+12*(1-t)*(1-t),n=g.start-30+30*t;
  return {e,n,y:terrain(e,n)+.015,width:g.width*(1+.6*(1-t)*(1-t))};
 });
}
export function marinaWalkProfile(g=sailingMarina()){
 return [
  ...marinaApproach(g),
  {e:g.e,n:g.rampEnd,y:g.deck},
  {e:g.e,n:g.end-1,y:g.deck}
 ];
}

// Stylized navigation rails for the elevated spine. Leave openings to each wing.
export function marinaRails(g=sailingMarina()){
 const x=g.width*.5-.45, y=g.deck+1.05;
 const segments=[];
 for(const side of [-1,1]){
  for(const [a,b] of [[g.rampEnd,g.cantilever-4.1],[g.cantilever+4.1,g.end-.35]]){
   const count=Math.max(1,Math.ceil((b-a)/5));
   const posts=Array.from({length:count+1},(_,i)=>a+(b-a)*i/count);
   segments.push({e:g.e+side*x,start:a,end:b,posts,y,base:g.deck});
  }
 }
 return segments;
}

// Keep the sea-facing edge readable without walling off either side of the cross-dock.
export function marinaEndRail(g=sailingMarina()){
 const offset=g.width*.5-.45;
 return {start:g.e-offset,end:g.e+offset,n:g.end-.35,y:g.deck+1.05,base:g.deck,
         posts:[g.e-offset,g.e,g.e+offset]};
}
