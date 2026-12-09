// V5.48: independent cartographic symbols; no new travel topology.
const valid=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
export function routeSymbolSegments(paths,{dash=0,gap=0}={}){
 const segments=[],dashed=Number.isFinite(dash)&&Number.isFinite(gap)&&dash>0&&gap>0;
 for(const path of paths){
  let distance=0;
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   if(!valid(a)||!valid(b)){distance=0;continue;}
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<1e-7)continue;
   if(!dashed){segments.push([a,b]);continue;}
   const period=dash+gap;
   for(let j=Math.floor(distance/period);j*period<distance+length;j++){
    const u=Math.max(distance,j*period),v=Math.min(distance+length,j*period+dash);
    if(v-u>1e-7){const t=(u-distance)/length,s=(v-distance)/length;segments.push([[a[0]+dx*t,a[1]+dz*t],[a[0]+dx*s,a[1]+dz*s]]);}
   }
   distance+=length;
  }
 }
 return segments;
}
export function viewportPixelRatio(width,height,dpr,mobile){
 const pixels=Math.max(1,width*height),cap=mobile?1.2:1.62,budget=mobile?1400000:3200000;
 const limit=Math.min(cap,Math.max(.25,Number.isFinite(dpr)?dpr:1),Math.sqrt(budget/pixels));
 return Math.max(.05,Math.floor(limit*20+1e-9)/20);
}
export const cameraNear=overview=>overview?2.5:.2;
