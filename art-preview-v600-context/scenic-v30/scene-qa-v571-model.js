// V5.71: display-only and QA-only helpers. No physical geometry or height scale changes.
export function labelOpacity(distance,cameraY,widthPx,active=false){
 if(active)return 1;
 if(![distance,cameraY,widthPx].every(Number.isFinite)||distance<0||widthPx<0)return 0;
 const fade=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 return (1-fade(distance,32,44))*(1-fade(cameraY,85,100))*fade(widthPx,36,50);
}
export function strataTint(y,normalY,depth=.75){
 if(![y,normalY,depth].every(Number.isFinite)||depth<=0)throw Error('invalid base geometry');
 if(Math.abs(normalY)>.5)return [1,1,1];
 const t=Math.max(0,Math.min(1,y/depth));
 const stops=[[0,[.24,.30,.35]],[.25,[.43,.43,.41]],[.5,[.68,.63,.51]],[.75,[.83,.70,.51]],[1,[1,1,1]]];
 let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;
 const [a,c]=stops[i],[b,d]=stops[i+1],f=(t-a)/(b-a);
 return c.map((v,k)=>v+(d[k]-v)*f);
}
export function createWorldToLonLat(geo){
 const a=geo(120.30,22.90),b=geo(121.30,22.90),c=geo(120.30,23.90);
 if(![...a,...b,...c].every(Number.isFinite))throw Error('invalid map projection');
 const ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-a[0],vz=c[1]-a[1],det=ux*vz-uz*vx;
 if(!Number.isFinite(det)||Math.abs(det)<1e-12)throw Error('singular map projection');
 return (x,z)=>{if(![x,z].every(Number.isFinite))throw Error('invalid map focus');const dx=x-a[0],dz=z-a[1];return [120.30+(dx*vz-dz*vx)/det,22.90+(ux*dz-uz*dx)/det];};
}
export function describeDsmFocus({point,worldToLonLat,sourceSampler,heightAt}){
 if(!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite))throw Error('invalid QA focus');
 const [lon,lat]=worldToLonLat(...point),source=sourceSampler.sample(lon,lat),model=heightAt(...point);
 return {status:source===null?'nodata':'ready',longitude:lon,latitude:lat,sourceElevationMeters:Number.isFinite(source)?source:null,modelGroundUnits:Number.isFinite(model)?model:null,sourceKind:'aggregated Copernicus DSM; not bare-earth DTM',modelKind:'existing scene model units; may include decks',appliedToTerrain:false};
}
