import {SEA_LL,RIVER_LL,BRIDGES_LL,BREAKWATERS_LL,PIERS_LL,MARKET_LL} from './waterfront-v524-data.js?v=v524';
export const inside=(r,x,z)=>{let v=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;};
const shape=ring=>({ring,bounds:[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))]});
export const inShape=({ring,bounds:[a,b,c,d]},x,z)=>x>=a&&x<=c&&z>=b&&z<=d&&inside(ring,x,z);
const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz;if(n<1e-12)return Math.hypot(p[0]-a[0],p[1]-a[1]);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/n));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
export function waterfrontModel(geo){
 const project=r=>r.map(p=>geo(...p)),sea=shape(project(SEA_LL)),river=shape(project(RIVER_LL)),bridges=BRIDGES_LL.map(b=>({...b,line:project(b.line)}));
 const water=(x,z)=>inShape(sea,x,z)||inShape(river,x,z);
 const bridgeY=(x,z)=>{let d=Infinity;for(const b of bridges)for(let i=1;i<b.line.length;i++)d=Math.min(d,dist([x,z],b.line[i-1],b.line[i]));return d<.075?.14:0;};
 return {sea,river,water,bridgeY,bridges,coast:sea.ring.slice(2).concat([sea.ring[0]]),breakwaters:BREAKWATERS_LL.map(project),piers:PIERS_LL.map(project),market:project(MARKET_LL)};
}
