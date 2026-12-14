import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregateReports,FULL_VIEWS} from '../scripts/aggregate-perf-recovery-v596.mjs';

function report(device,{optimizedCalls=80}={}){
 const baselineSha='a'.repeat(40),candidateSha='b'.repeat(40),viewport=device==='desktop'?{width:1280,height:800}:{width:390,height:844};
 const samples=[];
 for(const variant of ['baseline','control','optimized'])for(const view of FULL_VIEWS){
  const optimized=variant==='optimized',averageFrameMs=optimized?30:20;
  const perf={samples:30,manual:true,tier:'LOW_MOBILE',viewportDpr:.7,drawCalls:optimized?optimizedCalls:100,triangles:1000,averageFrameMs,fps:1000/averageFrameMs,p95FrameMs:optimized?40:30};
  samples.push({variant,device,viewport,view,sha:variant==='baseline'?baselineSha:candidateSha,frames:Array.from({length:3},()=>({perf:{...perf},focus:'0,0',position:'0,10,10'})),screenshot:`screens/${variant}-${view}.png`,dataFile:`${variant}-${view}.json`});
 }
 const comparisons=[];
 for(const view of FULL_VIEWS)for(const kind of ['new-vs-published','optimization-on-vs-off'])comparisons.push({kind,device,view,referenceSha:kind==='new-vs-published'?baselineSha:candidateSha,candidateSha,before:{drawCalls:100,triangles:1000,averageFrameMs:20,fps:50,p95FrameMs:30},after:{drawCalls:optimizedCalls,triangles:1000,averageFrameMs:30,fps:1000/30,p95FrameMs:40},comparable:true,geographyUnchanged:true,geometryPreserved:true,noRuntimeErrors:true,noDrawCallRegression:optimizedCalls<=100,noRenderedTriangleRegression:true,targetAccepted:optimizedCalls<=45,screenshots:{before:`screens/${kind}-${view}.png`,after:`screens/optimized-${view}.png`}});
 return {schema:'v596-paired-recovery-1',status:optimizedCalls<100?'incremental-validated-target-not-met':'no-measurable-improvement',complete:true,baselineSha,candidateSha,candidateDirty:'',baselineCheckoutVerified:true,physicalDevice:false,browserVersion:'test-browser',settings:{devices:[{name:device,viewport,mobile:device!=='desktop'}],views:[...FULL_VIEWS],tier:'LOW_MOBILE',deviceScaleFactor:1,reducedMotion:'reduce',minimumSamples:30,snapshotCount:3,drawCallTarget:45},samples,comparisons,failures:[],nonRegressionValidated:optimizedCalls<=100,materialImprovement:optimizedCalls<100,targetAccepted:optimizedCalls<=45};
}

test('two complete device reports retain all 42 measurements and 28 comparisons',()=>{
 const result=aggregateReports([report('desktop'),report('mobile-viewport')]);
 assert.equal(result.sampleCount,42);assert.equal(result.comparisonCount,28);
 assert.equal(result.incrementalValidated,true);assert.equal(result.targetAccepted,false);
 assert.equal(result.status,'incremental-validated-target-not-met');
 assert.ok(result.samples.some(s=>s.screenshot.startsWith('desktop/screens/')));
 assert.ok(result.samples.some(s=>s.screenshot.startsWith('mobile-viewport/screens/')));
});

test('draw-call gains do not hide observed slower average or P95 times',()=>{
 const result=aggregateReports([report('desktop'),report('mobile-viewport')]);
 for(const summary of result.timingSummary){
  assert.equal(summary.averageFrameTimeRatioMedian,1.5);
  assert.equal(summary.p95FrameTimeRatioMedian,40/30);
  assert.equal(summary.averageFrameTimeIncreased,7);assert.equal(summary.p95FrameTimeIncreased,7);assert.equal(summary.bothIncreased,7);
 }
 assert.equal(result.timingAcceptance,'requires-independent-review');
 assert.equal(result.physicalDevice,false);
});

test('missing, duplicate and mismatched device evidence is rejected',()=>{
 assert.throws(()=>aggregateReports([report('desktop')]),/exactly two/);
 assert.throws(()=>aggregateReports([report('desktop'),report('desktop')]),/duplicate device/);
 const mobile=report('mobile-viewport');mobile.candidateSha='c'.repeat(40);
 assert.throws(()=>aggregateReports([report('desktop'),mobile]),/candidate SHA mismatch/);
});

test('sample counts cannot conceal a duplicated or omitted view',()=>{
 const mobile=report('mobile-viewport');mobile.samples[1]=structuredClone(mobile.samples[0]);
 assert.throws(()=>aggregateReports([report('desktop'),mobile]),/duplicate sample/);
 const missing=report('mobile-viewport');missing.comparisons.pop();
 assert.throws(()=>aggregateReports([report('desktop'),missing]),/14 paired/);
});

test('incomplete reports and unverified baselines are rejected',()=>{
 const incomplete=report('mobile-viewport');incomplete.complete=false;
 assert.throws(()=>aggregateReports([report('desktop'),incomplete]),/incomplete input/);
 const unknown=report('mobile-viewport');unknown.baselineCheckoutVerified=false;
 assert.throws(()=>aggregateReports([report('desktop'),unknown]),/baseline checkout was not verified/);
});

test('summary statistics must match their actual frame samples',()=>{
 const altered=report('mobile-viewport');altered.comparisons[0].after.drawCalls=79;
 assert.throws(()=>aggregateReports([report('desktop'),altered]),/candidate statistics do not match samples/);
});

test('unchanged draw counts remain no-measurable-improvement after aggregation',()=>{
 const result=aggregateReports([report('desktop',{optimizedCalls:100}),report('mobile-viewport',{optimizedCalls:100})]);
 assert.equal(result.nonRegressionValidated,true);assert.equal(result.materialImprovement,false);
 assert.equal(result.incrementalValidated,false);assert.equal(result.status,'no-measurable-improvement');
});

test('any measured draw regression remains rejected',()=>{
 const result=aggregateReports([report('desktop'),report('mobile-viewport',{optimizedCalls:101})]);
 assert.equal(result.materialImprovement,true);assert.equal(result.nonRegressionValidated,false);
 assert.equal(result.incrementalValidated,false);assert.equal(result.status,'not-accepted');
});

test('a declared station delta cannot bypass the raw geography receipts',()=>{
 for(const kind of ['optimization-on-vs-off','new-vs-published']){
  const desktop=report('desktop'),mobile=report('mobile-viewport');
  const pair=desktop.comparisons.find(c=>c.kind===kind);
  pair.geographyUnchanged=false;
  pair.verifiedStationDelta=true;
  assert.throws(()=>aggregateReports([desktop,mobile]),/unverified station change/);
 }
});
