import {sourceLayers} from './county-osm-v596.js';

// OSM direction, last approach segment, first departure segment.
// Only the horizontal trace is sourced. Camber and parapets are illustrative.
const crossings={
 ringEast:[[1014326536,522538888,1014326535],[1014326537,1014326538,443173720]],
 first:[[1274413050,539567262,1274413049],[1274413052,1274413051,171702744]],
 sixth:[[852338280,224228580,416885053],[852338282,308058457,852338281]],
 sankong:[[430892177,171702744,522537914],[430892178,522537912,539567262]]
};
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function sankong(plans,geo,heightAt,clear){
 return bayCrossing('sankong',plans,geo,heightAt,clear);
}
export function bayCrossing(key,plans,geo,heightAt,clear){
 const pairs=crossings[key];
 const segments=id=>plans.find(p=>p.name.endsWith(' OSM '+id))?.result.segments;
 const decks=[];
 for(const [id,before,after] of pairs){
  const way=sourceLayers.bay.find(w=>w.id===id&&w.kind==='bridge');
  const a=segments(before)?.at(-1),b=segments(after)?.[0];
  if(!way||!a||!b||a.halfWidth!==b.halfWidth)return null;
  const path=way.points.map(p=>geo(...p));
  if(distance(path[0],a.q)>1e-7||distance(path.at(-1),b.p)>1e-7)return null;
  const length=path.slice(1).reduce((s,p,i)=>s+distance(p,path[i]),0);
  const rows=[];
  let run=0;
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
   const len=Math.hypot(dx,dz),n=Math.ceil(len/.016);
   if(!(len>0))return null;
   for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,f=(run+t*len)/length;
    const {nx,nz}=!j?a:i===path.length-1&&j===n?b:{nx:-dz/len,nz:dx/len};
    const row=[];
    for(const k of [-1,0,1]){
     const u=x+t*dx+k*a.halfWidth*nx,v=z+t*dz+k*a.halfWidth*nz;
     const h=heightAt(u,v)+.052+Math.min(.012,length*.03)*Math.sin(Math.PI*f);
     const prev=rows.at(-1)?.[k+1];
     if(!clear(u,v,.004,id)||!Number.isFinite(h)||prev&&Math.abs(h-prev[1])>.16*Math.hypot(u-prev[0],v-prev[2]))return null;
     row.push([u,h,v]);
    }
    rows.push(row);
   }
   run+=len;
  }
  decks.push({id,length,rows});
 }
 return decks;
}

export function bridgeFaces(decks){
 const asphalt=[],concrete=[];
 function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d);}
 for(const {rows} of decks)for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<2;j++)quad(asphalt,a[j],b[j],b[j+1],a[j+1]);
  for(const j of [0,2]){
   const edge=(r,y,inset=0)=>r[j].map((v,k)=>v+(k===1?y:inset*(r[1][k]-v)));
   quad(concrete,edge(a,-.026),edge(b,-.026),edge(b,.009),edge(a,.009));
   quad(concrete,edge(a,.009),edge(b,.009),edge(b,.009,.12),edge(a,.009,.12));
   quad(concrete,edge(a,.009,.12),edge(b,.009,.12),edge(b,0,.12),edge(a,0,.12));
  }
 }
 return {asphalt,concrete};
}

// © OpenStreetMap contributors, ODbL. Western part of water=river
// way 1273953910 v1, vertices 0–27 and 96–107. Eastern cut is illustrative.
export function sixthChannel(geo){
 return [
  [120.4892513, 22.4428931],
  [120.4928702, 22.4412668],
  [120.4933664, 22.4413114],
  [120.49375, 22.4414602],
  [120.4937824, 22.4414343],
  [120.4936999, 22.4413011],
  [120.4935396, 22.441309],
  [120.4934818, 22.4412775],
  [120.4934865, 22.4412415],
  [120.4936326, 22.441224],
  [120.4940735, 22.440954],
  [120.4943343, 22.4407577],
  [120.4945619, 22.4406736],
  [120.4947042, 22.4406578],
  [120.4953395, 22.4405018],
  [120.4961665, 22.4404474],
  [120.4966728, 22.440365],
  [120.4967165, 22.440372],
  [120.4969023, 22.4404983],
  [120.4969042, 22.4405421],
  [120.4969289, 22.4405579],
  [120.4969839, 22.4405631],
  [120.4971072, 22.4410802],
  [120.4971242, 22.4412538],
  [120.4974865, 22.4412661],
  [120.4973973, 22.4408567],
  [120.4972589, 22.4405798],
  [120.4973281, 22.4405596],
  [120.4972191, 22.4402791],
  [120.4971925, 22.4403002],
  [120.496853, 22.4402037],
  [120.4954382, 22.4402371],
  [120.4950759, 22.4403475],
  [120.4941485, 22.4406841],
  [120.4936364, 22.440961],
  [120.4934486, 22.4409716],
  [120.4931072, 22.4409523],
  [120.4928303, 22.4409768],
  [120.4921722, 22.4411398],
  [120.4891811, 22.4425719],
 ].map(p=>geo(...p));
}
