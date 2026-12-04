import {distanceToRoute} from './county-world-model.js';
const ease=(t)=>{const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v);};
/** Rendered widths shrink around verified parallel centerlines. Not a stake-out map. */
export function southCorridorWidths(geo,rail,road){
 const north=geo(120.62,22.338)[1],south=geo(120.65,22.255)[1];
 const innerN=geo(120.62,22.330)[1],innerS=geo(120.65,22.262)[1];
 const part=p=>p[1]>=north-2&&p[1]<=south+2;
 const rr=rail.filter(part),rd=road.filter(part);
 const edge=z=>ease((z-north)/(innerN-north))*(1-ease((z-innerS)/(south-innerS)));
 function at(p,other,ratio){
  const w=edge(p[1]);if(w<.00001||other.length<2)return 1;
  const d=distanceToRoute(p,other);
  return 1+(Math.max(.065,Math.min(1,d*ratio))-1)*w;
 }
 return {road:p=>at(p,rr,.60),rail:p=>at(p,rd,.64),start:north,end:south};
}
