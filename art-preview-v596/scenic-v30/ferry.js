import {ISLANDS,insideIsland,coastRadius} from './islands.js';
// Dock positions follow the irregular shore rather than fixed old map coordinates.
const ids=['donggang','xiaoliuqiu'];
const ends=ids.map(id=>ISLANDS.findIndex(i=>i.id===id));
function landing(from,to){
 const a=ISLANDS[from],b=ISLANDS[to];
 const length=Math.hypot(b.cx-a.cx,b.cz-a.cz),ux=(b.cx-a.cx)/length,uz=(b.cz-a.cz)/length;
 const edge=coastRadius(from,ux,uz);
 const point=r=>[a.cx+ux*r,a.cz+uz*r];
 return {pier:point(edge-.52),berth:point(edge*1.30+.28)};
}
const landings=[landing(ends[0],ends[1]),landing(ends[1],ends[0])];
// Use the avatar's land position, not the browsed map panel or the previous trip's label.
export function ferryGuideOrigin(x,z){
 return Number.isFinite(x)&&Number.isFinite(z)&&insideIsland(x,z,ends[1])?'xiaoliuqiu':'donggang';
}
export const FERRY_PORTS=Object.fromEntries(ids.map((id,i)=>[id,landings[i].pier]));
export const FERRY_BERTHS=Object.fromEntries(ids.map((id,i)=>[id,landings[i].berth]));
const a=FERRY_BERTHS.donggang,b=FERRY_BERTHS.xiaoliuqiu;
const outward=[a,[a[0]+(b[0]-a[0])*.32,a[1]+(b[1]-a[1])*.32+.4],[a[0]+(b[0]-a[0])*.68,a[1]+(b[1]-a[1])*.68+.45],b];
export function ferryRoute(from,to){
 if(from==='donggang'&&to==='xiaoliuqiu')return outward.map(p=>[...p]);
 if(from==='xiaoliuqiu'&&to==='donggang')return [...outward].reverse().map(p=>[...p]);
 return null;
}
export function sampleRoute(route,t){
 const lengths=route.slice(1).map((p,i)=>Math.hypot(p[0]-route[i][0],p[1]-route[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);
 let left=Math.max(0,Math.min(1,t))*total;
 for(let i=0;i<lengths.length;i++){
  if(left<=lengths[i]||i===lengths.length-1){
   const u=lengths[i]?Math.min(1,left/lengths[i]):0;
   return {x:route[i][0]+(route[i+1][0]-route[i][0])*u,z:route[i][1]+(route[i+1][1]-route[i][1])*u,heading:Math.atan2(route[i+1][0]-route[i][0],route[i+1][1]-route[i][1])};
  }
  left-=lengths[i];
 }
 return {x:route[0][0],z:route[0][1],heading:0};
}
export function maritimeViolations(route){
 const failures=[];
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/.08);
  for(let k=0;k<=n;k++){
   const t=k/n,progress=(i-1+t)/(route.length-1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   for(let j=0;j<ISLANDS.length;j++){
    if(!insideIsland(x,z,j))continue;
    failures.push({segment:i,island:ISLANDS[j].id,progress});
   }
  }
 }
 return failures;
}
