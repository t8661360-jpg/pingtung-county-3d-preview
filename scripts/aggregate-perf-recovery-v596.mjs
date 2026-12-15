// Aggregate independent desktop/mobile runners without comparing FPS across VMs.
// Timing flags report observed changes; they never convert a draw-call gain into
// a general speed claim, or introduce an arbitrary timing acceptance threshold.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {BASELINE_SHA,GEOGRAPHY_KEYS,validateGeographyManifest,compareGeography} from './perf-geography-v596.mjs';
import {assertDiagnosticAlignment,comparePassEvidence,validateInstanceCullPair} from './perf-culling-v596.mjs';
import {SCENE_CLOCK_SETTINGS,validateSceneClockFrames,assertSameScenePhase} from './qa-simulation-clock-v596.mjs';

export const FULL_VIEWS=['default','county-overview','pingtung-station','donggang-estuary','dapeng-lagoon','fangliao-station','south-rail'];
const DEVICES=['desktop','mobile-viewport'];
const VARIANTS=['baseline','control','optimized'];
const KINDS=['new-vs-published','optimization-on-vs-off'];
const sha=/^[0-9a-f]{40}$/;
const positive=n=>Number.isFinite(n)&&n>0;
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
const median=values=>{const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;};
const stats=sample=>({drawCalls:Math.max(...sample.frames.map(f=>f.perf.drawCalls)),triangles:Math.max(...sample.frames.map(f=>f.perf.triangles)),averageFrameMs:sample.frames.reduce((n,f)=>n+f.perf.averageFrameMs,0)/sample.frames.length,fps:sample.frames.reduce((n,f)=>n+f.perf.fps,0)/sample.frames.length,p95FrameMs:Math.max(...sample.frames.map(f=>f.perf.p95FrameMs))});

export function aggregateReports(reports){
 assert.equal(reports.length,2,'exactly two device reports are required');
 const inputSchema=reports[0]?.schema;
 assert.ok(['v596-paired-recovery-1','v596-paired-recovery-2'].includes(inputSchema),'unexpected input schema');
 const separated=inputSchema==='v596-paired-recovery-2';
 const seen=new Set(),samples=[],diagnostics=[],comparisons=[],devices=[];
 let baselineSha=null,candidateSha=null;
 for(const report of reports){
  assert.equal(report.schema,inputSchema,'input schemas differ');
  assert.equal(report.settings?.devices?.length,1,'each input must contain one complete device');
  const device=report.settings.devices[0].name;
  assert.ok(DEVICES.includes(device),'unknown device '+device);assert.ok(!seen.has(device),'duplicate device '+device);seen.add(device);
  assert.match(report.baselineSha,sha,'invalid baseline SHA');assert.match(report.candidateSha,sha,'invalid candidate SHA');
  baselineSha??=report.baselineSha;candidateSha??=report.candidateSha;
  assert.equal(report.baselineSha,baselineSha,'baseline SHA mismatch');assert.equal(report.candidateSha,candidateSha,'candidate SHA mismatch');
  assert.equal(report.candidateDirty,'','candidate has uncommitted modifications');assert.equal(report.baselineCheckoutVerified,true,'baseline checkout was not verified');
  assert.equal(report.physicalDevice,false,'these inputs must remain labelled as software-rendered evidence');
  assert.deepEqual(report.settings.views,FULL_VIEWS,'full seven named views are required in their fixed order');
  assert.equal(report.settings.tier,'LOW_MOBILE');assert.equal(report.settings.deviceScaleFactor,1);assert.equal(report.settings.reducedMotion,'reduce');
  assert.ok(report.settings.minimumSamples>=30);assert.equal(report.settings.snapshotCount,3);assert.equal(report.settings.drawCallTarget,45);
  if(separated){
   assert.equal(report.baselineSha,BASELINE_SHA,'new comparison must pin the published 9a baseline');
   assert.equal(report.settings.minimumSamples,60);assert.equal(report.settings.warmupSamples,30);
   assert.equal(report.settings.timingProfile,'0');assert.equal(report.settings.diagnosticProfile,'1');assert.equal(report.settings.independentContexts,true);
   assert.deepEqual(report.settings.sceneClock,SCENE_CLOCK_SETTINGS,'fixed scene stimulus is missing or differs');
   assert.deepEqual(report.settings.baseQuery,{perfOptimize:'1'});
   assert.match(report.settings.changeParameter,/^[A-Za-z][A-Za-z0-9]*$/);
   assert.ok(!['mode','perfOptimize','perfProfile'].includes(report.settings.changeParameter));
   assert.equal(report.settings.changeParameter,reports[0].settings.changeParameter,'candidate change flag differs between devices');
   assert.deepEqual(report.geographyManifest,reports[0].geographyManifest,'device geography manifests differ');
   if(report.geographyManifest){
    const manifest=validateGeographyManifest(report.geographyManifest),proof=report.geographySourceVerification;
    assert.equal(proof?.verified,true,'original source file hashes were not verified');
    assert.equal(proof.path,manifest.source.path);assert.equal(proof.recordCount,249);
    assert.equal(proof.baseline,manifest.source.sha256);assert.equal(proof.candidate,manifest.source.sha256);
   }
  }
  const viewport=device==='desktop'?{width:1280,height:800}:{width:390,height:844};
  assert.deepEqual(report.settings.devices[0].viewport,viewport,'unexpected device viewport');
  assert.equal(report.settings.devices[0].mobile,device!=='desktop');
  assert.equal(report.complete,true,'incomplete input report');assert.deepEqual(report.failures,[],'input runner recorded failures');
  assert.equal(report.samples?.length,21,'each device requires 21 measured samples');
  assert.equal(report.comparisons?.length,14,'each device requires 14 paired comparisons');
  const bySample=new Map(),byPair=new Map();
  for(const s of report.samples){
   assert.equal(s.device,device);assert.deepEqual(s.viewport,viewport);assert.ok(VARIANTS.includes(s.variant));assert.ok(FULL_VIEWS.includes(s.view));
   const key=s.variant+'/'+s.view;assert.ok(!bySample.has(key),'duplicate sample '+device+'/'+key);bySample.set(key,s);
   assert.equal(s.sha,s.variant==='baseline'?baselineSha:candidateSha,'sample SHA mismatch');
   assert.equal(s.frames?.length,3,'three frame snapshots are required');
   if(separated){
    assert.equal(s.profileEnabled,false,'official timing contains profile instrumentation');
    assert.equal(s.warmupSamples,30,'unmeasured warm-up is missing');
    validateSceneClockFrames(s.frames);
    const url=new URL(s.url);assert.equal(url.searchParams.get('perfProfile'),'0');assert.equal(url.searchParams.get('perfOptimize'),'1');
    assert.equal(url.searchParams.get(report.settings.changeParameter),s.variant==='baseline'?null:s.variant==='control'?'0':'1');
    for(const key of GEOGRAPHY_KEYS)assert.ok(s.geography?.[key]!==null&&s.geography?.[key]!==undefined,'missing geography receipt '+key);
   }
   for(const frame of s.frames){
    const p=frame.perf;assert.ok(p&&p.samples>=(separated?60:30)&&p.tier==='LOW_MOBILE'&&p.manual,'unsettled or wrong quality sample');
    if(separated)assert.equal(frame.profile,null,'profile data appeared in a timing snapshot');
    for(const key of ['drawCalls','triangles','fps','averageFrameMs','p95FrameMs'])assert.ok(positive(p[key]),'invalid measured '+key);
    assert.ok(near(p.fps*p.averageFrameMs,1000),'inconsistent measured FPS');
   }
   samples.push({...s,screenshot:device+'/'+s.screenshot,dataFile:device+'/'+s.dataFile});
  }
  for(const view of FULL_VIEWS)for(const variant of VARIANTS)assert.ok(bySample.has(variant+'/'+view),'missing sample '+device+'/'+variant+'/'+view);
  const byDiagnostic=new Map();
  if(separated){
   assert.equal(report.diagnostics?.length,21,'each device requires 21 separate diagnostic samples');
   for(const diagnostic of report.diagnostics){
    assert.equal(diagnostic.device,device);assert.ok(VARIANTS.includes(diagnostic.variant));assert.ok(FULL_VIEWS.includes(diagnostic.view));
    const key=diagnostic.variant+'/'+diagnostic.view;assert.ok(!byDiagnostic.has(key),'duplicate diagnostic '+key);byDiagnostic.set(key,diagnostic);
    assert.equal(diagnostic.frames?.length,3,'three diagnostic snapshots are required');
    const url=new URL(diagnostic.url);assert.equal(url.searchParams.get('perfProfile'),'1');assert.equal(url.searchParams.get('perfOptimize'),'1');
    assert.equal(url.searchParams.get(report.settings.changeParameter),diagnostic.variant==='baseline'?null:diagnostic.variant==='control'?'0':'1');
    assertDiagnosticAlignment(bySample.get(key),diagnostic);
    diagnostics.push({...diagnostic,dataFile:device+'/'+diagnostic.dataFile});
   }
   for(const view of FULL_VIEWS)for(const variant of VARIANTS)assert.ok(byDiagnostic.has(variant+'/'+view),'missing separate diagnostic '+variant+'/'+view);
   const viewOrder=report.settings.viewOrder?.[device];
   assert.ok(Array.isArray(viewOrder)&&viewOrder.length===7&&viewOrder[0]==='default','invalid recorded view execution order');
   assert.deepEqual([...viewOrder].sort(),[...FULL_VIEWS].sort(),'recorded execution order omits a view');
   const expectedOrder=['unprofiled-timing','diagnostic'].flatMap(phase=>VARIANTS.flatMap(variant=>viewOrder.map(view=>({phase,device,variant,view}))));
   assert.deepEqual(report.settings.executionOrder,expectedOrder,'actual timing/diagnostic execution trace differs from declared order');
   for(const [phase,rows] of [['unprofiled-timing',report.samples],['diagnostic',report.diagnostics]])assert.deepEqual(rows.map(s=>({phase,device:s.device,variant:s.variant,view:s.view})),expectedOrder.filter(s=>s.phase===phase),'raw sample order differs from execution trace');
  }
  for(const c of report.comparisons){
   assert.equal(c.device,device);assert.ok(KINDS.includes(c.kind));assert.ok(FULL_VIEWS.includes(c.view));
   const key=c.kind+'/'+c.view;assert.ok(!byPair.has(key),'duplicate comparison '+device+'/'+key);byPair.set(key,c);
   assert.equal(c.referenceSha,c.kind==='new-vs-published'?baselineSha:candidateSha);assert.equal(c.candidateSha,candidateSha);
   const before=stats(bySample.get((c.kind==='new-vs-published'?'baseline':'control')+'/'+c.view)),after=stats(bySample.get('optimized/'+c.view));
   for(const key of Object.keys(before)){assert.ok(near(c.before[key],before[key]),'reported baseline statistics do not match samples');assert.ok(near(c.after[key],after[key]),'reported candidate statistics do not match samples');}
   assert.equal(c.noDrawCallRegression,after.drawCalls<=before.drawCalls,'incorrect draw-call regression flag');
   assert.equal(c.noRenderedTriangleRegression,after.triangles<=before.triangles,'incorrect triangle regression flag');
   if(separated){
    const referenceName=c.kind==='new-vs-published'?'baseline':'control';
    const reference=bySample.get(referenceName+'/'+c.view),optimized=bySample.get('optimized/'+c.view);
    assertSameScenePhase(reference,optimized);
    const referenceDiagnostic=byDiagnostic.get(referenceName+'/'+c.view),optimizedDiagnostic=byDiagnostic.get('optimized/'+c.view),controlDiagnostic=byDiagnostic.get('control/'+c.view);
    const geography=compareGeography(reference.geography,optimized.geography,{kind:c.kind,manifest:report.geographyManifest});
    assert.equal(c.geographyAccepted,geography.accepted);assert.equal(c.geographyUnchanged,geography.unchanged);assert.deepEqual(c.geographyEvidence,geography);
    const culling=validateInstanceCullPair(controlDiagnostic.cullingAudit,optimizedDiagnostic.cullingAudit);
    assert.deepEqual(c.cullingEvidence,culling,'culling evidence summary disagrees with full source/vertex audit');
    const passes=comparePassEvidence(referenceDiagnostic,optimizedDiagnostic);
    assert.deepEqual(c.passEvidence,passes,'main/shadow summary disagrees with actual diagnostic snapshots');
    const receipt=optimized.staticReceipt;
    const geometryPreserved=Boolean(receipt?.enabled&&receipt.inputTriangles>0&&receipt.inputTriangles===receipt.outputTriangles&&receipt.maxVertexError<=2e-6&&receipt.maxNormalError<=2e-6&&receipt.maxColorError<=2e-6&&culling.accepted);
    assert.equal(c.geometryPreserved,geometryPreserved,'source preservation flag disagrees with receipts');
    const comparable=reference.frames.every((f,i)=>{const n=optimized.frames[i];return f.focus===n.focus&&f.position===n.position&&f.perf.viewportDpr===n.perf.viewportDpr&&f.perf.tier===n.perf.tier;})&&JSON.stringify(reference.renderer)===JSON.stringify(optimized.renderer)&&reference.pixels.width===optimized.pixels.width&&reference.pixels.height===optimized.pixels.height;
    assert.equal(c.comparable,comparable,'timing comparability flag disagrees with raw snapshots');
    const clean=[reference,optimized,referenceDiagnostic,optimizedDiagnostic].every(s=>s.errors.length===0&&s.httpErrors.length===0);
    assert.equal(c.noRuntimeErrors,clean,'runtime error flag disagrees with raw evidence');
   }
   const averageFrameTimeRatio=after.averageFrameMs/before.averageFrameMs,p95FrameTimeRatio=after.p95FrameMs/before.p95FrameMs;
   comparisons.push({...c,averageFrameTimeRatio,p95FrameTimeRatio,timingRegressionFlags:{averageFrameTimeIncreased:averageFrameTimeRatio>1,p95FrameTimeIncreased:p95FrameTimeRatio>1},screenshots:{before:device+'/'+c.screenshots.before,after:device+'/'+c.screenshots.after}});
  }
  for(const view of FULL_VIEWS)for(const kind of KINDS)assert.ok(byPair.has(kind+'/'+view),'missing comparison '+device+'/'+kind+'/'+view);
  devices.push({device,inputStatus:report.status,browserVersion:report.browserVersion,executionOrder:separated?report.settings.executionOrder:null,baselineSha,candidateSha,sampleCount:report.samples.length,diagnosticSampleCount:separated?report.diagnostics.length:0,comparisonCount:report.comparisons.length,nonRegressionValidated:report.nonRegressionValidated,materialImprovement:report.materialImprovement,targetAccepted:report.targetAccepted});
 }
 assert.deepEqual([...seen].sort(),[...DEVICES].sort(),'both desktop and mobile-viewport are required');
 const controls=comparisons.filter(c=>c.kind==='optimization-on-vs-off');
 const nonRegressionValidated=reports.every(r=>r.nonRegressionValidated===true)&&(separated
  ?comparisons.every(c=>c.comparable&&c.geographyAccepted&&c.geometryPreserved&&c.noRuntimeErrors)&&controls.every(c=>c.geographyUnchanged&&c.noDrawCallRegression&&c.noRenderedTriangleRegression&&c.passEvidence.noCallIncrease&&c.passEvidence.noTriangleIncrease&&c.passEvidence.shadowUnchanged)
  :comparisons.every(c=>c.comparable&&c.geographyUnchanged&&c.geometryPreserved&&c.noRuntimeErrors&&c.noDrawCallRegression)&&controls.every(c=>c.noRenderedTriangleRegression));
 const materialImprovement=controls.some(c=>c.comparable&&c.geometryPreserved&&c.noRuntimeErrors&&(separated?c.passEvidence.noCallIncrease&&c.passEvidence.noTriangleIncrease&&c.passEvidence.measuredImprovement:c.after.drawCalls<c.before.drawCalls));
 const incrementalValidated=nonRegressionValidated&&materialImprovement;
 const targetAccepted=incrementalValidated&&comparisons.every(c=>c.targetAccepted&&c.after.drawCalls<=45);
 const timingSummary=DEVICES.flatMap(device=>KINDS.map(kind=>{
  const rows=comparisons.filter(c=>c.device===device&&c.kind===kind);
  return {device,kind,views:rows.length,averageFrameTimeRatioMedian:median(rows.map(c=>c.averageFrameTimeRatio)),p95FrameTimeRatioMedian:median(rows.map(c=>c.p95FrameTimeRatio)),averageFrameTimeIncreased:rows.filter(c=>c.timingRegressionFlags.averageFrameTimeIncreased).length,p95FrameTimeIncreased:rows.filter(c=>c.timingRegressionFlags.p95FrameTimeIncreased).length,bothIncreased:rows.filter(c=>c.timingRegressionFlags.averageFrameTimeIncreased&&c.timingRegressionFlags.p95FrameTimeIncreased).length};
 }));
 return {schema:separated?'v596-paired-recovery-aggregate-2':'v596-paired-recovery-aggregate-1',status:targetAccepted?'software-draw-budget-met':incrementalValidated?'incremental-validated-target-not-met':nonRegressionValidated&&!materialImprovement?'no-measurable-improvement':'not-accepted',complete:true,baselineSha,candidateSha,physicalDevice:false,sceneClock:separated?SCENE_CLOCK_SETTINGS:null,benchmarkStimulus:separated?'Fixed simulation time 0 with native RAF scheduling and unchanged performance.now/Date.now; static-scene rendering, not complete dynamic gameplay performance.':'Legacy uncontrolled animation phase',expectedSamples:42,expectedComparisons:28,sampleCount:samples.length,diagnosticSampleCount:diagnostics.length,comparisonCount:comparisons.length,devices,samples,diagnostics,comparisons,geographyManifest:separated?reports[0].geographyManifest:null,nonRegressionValidated,materialImprovement,incrementalValidated,targetAccepted,timingSummary,timingAcceptance:'requires-independent-review',validationScope:separated?'same-candidate source-preserving optimization non-regression; previous-version costs and manifested geography changes are reported separately':'legacy draw-call non-regression',baselineCostChanges:comparisons.filter(c=>c.kind==='new-vs-published').map(c=>({device:c.device,view:c.view,mainCallDelta:c.after.drawCalls-c.before.drawCalls,mainTriangleDelta:c.after.triangles-c.before.triangles,noDrawCallRegression:c.noDrawCallRegression,noRenderedTriangleRegression:c.noRenderedTriangleRegression,passEvidence:c.passEvidence??null,geographyManifestApplied:c.geographyEvidence?.manifestApplied??false})),counterDefinition:'Native counts describe the main pass. Separate main+other profile sums include shadow passes and must align with unprofiled native counts.',timingNote:separated?'Official timings use separate perfProfile=0 contexts, 30 unmeasured warm-up frames and fresh 60-frame windows at fixed animation phase 0. Native wall clocks and RAF scheduling are unchanged. Adjacent receipts overlap; GPU/CPU profile diagnostics are separate and are not production timing. Same-runner ratios above 1 report observed slower samples without claiming statistical significance or physical-device performance.':'Ratios compare variants on the same device runner only. Values above 1 flag an observed slower sample, not statistical significance. Draw-call validation alone does not establish overall speed or physical-device performance.',visualReview:'review both device screenshot sets before release'};
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [desktopFile,mobileFile,outputDir]=process.argv.slice(2);
 if(!desktopFile||!mobileFile||!outputDir){console.error('Usage: node scripts/aggregate-perf-recovery-v596.mjs <desktop/comparison.json> <mobile-viewport/comparison.json> <outputDir>');process.exitCode=1;}
 else{
  let result;
  try{result=aggregateReports([desktopFile,mobileFile].map(path=>JSON.parse(readFileSync(path,'utf8'))));}
  catch(error){result={schema:'v596-paired-recovery-aggregate-1',status:'not-accepted',complete:false,incrementalValidated:false,targetAccepted:false,failures:[String(error)]};}
  mkdirSync(outputDir,{recursive:true});writeFileSync(join(outputDir,'comparison.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({status:result.status,complete:result.complete,sampleCount:result.sampleCount,comparisonCount:result.comparisonCount,incrementalValidated:result.incrementalValidated,targetAccepted:result.targetAccepted,timingSummary:result.timingSummary,failures:result.failures}));
  // Keep the per-view regressions accessible even without unpacking the artifacts.
  if(result.complete){
   for(const {device,kind,view,before,after,averageFrameTimeRatio,p95FrameTimeRatio,timingRegressionFlags} of result.comparisons)
    console.log('view-evidence',JSON.stringify({device,kind,view,before,after,averageFrameTimeRatio,p95FrameTimeRatio,timingRegressionFlags}));
   for(const path of [desktopFile,mobileFile]){
    const {browserVersion,samples}=JSON.parse(readFileSync(path,'utf8'));
    const {renderer,viewport}=samples[0];
    console.log('device-evidence',JSON.stringify({browserVersion,renderer,viewport}));
   }
   const {samples,diagnostics,comparisons,geographyManifest,baselineCostChanges,...overview}=result;
   console.log('summary-evidence',JSON.stringify(overview));
  }
  if(!result.incrementalValidated||(process.env.PERF_REQUIRE_TARGET==='1'&&!result.targetAccepted))process.exitCode=1;
 }
}
