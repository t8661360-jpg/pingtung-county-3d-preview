import * as T from 'three';
import {nanwanShoreRows,validBeachPatch} from './nanwan-source-shore.js?v=v596-fold';
export function mountNanwanShore(scene,ring,geo,landAt,clear,heightAt){
 const model=nanwanShoreRows(ring,geo,landAt,clear,heightAt),positions=[],rgba=[],faces=[];
 let last=null,previous=null,count=0;
 for(const row of model.rows){
  if(!row){last=null;previous=null;continue;}
  const start=positions.length/3;
  for(const {point:[x,z],y,color,alpha} of row){const c=new T.Color(color);positions.push(x,y,z);rgba.push(c.r,c.g,c.b,alpha);}
  if(last!==null&&validBeachPatch(previous,row,clear)){
   for(let k=0;k<row.length-1;k++)faces.push(last+k,start+k,last+k+1,last+k+1,start+k,start+k+1);
   count++;
  }
  last=start;previous=row;
 }
 if(faces.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(faces);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1}));m.name='南灣沿岸砂灘縮景（非實測潮線）';m.receiveShadow=true;scene.add(m);
 }
 return {sections:count,rows:model.rows.filter(Boolean).length,anchorOffset:model.closest,span:model.span,source:model.source};
}
