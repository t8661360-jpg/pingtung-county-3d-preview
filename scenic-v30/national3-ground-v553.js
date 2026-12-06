// Source classification is not verified bridge or grade geometry.
export function selectNationalSurfacePaths(edges,geo,halfWidth){
 if(!(Number.isFinite(halfWidth)&&halfWidth>0))throw Error('invalid road symbol width');
 const paths=[],seen=new Set();let unknown=0,invalid=0;
 for(const e of edges){
  if(e.structure!=='surface'){unknown++;continue;}
  if(seen.has(e.sourceId)||!Array.isArray(e.points)||e.points.length<2){invalid++;continue;}
  const points=e.points.map(p=>geo(...p));
  if(points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||!points.slice(1).some((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])>1e-8)){invalid++;continue;}
  seen.add(e.sourceId);paths.push({name:'國3來源 '+e.sourceId,sourceId:e.sourceId,points,halfWidth,status:'horizontal-source'});
 }
 return {paths,unknown,invalid};
}
export function summarizeNationalGround(selection,stats){
 const counts=stats.reduce((a,s)=>({shown:a.shown+s.shown,pending:a.pending+s.pending,acceptedEdges:a.acceptedEdges+Number(s.shown>0)}),{shown:0,pending:0,acceptedEdges:0});
 return {...counts,sourceEdges:selection.paths.length+selection.unknown+selection.invalid,surfaceCandidates:selection.paths.length,unknown:selection.unknown,invalid:selection.invalid,mode:'terrain-fit-miniature-not-engineering-grade'};
}
