// Render-only supplementary haze in existing display coordinates.
export function heightFogWeight(distance,elevation){if(![distance,elevation].every(Number.isFinite))return 0;const t=Math.max(0,Math.min(1,(distance-55)/190));return t*t*(3-2*t)*(.19+.15*Math.exp(-Math.max(0,elevation)*.055));}
export function patchCountyHeightFog(vertex,fragment){
 if(!vertex.includes('#include <common>')||!fragment.includes('#include <common>')||!vertex.includes('countyDisplayPosition')||!vertex.includes('gl_Position = projectionMatrix * mvPosition;')||!fragment.includes('#include <fog_fragment>'))return null;
 const decl='\nvarying vec2 countyAir;';
 const sunDecl='\nuniform vec3 countyAirSunDirection;';
 return {vertex:vertex.replace('#include <common>','#include <common>'+decl+sunDecl).replace('gl_Position = projectionMatrix * mvPosition;',`gl_Position = projectionMatrix * mvPosition;
 vec3 airView=countyDisplayPosition.xyz-cameraPosition;
 float airDistance=length(airView);
 countyAir.x=smoothstep(55.,245.,airDistance)*(.19+.15*exp(-max(countyDisplayPosition.y,0.)*.055));
 countyAir.y=pow(clamp(dot(airView/max(airDistance,.0001),normalize(countyAirSunDirection)),0.,1.),4.);`),fragment:fragment.replace('#include <common>','#include <common>'+decl).replace('#include <fog_fragment>',`#include <fog_fragment>
#ifdef USE_FOG
 vec3 countyAirTint=mix(mix(fogColor,vec3(.60,.73,.83),.35),mix(fogColor,vec3(.94,.86,.70),.40),countyAir.y);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,countyAirTint,clamp(countyAir.x,0.,.34));
#endif`)};
}
