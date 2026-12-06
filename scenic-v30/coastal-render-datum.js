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
