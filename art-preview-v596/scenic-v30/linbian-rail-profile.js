import {sampleRoute} from './county-world-model.js';

const keyed=p=>p.map(v=>v.toFixed(6)).join(',');
const smooth=(a,b,x)=>{const y=Math.min(1,Math.max(0,(x-a)/(b-a)));return y*y*(3-2*y);};
// Horizontal spine comes from official data. Heights are deliberately
// exaggerated for legibility and do not describe engineering clearances.
export function buildLinbianRailProfile(route,spec){
 const idx=new Map(route.points.map((p,i)=>[keyed(p),i]));
 let walk=0;const m=[0];
 for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i];walk+=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push(walk);}
 const pos=p=>m[idx.get(keyed(p))];
 const from=pos(spec.centerline[0]),to=pos(spec.centerline.at(-1)),station=pos(spec.station),
  riverStart=pos(spec.river[0]),riverEnd=pos(spec.river[1]),len=to-from;
 if(![from,to,station,riverStart,riverEnd].every(Number.isFinite)||!(from<station&&station<riverStart&&riverStart<riverEnd&&riverEnd<to))throw Error('林邊線型缺少正式圖資接點');
 // Approximate part corresponding to documented southern 鎮安 approach and
 // northern 佳冬 end, based on section length rather than a real 3D survey.
 const rampStart=from+len*.115,rampTop=from+len*.266,rampDown=Math.min(to-len*.29,riverEnd+len*.03),
       rampEnd=to-len*.125;
 // V5.96 proportion pass (was 1.38); all crossed roads are at grade.
 const height=s=>.66*smooth(rampStart,rampTop,s)*(1-smooth(rampDown,rampEnd,s));
 const section=(d)=>{const p=sampleRoute(route,d);return p?{...p,rise:height(d)}:null;};
 return {from,to,station,riverStart,riverEnd,rampStart,rampTop,rampDown,rampEnd,height,section};
}
