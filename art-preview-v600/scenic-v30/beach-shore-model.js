// Existing destination anchors fitted to current simplified shore; NOT a surveyed shoreline.
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const shift=(p,n,d)=>[p[0]+n[0]*d,p[1]+n[1]*d];
export function fitBeachShore(points,landAt,side='main',clear=()=>true){
 const runs=[];let run=[];
 const finish=()=>{if(run.length>=4)runs.push(run);run=[];};
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.001)continue;
  const steps=Math.max(1,Math.ceil(length/.12));
  for(let j=i===1?0:1;j<=steps;j++){
   const p=mix(a,b,j/steps),matches=[];
   for(const sign of [-1,1]){
    const n=[-dz/length*sign,dx/length*sign],dry=d=>landAt(...shift(p,n,d))===side;
    for(let k=-15;k<15;k++){
     let lo=k*.12,hi=(k+1)*.12;
     if(!dry(lo)||landAt(...shift(p,n,hi)))continue;
     for(let h=0;h<8;h++){const m=(lo+hi)*.5;if(dry(m))lo=m;else hi=m;}
     const offset=(lo+hi)*.5,q=shift(p,n,offset);
     if(![-.18,-.38].every(d=>landAt(...shift(q,n,d))===side))continue;
     if(![.20,.43,.80].every(d=>!landAt(...shift(q,n,d))))continue;
     if(![-.42,-.20,0,.32,.75].every(d=>clear(shift(q,n,d))))continue;
     matches.push({p:q,n,offset:Math.abs(offset)});
    }
   }
   const best=matches.sort((a,b)=>a.offset-b.offset)[0];
   if(!best){finish();continue;}
   const prev=run.at(-1);
   if(prev&&(Math.hypot(best.p[0]-prev.p[0],best.p[1]-prev.p[1])>.36||prev.n[0]*best.n[0]+prev.n[1]*best.n[1]<.5))finish();
   run.push(best);
  }
 }
 finish();return runs;
}
export const BEACH_BANDS=Object.freeze([
 [-.44,.025,'#d8c79d',0],[-.26,.038,'#f0dcac',1],[0,.03,'#e5cb9b',1],
 [.24,-.26,'#bcae8b',.89],[.48,-.55,'#a7c6b1',.64],[.83,-.718,'#90c5c3',0]
]);
export function beachRows(run,landAt,side,clear){
 return run.map(({p,n},i)=>{
  const u=i/(run.length-1),taper=Math.max(.12,Math.sin(Math.PI*u)**.7);
  const rows=BEACH_BANDS.map(([d,y,color,alpha])=>({point:shift(p,n,d*taper),y,color,alpha:alpha*taper,d}));
  return rows.every(r=>clear(r.point)&&(r.d<-.1?landAt(...r.point)===side:r.d>.1?!landAt(...r.point):true))?rows:null;
 });
}

export function beachPatchClear(a,b,clear){
 if(!a||!b||a.length!==b.length)return false;
 for(let k=1;k<a.length;k++)for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
  const p=mix(a[k-1].point,a[k].point,j/4),q=mix(b[k-1].point,b[k].point,j/4);
  if(!clear(mix(p,q,i/4)))return false;
 }
 return true;
}
