import * as T from 'three';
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
 const green=ribbon(model,1.75,.018,'#98ae74','#809d68');
 const sand=ribbon(model,1.29,.025,'#d7c3a2','#caae84');
 const shallow=ribbon(model,1.07,.034,'#81c4c7','#9bd5c5');
 const main=ribbon(model,.72,.044,'#519eab','#67b5ba');
 for(const m of [green,sand,shallow,main])m.receiveShadow=true;
 landscape.add(green,sand,shallow,main);scene.add(landscape);return landscape;
}
