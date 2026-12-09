import {distanceToRoute} from './county-world-model.js';
const ease=(t)=>{const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v);};
/** Rendered widths shrink around verified parallel centerlines. Not a stake-out map. */
export function southCorridorWidths(geo,rail,road){
 const north=geo(120.62,22.338)[1],south=geo(120.65,22.255)[1];
 const innerN=geo(120.62,22.330)[1],innerS=geo(120.65,22.262)[1];
 // Retain real adjacent segments crossing the latitude band. A vertex-only
 // filter can drop long crossings or invent chords between separate re-entries.
 const segments=points=>points.slice(1).map((b,i)=>[points[i],b]).filter(([a,b])=>Math.max(a[1],b[1])>=north-2&&Math.min(a[1],b[1])<=south+2);
 const rr=segments(rail),rd=segments(road);
 const edge=z=>ease((z-north)/(innerN-north))*(1-ease((z-innerS)/(south-innerS)));
 function at(p,other,ratio){
  const w=edge(p[1]);if(w<.00001||!other.length)return 1;
  const d=other.reduce((best,line)=>Math.min(best,distanceToRoute(p,line)),Infinity);
  return 1+(Math.max(.065,Math.min(1,d*ratio))-1)*w;
 }
 return {road:p=>at(p,rr,.60),rail:p=>at(p,rd,.64),start:north,end:south};
}
