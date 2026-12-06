// Arc-distance station projection and bounded shuttle; game timings only.
export function projectStation(route,point){
 let best={error:Infinity,at:0};
 for(let i=1;i<route.points.length;i++){
  const a=route.points[i-1],b=route.points[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!l)continue;
  const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(l*l)));
  const error=Math.hypot(point[0]-a[0]-t*dx,point[1]-a[1]-t*dz);
  if(error<best.error)best={error,at:route.prefix[i-1]+l*t};
 }
 return best;
}
export function makeCountyShuttle(route,stations,{start,end,speed=2.65,dwell=2.1}){
 if(!(end>start&&speed>0&&dwell>0))return null;
 const stops=stations.map(s=>({...s,...projectStation(route,s.point)})).filter(s=>s.error<=1.2&&s.at>start+.3&&s.at<end-.3).sort((a,b)=>a.at-b.at).filter((s,i,a)=>!i||s.at-a[i-1].at>.4);
 const way=[{at:start,name:'北端折返'},...stops,{at:end,name:'南端折返'}],segments=[];let time=0;
 function leg(a,b,dir){
  const dist=Math.abs(b.at-a.at),duration=Math.max(.15,dist/speed*1.5);
  segments.push({start:time,end:time+duration,a:a.at,b:b.at,dir,next:b.name});time+=duration;
  segments.push({start:time,end:time+dwell,a:b.at,b:b.at,dir,station:b.name,next:null});time+=dwell;
 }
 for(let i=1;i<way.length;i++)leg(way[i-1],way[i],1);
 for(let i=way.length-1;i>0;i--)leg(way[i],way[i-1],-1);
 return {stops,duration:time,pose(clock){
  const t=((clock%time)+time)%time,p=segments.find(s=>t<s.end)||segments.at(-1),u=(t-p.start)/(p.end-p.start),e=u*u*(3-2*u);
  return {at:p.a+(p.b-p.a)*e,direction:p.dir,station:p.station??null,next:p.next};
 }};
}
