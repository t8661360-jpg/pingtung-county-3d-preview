import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {FrameGovernor} from '../scenic-v30/webgl-perf-v569.js';
import {makeCountyShuttle} from '../scenic-v30/v541-train-motion.js';
import {installFixedSceneClock,trainPhaseReceipt,validateSceneClockFrames,assertSameScenePhase} from '../scripts/qa-simulation-clock-v596.mjs';

// A deterministic native-scheduler stand-in tests animation semantics without
// pretending to measure a browser or a GPU. The production governor and shuttle
// still consume their respective wall clock and simulation clock inputs.
function scheduler({fixed=true,start=100}={}){
 let now=start,nextId=1;
 const pending=new Map(),performance={now:()=>now},Date={now:()=>1700000000000+now};
 const requestAnimationFrame=callback=>{
  if(typeof callback!=='function')throw new TypeError('callback must be a function');
  const id=nextId++;pending.set(id,callback);return id;
 };
 const cancelAnimationFrame=id=>pending.delete(id);
 const original={performance,Date,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout,setInterval,clearInterval};
 const context=vm.createContext({...original}),root=vm.runInContext('globalThis',context);
 const install=()=>vm.runInContext('('+installFixedSceneClock.toString()+')()',context);
 if(fixed)install();
 return {root,original,install,now:()=>now,pending,
  flush(delta=20){now+=delta;for(const [id,callback] of [...pending])if(pending.delete(id))callback.call(root,now);},
  snapshot:()=>JSON.parse(JSON.stringify(root.__countyBenchmarkSceneClock.snapshot()))};
}
const nativeInfo={render:{calls:113,triangles:574699},memory:{textures:3,geometries:5}};
const shuttle=()=>makeCountyShuttle({points:[[0,0],[100,0]],prefix:[0,100]},[{name:'中站',point:[50,0]}],{start:5,end:95,speed:2.65,dwell:2.1});
const phase=pose=>trainPhaseReceipt({station:pose.station,next:pose.next,railTrainContact:JSON.stringify({cars:5,wheels:20,at:pose.at,direction:pose.direction})});

function scene({fixed=true,interval=20}={}){
 const native=scheduler({fixed}),train=shuttle(),governor=new FrameGovernor();governor.force('LOW_MOBILE');
 const state={last:0,clock:0,camera:0,target:100,cameraDeadline:native.now()+550,cameraAcknowledged:false,poses:[],stats:null};
 function tick(ms){
  const dt=Math.max(0,Math.min(.065,(ms-state.last)/1000));state.last=ms;state.clock+=dt;
  state.poses.push(train.pose(state.clock));
  state.camera+=(state.target-state.camera)*.25;
  state.cameraAcknowledged=native.now()>=state.cameraDeadline&&Math.abs(state.target-state.camera)<.02;
  state.stats=governor.observe(native.root.performance.now(),nativeInfo);
  native.root.requestAnimationFrame(tick);
 }
 native.root.requestAnimationFrame(tick);
 return {native,state,governor,step:()=>native.flush(interval),frame:()=>({sceneClock:native.snapshot(),trainPhase:phase(state.poses.at(-1))})};
}

test('fixed simulation timestamps retain native request IDs, cancellation, receiver and real clock identities',()=>{
 const native=scheduler(),{root,original}=native;
 assert.notEqual(root.requestAnimationFrame,original.requestAnimationFrame);
 assert.equal(root.cancelAnimationFrame,original.cancelAnimationFrame);
 assert.equal(root.performance,original.performance);assert.equal(root.performance.now,original.performance.now);
 assert.equal(root.Date.now,original.Date.now);
 for(const key of ['setTimeout','clearTimeout','setInterval','clearInterval'])assert.equal(root[key],original[key]);
 assert.throws(()=>root.requestAnimationFrame(null),TypeError);
 let cancelled=false,called=0;
 const cancelledId=root.requestAnimationFrame(()=>{cancelled=true;});
 const activeId=root.requestAnimationFrame(function(timestamp){assert.equal(this,root);assert.equal(timestamp,0);called++;});
 assert.equal(cancelledId,1);assert.equal(activeId,2);
 root.cancelAnimationFrame(cancelledId);native.flush();
 assert.equal(cancelled,false);assert.equal(called,1);
 const api=root.__countyBenchmarkSceneClock,request=root.requestAnimationFrame;native.install();
 assert.equal(root.__countyBenchmarkSceneClock,api);assert.equal(root.requestAnimationFrame,request);
 root.requestAnimationFrame(()=>called++);root.requestAnimationFrame(()=>called++);native.flush();
 const receipt=native.snapshot();assert.equal(called,3);assert.equal(receipt.callbacks,3);
 assert.equal(receipt.nativeRafAdvanceCount,1);assert.equal(receipt.nativeRafTimestampRegressions,0);
 assert.equal(receipt.callbackSimulationMinMs,0);assert.equal(receipt.callbackSimulationMaxMs,0);
 assert.equal(receipt.nativeRafLastTimestampMs,140);assert.equal(receipt.performanceNowMs,140);
});

test('the actual shuttle stays at one phase while the actual FrameGovernor still distinguishes wall-clock frame costs',()=>{
 const quick=scene({interval:17}),slow=scene({interval:500}),uncontrolled=scene({fixed:false,interval:17});
 for(let i=0;i<95;i++){quick.step();slow.step();uncontrolled.step();}
 for(const s of [quick,slow]){
  assert.equal(s.state.clock,0);
  assert.ok(s.state.poses.every(p=>JSON.stringify(p)===JSON.stringify(s.state.poses[0])));
  assert.equal(s.state.stats.samples,60);assert.equal(s.state.stats.manual,true);
  assert.equal(s.state.stats.drawCalls,113);assert.equal(s.state.stats.triangles,574699);
  assert.equal(s.state.cameraAcknowledged,true);assert.ok(Math.abs(s.state.camera-100)<.02);
 }
 assert.deepEqual(quick.state.poses.at(-1),slow.state.poses.at(-1));
 assert.equal(quick.state.stats.averageFrameMs,17);assert.equal(slow.state.stats.averageFrameMs,500);
 assert.equal(quick.state.stats.fps,1000/17);assert.equal(slow.state.stats.fps,2);
 assert.ok(uncontrolled.state.clock>0);assert.notDeepEqual(uncontrolled.state.poses[0],uncontrolled.state.poses.at(-1));
});

test('visibility/context last-time resets, promise RAF polling and camera settlement still make progress',async()=>{
 const s=scene();
 for(let i=0;i<95;i++){
  // The county lifecycle may reset last to real performance.now on recovery.
  if(i===30||i===65)s.state.last=s.native.root.performance.now();
  s.step();assert.equal(s.state.clock,0);
 }
 const before=s.native.snapshot();
 for(let i=0;i<5;i++){
  const poll=new Promise(resolve=>s.native.root.requestAnimationFrame(resolve));s.step();assert.equal(await poll,0);
 }
 assert.equal(s.state.clock,0);assert.equal(s.state.cameraAcknowledged,true);
 const after=s.native.snapshot();assert.ok(after.callbacks>before.callbacks);
 assert.ok(after.nativeRafLastTimestampMs>before.nativeRafLastTimestampMs);assert.ok(after.performanceNowMs>before.performanceNowMs);
 assert.equal(after.nativeRafTimestampRegressions,0);
 assert.equal(s.state.stats.samples,60);assert.equal(s.state.stats.averageFrameMs,20);
});

test('a serialized init script leaves actual host performance.now and Date.now advancing',async()=>{
 let nextId=1,count=0,last=0,clock=0,stats=null;
 const pending=new Map(),governor=new FrameGovernor();governor.force('LOW_MOBILE');
 const originalNow=performance.now,originalDate=Date.now,started=performance.now();
 const context=vm.createContext({performance,Date,setTimeout,clearTimeout,setInterval,clearInterval,
  requestAnimationFrame(callback){
   if(typeof callback!=='function')throw new TypeError('callback must be a function');
   const id=nextId++,timer=setTimeout(()=>{pending.delete(id);callback(performance.now());},1);pending.set(id,timer);return id;
  },cancelAnimationFrame(id){const timer=pending.get(id);if(timer){clearTimeout(timer);pending.delete(id);}}
 });
 vm.runInContext('('+installFixedSceneClock.toString()+')()',context);
 const root=vm.runInContext('globalThis',context);
 await new Promise((resolve,reject)=>{
  function tick(ms){
   try{
    clock+=Math.max(0,Math.min(.065,(ms-last)/1000));last=ms;
    if(count===30||count===45)last=performance.now();
    stats=governor.observe(performance.now(),nativeInfo);
    if(++count===75)resolve();else root.requestAnimationFrame(tick);
   }catch(error){reject(error);}
  }
  root.requestAnimationFrame(tick);
 });
 assert.equal(clock,0);assert.equal(count,75);assert.equal(stats.samples,60);
 assert.ok(stats.averageFrameMs>0&&Number.isFinite(stats.fps));assert.ok(performance.now()>started);
 assert.equal(performance.now,originalNow);assert.equal(Date.now,originalDate);assert.equal(pending.size,0);
 const receipt=JSON.parse(JSON.stringify(root.__countyBenchmarkSceneClock.snapshot()));
 assert.ok(receipt.nativeRafLastTimestampMs>receipt.nativeRafFirstTimestampMs);
 assert.ok(receipt.performanceNowMs>receipt.performanceStartedMs);
 for(const key of ['performanceNowUnmodified','dateNowUnmodified','cancelAnimationFrameUnmodified','timersUnmodified'])assert.equal(receipt[key],true);
});

function snapshots(interval=20){
 const s=scene({interval});for(let i=0;i<5;i++)s.step();
 return Array.from({length:3},()=>{s.step();return s.frame();});
}

test('receipts require advancing native measurements but do not compare different contexts absolute clocks',()=>{
 const first=snapshots(20),second=snapshots(500);
 assert.deepEqual(validateSceneClockFrames(first),validateSceneClockFrames(second));
 assertSameScenePhase({frames:first},{frames:second});
 assert.notEqual(first[0].sceneClock.performanceNowMs,second[0].sceneClock.performanceNowMs);
 const stopped=structuredClone(first);stopped[1].sceneClock=structuredClone(stopped[0].sceneClock);
 assert.throws(()=>validateSceneClockFrames(stopped),/did not advance between snapshots/);
 const modified=structuredClone(first);modified[0].sceneClock.performanceNowUnmodified=false;
 assert.throws(()=>validateSceneClockFrames(modified),/changed a real clock/);
 const regressed=structuredClone(first);regressed[0].sceneClock.nativeRafTimestampRegressions=1;
 assert.throws(()=>validateSceneClockFrames(regressed),/native RAF ordering changed/);
});

test('train receipts prove actual raw phase identity, not merely a timestamp label',()=>{
 const frames=snapshots(),changed=structuredClone(frames);
 changed[1].trainPhase=trainPhaseReceipt({station:'中站',next:null,railTrainContact:JSON.stringify({cars:5,wheels:20,at:50,direction:1})});
 assert.throws(()=>validateSceneClockFrames(changed),/train moved/);
 const badHash=structuredClone(frames);badHash[0].trainPhase.railTrainContactSha256='0'.repeat(64);
 assert.throws(()=>validateSceneClockFrames(badHash),/hash does not match/);
 const empty=structuredClone(frames);empty[0].trainPhase.railTrainContact='{}';
 assert.throws(()=>validateSceneClockFrames(empty),/empty train source/);
 assert.throws(()=>trainPhaseReceipt({station:123,next:null,railTrainContact:'{"cars":5}'}),/invalid train phase station/);
 assert.equal(trainPhaseReceipt({railTrainContact:'{"cars":5}'}).station,null);
});
