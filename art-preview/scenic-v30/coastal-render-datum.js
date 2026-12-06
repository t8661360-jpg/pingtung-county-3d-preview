// Render-only vertical compression. Never use for GIS, physical heights or gameplay.
export const COAST_DISPLAY_FACTOR=.12;
export const displayHeight=(y,f=COAST_DISPLAY_FACTOR)=>y<0?y*f:y;
export function compressCoastalShader(source,f=COAST_DISPLAY_FACTOR){
 if(!(Number.isFinite(f)&&f>0&&f<=1))throw Error('invalid display datum');
 const n=f.toFixed(6),project='#include <project_vertex>',world='#include <worldpos_vertex>';
 if(!source.includes(project))return null;
 const projected=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
 mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
 mvPosition = instanceMatrix * mvPosition;
#endif
vec4 countyDisplayPosition = modelMatrix * mvPosition;
countyDisplayPosition.y = countyDisplayPosition.y < 0.0 ? countyDisplayPosition.y * ${n} : countyDisplayPosition.y;
mvPosition = viewMatrix * countyDisplayPosition;
gl_Position = projectionMatrix * mvPosition;`;
 const worldPos=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
 vec4 worldPosition = countyDisplayPosition;
#endif`;
 return source.replace(project,projected).replace(world,worldPos);
}

// Explicit custom water shaders do not use Three's project_vertex include.
 // Preserve the exact vertex expression and apply the same world datum.
export function compressExplicitCoastalShader(source,f=COAST_DISPLAY_FACTOR){
 if(!(Number.isFinite(f)&&f>0&&f<=1))throw Error('invalid display datum');
 const pattern=/gl_Position\s*=\s*projectionMatrix\s*\*\s*modelViewMatrix\s*\*\s*vec4\((position|spot),\s*1\.(?:0)?\)\s*;/g;
 const matches=[...source.matchAll(pattern)];if(matches.length!==1)return null;
 const p=matches[0][1],n=f.toFixed(6);
 return source.replace(pattern,`vec4 countyDisplayPosition=modelMatrix*vec4(${p},1.0);countyDisplayPosition.y=countyDisplayPosition.y<0.0?countyDisplayPosition.y*${n}:countyDisplayPosition.y;gl_Position=projectionMatrix*viewMatrix*countyDisplayPosition;`);
}
