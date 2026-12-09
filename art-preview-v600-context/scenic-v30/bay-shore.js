import * as T from 'three';
import {SHORE_PROFILE,shorePoint} from './bay-shore-model.js';

export function mountBayShore(parent){
 const positions=[],colors=[],faces=[];
 for(let j=2;j<=10;j++)for(const p of SHORE_PROFILE){
  const [x,z]=shorePoint(j,p.offset);
  positions.push(x,p.height,z);
  const c=new T.Color(p.color);
  colors.push(c.r,c.g,c.b);
 }
 const width=SHORE_PROFILE.length;
 for(let j=0;j<8;j++)for(let i=0;i<width-1;i++){
  const a=j*width+i;
  faces.push(a,a+width,a+1,a+1,a+width,a+width+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(faces);g.computeVertexNormals();
 const bank=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 parent.add(bank);
 return bank;
}
