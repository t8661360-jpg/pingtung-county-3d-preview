import {readFileSync,appendFileSync} from 'node:fs';
import {releaseDecision} from './policy.mjs';
const repo=process.env.GITHUB_REPOSITORY,token=process.env.GH_TOKEN;
if(repo!=='t8661360-jpg/pingtung-county-3d-preview'||!token)throw Error('unexpected repo or missing token');
const api=async path=>{const r=await fetch('https://api.github.com/repos/'+repo+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});if(!r.ok)throw Error('GitHub API '+r.status+' '+path);return r.json();};
const head=(await api('/branches/art-remaster')).commit.sha;
if(!/^[0-9a-f]{40}$/.test(head))throw Error('invalid candidate ref');
const receipt=JSON.parse(readFileSync(new URL('./approved.json',import.meta.url),'utf8'));
let decision=releaseDecision(receipt,head);
if(receipt.decision==='pass'&&receipt.candidate_sha===head&&Number.isSafeInteger(receipt.run_id)&&receipt.run_id>0){
 const run=await api('/actions/runs/'+receipt.run_id);
 const jobs=(await api('/actions/runs/'+receipt.run_id+'/jobs?per_page=100')).jobs??[];
 const artifacts=(await api('/actions/runs/'+receipt.run_id+'/artifacts?per_page=100')).artifacts??[];
 decision=releaseDecision(receipt,head,run,jobs,artifacts);
}
let candidateRun=null;
try{
 const runs=await api('/actions/runs?branch=art-remaster&event=push&head_sha='+head+'&per_page=20');
 candidateRun=(runs.workflow_runs??[]).find(r=>r.head_sha===head&&r.head_branch==='art-remaster'&&r.event==='push'&&r.path==='.github/workflows/art-remaster-check.yml')??null;
}catch(error){console.warn('Candidate CI lookup unavailable:',String(error));}
const candidateCi=candidateRun?(candidateRun.status==='completed'?(candidateRun.conclusion??'unknown'):candidateRun.status):'unknown';
const output={candidate:head,ready:String(decision.ready),run_id:decision.runId??'',artifact_id:decision.artifactId??'',expected_main:process.env.GITHUB_SHA,candidate_run:candidateRun?.id??'',candidate_ci:candidateCi,gate_reason:decision.reason};
for(const [k,v] of Object.entries(output))appendFileSync(process.env.GITHUB_OUTPUT,k+'='+v+'\n');
appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## County release gate\nCandidate: '+head+'\n\nDecision: '+decision.reason+'\n\n'+(decision.ready?'Exact commit is eligible for publication after regression.':'Public version unchanged; independent visual review required.')+'\n');
console.log(decision);
