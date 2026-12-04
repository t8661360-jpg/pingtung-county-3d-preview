import {distanceToRoute} from './county-world-model.js';
export const FANG_LIAO_STATION=Object.freeze({
 name:'枋寮車站站房',
 title:'屏東線與南迴線交會',
 source:'https://tip.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5120',
 photoReference:'https://tip.railway.gov.tw/tra-tip-web/tip/file/f8afa555-1824-4fde-acc5-d381ffef36b6#page=6'
});
const localRect=[-1.60,1.60,-.60,.65];
export function fangliaoFrontage(platform,routes,onLand,heightAt=()=>0){
 if(!platform)return null;
 const n=platform.across[0]<0?platform.across:platform.across.map(x=>-x);
 const along=[n[1],-n[0]];
 for(const size of [.57,.53,.51,.47]){
  for(const setback of [1.64,1.71,1.78,1.86,2.02]){
   for(const shift of [0,-.20,.20,-.40,.40,-.60,.60,-.80,.80,-1.0]){
    const p=platform.anchor.map((v,i)=>v+n[i]*setback+along[i]*shift);
    const toWorld=(x,z)=>[p[0]+size*(x*along[0]+z*n[0]),p[1]+size*(x*along[1]+z*n[1])];
    const [x0,x1,z0,z1]=localRect,probes=[];
    for(let i=0;i<=12;i++)for(let j=0;j<=8;j++)probes.push(toWorld(x0+(x1-x0)*i/12,z0+(z1-z0)*j/8));
    if(setback-.60*size<1.34||!probes.every(q=>onLand(q)&&routes.every(({points,halfWidth,buffer})=>distanceToRoute(q,points)>halfWidth+buffer)))continue;
    const terrain=probes.map(q=>heightAt(...q)),bottom=Math.min(...terrain),top=Math.max(...terrain);
    if(!Number.isFinite(top)||top-bottom>.14)continue;
    const pos=toWorld(0,0),camera=toWorld(.65,4.2);
    return {pos,n,along,theta:Math.atan2(n[0],n[1]),top,bottom,size,probes,camera,
     footprint:{x:pos[0],z:pos[1],radius:.97*size},
     reserved:{point:toWorld(0,.03),radius:1.72*size}};
   }
  }
 }
 // The county shoreline is generalized. If a detached frontage would
 // overhang it, use only the footprint already verified for the station.
 if(platform.position[0]>=platform.anchor[0])return null;
 const size=Math.min(.66,platform.length/3.25),depthScale=Math.min(size,platform.width/1.32),pos=platform.position;
 const toWorld=(x,z)=>pos.map((v,i)=>v+x*size*along[i]+z*depthScale*n[i]);
 const probes=Array.from({length:13},(_,i)=>Array.from({length:9},(_,j)=>toWorld(-1.60+i*3.20/12,-.60+j*1.25/8))).flat();
 if(!probes.every(q=>onLand(q)&&routes.every(({points,halfWidth,buffer},i)=>distanceToRoute(q,points)>(i===0?.59:halfWidth+.09))))return null;
 const terrain=probes.map(q=>heightAt(...q)),bottom=Math.min(...terrain),top=Math.max(...terrain);
 if(!Number.isFinite(top)||top-bottom>.14)return null;
 return {pos,n,along,theta:Math.atan2(n[0],n[1]),top,bottom,size,depthScale,probes,
  footprint:{x:pos[0],z:pos[1],radius:.68*size},reserved:{point:pos,radius:Math.hypot(platform.width,platform.length)*.5},onPlatform:true};
}
