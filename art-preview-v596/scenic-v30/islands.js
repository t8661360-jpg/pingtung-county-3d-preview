import {DAWU_ISLAND,dawuCliff} from './dawu-terrain.js';
/* Artistic district-inspired silhouettes; NOT official township boundary GIS polygons.
   Single source of truth for island geometry and walkable bridge network. */
export const LEGACY_CENTER_SCALE=1.58,LEGACY_RADIUS_SCALE=1.18;
// Independent center/size transforms over the published Green Coast expansion.
// Keeping indices stable preserves saves, ferry mapping, bridge IDs and stops.
export const WORLD_CENTER_SCALE=2.62,WORLD_PLAYABLE_RADIUS_SCALE=1.80;
const LEGACY_ISLANDS=[
 {id:'yanpu',name:'鹽埔',cx:-5.3,cz:-11.5,rx:3.75,rz:3.55,outline:[1,.96,1.07,.92,1.04,.89,1.07,.95,1.02,.91,1.05,.97]},
 {id:'pingtung',name:'屏東',cx:-7.45,cz:-2.8,rx:3.85,rz:3.5,outline:[1.03,.99,.92,.95,1.07,1.06,.94,.93,1.04,.96,1.06,.97]},
 {id:'neipu',name:'內埔',cx:5.3,cz:-11.5,rx:3.55,rz:3.75,outline:[1.05,1.06,.98,.92,.9,.98,1.05,.98,.94,1.07,1.02,.96]},
 {id:'donggang',name:'東港',cx:-5.3,cz:5.9,rx:3.9,rz:3.55,outline:[1.05,.98,.92,1.06,1.02,.96,.9,1.08,.95,1.02,1.08,.93]},
 {id:'chaozhou',name:'潮州',cx:7.45,cz:-2.8,rx:3.6,rz:3.75,outline:[.97,1.06,1.08,.92,.94,1.07,.99,.91,1.02,1.05,.95,1.04]},
 {id:'fangliao',name:'枋寮',cx:7.45,cz:8.8,rx:3.65,rz:3.8,outline:[1.02,.93,1.06,.96,.92,1.03,1.09,.95,.91,1.04,1.07,.94]},
 {id:'hengchun',name:'恆春',cx:16.3,cz:10.3,rx:3.7,rz:3.9,outline:[.93,1.04,1.08,.97,1.05,.9,.97,1.09,1.03,.92,.97,1.06]},
 {id:'jiuru',name:'九如',cx:-13.2,cz:-11.5,rx:2.65,rz:2.75,outline:[1.02,.95,1.07,.94,1.06,.91,1.03,.97,1.04,.96,1.02,.98]},
 {id:'zhutian',name:'竹田',cx:0,cz:-2.8,rx:2.35,rz:2.75,outline:[.98,1.07,.95,1.03,.92,1.04,.98,1.06,.94,1.02,1.01,.96]},
 {id:'xiaoliuqiu',name:'小琉球',cx:-15.1,cz:8.4,rx:2.4,rz:2.7,outline:[1.02,1.06,.96,.9,1.07,1.04,.94,.91,1.05,1.03,.94,.99]}
];
const RAIL_ISLANDS=[
 {id:'linluo',name:'麟洛',cx:-4.55,cz:-10.15,rx:2.65,rz:2.40,outline:[1.01,.94,1.05,1.01,1.04,.97,1.02,.95,1.08,.95,1.04,.93]},
 {id:'kanding',name:'崁頂',cx:21.1,cz:-3.8,rx:2.72,rz:2.60,outline:[.98,1.05,1.01,.92,1.03,1.04,.94,1.05,.96,1.06,.98,.91]},
 {id:'nanzhou',name:'南州',cx:24.35,cz:3.7,rx:2.85,rz:2.55,outline:[1.02,.97,1.04,1.03,.91,1.04,.98,1.05,.91,1.05,.94,1.04]},
 {id:'linbian',name:'林邊',cx:17.35,cz:6.05,rx:2.80,rz:2.68,outline:[1.01,.94,1.04,.95,1.07,.94,1.02,.96,1.03,1.02,.98,.96]}
];
const PUBLISHED_ISLANDS=[...LEGACY_ISLANDS.map(({cx,cz,rx,rz,...island})=>({...island,cx:cx*LEGACY_CENTER_SCALE,cz:cz*LEGACY_CENTER_SCALE,rx:rx*LEGACY_RADIUS_SCALE,rz:rz*LEGACY_RADIUS_SCALE})),...RAIL_ISLANDS];
export const ISLANDS=PUBLISHED_ISLANDS.map(({cx,cz,rx,rz,...island})=>({...island,cx:cx*WORLD_CENTER_SCALE,cz:cz*WORLD_CENTER_SCALE,rx:rx*WORLD_PLAYABLE_RADIUS_SCALE,rz:rz*WORLD_PLAYABLE_RADIUS_SCALE})).concat(DAWU_ISLAND);
// Scenic-only coastal ecological vignette. Not included in walkable islands or rail.
const JIADONG_PRIOR={id:'jiadong',name:'佳冬鄉海岸',cx:-1.26,cz:21.01,rx:2.13,rz:1.54,outline:[.98,1.05,1.01,.92,1.03,1.04,.94,1.05,.96,1.06,.98,.91]};
export const JIADONG_SCENIC_COAST={...JIADONG_PRIOR,cx:JIADONG_PRIOR.cx*WORLD_CENTER_SCALE,cz:JIADONG_PRIOR.cz*WORLD_CENTER_SCALE,
 rx:JIADONG_PRIOR.rx*WORLD_PLAYABLE_RADIUS_SCALE,rz:JIADONG_PRIOR.rz*WORLD_PLAYABLE_RADIUS_SCALE};
// Keep Donggang linked via Pingtung; omit redundant Donggang-Fangliao bridge
// that would bisect the scenic triangular railway and clutter the water.
export const BRIDGES=[[0,1],[0,2],[1,3],[2,4],[1,8],[8,4],[4,5],[5,6],[0,7],[1,10],[10,8],[4,11],[11,12],[12,13],[13,5],[2,14]];
export function coastPoints(i,steps=48,scale=1){return coastPointsForIsland(ISLANDS[i],steps,scale)}
export function coastPointsForIsland(a,steps=48,scale=1){const p=[];for(let k=0;k<steps;k++){const t=k*Math.PI*2/steps,u=t/(Math.PI*2)*a.outline.length,j=Math.floor(u),f=u-j;const n=a.outline.length,at=d=>a.outline[(j+d+n)%n];const r=.5*((2*at(0))+(-at(-1)+at(1))*f+(2*at(-1)-5*at(0)+4*at(1)-at(2))*f*f+(-at(-1)+3*at(0)-3*at(1)+at(2))*f*f*f);p.push([Math.cos(t)*a.rx*r*scale,Math.sin(t)*a.rz*r*scale])}return p}
const shoreline48=ISLANDS.map((_,i)=>coastPoints(i,48,.98));
const shoreline96=ISLANDS.map((_,i)=>coastPoints(i,96,.98));
const bridgeCache=new Map();
export function insideIsland(x,z,index){const a=ISLANDS[index],p=shoreline48[index];let yes=false;const px=x-a.cx,pz=z-a.cz;for(let i=0,j=p.length-1;i<p.length;j=i++){const xi=p[i][0],zi=p[i][1],xj=p[j][0],zj=p[j][1];if(((zi>pz)!==(zj>pz))&&(px<(xj-xi)*(pz-zi)/(zj-zi)+xi))yes=!yes}return yes}
// Ray-cast each bridge axis against the actual irregular coastline, not an ellipse.
export function coastRadius(index,ux,uz){
 const points=shoreline96[index];let nearest=Infinity;
 for(let i=0;i<points.length;i++){
  const [ax,az]=points[i],[bx,bz]=points[(i+1)%points.length];
  const vx=bx-ax,vz=bz-az,det=ux*vz-uz*vx;
  if(Math.abs(det)<1e-9)continue;
  const t=(ax*vz-az*vx)/det;
  const u=(ax*uz-az*ux)/det;
  if(t>=0&&u>=-1e-7&&u<=1+1e-7)nearest=Math.min(nearest,t);
 }
 if(!Number.isFinite(nearest))throw Error('Cannot intersect coastline '+index);
 return nearest;
}
export function bridgeSegment(ia,ib){
 const key=ia+':'+ib;if(bridgeCache.has(key))return bridgeCache.get(key);
 const a=ISLANDS[ia],b=ISLANDS[ib],dx=b.cx-a.cx,dz=b.cz-a.cz,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
 const ra=coastRadius(ia,ux,uz),rb=coastRadius(ib,-ux,-uz),overlap=.42;
 const result={ax:a.cx+ux*(ra-overlap),az:a.cz+uz*(ra-overlap),bx:b.cx-ux*(rb-overlap),bz:b.cz-uz*(rb-overlap)};bridgeCache.set(key,result);return result;
}
// Decorative lagoon on Donggang: only its elevated scenic bridge is walkable.
export function insideDonggangLagoon(x,z){
 const d=ISLANDS.find(a=>a.id==='donggang'),px=x-(d.cx+1.95),pz=z-(d.cz-1.58);
 return (px/1.1)**2+(pz/.73)**2<1;
}
export function onDonggangScenicBridge(x,z){
 const d=ISLANDS.find(a=>a.id==='donggang'),px=x-(d.cx+1.95),pz=z-(d.cz-1.58);
 return Math.abs(px)<=1.27&&Math.abs(pz)<.25;
}
export function walkable(x,z){if(dawuCliff(x,z))return false;if(onDonggangScenicBridge(x,z))return true;if(insideDonggangLagoon(x,z))return false;if(ISLANDS.some((_,i)=>insideIsland(x,z,i)))return true;for(const [a,b] of BRIDGES){const s=bridgeSegment(a,b),dx=s.bx-s.ax,dz=s.bz-s.az,l2=dx*dx+dz*dz;const t=Math.max(0,Math.min(1,((x-s.ax)*dx+(z-s.az)*dz)/l2));if(Math.hypot(x-(s.ax+t*dx),z-(s.az+t*dz))<.36)return true}return false}
