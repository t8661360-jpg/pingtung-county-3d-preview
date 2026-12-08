import * as T from 'three';
import {shoreSlices,shoreOpacity,SEA_PLANE,stabilizeShoreSlices,shoreTopology} from './southwest-shore-profile.js?v=v537';
import {surfFrontLayout,westFoamProfile} from './surf-front-v591.js?v=v591';
const palette={
 bank:'#9eac82',dry:'#cab894',gravel:'#b5a58a',wet:'#8d9a89',swash:'#9bc6b5',submerged:'#8cbeb0'
};
const hash=n=>{const x=Math.sin(n*74.218)*18461.857;return x-Math.floor(x);};
function pointAt(bands,u){
 const index=Math.min(bands.length-2,Math.floor(u)),f=u-index,a=bands[index],b=bands[index+1];
 return [T.MathUtils.lerp(a.x,b.x,f),T.MathUtils.lerp(a.y,b.y,f),T.MathUtils.lerp(a.z,b.z,f)];
}
export function addSouthwestShore(scene,ring,project,{mouths=[],mobile=false}={}){
 const raw=shoreSlices(ring,project,{mouths,spacing:.24});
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
 // Keep original stroke selection and mouth/fold exclusions.
 const waveWidth=mobile?5:8;
 for(let start=4;start<slices.length-8;start+=mobile?4:5+(start%3)){
  const stroke=slices.slice(start,start+waveWidth);
  if(stroke.length<waveWidth||stroke.some((p,i)=>p.gap<.95||p.ends<.75||p.bandScale<.70||(i>0&&topology.unsafeIntervals.has(start+i))))continue;
  fringe.push({stroke,start,phase:hash(start)*1.2});
 }
 const layout=surfFrontLayout(fringe.map(f=>f.stroke.length)),g=new T.BufferGeometry();
 const attr=new T.BufferAttribute(new Float32Array(layout.vertices*3),3),rgba=new T.BufferAttribute(new Float32Array(layout.vertices*4),4);
 attr.setUsage(T.DynamicDrawUsage);rgba.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);g.setAttribute('color',rgba);g.setIndex(layout.indices);
 const foam=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
 foam.name='屏南礫岸透明浪花帶';foam.frustumCulled=false;foam.renderOrder=6;foam.visible=false;if(layout.vertices)group.add(foam);
 const tintFoam=new T.Color('#effbf2');
 let last={visible:false,activeFronts:0,maxAlpha:0,vertices:layout.vertices};
 function update(seconds,near,animate=near){
  group.visible=near;foam.visible=Boolean(layout.vertices&&near&&animate);
  if(!foam.visible){last={...last,visible:false};return;}
  let activeFronts=0,maxAlpha=0;
  for(const [k,item] of fringe.entries()){
   let peak=0;
   for(const [i,s] of item.stroke.entries()){
    const f=westFoamProfile(seconds,item.phase,i/(item.stroke.length-1),i,item.start);
    for(let row=0;row<3;row++){
     const n=layout.offsets[k]+i*3+row;
     const p=pointAt(s.bands,f.depths[row]);attr.setXYZ(n,p[0],Math.max(p[1]+.026,SEA_PLANE+.014),p[2]);
     rgba.setXYZW(n,tintFoam.r,tintFoam.g,tintFoam.b,f.alpha[row]);peak=Math.max(peak,f.alpha[row]);
    }
   }
   if(peak>.01)activeFronts++;maxAlpha=Math.max(maxAlpha,peak);
  }
  attr.needsUpdate=true;rgba.needsUpdate=true;last={visible:true,activeFronts,maxAlpha,vertices:layout.vertices};
 }
 const surfAudit={mode:'tapered-alpha-foam-v591',fronts:fringe.length,meshes:Number(layout.vertices>0),originalMeshes:fringe.length,vertices:layout.vertices,triangles:layout.triangles,shoreBandsUnchanged:true,mouthExclusionsUnchanged:true,modelOnly:true};
 return {group,center:slices[Math.floor(slices.length/2)]?.p,sections:slices.length,triangles:indices.length/3,foldedFaces:topology.rejected,narrowed:slices.filter(s=>s.bandScale<1).length,fronts:fringe.length,stones:stones.length,surfAudit,frame:()=>({...last}),update};
}
