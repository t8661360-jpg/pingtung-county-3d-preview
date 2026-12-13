import {ringDistance} from './footprint-support-v566.js';
// © OpenStreetMap contributors, Taiwan 2026-12-11, ODbL.
// 1274413046 v1, 971256813 v2, 971256811 v3 and 1028558097 v1.
const route=[[120.4881723,22.4436008],[120.4883748,22.4434534],[120.4884491,22.4433859],
 [120.4884715,22.4434188],[120.4885301,22.4433815],[120.4889445,22.4438542],
 [120.4888048,22.443951],[120.4886302,22.4441349],[120.4885197,22.4442512],
 [120.4884565,22.4443696],[120.4885774,22.444408],[120.4891157,22.4445502],
 [120.4895632,22.4446603],[120.4898134,22.4446898],[120.4900034,22.4447303],
 [120.4906133,22.4449139],[120.4907901,22.4449671],[120.4910391,22.4449471],[120.4911722,22.4445996]];
const fork=[route[5],[120.489491,22.4439698],[120.4896861,22.4440594],[120.4900196,22.4442124]];
const footprint=(a,b)=>[a[0],a.at(-1),b.at(-1),b[0]].map(([x,,z])=>[x,z]);
const shift=([x,y,z],h)=>[x,y+h,z];

// Bound the gap at every overlapping strip by the lowest underside and
// highest handrail. No missing or obstructed crossing may pass silently.
export function wetlandWalk(geo,ground,bike,decks){
 if(!bike)return null;
 const faces=[],spans=[];
 function quad(c,a,b,d,e){faces.push([c,a,b,d],[c,a,d,e]);}
 function ribbon(coords,main){
  const path=coords.map(p=>geo(...p));
  const rows=path.map(([x,z],i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],k=.003/Math.hypot(dx,dz);
   return [-1,1].map(s=>[x-s*k*dz,ground(x,z)+.012,z+s*k*dx]);
  });
  if(rows.flat(2).some(v=>!Number.isFinite(v)))return null;
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],bridge=main&&i>=2&&i<=5;
   quad(bridge?0xca945f:0xc4ac83,a[0],a[1],b[1],b[0]);
   if(bridge)spans.push({ring:footprint(a,b),top:Math.max(...[...a,...b].map(p=>p[1]))+.006});
   for(const j of [0,1]){
    const u=a[j],v=b[j],depth=bridge?-.004:-.012;
    quad(0x957557,u,v,shift(v,depth),shift(u,depth));
    if(!bridge)continue;
    quad(0x805335,shift(u,.0045),shift(v,.0045),shift(v,.006),shift(u,.006));
    const count=Math.ceil(Math.hypot(u[0]-v[0],u[2]-v[2])/.022);
    for(let m=0;m<count;m++){
     const at=t=>u.map((x,k)=>x+(v[k]-x)*t);
     const l=at(m/count),r=at((m+.09)/count);
     quad(0x805335,l,r,shift(r,.005),shift(l,.005));
    }
   }
  }
  return path;
 }
 const path=ribbon(route,true),branch=ribbon(fork,false);
 if(!path||!branch)return null;
 const gaps=[];
 for(const id of [1274413048,1274413050,1274413052]){
  const cycle=id===1274413048;
  const rows=cycle?bike.rows.slice(3,7):decks.find(d=>d.id===id)?.rows;
  if(!rows)return null;
  let gap=Infinity;
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],ring=footprint(a,b);
   for(const span of spans)if(ringDistance(span.ring,ring)===0){
    const bottom=Math.min(...[...a,...b].map(p=>p[1]))-(cycle?.006:.026);
    gap=Math.min(gap,bottom-span.top);
   }
  }
  if(!Number.isFinite(gap)||gap<.006)return null;
  gaps.push({id,gap});
 }
 return {path,branch,faces,gaps,focus:path[4].map((v,i)=>(v+path[5][i])/2)};
}
