import * as T from 'three';
function repeatGroup(group,tint,items){
 const block=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:tint,roughness:.83}),items.length);
 const m=new T.Object3D(),up=new T.Vector3(0,0,1);
 for(const [i,q] of items.entries()){m.position.set(...q.p);m.scale.set(...q.size);m.quaternion.setFromUnitVectors(up,new T.Vector3(...q.dir).normalize());m.updateMatrix();block.setMatrixAt(i,m.matrix);}
 block.receiveShadow=true;block.castShadow=true;group.add(block);return block;
}
const bar=(v,a,b,w,h)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];v.push({p:a.map((e,i)=>(e+b[i])*.5),size:[w,h,Math.hypot(dx,dy,dz)+.011],dir:[dx,dy,dz]});};
const stand=(v,x,z,w,d,lo,hi)=>v.push({p:[x,(lo+hi)*.5,z],size:[w,hi-lo,d],dir:[0,0,1]});
export function addGaopingCrossing(scene,g,countyAt=null){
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
 // Build a continuous shallow-to-deep ribbon, including its sloped tidal
 // reach, rather than a raised slab ending at the administrative boundary.
 const channelGeometry=(sections,branch=false)=>{
  const positions=[],tex=[],opacity=[],indices=[],lanes=8;
  for(let row=0;row<sections.length;row++){
   const [a,b]=sections[row],x0=b[0]-a[0],z0=b[1]-a[1];
   const next=sections[row>0?row-1:row+1],dir=row>0?1:-1;
   const vx=((a[0]+b[0])-(next[0][0]+next[1][0]))*dir;
   const vz=((a[1]+b[1])-(next[0][1]+next[1][1]))*dir;
   const flip=x0*vz-z0*vx<0;
   for(let i=0;i<=lanes;i++){
    const u=i/lanes,x=T.MathUtils.lerp(a[0],b[0],u),z=T.MathUtils.lerp(a[1],b[1],u);
    positions.push(x,g.surface(z),z);tex.push(u,z);
    opacity.push(branch?1-T.MathUtils.smoothstep(row,sections.length-(branch===true?4:2),sections.length-1):1);
    if(row&&i){
     const br=row*(lanes+1)+i,bl=br-1,tl=br-lanes-2,tr=br-lanes-1;
     indices.push(...(flip?[tl,tr,br,tl,br,bl]:[tl,br,tr,tl,bl,br]));
    }
   }
  }
  const bed=new T.BufferGeometry();
  bed.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  bed.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  bed.setAttribute('waterAlpha',new T.Float32BufferAttribute(opacity,1));
  bed.setIndex(indices);bed.computeVertexNormals();
  return bed;
 };
 const foil=new T.MeshStandardMaterial({color:'#518d8c',roughness:.88,transparent:true,depthWrite:false});
 const [seaNear,seaAt]=g.mouthBlend;
 foil.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float waterAlpha;\nvarying vec2 stream;\nvarying float gaopingOpacity;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nstream=uv;gaopingOpacity=waterAlpha;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 stream;\nvarying float gaopingOpacity;').replace('#include <color_fragment>',`#include <color_fragment>
   float edge=min(stream.x,1.-stream.x);
   float wobble=.023*sin(stream.y*.69)+.025*cos(stream.y*.31+stream.x*9.);
   float nearBank=1.-smoothstep(.028+wobble,.27+wobble,edge);
   float silt=1.-smoothstep(.009,.056,edge+.012*cos(stream.y*1.37));
   vec3 shallow=vec3(.049,.056,.028);
   float ribbon=.5+.5*sin(stream.x*19.+.42*cos(stream.y*.41)+.44*sin(stream.y*.2));
   float flow=pow(.5+.5*sin(stream.y*1.9+stream.x*4.+.8*sin(stream.x*9.)),9.);
   diffuseColor.rgb+=nearBank*shallow+silt*vec3(.035,.021,.003)+.017*ribbon+flow*.015;
   float tide=smoothstep(${seaNear.toFixed(4)},${seaAt.toFixed(4)},stream.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.48,.49),tide*.75);
   diffuseColor.a*=(1.-tide)*gaopingOpacity;`);
 };
 foil.customProgramCacheKey=()=> 'gp-river-continuous';
 // V5.96 :01 (U78): the wide confluence fork toward 隘寮溪 used to fade out in
 // the open field ~10 units short of where the OSM 隘寮溪 ribbon ends
 // (way 225097173, world ≈ -18.14,-154.39), so the river looked cut in two.
 // Art only: that fork's ribbon is carried on along a smooth curve, narrowing
 // to the 隘寮溪 ribbon width, arriving along that ribbon and fading out .5 onto it.
 // Walking/water footprints (g.branchSections, g.inWater) are unchanged.
 const AILIAO_END=[-18.14,-154.39],AILIAO_PREV=[-13.455,-153.098];
 const leadOn=sections=>{
  const [a,b]=sections.at(-1),[pa,pb]=sections.at(-2);
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pm=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2];
  const gap=Math.hypot(AILIAO_END[0]-m[0],AILIAO_END[1]-m[1]);
  if(gap<1||gap>14)return null;
  let dx=m[0]-pm[0],dz=m[1]-pm[1];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
  // Arrive along the 隘寮溪 ribbon (upstream direction) and run .5 onto it.
  let fx=AILIAO_PREV[0]-AILIAO_END[0],fz=AILIAO_PREV[1]-AILIAO_END[1];const fl=Math.hypot(fx,fz);fx/=fl;fz/=fl;
  const end=[AILIAO_END[0]+fx*.5,AILIAO_END[1]+fz*.5],L=gap+.5;
  const c1=[m[0]+dx*L*.35,m[1]+dz*L*.35],c2=[AILIAO_END[0]-fx*L*.3,AILIAO_END[1]-fz*L*.3];
  const hw0=Math.hypot(b[0]-a[0],b[1]-a[1])/2,hw1=.2,side=[b[0]-a[0],b[1]-a[1]];
  const at=t=>{const u=1-t;return [0,1].map(i=>u*u*u*m[i]+3*u*u*t*c1[i]+3*u*t*t*c2[i]+t*t*t*end[i]);};
  const out=sections.slice(0,-1),steps=Math.max(8,Math.ceil(L/.5));
  for(let k=0;k<=steps;k++){
   const t=k/steps,p=at(t),q=at(Math.min(1,t+.01)),r=at(Math.max(0,t-.01));
   let nx=-(q[1]-r[1]),nz=q[0]-r[0];const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
   if(nx*side[0]+nz*side[1]<0){nx=-nx;nz=-nz;}
   const e=t*t*(3-2*t),hw=hw0+(hw1-hw0)*Math.min(1,e*1.6);
   out.push([[p[0]-nx*hw,p[1]-nz*hw],[p[0]+nx*hw,p[1]+nz*hw]]);
  }
  return out;
 };
 // V5.96 :01 (U11): along the 新園／萬丹 east bank (z≈-113…-103 and -78…-68)
 // the main ribbon's east edge stopped up to ~2.3 short of the county land, so
 // a grey strip of the out-of-county base plane (and its .17 cliff) showed
 // between water and grass. Art only: carry that edge out onto the county land
 // (+.12 overlap), with the extension eased along the bank so it never steps.
 // Walking/water footprints (g.meshSections, g.inWater) are unchanged.
 const reachBank=sections=>{
  if(!countyAt)return sections;
  const ext=sections.map(([a,b])=>{
   const w=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w;
   if(countyAt(b[0]-dx*.05,b[1]-dz*.05))return 0;
   for(let d=.05;d<=3;d+=.05)if(countyAt(b[0]+dx*d,b[1]+dz*d))return d+.12;
   return 0;
  });
  const eased=ext.map((_,i)=>{let m=0;for(let k=-3;k<=3;k++){const e=ext[i+k];if(e)m=Math.max(m,e*(1-Math.abs(k)/4));}return m;});
  return sections.map(([a,b],i)=>{
   if(!eased[i])return [a,b];
   const w=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=eased[i];
   return [a,[b[0]+(b[0]-a[0])/w*e,b[1]+(b[1]-a[1])/w*e]];
  });
 };
 for(const [n,raw] of [g.meshSections,...g.branchSections].entries()){
  const led=n?leadOn(raw):null,sections=led||(n?raw:reachBank(raw));
  const base=new T.Mesh(channelGeometry(sections,n!==0&&(led?'led':true)),foil);base.renderOrder=2;base.name=n?'匯流口鄰近支流':'高屏溪主流與出海口連續河面';base.receiveShadow=true;art.add(base);
 }
 const island=(ring,tint,y)=>{
  const geom=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))));geom.rotateX(-Math.PI/2);
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:tint,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));
  m.position.y=y;m.receiveShadow=true;art.add(m);
 };
 // V5.96: the traced bar/wetland outlines are coarse chart polygons. Round
 // their corners (closed Chaikin) and keep sand bars inside the drawn river:
 // a bar mostly outside the water is not drawn, and stray vertices are pulled
 // toward the wet part so no sand slab lies on a bank or the county margin.
 const rounded=(ring,n=3)=>{let r=ring;for(let k=0;k<n;k++){const o=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r=o;}return r;};
 const wet=(x,z)=>g.inWater(x,z)&&g.inWater(x+.05,z)&&g.inWater(x-.05,z)&&g.inWater(x,z+.05)&&g.inWater(x,z-.05);
 let barsDrawn=0,barsSkipped=0;
 for(const ring of g.bars){
  const inside=ring.filter(p=>wet(...p));
  if(inside.length*2<ring.length){barsSkipped++;continue;}
  const c=[inside.reduce((s,p)=>s+p[0],0)/inside.length,inside.reduce((s,p)=>s+p[1],0)/inside.length];
  const kept=rounded(ring).map(p=>{let t=1;while(t>.05&&!wet(c[0]+(p[0]-c[0])*t,c[1]+(p[1]-c[1])*t))t-=.05;return [c[0]+(p[0]-c[0])*t,c[1]+(p[1]-c[1])*t];});
  island(kept,'#aaac88',.028);barsDrawn++;
 }
 // V5.96 U68: the two traced wetland outlines no longer touch the drawn river
 // (one sits on the grey margin beyond the county, one on the east-bank
 // grass) and read as grey-green stains. Draw a wetland only where at least a
 // quarter of its rounded outline lies in the river water.
 let wetlandsDrawn=0,wetlandsSkipped=0;
 for(const ring of g.wetlands){
  const r=rounded(ring);
  if(r.filter(p=>wet(...p)).length*4<r.length){wetlandsSkipped++;continue;}
  island(r,'#779a69',.035);wetlandsDrawn++;
 }
 return {barsDrawn,barsSkipped,wetlandsDrawn,wetlandsSkipped,oldSpans:segments.length,waterVerts:g.river.length,riverSections:g.meshSections.length};
}


// Only clear the narrow estuary where water descends to the sea. Inland river
// water already masks walking via the model, and sits just above the base.
export function clipGaopingMouth(material,{rim,bounds}){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 const bank=rim.map(([x,z])=>new T.Vector2(x,z));
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.gaopingRim={value:bank};
  shader.uniforms.gaopingBounds={value:new T.Vector4(...bounds)};
  shader.vertexShader=shader.vertexShader
   .replace('#include <common>','#include <common>\nvarying vec2 gaopingSite;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ngaopingSite=(modelMatrix*vec4(transformed,1.0)).xz;');
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>',`#include <common>
varying vec2 gaopingSite;
uniform vec2 gaopingRim[${bank.length}];
uniform vec4 gaopingBounds;`)
   .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(all(greaterThanEqual(gaopingSite,gaopingBounds.xy))&&all(lessThanEqual(gaopingSite,gaopingBounds.zw))){
 bool cut=false;
 vec2 last=gaopingRim[${bank.length-1}];
 for(int i=0;i<${bank.length};i++){
  vec2 next=gaopingRim[i];
  if((next.y>gaopingSite.y)!=(last.y>gaopingSite.y) &&
     gaopingSite.x<(last.x-next.x)*(gaopingSite.y-next.y)/(last.y-next.y)+next.x)cut=!cut;
  last=next;
 }
 if(cut)discard;
}`);
 };
 material.customProgramCacheKey=()=>key()+'-gaoping-mouth-'+bank.length;
 return material;
}
