import * as T from 'three';
import {fitBeachShore,beachRows,BEACH_BANDS,beachPatchClear} from './beach-shore-model.js?v=v527-global';
import {fitDryBeachRows} from './continuity-v563.js?v=v563';
export function mountCountyBeaches(scene,beaches,landAt,clear,heightAt=()=>0){
 const vertices=[],rgba=[],faces=[],counts={};
 const ink=BEACH_BANDS.map(b=>new T.Color(b[2]));
 for(const {name,town,points} of beaches){
  const side=town==='T22'?'isle':'main';let count=0;
  // Liuqiu's coast ring sits ~0.4 outside its land mask, so a named patch fitted
  // to the mask fans out across the island's continuous sand ring (visual-continuity
  // mountBeaches) as a pale spur into the sea. The ring already draws these beaches.
  if(side==='isle'){counts[name]=0;continue;}
  for(const run of fitBeachShore(points,landAt,side,clear)){
   let last=null,previous=null;
   for(const raw of beachRows(run,landAt,side,clear)){
    const row=fitDryBeachRows(raw,heightAt,landAt,side);
    if(!row){last=null;previous=null;continue;}
    const start=vertices.length/3;
    row.forEach(({point:[x,z],y,alpha},i)=>{vertices.push(x,y,z);rgba.push(ink[i].r,ink[i].g,ink[i].b,alpha);});
    if(last!==null&&beachPatchClear(previous,row,clear)){for(let k=0;k<row.length-1;k++)faces.push(last+k,start+k,last+k+1,last+k+1,start+k,start+k+1);count++;}
    last=start;previous=row;
   }
  }
  counts[name]=count;
 }
 if(faces.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(faces);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1}));
  m.name='沿岸線砂灘縮景（非實測）';scene.add(m);
 }
 return counts;
}
