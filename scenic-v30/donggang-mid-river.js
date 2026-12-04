import * as T from 'three';
import {donggangSurfaceDrifts,donggangGravelBars} from './donggang-water-drifts.js?v=20261204-donggang-gravel-reflections';
export {makeDonggangMidRiver} from './donggang-mid-river-model.js?v=20261204-donggang-mid-polyline';
function ribbon(model,scale,y,base,tip){
 const pos=[],col=[],idx=[];const ca=new T.Color(base),cb=new T.Color(tip);
 for(let i=0;i<model.points.length;i++){
  const p=model.points[i],a=model.points[Math.max(i-1,0)],b=model.points[Math.min(i+1,model.points.length-1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,d=model.lengths[i],w=model.halfWidth(d)*scale;
  pos.push(p[0]-dz/n*w,y,p[1]+dx/n*w,p[0]+dz/n*w,y,p[1]-dx/n*w);
  const lit=cb.clone().lerp(ca,.53+.24*Math.sin(i*.23));
  col.push(ca.r,ca.g,ca.b,lit.r,lit.g,lit.b);
  if(i){const j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));
}
export function mountDonggangMidRiver(scene,model){
 const landscape=new T.Group();landscape.name='東港溪高架橋下河景';
 const green=ribbon(model,1.62,.018,'#9eae76','#82986c');
 const sand=ribbon(model,1.29,.025,'#d7c3a2','#caae84');
 const shallow=ribbon(model,1.07,.034,'#7cbbba','#9bd0c1');
 const main=ribbon(model,.75,.044,'#488fa1','#73b4b6');
 const strokes=donggangSurfaceDrifts(model);
 const vertices=[],colors=[],indices=[];
 const pale=new T.Color('#b6d9d4'),deep=new T.Color('#5699a7');
 for(const {patch,gain} of strokes){
  const start=vertices.length/3,c=deep.clone().lerp(pale,gain*3.25);
  for(const [x,z] of patch){vertices.push(x,.051,z);colors.push(c.r,c.g,c.b);}
  for(let i=1;i<patch.length-1;i++)indices.push(start,start+i,start+i+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const flow=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.86,depthWrite:false,roughness:.58,side:T.DoubleSide}));
 flow.name='東港溪流向細紋';flow.receiveShadow=true;flow.renderOrder=1;flow.userData.strokeCount=strokes.length;
 const gravel=donggangGravelBars(model),bpos=[],bcols=[],bind=[];
 const amber=new T.Color('#bdab83'),paleSand=new T.Color('#dbc79f');
 for(const {polygon} of gravel){
  const j=bpos.length/3;
  for(let k=0;k<polygon.length;k++){const [x,z]=polygon[k],c=amber.clone().lerp(paleSand,(.48+.39*Math.sin(k*2.4)));bpos.push(x,.062,z);bcols.push(c.r,c.g,c.b);}
  for(let k=1;k<polygon.length-1;k++)bind.push(j,j+k,j+k+1);
 }
 const bg=new T.BufferGeometry();
 bg.setAttribute('position',new T.Float32BufferAttribute(bpos,3));bg.setAttribute('color',new T.Float32BufferAttribute(bcols,3));bg.setIndex(bind);bg.computeVertexNormals();
 const bars=new T.Mesh(bg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
 bars.receiveShadow=true;bars.name='東港溪彎內礫灘';bars.userData.barCount=gravel.length;
 for(const m of [green,sand,shallow,main])m.receiveShadow=true;
 landscape.add(green,sand,shallow,main,flow,bars);scene.add(landscape);return landscape;
}
