import {pavementHeight} from './provincial-seat-v596.js';

// The eastern branch of the ring road meets the already rendered Highway 17.
// Keep the full OSM way for collision reserves; stop the new mesh at asphalt.
export function bayJunction(streets,bay,asphalt,ground){
 const source=streets.find(w=>w.name.endsWith(' OSM 922785993'));
 const prior=bay.find(w=>w.name.endsWith(' OSM 308058455'));
 if(!source||!prior||source.nodes.join()!=='8566295678,1826935275,60009465,742682215')return null;
 const [a,b,c,d]=source.points,prev=prior.points.at(-1);
 if(Math.hypot(a[0]-prev[0],a[1]-prev[1])>1e-8)return null;
 const dx=c[0]-b[0],dz=c[1]-b[1],len=Math.hypot(dx,dz);
 const along=(x,z)=>((x-b[0])*dx+(z-b[1])*dz)/len;
 const halfWidth=prior.halfWidth;
 const cross=p=>[-1,0,1].map(k=>pavementHeight(asphalt,p[0]-k*dz/len*halfWidth,p[1]+k*dx/len*halfWidth));
 const covered=h=>h.every(Number.isFinite)&&Math.max(...h)-Math.min(...h)<.002;
 if(!covered(cross(c)))return null;
 let lo=0,hi=len;
 const at=s=>[b[0]+s*dx/len,b[1]+s*dz/len];
 for(let i=0;i<10;i++){
  const s=(lo+hi)/2;
  if(covered(cross(at(s))))hi=s;else lo=s;
 }
 if(hi<.08||len-hi>.15)return null;
 for(let i=1;i<=8;i++)if(!covered(cross(at(hi+(len-hi)*i/8))))return null;
 const end=at(hi),heights=cross(end),target=heights[1];
 if(!covered(heights)||Math.abs(target-ground(...b)-.052)>.19*hi)return null;
 function heightAt(x,z){
  const f=Math.max(0,Math.min(1,along(x,z)/hi));
  return ground(x,z)*(1-f)+(target-.052)*f;
 }
 return {path:{...source,halfWidth,points:[a,b,end],nodes:[...source.nodes.slice(0,2),null]},
  heightAt,receipt:{way:922785993,sharedNode:8566295678,end,heights,run:hi,
   trimmed:len-hi+Math.hypot(c[0]-d[0],c[1]-d[1])}};
}
export function bayUnderpass(name){
 return [443173720,522538888,1014326535,1014326538].some(id=>name.endsWith(' OSM '+id));
}
