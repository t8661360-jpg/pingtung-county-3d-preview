import * as T from 'three';
// V5.96 hourly pass (U16): named inland lakes (龍鑾潭, 牡丹水庫) were only a
// blurred blue-green tint from coarse ESA WorldCover water cells (≈1.1 units
// each), which read as a fuzzy smudge. This module picks the WorldCover class-80
// component under each named seed, removes that tint from the cover texture, and
// draws a crisp, rounded water surface with a thin sandy rim draped on the
// terrain. Visual only: the source grid, landAt and all placement rules keep the
// original cells.
export const INLAND_LAKES=[
 {id:'longluan',name:'龍鑾潭',lon:120.7395,lat:21.9835},
 {id:'mudan',name:'牡丹水庫',lon:120.7845,lat:22.1455}
];
export function planInlandLakes(cover,geo,landAt,seeds=INLAND_LAKES){
 const {w,h,west,north,dx,dy,grid}=cover,lakes=[];
 const cellOf=(lon,lat)=>{const i=Math.floor((lon-west)/dx),j=Math.floor((lat-north)/dy);return i>=0&&j>=0&&i<w&&j<h?j*w+i:-1;};
 for(const s of seeds){
  let start=-1,best=1e9;const c0=cellOf(s.lon,s.lat);if(c0<0)continue;
  const ci=c0%w,cj=(c0/w)|0;
  for(let j=cj-3;j<=cj+3;j++)for(let i=ci-3;i<=ci+3;i++){if(i<0||j<0||i>=w||j>=h||grid[j*w+i]!==80)continue;const d=Math.hypot(i-ci,j-cj);if(d<best){best=d;start=j*w+i;}}
  if(start<0)continue;
  const cells=new Set([start]),stack=[start];
  while(stack.length&&cells.size<60){const k=stack.pop(),x=k%w,y=(k/w)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const q=Y*w+X;if(grid[q]===80&&!cells.has(q)){cells.add(q);stack.push(q);}}}
  // Only genuinely inland, small bodies (never a sea-connected component).
  if(cells.size>=60)continue;
  let wet=0;for(const k of cells){const p=geo(west+((k%w)+.5)*dx,north+(((k/w)|0)+.5)*dy);if(!landAt(p[0],p[1]))wet++;}
  if(wet)continue;
  lakes.push({...s,cells});
 }
 return lakes;
}
// Replace the inland-water tint of the lake cells with the surrounding dry-cover colour.
export function clearLakeCover(rgba,classes,cover,lakes){
 const {w,h,grid}=cover;let cleared=0;
 for(const lake of lakes)for(const k of lake.cells){
  const x=k%w,y=(k/w)|0,sum=[0,0,0];let n=0;
  for(let r=1;r<=3&&!n;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const q=Y*w+X;if(grid[q]===80||grid[q]===0)continue;for(let p=0;p<3;p++)sum[p]+=rgba[q*4+p];n++;}
  if(n)for(let p=0;p<3;p++)rgba[k*4+p]=Math.round(sum[p]/n);
  classes[k*4+3]=0;cleared++;
 }
 return cleared;
}
function lakeField(cover,cells){
 const {w,dx,dy,west,north}=cover;let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;
 for(const k of cells){const i=k%w,j=(k/w)|0;i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}
 i0-=2;j0-=2;i1+=2;j1+=2;const W=i1-i0+1,H=j1-j0+1,raw=new Float32Array(W*H),soft=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)raw[j*W+i]=cells.has((j+j0)*w+i+i0)?1:0;
 // 3×3 binomial blur rounds the square cell corners into a natural outline.
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0,n=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=i+a,Y=j+b;if(X<0||Y<0||X>=W||Y>=H)continue;const t=(a?1:2)*(b?1:2);s+=t*raw[Y*W+X];n+=t;}soft[j*W+i]=s/n;}
 const at=(lon,lat)=>{const u=(lon-west)/dx-.5-i0,v=(lat-north)/dy-.5-j0;const iu=Math.max(0,Math.min(W-2,Math.floor(u))),iv=Math.max(0,Math.min(H-2,Math.floor(v)));const fu=Math.max(0,Math.min(1,u-iu)),fv=Math.max(0,Math.min(1,v-iv));const g=(a,b)=>soft[(iv+b)*W+iu+a];return g(0,0)*(1-fu)*(1-fv)+g(1,0)*fu*(1-fv)+g(0,1)*(1-fu)*fv+g(1,1)*fu*fv;};
 return {at,lon0:west+i0*dx,lat0:north+j0*dy,lon1:west+(i1+1)*dx,lat1:north+(j1+1)*dy};
}
// Marching squares, filled: every fine square contributes the part above threshold.
function contourFill(field,threshold,step,geo,yAt,out){
 const {at,lon0,lat0,lon1,lat1}=field,nx=Math.ceil((lon1-lon0)/step),ny=Math.ceil(Math.abs(lat1-lat0)/step),sy=Math.sign(lat1-lat0);
 let tris=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=[[lon0+i*step,lat0+sy*j*step],[lon0+(i+1)*step,lat0+sy*j*step],[lon0+(i+1)*step,lat0+sy*(j+1)*step],[lon0+i*step,lat0+sy*(j+1)*step]],v=c.map(p=>at(...p));
  if(v.every(x=>x<threshold))continue;const poly=[];
  for(let k=0;k<4;k++){const a=c[k],b=c[(k+1)%4],va=v[k],vb=v[(k+1)%4];if(va>=threshold)poly.push(a);if((va>=threshold)!==(vb>=threshold)){const t=(threshold-va)/(vb-va);poly.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}
  if(poly.length<3)continue;
  const pts=poly.map(([lon,lat])=>{const p=geo(lon,lat);return [p[0],yAt(p[0],p[1]),p[1]];});
  for(let k=1;k+1<pts.length;k++){out.push(...pts[0],...pts[k+1],...pts[k]);tris++;}
 }
 return tris;
}
export function mountInlandLakes(scene,cover,lakes,{geo,heightAt}){
 const g=new T.Group();g.name='內陸湖泊水面（龍鑾潭、牡丹水庫；WorldCover 水體美術示意）';scene.add(g);
 const rim=[],water=[],receipt={mode:'inland-lake-crisp-v596',lakes:[]};
 const step=cover.dx/6;
 for(const lake of lakes){
  const field=lakeField(cover,lake.cells),hs=[];
  // A lake is level: use the 5th percentile of the ground under the open water as
  // the surface, and only follow the terrain where it rises above that level.
  for(let lon=field.lon0;lon<field.lon1;lon+=step)for(let lat=field.lat0;Math.abs(lat-field.lat0)<Math.abs(field.lat1-field.lat0);lat+=Math.sign(field.lat1-field.lat0)*step){const f=field.at(lon,lat);if(f<.39)continue;const p=geo(lon,lat);(lake.waterPts||=[]).push(p);if(f<.48)continue;hs.push(heightAt(p[0],p[1])||0);}
  hs.sort((a,b)=>a-b);const level=hs.length?hs[Math.floor(hs.length*.05)]:0;
  const ground=(x,z)=>Math.max(heightAt(x,z)||0,level);
  const r=contourFill(field,.39,step,geo,(x,z)=>(heightAt(x,z)||0)+.035,rim),t=contourFill(field,.48,step,geo,(x,z)=>ground(x,z)+.05,water);
  receipt.lakes.push({id:lake.id,name:lake.name,cells:lake.cells.size,level:+level.toFixed(3),rimTriangles:r,waterTriangles:t});
 }
 const mesh=(arr,color,rough,name,order)=>{if(!arr.length)return;const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));geom.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(arr.length).map((_,i)=>i%3===1?1:0),3));/* flat water: up normals, no draped facet shading */const m=new T.Mesh(geom,new T.MeshStandardMaterial({color,roughness:rough,metalness:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2-order,polygonOffsetUnits:-2-order}));m.name=name;m.receiveShadow=true;m.renderOrder=order;g.add(m);};
 mesh(rim,0xcdc898,.95,'內陸湖泊沙岸',1);
 mesh(water,0x4fa6bd,.32,'內陸湖泊水面',2);
 return receipt;
}
// V5.96 :51 (U41): world-space test for "on the drawn lake or its sandy rim"
// of a mounted lake, so rivers stop just outside the rim (visual only).
export function inlandLakeWater(lakes,r=.16){
 const pts=lakes.flatMap(l=>l.waterPts||[]),cell=new Map(),key=(i,j)=>i+','+j;
 for(const p of pts){const k=key(Math.floor(p[0]),Math.floor(p[1]));if(!cell.has(k))cell.set(k,[]);cell.get(k).push(p);}
 return (x,z)=>{for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++)for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++)for(const p of cell.get(key(i,j))||[])if(Math.hypot(p[0]-x,p[1]-z)<r)return true;return false;};
}
