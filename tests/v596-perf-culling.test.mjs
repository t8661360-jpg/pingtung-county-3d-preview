import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {BASELINE_SHA,GEOGRAPHY_KEYS} from '../scripts/perf-geography-v596.mjs';
import {validateCullAudit,validateInstanceCullPair,comparePassEvidence,assertDiagnosticAlignment} from '../scripts/perf-culling-v596.mjs';
import {aggregateReports,FULL_VIEWS} from '../scripts/aggregate-perf-recovery-v596.mjs';
import {SCENE_CLOCK_SETTINGS,trainPhaseReceipt} from '../scripts/qa-simulation-clock-v596.mjs';

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function fixedSceneFrame(index){
 return {sceneClock:{schema:'v596-fixed-scene-clock-1',...SCENE_CLOCK_SETTINGS,callbackSimulationMinMs:0,callbackSimulationMaxMs:0,callbacks:100+index,nativeRafFirstTimestampMs:20,nativeRafLastTimestampMs:2000+index*20,nativeRafAdvanceCount:99+index,nativeRafTimestampRegressions:0,performanceStartedMs:0,performanceNowMs:2001+index*20,dateNowMs:1700000002001+index*20,requestAnimationFrameShimInstalled:true,performanceNowUnmodified:true,dateNowUnmodified:true,cancelAnimationFrameUnmodified:true,timersUnmodified:true},trainPhase:trainPhaseReceipt({station:'',next:'北端',railTrainContact:JSON.stringify({cars:5,wheels:20,pose:0})})};
}
function audit(enabled){
 const camera={projectionMatrix:[...identity],matrixWorldInverse:[...identity],matrixWorld:[...identity],coordinateSystem:2000,reversedDepth:false,planes:[[1,0,0,1],[-1,0,0,1],[0,1,0,1],[0,-1,0,1],[0,0,1,1],[0,0,-1,1]]};
 const {projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth}=camera;camera.sha256=createHash('sha256').update(JSON.stringify({projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth})).digest('hex');
 const hashes={geometry:'a'.repeat(64),matrices:'b'.repeat(64),colors:'c'.repeat(64)};
 const source={id:'cover/0/tree',name:'tree',count:3,triangles:30,sha256:hashes,initialSha256:{...hashes},hashesUnchanged:true,restored:true,geometrySame:true,materialSame:true,parentSame:true};
 source.selectedAttributeAudit={mode:'cpu-draw-attribute-prefix',compacted:enabled,selectedCount:enabled?2:3,matrixWords:(enabled?2:3)*16,colorWords:(enabled?2:3)*3,matrixMismatches:0,colorMismatches:0,mismatches:0,prefixMatchesSourceIds:true};
 if(enabled)source.excludedVertexAudit={instances:1,vertices:3,violations:0,maxPlaneDistance:-2};
 return {schema:'v596-static-instance-cull-audit-v1',enabled,diagnostics:true,scope:'explicit-worldcover-non-shadowing-static-instances',receipt:{sets:1,sourceInstances:3,newDrawObjects:0,lod:false,geometryChanged:false,materialChanged:false},sources:[source],frame:{restored:true,sourceInstances:3,selectedInstances:enabled?2:3,camera,sets:[{id:source.id,sourceCount:3,selectedCount:enabled?2:3,drawCount:enabled?2:3,selectionApplied:enabled,renderEligible:true,reason:enabled?null:'disabled',trianglesPerInstance:10,worldMatrix:[...identity],keptIds:enabled?[0,2]:[0,1,2],excluded:enabled?[{id:1,plane:0,maxSupport:-2,margin:.01}]:[]}]}};
}
function separatedReport(device,{optimizedTriangles=990,optimizedShadowTriangles=200}={}){
 const viewport=device==='desktop'?{width:1280,height:800}:{width:390,height:844},candidateSha='b'.repeat(40);
 const renderer={version:'WebGL2',renderer:'test SwiftShader',vendor:'test',multiDraw:true},geography=Object.fromEntries(GEOGRAPHY_KEYS.map(k=>[k,JSON.stringify({stable:k})]));
 const samples=[],diagnostics=[],comparisons=[];
 for(const variant of ['baseline','control','optimized'])for(const view of FULL_VIEWS){
  const optimized=variant==='optimized',drawCalls=variant==='baseline'?90:100,triangles=optimized?optimizedTriangles:1000;
  const perf={samples:60,manual:true,tier:'LOW_MOBILE',viewportDpr:.7,drawCalls,triangles,averageFrameMs:optimized?30:20,fps:1000/(optimized?30:20),p95FrameMs:optimized?40:30};
  const query='?mode=qa&perfOptimize=1'+(variant==='baseline'?'':'&perfInstanceCull='+(optimized?'1':'0'));
  const base={variant,device,viewport,view,sha:variant==='baseline'?BASELINE_SHA:candidateSha,renderer,errors:[],httpErrors:[]};
  samples.push({...base,url:'http://localhost/'+query+'&perfProfile=0',profileEnabled:false,warmupSamples:30,frames:Array.from({length:3},(_,i)=>({...fixedSceneFrame(i),perf:{...perf},focus:'0,0',position:'0,10,10',profile:null})),geography,staticReceipt:{enabled:true,inputTriangles:100,outputTriangles:100,maxVertexError:0,maxNormalError:0,maxColorError:0},pixels:{width:viewport.width,height:viewport.height,colors:100},screenshot:'screens/'+variant+'-'+view+'.png',dataFile:variant+'-'+view+'.json'});
  diagnostics.push({...base,url:'http://localhost/'+query+'&perfProfile=1',profileEnabled:true,frames:Array.from({length:3},(_,i)=>({...fixedSceneFrame(i),perf:{...perf,samples:10},focus:'0,0',position:'0,10,10',profile:{main:{scene:{calls:drawCalls,triangles}},other:{shadow:{calls:20,triangles:optimized?optimizedShadowTriangles:200}}}})),cullingAudit:variant==='baseline'?null:audit(optimized),dataFile:'diagnostic-'+variant+'-'+view+'.json'});
 }
 for(const view of FULL_VIEWS)for(const kind of ['new-vs-published','optimization-on-vs-off']){
  const ref=kind==='new-vs-published'?'baseline':'control',sample=v=>samples.find(s=>s.variant===v&&s.view===view),diag=v=>diagnostics.find(s=>s.variant===v&&s.view===view);
  const stat=s=>Object.fromEntries(['drawCalls','triangles','averageFrameMs','fps','p95FrameMs'].map(k=>[k,s.frames[0].perf[k]]));
  const before=stat(sample(ref)),after=stat(sample('optimized')),passes=comparePassEvidence(diag(ref),diag('optimized'));
  comparisons.push({kind,device,view,referenceSha:ref==='baseline'?BASELINE_SHA:candidateSha,candidateSha,before,after,comparable:true,geographyUnchanged:true,geographyAccepted:true,geographyEvidence:{unchanged:true,accepted:true,changedKeys:[],manifestApplied:false},geometryPreserved:true,cullingEvidence:validateInstanceCullPair(diag('control').cullingAudit,diag('optimized').cullingAudit),noRuntimeErrors:true,noDrawCallRegression:after.drawCalls<=before.drawCalls,noRenderedTriangleRegression:after.triangles<=before.triangles,passEvidence:passes,targetAccepted:false,screenshots:{before:sample(ref).screenshot,after:sample('optimized').screenshot}});
 }
 const controls=comparisons.filter(c=>c.kind==='optimization-on-vs-off');
 const valid=controls.every(c=>c.noDrawCallRegression&&c.noRenderedTriangleRegression&&c.passEvidence.noCallIncrease&&c.passEvidence.noTriangleIncrease&&c.passEvidence.shadowUnchanged);
 const executionOrder=['unprofiled-timing','diagnostic'].flatMap(phase=>['baseline','control','optimized'].flatMap(variant=>FULL_VIEWS.map(view=>({phase,device,variant,view}))));
 return {schema:'v596-paired-recovery-2',status:'incremental-validated-target-not-met',complete:true,baselineSha:BASELINE_SHA,candidateSha,candidateDirty:'',baselineCheckoutVerified:true,physicalDevice:false,browserVersion:'test',geographyManifest:null,geographySourceVerification:null,settings:{devices:[{name:device,viewport,mobile:device!=='desktop'}],views:[...FULL_VIEWS],viewOrder:{[device]:[...FULL_VIEWS]},executionOrder,tier:'LOW_MOBILE',deviceScaleFactor:1,reducedMotion:'reduce',minimumSamples:60,warmupSamples:30,snapshotCount:3,drawCallTarget:45,baseQuery:{perfOptimize:'1'},changeParameter:'perfInstanceCull',timingProfile:'0',diagnosticProfile:'1',independentContexts:true,sceneClock:SCENE_CLOCK_SETTINGS},samples,diagnostics,comparisons,failures:[],nonRegressionValidated:valid,materialImprovement:controls.some(c=>c.passEvidence.measuredImprovement),targetAccepted:false};
}

test('source-preserving instance compaction requires a complete ID partition and direct vertex proof',()=>{
 const result=validateInstanceCullPair(audit(false),audit(true));
 assert.equal(result.accepted,true);assert.equal(result.excludedInstances,1);
 const duplicate=audit(true);duplicate.frame.sets[0].keptIds=[0,0];
 assert.throws(()=>validateCullAudit(duplicate,{enabled:true}),/duplicates/);
 const missing=audit(true);missing.frame.sets[0].excluded=[];
 assert.throws(()=>validateCullAudit(missing,{enabled:true}),/missing IDs/);
 const noProof=audit(true);delete noProof.sources[0].excludedVertexAudit;
 assert.throws(()=>validateCullAudit(noProof,{enabled:true}),/direct vertex/);
});

test('negative margins, intersecting excluded vertices and altered source hashes cannot pass',()=>{
 const plane=audit(true);plane.frame.sets[0].excluded[0].maxSupport=0;
 assert.throws(()=>validateCullAudit(plane,{enabled:true}),/separating plane/);
 const vertex=audit(true);vertex.sources[0].excludedVertexAudit.violations=1;
 assert.throws(()=>validateCullAudit(vertex,{enabled:true}),/rejected source vertex/);
 const changed=audit(true);changed.sources[0].sha256.matrices='d'.repeat(64);changed.sources[0].initialSha256.matrices='d'.repeat(64);
 assert.throws(()=>validateInstanceCullPair(audit(false),changed),/buffers changed/);
 const packed=audit(true);packed.sources[0].selectedAttributeAudit.matrixMismatches=1;
 assert.throws(()=>validateCullAudit(packed,{enabled:true}),/actual CPU draw prefix/);
});

test('the recorded camera hash must match its actual matrices',()=>{
 const bad=audit(true);bad.frame.camera.matrixWorldInverse[12]=10;
 assert.throws(()=>validateCullAudit(bad,{enabled:true}),/camera digest/);
});

test('42 unprofiled measurements and 42 diagnostic samples preserve the full 28 pairs',()=>{
 const result=aggregateReports([separatedReport('desktop'),separatedReport('mobile-viewport')]);
 assert.equal(result.sampleCount,42);assert.equal(result.diagnosticSampleCount,42);assert.equal(result.comparisonCount,28);
 assert.equal(result.incrementalValidated,true);assert.equal(result.targetAccepted,false);
 assert.deepEqual(result.sceneClock,SCENE_CLOCK_SETTINGS);assert.match(result.benchmarkStimulus,/static-scene/);
 assert.ok(result.baselineCostChanges.every(c=>c.mainCallDelta===10&&c.noDrawCallRegression===false));
 assert.ok(result.timingSummary.every(s=>s.averageFrameTimeIncreased===7));
});

test('fewer planned instances are not a gain without a real submission reduction',()=>{
 const result=aggregateReports([separatedReport('desktop',{optimizedTriangles:1000}),separatedReport('mobile-viewport',{optimizedTriangles:1000})]);
 assert.equal(result.nonRegressionValidated,true);assert.equal(result.materialImprovement,false);assert.equal(result.incrementalValidated,false);
});

test('profiling contamination, incomplete warm-up/windows, or missing diagnostics are rejected',()=>{
 const contaminated=separatedReport('desktop');contaminated.samples[0].profileEnabled=true;
 assert.throws(()=>aggregateReports([contaminated,separatedReport('mobile-viewport')]),/profile instrumentation/);
 const short=separatedReport('desktop');short.samples[0].frames[0].perf.samples=59;
 assert.throws(()=>aggregateReports([short,separatedReport('mobile-viewport')]),/unsettled/);
 const missing=separatedReport('desktop');missing.diagnostics.pop();
 assert.throws(()=>aggregateReports([missing,separatedReport('mobile-viewport')]),/21 separate diagnostic/);
});

test('main counters must align between timing and diagnostics and with profile sums',()=>{
 const r=separatedReport('desktop'),timing=r.samples[0],diagnostic=r.diagnostics[0];
 diagnostic.frames[0].profile.main.scene.calls++;
 assert.throws(()=>assertDiagnosticAlignment(timing,diagnostic),/main calls do not align/);
});

test('a complete-looking report without fixed scene evidence cannot be accepted',()=>{
 const old=separatedReport('desktop');delete old.settings.sceneClock;
 assert.throws(()=>aggregateReports([old,separatedReport('mobile-viewport')]),/fixed scene stimulus/);
 const missing=separatedReport('desktop');delete missing.samples[0].frames[0].sceneClock;
 assert.throws(()=>aggregateReports([missing,separatedReport('mobile-viewport')]),/simulation phase evidence/);
 const stalled=separatedReport('desktop');stalled.samples[0].frames[1].sceneClock.performanceNowMs=stalled.samples[0].frames[0].sceneClock.performanceNowMs;
 assert.throws(()=>aggregateReports([stalled,separatedReport('mobile-viewport')]),/real performance clock|ahead of the real performance clock|did not advance/);
});

test('train phase mismatch is rejected even when all submitted counts happen to match',()=>{
 const r=separatedReport('desktop'),timing=r.samples[0],diagnostic=r.diagnostics[0];
 const moved=trainPhaseReceipt({station:'',next:'北端',railTrainContact:JSON.stringify({cars:5,wheels:20,pose:1})});
 for(const frame of diagnostic.frames)frame.trainPhase=moved;
 assert.throws(()=>assertDiagnosticAlignment(timing,diagnostic),/comparison train\/animation phases differ/);
 const variant=separatedReport('desktop');
 for(const sample of [...variant.samples,...variant.diagnostics].filter(s=>s.variant==='optimized'))for(const frame of sample.frames)frame.trainPhase=moved;
 assert.throws(()=>aggregateReports([variant,separatedReport('mobile-viewport')]),/comparison train\/animation phases differ/);
});

test('actual main or shadow submission regressions remain rejected',()=>{
 const triangles=aggregateReports([separatedReport('desktop',{optimizedTriangles:1010}),separatedReport('mobile-viewport')]);
 assert.equal(triangles.nonRegressionValidated,false);assert.equal(triangles.incrementalValidated,false);
 const shadow=aggregateReports([separatedReport('desktop',{optimizedShadowTriangles:201}),separatedReport('mobile-viewport')]);
 assert.equal(shadow.nonRegressionValidated,false);assert.equal(shadow.incrementalValidated,false);
});
