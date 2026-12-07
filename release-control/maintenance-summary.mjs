import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import {maintenanceSummary} from './maintenance-summary-policy.mjs';
const e=process.env,report=maintenanceSummary({candidate:e.CANDIDATE,run:e.CANDIDATE_RUN,ci:e.CANDIDATE_CI,reason:e.GATE_REASON,reviewReady:e.REVIEW_READY,regression:e.REGRESSION,location:e.LOCATION,locationReady:e.LOCATION_READY,groundReady:e.GROUND_READY,publication:e.PUBLICATION});
mkdirSync('maintenance-output',{recursive:true});
writeFileSync('maintenance-output/status.json',JSON.stringify(report,null,2));
if(e.GITHUB_STEP_SUMMARY)appendFileSync(e.GITHUB_STEP_SUMMARY,'## County maintenance status\n\nCandidate: '+(report.candidate??'unknown')+'\n\nPush CI: '+report.candidateCi+'\n\n'+(report.blockers.length?'Open blockers:\n'+report.blockers.map(x=>'- '+x).join('\n'):'All checked publication gates passed in this run.')+'\n\nCoverage still requires independent review; a job receipt is not countywide proof.\n');
console.log(JSON.stringify(report,null,2));
