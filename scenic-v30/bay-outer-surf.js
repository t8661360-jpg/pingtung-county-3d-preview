import * as T from 'three';
import {beachRows,coastPoint,tideStripe,bankRings,bayBankPoint} from './bay-outer-surf-model.js';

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
  const spots=new Float32Array((divisions+1)*2*3), geo=new T.BufferGeometry(), faces=[];
  for(let i=0;i<divisions;i++){const a=i*2;faces.push(a,a+1,a+2,a+2,a+1,a+3);}
  const points=new T.BufferAttribute(spots,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',points);geo.setIndex(faces);
  const mat=new T.MeshBasicMaterial({color:'#f0f7db',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const line=new T.Mesh(geo,mat);line.frustumCulled=false;parent.add(line);lines.push({points,mat});
 }
 let last=-1;
 function frame(t,reduced=false){
  const sample=reduced?0:Math.floor(t*24)/24;
  if(sample===last)return;last=sample;
  lines.forEach(({points,mat},b)=>{
   const wave=tideStripe(sample,b);mat.opacity=wave.opacity;
   for(let i=0;i<=divisions;i++){
    const u=.08+.84*i/divisions;
    const depth=wave.depth+Math.sin(u*15+sample*1.8+b)*.08;
    const y=depth>=3.8?-.089:Math.max(-.082,.105-(depth-2.45)*.16);
    points.setXYZ(i*2,...coastPoint(u,depth,y));points.setXYZ(i*2+1,...coastPoint(u,depth+.16,y));
   }
   points.needsUpdate=true;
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
