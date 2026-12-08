import * as T from 'three';
import {COAST_DISPLAY_FACTOR,displayHeight,compressCoastalShader,compressExplicitCoastalShader} from './coastal-render-datum.js?v=v536';
import {patchCountyHeightFog} from './height-fog-v568.js?v=v592';
// Apply to outdoor render materials only. Preserve source meshes and movement.
export function mountCoastalDisplayDatum(scene,{sunDirection=new T.Vector3(-9,18,10).normalize()}={}){
 const done=new WeakSet(),depthByMaterial=new WeakMap();let materials=0,heightFogMaterials=0,depthMaterials=0,unsupported=0,shadowUnsupported=0,explicitWaterShaders=0;const unsupportedMaterials=[];
 function patch(m,name=''){
  if(!m||done.has(m))return;
  done.add(m);
  if(m.isShaderMaterial&&!m.isRawShaderMaterial){
   const rewritten=compressExplicitCoastalShader(m.vertexShader);
   if(rewritten!==null){m.vertexShader=rewritten;m.needsUpdate=true;materials++;explicitWaterShaders++;return;}
  }
  if(m.isShaderMaterial||m.isRawShaderMaterial||m.isSpriteMaterial){unsupported++;unsupportedMaterials.push({name,type:m.type,vertexHead:m.vertexShader?.slice(0,140)??null});return;}
  const before=m.onBeforeCompile,key=m.customProgramCacheKey(),heightFog=Boolean(m.isMeshStandardMaterial&&m.fog!==false);if(heightFog)heightFogMaterials++;
  m.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer);
   const v=compressCoastalShader(shader.vertexShader);
   if(v===null)throw Error('unexpected outdoor shader: '+this.type);
   shader.vertexShader=v;
   if(heightFog){shader.uniforms.countyAirSunDirection={value:sunDirection};const air=patchCountyHeightFog(shader.vertexShader,shader.fragmentShader);if(!air)throw Error('height fog shader hook missing');shader.vertexShader=air.vertex;shader.fragmentShader=air.fragment;}
  };
  m.customProgramCacheKey=()=>key+'-county-display-datum-v536-'+COAST_DISPLAY_FACTOR+(heightFog?'-height-fog-v592':'');m.needsUpdate=true;materials++;
 }
 scene.traverse(o=>{
  if(!o.material||!(o.isMesh||o.isLine||o.isPoints))return;
  const list=Array.isArray(o.material)?o.material:[o.material];list.forEach(m=>patch(m,o.name));
  if(!o.isMesh||!o.castShadow)return;
  if(o.customDepthMaterial){patch(o.customDepthMaterial);return;}
  if(list.length!==1){shadowUnsupported++;return;}
  const m=list[0];if(!m||m.isShaderMaterial||m.isRawShaderMaterial){shadowUnsupported++;return;}
  let depth=depthByMaterial.get(m);
  if(!depth){
   depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:m.side,map:m.map??null,alphaMap:m.alphaMap??null,alphaTest:m.alphaTest??0});
   patch(depth);depthByMaterial.set(m,depth);depthMaterials++;
  }
  o.customDepthMaterial=depth;
 });
 return {factor:COAST_DISPLAY_FACTOR,originalSeaY:-.73,displaySeaY:displayHeight(-.73),materials,depthMaterials,unsupported,shadowUnsupported,explicitWaterShaders,unsupportedMaterials,heightFog:{mode:'bounded-display-space-altitude-haze',materials:heightFogMaterials,nearStart:55,farEnd:245,maxWeight:.34,retainsBuiltinFog:true,sunDirectionSource:'shared-rendered-sun-rig-v592'},mode:'visual-only-no-coordinate-change'};
}
