import {LAGOON_LL} from './waterfront-v524-data.js?v=v524';
import {alignLagoon,BRIDGE_FOOTPRINT,BRIDGE_CENTER,MOUTH_LL} from './dapeng-v530-source.js?v=v596-round';
// Reprojected, generalized outline traced from the National Land Surveying and
// Mapping Center's EMAP; aligns the one navigable opening with the real bridge.
export const BAY_SOURCE={west:120.433,north:22.474,east:120.517,south:22.414,width:1176,height:840};
const LL=([x,y])=>[BAY_SOURCE.west+x*(BAY_SOURCE.east-BAY_SOURCE.west)/BAY_SOURCE.width,BAY_SOURCE.north-y*(BAY_SOURCE.north-BAY_SOURCE.south)/BAY_SOURCE.height];
const bank=[
 [239,389],[249,380],[265,370],[278,361],[300,340],[321,325],[342,315],[360,306],
 [346,284],[355,268],[374,250],[390,250],[420,260],[460,269],[509,277],[548,282],
 [573,264],[610,274],[642,282],[652,300],[651,338],[656,351],[681,352],[722,348],
 [731,350],[729,375],[726,396],[738,411],[764,422],[790,437],[782,450],
 [772,474],[769,493],[755,516],[761,530],[736,554],[713,570],[675,555],
 [679,539],[639,530],[622,522],[611,513],[574,506],[546,497],[518,475],
 [495,467],[468,450],[434,429],[441,409],[414,382],[397,374],[379,365],[368,346],
 [349,341],[332,345],[313,359],[298,377],[278,395],[263,408],[238,408]
];
const bridge=[[288,340],[294,345],[301,352],[313,363],[322,369]];
export const BAY_GPS_CENTER=LL([527,392]);
export const BAY_GPS_BRIDGE=BRIDGE_CENTER;
export const BAY_GPS_OUTLINE=alignLagoon(LAGOON_LL);
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const closeSmooth=pts=>pts.flatMap((a,i)=>{const b=pts[(i+1)%pts.length];return [mix(a,b,.16),mix(a,b,.84)];});
const contains=(a,x,z)=>{let inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){
 const p=a[i],q=a[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])inside=!inside;
}return inside;};
const segdist=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],n=x*x+z*z,t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/n));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*z);};
export function dapengLagoon(geo){
 const outline=BAY_GPS_OUTLINE.map(p=>geo(...p)),deck=BAY_GPS_BRIDGE.map(p=>geo(...p)),footprint=BRIDGE_FOOTPRINT.map(p=>geo(...p)),mouth=MOUTH_LL.map(p=>geo(...p)),center=geo(...BAY_GPS_CENTER);
 const bounds=[Math.min(...outline.map(p=>p[0])),Math.min(...outline.map(p=>p[1])),Math.max(...outline.map(p=>p[0])),Math.max(...outline.map(p=>p[1]))];
 const water=(x,z)=>x>=bounds[0]&&x<=bounds[2]&&z>=bounds[1]&&z<=bounds[3]&&contains(outline,x,z);
 // Walking uses the source bridge footprint plus a small tolerance,
 // not an artificial wide ramp across the lagoon. Grade remains illustrative.
 const withinDeck=(x,z)=>contains(footprint,x,z)||deck.slice(1).some((b,i)=>segdist([x,z],deck[i],b)<.075);
 const prefix=[0];for(let i=1;i<deck.length;i++)prefix.push(prefix.at(-1)+Math.hypot(deck[i][0]-deck[i-1][0],deck[i][1]-deck[i-1][1]));
 const gradeAt=(x,z)=>{
  let best=Infinity,at=0;
  for(let i=1;i<deck.length;i++){
   const a=deck[i-1],b=deck[i],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(n||1))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
   if(d<best){best=d;at=prefix[i-1]+Math.sqrt(n)*t;}
  }
  return .10+.64*Math.sin(Math.PI*at/prefix.at(-1))**1.25;
 };
 const deckY=(x,z)=>withinDeck(x,z)?gradeAt(x,z):0;
 return {outline,deck,footprint,mouth,center,bounds,water,withinDeck,gradeAt,deckY,oceanMouth:mouth[0].map((x,i)=>(x+mouth[1][i])/2),promenade:geo(...LL([335,374]))};
}
