// Procedural surface detail on classified generic boxes; not surveyed facades.
export function settlementFacade(material){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 settlementLocal; varying vec3 settlementNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nsettlementLocal=position; settlementNormal=normal;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 settlementLocal; varying vec3 settlementNormal;').replace('#include <color_fragment>',`#include <color_fragment>
   {
   vec3 n=normalize(settlementNormal);
   vec2 uv=vec2(abs(n.x)>.5?settlementLocal.z:settlementLocal.x,settlementLocal.y)+.5;
   float wall=1.-step(.5,abs(n.y));
   vec2 box=abs(fract(vec2(uv.x*2.,uv.y))-.5);
   vec2 aa=max(fwidth(vec2(uv.x*2.,uv.y)),vec2(.002));
   float detail=1.-smoothstep(.20,.75,max(aa.x,aa.y));
   float frame=(1.-smoothstep(.31-aa.x,.31+aa.x,box.x))*(1.-smoothstep(.23-aa.y,.23+aa.y,abs(uv.y-.58)));
   float glass=(1.-smoothstep(.25-aa.x,.25+aa.x,box.x))*(1.-smoothstep(.17-aa.y,.17+aa.y,abs(uv.y-.58)));
   float door=(1.-smoothstep(.10-aa.x,.10+aa.x,abs(uv.x-.50)))*(1.-smoothstep(.34-aa.y,.34+aa.y,uv.y))*step(.5,n.z);
   float trim=1.-smoothstep(.055,.11,uv.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.78,wall*trim*.8);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.30,.22),wall*frame*detail*.65);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.29,.29),wall*glass*detail*.90);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.24,.16),wall*door*detail*.78);
   }
  `);
 };
 material.customProgramCacheKey=()=>key()+'-settlement-facade-v565b';
 material.needsUpdate=true;return material;
}
