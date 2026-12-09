import * as T from 'three';
import {makeJialeshuiLedge} from './jialeshui-shore-model.js?v=v537';
import {surfFrontLayout,eastFoamProfile} from './surf-front-v591.js?v=v591';
export function addJialeshuiShore(scene,ring,project,estuary,landAt,mobile){
 const slices=makeJialeshuiLedge(ring,project,estuary,landAt,{spacing:.22});
 const v=[],rgb=[],ix=[];
 const group=new T.Group(),tint=new T.Color(),silt=new T.Color('#a88e61');
 const shades=['#909a73','#706e5b','#9b8d71','#5f645c','#8d816f','#5b6862','#737c72','#517e7c','#548a88'];
 group.name='佳樂水砂岩層與拍岸白沫';scene.add(group);
 const rows=shades.length;
 for(const [i,s] of slices.entries()){
  for(const [j,p] of s.rows.entries()){
   v.push(...p);
   tint.set(shades[j]).lerp(silt,.10*(1+Math.sin(s.along*4.4+j*.2)));
   rgb.push(tint.r,tint.g,tint.b,s.taper*(j===0?.56:j===8?0:.97));
   if(i&&j&&s.wet&&slices[i-1].wet&&s.taper>.07&&slices[i-1].taper>.07){
    const n=i*rows+j,k=n-rows,a=slices[i-1].rows[j-1],b=s.rows[j-1],c=s.rows[j],d=slices[i-1].rows[j];
    const area=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
    const x=area(a,b,c),y=area(a,c,d);if(x*y>0&&Math.abs(x)>1e-10&&Math.abs(y)>1e-10)ix.push(k-1,n-1,n,k-1,n,k);
   }
  }
 }
 const land=new T.BufferGeometry();
 land.setAttribute('position',new T.Float32BufferAttribute(v,3));land.setAttribute('color',new T.Float32BufferAttribute(rgb,4));
 land.setIndex(ix);land.computeVertexNormals();
 const ledge=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 ledge.renderOrder=2;ledge.receiveShadow=true;group.add(ledge);
 const waveSegments=[];
 for(let k=4;k<slices.length-5;k+=mobile?5:6){
  const span=slices.slice(k,k+4);
  if(span.some(s=>!s.wet||s.taper<.80))continue;
  waveSegments.push({span,phase:k*.73});
 }
 const layout=surfFrontLayout(waveSegments.map(f=>f.span.length)),g=new T.BufferGeometry();
 const attr=new T.BufferAttribute(new Float32Array(layout.vertices*3),3),rgba=new T.BufferAttribute(new Float32Array(layout.vertices*4),4);
 attr.setUsage(T.DynamicDrawUsage);rgba.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);g.setAttribute('color',rgba);g.setIndex(layout.indices);
 const foam=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
 foam.name='佳樂水透明拍岸浪花帶';foam.frustumCulled=false;foam.renderOrder=5;foam.visible=false;if(layout.vertices)group.add(foam);
 const tintFoam=new T.Color('#effbf2');
 let last={visible:false,activeFronts:0,maxAlpha:0,vertices:layout.vertices};
 function update(seconds,visible,animate=visible){
  group.visible=visible;foam.visible=Boolean(layout.vertices&&visible&&animate);
  if(!foam.visible){last={...last,visible:false};return;}
  let activeFronts=0,maxAlpha=0;
  for(const [k,item] of waveSegments.entries()){
   let peak=0;
   for(const [i,s] of item.span.entries()){
    const f=eastFoamProfile(seconds,item.phase,i/(item.span.length-1));
    for(let row=0;row<3;row++){
     const n=layout.offsets[k]+i*3+row;
     const a=s.rows[6],b=s.rows[8],d=f.depths[row];attr.setXYZ(n,T.MathUtils.lerp(a[0],b[0],d),Math.max(-.695,T.MathUtils.lerp(a[1],b[1],d)+.065),T.MathUtils.lerp(a[2],b[2],d));
     rgba.setXYZW(n,tintFoam.r,tintFoam.g,tintFoam.b,f.alpha[row]);peak=Math.max(peak,f.alpha[row]);
    }
   }
   if(peak>.01)activeFronts++;maxAlpha=Math.max(maxAlpha,peak);
  }
  attr.needsUpdate=true;rgba.needsUpdate=true;last={visible:true,activeFronts,maxAlpha,vertices:layout.vertices};
 }
 const surfAudit={mode:'tapered-alpha-foam-v591',fronts:waveSegments.length,meshes:Number(layout.vertices>0),originalMeshes:1,vertices:layout.vertices,triangles:layout.triangles,shoreBandsUnchanged:true,mouthExclusionsUnchanged:true,modelOnly:true};
 return {center:slices[Math.floor(slices.length/2)]?.p,triangles:ix.length/3,fronts:waveSegments.length,surfAudit,frame:()=>({...last}),update};
}
