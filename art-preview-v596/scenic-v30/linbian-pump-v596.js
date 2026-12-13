// © OpenStreetMap contributors, ODbL. Station grounds 646139558 v1
// and waterway=dam 646139557 v1. These are not building footprints.
const lot=[[120.4895134,22.4429897],[120.4894387,22.4428343],[120.4896652,22.4427221],
 [120.4897376,22.4426919],[120.4897189,22.4426465],[120.4899267,22.4425602],
 [120.4899454,22.4426077],[120.4901532,22.4425106],[120.4902466,22.4427113]];
const axis=[[120.4896943,22.442707],[120.4895398,22.4423688]];
export function linbianPump(geo,ground){
 const ring=lot.map(p=>geo(...p)),[a,b]=axis.map(p=>geo(...p));
 const heights=[...ring,a,b].map(p=>ground(...p));
 if(!heights.every(Number.isFinite)||Math.max(...heights)-Math.min(...heights)>.025)return null;
 const base=Math.max(...heights)+.014,faces=[];
 function quad(c,a,b,d,e){faces.push([c,a,b,d],[c,a,d,e]);}
 function frame(p,q){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
  const dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len;
  const at=(u,v,h)=>[p[0]+dx*u-dz*v,base+h,p[1]+dz*u+dx*v];
  function box(c,x,z,w,d,y,h){
   const row=t=>[at(x,z,t),at(x+w,z,t),at(x+w,z+d,t),at(x,z+d,t)];
   const low=row(y),high=row(h);
   quad(c,...high);
   for(let i=0;i<4;i++){const k=(i+1)%4;quad(c,low[i],low[k],high[k],high[i]);}
  }
  return {len,at,box};
 }
 const {at,box}=frame(ring[0],ring.at(-1));
 const stone=0xc2baa5,cream=0xf5dfb1,teal=0x337f84,glass=0x426779;
 // Keep the actual concave site boundary, including the projection over water.
 const top=ring.map(([x,z])=>[x,base,z]);
 for(let i=0;i<top.length;i++){
  const p=top[i],q=top[(i+1)%top.length],foot=([x,,z])=>[x,ground(x,z)-.002,z];
  quad(stone,p,q,foot(q),foot(p));
 }
 // The fan starts inside the projecting section's horizontal interval.
 const hub=at(.16,.039,0);
 for(let i=0;i<top.length;i++)faces.push([0xdfd1b3,hub,top[i],top[(i+1)%top.length]]);
 // Indicative low-rise hall and annex. No surveyed facade or heights.
 box(cream,.123,.014,.143,.048,0,.042);
 box(teal,.119,.011,.151,.054,.042,.047);
 box(cream,.022,.015,.065,.037,0,.027);
 box(teal,.019,.012,.071,.043,.027,.032);
 for(let i=0;i<6;i++){
  const x=.129+i*.023;
  box(glass,x,.0615,.016,.0015,.014,.034);
  box(glass,x,.013,.016,.0015,.014,.034);
  box(stone,x-.003,.061,.002,.004,0,.041);
 }
 box(glass,.03,.051,.048,.002,.011,.022);
 box(0xab6840,.087,.027,.001,.014,0,.021);
 const dam=frame(a,b);
 dam.box(stone,-.003,-.009,dam.len+.006,.018,.006,.013);
 for(const t of [0,.25,.5,.75,1])
  dam.box(0xa9a691,t*dam.len-.004,-.011,.008,.022,-.016,.006);
 for(const z of [-.009,.008])dam.box(cream,0,z,dam.len,.001,.013,.017);
 return {ring,a,b,base,faces,center:[(a[0]+hub[0])/2,(a[1]+hub[2])/2]};
}
