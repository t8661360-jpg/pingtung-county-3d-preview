import * as T from 'three';
import {makeJialeshuiLedge} from './jialeshui-shore-model.js?v=v537';
export function addJialeshuiShore(scene,ring,project,estuary,landAt,mobile){
 const slices=makeJialeshuiLedge(ring,project,estuary,landAt,{spacing:.22});
 const v=[],rgb=[],ix=[],wash=[],widx=[];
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
  const start=wash.length/3;
  for(let j=0;j<8;j++)wash.push(0,0,0);
  for(let j=0;j<3;j++){const n=start+j*2;widx.push(n,n+2,n+3,n,n+3,n+1);}
  waveSegments.push({span,start,phase:k*.73});
 }
 const wgeom=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(wash,3);
 attr.setUsage(T.DynamicDrawUsage);wgeom.setAttribute('position',attr);wgeom.setIndex(widx);
 const foam=new T.Mesh(wgeom,new T.MeshBasicMaterial({color:'#edfbf8',opacity:.72,transparent:true,side:T.DoubleSide,depthWrite:false}));
 foam.renderOrder=5;foam.frustumCulled=false;group.add(foam);
 function update(time,visible,animate=visible){
  group.visible=visible;foam.visible=visible&&animate;if(!foam.visible)return;
  for(const {span,start,phase} of waveSegments){
   const h=.5+.5*Math.sin(time*1.3+phase);
   for(const [j,s] of span.entries()){
    const a=s.rows[6],b=s.rows[8],width=(j===0||j===span.length-1?.018:.27)*(.35+.65*h),u=.39+.34*(1-h);
    for(let side=0;side<2;side++){
     const f=u+side*width;attr.setXYZ(start+j*2+side,T.MathUtils.lerp(a[0],b[0],f),Math.max(-.695,T.MathUtils.lerp(a[1],b[1],f)+.065),T.MathUtils.lerp(a[2],b[2],f));
    }
   }
  }
  attr.needsUpdate=true;
 }
 return {center:slices[Math.floor(slices.length/2)]?.p,triangles:ix.length/3,fronts:waveSegments.length,update};
}
