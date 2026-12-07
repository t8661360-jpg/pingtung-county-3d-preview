// Conservative analytic ground support; no new surveyed positions or changes to canopy height.
export function fitGroundedStem({x,z,oldBottom,top,radius,heightAt,landAt,maxExtension=.25}){
 if(![x,z,oldBottom,top,radius,maxExtension].every(Number.isFinite)||radius<=0||top<=oldBottom||maxExtension<=0||typeof heightAt!=='function'||typeof landAt!=='function')return {ok:false,reason:'invalid-stem'};
 const land=landAt(x,z);if(land!=='main'&&land!=='isle')return {ok:false,reason:'non-land'};
 const probes=[[x,z]];for(const f of [.5,1])for(let i=0;i<12;i++){const a=i*Math.PI/6;probes.push([x+Math.cos(a)*radius*f,z+Math.sin(a)*radius*f]);}
 const heights=[];
 for(const [px,pz] of probes){if(landAt(px,pz)!==land)return {ok:false,reason:'mixed-land'};const h=heightAt(px,pz);if(!Number.isFinite(h))return {ok:false,reason:'unknown-height'};heights.push(h);}
 const lowest=Math.min(...heights),highest=Math.max(...heights),bottom=Math.min(oldBottom,lowest)-.008,extension=oldBottom-bottom;
 if(highest>=top-.015)return {ok:false,reason:'buried-stem'};
 if(extension>maxExtension)return {ok:false,reason:'excessive-extension'};
 return {ok:true,bottom,top,height:top-bottom,centerY:(top+bottom)/2,samples:heights.length,maxOriginalGap:Math.max(0,oldBottom-lowest),extension,rootBurial:lowest-bottom};
}
export function groundedAudit(){return {mode:'analytic-dry-root-footprint-v574',checked:0,adjusted:0,unresolved:0,skipped:0,visible:0,samples:0,maxOriginalGap:0,maxExtension:0,minRootBurial:null,reasons:{}}}
export function recordRoot(a,fit){a.checked++;if(!fit.ok){a.unresolved++;a.skipped++;a.reasons[fit.reason]=(a.reasons[fit.reason]??0)+1;return false;}a.adjusted++;a.visible++;a.samples+=fit.samples;a.maxOriginalGap=Math.max(a.maxOriginalGap,fit.maxOriginalGap);a.maxExtension=Math.max(a.maxExtension,fit.extension);a.minRootBurial=a.minRootBurial===null?fit.rootBurial:Math.min(a.minRootBurial,fit.rootBurial);return true;}
