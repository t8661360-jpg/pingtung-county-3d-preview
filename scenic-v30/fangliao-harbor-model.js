// Independent generalized geometry from NLSC EMAP and Fisheries Agency's
// existing-port plan. Does not depict planned extensions as already built.
const SOURCE={west:120.578,east:120.599,south:22.355,north:22.369,w:950,h:685};
export const HARBOR_GPS=([x,y])=>[SOURCE.west+x*(SOURCE.east-SOURCE.west)/SOURCE.w,SOURCE.north-y*(SOURCE.north-SOURCE.south)/SOURCE.h];
const pool=[[546,269],[580,277],[607,305],[628,316],[635,297],[641,299],[634,321],[646,323],[677,337],[678,350],[731,418],[760,398],[704,325],[696,322],[703,301],[681,272],[659,284],[652,287],[641,264],[621,238],[578,221],[529,227]];
// Local charted shoreline. The county cartographic silhouette shares this
// replacement edge between its visual wall, terrain top and walking mask.
const foreshore=[[549,154],[591,176],[616,192],[632,205],[641,222],[647,240],
 [648,249],[644,259],[639,265],[644,268],[652,288],[658,289],[667,282],
 [682,274],[705,303],[698,316],[704,326],[726,352],[744,375],[765,398],
 [735,426],[749,440],[774,471],[800,506]];
const anchors=[[340.3,570.3],[346.4,578]];
const same=([x,z],[y,v])=>Math.abs(x-y)<1e-5&&Math.abs(z-v)<1e-5;
export function portCountyEdge(ring,geo,worldToMap){
 const a=ring.findIndex(p=>same(p,anchors[0])),b=ring.findIndex(p=>same(p,anchors[1]));
 if(a<0||b<0||Math.abs(a-b)!==6)return ring;
 const surveyed=foreshore.map(p=>worldToMap(...geo(...HARBOR_GPS(p))));
 return a<b?[...ring.slice(0,a+1),...surveyed,...ring.slice(b)]:[...ring.slice(0,b+1),...surveyed.reverse(),...ring.slice(a)];
}
export function portTownOutline(shape,geo,worldToMap){
 return shape.replace(/M[^Z]+Z/gi,part=>{
  const n=part.match(/-?\d+(?:\.\d+)?/g).map(Number),points=[];
  for(let i=0;i<n.length;i+=2)points.push(n.slice(i,i+2));
  const mapped=portCountyEdge(points,geo,worldToMap);
  return mapped===points?part:'M'+mapped.map(p=>p.map(n=>n.toFixed(5)).join(',')).join('L')+'Z';
 });
}
const outer=[[554,275],[580,286],[602,314],[646,331],[732,424],[763,399]];
const edge=[[644,267],[655,289],[665,282],[681,273],[703,301]];
const docks=[[[676,337],[678,350],[731,418],[760,398]],[[732,418],[760,398],[705,327]]];
const boats=[[[686,351],[698,366]],[[700,371],[712,388]],[[737,395],[748,387]],[[706,340],[718,355]],[[640,310],[651,316]]];
const inside=(ring,x,z)=>{let value=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])value=!value;
}return value;};
export function fangliaoHarbor(geo){
 const p=p=>geo(...HARBOR_GPS(p)),rim=pool.map(p),a=outer.map(p),b=edge.map(p),mouth=p([620,263]),center=p([668,329]);
 const rect=r=>[Math.min(...r.map(x=>x[0])),Math.min(...r.map(x=>x[1])),Math.max(...r.map(x=>x[0])),Math.max(...r.map(x=>x[1]))];
 const bounds=rect(rim);
 // The relief meshes have coarser spacing than the county top. Clip only their
 // sea-side overhang, using the same continuous charted shore and open water.
 const webSea=[...foreshore, [655,540],[490,423],[424,261],[425,176],[493,115]].map(p);
 const visibleSea={rim:webSea,bounds:rect(webSea)};
 const coastWall=foreshore.map(p);
 const shape=coastWall.map(([x,z])=>[x-.14,z]);
 const other=coastWall.map(([x,z])=>[x+.23,z]).reverse();
 const cutWall=[...shape,...other];
 const wallClip={rim:cutWall,bounds:rect(cutWall)};
 return {center,mouth,rim,bounds,visibleSea,coastWall,wallClip,outer:a,inner:b,docks:docks.map(t=>t.map(p)),boats:boats.map(t=>t.map(p)),
  water(x,z){return x>=bounds[0]&&x<=bounds[2]&&z>=bounds[1]&&z<=bounds[3]&&inside(rim,x,z);},
  near(x,z,r=1.1){return x>=bounds[0]-r&&x<=bounds[2]+r&&z>=bounds[1]-r&&z<=bounds[3]+r;}
 };
}
