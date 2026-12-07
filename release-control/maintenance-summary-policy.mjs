export function maintenanceSummary(s){
 const outcome=(job)=>['success','failure','cancelled','skipped'].includes(job)?job:'unknown';
 const gates={regression:outcome(s.regression),location:outcome(s.location),publication:outcome(s.publication)};
 const blockers=[];
 if(s.ci!=='success')blockers.push('candidate push CI is '+(s.ci||'unknown'));
 if(s.reviewReady!=='true')blockers.push('independent same-commit visual/geography review missing or invalid');
 if(gates.regression!=='success')blockers.push('scheduled regression not passed');
 if(gates.location!=='success'||s.locationReady!=='true')blockers.push('location evidence absent or unresolved');
 if(gates.location!=='success'||s.groundReady!=='true')blockers.push('ground-contact evidence absent or unresolved');
 if(gates.publication!=='success')blockers.push('publication not verified by this run');
 return {candidate:s.candidate||null,candidateRun:s.run||null,candidateCi:s.ci||'unknown',gateReason:s.reason||'unknown',gates,blockers,releaseJobSucceeded:gates.publication==='success'&&blockers.length===0,coveragePending:['countywide geography, landmarks and building locations','road and rail continuity and real bridge structures','harbor, shoreline, ponds, forests and visual fidelity','moving characters and vehicles, station and independent building foundations','wildlife and marine ecology, performance']};
}
