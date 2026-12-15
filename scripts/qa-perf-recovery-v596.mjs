// Unprofiled timing and profiled diagnostics run in different browser contexts.
// Baseline is the published 9a64af3 renderer with existing batching enabled.
// The configurable candidate change is isolated by its own 0/1 query parameter.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,renameSync,existsSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {BASELINE_SHA,GEOGRAPHY_KEYS,validateGeographyManifest,verifyGeographySources,compareGeography} from './perf-geography-v596.mjs';
import {assertDiagnosticAlignment,comparePassEvidence,validateInstanceCullPair} from './perf-culling-v596.mjs';
import {captureRenderCost} from './qa-render-cost-v596.mjs';
import {SCENE_CLOCK_SETTINGS,installFixedSceneClock,trainPhaseReceipt,validateSceneClockFrames,assertSameScenePhase} from './qa-simulation-clock-v596.mjs';

const require=createRequire(import.meta.url),{chromium}=require('playwright');
const output=resolve(process.env.PERF_OUTPUT||'perf-recovery-output');
mkdirSync(join(output,'screens'),{recursive:true});
const allViews=[['default',null],['county-overview','overview'],['pingtung-station','pingtung-rail-view'],['donggang-estuary','donggang-estuary-view'],['dapeng-lagoon','dapeng-lagoon-view'],['fangliao-station','fangliao-station-view'],['south-rail','south-corridor-view']];
const names=(process.env.PERF_VIEWS||allViews.map(v=>v[0]).join(',')).split(',').filter(Boolean);
assert.ok(names.length>0&&new Set(names).size===names.length,'no views or duplicate view');
const views=names.map(name=>{const view=allViews.find(v=>v[0]===name);assert.ok(view,'unknown view '+name);return view;});
const allDevices=[{name:'desktop',viewport:{width:1280,height:800},mobile:false},{name:'mobile-viewport',viewport:{width:390,height:844},mobile:true}];
const selectedDevice=process.env.PERF_DEVICE||'both';
assert.ok(['both',...allDevices.map(d=>d.name)].includes(selectedDevice),'PERF_DEVICE must be both, desktop or mobile-viewport');
const devices=selectedDevice==='both'?allDevices:allDevices.filter(d=>d.name===selectedDevice);
const changeParameter=process.env.PERF_CHANGE_PARAM||'perfInstanceCull';
assert.match(changeParameter,/^[A-Za-z][A-Za-z0-9]*$/);
assert.ok(!['mode','perfOptimize','perfProfile'].includes(changeParameter),'the new optimization needs its own query parameter');
const warmupSamples=30,minimumSamples=60,snapshotCount=3,target=45,tier='LOW_MOBILE';
const baselineSha=process.env.BASELINE_SHA||BASELINE_SHA;
assert.equal(baselineSha,BASELINE_SHA,'this recovery comparison must pin the published 9a baseline');
const repositoryHead=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const candidateSha=process.env.CANDIDATE_SHA||process.env.GITHUB_SHA||repositoryHead;
assert.equal(candidateSha,repositoryHead,'candidate environment SHA does not match checked-out code');
const candidateDirty=execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim();
const baselineRoot=process.env.BASELINE_ROOT?resolve(process.env.BASELINE_ROOT):null;
if(baselineRoot){
 assert.ok(existsSync(baselineRoot),'baseline checkout is missing');
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:baselineRoot,encoding:'utf8'}).trim(),baselineSha,'baseline checkout SHA mismatch');
 assert.equal(execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:baselineRoot,encoding:'utf8'}).trim(),'','baseline has uncommitted changes');
}
const geographyManifest=process.env.PERF_GEOGRAPHY_MANIFEST?validateGeographyManifest(JSON.parse(readFileSync(process.env.PERF_GEOGRAPHY_MANIFEST,'utf8'))):null;
const geographySourceVerification=geographyManifest?verifyGeographySources(geographyManifest,{baselineRoot,candidateRoot:process.cwd()}):null;
const variants=[
 {name:'baseline',url:process.env.BASELINE_URL||'http://127.0.0.1:8766/',sha:baselineSha,change:null},
 {name:'control',url:process.env.CANDIDATE_URL||'http://127.0.0.1:8765/',sha:candidateSha,change:'0'},
 {name:'optimized',url:process.env.CANDIDATE_URL||'http://127.0.0.1:8765/',sha:candidateSha,change:'1'}
];
const result={schema:'v596-paired-recovery-2',status:'incomplete',startedAt:new Date().toISOString(),baselineSha,baselineCheckoutVerified:Boolean(baselineRoot),candidateSha,candidateDirty,physicalDevice:false,renderer:'headless Chromium with requested ANGLE SwiftShader; actual identity recorded per context',settings:{devices,views:views.map(v=>v[0]),tier,deviceScaleFactor:1,reducedMotion:'reduce',warmupSamples,minimumSamples,snapshotCount,drawCallTarget:target,changeParameter,baseQuery:{perfOptimize:'1'},timingProfile:'0',diagnosticProfile:'1',independentContexts:true},geographyManifest,geographySourceVerification,samples:[],diagnostics:[],comparisons:[],failures:[],targetAccepted:false,nonRegressionValidated:false,materialImprovement:false,incrementalValidated:false,timingAcceptance:'requires-independent-review',timingNote:'All official timing samples use perfProfile=0 after 30 unmeasured frames and a fresh 60-frame window. Three adjacent receipts overlap one window; they are not independent trials. Separate profiled diagnostic CPU/GPU spans never substitute for these wall-clock timings.',validationScope:'same-candidate optimization non-regression; previous-version totals are separately reported including authorized geography changes',visualReview:'review both device screenshot sets before release'};
const checkpoint=()=>{const tmp=join(output,'comparison.json.tmp');writeFileSync(tmp,JSON.stringify(result,null,2));renameSync(tmp,join(output,'comparison.json'));};
const filename=(...parts)=>parts.join('-').replace(/[^a-z0-9_-]/gi,'_');
const orderedViews=device=>{
 const priority=device.name==='desktop'?['default','donggang-estuary']:['default','fangliao-station','south-rail'];
 return [...views].sort((a,b)=>{const rank=x=>priority.includes(x)?priority.indexOf(x):priority.length+names.indexOf(x);return rank(a[0])-rank(b[0]);});
};
result.settings.viewOrder=Object.fromEntries(devices.map(device=>[device.name,orderedViews(device).map(view=>view[0])]));
result.settings.executionOrder=[];
result.settings.sceneClock=SCENE_CLOCK_SETTINGS;
result.benchmarkStimulus='Fixed animation phase at simulation time 0; native RAF scheduling and performance.now/Date.now remain unchanged. Static-scene render comparison, not complete dynamic gameplay performance.';
const phaseUrl=(variant,profile)=>{const url=new URL(variant.url);url.searchParams.set('mode','qa');url.searchParams.set('perfOptimize','1');url.searchParams.set('perfProfile',profile?'1':'0');if(variant.change!==null)url.searchParams.set(changeParameter,variant.change);else url.searchParams.delete(changeParameter);return url;};
const readFrame=async world=>{
 const frame=await world.evaluate(e=>({perf:JSON.parse(e.dataset.renderPerformance),focus:e.dataset.cameraFocus,position:e.dataset.cameraPosition,profile:JSON.parse(e.dataset.renderLayerProfile||'null'),sceneClock:globalThis.__countyBenchmarkSceneClock?.snapshot()??null,trainPhase:{station:e.dataset.v541TrainStation??null,next:e.dataset.v541TrainNext??null,railTrainContact:e.dataset.railTrainContact??null}}));
 frame.trainPhase=trainPhaseReceipt(frame.trainPhase);return frame;
};
async function resetAndWait(page,minimum){
 await page.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(button=>{button.click();delete document.querySelector('#world').dataset.renderPerformance;});
 await page.waitForFunction(min=>{const p=JSON.parse(document.querySelector('#world')?.dataset.renderPerformance||'null');return p?.samples>=min&&p.manual&&p.reason==='qa-manual'&&p.tier==='LOW_MOBILE'&&p.scene==='county'&&p.context==='active';},minimum,{timeout:360000});
}
async function collectFrames(page,world,minimum,{profile}){
 const frames=[];
 for(let i=0;i<snapshotCount;i++){
  if(i){const previous=JSON.stringify(frames.at(-1).perf);await page.waitForFunction(previous=>document.querySelector('#world')?.dataset.renderPerformance!==previous,previous,{timeout:60000});}
  const frame=await readFrame(world);
  assert.ok(frame.perf.samples>=minimum&&frame.perf.manual&&frame.perf.tier===tier,'unsettled quality window');
  assert.ok(frame.perf.drawCalls>0&&frame.perf.triangles>0&&frame.perf.averageFrameMs>0&&frame.perf.fps>0);
  assert.ok(Math.abs(frame.perf.fps*frame.perf.averageFrameMs-1000)<1e-6,'invalid wall-clock FPS');
  if(profile)assert.ok(frame.profile?.main&&frame.profile?.other,'missing separate diagnostic profile');
  else assert.equal(frame.profile,null,'layer profiling contaminated an official timing context');
  frames.push(frame);
 }
 validateSceneClockFrames(frames);return frames;
}
async function focus(page,world,id){
 if(!id)return;
 const before=Number(await world.getAttribute('data-camera-request'));
 await page.locator('#'+id).evaluate(button=>button.click());
 await page.waitForFunction(before=>{const d=document.querySelector('#world')?.dataset;return d&&Number(d.cameraRequest)>before&&d.cameraRendered===d.cameraRequest&&Number(d.cameraSettleError)<=.02;},before,{timeout:90000});
}
async function screenshot(page,path){
 const bytes=await page.locator('#world > canvas').screenshot({path:join(output,path),timeout:60000});
 const pixels=await page.evaluate(async base64=>{
  const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,96,96);
  const data=ctx.getImageData(0,0,96,96).data,colors=new Set();for(let i=0;i<data.length;i+=4)colors.add(((data[i]>>3)<<10)+((data[i+1]>>3)<<5)+(data[i+2]>>3));
  return {width:img.width,height:img.height,colors:colors.size};
 },bytes.toString('base64'));
 assert.ok(pixels.width>=64&&pixels.height>=64&&pixels.colors>8,'blank or missing rendered map');return pixels;
}
let browser;
async function runContext(device,variant,{diagnostic}){
 const context=await browser.newContext({viewport:device.viewport,hasTouch:device.mobile,isMobile:device.mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.addInitScript(installFixedSceneClock);
 const page=await context.newPage(),errors=[],httpErrors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400&&!/favicon\.ico(?:\?|$)/.test(r.url()))httpErrors.push({url:r.url(),status:r.status()});});
 try{
  const url=phaseUrl(variant,diagnostic);await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>['ready','unavailable'].includes(document.querySelector('#world')?.dataset.previewStatus),null,{timeout:180000});
  const world=page.locator('#world');
  assert.equal(await world.getAttribute('data-preview-status'),'ready');assert.equal(await world.getAttribute('data-session-mode'),'qa');assert.equal(await world.getAttribute('data-session-storage-mode'),'memory-only-qa');
  const renderer=await page.locator('#world > canvas').evaluate(canvas=>{
   const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');if(!gl)return null;
   const debug=gl.getExtension('WEBGL_debug_renderer_info');
   return {version:gl.getParameter(gl.VERSION),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),vendor:debug?gl.getParameter(debug.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR),multiDraw:Boolean(gl.getExtension('WEBGL_multi_draw'))};
  });assert.ok(renderer,'missing actual renderer identity');
  for(const [view,id] of orderedViews(device)){
   result.settings.executionOrder.push({phase:diagnostic?'diagnostic':'unprofiled-timing',device:device.name,variant:variant.name,view});
   await focus(page,world,id);
   if(!diagnostic)await resetAndWait(page,warmupSamples);
   await resetAndWait(page,diagnostic?10:minimumSamples);
   const frames=await collectFrames(page,world,diagnostic?10:minimumSamples,{profile:diagnostic});
   const dataset=await world.evaluate(e=>({...e.dataset}));
   const dataFile=filename(diagnostic?'diagnostic':'timing',variant.name,device.name,view)+'.json';
   const base={variant:variant.name,device:device.name,viewport:device.viewport,view,sha:variant.sha,url:url.href,renderer,profileEnabled:diagnostic,frames,dataFile,errors:[...errors],httpErrors:[...httpErrors]};
   if(diagnostic){
    let cullingAudit=null;
    if(variant.name!=='baseline')cullingAudit=await page.evaluate(async()=>{if(typeof window.__countyInstanceCullAudit!=='function')throw Error('missing QA-only instance culling audit entry point');return await window.__countyInstanceCullAudit({vertices:true});});
    const riskView=device.name==='desktop'?['default','donggang-estuary'].includes(view):['fangliao-station','south-rail'].includes(view);
    const renderCost=riskView?await captureRenderCost(page,{frames:5}):null;
    const entry={...base,cullingAudit,renderCost};
    writeFileSync(join(output,dataFile),JSON.stringify({...entry,worldDataset:dataset},null,2));
    result.diagnostics.push(entry);
    assertDiagnosticAlignment(result.samples.find(s=>s.variant===variant.name&&s.device===device.name&&s.view===view),entry);
    console.log(JSON.stringify({phase:'diagnostic',variant:variant.name,device:device.name,view,sourceAudit:Boolean(cullingAudit),renderCostAvailable:renderCost?.available??null}));
   }else{
    const screen=join('screens',filename(variant.name,device.name,view)+'.png'),pixels=await screenshot(page,screen);
    const geography=Object.fromEntries(GEOGRAPHY_KEYS.map(key=>[key,dataset[key]??null]));
    const entry={...base,warmupSamples,geography,staticReceipt:JSON.parse(dataset.staticRenderReceipt||'null'),pixels,screenshot:screen};
    writeFileSync(join(output,dataFile),JSON.stringify({...entry,worldDataset:dataset},null,2));result.samples.push(entry);
    console.log(JSON.stringify({phase:'unprofiled-timing',variant:variant.name,device:device.name,view,drawCalls:frames.at(-1).perf.drawCalls,triangles:frames.at(-1).perf.triangles,fps:frames.at(-1).perf.fps,p95FrameMs:frames.at(-1).perf.p95FrameMs,minimumSamples}));
   }
   checkpoint();
  }
  assert.equal(errors.length,0,errors.join('\n'));assert.equal(httpErrors.length,0,JSON.stringify(httpErrors));
 }catch(error){result.failures.push({phase:diagnostic?'diagnostic':'timing',variant:variant.name,device:device.name,error:String(error),errors,httpErrors});await page.screenshot({path:join(output,'screens',filename(diagnostic?'diagnostic':'timing',variant.name,device.name,'failure')+'.png'),timeout:10000}).catch(()=>{});checkpoint();}
 finally{await context.close();}
}
const statistics=sample=>Object.fromEntries(['drawCalls','triangles','averageFrameMs','fps','p95FrameMs'].map(key=>[key,['drawCalls','triangles','p95FrameMs'].includes(key)?Math.max(...sample.frames.map(f=>f.perf[key])):sample.frames.reduce((n,f)=>n+f.perf[key],0)/sample.frames.length]));
checkpoint();
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 result.browserVersion=browser.version();checkpoint();
 // Finish every official timing context before installing any diagnostic hook.
 for(const device of devices)for(const variant of variants)await runContext(device,variant,{diagnostic:false});
 for(const device of devices)for(const variant of variants)await runContext(device,variant,{diagnostic:true});
 for(const device of devices)for(const [view] of views){
  const find=(list,variant)=>list.find(s=>s.variant===variant&&s.device===device.name&&s.view===view);
  const optimized=find(result.samples,'optimized'),control=find(result.samples,'control'),optimizedDiagnostic=find(result.diagnostics,'optimized'),controlDiagnostic=find(result.diagnostics,'control');
  let cullingEvidence=null;
  try{cullingEvidence=validateInstanceCullPair(controlDiagnostic?.cullingAudit,optimizedDiagnostic?.cullingAudit);}
  catch(error){result.failures.push({device:device.name,view,stage:'culling-evidence',error:String(error)});}
  for(const referenceName of ['baseline','control']){
   const reference=find(result.samples,referenceName),referenceDiagnostic=find(result.diagnostics,referenceName),kind=referenceName==='control'?'optimization-on-vs-off':'new-vs-published';
   if(!reference||!optimized||!referenceDiagnostic||!optimizedDiagnostic){result.failures.push({device:device.name,view,comparison:referenceName,error:'missing timing/diagnostic pair'});continue;}
   let scenePhaseComparable=true;
   try{assertSameScenePhase(reference,optimized);}catch(error){scenePhaseComparable=false;result.failures.push({device:device.name,view,kind,stage:'simulation-phase',error:String(error)});}
   const comparable=scenePhaseComparable&&reference.frames.every((f,i)=>{const c=optimized.frames[i];return f.focus===c.focus&&f.position===c.position&&f.perf.viewportDpr===c.perf.viewportDpr&&f.perf.tier===c.perf.tier;})&&JSON.stringify(reference.renderer)===JSON.stringify(optimized.renderer)&&reference.pixels.width===optimized.pixels.width&&reference.pixels.height===optimized.pixels.height;
   let geography={accepted:false,unchanged:false},passEvidence=null;
   try{geography=compareGeography(reference.geography,optimized.geography,{kind,manifest:geographyManifest});}
   catch(error){result.failures.push({device:device.name,view,kind,stage:'geography',error:String(error)});}
   try{passEvidence=comparePassEvidence(referenceDiagnostic,optimizedDiagnostic);}
   catch(error){result.failures.push({device:device.name,view,kind,stage:'pass-alignment',error:String(error)});}
   const receipt=optimized.staticReceipt,staticGeometryPreserved=Boolean(receipt?.enabled&&receipt.inputTriangles>0&&receipt.inputTriangles===receipt.outputTriangles&&receipt.maxVertexError<=2e-6&&receipt.maxNormalError<=2e-6&&receipt.maxColorError<=2e-6);
   const geometryPreserved=Boolean(staticGeometryPreserved&&cullingEvidence?.accepted);
   const before=statistics(reference),after=statistics(optimized);
   const noRuntimeErrors=[reference,optimized,referenceDiagnostic,optimizedDiagnostic].every(s=>s.errors.length===0&&s.httpErrors.length===0);
   result.comparisons.push({kind,device:device.name,view,referenceSha:reference.sha,candidateSha:optimized.sha,before,after,drawCallReduction:1-after.drawCalls/before.drawCalls,triangleReduction:1-after.triangles/before.triangles,averageFrameTimeRatio:after.averageFrameMs/before.averageFrameMs,p95FrameTimeRatio:after.p95FrameMs/before.p95FrameMs,comparable,geographyUnchanged:geography.unchanged,geographyAccepted:geography.accepted,geographyEvidence:geography,geometryPreserved,geometryPreservationScope:'same-candidate original geometry/matrix/color buffers; only audited off-frustum instances may be omitted from main submission',cullingEvidence,noRuntimeErrors,noDrawCallRegression:after.drawCalls<=before.drawCalls,noRenderedTriangleRegression:after.triangles<=before.triangles,passEvidence,drawCallTarget:target,targetAccepted:comparable&&geometryPreserved&&noRuntimeErrors&&after.drawCalls<=target,screenshots:{before:reference.screenshot,after:optimized.screenshot}});
  }
 }
 const expected=devices.length*views.length;
 result.complete=result.samples.length===expected*3&&result.diagnostics.length===expected*3&&result.comparisons.length===expected*2&&result.failures.length===0;
 const controls=result.comparisons.filter(c=>c.kind==='optimization-on-vs-off'),baseline=result.comparisons.filter(c=>c.kind==='new-vs-published');
 result.baselineCostChanges=baseline.map(c=>({device:c.device,view:c.view,mainCallDelta:c.after.drawCalls-c.before.drawCalls,mainTriangleDelta:c.after.triangles-c.before.triangles,noDrawCallRegression:c.noDrawCallRegression,noRenderedTriangleRegression:c.noRenderedTriangleRegression,passEvidence:c.passEvidence,geographyManifestApplied:c.geographyEvidence.manifestApplied}));
 result.nonRegressionValidated=result.complete&&candidateDirty===''&&result.comparisons.every(c=>c.comparable&&c.geographyAccepted&&c.geometryPreserved&&c.noRuntimeErrors)&&controls.every(c=>c.geographyUnchanged&&c.noDrawCallRegression&&c.noRenderedTriangleRegression&&c.passEvidence?.noCallIncrease&&c.passEvidence.noTriangleIncrease&&c.passEvidence.shadowUnchanged);
 result.materialImprovement=controls.some(c=>c.comparable&&c.geometryPreserved&&c.noRuntimeErrors&&c.passEvidence?.noCallIncrease&&c.passEvidence.noTriangleIncrease&&c.passEvidence.measuredImprovement);
 result.incrementalValidated=result.nonRegressionValidated&&result.materialImprovement;
 result.targetAccepted=result.incrementalValidated&&result.comparisons.every(c=>c.targetAccepted);
 result.status=result.targetAccepted?'software-draw-budget-met':result.incrementalValidated?'incremental-validated-target-not-met':result.nonRegressionValidated&&!result.materialImprovement?'no-measurable-improvement':'not-accepted';
}catch(error){result.failures.push({stage:'runner',error:String(error)});result.status='not-accepted';}
finally{
 await browser?.close();result.completedAt=new Date().toISOString();checkpoint();
 console.log(JSON.stringify({status:result.status,complete:result.complete,sampleCount:result.samples.length,diagnosticSampleCount:result.diagnostics.length,nonRegressionValidated:result.nonRegressionValidated,materialImprovement:result.materialImprovement,incrementalValidated:result.incrementalValidated,targetAccepted:result.targetAccepted,validationScope:result.validationScope,comparisons:result.comparisons,failures:result.failures}));
}
if(!result.incrementalValidated||(process.env.PERF_REQUIRE_TARGET==='1'&&!result.targetAccepted))process.exitCode=1;
