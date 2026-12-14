// Same renderer, viewport, DPR, quality tier and named cameras for every variant.
// Exit 0 means comparable measurements, no draw-call/runtime regression and
// a measured draw-call reduction in at least one same-candidate control pair.
// The separate targetAccepted field must be true before claiming the 45-call goal.
// BASELINE_URL defaults to :8766 (pinned a1b2b44); CANDIDATE_URL to :8765.
// Run with Playwright 1.56.1 in CI. The renderer is software, never phone FPS.
import {stationDelta} from './pt-station-geography-v596.mjs';
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,renameSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const output=resolve(process.env.PERF_OUTPUT||'perf-recovery-output');
mkdirSync(join(output,'screens'),{recursive:true});
const allViews=[['default',null],['county-overview','overview'],['pingtung-station','pingtung-rail-view'],['donggang-estuary','donggang-estuary-view'],['dapeng-lagoon','dapeng-lagoon-view'],['fangliao-station','fangliao-station-view'],['south-rail','south-corridor-view'],['fangshan-first','fangshan-first-view'],['fangshan-second','fangshan-rail-view']];
const requestedViews=(process.env.PERF_VIEWS||allViews.slice(0,7).map(v=>v[0]).join(',')).split(',').filter(Boolean);
assert.equal(new Set(requestedViews).size,requestedViews.length,'duplicate requested view');
const views=requestedViews.map(name=>{const v=allViews.find(v=>v[0]===name);assert.ok(v,'unknown view '+name);return v;});
assert.ok(views.length>0,'no views requested');
const allDevices=[{name:'desktop',viewport:{width:1280,height:800},mobile:false},{name:'mobile-viewport',viewport:{width:390,height:844},mobile:true}];
const selectedDevice=process.env.PERF_DEVICE||'both';
assert.ok(['both',...allDevices.map(d=>d.name)].includes(selectedDevice),'PERF_DEVICE must be both, desktop or mobile-viewport');
const devices=selectedDevice==='both'?allDevices:allDevices.filter(d=>d.name===selectedDevice);
const minimumSamples=30,snapshotCount=3,target=45,tier='LOW_MOBILE';
const baselineSha=process.env.BASELINE_SHA||'a1b2b44158c069fff97374758eafb2b92dc7757b';
const repositoryHead=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const candidateSha=process.env.CANDIDATE_SHA||process.env.GITHUB_SHA||repositoryHead;
assert.equal(candidateSha,repositoryHead,'candidate environment SHA does not match checked-out code');
const candidateDirty=execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim();
const baselineRoot=process.env.BASELINE_ROOT?resolve(process.env.BASELINE_ROOT):null;
if(baselineRoot){
 assert.ok(existsSync(baselineRoot),'baseline checkout is missing');
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:baselineRoot,encoding:'utf8'}).trim(),baselineSha,'baseline checkout SHA does not match pinned baseline');
 assert.equal(execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:baselineRoot,encoding:'utf8'}).trim(),'','baseline has uncommitted changes');
}
const variants=[
 {name:'baseline',url:process.env.BASELINE_URL||'http://127.0.0.1:8766/',sha:baselineSha,optimize:false},
 {name:'control',url:process.env.CANDIDATE_URL||'http://127.0.0.1:8765/',sha:candidateSha,optimize:false},
 {name:'optimized',url:process.env.CANDIDATE_URL||'http://127.0.0.1:8765/',sha:candidateSha,optimize:true}
];
const geographyKeys=['stationGroundAudit','sourceRoadGapLedger','venueLayouts','harborSourceBuildings','mappedPonds','lighthousePlacement','national3Ground'];
const result={schema:'v596-paired-recovery-1',status:'incomplete',startedAt:new Date().toISOString(),baselineSha,baselineCheckoutVerified:Boolean(baselineRoot),candidateSha,candidateDirty,physicalDevice:false,renderer:'headless Chromium with requested ANGLE SwiftShader; actual identity recorded per context',settings:{devices,views:views.map(v=>v[0]),tier,deviceScaleFactor:1,reducedMotion:'reduce',minimumSamples,snapshotCount,drawCallTarget:target},samples:[],comparisons:[],failures:[],targetAccepted:false,nonRegressionValidated:false,materialImprovement:false,incrementalValidated:false,visualReview:'screenshots and pixel metrics are evidence; independent aesthetic/geographical review still required'};
const checkpoint=()=>{const tmp=join(output,'comparison.json.tmp');writeFileSync(tmp,JSON.stringify(result,null,2));renameSync(tmp,join(output,'comparison.json'));};
const filename=(...parts)=>parts.join('-').replace(/[^a-z0-9_-]/gi,'_');
let browser;
checkpoint();
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 result.browserVersion=browser.version();
 checkpoint();
 for(const device of devices)for(const variant of variants){
  const context=await browser.newContext({viewport:device.viewport,hasTouch:device.mobile,isMobile:device.mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],httpErrors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400&&!/favicon\.ico(?:\?|$)/.test(r.url()))httpErrors.push({url:r.url(),status:r.status()});});
  try{
   const url=new URL(variant.url);url.searchParams.set('mode','qa');url.searchParams.set('perfProfile','1');url.searchParams.set('perfOptimize',variant.optimize?'1':'0');
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>['ready','unavailable'].includes(document.querySelector('#world')?.dataset.previewStatus),null,{timeout:180000});
   const world=page.locator('#world');
   assert.equal(await world.getAttribute('data-preview-status'),'ready');
   assert.equal(await world.getAttribute('data-session-mode'),'qa');
   assert.equal(await world.getAttribute('data-session-storage-mode'),'memory-only-qa');
   const renderer=await page.locator('#world > canvas').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');if(!gl)return null;
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    return {version:gl.getParameter(gl.VERSION),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),vendor:debug?gl.getParameter(debug.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR),multiDraw:Boolean(gl.getExtension('WEBGL_multi_draw'))};
   });
   assert.ok(renderer,'missing actual renderer identity');
   for(const [view,id] of views){
    if(id){
     const before=Number(await world.getAttribute('data-camera-request'));
     await page.locator('#'+id).evaluate(e=>e.click());
     await page.waitForFunction(before=>{const d=document.querySelector('#world')?.dataset;return d&&Number(d.cameraRequest)>before&&d.cameraRendered===d.cameraRequest&&Number(d.cameraSettleError)<=.02;},before,{timeout:90000});
    }
    // Clicking this real QA control resets FrameGovernor, including if already LOW.
    // Clearing the DOM receipt alone would leave old camera samples in the window.
    // Both operations must be in one browser task. A rendered frame between
    // separate evaluations can restore an old >=30-sample receipt immediately
    // before force() resets the governor, letting the wait accept stale data.
    await page.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(e=>{e.click();delete document.querySelector('#world').dataset.renderPerformance;});
    await page.waitForFunction(min=>{const d=document.querySelector('#world')?.dataset,p=JSON.parse(d?.renderPerformance||'null');return p?.samples>=min&&p.manual&&p.reason==='qa-manual'&&p.tier==='LOW_MOBILE'&&p.scene==='county'&&p.context==='active';},minimumSamples,{timeout:180000});
    const frames=[];
    for(let i=0;i<snapshotCount;i++){
     if(i){const previous=JSON.stringify(frames.at(-1).perf);await page.waitForFunction(previous=>document.querySelector('#world')?.dataset.renderPerformance!==previous,previous,{timeout:30000});}
     const frame=await world.evaluate(e=>({perf:JSON.parse(e.dataset.renderPerformance),focus:e.dataset.cameraFocus,position:e.dataset.cameraPosition,profile:JSON.parse(e.dataset.renderLayerProfile||'null')}));
     assert.ok(frame.perf.samples>=minimumSamples&&frame.perf.manual&&frame.perf.tier===tier);
     assert.ok(frame.perf.drawCalls>0&&frame.perf.triangles>0&&frame.perf.averageFrameMs>0&&frame.perf.fps>0);
     assert.ok(Math.abs(frame.perf.fps*frame.perf.averageFrameMs-1000)<1e-6,'invalid wall-clock FPS');
     frames.push(frame);
    }
    const dataset=await world.evaluate(e=>({...e.dataset}));
    const dataFile=filename(variant.name,device.name,view)+'.json';
    writeFileSync(join(output,dataFile),JSON.stringify({variant:variant.name,device,view,sha:variant.sha,renderer,frames,worldDataset:dataset},null,2));
    const screenshot=join('screens',filename(variant.name,device.name,view)+'.png');
    const screenshotBytes=await page.locator('#world > canvas').screenshot({path:join(output,screenshot),timeout:60000});
    const pixels=await page.evaluate(async base64=>{
     const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;const ctx=canvas.getContext('2d');
     ctx.drawImage(img,0,0,96,96);const data=ctx.getImageData(0,0,96,96).data,colors=new Set();
     for(let i=0;i<data.length;i+=4)colors.add(((data[i]>>3)<<10)+((data[i+1]>>3)<<5)+(data[i+2]>>3));
     return {width:img.width,height:img.height,colors:colors.size};
    },screenshotBytes.toString('base64'));
    assert.ok(pixels.width>=64&&pixels.height>=64&&pixels.colors>8,'blank or missing rendered map');
    const geography=Object.fromEntries(geographyKeys.map(k=>[k,dataset[k]??null]));
    result.samples.push({variant:variant.name,device:device.name,viewport:device.viewport,view,sha:variant.sha,renderer,frames,geography,staticReceipt:JSON.parse(dataset.staticRenderReceipt||'null'),pixels,screenshot,dataFile,errors:[...errors],httpErrors:[...httpErrors]});
    checkpoint();console.log(JSON.stringify({variant:variant.name,device:device.name,view,drawCalls:frames.at(-1).perf.drawCalls,triangles:frames.at(-1).perf.triangles,fps:frames.at(-1).perf.fps}));
   }
   assert.equal(errors.length,0,errors.join('\n'));assert.equal(httpErrors.length,0,JSON.stringify(httpErrors));
  }catch(e){result.failures.push({variant:variant.name,device:device.name,error:String(e),errors,httpErrors});await page.screenshot({path:join(output,'screens',filename(variant.name,device.name,'failure')+'.png'),timeout:10000}).catch(()=>{});checkpoint();}
  finally{await context.close();}
 }
 const max=(sample,key)=>Math.max(...sample.frames.map(f=>f.perf[key]));
 const mean=(sample,key)=>sample.frames.reduce((sum,f)=>sum+f.perf[key],0)/sample.frames.length;
 for(const device of devices)for(const [view] of views){
  const find=name=>result.samples.find(s=>s.variant===name&&s.device===device.name&&s.view===view);
  const optimized=find('optimized');
  for(const referenceName of ['baseline','control']){
   const reference=find(referenceName);
   if(!reference||!optimized){result.failures.push({device:device.name,view,comparison:referenceName,error:'missing paired sample'});continue;}
   const comparable=reference.frames.every((f,i)=>{const c=optimized.frames[i];return f.focus===c.focus&&f.position===c.position&&f.perf.viewportDpr===c.perf.viewportDpr&&f.perf.tier===c.perf.tier;})&&JSON.stringify(reference.renderer)===JSON.stringify(optimized.renderer)&&reference.pixels.width===optimized.pixels.width&&reference.pixels.height===optimized.pixels.height;
   const geographyUnchanged=geographyKeys.every(k=>reference.geography[k]===optimized.geography[k]);
   const receipt=optimized.staticReceipt;
   const geometryPreserved=Boolean(receipt?.enabled&&receipt.unchangedTriangles&&Number.isFinite(receipt.inputTriangles)&&receipt.inputTriangles>0&&receipt.inputTriangles===receipt.outputTriangles&&receipt.maxVertexError<=2e-6&&receipt.maxNormalError<=2e-6&&receipt.maxColorError<=2e-6);
   const before={drawCalls:max(reference,'drawCalls'),triangles:max(reference,'triangles'),averageFrameMs:mean(reference,'averageFrameMs'),fps:mean(reference,'fps'),p95FrameMs:max(reference,'p95FrameMs')};
   const after={drawCalls:max(optimized,'drawCalls'),triangles:max(optimized,'triangles'),averageFrameMs:mean(optimized,'averageFrameMs'),fps:mean(optimized,'fps'),p95FrameMs:max(optimized,'p95FrameMs')};
   const noRuntimeErrors=reference.errors.length===0&&optimized.errors.length===0&&reference.httpErrors.length===0&&optimized.httpErrors.length===0;
   const noDrawCallRegression=after.drawCalls<=before.drawCalls;
   const noRenderedTriangleRegression=after.triangles<=before.triangles;
   result.comparisons.push({kind:referenceName==='control'?'optimization-on-vs-off':'new-vs-published',device:device.name,view,referenceSha:reference.sha,candidateSha:optimized.sha,before,after,drawCallReduction:1-after.drawCalls/before.drawCalls,averageFrameTimeRatio:after.averageFrameMs/before.averageFrameMs,p95FrameTimeRatio:after.p95FrameMs/before.p95FrameMs,comparable,geographyUnchanged,verifiedStationDelta:stationDelta(reference,optimized),geometryPreserved,noRuntimeErrors,noDrawCallRegression,noRenderedTriangleRegression,drawCallTarget:target,targetAccepted:comparable&&geometryPreserved&&noRuntimeErrors&&after.drawCalls<=target,screenshots:{before:reference.screenshot,after:optimized.screenshot}});
  }
 }
 const expectedSamples=devices.length*views.length*variants.length,expectedPairs=devices.length*views.length*2;
 result.complete=result.samples.length===expectedSamples&&result.comparisons.length===expectedPairs&&result.failures.length===0;
 const controls=result.comparisons.filter(c=>c.kind==='optimization-on-vs-off');
 result.nonRegressionValidated=result.complete&&candidateDirty===''&&result.comparisons.every(c=>c.comparable&&(c.geographyUnchanged||c.verifiedStationDelta)&&c.geometryPreserved&&c.noRuntimeErrors&&c.noDrawCallRegression)&&controls.every(c=>c.noRenderedTriangleRegression);
 // A receipt describes intended batching, not a rendering gain. Devices without
 // WEBGL_multi_draw may retain the same draw count; that is not an improvement.
 result.materialImprovement=controls.some(c=>c.comparable&&c.geometryPreserved&&c.noRuntimeErrors&&c.after.drawCalls<c.before.drawCalls);
 result.incrementalValidated=result.nonRegressionValidated&&result.materialImprovement;
 result.targetAccepted=result.incrementalValidated&&result.comparisons.every(c=>c.targetAccepted);
 result.status=result.targetAccepted?'software-draw-budget-met':result.incrementalValidated?'incremental-validated-target-not-met':result.nonRegressionValidated&&!result.materialImprovement?'no-measurable-improvement':'not-accepted';
}catch(e){result.failures.push({stage:'runner',error:String(e)});result.status='not-accepted';}
finally{
 await browser?.close();result.completedAt=new Date().toISOString();checkpoint();
 console.log(JSON.stringify({status:result.status,nonRegressionValidated:result.nonRegressionValidated,materialImprovement:result.materialImprovement,incrementalValidated:result.incrementalValidated,targetAccepted:result.targetAccepted,comparisons:result.comparisons,failures:result.failures}));
}
if(!result.incrementalValidated||(process.env.PERF_REQUIRE_TARGET==='1'&&!result.targetAccepted))process.exitCode=1;
