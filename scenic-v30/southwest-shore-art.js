import * as T from 'three';
import {shoreSlices,shoreOpacity,SEA_PLANE,stabilizeShoreSlices,shoreTopology} from './southwest-shore-profile.js?v=v5-shore-topology';
const palette={
 bank:'#9eac82',dry:'#b4a48b',gravel:'#a8987f',wet:'#829186',swash:'#8ab6a9',submerged:'#8cbeb0'
};
const range=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=n=>{const x=Math.sin(n*74.218)*18461.857;return x-Math.floor(x);};
const shape=(v,a,b)=>v<=a?0:v>=b?1:(v=(v-a)/(b-a),v*v*(3-2*v));
function pointAt(bands,u){
 const index=Math.min(bands.length-2,Math.floor(u)),f=u-index,a=bands[index],b=bands[index+1];
 return [T.MathUtils.lerp(a.x,b.x,f),T.MathUtils.lerp(a.y,b.y,f),T.MathUtils.lerp(a.z,b.z,f)];
}
export function addSouthwestShore(scene,ring,project,{mouths=[],mobile=false}={}){
 const raw=shoreSlices(ring,project,{mouths,spacing:mobile?.62:.38});
 const slices=stabilizeShoreSlices(raw), topology=shoreTopology(slices), group=new T.Group();
 group.name='屏南砂礫岸坡與白浪';scene.add(group);
 const positions=[],colors=[],indices=topology.indices;
 const tint=new T.Color(), pebble=new T.Color('#746c58'),shell=new T.Color('#dfd4af');
 for(const [i,s] of slices.entries()) for(const [j,p] of s.bands.entries()){
  positions.push(p.x,p.y,p.z);const pattern=hash(i*8.6+j*128.4);
  tint.set(palette[p.kind]).lerp(pebble,.18*pattern).lerp(shell,.09*(1-pattern));
  colors.push(tint.r,tint.g,tint.b,shoreOpacity(j,s.ends));
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.89,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));mesh.receiveShadow=true;mesh.renderOrder=2;group.add(mesh);
 const stones=slices.flatMap((s,i)=>{if(s.gap<.96||s.ends<.84||i%2)return [];
  const n=mobile?1:2;return Array.from({length:n},(_,k)=>[pointAt(s.bands,1.50+1.65*hash(i*7+k*.91)),i,k]);
 });
 if(stones.length){
  const inst=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#ffffff',roughness:.92}),stones.length);
  inst.name='低矮砂礫';const marker=new T.Object3D(),tone=new T.Color();
  for(const [j,[p,i,k]] of stones.entries()){
   const r=.026+hash(i*9+k*4.1)*.048;
   marker.position.set(p[0],p[1]+.026,p[2]);marker.scale.set(r*1.35,r*.51,r*.93);
   marker.rotation.set(0,hash(i+k)*5,hash(i+k*1.31)*.16);marker.updateMatrix();inst.setMatrixAt(j,marker.matrix);
   tone.set(j%3===0?'#827a67':j%3===1?'#b4a18a':'#a19582');inst.setColorAt(j,tone);
  }
  inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;group.add(inst);
 }
 const fringe=[];
 // Short broken surf fronts, not a single white border. Ends are transparent.
 const waveWidth=mobile?5:8;
 for(let start=4;start<slices.length-8;start+=mobile?4:5+(start%3)){
  const stroke=slices.slice(start,start+waveWidth);
  if(stroke.length<waveWidth||stroke.some((p,i)=>p.gap<.95||p.ends<.75||p.bandScale<.70||(i>0&&topology.unsafeIntervals.has(start+i))))continue;
  const g=new T.BufferGeometry(),xy=new Float32Array(stroke.length*2*3),rgb=[],ix=[];
  for(let i=0;i<stroke.length;i++){
   const tone=Math.sin(Math.PI*i/(stroke.length-1));
   rgb.push(tone,tone,tone,tone*.7,tone*.7,tone*.7);
   if(i)ix.push(2*i-2,2*i,2*i+1,2*i-2,2*i+1,2*i-1);
  }
  const attr=new T.BufferAttribute(xy,3);attr.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);
  const m=new T.MeshBasicMaterial({color:'#d7f2e8',vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.78,blending:T.AdditiveBlending});
  const line=new T.Mesh(g,m);line.frustumCulled=false;line.renderOrder=6;group.add(line);fringe.push({attr,stroke,m,start,line});
 }
 function update(seconds,near,animate=near){
  group.visible=near;for(const f of fringe)f.line.visible=animate;if(!near||!animate)return;
  for(const {attr,stroke,m,start} of fringe){
   const f=(seconds*.19+hash(start)*1.2)%1, envelope=shape(f,0,.20)*(1-shape(f,.77,1));
   const roll=shape(f,.02,.58);
   m.opacity=.32*envelope;
   for(const [i,s] of stroke.entries()){
    const slide=5.82-1.20*roll+.12*Math.sin(i*.68+start);
    const width=.075+.07*Math.sin(Math.PI*i/(stroke.length-1));
    for(let side=0;side<2;side++){
     const p=pointAt(s.bands,range(slide+side*width,4.1,6.2));
     attr.setXYZ(2*i+side,p[0],Math.max(p[1]+.026,SEA_PLANE+.014),p[2]);
    }
   }
   attr.needsUpdate=true;
  }
 }
 return {group,center:slices[Math.floor(slices.length/2)]?.p,sections:slices.length,triangles:indices.length/3,foldedFaces:topology.rejected,narrowed:slices.filter(s=>s.bandScale<1).length,fronts:fringe.length,stones:stones.length,update};
}
