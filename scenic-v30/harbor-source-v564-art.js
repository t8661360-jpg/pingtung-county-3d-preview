import * as T from 'three';
import {HARBOR_FOOTPRINTS,planHarborBuilding} from './harbor-source-v564.js?v=v566';
import {polygonCellCover} from './continuity-v563.js?v=v563';
import {foundationSkirt} from './ground-contact-v560.js?v=v562';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v562';
import {HARBOR_TILE_SIZE,harborFacadeStyle,harborFacadeTile,harborSideUV,identicalPositions} from './harbor-facade-detail.js';
const shape=ring=>new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.90});
function slab(group,ring,y,depth,m,name){
 const geo=new T.ExtrudeGeometry(shape(ring),{depth,bevelEnabled:false});geo.rotateX(-Math.PI/2);
 const mesh=new T.Mesh(geo,m);mesh.name=name;mesh.position.y=y;mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
 return mesh;
}
function detailWall(mesh,ring,depth,style,levels){
 const fallback={mode:'flat-wall-fallback',style,geometryChanged:false,extraMeshes:0,surveyedFacade:false};
 const data=harborFacadeTile(style);if(!data)return fallback;
 let bad=false,wallQuads=0;
 const UVGenerator={
  generateTopUV(){return [new T.Vector2(.025,.94),new T.Vector2(.025,.94),new T.Vector2(.025,.94)];},
  generateSideWallUV(_geometry,vertices,...indices){
   const p=indices.map(i=>Array.from(vertices.slice(i*3,i*3+3))),q=harborSideUV(p,depth,levels);
   if(!q){bad=true;return indices.map(()=>new T.Vector2(.025,.94));}
   wallQuads++;return q.uv.map(([u,v])=>new T.Vector2(u,v));
  }
 };
 const detail=new T.ExtrudeGeometry(shape(ring),{depth,bevelEnabled:false,UVGenerator});detail.rotateX(-Math.PI/2);
 const uv=detail.attributes.uv,old=mesh.geometry.attributes.position.array;
 if(bad||!wallQuads||uv.count!==detail.attributes.position.count||!Array.from(uv.array).every(Number.isFinite)||!identicalPositions(old,detail.attributes.position.array)||!identicalPositions(mesh.geometry.attributes.normal.array,detail.attributes.normal.array)){detail.dispose();return fallback;}
 const texture=new T.DataTexture(data,HARBOR_TILE_SIZE,HARBOR_TILE_SIZE,T.RGBAFormat);
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.wrapT=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.90,map:texture});
 mesh.geometry.dispose();mesh.geometry=detail;mesh.material=m;
 return {mode:'illustrative-mipmapped-facade',style,wallQuads,vertices:detail.attributes.position.count,levels,textureBytes:data.byteLength,geometryChanged:false,normalChanged:false,extraMeshes:0,surveyedFacade:false};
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
  const facade=detailWall(slab(g,p.ring,p.base,p.height,wall,source.name+'來源外牆'),p.ring,p.height,harborFacadeStyle(source.id),source.levels===3?3:1);
  if(source.levels===3)for(let i=1;i<3;i++)slab(g,p.ring,p.base+p.height*i/3,.004,baseMat,source.name+'樓層色帶示意');
  slab(g,p.ring,p.base+p.height,.009,source.id==='1137160962'?templeRoof:roof,source.name+'屋頂示意');
  footprints.push({point:[p.x,p.z],radius:p.radius,kind:'source-harbor-building',sourceId:source.id,ring:p.ring.map(q=>[...q])});
  receipt.push({...info,placed:true,point:[p.x,p.z],sourceArea:p.sourceArea,cellSamples:p.sourceCellSamples,foundationSamples:p.foundation.samples,maxOriginalGap:p.foundation.maxGap,geometry:p.geometry??null,supportMode:p.supportMode,offset:0,facade});
 }
 mountSkirts(g,buffer,baseMat,'東港鹽埔來源建築貼地基礎');
 return {receipt,footprints};
}
