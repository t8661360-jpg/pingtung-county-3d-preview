import {sourceLayers} from './county-osm-v596.js';

// © OpenStreetMap contributors, ODbL. Bridge 651983167 v2 was absent
// from the bike layer. Use the two surveyed-in-OSM endpoints only.
const ends=[[120.4918496,22.4413271],[120.4919754,22.4417502]];
export function yingxia(geo,ground){
 const south=sourceLayers.bike.find(w=>w.id===651980145).points;
 const north=sourceLayers.bike.find(w=>w.id===1274413047).points;
 if(![south.at(-1),north[0]].every((p,i)=>p.every((v,j)=>v===ends[i][j])))return null;
 const [a,b]=ends.map(p=>geo(...p));
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 const center=a.map((v,i)=>(v+b[i])/2);
 const base=Math.max(ground(...a),ground(...b))+.034;
 const faces=[];
 function quad(c,a,b,d,e){faces.push([c,a,b,d],[c,a,d,e]);}
 const at=(t,w,h)=>[a[0]+t*len*dx-w*dz,base+h,a[1]+t*len*dz+w*dx];
 const strip=(c,l,r,u,v,y,z)=>quad(c,at(l,u,y),at(r,u,y),at(r,v,z),at(l,v,z));
 const sand=0xe5ca96,wood=0xa05536,teal=0x357f80;
 strip(0x847e72,0,1,-.012,.012,0,0);
 strip(sand,0,1,-.012,.012,-.009,-.009);
 for(const side of [-1,1]){
  const w=side*.012;
  strip(sand,0,1,w,w,-.009,0);
  strip(wood,0,1,w,w,.009,.012);
  strip(sand,0,1,w,w*.87,.012,.012);
  for(let i=0;i<=12;i++){
   const t=i/12,high=i===4||i===8;
   strip(wood,t-.006,t+.006,w,w,0,high?.035:.01);
   if(high)quad(wood,at(t,w-.0015,0),at(t,w+.0015,0),at(t,w+.0015,.035),at(t,w-.0015,.035));
  }
  strip(teal,.28,.72,0,side*.021,.046,.033);
  strip(sand,.28,.72,side*.021,side*.021,.033,.031);
  for(const t of [.28,.72])faces.push([wood,at(t,0,.046),at(t,side*.021,.033),at(t,0,.033)]);
 }
 strip(sand,.27,.73,-.0015,.0015,.0465,.0465);
 // Short adjoining cycleway sections. Keep the OSM bends and use
 // shared cross sections at each vertex, including both bridge caps.
 function approach(points,sign){
  let prev,run=0;
  for(let i=0;i<points.length;i++){
   const p=points[i],q=points[i+1]??p,r=points[i-1]??p;
   const n=Math.hypot(q[0]-r[0],q[1]-r[1]);
   run+=Math.hypot(p[0]-r[0],p[1]-r[1]);
   const h=Math.max(ground(...p)+.018,base-.13*run);
   const row=[-1,1].map(k=>i===0?at(sign===1?1:0,k*.012,0):
    [p[0]-k*sign*.012*(q[1]-r[1])/n,h,p[1]+k*sign*.012*(q[0]-r[0])/n]);
   if(prev){
    quad(0x997963,prev[0],prev[1],row[1],row[0]);
    for(const j of [0,1]){
     const foot=p=>[p[0],ground(p[0],p[2]),p[2]];
     quad(sand,prev[j],row[j],foot(row[j]),foot(prev[j]));
    }
   }
   prev=row;
  }
 }
 const back=south.slice(-3).reverse().map(p=>geo(...p));
 back[2]=back[1].map((v,i)=>v+.3*(back[2][i]-v));
 approach(back,-1);
 approach(north.slice(0,9).map(p=>geo(...p)),1);
 return {a,b,center,len,base,faces};
}
