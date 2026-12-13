// © OpenStreetMap contributors, ODbL 1.0, Geofabrik Taiwan 2026-12-11.
export const townHall={"id":"929277203","version":8,"name":"東港鎮公所","kind":"building","levels":null,"ring":[[120.4592065,22.4637293],[120.4593448,22.4636934],[120.4594865,22.4641351],[120.4593787,22.4641645],[120.4593589,22.4641476],[120.4589855,22.4642474],[120.4589087,22.4640411],[120.4589489,22.4640247],[120.4589303,22.4639697],[120.4589658,22.4639595],[120.4589745,22.4639851],[120.4592647,22.4639012]]};
export const fangshanSources=[
 {"id":"980070765","version":3,"name":"第一月台","kind":"platform","levels":null,"ring":[[120.6587215,22.267471],[120.6587096,22.267442],[120.660707,22.2667369],[120.660719,22.266766]]},
 {"id":"980070766","version":2,"name":"第二月台","kind":"platform","levels":null,"ring":[[120.6587888,22.2675346],[120.658806,22.2675759],[120.6607285,22.2668911],[120.6607113,22.2668498]]},
 {"id":"395071432","version":3,"name":"枋山車站","kind":"building","levels":null,"ring":[[120.6594033,22.2670764],[120.659436,22.2671594],[120.6595247,22.2671294],[120.6595368,22.2671418],[120.6596315,22.2671098],[120.6596225,22.2670871],[120.6596859,22.2670656],[120.6596596,22.266999],[120.6596038,22.2670179],[120.6595939,22.2669927],[120.65945,22.2670414],[120.6594567,22.2670584]]}
];
// Keep source scale and heading. Shift each side outward only enough
// to clear the widened single display track. The hall follows platform 1.
export function fangshanLayout(geo,rail,distance){
 const rings=fangshanSources.map(s=>s.ring.map(p=>geo(...p)));
 const [a,b]=rings[0].slice(1,3),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const normal=[-dz/length,dx/length];
 const shifted=(ring,t)=>ring.map(p=>p.map((v,j)=>v+normal[j]*t));
 function offset(ring,side){
  for(let step=0;step<=40;step++){
   const t=step*side*.005;
   const points=shifted(ring,t);
   if(points.every((p,i)=>{
    const q=points[(i+1)%points.length];
    for(let k=0;k<50;k++)if(distance(p.map((x,j)=>x+(q[j]-x)*k/50),rail)<.078)return false;
    return true;
   }))return t;
  }
  throw Error('Fangshan platform clearance');
 }
 const one=offset(rings[0],1),two=offset(rings[1],-1);
 return rings.map((source,i)=>{
  const shift=i===1?two:one,ring=shifted(source,shift);
  const point=[0,1].map(j=>ring.reduce((sum,p)=>sum+p[j],0)/ring.length);
  return {...fangshanSources[i],shift,ring,point};
 });
}
