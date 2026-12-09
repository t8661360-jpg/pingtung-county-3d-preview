/** Reusable geometry rules for Pingtung's county-scale playable world. */
export const pointDistance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
export function distanceToRoute(point,route){
 let best=Infinity;
 for(let i=1;i<route.length;i++){
  const [ax,az]=route[i-1],[bx,bz]=route[i],dx=bx-ax,dz=bz-az;
  const t=Math.max(0,Math.min(1,((point[0]-ax)*dx+(point[1]-az)*dz)/(dx*dx+dz*dz||1)));
  best=Math.min(best,Math.hypot(point[0]-ax-t*dx,point[1]-az-t*dz));
 }
 return best;
}
/** A disc enclosing the actual illustrated footprint (including canopy or eaves).
 *  Expand by the corridor half width and a visible safety buffer. */
export function hasClearFootprint(point,radius,routes){
 if(!Number.isFinite(radius)||radius<0)return false;
 return routes.every(({points,halfWidth,buffer})=>distanceToRoute(point,points)>=radius+halfWidth+buffer);
}
export function measureRoute(points){
 const prefix=[0];
 for(let i=1;i<points.length;i++)prefix[i]=prefix[i-1]+pointDistance(points[i-1],points[i]);
 return {points,prefix,length:prefix.at(-1)||0};
}
export function sampleRoute(route,distance){
 if(!route.length||!Number.isFinite(distance))return null;
 const n=route.points.length,d=Math.max(0,Math.min(route.length,distance));
 let k=1;
 while(k<n-1&&route.prefix[k]<d)k++;
 let q=route.points[k],p=route.points[k-1],l=route.prefix[k]-route.prefix[k-1];
 if(!l){while(k<n-1&&!l){k++;q=route.points[k];p=route.points[k-1];l=route.prefix[k]-route.prefix[k-1];}}
 if(!l)return null;
 const t=Math.max(0,Math.min(1,(d-route.prefix[k-1])/l));
 return {x:p[0]+(q[0]-p[0])*t,z:p[1]+(q[1]-p[1])*t,heading:Math.atan2(q[0]-p[0],q[1]-p[1])};
}
/** Bounded triangle wave with a platform dwell at either endpoint. No path reset. */
export function trainTrip(route,time,speed=7,dwell=2.5){
 if(route.length<=0||!Number.isFinite(time)||speed<=0||dwell<0)return null;
 const one=route.length/speed,period=2*(one+dwell),phase=((time%period)+period)%period;
 const outbound=phase<one+dwell;
 const leg=outbound?phase:phase-one-dwell;
 const traveled=Math.min(leg,one)*speed;
 const local=sampleRoute(route,outbound?traveled:route.length-traveled);
 return {...local,heading:local.heading+(outbound?0:Math.PI),direction:outbound?1:-1,stopped:leg>=one};
}
/** Ground-based travel never crosses open sea or enters a different landmass.
 * The caller changes landmass only on completed harbour-to-harbour ferry travel. */
export function canStepAcrossLand(from,to,landAt){
 const land=landAt(...from);
 if(!land||landAt(...to)!==land)return false;
 const steps=Math.max(1,Math.ceil(pointDistance(from,to)/.25));
 for(let i=1;i<steps;i++){const f=i/steps;if(landAt(from[0]+f*(to[0]-from[0]),from[1]+f*(to[1]-from[1]))!==land)return false;}
 return true;
}
/** Place the end of a simplified land road on dry ground, using the full road
 * widths. Deliberate bridge geometry is separate and must not use this helper. */
export function dryRoadSegments(points,landAt,halfWidth=.58,step=.58,maxShift=3.6){
 const route=measureRoute(points);
 if(!route.length||halfWidth<=0||step<=0||maxShift<0)return [];
 const links=[],count=Math.ceil(route.length/step);
 const safe=(p,n)=>[-halfWidth-0.06,0,halfWidth+0.06].every(w=>landAt(p[0]+n[0]*w,p[1]+n[1]*w)==='main');
 const spansSafe=(a,b)=>{
  const d=pointDistance(a,b);if(d===0||d>step*1.6)return false;
  const n=[(b[1]-a[1])/d,-(b[0]-a[0])/d];
  return [0,.25,.5,.75,1].every(t=>safe([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],n));
 };
 let prev=null,prevShift=0;
 for(let i=0;i<=count;i++){
  const s=sampleRoute(route,i/count*route.length),normal=[Math.cos(s.heading),-Math.sin(s.heading)];
  const offsets=[0];for(let m=.30;m<=maxShift+1e-8;m+=.30)offsets.push(m,-m);
  offsets.sort((a,b)=>(Math.abs(a)+Math.abs(a-prevShift)*1.7)-(Math.abs(b)+Math.abs(b-prevShift)*1.7));
  let picked=null,backup=null;
  for(const w of offsets){
   const p=[s.x+normal[0]*w,s.z+normal[1]*w];
   if(!safe(p,normal))continue;
   backup??={p,w};
   if(!prev||spansSafe(prev,p)){picked={p,w};break;}
  }
  if(!picked){prev=backup?.p??null;prevShift=backup?.w??0;continue;}
  if(prev)links.push([prev,picked.p]);
  prev=picked.p;prevShift=picked.w;
 }
 return links;
}
/** Small terrain-aligned pedestrian route. The visual footprint must stay dry;
 * this is a stage layout, never evidence of the real terrain or public access. */
export function groundedFootpath(start,target,landAt,margin=.38,step=.46){
 if(!start||!target||!Number.isFinite(margin)||margin<=0||step<=0)return [];
 const dry=(p)=>{
  for(let i=0;i<8;i++){const q=i*Math.PI/4;if(landAt(p[0]+margin*Math.cos(q),p[1]+margin*Math.sin(q))!=='main')return false;}
  return landAt(...p)==='main';
 };
 if(!dry(start)||!dry(target))return [];
 const crossing=(a,b)=>{const n=Math.max(2,Math.ceil(pointDistance(a,b)/.21));for(let i=0;i<=n;i++){const t=i/n;if(!dry([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]))return false;}return true;};
 const key=(x,z)=>x+','+z,point=(x,z)=>[start[0]+x*step,start[1]+z*step];
 const open=[{x:0,z:0,d:0,p:[],f:pointDistance(start,target)}],visited=new Map();
 for(let iter=0;iter<1600&&open.length;iter++){
  open.sort((a,b)=>a.f-b.f);
  const n=open.shift(),k=key(n.x,n.z),p=point(n.x,n.z);
  if((visited.get(k)??Infinity)<=n.d)continue;
  visited.set(k,n.d);
  if(pointDistance(p,target)<step*1.9&&crossing(p,target)){
   const raw=[...n.p,p,target],out=[raw[0]];
   // Replace safe runs by longer continuous links rather than jagged grid turns.
   for(let i=0;i<raw.length-1;){let j=i+1;for(let k=i+2;k<raw.length;k++){if(crossing(raw[i],raw[k]))j=k;}out.push(raw[j]);i=j;}
   return out;
  }
  for(const x of [-1,0,1])for(const z of [-1,0,1]){
   if(x===0&&z===0)continue;
   const nx=n.x+x,nz=n.z+z,q=point(nx,nz),d=n.d+Math.hypot(x,z)*step;
   if((visited.get(key(nx,nz))??Infinity)<=d||!crossing(p,q))continue;
   open.push({x:nx,z:nz,d,p:[...n.p,p],f:d+pointDistance(q,target)});
  }
 }
 return [];
}
