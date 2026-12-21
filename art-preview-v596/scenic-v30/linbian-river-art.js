import * as T from 'three';
import {fitRiverRows} from './river-ribbon-topology.js?v=v53';
// High-resolution NLSC-derived centerline and locally tapered bank width.
// Water is a visual layer for the feasibility preview, not a route adjustment.
export function mountLinbianRiver(scene,data,landAt,groundAt,{inland=false,name='林邊溪河口與瓦魯斯溪'}={}){
 const g=new T.Group();g.name=name;scene.add(g);
 const shore=new T.Color('#93a66e'),shoal=new T.Color('#bbb694'),river=new T.Color('#497f77'),dark=new T.Color('#346d68'),mouth=new T.Color('#66a8a1'),c=new T.Color();
 const rows=[-1.26,-1.04,-.84,-.62,-.43,-.29,-.14,0,.13,.26,.43,.64,.83,1.04,1.23];
 const gravel=new T.Color('#899071'),slate=new T.Color('#929887'),wet=new T.Color('#798b81'),grassy=new T.Color('#81935e'),next=new T.Color();
 const coast=data.route.find(p=>landAt(p.x,p.z)==='main')?.d??1.7;
 const sections=data.route.map(p=>rows.map(k=>{const tidalFan=inland?0:1-T.MathUtils.smoothstep(p.d,0,coast+.28),w=p.w*p.tail*(1+.75*tidalFan+.028*Math.sin(p.d*1.75+k));return [p.x+k*w*p.nx,p.z+k*w*p.nz];}));
 const fitted=fitRiverRows(sections,7,1);
 const pos=[],rgba=[],faces=fitted.faces;
 for(const [i,p] of data.route.entries()){
  const tide=inland?0:1-T.MathUtils.smoothstep(p.d,0,4.5);
  const taper=T.MathUtils.smoothstep(data.length-p.d,.05,3.2);
  const valley=inland?1:T.MathUtils.smoothstep(p.d,24,58);
  const channel=.14*Math.sin(p.d*.68)+.12*Math.sin(p.d*.27+.85);
  for(const [j,k] of rows.entries()){
   const tidalFan=inland?0:1-T.MathUtils.smoothstep(p.d,0,coast+.28);
   const w=p.w*p.tail*(1+.75*tidalFan+.028*Math.sin(p.d*1.75+k));
   const [x,z]=fitted.rows[i][j];
   const distance=Math.abs(k),ground=groundAt(x,z),inCounty=landAt(x,z)==='main';
   const transition=T.MathUtils.smoothstep(p.d,coast-.56,coast+.42);
   // V5.96 :41 (U70): just inland of the mouth a coast notch can read as "not county";
   // dropping those few vertices to sea level punched a dark pit and a hanging green
   // flap into the channel. Past the tidal blend keep them on the local ground.
   const v=!inland&&p.d<coast+.5?T.MathUtils.lerp(-.712,ground+.027,transition):inCounty||!inland&&p.d<coast+2.5?Math.max(ground,-.02)+.027:-.708;
   pos.push(x,v,z);
   c.copy(distance>.96?shore:distance>.70?shoal:river);
   if(distance<.7)c.lerp(dark,(1-distance)*.26);
   if(distance>.96)c.lerp(shoal,Math.max(0,1.22-distance));
   c.lerp(mouth,tide*(1-Math.min(distance,1))*.62);
   if(valley>0){
    // Most of the mapped upper reach is exposed, gray alluvial bed.
    // The shallow active thread wanders within the same surveyed banks.
    const fine=.46+.24*Math.sin(p.d*2.47+k*11.3)+.17*Math.cos(p.d*4.31-k*12.9);
    const dToWater=Math.abs(k-channel);
    next.copy(gravel).lerp(slate,T.MathUtils.clamp(fine,0,1));
    next.lerp(wet,(1-T.MathUtils.smoothstep(dToWater,.11,.61))*.72);
    next.lerp(dark,(1-T.MathUtils.smoothstep(dToWater,.07,.26))*.86);
    next.lerp(grassy,T.MathUtils.smoothstep(distance,.72,1.22)*(.62+.12*Math.cos(p.d*.69)));
    c.lerp(next,valley);
   }
   c.multiplyScalar(.99+.041*Math.sin(k*9.8+p.d*.97));
   const edgeFade=(1-T.MathUtils.smoothstep(distance,T.MathUtils.lerp(.90,.73,valley),1.24));
   const atSea=1-T.MathUtils.smoothstep(p.d,coast-.18,coast+.32);
   const plume=T.MathUtils.smoothstep(p.d,.07,Math.max(.55,coast))*(1-.71*T.MathUtils.smoothstep(distance,.22,1.06));
   const coastOpacity=inland?1:T.MathUtils.lerp(1,plume,atSea);
   const fade=(inland?T.MathUtils.smoothstep(p.d,0,Math.min(.28,Math.max(.07,p.w*.62))):1)*edgeFade*taper*coastOpacity;
   rgba.push(c.r,c.g,c.b,fade);

  }
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgba,4));geom.setIndex(faces);geom.computeVertexNormals();
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.83,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));mesh.receiveShadow=true;g.add(mesh);
 const p=data.route.find(r=>r.d>=3.3);
 return {group:g,count:data.route.length,topology:{narrowed:fitted.narrowed,omitted:fitted.omitted},mouth:[p.x,p.z],upper:[data.route.find(r=>r.d>=data.length*.75).x,data.route.find(r=>r.d>=data.length*.75).z]};
}

// Independent from Gao-Ping's shader uniforms, so both tidal openings
// remain open when the same mainland material is used.
export function makeLinbianMouthClip(data,landAt){
 const at=data.route.find(p=>landAt(p.x,p.z)==='main')?.d??1.7;
 const pts=data.route.filter(p=>p.d<=at+.69);
 const bank=(p,k)=>[p.x+k*1.12*p.w*p.nx,p.z+k*1.12*p.w*p.nz];
 const rim=[...pts.filter((_,i)=>i%2===0).map(p=>bank(p,1)),...pts.filter((_,i)=>i%2===0).reverse().map(p=>bank(p,-1))],xx=rim.map(p=>p[0]),zz=rim.map(p=>p[1]);
 return {rim,bounds:[Math.min(...xx),Math.min(...zz),Math.max(...xx),Math.max(...zz)]};
}
export function clipLinbianOutlet(mat,cut){
 if(!cut?.rim?.length)return mat;
 const before=mat.onBeforeCompile,key=mat.customProgramCacheKey.bind(mat);
 const ring=cut.rim.map(([x,z])=>new T.Vector2(x,z));
 mat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  shader.uniforms.linbianRing={value:ring};shader.uniforms.linbianBounds={value:new T.Vector4(...cut.bounds)};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 linbianSite;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nlinbianSite=(modelMatrix*vec4(transformed,1.0)).xz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 linbianSite;
uniform vec2 linbianRing[${ring.length}];
uniform vec4 linbianBounds;`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(all(greaterThanEqual(linbianSite,linbianBounds.xy))&&all(lessThanEqual(linbianSite,linbianBounds.zw))){
 bool isLinbianWater=false;vec2 lprev=linbianRing[${ring.length-1}];
 for(int i=0;i<${ring.length};i++){
  vec2 lnext=linbianRing[i];
  if((lnext.y>linbianSite.y)!=(lprev.y>linbianSite.y)&&linbianSite.x<(lprev.x-lnext.x)*(linbianSite.y-lnext.y)/(lprev.y-lnext.y)+lnext.x)isLinbianWater=!isLinbianWater;
  lprev=lnext;
 }
 if(isLinbianWater)discard;
}`);
 };
 mat.customProgramCacheKey=()=>key()+'-linbian-outlet-'+ring.length;
 return mat;
}
