// Four tread-centre polygon samples on the existing rendered rail-head mesh. Model only.
export function treadPolygon(radius,sides=12){
 if(!Number.isFinite(radius)||radius<=0||!Number.isInteger(sides)||sides<4||sides>64)throw Error('invalid tread');
 const v=Array.from({length:sides},(_,i)=>[radius*Math.sin(2*Math.PI*i/sides),0,radius*Math.cos(2*Math.PI*i/sides)]);
 return v.flatMap((p,i)=>[p,p.map((x,k)=>(x+v[(i+1)%sides][k])*.5)]);
}
export function fitRailTreads(groups,railAt,{maxCorrection=.018,maxSpread=.012,band=.012}={}){
 if(!Array.isArray(groups)||groups.length!==4||!groups.every(g=>Array.isArray(g)&&g.length>0&&g.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))||![maxCorrection,maxSpread,band].every(x=>Number.isFinite(x)&&x>0))return {status:'unresolved',matched:0,unmatched:4,shift:0,reason:'invalid-tread',wheels:[]};
 const wheels=groups.map(points=>{
  const lowest=Math.min(...points.map(p=>p[1]));let best=null,probes=0,hits=0;
  for(const p of points){if(p[1]>lowest+band+1e-9)continue;probes++;const h=railAt(p[0],p[2]);if(!Number.isFinite(h))continue;hits++;const gap=p[1]-h;if(!best||gap<best.gap)best={gap,point:p.slice(),railY:h};}
  return {probes,hits,lowest,...(best??{gap:null,point:null,railY:null})};
 });
 const gaps=wheels.filter(w=>w.gap!==null).map(w=>w.gap),matched=gaps.length;
 if(matched!==4)return {status:'unresolved',matched,unmatched:4-matched,shift:0,reason:'missing-railhead',wheels};
 const min=Math.min(...gaps),max=Math.max(...gaps),shift=-min,spread=max-min;
 if(Math.abs(shift)>maxCorrection||spread>maxSpread)return {status:'unresolved',matched,unmatched:0,shift:0,minGap:min,maxGap:max,reason:'correction-or-spread-limit',wheels};
 return {status:'supported',matched,unmatched:0,shift,minGap:0,maxGap:spread,wheels:wheels.map(w=>({...w,gapAfter:w.gap+shift})),reason:null};
}
export function axleHeadingDelta(heading,back,front,maxYaw=.20){
 if(![heading,maxYaw,back?.x,back?.z,front?.x,front?.z].every(Number.isFinite)||maxYaw<=0)return 0;
 const dx=front.x-back.x,dz=front.z-back.z;if(Math.hypot(dx,dz)<1e-8)return 0;
 const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));
 return Math.max(-maxYaw,Math.min(maxYaw,delta));
}
export function preferRailPose(base,trial){
 if(!base||!trial||trial.status!=='supported')return false;
 if(base.status!=='supported')return true;
 return trial.maxGap+1e-5<base.maxGap&&Math.abs(trial.shift)<=Math.abs(base.shift)+.004;
}
