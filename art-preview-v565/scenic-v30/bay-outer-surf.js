import * as T from 'three';
import {beachRows,coastPoint,bankRings,bayBankPoint,beachHeightAt,foamRibbon} from './bay-outer-surf-model.js?v=swash-1537';

export function mountOuterSurf(parent){
 const divisions=28, vertices=[],colors=[],indices=[];
 for(const row of beachRows){
  const color=new T.Color(row.color);
  for(let i=0;i<=divisions;i++){vertices.push(...coastPoint(i/divisions,row.depth,row.y));colors.push(color.r,color.g,color.b);}
 }
 for(let j=0;j<beachRows.length-1;j++)for(let i=0;i<divisions;i++){
  const a=j*(divisions+1)+i,b=a+divisions+1;indices.push(a,b,a+1,a+1,b,b+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const shore=new T.Mesh(g,m);parent.add(shore);
 const lines=[];
 for(let b=0;b<3;b++){
  const spots=new Float32Array((divisions+1)*3*3),rgba=new Float32Array((divisions+1)*3*4),geo=new T.BufferGeometry(),faces=[];
  for(let i=0;i<divisions;i++){const a=i*3;faces.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}
  const points=new T.BufferAttribute(spots,3).setUsage(T.DynamicDrawUsage),color=new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',points);geo.setAttribute('color',color);geo.setIndex(faces);
  const mat=new T.MeshBasicMaterial({transparent:true,opacity:.90,depthWrite:false,side:T.DoubleSide,vertexColors:true});
  const line=new T.Mesh(geo,mat);line.frustumCulled=false;line.renderOrder=4;parent.add(line);lines.push({points,color,mat});
 }
 const cream=new T.Color('#f6f8e8'),mist=new T.Color('#c8eee3');
 let last=-1;
 function frame(t,reduced=false){
  const sample=reduced ? .72 : Math.floor(t*24)/24;
  if(sample===last)return;last=sample;
  lines.forEach(({points,color},b)=>{
   for(let i=0;i<=divisions;i++){
    const u=i/divisions,w=foamRibbon(u,sample,b);
    for(let j=0;j<3;j++){
     const depth=w.depth+w.width*(j-1),index=i*3+j,y=Math.max(beachHeightAt(depth),-.104)+.022;
     const shade=j===1?cream:mist;points.setXYZ(index,...coastPoint(u,depth,y));color.setXYZW(index,shade.r,shade.g,shade.b,j===1?w.alpha:0);
    }
   }
   points.needsUpdate=true;color.needsUpdate=true;
  });
 }
 frame(0);
 return {frame,dispose(){m.dispose();for(const {mat} of lines)mat.dispose();}};
}

export function mountRoundedBank(parent,x){
 const width=36,vertices=[x,.716,2],colors=[],indices=[];
 const center=new T.Color(bankRings[0].color);colors.push(center.r,center.g,center.b);
 for(const row of bankRings){
  const color=new T.Color(row.color);
  for(let i=0;i<width;i++){
   vertices.push(...bayBankPoint(x,Math.floor(i/9),i%9,row.inset,row.y));
   colors.push(color.r,color.g,color.b);
  }
 }
 for(let i=0;i<width;i++)indices.push(0,1+i,1+(i+1)%width);
 for(let k=0;k<bankRings.length-1;k++)for(let i=0;i<width;i++){
  const a=1+width*k+i,b=1+width*k+(i+1)%width;
  indices.push(a,b,a+width,b,b+width,a+width);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 parent.add(new T.Mesh(g,m));return m;
}
