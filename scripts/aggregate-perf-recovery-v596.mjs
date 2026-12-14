// Aggregate independent desktop/mobile runners without comparing FPS across VMs.
// Timing flags report observed changes; they never convert a draw-call gain into
// a general speed claim, or introduce an arbitrary timing acceptance threshold.
import {stationDelta} from './pt-station-geography-v596.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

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
 const seen=new Set(),samples=[],comparisons=[],devices=[];
 let baselineSha=null,candidateSha=null;
 for(const report of reports){
  assert.equal(report.schema,'v596-paired-recovery-1','unexpected input schema');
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
   for(const frame of s.frames){
    const p=frame.perf;assert.ok(p&&p.samples>=30&&p.tier==='LOW_MOBILE'&&p.manual,'unsettled or wrong quality sample');
    for(const key of ['drawCalls','triangles','fps','averageFrameMs','p95FrameMs'])assert.ok(positive(p[key]),'invalid measured '+key);
    assert.ok(near(p.fps*p.averageFrameMs,1000),'inconsistent measured FPS');
   }
   samples.push({...s,screenshot:device+'/'+s.screenshot,dataFile:device+'/'+s.dataFile});
  }
  for(const view of FULL_VIEWS)for(const variant of VARIANTS)assert.ok(bySample.has(variant+'/'+view),'missing sample '+device+'/'+variant+'/'+view);
  for(const c of report.comparisons){
   assert.equal(c.device,device);assert.ok(KINDS.includes(c.kind));assert.ok(FULL_VIEWS.includes(c.view));
   const key=c.kind+'/'+c.view;assert.ok(!byPair.has(key),'duplicate comparison '+device+'/'+key);byPair.set(key,c);
   assert.equal(c.referenceSha,c.kind==='new-vs-published'?baselineSha:candidateSha);assert.equal(c.candidateSha,candidateSha);
   const before=stats(bySample.get((c.kind==='new-vs-published'?'baseline':'control')+'/'+c.view)),after=stats(bySample.get('optimized/'+c.view));
   for(const key of Object.keys(before)){assert.ok(near(c.before[key],before[key]),'reported baseline statistics do not match samples');assert.ok(near(c.after[key],after[key]),'reported candidate statistics do not match samples');}
   assert.equal(c.noDrawCallRegression,after.drawCalls<=before.drawCalls,'incorrect draw-call regression flag');
   assert.equal(c.noRenderedTriangleRegression,after.triangles<=before.triangles,'incorrect triangle regression flag');
   const averageFrameTimeRatio=after.averageFrameMs/before.averageFrameMs,p95FrameTimeRatio=after.p95FrameMs/before.p95FrameMs;
   const reference=bySample.get((c.kind==='new-vs-published'?'baseline':'control')+'/'+c.view),optimized=bySample.get('optimized/'+c.view);
   const verifiedStationDelta=stationDelta(reference,optimized);
   assert.equal(c.verifiedStationDelta??false,verifiedStationDelta,'unverified station change');
   if(reference.geography||optimized.geography)assert.equal(c.geographyUnchanged,JSON.stringify(reference.geography)===JSON.stringify(optimized.geography));
   comparisons.push({...c,verifiedStationDelta,averageFrameTimeRatio,p95FrameTimeRatio,timingRegressionFlags:{averageFrameTimeIncreased:averageFrameTimeRatio>1,p95FrameTimeIncreased:p95FrameTimeRatio>1},screenshots:{before:device+'/'+c.screenshots.before,after:device+'/'+c.screenshots.after}});
  }
  for(const view of FULL_VIEWS)for(const kind of KINDS)assert.ok(byPair.has(kind+'/'+view),'missing comparison '+device+'/'+kind+'/'+view);
  devices.push({device,inputStatus:report.status,browserVersion:report.browserVersion,baselineSha,candidateSha,sampleCount:report.samples.length,comparisonCount:report.comparisons.length,nonRegressionValidated:report.nonRegressionValidated,materialImprovement:report.materialImprovement,targetAccepted:report.targetAccepted});
 }
 assert.deepEqual([...seen].sort(),[...DEVICES].sort(),'both desktop and mobile-viewport are required');
 const controls=comparisons.filter(c=>c.kind==='optimization-on-vs-off');
 const nonRegressionValidated=reports.every(r=>r.nonRegressionValidated===true)&&comparisons.every(c=>c.comparable&&(c.geographyUnchanged||c.verifiedStationDelta)&&c.geometryPreserved&&c.noRuntimeErrors&&c.noDrawCallRegression)&&controls.every(c=>c.noRenderedTriangleRegression);
 const materialImprovement=controls.some(c=>c.comparable&&c.geometryPreserved&&c.noRuntimeErrors&&c.after.drawCalls<c.before.drawCalls);
 const incrementalValidated=nonRegressionValidated&&materialImprovement;
 const targetAccepted=incrementalValidated&&comparisons.every(c=>c.targetAccepted&&c.after.drawCalls<=45);
 const timingSummary=DEVICES.flatMap(device=>KINDS.map(kind=>{
  const rows=comparisons.filter(c=>c.device===device&&c.kind===kind);
  return {device,kind,views:rows.length,averageFrameTimeRatioMedian:median(rows.map(c=>c.averageFrameTimeRatio)),p95FrameTimeRatioMedian:median(rows.map(c=>c.p95FrameTimeRatio)),averageFrameTimeIncreased:rows.filter(c=>c.timingRegressionFlags.averageFrameTimeIncreased).length,p95FrameTimeIncreased:rows.filter(c=>c.timingRegressionFlags.p95FrameTimeIncreased).length,bothIncreased:rows.filter(c=>c.timingRegressionFlags.averageFrameTimeIncreased&&c.timingRegressionFlags.p95FrameTimeIncreased).length};
 }));
 return {schema:'v596-paired-recovery-aggregate-1',status:targetAccepted?'software-draw-budget-met':incrementalValidated?'incremental-validated-target-not-met':nonRegressionValidated&&!materialImprovement?'no-measurable-improvement':'not-accepted',complete:true,baselineSha,candidateSha,physicalDevice:false,expectedSamples:42,expectedComparisons:28,sampleCount:samples.length,comparisonCount:comparisons.length,devices,samples,comparisons,nonRegressionValidated,materialImprovement,incrementalValidated,targetAccepted,timingSummary,timingAcceptance:'requires-independent-review',timingNote:'Ratios compare variants on the same device runner only. Values above 1 flag an observed slower sample, not statistical significance. Draw-call validation alone does not establish overall speed or physical-device performance.',visualReview:'review both device screenshot sets before release'};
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
  if(!result.incrementalValidated||(process.env.PERF_REQUIRE_TARGET==='1'&&!result.targetAccepted))process.exitCode=1;
 }
}
