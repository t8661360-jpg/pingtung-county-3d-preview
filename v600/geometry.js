// V6 source-derived administrative mask; not a surveyed coast or river polygon.
// Existing county-geometry.js uses explicit M/L/Z paths in its documented map projection.
export function makeLandMask(towns){
 const groups=towns.map(t=>{
  const cmds=[...t.shape.matchAll(/([MLZ])([^MLZ]*)/g)];
  if(cmds.map(c=>c[0]).join('')!==t.shape)throw Error('unsupported town path '+t.id);
  const edges=[];let first=null,last=null;
  for(const [,cmd,raw] of cmds){
   if(cmd==='Z'){if(!first||!last||raw.trim())throw Error('invalid town closure '+t.id);edges.push([last,first]);first=last=null;continue;}
   const p=raw.split(',').map(Number);
   if(p.length!==2||!p.every(Number.isFinite))throw Error('invalid town coordinate '+t.id);
   if(cmd==='M'){if(first)throw Error('unclosed town path '+t.id);first=last=p;}else{if(!last)throw Error('missing town start '+t.id);edges.push([last,p]);last=p;}
  }
  if(first||edges.length<3)throw Error('invalid town rings '+t.id);
  return edges;
 });
 const cache=new Map();
 return (lon,lat)=>{
  if(!Number.isFinite(lon)||!Number.isFinite(lat))return false;
  const x=88+(lon-120.30)*872,y=66+(22.90-lat)*945,key=y.toFixed(8);
  let intervals=cache.get(key);
  if(!intervals){
   intervals=[];
   for(const edges of groups){
    const hits=[];
    for(const [a,b] of edges)if((a[1]>y)!==(b[1]>y))hits.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
    hits.sort((a,b)=>a-b);
    if(hits.length%2)throw Error('odd town boundary crossings');
    for(let i=0;i<hits.length;i+=2)intervals.push([hits[i],hits[i+1]]);
   }
   intervals.sort((a,b)=>a[0]-b[0]);const merged=[];
   for(const i of intervals){const l=merged.at(-1);if(l&&i[0]<=l[1])l[1]=Math.max(l[1],i[1]);else merged.push(i);}
   intervals=merged;
   if(cache.size>=4096)cache.clear();cache.set(key,intervals);
  }
  return intervals.some(([a,b])=>x>=a&&x<=b);
 };
}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>{const l=Math.hypot(...a);if(!(l>0))throw Error('zero view vector');return a.map(v=>v/l);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function corners({min,max}){return [min[0],max[0]].flatMap(x=>[min[1],max[1]].flatMap(y=>[min[2],max[2]].map(z=>[x,y,z])));}
export function fitOverview(bounds,aspect,fov=45,margin=1.12){
 if(!(aspect>0&&fov>0&&fov<180&&margin>=1)||![...bounds.min,...bounds.max].every(Number.isFinite))throw Error('invalid overview bounds');
 const target=bounds.min.map((v,i)=>(v+bounds.max[i])/2),dir=norm([-.45,.72,.62]),right=norm(cross([0,1,0],dir)),up=cross(dir,right),tv=Math.tan(fov*Math.PI/360),th=tv*aspect;
 let distance=1,radius=0;
 for(const p of corners(bounds)){const v=p.map((n,i)=>n-target[i]);radius=Math.max(radius,Math.hypot(...v));distance=Math.max(distance,dot(v,dir)+Math.max(1,margin*Math.abs(dot(v,right))/th,margin*Math.abs(dot(v,up))/tv));}
 return {target,position:target.map((v,i)=>v+distance*dir[i]),distance,far:Math.max(3500,distance+radius+100),maxDistance:Math.max(1800,distance*1.35),right,up,dir};
}
export function compactMesh(positions,classes,indices){
 const remap=new Int32Array(classes.length);remap.fill(-1);
 const compactIndices=new Uint32Array(indices.length),used=[];
 for(let i=0;i<indices.length;i++){const old=indices[i];if(!Number.isInteger(old)||old<0||old>=classes.length)throw Error('invalid terrain index');if(remap[old]<0){remap[old]=used.length;used.push(old);}compactIndices[i]=remap[old];}
 if(!used.length)return {positions:new Float32Array(),classes:new Uint8Array(),indices:compactIndices,bounds:null};
 const p=new Float32Array(used.length*3),c=new Uint8Array(used.length),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<used.length;i++){const old=used[i];c[i]=classes[old];for(let j=0;j<3;j++){const v=positions[old*3+j];p[i*3+j]=v;min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v);}}
 return {positions:p,classes:c,indices:compactIndices,bounds:{min,max}};
}

// Archived 2021 mainland outline for visual context, not a surveyed shoreline.
export function makeMainlandMask(rings){
 if(!Array.isArray(rings)||!rings.length)throw Error('missing mainland reference');
 return makeLandMask(rings.map((ring,i)=>{
  if(ring.length<3||ring.some(p=>p.length!==2||!p.every(Number.isFinite)))throw Error('invalid mainland ring');
  return {id:'mainland-'+i,shape:ring.map(([lon,lat],j)=>(j?'L':'M')+(88+(lon-120.30)*872)+','+(66+(22.90-lat)*945)).join('')+'Z'};
 }));
}
