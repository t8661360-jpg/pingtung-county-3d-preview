import {roundRoute,densifyRoute} from './route-rounded-corners.js';
// Positions and the portion visible under the high railway were checked against
// NLSC EMAP; these are handcrafted game widths, not a source water polygon.
export const RIVER_NODE_POSITIONS=Object.freeze([[120.502083,22.541525],[120.503333,22.544225],[120.505417,22.5467],[120.506417,22.549025],[120.506417,22.55135],[120.507167,22.55465],[120.508833,22.556825],[120.512083,22.557575],[120.514583,22.55765],[120.51725,22.55825],[120.519417,22.558325],[120.521417,22.561025],[120.52375,22.5641],[120.525417,22.5647],[120.5275,22.565],[120.5295,22.565525],[120.531417,22.56515],[120.532833,22.564475],[120.534667,22.564475],[120.53756,22.56416],[120.539417,22.564175],[120.541167,22.564775],[120.543167,22.56545],[120.544417,22.56725],[120.545583,22.569125],[120.547417,22.571],[120.549333,22.572275],[120.551167,22.574],[120.552667,22.57595],[120.5525,22.577375],[120.55125,22.578875],[120.551917,22.580675],[120.553083,22.582175],[120.554833,22.581875],[120.556333,22.5812],[120.5585,22.580075],[120.56075,22.57925],[120.5635,22.579775],[120.5655,22.58045],[120.566833,22.581425],[120.566167,22.582925],[120.564333,22.584125],[120.563,22.585325],[120.562583,22.586975],[120.564167,22.588025],[120.566333,22.5884],[120.569333,22.588175],[120.57175,22.5878],[120.574167,22.586975],[120.576667,22.58585]]);
export const DONGGANG_RAIL_CROSSING=[120.53756,22.56416];
const smooth=r=>r*r*(3-2*r);
export function makeDonggangMidRiver(project){
 const base=RIVER_NODE_POSITIONS.map(p=>project(...p)),center=project(...DONGGANG_RAIL_CROSSING);
 const points=densifyRoute(roundRoute(base,{radius:.32,keep:[center]}),.17);let lengths=[0];
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const total=lengths.at(-1);
 const taper=t=>smooth(Math.max(0,Math.min(1,t/.032,(1-t)/.032)));
 function halfWidth(distance){const f=distance/total;return taper(f)*(.34+.08*Math.sin(f*Math.PI*2)+.07*Math.sin(f*Math.PI*3)**2);}
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minZ=Math.min(...points.map(p=>p[1])),maxZ=Math.max(...points.map(p=>p[1]));
 function sample(x,z,buffer=0){
  if(x<minX-.55-buffer||x>maxX+.55+buffer||z<minZ-.55-buffer||z>maxZ+.55+buffer)return false;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],u=b[0]-a[0],v=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));
   const dist=Math.hypot(x-a[0]-q*u,z-a[1]-q*v);
   if(dist<halfWidth(lengths[i-1]+q*(lengths[i]-lengths[i-1]))+buffer)return true;
  }
  return false;
 }
 return {points,lengths,center,halfWidth,sample};
}
