import {validRing,inRing,segmentDistance,ringDistance,exactCellCover} from './footprint-support-v566.js';
// Existing decorative vessel slots are not surveyed vessel coordinates. Preserve anchor and record bounded berth adjustment.
export function hullFootprint(points){
 if(!Array.isArray(points)||points.length<3||!points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
 const p=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]).filter((a,i,s)=>i===0||a[0]!==s[i-1][0]||a[1]!==s[i-1][1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const half=q=>{const h=[];for(const a of q){while(h.length>=2&&cross(h.at(-2),h.at(-1),a)<=1e-12)h.pop();h.push(a);}return h;};
 const a=half(p),b=half([...p].reverse()),ring=[...a.slice(0,-1),...b.slice(0,-1)];return ring.length>=3?ring:null;
}
export function fitDecorativeBerth({point,heading,bounds,localRing,waterRing,waterAt,surfaceAt,obstacles=[],maxOffset=.09}){
 const fail=(reason,attempts)=>({placed:false,point:point?.slice(),anchor:point?.slice(),reason,attempts});
 if(!validRing(localRing)||!validRing(waterRing)||!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||!Number.isFinite(heading)||!Number.isFinite(maxOffset)||maxOffset<0||maxOffset>.09||!Array.isArray(obstacles)||obstacles.some(r=>!validRing(r))||!bounds?.min?.every(Number.isFinite)||!bounds?.max?.every(Number.isFinite)||bounds.min.length!==3||bounds.max.length!==3||!bounds.min.every((x,i)=>x<bounds.max[i]))return fail('invalid-berth-geometry',0);
 const candidates=[point];
 for(let d=.015;d<=maxOffset+1e-9;d+=.015)for(let j=0;j<16;j++){const a=j*Math.PI/8;candidates.push([point[0]+d*Math.cos(a),point[1]+d*Math.sin(a)]);}
 const cs=Math.cos(heading),sn=Math.sin(heading),shore=waterRing.map((p,i)=>[p,waterRing[(i+1)%waterRing.length]]);
 let attempts=0,shoreRejected=0,obstacleRejected=0,supportRejected=0;
 for(const p of candidates)for(const scale of [.62,.56,.50,.44,.38]){
  attempts++;
  const ring=localRing.map(([u,v])=>[p[0]+scale*(u*cs+v*sn),p[1]+scale*(-u*sn+v*cs)]);
  if(!ring.every(q=>inRing(q,waterRing))||ring.some((q,i)=>shore.some(([a,b])=>segmentDistance(q,ring[(i+1)%ring.length],a,b)<.0015))){shoreRejected++;continue;}
  if(obstacles.some(r=>ringDistance(ring,r)<.002)){obstacleRejected++;continue;}
  let low=Infinity,high=-Infinity,samples=0;
  const c=exactCellCover(ring,(x,z,r)=>{for(let i=0;i<9;i++){const a=i*Math.PI/4,X=i===8?x:x+r*Math.cos(a),Z=i===8?z:z+r*Math.sin(a),h=surfaceAt(X,Z);if(!Number.isFinite(h))return false;low=Math.min(low,h);high=Math.max(high,h);samples++;}return true;},{step:.012,margin:.001,budget:4096});
  if(!c.ok||samples===0||high-low>.004||!waterAt(...p)){supportRejected++;continue;}
  const immersion=.012*scale/.62,bottom=(low+high)/2-immersion,y=bottom-bounds.min[1]*scale,top=y+bounds.max[1]*scale;
  if(!(top>high+.004&&low-bottom>.003)){supportRejected++;continue;}
  const offset=Math.hypot(p[0]-point[0],p[1]-point[1]);
  return {placed:true,point:p.slice(),anchor:point.slice(),heading,scale,y,ring,low,high,bottom,top,immersionMin:low-bottom,immersionMax:high-bottom,samples,cells:c.samples,offset,attempts,shoreRejected,obstacleRejected,supportRejected,mode:'rendered-water-triangle-hull-envelope',clearanceMode:'actual-projected-mesh-convex-envelope',illustrativeBerth:true};
 }
 return {...fail('no-safe-decorative-berth',attempts),shoreRejected,obstacleRejected,supportRejected};
}
