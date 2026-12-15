import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const SCENE_CLOCK_SETTINGS=Object.freeze({mode:'fixed-raf-simulation-timestamp',simulationTimestampMs:0,wallClock:'native-performance-now',scheduling:'native-requestAnimationFrame',scope:'static-scene-benchmark'});

// Serialized by Playwright as an init script, before either checkout loads.
// Only the timestamp delivered to animation callbacks changes. The browser's
// scheduler, cancellation, timers, Date and performance clocks stay untouched.
export function installFixedSceneClock(){
 const root=globalThis,mode='fixed-raf-simulation-timestamp',schema='v596-fixed-scene-clock-1';
 if(root.__countyBenchmarkSceneClock){
  if(root.__countyBenchmarkSceneClock.mode!==mode)throw Error('A different benchmark scene clock is already installed');
  return;
 }
 const nativeRequest=root.requestAnimationFrame,nativeCancel=root.cancelAnimationFrame;
 const performanceObject=root.performance,performanceNow=performanceObject.now,dateNow=Date.now;
 const timers=['setTimeout','clearTimeout','setInterval','clearInterval'].map(key=>[key,root[key]]);
 const performanceStartedMs=performanceNow.call(performanceObject);
 let callbacks=0,first=null,last=null,advances=0,regressions=0,min=null,max=null;
 function request(callback){
  if(typeof callback!=='function')return nativeRequest.call(root,callback);
  return nativeRequest.call(root,function(nativeTimestamp){
   if(first===null)first=nativeTimestamp;
   if(last!==null){if(nativeTimestamp>last)advances++;if(nativeTimestamp<last)regressions++;}
   last=nativeTimestamp;callbacks++;min=max=0;
   return callback.call(root,0);
  });
 }
 root.requestAnimationFrame=request;
 const snapshot=()=>({schema,mode,simulationTimestampMs:0,callbackSimulationMinMs:min,callbackSimulationMaxMs:max,callbacks,
  nativeRafFirstTimestampMs:first,nativeRafLastTimestampMs:last,nativeRafAdvanceCount:advances,nativeRafTimestampRegressions:regressions,
  performanceStartedMs,performanceNowMs:performanceNow.call(performanceObject),dateNowMs:dateNow.call(Date),
  requestAnimationFrameShimInstalled:root.requestAnimationFrame===request,performanceNowUnmodified:root.performance===performanceObject&&performanceObject.now===performanceNow,
  dateNowUnmodified:Date.now===dateNow,cancelAnimationFrameUnmodified:root.cancelAnimationFrame===nativeCancel,timersUnmodified:timers.every(([key,value])=>root[key]===value)});
 Object.defineProperty(root,'__countyBenchmarkSceneClock',{configurable:true,value:Object.freeze({schema,mode,snapshot})});
}

const digest=value=>createHash('sha256').update(value).digest('hex');
export function trainPhaseReceipt({station,next,railTrainContact}){
 for(const [key,value] of Object.entries({station,next}))assert.ok(value==null||typeof value==='string','invalid train phase '+key);
 assert.equal(typeof railTrainContact,'string','missing actual train contact receipt');
 assert.ok(railTrainContact.length>0);
 assert.ok(JSON.parse(railTrainContact)?.cars>0,'empty train source/contact receipt');
 return {station:station??null,next:next??null,railTrainContact,railTrainContactSha256:digest(railTrainContact)};
}

export function validateSceneClockFrames(frames){
 assert.ok(Array.isArray(frames)&&frames.length===3,'scene clock needs three real snapshots');
 let previous=null,phase=null;
 for(const frame of frames){
  const clock=frame.sceneClock;
  assert.equal(clock?.schema,'v596-fixed-scene-clock-1','missing fixed simulation phase evidence');
  assert.equal(clock.mode,SCENE_CLOCK_SETTINGS.mode);
  for(const key of ['simulationTimestampMs','callbackSimulationMinMs','callbackSimulationMaxMs','nativeRafTimestampRegressions'])assert.equal(clock[key],0,'simulation phase or native RAF ordering changed');
  for(const key of ['requestAnimationFrameShimInstalled','performanceNowUnmodified','dateNowUnmodified','cancelAnimationFrameUnmodified','timersUnmodified'])assert.equal(clock[key],true,'benchmark changed a real clock/scheduler: '+key);
  for(const key of ['nativeRafFirstTimestampMs','nativeRafLastTimestampMs','performanceStartedMs','performanceNowMs','dateNowMs'])assert.ok(Number.isFinite(clock[key])&&clock[key]>=0,'invalid actual clock sample: '+key);
  assert.ok(Number.isInteger(clock.callbacks)&&clock.callbacks>1);
  assert.ok(Number.isInteger(clock.nativeRafAdvanceCount)&&clock.nativeRafAdvanceCount>0);
  assert.ok(clock.nativeRafLastTimestampMs>clock.nativeRafFirstTimestampMs,'native RAF clock did not advance');
  assert.ok(clock.performanceNowMs>clock.performanceStartedMs,'real performance clock did not advance');
  assert.ok(clock.performanceNowMs>=clock.nativeRafLastTimestampMs,'native RAF timestamp is ahead of the real performance clock');
  if(previous){
   for(const key of ['nativeRafFirstTimestampMs','performanceStartedMs'])assert.equal(clock[key],previous[key],'context clock origin changed');
   for(const key of ['callbacks','nativeRafLastTimestampMs','nativeRafAdvanceCount','performanceNowMs'])assert.ok(clock[key]>previous[key],'real scheduling/measurement did not advance between snapshots: '+key);
  }
  const train=trainPhaseReceipt(frame.trainPhase??{});
  assert.deepEqual(frame.trainPhase,train,'train phase hash does not match its original receipt');
  if(phase)assert.deepEqual(train,phase,'train moved between static-scene snapshots');else phase=train;
  previous=clock;
 }
 return phase;
}

export function assertSameScenePhase(reference,candidate){
 assert.deepEqual(validateSceneClockFrames(candidate.frames),validateSceneClockFrames(reference.frames),'comparison train/animation phases differ');
}
