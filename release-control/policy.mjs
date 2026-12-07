export function releaseDecision(receipt,head,run=null,jobs=[],artifacts=[]){
 const reject=reason=>({ready:false,reason});
 const sha=/^[0-9a-f]{40}$/;
 if(!sha.test(head))return reject("invalid-candidate");
 if(!receipt||receipt.decision!=="pass")return reject("visual-review-pending");
 if(receipt.candidate_sha!==head)return reject("review-does-not-match-current-candidate");
 if(!Number.isSafeInteger(receipt.run_id)||receipt.run_id<=0||!Number.isSafeInteger(receipt.browser_artifact_id)||receipt.browser_artifact_id<=0)return reject("invalid-evidence-id");
 if(typeof receipt.review_notes!=="string"||receipt.review_notes.trim().length<20||!Number.isFinite(Date.parse(receipt.reviewed_at)))return reject("missing-review-record");
 if(!["desktop_visual","mobile_visual","geography","location_accuracy","ground_contact","no_regression","source_limitations_disclosed"].every(k=>receipt.checks?.[k]===true))return reject("review-check-incomplete");
 if(!run||run.id!==receipt.run_id||run.head_sha!==head||run.head_branch!=="art-remaster"||run.event!=="push"||run.path!==".github/workflows/art-remaster-check.yml"||run.status!=="completed"||run.conclusion!=="success")return reject("matching-push-ci-not-successful");
 if(!["regression","browser-smoke"].every(n=>jobs.some(j=>j.name===n&&j.status==="completed"&&j.conclusion==="success")))return reject("required-jobs-not-successful");
 if(!artifacts.some(a=>a.id===receipt.browser_artifact_id&&a.name==="browser-render-evidence"&&a.expired===false&&a.size_in_bytes>0))return reject("browser-evidence-missing");
 if(!artifacts.some(a=>a.name==="county-model-audit"&&a.expired===false&&a.size_in_bytes>0))return reject("model-evidence-missing");
 return {ready:true,reason:"review-and-ci-match",sha:head,runId:receipt.run_id,artifactId:receipt.browser_artifact_id};
}
