import {triangleSupportIndex} from './ground-contact-v560.js';
// Derive support from the exact Float32 position and index buffers used by the visible clipped mountain mesh.
export function portalMeshSupport(positions,indices,{x=0,z=0,heading=0,analytic=null}={}){
 if(!positions||!indices||positions.length%3||indices.length%3||![x,z,heading].every(Number.isFinite))throw Error('invalid portal mesh buffers');
 const vertexCount=positions.length/3,triangles=[],samples=[],cos=Math.cos(heading),sin=Math.sin(heading);
 const point=i=>[positions[i*3],positions[i*3+1],positions[i*3+2]];
 let degenerate=0;
 for(let i=0;i<indices.length;i+=3){
  const ids=[indices[i],indices[i+1],indices[i+2]];
  if(ids.some(n=>!Number.isSafeInteger(n)||n<0||n>=vertexCount))throw Error('invalid portal triangle index');
  const t=ids.map(point);if(!t.flat().every(Number.isFinite))throw Error('invalid portal triangle vertex');
  const [a,b,c]=t,area=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
  if(Math.abs(area)<1e-10){degenerate++;continue;}triangles.push(t);
 }
 const support=triangleSupportIndex(triangles,.75);
 const toWorld=(u,v)=>[x+u*cos+v*sin,z-u*sin+v*cos];
 const toLocal=(wx,wz)=>{const X=wx-x,Z=wz-z;return [X*cos-Z*sin,X*sin+Z*cos];};
 const heightAt=(wx,wz)=>{if(!Number.isFinite(wx)||!Number.isFinite(wz))return 0;const h=support(...toLocal(wx,wz));return Number.isFinite(h)?Math.max(0,h):0;};
 let missing=0,maxBelow=0,maxAnalyticDelta=0,analyticSamples=0,maxTransformError=0;
 const stride=Math.max(1,Math.ceil(triangles.length/160));
 for(let i=0;i<triangles.length;i+=stride){
  const t=triangles[i],u=t.reduce((s,p)=>s+p[0],0)/3,y=t.reduce((s,p)=>s+p[1],0)/3,v=t.reduce((s,p)=>s+p[2],0)/3,world=toWorld(u,v),recovered=toLocal(...world),h=support(...recovered);
  maxTransformError=Math.max(maxTransformError,Math.hypot(recovered[0]-u,recovered[1]-v));
  if(!Number.isFinite(h)){missing++;continue;}maxBelow=Math.max(maxBelow,y-h);
  if(analytic){const a=analytic(u,v);if(Number.isFinite(a)){maxAnalyticDelta=Math.max(maxAnalyticDelta,Math.abs(a-h));analyticSamples++;}}
  samples.push({local:[u,v],world,meshY:y,supportY:h});
 }
 return {heightAt,receipt:{mode:'indexed-clipped-portal-triangles',triangles:indices.length/3,indexedTriangles:triangles.length,degenerate,sampled:samples.length+missing,missing,maxBelow,maxTransformError,analyticSamples,maxAnalyticDelta,samples:samples.slice(0,8)}};
}
