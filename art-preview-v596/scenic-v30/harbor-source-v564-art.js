import {townHall,districtHalls} from './civic-footprints-v596.js';
import * as T from 'three';
import {HARBOR_FOOTPRINTS,planHarborBuilding} from './harbor-source-v564.js?v=v566';
import {polygonCellCover} from './continuity-v563.js?v=v563';
import {foundationSkirt} from './ground-contact-v560.js?v=v562';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v562';
const shape=ring=>new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.90});
function slab(group,ring,y,depth,m,name){
 const geo=new T.ExtrudeGeometry(shape(ring),{depth,bevelEnabled:false});geo.rotateX(-Math.PI/2);
 const mesh=new T.Mesh(geo,m);mesh.name=name;mesh.position.y=y;mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
}
export function mountHarborBuildings(scene,{geo,heightAt,landAt,clear,footprintCheck,cover=polygonCellCover}){
 const g=new T.Group();g.name='港區與公所來源建築輪廓（外觀及高度示意）';scene.add(g);
 const buffer={positions:[],indices:[]},receipt=[],footprints=[];
 const wall=material('#ddd1b8'),baseMat=material('#aaa28b'),roof=material('#778b86'),templeRoof=material('#99634e');
 for(const source of [...HARBOR_FOOTPRINTS.filter(s=>s.kind==='building'),townHall,...districtHalls]){
  const p=planHarborBuilding(source,{geo,heightAt,landAt,clear,cover,footprintCheck,skirt:foundationSkirt});
  const info={town:source.town,id:source.id,version:source.version,name:source.name,source:'https://www.openstreetmap.org/way/'+source.id,sourceVertices:source.ring.length,levels:source.levels,mode:'source-footprint-illustrative-exterior'};
  if(!p.placed){receipt.push({...info,placed:false,reason:p.reason,geometry:p.geometry??null,supportFailure:p.supportFailure??null,failedPoint:p.failedPoint??null});continue;}
  appendSkirt(buffer,p.foundation);
  // Approximate storey pitch 3.6 m at the local horizontal scale.
  // Two rows when no storey count is tagged. No vertical survey implied.
  const civic=source===townHall||!!source.town;
  // V5.96 manual: at .013 per storey the township offices drew as flat grey
  // specks beside the game-scale houses; .03 per storey reads as a building.
  const rows=source.levels??2,height=civic?rows*.03:p.height;
  slab(g,p.ring,p.base,height,wall,source.name+'來源外牆');
  if(civic)civicWindows(g,p.ring,p.base,height,rows);
  else if(source.levels===3)for(let i=1;i<3;i++)slab(g,p.ring,p.base+height*i/3,.004,baseMat,source.name+'樓層色帶示意');
  slab(g,p.ring,p.base+height,civic?.003:.009,source.id==='1137160962'?templeRoof:roof,source.name+'屋頂示意');
  footprints.push({point:[p.x,p.z],radius:p.radius,kind:'source-harbor-building',sourceId:source.id,ring:p.ring.map(q=>[...q])});
  receipt.push({...info,placed:true,base:p.base,radius:p.radius,height,point:[p.x,p.z],sourceArea:p.sourceArea,cellSamples:p.sourceCellSamples,foundationSamples:p.foundation.samples,maxOriginalGap:p.foundation.maxGap,geometry:p.geometry??null,supportMode:p.supportMode,offset:0});
 }
 mountSkirts(g,buffer,baseMat,'港區與公所來源建築貼地基礎');
 return {receipt,footprints};
}

// A single decorative mesh per building. Window spacing and levels are illustrative.
export function civicWindows(group,ring,base,height,rows){
 const vertices=[];
 for(const [i,a] of ring.entries()){
  const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1];
  const count=Math.floor(Math.hypot(dx,dz)/.014);
  const point=(t,y)=>[a[0]+t*dx,base+height*y,a[1]+t*dz];
  for(let j=0;j<count;j++)for(let k=0;k<rows;k++){
   const left=(j+.19)/count,right=(j+.81)/count,low=(k+.33)/rows,high=(k+.77)/rows;
   const p=point(left,low),q=point(right,low),r=point(right,high),s=point(left,high);
   vertices.push(...p,...q,...r,...p,...r,...s);
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:'#547271',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.name='窗帶示意';group.add(mesh);
}
