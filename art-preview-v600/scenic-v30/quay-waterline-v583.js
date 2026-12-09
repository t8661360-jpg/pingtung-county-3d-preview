import {validRing,inRing,pointSegmentDistance} from './footprint-support-v566.js';
// Preserve original quay edges; split only the outward probe line at archived water polygon crossings.
export function splitQuayWaterline(ring,waters,{probe=.008,top=.012,under=.012}={}){
 if(!validRing(ring)||!Array.isArray(waters)||!waters.length||waters.some(w=>!validRing(w.ring)||!Number.isFinite(w.level)||w.level>=top||typeof w.id!=='string')||new Set(waters.map(w=>w.id)).size!==waters.length||![probe,top,under].every(Number.isFinite)||probe<=0||under<0)return null;
 const o=ring[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 const area=ring.reduce((n,p,i)=>n+cross(sub(p,o),sub(ring[(i+1)%ring.length],o)),0);if(Math.abs(area)<1e-10)return null;
 const boundary=(q,r)=>r.some((a,i)=>pointSegmentDistance(q,a,r[(i+1)%r.length])<=1e-8);
 const all=[ring,...waters.map(w=>w.ring)],faces=[],spans=[],pending=[],lengths={};let wetLength=0,totalLength=0,cutCount=0;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],d=sub(b,a),len=Math.hypot(...d);if(len<1e-9)continue;
  totalLength+=len;const nx=Math.sign(area)*d[1]/len,nz=-Math.sign(area)*d[0]/len,at=t=>[a[0]+d[0]*t,a[1]+d[1]*t],offset=t=>{const p=at(t);return [p[0]+nx*probe,p[1]+nz*probe];};
  const start=offset(0),den2=dot(d,d),cuts=[0,1];
  for(const r of all)for(let j=0;j<r.length;j++){
   const p=r[j],q=r[(j+1)%r.length],s=sub(q,p),v=sub(p,start),den=cross(d,s);
   if(Math.abs(den)>1e-12){const t=cross(v,s)/den,u=cross(v,d)/den;if(t>0&&t<1&&u>=-1e-9&&u<=1+1e-9)cuts.push(t);}
   else if(Math.abs(cross(v,d))<=1e-12){for(const pt of [p,q]){const t=dot(sub(pt,start),d)/den2;if(t>0&&t<1)cuts.push(t);}}
  }
  cuts.sort((x,y)=>x-y);const unique=cuts.filter((t,j)=>j===0||t-cuts[j-1]>1e-9);if(unique.at(-1)<1)unique[unique.length-1]=1;
  cutCount+=Math.max(0,unique.length-2);
  for(let j=1;j<unique.length;j++){
   const lo=unique[j-1],hi=unique[j],length=(hi-lo)*len;if(!(length>0))continue;
   const u=at(lo),v=at(hi),sample=offset((lo+hi)/2);
   let reason=null,w=null;
   if(inRing(sample,ring))reason='probe-inside-pier';
   else{
    for(const water of waters){if(boundary(sample,water.ring)){reason='ambiguous-water-boundary';break;}if(inRing(sample,water.ring)){w=water;break;}}
    if(!reason&&!w)reason='dry-or-unknown-boundary';
   }
   if(reason){pending.push({edge:i,lo,hi,a:u,b:v,length,reason});continue;}
   const bottom=w.level-under;faces.push([[u[0],top,u[1]],[u[0],bottom,u[1]],[v[0],top,v[1]]],[[v[0],top,v[1]],[u[0],bottom,u[1]],[v[0],bottom,v[1]]]);
   spans.push({edge:i,lo,hi,a:u,b:v,level:w.level,water:w.id,length,bottom});wetLength+=length;lengths[w.id]=(lengths[w.id]??0)+length;
  }
 }
 const pendingLength=pending.reduce((s,p)=>s+p.length,0);
 return {mode:'source-boundary-visible-waterline-only',clipMode:'exact-probe-polygon-intersections',faces,spans,pending,wetLength,pendingLength,totalLength,cutCount,lengths,accountingError:Math.abs(totalLength-wetLength-pendingLength),probe,top,under};
}
