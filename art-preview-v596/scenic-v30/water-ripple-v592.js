// Surface normals only. No wave elevation, shoreline, water physics or weather.
const waves=Object.freeze([{direction:[.96,.28],frequency:2.4,speed:-1.1,amplitude:.065},{direction:[-.60,.80],frequency:4.8,speed:.72,amplitude:.028}].map(w=>Object.freeze({...w,direction:Object.freeze(w.direction)})));
const clamp=x=>Math.max(0,Math.min(1,x));
export function rippleProfile(x,z,seconds,footprint){
 if(![x,z,seconds,footprint].every(Number.isFinite)||footprint<0)return null;
 const u=clamp((footprint-.10)/.38),fade=1-u*u*(3-2*u),slope=[0,0];
 for(const w of waves){const phase=(x*w.direction[0]+z*w.direction[1])*w.frequency+seconds*w.speed;if(!Number.isFinite(phase))return null;const k=w.amplitude*Math.cos(phase)*fade;slope[0]+=k*w.direction[0];slope[1]+=k*w.direction[1];}
 return {slope,fade,roughnessDelta:.055*fade};
}
const gl=n=>Number.isInteger(n)?n.toFixed(1):String(n);
const glVec=v=>'vec2('+v.map(gl).join(',')+')';
export function patchWaterRipple(source){
 const marker='#include <normal_fragment_maps>';
 if(typeof source!=='string'||source.split(marker).length!==2||!source.includes('uniform float countyWaterTime;')||!source.includes('varying vec3 countyWorld;'))return null;
 const parts=waves.map((w,i)=>`vec2 waterRippleDir${i}=${glVec(w.direction)};\n float waterRipplePhase${i}=dot(countyWorld.xz,waterRippleDir${i})*${gl(w.frequency)}+countyWaterTime*(${gl(w.speed)});\n vec2 waterRippleSlope${i}=waterRippleDir${i}*${gl(w.amplitude)}*cos(waterRipplePhase${i});`);
 return source.replace(marker,`${marker}
 float waterRippleFade=1.0-smoothstep(.10,.48,length(fwidth(countyWorld.xz)));
 ${parts.join('\n ')}
 vec2 waterRippleSlope=(waterRippleSlope0+waterRippleSlope1)*waterRippleFade;
 normal=normalize(normal+mat3(viewMatrix)*vec3(-waterRippleSlope.x,0.,-waterRippleSlope.y));
 roughnessFactor=mix(roughnessFactor,max(.30,roughnessFactor-.055),waterRippleFade);`);
}
