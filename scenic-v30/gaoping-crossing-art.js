import * as T from 'three';
function repeatGroup(group,tint,items){
 const block=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:tint,roughness:.83}),items.length);
 const m=new T.Object3D(),up=new T.Vector3(0,0,1);
 for(const [i,q] of items.entries()){m.position.set(...q.p);m.scale.set(...q.size);m.quaternion.setFromUnitVectors(up,new T.Vector3(...q.dir).normalize());m.updateMatrix();block.setMatrixAt(i,m.matrix);}
 block.receiveShadow=true;block.castShadow=true;group.add(block);return block;
}
const bar=(v,a,b,w,h)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];v.push({p:a.map((e,i)=>(e+b[i])*.5),size:[w,h,Math.hypot(dx,dy,dz)+.011],dir:[dx,dy,dz]});};
const stand=(v,x,z,w,d,lo,hi)=>v.push({p:[x,(lo+hi)*.5,z],size:[w,hi-lo,d],dir:[0,0,1]});
export function addGaopingCrossing(scene,g){
 const art=new T.Group();art.name='高屏溪｜現役鐵路橋與下淡水溪鐵橋（縮景）';scene.add(art);
 const steel=[],ties=[],stone=[],brick=[],oldRail=[],segments=g.old;
 for(const s of segments){
  const a=s.a,b=s.b,d0=b[0]-a[0],d1=b[1]-a[1],w=Math.hypot(d0,d1),normal=[-d1/w,d0/w],floor=.61;
  const p=(u,y,v)=>[a[0]+d0*u+normal[0]*v,y,a[1]+d1*u+normal[1]*v],arch=u=>floor+.145+.27*Math.sin(Math.PI*u);
  bar(ties,p(0,floor,0),p(1,floor,0),.245,.078);
  for(const side of [-1,1]){
   const x=side*.125;
   bar(steel,p(0,floor+.025,x),p(1,floor+.025,x),.025,.033);
   bar(oldRail,p(0,floor+.056,side*.07),p(1,floor+.056,side*.07),.017,.024);
   for(let k=0;k<4;k++){
    const u=k/4,v=(k+1)/4;
    bar(steel,p(u,arch(u),x),p(v,arch(v),x),.029,.028);
    bar(steel,p(u,arch(u),x),p(u,floor+.03,x),.017,.019);
    bar(steel,p(u,floor+.033,x),p(v,arch(v),x),.015,.020);
    if(k%2===1)bar(steel,p(v,arch(v),-.125),p(v,arch(v),.125),.014,.020);
   }
  }
  stand(brick,a[0],a[1],.105,.206,-.48,.48);
  stand(stone,a[0],a[1],.128,.25,.48,.582);
  if(s.k===7||s.k===24){stand(brick,b[0],b[1],.105,.206,-.48,.48);stand(stone,b[0],b[1],.128,.25,.48,.582);}
 }
 repeatGroup(art,'#515e58',steel);repeatGroup(art,'#aa8764',ties);repeatGroup(art,'#a15f43',brick);repeatGroup(art,'#c5b39a',stone);repeatGroup(art,'#5c5048',oldRail);
 const shape=new T.Shape(g.river.map(([x,z])=>new T.Vector2(x,-z))),bankGeo=new T.ShapeGeometry(shape);bankGeo.rotateX(-Math.PI/2);
 const foil=new T.MeshStandardMaterial({color:'#529b9b',roughness:.91,polygonOffset:true,polygonOffsetFactor:-1});
 foil.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 stream;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nstream=(modelMatrix*vec4(transformed,1.0)).xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 stream;').replace('#include <color_fragment>',`#include <color_fragment>
   float channel=.5+.5*sin(stream.x*1.1+stream.y*.16+.39*sin(stream.y*.63));
   diffuseColor.rgb*=.88+.16*channel;
   diffuseColor.rgb+=vec3(.008,.012,.009)*pow(.5+.5*sin(stream.y*2.7+stream.x*.85),5.0);`);
 };
 foil.customProgramCacheKey=()=> 'gp-river-flow-v1';
 const base=new T.Mesh(bankGeo,foil);base.position.y=.018;base.receiveShadow=true;art.add(base);
 const island=(ring,tint,y)=>{
  const geom=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))));geom.rotateX(-Math.PI/2);
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:tint,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));
  m.position.y=y;m.receiveShadow=true;art.add(m);
 };
 for(const ring of g.bars)island(ring,'#a7ad86',.025);
 for(const ring of g.wetlands)island(ring,'#779a69',.035);
 return {oldSpans:segments.length,waterVerts:g.river.length};
}
