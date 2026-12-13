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
// All ways below are OSM v1. Omit the duplicate closing water vertex.
const trails=[
 [1028558091, [[120.4886302,22.4441349],[120.4887795,22.4442329],[120.4889563,22.4443296],[120.4892342,22.4442729],[120.4894219,22.4442962],[120.4898387,22.444393],[120.4898874,22.4444347],[120.4898134,22.4446898]]],
 [1028558092, [[120.4898874,22.4444347],[120.489974,22.4441962],[120.4900196,22.4442124],[120.4902395,22.4442904]]],
 [1028558093, [[120.4916417,22.4454397],[120.4915658,22.4448342],[120.4915611,22.4447781],[120.4915284,22.4447177],[120.4911722,22.4445996],[120.4907627,22.4444639],[120.4902395,22.4442904]]],
 [1028558095, [[120.4915429,22.4438591],[120.4916021,22.4443701],[120.4915299,22.4445135],[120.4911294,22.4443668],[120.4905772,22.4441566],[120.4897384,22.4439317]]],
 [1028558096, [[120.4906133,22.4449139],[120.4907627,22.4444639]]],
 [1028558098, [[120.4896861,22.4440594],[120.4897384,22.4439317]]],
];
const seasonal=[
 [1274413042, [[120.4884746,22.4444355],[120.4895257,22.4447299],[120.4899681,22.4447659],[120.4910157,22.4450472],[120.4911431,22.4449425],[120.4912422,22.4446939],[120.4915041,22.4447921],[120.4915324,22.445214],[120.4914369,22.4452893],[120.4899929,22.444828],[120.4895328,22.4447822],[120.488418,22.4445009]]],
 [1274413043, [[120.4913272,22.4443276],[120.4911679,22.4440201],[120.4912493,22.4438729],[120.4914617,22.4438369],[120.4915006,22.4440561],[120.4914227,22.4441902],[120.4915218,22.4442589],[120.4915431,22.444357]]],
 [1274413044, [[120.4897452,22.4435654],[120.4904884,22.4434215],[120.4904919,22.4435294],[120.49023,22.4436504],[120.4902477,22.4439972],[120.4898513,22.4438533],[120.489731,22.4437617]]],
 [1274413053, [[120.4887283,22.4442887],[120.4890549,22.444414],[120.4895324,22.4443685],[120.4897635,22.4443941],[120.489819,22.4445564],[120.4897296,22.4444938],[120.4896064,22.4445279],[120.4895078,22.4444311],[120.4894492,22.4444425],[120.4894,22.4444995],[120.4893352,22.4444368],[120.4890425,22.4444567],[120.4886482,22.4443087]]],
 [1274413054, [[120.4908142,22.4445222],[120.4910791,22.4446105],[120.4909682,22.4448924],[120.4907248,22.4448098],[120.490845,22.4447842],[120.4908912,22.4446248],[120.490845,22.4445991],[120.4907556,22.4446333]]],
 [1274413058, [[120.4899964,22.4443521],[120.4901843,22.4444148],[120.4902182,22.4443379],[120.4903261,22.4443749],[120.4903137,22.4444318],[120.4905787,22.4444973],[120.4907235,22.4444945],[120.4906157,22.4444404],[120.4904339,22.4444233],[120.4904308,22.4443777],[120.4901165,22.4442695],[120.4900518,22.4442695]]],
];
// Common intake pond, OSM v1 except the closing footbridge (v2).
const intake={
 887892470:[[120.4878169,22.4443117],[120.487595,22.4434304]],
 887892472:[[120.4855277,22.4443569],[120.4855451,22.4443049],[120.4862277,22.4439677],[120.4871826,22.443519],[120.4874206,22.4433666],[120.4875775,22.4433145],[120.487595,22.4434304],[120.4879162,22.4434372],[120.4880758,22.4435041],[120.4881723,22.4436008],[120.488179,22.4438153],[120.4881227,22.443938],[120.4878169,22.4443117],[120.4877982,22.4443346],[120.4876681,22.4445007],[120.4874897,22.4445503],[120.4873529,22.4445602],[120.4870699,22.4445044],[120.4868527,22.4445206],[120.4866394,22.4445515],[120.4864047,22.4444772],[120.486225,22.4444747],[120.4856256,22.444523],[120.4855424,22.4444623]],
 887892473:[[120.4855424,22.4444623],[120.4855403,22.4444473],[120.4855277,22.4443569]],
 887892474:[[120.4856148,22.4443644],[120.485753,22.4443458],[120.4864249,22.4441995],[120.4864638,22.4441685],[120.4865013,22.4439652],[120.4866649,22.4438934],[120.4869318,22.4438525],[120.4872094,22.4436839],[120.4874401,22.4436665],[120.4875232,22.4436987],[120.4876184,22.4441698],[120.4875796,22.4443297],[120.4873931,22.4443978],[120.4872604,22.4443545],[120.486905,22.4443582],[120.4867226,22.4444189],[120.4864745,22.44429],[120.4863672,22.44429],[120.4856269,22.4444338]],
 887892475:[[120.4854164,22.4444363],[120.4864383,22.4442528]],
 1274413064:[[120.4849246,22.4444475],[120.4855277,22.4443569]],
 1274413065:[[120.4849429,22.4445546],[120.4855403,22.4444473]],
};
const footprint=(a,b)=>[a[0],a.at(-1),b.at(-1),b[0]].map(([x,,z])=>[x,z]);
const shift=([x,y,z],h)=>[x,y+h,z];

// Bound the gap at every overlapping strip by the lowest underside and
// highest handrail. No missing or obstructed crossing may pass silently.
export function wetlandWalk(geo,ground,bike,decks,isWater=()=>false){
 if(!bike)return null;
 const faces=[],spans=[];
 function quad(c,a,b,d,e){faces.push([c,a,b,d],[c,a,d,e]);}
 function ribbon(coords,main,shortBridge=false){
  const path=coords.map(p=>geo(...p));
  const rows=path.map(([x,z],i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],k=.003/Math.hypot(dx,dz);
   return [-1,1].map(s=>[x-s*k*dz,ground(x,z)+.012,z+s*k*dx]);
  });
  if(rows.flat(2).some(v=>!Number.isFinite(v)))return null;
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],bridge=shortBridge||(main&&i>=2&&i<=5);
   quad(bridge?0xca945f:0xc4ac83,a[0],a[1],b[1],b[0]);
   if(main&&bridge)spans.push({ring:footprint(a,b),top:Math.max(...[...a,...b].map(p=>p[1]))+.006});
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
 const links=trails.map(([id,coords])=>({id,points:ribbon(coords,false)}));
 if(links.some(link=>!link.points))return null;
 const basins=seasonal.map(([id,coords])=>({id,ring:coords.map(p=>geo(...p))}));
 const loop=ribbon(intake[887892472],false);
 const cross=ribbon(intake[887892470],false);
 const short=ribbon(intake[887892473],false,true);
 if(!loop||!cross||!short)return null;
 const pond=intake[887892474].map(p=>geo(...p));
 const canal=intake[887892475].map(p=>geo(...p));
 const sideWalls=[1274413064,1274413065].map(id=>intake[id].map(p=>geo(...p)));
 function strip([a,b],w,y,color){
  const dx=b[0]-a[0],dz=b[1]-a[1],k=w/Math.hypot(dx,dz);
  const at=([x,z],f,h)=>[x-f*k*dz,h,z+f*k*dx];
  quad(color,at(a,-1,y),at(a,1,y),at(b,1,y),at(b,-1,y));
  for(const f of [-1,1])quad(0xa59878,at(a,f,y),at(b,f,y),at(b,f,-.735),at(a,f,-.735));
 }
 // The model lagoon is vertically exaggerated. Cut the canal at the
 // shoreline instead of drawing a suspended strip across open water.
 const wet=canal[0],dry=canal[1];
 const at=t=>wet.map((v,i)=>v+t*(dry[i]-v));
 let lo=0,hi=1;
 for(let i=0;i<20;i++){
  const t=(lo+hi)/2;
  if(isWater(...at(t)))lo=t;else hi=t;
 }
 strip([at(hi),dry],.005,.005,0x4f9c9b);
 for(const wall of sideWalls)strip(wall,.005,.011,0xcdb894);
 const intakeSite={loop,cross,short,pond,canal,sideWalls,focus:pond[8]};
 return {intakeSite,path,branch,links,basins,faces,gaps,focus:path[4].map((v,i)=>(v+path[5][i])/2)};
}

// © OpenStreetMap contributors. 887892471 v1 meets 651983164 and
// 539567262. Only 884638616 v2 continues to the second carriageway.
import {drapeRoadSpan} from './surface-detail-v565.js?v=v565b';
export function intakeAccess(geo,ground,loop,bike,roads){
 const points=[[120.4876681,22.4445007],[120.4878271,22.4445841],
  [120.4878761,22.4445987],[120.4879743,22.4446269]].map(p=>geo(...p));
 const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-7;
 if(!same(loop[14],points[0])||!same(bike.points[9],points[1]))return null;
 const edges=rows=>rows.slice(1).flatMap((row,i)=>[0,1].map(j=>[rows[i][j],row[j]]));
 function shoulder(id,node){
  const road=roads.find(r=>r.name.endsWith(' OSM '+id));
  return (road?.result.segments??[]).flatMap(s=>{
   if(![s.p,s.q].some(p=>Math.hypot(p[0]-node[0],p[1]-node[1])<.007))return [];
   const v=drapeRoadSpan(s,ground)?.vertices;
   return v?edges([[v[0],v[2]],[v[3],v[5]],[v[6],v[8]]]):[];
  });
 }
 const cycle=edges(bike.rows.slice(8,11)),near=shoulder(539567262,points[2]),far=shoulder(171702744,points[3]);
 const faces=[],strips=[];
 function section(i,start,end,w,color){
  const [x,z]=points[i],dx=points[i+1][0]-x,dz=points[i+1][1]-z,len=Math.hypot(dx,dz);
  // Intersect each rail with the rendered edges and interpolate its mesh height.
  const rails=[-w,0,w].map(offset=>{
   const a=x-offset*dz/len,b=z+offset*dx/len;
   function hit(lines,reverse){
    if(!lines)return [a,ground(x,z)+.012,b];
    let best=null;
    for(const [p,q] of lines){
     const ex=q[0]-p[0],ez=q[2]-p[2],det=dx*ez-dz*ex;
     if(Math.abs(det)<1e-12)continue;
     const t=((p[0]-a)*ez-(p[2]-b)*ex)/det,u=((p[0]-a)*dz-(p[2]-b)*dx)/det;
     if(t<0||t>1||u<0||u>1)continue;
     if(!best||(reverse?t<best.t:t>best.t))best={t,p:p.map((v,k)=>v+u*(q[k]-v))};
    }
    return best?.p;
   }
   return [hit(start,false),hit(end,true)];
  });
  for(const [p,q] of rails){
   if(!p||!q||![...p,...q].every(Number.isFinite))return false;
   const run=((q[0]-p[0])*dx+(q[2]-p[2])*dz)/len;
   if(run<=0||Math.abs(q[1]-p[1])>run*.75)return false;
  }
  const quad=(c,a,b,d,e)=>faces.push([c,a,b,d],[c,a,d,e]);
  for(let j=0;j<2;j++)quad(color,...rails[j],rails[j+1][1],rails[j+1][0]);
  const foot=([x,,z])=>[x,ground(x,z),z];
  for(const j of [0,2]){
   const [p,q]=rails[j];quad(0x957557,p,q,foot(q),foot(p));
  }
  strips.push(rails);
  return true;
 }
 if(!section(0,null,cycle,.0025,0xc4ac83)||!section(1,cycle,near,.0025,0xc4ac83)||
    !section(2,near,far,.004,0x868784))return null;
 return {points,faces,strips};
}
