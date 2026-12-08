import {forestCanopyTile} from './forest-surface-v559.js?v=v559';
// Original procedural surface only, not a mapped forest inventory or farm survey.
export const FOREST_DETAIL=Object.freeze({size:256,cells:20,period:8,cos:.9238795325,sin:.3826834324,warpX:.56,warpZ:.32});
export function forestSurfaceUV(x,z,grove){
 if(![x,z,grove].every(Number.isFinite))return null;
 const f=FOREST_DETAIL,m=Math.min(1,Math.max(0,grove))-.5;
 return [(f.cos*x-f.sin*z+m*f.warpX)/f.period,(f.sin*x+f.cos*z-m*f.warpZ)/f.period];
}
export function buildForestDetailTile(){
 const f=FOREST_DETAIL;return forestCanopyTile(f.size,f.cells);
}
export function patchCoverSurfaceDetail(source){
 const f=FOREST_DETAIL;
 const a='vec3 forestTexel=texture2D(forestCanopyMap,countyWorld.xz/4.8).rgb;';
 const b='float cropBank=1.-smoothstep(.018,.085,min(min(cropTile.x,1.-cropTile.x),min(cropTile.y,1.-cropTile.y)));';
 if(typeof source!=='string'||source.split(a).length!==2||source.split(b).length!==2||!source.includes('float grove=artFbm(countyWorld.xz*.65+31.);'))return null;
 return source.replace(a,`vec2 forestUV=(mat2(${f.cos},${f.sin},-${f.sin},${f.cos})*countyWorld.xz+vec2(${f.warpX},-${f.warpZ})*(clamp(grove,0.,1.)-.5))/${f.period.toFixed(1)};
 vec3 forestTexel=texture2D(forestCanopyMap,forestUV).rgb;`).replace(b,`float cropBankAA=min(.08,length(fwidth(cropP/vec2(.75,.58))));
 float cropBank=1.-smoothstep(.018,.085+cropBankAA,min(min(cropTile.x,1.-cropTile.x),min(cropTile.y,1.-cropTile.y)));`);
}
