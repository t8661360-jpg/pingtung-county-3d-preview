// V5.96 hourly: network tips.
// Where two or more carriageways of source streets meet in one point and the
// drawn network simply stops there (an OSM extract edge, e.g. the 南州交流道
// connector and 勝利路 closing into a V in open fields), a short art link is led
// on in their common outward direction to the nearest drawn road ahead.
// Source geometry and ledgers are unchanged; every link is listed.
export function networkTipLinks(ways,targets,{maxDistance=2.6,join=.09,minAhead=.6,clear=()=>true}={}){
 const ends=[];
 for(const w of ways){
  const p=w.points;if(!p||p.length<2)continue;
  for(const [e,q] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){const dx=e[0]-q[0],dz=e[1]-q[1],l=Math.hypot(dx,dz);if(l>0)ends.push({w,p:e,u:[dx/l,dz/l]});}
 }
 // Nearest point of a way on any segment, or null.
 const closest=(w,p)=>{let best=null;const line=w.points;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0,q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!best||d<best.d)best={q,d};}return best;};
 const used=new Uint8Array(ends.length),links=[];
 for(let i=0;i<ends.length;i++){
  if(used[i])continue;
  const group=[ends[i]];used[i]=1;
  for(let j=i+1;j<ends.length;j++)if(!used[j]&&Math.hypot(ends[j].p[0]-ends[i].p[0],ends[j].p[1]-ends[i].p[1])<join){used[j]=1;group.push(ends[j]);}
  if(group.length<2)continue;
  // A tip: every carriageway arrives from the same side. A tiny way with both
  // ends inside the point (a joining stub) does not count either way.
  const counted=group.filter(e=>group.filter(f=>f.w===e.w).length<2);
  if(counted.length<2)continue;
  const m=counted.reduce((s,e)=>[s[0]+e.u[0],s[1]+e.u[1]],[0,0]),ml=Math.hypot(...m);
  if(ml/counted.length<.75)continue;
  const u=[m[0]/ml,m[1]/ml],tip=[group.reduce((s,e)=>s+e.p[0],0)/group.length,group.reduce((s,e)=>s+e.p[1],0)/group.length];
  const own=new Set(group.map(e=>e.w));
  // Already joined to another drawn road (a T junction) — not a tip.
  if(targets.some(w=>!own.has(w)&&(closest(w,tip)?.d??Infinity)<.1))continue;
  let best=null;
  for(const w of targets){
   if(own.has(w))continue;
   const line=w.points;
   for(let k=1;k<line.length;k++){
    const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((tip[0]-a[0])*dx+(tip[1]-a[1])*dz)/l)):0;
    // Also try the point straight ahead on this segment.
    const den=u[0]*dz-u[1]*dx,s=Math.abs(den)>1e-9?((a[0]-tip[0])*dz-(a[1]-tip[1])*dx)/den:-1,r=Math.abs(den)>1e-9?((a[0]-tip[0])*u[1]-(a[1]-tip[1])*u[0])/den:-1;
    const options=[[a[0]+dx*t,a[1]+dz*t]];if(s>0&&r>=0&&r<=1)options.push([tip[0]+u[0]*s,tip[1]+u[1]*s]);
    for(const q of options){
     const d=Math.hypot(q[0]-tip[0],q[1]-tip[1]);if(d<.12||d>maxDistance)continue;
     const ahead=((q[0]-tip[0])*u[0]+(q[1]-tip[1])*u[1])/d;if(ahead<minAhead)continue;
     const score=d/ahead;if(!best||score<best.score)best={q,d,score,way:w};
    }
   }
  }
  if(!best)continue;
  const reach=Math.min(best.d*.45,.9),ctrl=[tip[0]+u[0]*reach,tip[1]+u[1]*reach],n=Math.max(4,Math.ceil(best.d/.08)),points=[];
  for(let k=0;k<=n;k++){const t=k/n,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;points.push([a*tip[0]+b*ctrl[0]+c*best.q[0],a*tip[1]+b*ctrl[1]+c*best.q[1]]);}
  if(!points.every(p=>clear(p[0],p[1])))continue;
  const widest=Math.max(...counted.map(e=>e.w.drawHalfWidth??e.w.halfWidth??.034));
  links.push({name:[...own][0].name+'｜網端銜接（示意）',halfWidth:.016,drawHalfWidth:Math.min(.06,widest),points,from:tip.map(v=>+v.toFixed(3)),to:best.way.name??'',length:+best.d.toFixed(3),carriageways:counted.length});
 }
 return links;
}

// V5.96 hourly (U1): a single street that stops in open fields pointing
// straight at a nearby railway station (勝利路 west of the 南州交流道, heading
// for 南州站 — the town between is not in the extract) is led on to the
// station forecourt instead of ending in the grass. Only ends with no drawn
// road ahead and a station almost straight ahead qualify; every link is listed.
export function stationApproachLinks(ways,stations,targets,{maxDistance=5.5,minAhead=.96,stop=.55,near=.12,clear=()=>true}={}){
 const links=[],base=w=>String(w.name??'').replace(/\s*OSM.*$/,''),done=[];
 const dist=(w,p)=>{let m=Infinity;const l=w.points;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz,t=q>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/q)):0;m=Math.min(m,Math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]));}return m;};
 for(const w of ways){
  const p=w.points;if(!p||p.length<2)continue;
  for(const [e,q] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){
   // The street's own other carriageway ending at the same point does not count as a joining road.
   const other=o=>o!==w&&base(o)!==base(w);
   if(done.some(d=>Math.hypot(d[0]-e[0],d[1]-e[1])<.15))continue;
   if(targets.some(o=>other(o)&&dist(o,e)<near)||ways.some(o=>other(o)&&dist(o,e)<near))continue;
   // Tangent from the last ~.3 of the street.
   let k=p[0]===e?1:p.length-2,step=p[0]===e?1:-1,back=q;while(k>=0&&k<p.length&&Math.hypot(p[k][0]-e[0],p[k][1]-e[1])<.3){back=p[k];k+=step;}
   const dx=e[0]-back[0],dz=e[1]-back[1],l=Math.hypot(dx,dz);if(!(l>0))continue;const u=[dx/l,dz/l];
   for(const s of stations){
    const v=[s.point[0]-e[0],s.point[1]-e[1]],d=Math.hypot(...v);if(d<=stop+.3||d>maxDistance)continue;
    if((v[0]*u[0]+v[1]*u[1])/d<minAhead)continue;
    // Nothing drawn crosses the way there: no other road ahead closer than the station.
    // V5.96 hourly (U76): when the station house is across the track from the
    // street, the link no longer stops at the rails; it crosses the track just
    // past the platform end (level crossing) to a forecourt beside the house.
    let to=[s.point[0]-v[0]/d*stop,s.point[1]-v[1]/d*stop],crossing=false;
    if(s.track){const {q,heading:h,side}=s.track,t=[Math.sin(h),Math.cos(h)],n=[side*Math.cos(h),-side*Math.sin(h)],off=(e[0]-q[0])*n[0]+(e[1]-q[1])*n[1];
     if(off<-.2){const ahead=(e[0]-q[0])*t[0]+(e[1]-q[1])*t[1],sg=ahead<0?-1:1;to=[q[0]+n[0]*.45+t[0]*sg*.85,q[1]+n[1]*.45+t[1]*sg*.85];crossing=true;}}
    const curve=to=>{const L=Math.hypot(to[0]-e[0],to[1]-e[1]),reach=Math.min(L*.4,1.2),ctrl=[e[0]+u[0]*reach,e[1]+u[1]*reach],n=Math.max(6,Math.ceil(L/.08)),points=[];
     for(let i=0;i<=n;i++){const t=i/n,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;points.push([a*e[0]+b*ctrl[0]+c*to[0],a*e[1]+b*ctrl[1]+c*to[1]]);}return {L,points};};
    let {L,points}=curve(to);
    // The crossing must clear the platform (kit platform half-length .575).
    if(crossing&&s.track){const {q,heading:h,side}=s.track,t=[Math.sin(h),Math.cos(h)],nn=[side*Math.cos(h),-side*Math.sin(h)],f=p=>(p[0]-q[0])*nn[0]+(p[1]-q[1])*nn[1],g=p=>(p[0]-q[0])*t[0]+(p[1]-q[1])*t[1];
     const k=points.findIndex((p,i)=>i>0&&f(points[i-1])<0&&f(p)>=0);if(k<0||Math.abs(g(points[k]))<.7){to=[s.point[0]-v[0]/d*stop,s.point[1]-v[1]/d*stop];({L,points}=curve(to));}}
    if(!points.every(pt=>clear(pt[0],pt[1])))continue;
    if(targets.some(o=>other(o)&&points.slice(2).some(pt=>dist(o,pt)<.08)))continue;
    links.push({name:w.name+'｜往車站銜接（示意）',halfWidth:.016,drawHalfWidth:Math.min(.034,w.drawHalfWidth??w.halfWidth??.034),points,from:e.map(x=>+x.toFixed(3)),to:s.name+'站',length:+L.toFixed(3)});
    done.push(e);break;
   }
  }
 }
 return links;
}
