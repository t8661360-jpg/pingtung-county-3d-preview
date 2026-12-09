import {makeRouteClearance} from './route-clearance-index.js';
// These are exclusion envelopes for optional invented scenery only. They are
// not additional road surfaces or evidence of real road width / grade.
export function decorativeRoadGuard(paths,margin=.055){
 if(!Array.isArray(paths)||!Number.isFinite(margin)||margin<.05)throw Error('invalid decorative source guard');
 const surface=paths.filter(p=>p.status!=='horizontal-reference-only');
 const envelopes=surface.map(p=>({points:p.points,halfWidth:p.halfWidth,buffer:margin}));
 const clear=makeRouteClearance(envelopes);
 const kinds={};
 const check=(x,z,r,kind)=>{
  const ok=clear([x,z],r),k=kinds[kind]??=( {checked:0,allowed:0,blocked:0} );
  k.checked++;k[ok?'allowed':'blocked']++;
  return ok;
 };
 return {check,audit:()=>({mode:'source-before-optional-scenery-v588',sourcePaths:surface.length,referenceOnlyExcluded:paths.length-surface.length,margin,kinds:JSON.parse(JSON.stringify(kinds)),fixedAnchorsMoved:false,roadGeometryChanged:false})};
}
