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
 const g=new T.Group();g.name='東港鹽埔來源建築輪廓（外觀及高度示意）';scene.add(g);
 const buffer={positions:[],indices:[]},receipt=[],footprints=[];
 const wall=material('#ddd1b8'),baseMat=material('#aaa28b'),roof=material('#778b86'),templeRoof=material('#99634e');
 for(const source of HARBOR_FOOTPRINTS.filter(s=>s.kind==='building')){
  const p=planHarborBuilding(source,{geo,heightAt,landAt,clear,cover,footprintCheck,skirt:foundationSkirt});
  const info={id:source.id,version:source.version,name:source.name,source:'https://www.openstreetmap.org/way/'+source.id,sourceVertices:source.ring.length,levels:source.levels,mode:'source-footprint-illustrative-exterior'};
  if(!p.placed){receipt.push({...info,placed:false,reason:p.reason,geometry:p.geometry??null,supportFailure:p.supportFailure??null,failedPoint:p.failedPoint??null});continue;}
  appendSkirt(buffer,p.foundation);
  slab(g,p.ring,p.base,p.height,wall,source.name+'來源外牆');
  if(source.levels===3)for(let i=1;i<3;i++)slab(g,p.ring,p.base+p.height*i/3,.004,baseMat,source.name+'樓層色帶示意');
  slab(g,p.ring,p.base+p.height,.009,source.id==='1137160962'?templeRoof:roof,source.name+'屋頂示意');
  footprints.push({point:[p.x,p.z],radius:p.radius,kind:'source-harbor-building',sourceId:source.id,ring:p.ring.map(q=>[...q])});
  receipt.push({...info,placed:true,point:[p.x,p.z],sourceArea:p.sourceArea,cellSamples:p.sourceCellSamples,foundationSamples:p.foundation.samples,maxOriginalGap:p.foundation.maxGap,geometry:p.geometry??null,supportMode:p.supportMode,offset:0});
 }
 mountSkirts(g,buffer,baseMat,'東港鹽埔來源建築貼地基礎');
 return {receipt,footprints};
}
