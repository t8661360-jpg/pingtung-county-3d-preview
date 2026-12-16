import {resizeProbe} from './v596-resize-probe.mjs';
import {checkHighways} from './v596-highway-review.mjs';
import {checkBayScene} from './v596-bay-review.mjs';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync,renameSync,readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {candidateIdentity} from './candidate-identity.mjs';
import {selectedBrowserDevices} from './browser-evidence-v596.mjs';
import assert from 'node:assert/strict';
const candidate=candidateIdentity(readFileSync(new URL('../index.html',import.meta.url),'utf8'),readFileSync(new URL('../scenic-v30/county-entry.js',import.meta.url),'utf8'));
const devices=selectedBrowserDevices(process.env.BROWSER_DEVICE||'both');
const pondManifest=JSON.parse(readFileSync(new URL('../audit/v596-pond-road-geography-change.json',import.meta.url),'utf8'));
const combinedGeography=JSON.parse(readFileSync(new URL('../audit/v596-combined-geography-change.json',import.meta.url),'utf8'));
const headSha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const cleanCheckout=execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim()==='';
mkdirSync('audit-output/screens',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const results=[];
// Preserve completed device evidence if the runner is terminated during the next device.
// An incomplete file is not a release pass: the workflow and both device receipts are required.
const checkpoint=()=>{
 writeFileSync('audit-output/browser.json.tmp',JSON.stringify(results,null,2));renameSync('audit-output/browser.json.tmp','audit-output/browser.json');
 const complete=results.length===devices.length&&devices.every(([label])=>results.some(r=>r.label===label&&r.status==='passed'));
 const manifest={schema:'v596-browser-partition-1',headSha,cleanCheckout,candidate,devices:devices.map(d=>d[0]),complete,screens:readdirSync('audit-output/screens').filter(name=>name.endsWith('.png')).sort()};
 writeFileSync('audit-output/browser-manifest.json.tmp',JSON.stringify(manifest,null,2));renameSync('audit-output/browser-manifest.json.tmp','audit-output/browser-manifest.json');
};
try{
 for(const [label,viewport,touch] of devices){
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[],partialContact={label,candidate,headSha:process.env.GITHUB_SHA??null,status:'partial-not-release-evidence',stages:{}};
  const recordContact=(name,data)=>{partialContact.stages[name]=data;const path='audit-output/contact-'+label+'.json';writeFileSync(path+'.tmp',JSON.stringify(partialContact,null,2));renameSync(path+'.tmp',path);};
  const viewRevision=async()=>Number(await page.locator('#world').getAttribute('data-camera-request'));
  const waitView=async(before)=>page.waitForFunction(previous=>{const d=document.querySelector('#world')?.dataset;return d&&Number(d.cameraRequest)>previous&&d.cameraRendered===d.cameraRequest&&Number(d.cameraSettleError)<=.02;},before,{timeout:30000});
  const checkRenderedMap=async(shot,name)=>{
    // Check the rendered map area, excluding the surrounding controls and page text.
    const rendered=await page.evaluate(async data=>{
     const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;
     const ctx=canvas.getContext('2d');
     const r=document.querySelector('#world > canvas').getBoundingClientRect();
     const l=Math.max(0,r.left),t=Math.max(0,r.top);
     const w=Math.min(innerWidth,r.right)-l,h=Math.min(innerHeight,r.bottom)-t;
     if(w<64||h<64)return 0;
     const sx=img.width/innerWidth,sy=img.height/innerHeight;
     ctx.drawImage(img,(l+w*.1)*sx,(t+h*.1)*sy,w*.8*sx,h*.8*sy,0,0,96,96);
     const pixels=ctx.getImageData(0,0,96,96).data,colors=new Set();
     for(let i=0;i<pixels.length;i+=4)colors.add((pixels[i]>>3)*1024+(pixels[i+1]>>3)*32+(pixels[i+2]>>3));
     return colors.size;
    },shot.toString('base64'));
    assert.ok(rendered>8,name+' rendered map is blank or missing');
  };
  const clickGrouped=async id=>{const item=page.locator('#'+id);await item.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&p.id!=='play-tools')p.open=true;});await item.click();};
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
   await page.goto('http://127.0.0.1:8765/?v='+candidate.token+'&contactAudit=1',{waitUntil:'domcontentloaded',timeout:30000});
   await page.waitForFunction(()=>['ready','unavailable'].includes(document.querySelector('#world')?.dataset.previewStatus),null,{timeout:150000});
   const status=await page.locator('#world').evaluate(e=>({...e.dataset}));
   assert.equal(status.previewStatus,'ready');const wm=JSON.parse(status.waterRippleMaterial);assert.equal(wm.mode,'two-direction-visual-normal-v592');assert.ok(wm.compiledPrograms>=1&&Number.isFinite(wm.seconds));assert.equal(wm.maxSlope,.093);assert.deepEqual(wm.fadeFootprint,[.10,.48]);assert.equal(wm.maxRoughnessDelta,.055);assert.equal(wm.geometryChanged,false);assert.equal(wm.collisionChanged,false);assert.equal(wm.weatherObserved,false);recordContact('seaMaterial',wm);const fd=JSON.parse(status.forestDetailMaterial);assert.equal(fd.mode,'rotated-warped-class-gated-canopy-v596');assert.equal(fd.size,256);assert.equal(fd.cells,20);assert.equal(fd.period,8);assert.equal(fd.bytes,262144);assert.ok(fd.compiledPrograms>=1);assert.equal(fd.forestTextureLookups,1);assert.equal(fd.cropEdgeAntialias,true);assert.equal(fd.extraMeshes,0);assert.equal(fd.sourceClassificationChanged,false);assert.equal(fd.geometryChanged,false);assert.equal(fd.surveyedTrees,false);recordContact('forestDetailMaterial',fd);const cv=JSON.parse(status.coverTransition);assert.equal(cv.mode,'dry-cover-visual-transition-v590');assert.equal(cv.sourceCells,88000);assert.equal(cv.dryCells,47040);assert.equal(cv.protectedCells,40960);assert.equal(cv.blendedCells,8974);assert.equal(cv.mix,.36);assert.equal(cv.neighbourRadius,1);assert.equal(cv.sourceGridUnchanged,true);assert.equal(cv.waterAndNoDataTexelsUnchanged,true);assert.equal(cv.geographyChanged,false);assert.equal((await page.locator('#build-version').textContent()).trim(),candidate.hud);assert.equal(status.dsmQaState,undefined);assert.equal(await page.locator('#dsm-sample-focus').count(),0);const strata=JSON.parse(status.dioramaStrata);assert.equal(strata.meshes,Number(status.connectedLandmasses));assert.ok(strata.sideVertices>0);assert.equal(strata.extraMeshes,0);assert.equal(strata.physicalDatumChanged,false);assert.equal(status.sessionMode,'player');assert.equal(status.sessionStorageMode,'persistent-player');assert.equal(await page.locator('#county-qa-isolation').count(),0);
   const harborModels=JSON.parse(status.harborSourceBuildings);assert.equal(harborModels.length,21);assert.equal(new Set(harborModels.map(x=>x.id)).size,21);for(const x of harborModels){assert.ok(x.source&&x.sourceVertices>=4);assert.equal(x.geometry.mode,'exact-source-ring');assert.ok(Number.isFinite(x.geometry.marketDistance));if(x.placed){assert.equal(x.geometry.ok,true);assert.ok(x.geometry.marketDistance>.008);assert.equal(x.supportMode,'exact-ring-and-physical-dry-support');}if(x.placed){assert.equal(x.offset,0);assert.ok(x.foundationSamples>0&&x.cellSamples>0);}else assert.ok(x.reason);}const donggangDeck=JSON.parse(status.waterfrontGeometry).donggangBridgeFootprint;assert.equal(donggangDeck.id,'1080860702');assert.equal(donggangDeck.vertices,6);
   const lighthouse=JSON.parse(status.lighthousePlacement);assert.deepEqual(lighthouse.reference.at,[120.8526666667,21.90225]);assert.deepEqual(lighthouse.point,lighthouse.anchor);assert.equal(lighthouse.offset,0);assert.equal(lighthouse.modelGrounded,lighthouse.placed);if(lighthouse.placed){assert.ok(lighthouse.foundationSamples>0&&lighthouse.cellSamples>0&&lighthouse.maxGap<=.14);assert.equal(lighthouse.mode,'fixed-source-anchor');const w=lighthouse.worldReceipt;assert.equal(w.ok,true);assert.equal(w.mode,'actual-plinth-world-vertices');assert.equal(w.bottomCorners.length,4);assert.equal(w.topCorners.length,4);assert.ok(w.positionError<=2e-5&&w.cornerError<=2e-5&&w.verticalError<=2e-5);assert.ok(w.maxGap<=.14002&&w.maxIntrusion<=2e-5&&w.groundSamples>0);assert.equal(w.skirtTriangles,w.expectedSkirtTriangles);assert.equal(w.skirtVertices,w.expectedSkirtVertices);}else{assert.ok(lighthouse.reason);assert.ok(!lighthouse.worldReceipt?.ok);}const lighthouseEntry=JSON.parse(status.v541Places).find(e=>e.id==='eluanbi');assert.deepEqual(lighthouseEntry.point,lighthouse.anchor);assert.equal(lighthouseEntry.placed,lighthouse.placed);
   const gate=JSON.parse(status.donggangGatewayPlacement);assert.deepEqual(gate.point,gate.anchor);if(gate.placed){assert.equal(gate.offset,0);assert.ok(gate.foundationSamples>0);}else assert.ok(gate.reason);assert.equal(status.donggangGateway,String(gate.placed));
   const bayArt=JSON.parse(status.dapengBridgeArt);assert.equal(bayArt.mastFeet,2);assert.equal(bayArt.cables,9);assert.ok(bayArt.deckSideFaces>0);assert.equal(bayArt.engineeringSurvey,false);
   const ecology=JSON.parse(status.ecology);assert.equal(ecology.mode,'regional-education-not-observation');assert.equal(ecology.models.length,3);assert.ok(ecology.models.every(e=>e.source&&e.region&&(e.placed||e.reason)));assert.equal(await page.locator('#county-ecology-select').count(),1);
   const railPier=JSON.parse(status.railPierSupport);assert.equal(railPier.checked,railPier.entries.length);assert.equal(railPier.checked,railPier.installed+railPier.unresolved);assert.equal(railPier.installed,railPier.ground+railPier.waterline);assert.ok(railPier.checked>0);for(const p of railPier.entries){if(p.status==='unresolved')assert.ok(p.reason);else assert.ok(p.bottom<p.top&&p.samples>0);}
   const stationGround=JSON.parse(status.stationGroundAudit);
   assert.deepEqual(stationGround,combinedGeography.keys.stationGroundAudit.after,'complete station receipt differs from the reviewed combined candidate');
   const frontage=JSON.parse(status.fangliaoFoundationAudit);
   assert.equal(frontage.kind,'frontage-foundation');assert.equal(frontage.name,'枋寮');
   assert.equal(stationGround.entries.filter(e=>e.name==='枋寮'&&e.kind==='frontage-foundation').length,1);
   assert.ok(!stationGround.entries.some(e=>e.name==='枋寮'&&e.status==='existing-frontage'));
   assert.equal(status.fangliaoFrontage,'true');
   assert.equal(frontage.footprintMode,'actual-model-plaza-box-v578');
   assert.ok(frontage.modelOrigin.every(Number.isFinite)&&frontage.modelDimensions.every(v=>Number.isFinite(v)&&v>0));
   assert.ok(Number.isFinite(frontage.padBottom)&&Number.isFinite(frontage.padTop)&&frontage.padTop>frontage.padBottom);
   assert.ok(['contact-or-embedded','skirt-fitted'].includes(frontage.status),JSON.stringify(frontage));
   assert.ok(frontage.foundationSamples>0&&frontage.geometry?.ok);assert.equal(stationGround.mode,'existing-model-pads-natural-support');assert.equal(stationGround.method,'exact-footprint-transport-and-physical-land-v566');assert.equal(stationGround.checked,stationGround.entries.length);assert.ok(stationGround.checked>=17);assert.equal(stationGround.unresolved,stationGround.entries.filter(p=>p.status==='unresolved').length);for(const name of ['屏東','六塊厝','歸來','麟洛','西勢','竹田','潮州','林邊','枋寮','內獅'])assert.ok(stationGround.entries.some(p=>p.name===name),name);for(const e of stationGround.entries){if(e.status==='unresolved')assert.ok(e.reason);if(e.geometry){assert.ok(Array.isArray(e.geometry.conflicts));if(e.geometry.ok)assert.equal(e.geometry.conflicts.length,0);if(e.kind!=='ground-foyer')assert.equal(e.geometry.elevatedClear,0);}if(e.supportMode)assert.equal(e.supportMode,'exact-ring-and-physical-dry-support');if(e.installed){assert.equal(e.status,'skirt-fitted');assert.ok(e.foundationSamples>0&&e.maxGap<=.52&&e.point.every(Number.isFinite));}}
   const foundation=JSON.parse(status.groundFoundationAudit);assert.ok(foundation.original.checked>=12&&foundation.classified.checked>0&&foundation.roadTriangles>0);assert.equal(foundation.original.unresolved,0);assert.equal(foundation.classified.unresolved,0);assert.ok(foundation.treeRoots.checked>100);assert.equal(foundation.treeRoots.checked,foundation.treeRoots.adjusted+foundation.treeRoots.unresolved);assert.equal(foundation.treeRoots.mode,'analytic-dry-root-footprint-v574');assert.equal(foundation.treeRoots.visible,foundation.treeRoots.adjusted);assert.equal(foundation.treeRoots.skipped,foundation.treeRoots.unresolved);assert.equal(foundation.treeRoots.samples,foundation.treeRoots.visible*25);assert.ok(foundation.treeRoots.minRootBurial>=.007999);assert.ok(foundation.treeRoots.maxExtension<=.25+1e-9);assert.equal(foundation.treeRoots.visible,JSON.parse(status.coverScenery).trees);assert.equal(foundation.fixedLandmarks.length,4);for(const p of foundation.fixedLandmarks){if(p.placed){assert.deepEqual(p.point,p.anchor);assert.equal(p.offset,0);assert.ok(p.foundationSamples>0);}else assert.ok(p.reason);}const fixedEntries=JSON.parse(status.v541Places).filter(p=>['county-park','nmmba','south-gate','fuan'].includes(p.id));assert.equal(fixedEntries.length,4);for(const p of fixedEntries){assert.deepEqual(p.point,p.anchor);assert.ok(p.placed?p.offset===0&&p.placementMode==='fixed-source-anchor':p.placementMode==='source-reference-only');}
   const waitGround=async()=>{await page.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#world').dataset.groundContact??'{}');return a.status==='supported'&&a.samples>0&&Number.isFinite(a.minGap)&&Number.isFinite(a.maxGap)&&a.maxGap>=a.minGap&&Math.abs(a.minGap)<1e-6;},null,{timeout:30000});return JSON.parse(await page.locator('#world').getAttribute('data-ground-contact'));};
   const groundStart=await waitGround();assert.equal(groundStart.mode,'walk');recordContact('groundStart',groundStart);
   await page.screenshot({path:'audit-output/screens/'+label+'-ground-start.png',timeout:30000});
   assert.ok(['waiting','playing'].includes(status.ambientAudio),status.ambientAudio);
   // Native audio unlock and controls in the actual drawer; leave muted for the rest of smoke.
   const audioDrawer=page.locator('#play-tools');const wasOpen=await audioDrawer.evaluate(e=>e.open);
   if(!wasOpen)await audioDrawer.locator(':scope > summary').click();
   const audioToggle=page.locator('#chk-layer-ambient-audio');assert.ok(await audioToggle.isChecked());
   await audioToggle.uncheck();await page.waitForFunction(()=>document.querySelector('#world').dataset.ambientAudio==='muted');
   await audioToggle.check();await page.waitForFunction(()=>document.querySelector('#world').dataset.ambientAudio==='playing',null,{timeout:10000});
   await page.locator('#ambient-volume').focus();await page.locator('#ambient-volume').press('Home');
   assert.equal(await page.evaluate(()=>localStorage.getItem('pingtung_ambient_audio_volume_v1')),'0');
   await audioToggle.uncheck();assert.equal(await page.evaluate(()=>localStorage.getItem('pingtung_ambient_audio_enabled_v1')),'false');
   if(!wasOpen&&await audioDrawer.evaluate(e=>e.open))await audioDrawer.locator(':scope > summary').click();
   // Real wardrobe interaction: both rear tyres and both front casters,
   // then restore walking without changing the user's saved position.
   const openWardrobe=async()=>{if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();await clickGrouped('wardrobe');await page.locator('.happiness-wardrobe').waitFor({state:'visible'});};
   const setMobility=async(value)=>{await openWardrobe();await page.locator('.happiness-wardrobe label').filter({hasText:'行動方式'}).locator('select').selectOption(value);await page.locator('.happiness-wardrobe [data-save]').click();if(await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();await page.waitForFunction(mode=>{const x=JSON.parse(document.querySelector('#world').dataset.groundContact||'{}');return x.status==='supported'&&x.mode===mode&&x.samples>0&&Number.isFinite(x.minGap)&&Math.abs(x.minGap)<1e-6;},value==='輪椅'?'wheelchair':'walk',{timeout:30000});return JSON.parse(await page.locator('#world').getAttribute('data-ground-contact'));};
   const checkContact=a=>{assert.equal(a.contacts.length,a.contactMeshes);assert.equal(a.samples,a.contacts.reduce((n,c)=>n+c.samples,0));assert.ok(a.contacts.every(c=>Number.isFinite(c.minGap)&&Number.isFinite(c.maxGap)&&c.minGap>=-1e-8));assert.ok(Math.abs(a.worstContactGap-Math.max(...a.contacts.map(c=>c.minGap)))<1e-8);assert.ok(a.worstContactGap<=a.baseWorstContactGap+1e-8&&Math.abs(a.pitchRadians)<=.200001);assert.equal(a.supportModel,'analytic-terrain-and-road-triangles');};checkContact(groundStart);const wheelchairContact=await setMobility('輪椅');assert.equal(wheelchairContact.contactMeshes,4);checkContact(wheelchairContact);
    const chairFit=wheelchairContact.chairFit;assert.equal(chairFit.mode,'rigid-four-wheel-bounded-tilt-v584');assert.equal(chairFit.refinement,'bounded-sampled-search-v593');assert.equal(chairFit.budget,9);assert.ok(Number.isSafeInteger(chairFit.evaluated)&&chairFit.evaluated>=0&&chairFit.evaluated<=9&&chairFit.invalid>=0&&chairFit.invalid<=chairFit.evaluated);assert.equal(chairFit.baseGap,wheelchairContact.baseWorstContactGap);assert.equal(chairFit.residual,wheelchairContact.worstContactGap);assert.equal(chairFit.treadEnvelopeMaxGap,wheelchairContact.maxGap);assert.equal(chairFit.state,chairFit.residual<=.004?'sampled-treads-close':'residual-gap');assert.ok(Math.hypot(wheelchairContact.pitchRadians,wheelchairContact.rollRadians)<=.200001);assert.ok(chairFit.residual<=chairFit.baseGap+1e-8);
    if(chairFit.accepted){assert.ok(chairFit.attempted&&chairFit.candidateGap===chairFit.residual&&chairFit.residual+1e-5<chairFit.baseGap);}else{assert.equal(wheelchairContact.pitchRadians,0);assert.equal(wheelchairContact.rollRadians,0);}
    recordContact('wheelchairContact',wheelchairContact);
    await page.screenshot({path:'audit-output/screens/'+label+'-wheelchair-ground.png',timeout:30000});
   const restoredWalk=await setMobility('步行');assert.equal(restoredWalk.contactMeshes,2);checkContact(restoredWalk);recordContact('restoredWalk',restoredWalk);
   assert.equal(status.hillsideRail,'source-aligned');assert.equal(status.trainArt,'v549-modern-shuttle-5');const transport=JSON.parse(status.transportOverview);assert.equal(transport.mode,'overview-symbols-only');assert.ok(transport.roads.segments>0&&transport.rail.segments>0&&transport.reference.segments>0&&transport.reference.dashed);assert.ok(transport.reference.paths>=5,'all existing independent provincial references included');assert.equal(transport.national.paths,155);assert.ok(transport.national.segments>0&&transport.national.dashed);assert.equal(JSON.parse(status.national3Source).edges,155);const ng=JSON.parse(status.national3Ground);assert.equal(ng.sourceEdges,155);assert.equal(ng.surfaceCandidates,62);assert.equal(ng.unknown,93);assert.equal(ng.invalid,0);assert.ok(ng.shown>0&&ng.acceptedEdges>0,JSON.stringify(ng));assert.ok(ng.baseShown>0&&ng.basePending>=0);assert.ok(ng.recoveredLength>=0);assert.ok(Math.abs(ng.sourceLength-ng.shownLength-ng.pendingLength)<1e-6);assert.equal(status.transportOverviewVisible,'false');assert.ok(Number(status.viewportDpr)>0&&Number(status.viewportDpr)<=1.62);
   const setDev=async value=>{await page.waitForFunction(()=>!document.querySelector('#v547-qa-toggle').disabled,null,{timeout:30000});await page.locator('#v547-qa-toggle').evaluate((e,v)=>{if(e.checked!==v){e.checked=v;e.dispatchEvent(new Event('change',{bubbles:true}));}},value);};
   const cleanDeveloper=async()=>page.waitForFunction(()=>{const d=JSON.parse(document.querySelector('#world').dataset.developerLayers||'{}');return d.enabled===false&&Object.keys(d).length===9&&Object.values(d).every(v=>v===false);},null,{timeout:10000});
   await cleanDeveloper();assert.equal(await page.locator('#town optgroup').count(),5);
   await page.locator('#overview').evaluate(e=>e.click());await cleanDeveloper();
   await setDev(true);await page.locator('#v548-transport-toggle').evaluate(e=>e.click());await page.waitForFunction(()=>document.querySelector('#world').dataset.transportOverviewVisible==='true');
   await page.locator('#v547-corridor-toggle').evaluate(e=>e.click());await page.waitForFunction(()=>document.querySelector('#world').dataset.countyCorridorsVisible==='true');
   await setDev(false);await cleanDeveloper();await page.locator('#overview').evaluate(e=>e.click());await cleanDeveloper();
   assert.equal(status.transportWidthRevision,'v537-fixed-cross-sections');
   assert.equal(status.reliefSeamRevision,'v536-retained-coarse-edge-hengchun');const hs=JSON.parse(status.hengchunDsm);assert.equal(hs.cells,3000);assert.ok(hs.faces>0,JSON.stringify(hs));assert.equal(hs.sha256,'c6e957617efc58468a924156684114c836320b0e0d6f40356ec56f36a79d745b');
   assert.equal(status.roadVisualScale,'0.15');const style=JSON.parse(status.transportScale);assert.equal(style.railScale,.10);
   await page.waitForFunction(()=>{const r=JSON.parse(document.querySelector('#world').dataset.railTrainContact||'{}');return r.cars>0&&r.wheels===r.matched+r.unmatched&&r.supportedCars+r.unresolvedCars===r.cars;},null,{timeout:30000});const railContact=JSON.parse(await page.locator('#world').getAttribute('data-rail-train-contact'));assert.equal(railContact.wheels,railContact.cars*4);const trainBatch=JSON.parse(await page.locator('#world').getAttribute('data-train-body-batching'));assert.equal(trainBatch.mode,'per-car-exact-material-local-boxes');assert.equal(trainBatch.carriages,5);assert.equal(trainBatch.wheelMeshes,20);assert.equal(trainBatch.positionsUnchanged,true);assert.ok(trainBatch.removedBoxMeshes>0);assert.equal(trainBatch.boxes-trainBatch.batches,trainBatch.removedBoxMeshes);assert.equal(trainBatch.triangles,trainBatch.boxes*12);assert.equal(trainBatch.boxes,trainBatch.entries.reduce((n,s)=>n+s.boxes,0));assert.equal(railContact.mode,'rendered-railhead-faceted-tread-v576');for(const c of railContact.entries){assert.equal(c.wheels.length,4);assert.equal(c.matched,c.wheels.filter(w=>w.hits>0).length);assert.ok(c.wheels.every(w=>w.probes>0&&w.probes<=24&&w.hits<=w.probes));assert.ok(Math.abs(c.yawCorrection)<=.200001);if(c.status==='supported'){assert.equal(c.matched,4);assert.ok(Math.abs(c.shift)<=.018001&&c.maxGap<=.012001);assert.ok(c.wheels.every(w=>w.gapAfter>=-1e-9&&w.gapAfter<=.012001));}else{assert.equal(c.shift,0);assert.ok(c.reason);assert.equal(c.yawCorrection,0);}}assert.ok(JSON.parse(status.groundFoundationAudit).railTopTriangles>0);recordContact('railContact',railContact);await page.screenshot({path:'audit-output/screens/'+label+'-rail-wheel-check.png',timeout:30000});
   const trackWidth=JSON.parse(status.railWidthAudit);assert.ok(trackWidth.segments>0&&trackWidth.unresolved===0&&trackWidth.joins>0,JSON.stringify(trackWidth));assert.ok(Math.abs(trackWidth.minGauge-style.railGauge)<1e-9&&Math.abs(trackWidth.maxGauge-style.railGauge)<1e-9);assert.ok(Math.abs(trackWidth.minBallast-style.railBallastFull)<1e-9&&Math.abs(trackWidth.maxBallast-style.railBallastFull)<1e-9);
   assert.equal(status.fangliaoRoadSurface,'shared-ribbon');
   const roadAudit=JSON.parse(status.roadRibbonAudit);assert.ok(roadAudit.length>=4);assert.ok(roadAudit.every(x=>x.omitted===0&&x.width.invalid===0&&Math.abs(x.width.min-style.roadFull)<1e-8&&Math.abs(x.width.max-style.roadFull)<1e-8),JSON.stringify(roadAudit));
   const plotAudit=JSON.parse(status.plotWaterAudit);assert.ok(plotAudit.accepted>=12);assert.equal(plotAudit.unsafe,0);const gb=JSON.parse(status.greenbeltBatching);assert.equal(gb.mode,'tiled-static-greenbelt-instances-v589');assert.equal(gb.cell,16);assert.equal(gb.footprintsUnchanged,true);assert.ok(gb.original>0&&gb.original%3===0);assert.equal(gb.original,gb.instancedParts+gb.retained);assert.equal(gb.removedMeshes,gb.instancedParts-gb.batches);assert.ok(gb.removedMeshes>0&&gb.maxCornerError<=2e-6);assert.equal(gb.retained,Object.values(gb.retainedReasons).reduce((a,b)=>a+b,0));const dg=JSON.parse(status.decorativeSourceRoadGuard);assert.equal(dg.mode,'source-before-optional-scenery-v588');assert.ok(dg.sourcePaths>=66);assert.equal(dg.fixedAnchorsMoved,false);assert.equal(dg.roadGeometryChanged,false);assert.equal(dg.margin,.055);assert.ok(dg.kinds.tree.checked>0&&dg.kinds['optional-street-plot'].checked>0);for(const k of Object.values(dg.kinds)){assert.equal(k.checked,k.allowed+k.blocked);assert.ok(k.allowed>=0&&k.blocked>=0);}
   const neishi=JSON.parse(status.neishiRailBridge);assert.equal(neishi.active,true);assert.ok(neishi.sourceGap<.025&&neishi.waterGap<.025);assert.ok(neishi.rise>.28);
   const info=page.locator('#county-info'),infoToggle=page.locator('#county-info-toggle');assert.equal(await info.evaluate(e=>e.open),false);assert.ok(!(await page.locator('#build-version').isVisible()));assert.ok(!(await page.locator('#btn-hud-open-passport').isVisible()));const compactRect=await info.boundingBox();assert.ok(compactRect.width<=85&&compactRect.height<=46,JSON.stringify(compactRect));await infoToggle.click();assert.equal(await info.evaluate(e=>e.open),true);assert.equal((await page.locator('#build-version').textContent()).trim(),candidate.hud);assert.ok(await page.locator('#place').isVisible());await infoToggle.click();assert.ok(!(await page.locator('#place').isVisible()));await infoToggle.click();assert.ok(await page.locator('#btn-hud-open-passport').isVisible());
   assert.equal(await page.locator('[data-travel-group]').count(),5);const corridors=JSON.parse(status.countyCorridors);assert.equal(corridors.status,'approximate-not-drivable');assert.deepEqual(corridors.routes.map(r=>r.code),['200','200甲']);assert.ok(corridors.routes.every(r=>r.vertices>1));
   const lightingViews={},readLight=async()=>JSON.parse(await page.locator('#world').getAttribute('data-lighting-frame'));
   const assertLight=(d,mode,offset)=>{assert.equal(d.mode,mode);assert.equal(d.rendered,true);assert.equal(d.artistic,true);assert.ok(Math.abs(d.target[0]-d.focus[0])<1e-8&&Math.abs(d.target[2]-d.focus[1])<1e-8);if(mode==='overview')assert.equal(d.target[1],0);assert.ok(d.position.every((x,i)=>Math.abs(x-d.target[i]-offset[i])<1e-8));assert.ok(d.direction.every((x,i)=>Math.abs(x-offset[i]/Math.hypot(...offset))<1e-8));assert.ok(Number.isFinite(d.fogDensity)&&d.fogDensity>=0);};
   for(const [mood,offset,exposure,power,fill,scale] of [['sunset',[-20,9,9],.98,2.7,1.28,1.08],['mist',[10,13,-15],1.02,1.85,1.58,2.4],['sunny',[-9,18,10],1.06,3.15,1.85,1]]){
    await page.locator('#v547-lighting').selectOption(mood);
    await page.waitForFunction(m=>{const d=JSON.parse(document.querySelector('#world').dataset.lightingFrame||'{}');return d.mood===m&&d.mode==='local';},mood,{timeout:30000});
    const d=await readLight();assert.equal(d.mood,mood);assertLight(d,'local',offset);assert.equal(d.exposure,exposure);assert.equal(d.sunPower,power);assert.equal(d.fillPower,fill);assert.ok(Math.abs(d.fogTarget-.00085*scale)<1e-10);
    lightingViews[mood]=d;recordContact('lighting-'+mood,d);await page.screenshot({path:'audit-output/screens/'+label+'-lighting-'+mood+'.png',timeout:30000});
   }
   await page.locator('#v547-guide-open').click();assert.ok(await page.locator('#v547-landmark-guide').isVisible());await page.locator('#v547-landmark-guide header button').click();
   await page.locator('#btn-hud-open-passport').click();assert.equal(await page.locator('#pt-passport-modal [data-stamp]').count(),12);await page.locator('#pt-passport-modal [data-close]').click();assert.ok(await page.locator('#btn-hud-selfie-mode').isVisible());
   assert.equal(status.waterfrontRevision,'v530-connected-outlet');const wf=JSON.parse(status.waterfrontGeometry);assert.equal(wf.bridges,5);assert.equal(wf.jindeBridgeStyle,'official-photo-forked-single-steel-arch-illustrative');assert.equal(wf.jindeFootprintVertices,7);assert.equal(wf.jindeCables,0);assert.equal(wf.jindeArch.forkFeet,4);assert.equal(wf.jindeArch.hangers,13);assert.equal(wf.jindeArch.archSegments,28);const wb=wf.staticBatching;assert.equal(wb.mode,'same-material-static-vertices-v587');assert.equal(wb.entries.length,4);assert.equal(wb.original-wb.batches,wb.removed);assert.equal(wb.removed,wb.entries.reduce((n,e)=>n+e.removed,0));assert.equal(wb.geometryPositionsUnchanged,true);assert.ok(wb.removed>=39);for(const e of wb.entries){if(e.status==='batched'){assert.equal(e.batches,1);assert.equal(e.removed,e.original-1);assert.ok(e.triangles>0&&e.vertices>0&&e.maxVertexError<=2e-6&&e.maxNormalError<=2e-6);assert.equal(e.sameMaterial,true);}else{assert.equal(e.status,'retained');assert.equal(e.removed,0);assert.ok(e.reason);}}const ab=wb.entries[2],hb=wb.entries[3];assert.equal(ab.original,28);assert.equal(hb.original,13);assert.equal(ab.status,'batched');assert.equal(hb.status,'batched');assert.equal(ab.castShadow,true);assert.equal(ab.receiveShadow,true);assert.equal(hb.castShadow,false);assert.equal(hb.receiveShadow,false);assert.equal(wf.piers,2);assert.equal(wf.breakwaters,3);assert.equal(wf.market,9);assert.ok(wf.marketRoofFaces>0);assert.equal(wf.marketRoofStyle,'footprint-clipped-gable-illustrative');const mf=wf.marketFacade;assert.equal(mf.mode,'photo-informed-two-level-painted-wall-v586');assert.equal(mf.edges,9);assert.equal(mf.sourceRingUnchanged,true);assert.equal(mf.engineeringSurvey,false);assert.equal(mf.entranceOrientationVerified,false);assert.equal(mf.meshes,1);assert.equal(mf.bottom,.012);assert.equal(mf.top,.112);assert.ok(mf.bays>=9&&mf.signPanels>0&&mf.areaError<1e-10);assert.equal(mf.wallQuads,mf.bays*9);assert.equal(mf.faces,mf.wallQuads*2+mf.capTriangles);assert.equal(Object.values(mf.kinds).reduce((a,b)=>a+b,0),mf.wallQuads);assert.ok(wf.coast>140);assert.ok(wf.lagoonSlopeEdges>0);assert.ok(wf.lagoonFallbackEdges>=0);
   const displayDatum=JSON.parse(status.coastalDisplayDatum);assert.equal(displayDatum.factor,.12);assert.ok(Math.abs(displayDatum.displaySeaY+.0876)<1e-8);assert.ok(displayDatum.materials>10);assert.equal(displayDatum.unsupported,0,JSON.stringify(displayDatum));assert.ok(displayDatum.explicitWaterShaders>=2,JSON.stringify(displayDatum));assert.equal(displayDatum.heightFog.mode,'bounded-display-space-altitude-haze');assert.ok(displayDatum.heightFog.materials>10);assert.equal(displayDatum.heightFog.retainsBuiltinFog,true);assert.equal(displayDatum.heightFog.sunDirectionSource,'shared-rendered-sun-rig-v592');
   assert.equal(status.shoreBaseRevision,'source-outline-no-seaward-bevel');const es=JSON.parse(status.gangkouEstuary);assert.ok(es.shoreDistance>0&&es.cutVertices>0,JSON.stringify(es));
   assert.equal(status.marketReference,'120.44256,22.467916');
   assert.equal(JSON.parse(status.northRoadApproaches).length,2);
   assert.ok(Object.keys(JSON.parse(status.fittedBeachSections)).length===4);
   const surf=JSON.parse(status.surfArtAudit);for(const side of ['west','east']){const q=surf[side];assert.equal(q.mode,'tapered-alpha-foam-v591');assert.equal(q.meshes,1);assert.ok(q.fronts>0&&q.vertices>0&&q.triangles>0);assert.equal(q.shoreBandsUnchanged,true);assert.equal(q.mouthExclusionsUnchanged,true);assert.equal(q.modelOnly,true);}assert.equal(surf.west.fronts,Number(status.westShoreSurf));assert.equal(surf.west.originalMeshes,surf.west.fronts);assert.equal(surf.east.fronts,Number(status.jialeshuiLedgeSurf));assert.equal(surf.east.vertices,surf.east.fronts*12);assert.equal(surf.east.triangles,surf.east.fronts*12);const nw=JSON.parse(status.nanwanMainShore);assert.ok(nw.sections>=40&&nw.anchorOffset<.04,JSON.stringify(nw));
   assert.equal(await page.locator('#town option').count(),33);
   assert.ok(Number(status.mainlandRidgeTriangles)>0);
   assert.ok(Number(status.railSleepers)>0);
   assert.equal(Number(status.railReferenceDeviation),0);
   if(touch){if(!await page.locator('body').evaluate(e=>e.classList.contains('preview-playing')))await page.locator('#start-preview').click();await page.waitForFunction(()=>document.body.classList.contains('preview-playing'));}
   const landmarks=JSON.parse(status.landmarkLodAudit);
    assert.equal(new Set(landmarks.map(e=>e.id)).size,13);
    assert.equal(landmarks.length,13);
    assert.ok(landmarks.some(e=>e.id==='dajian-peak')&&landmarks.some(e=>e.id==='dajian-deck'));
    assert.ok(landmarks.some(e=>e.hasModel));
    for(const e of landmarks.filter(x=>x.hasModel))assert.ok(e.lowerBound>e.top&&e.y>e.lowerBound,JSON.stringify(e));
    assert.equal(await page.locator('#camera-preset-select optgroup[data-landmark-group="major-3d-landmarks"] option').count(),8);
    assert.equal(await page.locator('#camera-preset-select optgroup[data-landmark-group="welcome-gateways"] option').count(),4);
    await page.locator('#play-tools > summary').click();
    const focusLandmark=landmarks.find(e=>e.id==='eluanbi'&&e.hasModel)??landmarks.find(e=>e.hasModel);
    const beforeLandmark=await page.locator('#world').getAttribute('data-playtest-position');
    await page.locator('#camera-preset-select').selectOption(focusLandmark.id);
    await page.waitForFunction(id=>document.querySelector('#world').dataset.landmarkFocusId===id,focusLandmark.id);
    assert.equal(await page.locator('#world').getAttribute('data-playtest-position'),beforeLandmark);
    assert.ok(await page.locator('#teleport-to-view').isEnabled());
    await page.screenshot({path:'audit-output/screens/'+label+'-v542-landmark.png'});
    const ecologyViews=[];
   for(const e of ecology.models.filter(x=>x.placed)){
    if(!await page.locator('#play-tools').evaluate(el=>el.open))await page.locator('#play-tools > summary').click();
    const oldView=await viewRevision(),pawnBefore=await page.locator('#world').getAttribute('data-playtest-position');
    await page.locator('#county-ecology-select').selectOption(e.id);await waitView(oldView);
    await page.waitForFunction(id=>{const d=JSON.parse(document.querySelector('#world').dataset.ecologyFrame||'{}');return d.focus===id&&d.inFrame&&d.visibleIds.includes(id);},e.id,{timeout:30000});
    assert.ok(await page.locator('#teleport-to-view').isDisabled());assert.equal(await page.locator('#world').getAttribute('data-playtest-position'),pawnBefore);
    const frame=JSON.parse(await page.locator('#world').getAttribute('data-ecology-frame'));ecologyViews.push(frame);
    await page.screenshot({path:'audit-output/screens/'+label+'-ecology-'+e.id+'.png',timeout:30000});
   }
   assert.equal(ecologyViews.length,ecology.models.filter(x=>x.placed).length);
   if(await page.locator('#play-tools').evaluate(el=>el.open))await page.locator('#play-tools > summary').click();
   const primary=JSON.parse(status.primaryRoadReferences);assert.deepEqual(primary.map(r=>r.route),[1,17,26]);assert.equal(primary.reduce((n,r)=>n+r.sourceEdges,0),1677);
   const anchors=JSON.parse(status.townshipAnchors);assert.equal(anchors.length,33);assert.equal(new Set(anchors.map(v=>v.id)).size,33);
   await setDev(true);await page.locator('#play-tools > summary').click();await clickGrouped('tai24-reference');assert.equal(await page.locator('#tai24-reference').getAttribute('aria-pressed'),'true');await clickGrouped('tai24-reference');await setDev(false);await cleanDeveloper();
   await page.locator('#town').selectOption('T04');await page.waitForFunction(()=>document.querySelector('#place')?.textContent==='恆春鎮');
   const before=await page.locator('#world').getAttribute('data-playtest-position');assert.ok(await page.locator('#teleport-to-view').isEnabled());
   await page.locator('#play-tools > summary').click();await page.locator('#teleport-to-view').click();
   await page.waitForFunction(()=>Boolean(document.querySelector('#world').dataset.teleportResult));
   await infoToggle.click();assert.equal(await info.evaluate(e=>e.open),false);
   const arrival=JSON.parse(await page.locator('#world').getAttribute('data-teleport-result'));assert.equal(arrival.town,'T04');assert.equal(arrival.land,'main');await page.waitForFunction(old=>document.querySelector('#world').dataset.playtestPosition!==old,before);const groundArrival=await waitGround();assert.equal(groundArrival.mode,'walk');checkContact(groundArrival);recordContact('groundArrival',groundArrival);await page.screenshot({path:'audit-output/screens/'+label+'-ground-arrival.png',timeout:30000});
   await page.locator('#play-tools > summary').click();await clickGrouped('offshore-admin-view');await page.waitForFunction(()=>document.querySelector('#teleport-to-view')?.disabled===true);
   await page.locator('#play-tools > summary').click();await clickGrouped('south-corridor-view');await page.waitForTimeout(800);
   await page.waitForFunction(()=>document.querySelector('#world').dataset.qaPins==='44',null,{timeout:30000});
   const qa=page.locator('#county-qa-panel');assert.ok(!(await qa.isVisible()),'QA hidden by default');if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();await page.locator('#v547-qa-toggle').check();await page.locator('#play-tools > summary').click();await qa.locator('[data-toggle]').click();assert.equal(await qa.locator('[data-pin]').count(),44);
   await qa.locator('[data-pins]').check();await page.waitForFunction(()=>document.querySelector('#world').dataset.qaPinsVisible==='true');
   await qa.locator('[data-filter]').selectOption('海岸線');assert.equal(await qa.locator('[data-pin]').count(),12);
   await qa.locator('[data-pin="C-05"]').click();assert.ok(await qa.locator('[data-teleport]').isDisabled());
   await qa.locator('[data-status]').selectOption('blocked');await qa.locator('[data-note]').fill('synthetic test; not geographic approval');
   assert.ok((await qa.locator('[data-progress]').textContent()).includes('1 待圖資'));
   assert.equal(await page.locator('#world').getAttribute('data-qa-active-color'),'#38bdf8');
   const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('pingtung-manual-qa:v540')));assert.equal(stored['C-05'].status,'blocked');
   await qa.locator('[data-toggle]').click();
   await page.waitForFunction(()=>document.querySelector('#world').dataset.qaActiveRect&&JSON.parse(document.querySelector('#world').dataset.qaVisiblePins).includes('C-05'),null,{timeout:30000});
   await page.waitForTimeout(750);
   const coords=JSON.parse(await page.locator('#world').getAttribute('data-qa-active-rect')),canvas=page.locator('#world > canvas').first(),rect=await canvas.boundingBox();
   assert.ok(rect&&coords[0]>0&&coords[0]<rect.width&&coords[1]>0&&coords[1]<rect.height);
   const walkBefore=await page.locator('#world').getAttribute('data-playtest-position');
   if(touch)await page.touchscreen.tap(rect.x+coords[0],rect.y+coords[1]);else await page.mouse.click(rect.x+coords[0],rect.y+coords[1]);
   await page.waitForFunction(()=>document.querySelector('#world').dataset.qaPinPick==='C-05',null,{timeout:10000});
   assert.equal(await page.locator('#world').getAttribute('data-playtest-position'),walkBefore);
   await page.screenshot({path:'audit-output/screens/'+label+'-qa-offshore.png',timeout:30000});
   await qa.locator('[data-toggle]').click();await qa.locator('[data-pins]').uncheck();
   await page.waitForFunction(()=>document.querySelector('#world').dataset.qaPinsVisible==='false');
   await qa.locator('[data-toggle]').click();
   if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();await page.locator('#v547-qa-toggle').uncheck();assert.ok(!(await qa.isVisible()));
   if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();
   await clickGrouped('south-corridor-view');await page.waitForTimeout(800);
   await page.screenshot({path:'audit-output/screens/'+label+'-south.png',timeout:30000});
   assert.equal(status.coastalArtRevision,'v515-continuous-portal-liner');
   assert.equal(status.fangliaoMaskRevision,'v519-shared-basin-and-base-sea-cut');
   assert.deepEqual([status.fangliaoPlainMasks,status.fangliaoReliefMasks,status.fangliaoBaseMasks,status.fangliaoContextMasks],['1','2','3','2']);
   assert.ok(Number(status.fangliaoFishingBoats)>=4,'retain fishing vessels');const vessels=JSON.parse(status.fangliaoVesselSupport);assert.equal(vessels.mode,'rendered-water-triangle-hull-envelope');assert.equal(vessels.placed,Number(status.fangliaoFishingBoats));assert.equal(vessels.sourceCandidates,vessels.entries.length);assert.equal(vessels.sourceCandidates,vessels.placed+vessels.unresolved);assert.ok(vessels.waterTriangles>0);assert.equal(vessels.engineeringSurvey,false);for(const v of vessels.entries){if(v.placed){assert.equal(v.illustrativeBerth,true);assert.equal(v.clearanceMode,'actual-projected-mesh-convex-envelope');assert.ok(v.actualFootprintVertices>=3&&v.offset<=.090000001&&Math.abs(v.offset-Math.hypot(v.point[0]-v.anchor[0],v.point[1]-v.anchor[1]))<1e-8);assert.ok(v.samples===9*v.cells&&v.immersionMin>.003&&v.actualTop>v.high+.004&&v.error<=2e-5);}else assert.ok(v.reason);}
   assert.equal(Number(status.connectedLandmasses),2);
   assert.equal(Number(status.originalVenueCount),12,JSON.stringify(JSON.parse(status.venueLayouts)));
   assert.ok(JSON.parse(status.venueLayouts).every(v=>v.status==='placed'));
   assert.equal(JSON.parse(status.tai24Source).points,262);
   const mapped=JSON.parse(status.mappedPonds);assert.equal(mapped.source,249);assert.ok(mapped.rendered>0,JSON.stringify(mapped));assert.equal(mapped.rendered+Object.values(mapped.rejected).reduce((a,b)=>a+b,0),249);assert.equal(mapped.mode,'osm-mapped-pond-outline-illustrative-surface');assert.equal(mapped.surfaceDetail.mode,'source-polygon-contained-animated-ripple-and-reflection');assert.equal(mapped.surfaceDetail.originalFootprint,true);assert.equal(mapped.surfaceDetail.extraWaterMeshes,0);assert.ok(mapped.surfaceDetail.effectPonds>0&&mapped.surfaceDetail.effectPonds<=mapped.rendered);assert.equal(mapped.rendered,mapped.clearanceAudit.circleAccepted+mapped.clearanceAudit.polygonRecovered);assert.equal(mapped.rejected.clearance,mapped.clearanceAudit.polygonRejected);const ma=mapped.clearanceAudit;assert.equal(ma.polygonRecovered,ma.legacyRecovered+ma.exactRecovered);assert.equal(ma.exactRejected,mapped.rejected.clearance);assert.equal(ma.cellSamples,ma.legacyCellSamples+ma.exactCellSamples);assert.equal(ma.margin,.025);assert.equal(ma.exactStep,.025);assert.equal(ma.exactBudget,6000);assert.equal(mapped.ledger.length,249);assert.equal(new Set(mapped.ledger.map(e=>e.id)).size,249);assert.equal(mapped.ledger.reduce((n,e)=>n+e.sourceVertices,0),1503);assert.equal(mapped.ledger.filter(e=>e.status==='rendered').length,mapped.rendered);assert.equal(mapped.ledger.filter(e=>e.method==='exact-cell'&&e.legacy?.ok===false&&e.exact?.ok===true).length,ma.exactRecovered);assert.equal(Object.values(mapped.reasons).reduce((a,b)=>a+b,0),249-mapped.rendered);for(const e of mapped.ledger){assert.ok(e.sourceCenter?.every(Number.isFinite));if(e.status==='rejected'){assert.ok(e.reason&&e.kind);if(e.kind==='clearance')assert.ok(e.exact?.ok===false);}else assert.ok(e.worldCenter?.every(Number.isFinite)&&e.terrainSamples>0&&e.heightRange<=.10);}assert.equal(status.landcoverSource,'ESA-WorldCover-2021-v200');const cover=JSON.parse(status.coverScenery);assert.ok(cover.fields>25&&cover.trees>100&&cover.buildings>25,JSON.stringify(cover));const fields=cover.fieldAudit;assert.equal(fields.mode,'source-cell-contained-draped-cropland-v581');assert.equal(fields.placed,cover.fields);assert.equal(fields.candidates,fields.placed+fields.rejected);assert.equal(fields.rejected,Object.values(fields.reasons).reduce((a,b)=>a+b,0));assert.equal(fields.meshes,1);assert.equal(fields.actualParcels,false);assert.ok(fields.triangles>0&&fields.samples===fields.triangles*4&&fields.maxGap<=.036&&fields.maxIntrusion<=1e-6);assert.equal(cover.canopyStyle,'v555-bounded-two-layer');assert.equal(cover.forestSurface,'v559-class-gated-canopy-texture');const waterArt=JSON.parse(status.coastalWaterArt);assert.equal(waterArt.status,'class-80-miniature-not-fishpond-boundary');assert.ok(waterArt.rendered<=waterArt.eligible&&waterArt.eligible<=waterArt.classified);assert.equal(waterArt.classified,waterArt.eligible+waterArt.rejected);assert.equal(waterArt.eligible,waterArt.rendered+waterArt.omittedByBudget);assert.equal(Object.values(waterArt.byTown).reduce((a,b)=>a+b,0),waterArt.rendered);assert.ok(waterArt.resized<=waterArt.rendered);
   const banks=JSON.parse(status.pondBanks);
   assert.equal(banks.ponds,mapped.rendered);
   assert.equal(banks.faces,mapped.ledger.filter(r=>r.status==="rendered").reduce((n,r)=>n+r.sourceVertices,0));
   assert.ok(banks.samples>=banks.faces*2&&banks.minGap>0&&banks.maxGap<=.118001);
   const peninsula=JSON.parse(status.hengchunRoadReferences);assert.deepEqual(peninsula.parts.map(p=>p.component),[2,3]);assert.equal(peninsula.parts[1].vertices,59);assert.equal(peninsula.missingConnections.length,2);assert.deepEqual(peninsula.countyRoutes.map(p=>p.code),['200','200甲']);const peninsulaSurface=JSON.parse(status.hengchunRoadSurfaces);assert.equal(peninsulaSurface.length,2);assert.ok(peninsulaSurface.every(p=>p.shown+p.pending>0));
   const continuity=JSON.parse(status.roadContinuityAudit);assert.equal(continuity.unknownNational,93);assert.ok(continuity.routes.length>=66);for(const x of continuity.routes){assert.ok(Math.abs(x.sourceLength-x.newSurfaceLength-x.originalPendingLength)<1e-6);assert.ok(Math.abs(x.originalPendingLength-x.alignedExistingSurfaceCandidateLength-x.remainingUnresolvedLength)<1e-6);assert.ok(x.remainingUnresolvedLength>=0&&x.longestUnresolvedRun<=x.remainingUnresolvedLength+1e-6);}
   const buildingClearance=JSON.parse(status.sourceBuildingRoadClearance);assert.equal(buildingClearance.mode,'exact-source-building-road-clearance-v594');assert.equal(buildingClearance.margin,.05);assert.equal(buildingClearance.geometryChanged,false);assert.equal(buildingClearance.legacyOtherReservations,true);assert.equal(buildingClearance.continuousStripAndJoin,true);const buildingIds=JSON.parse(status.harborSourceBuildings).filter(b=>b.placed).map(b=>b.id).sort();assert.deepEqual([...buildingClearance.sourceIds].sort(),buildingIds);for(const k of ['pointCircleOnly','pointBlocked','polygonBlocked'])assert.ok(Number.isSafeInteger(buildingClearance[k])&&buildingClearance[k]>=0);const gaps=JSON.parse(status.sourceRoadGapLedger);assert.equal(gaps.mode,'source-gap-model-inverse-projection-v594');assert.equal(gaps.units,'model-units-not-metres');assert.ok(gaps.maxRoundTrip<1e-8);const roadDetail=JSON.parse(status.sourceRoadSurfaceDetail);assert.equal(gaps.routes.length,roadDetail.routes.length);for(const [i,g] of gaps.routes.entries()){assert.equal(g.name,roadDetail.routes[i].name);assert.ok(Math.abs(g.pendingLength-roadDetail.routes[i].pendingLength)<1e-6);assert.ok(Math.abs(g.spans.reduce((a,s)=>a+s.length,0)-g.pendingLength)<1e-6);assert.equal(g.spans.reduce((a,s)=>a+s.segments,0),g.pendingSegments);assert.ok(g.spans.every(s=>[...s.start,...s.end,...s.startWgs84,...s.endWgs84,s.length].every(Number.isFinite)&&s.length>0));}assert.equal(roadDetail.mode,'source-strip-midpoint-drape-and-clearance-ledger');assert.ok(roadDetail.routes.length>=66);for(const r of roadDetail.routes){assert.equal(r.drape.spans,r.shown);assert.equal(r.drape.topFaces,r.shown*8);assert.equal(r.drape.edgeFaces,r.shown*8+(r.name==='台27線'?(JSON.parse(status.liucuoDeck).spans+JSON.parse(status.wannianDeck).spans)*8+16:0));assert.ok(Number.isFinite(r.drape.maxMidpointAdjustment));assert.equal(r.turnSupport.mode,'exterior-only-shared-cross-section');assert.equal(r.turnSupport.joinFaces,r.turnSupport.fittedJoins*4);assert.ok(r.turnSupport.joinPaintFaces>=r.turnSupport.fittedJoins);assert.ok(Number.isFinite(r.turnSupport.maxJoinMidpointAdjustment));assert.ok(Math.abs(Object.values(r.obstructions.byCombinedClass).reduce((a,b)=>a+b,0)-r.obstructions.clearancePendingLength)<1e-6);assert.ok(r.obstructions.clearancePendingLength<=r.pendingLength+1e-6);}
   assert.equal(cover.facadeStyle,'regional-v568-procedural-window-door-and-roof-forms');assert.equal(cover.facadeBuildings,cover.buildings*2);const regional=cover.regionalBuildings;assert.equal(regional.candidateSites,regional.placedSites+regional.rejectedSites);assert.equal(regional.placedSites,cover.buildings);assert.equal(regional.houseCount,cover.facadeBuildings);assert.equal(Object.values(regional.styles).reduce((a,b)=>a+b,0),regional.houseCount);assert.equal(Object.values(regional.rejectedReasons).reduce((a,b)=>a+b,0),regional.rejectedSites);assert.equal(Object.keys(regional.styles).length,4);assert.ok(regional.instancedWallRoofMeshes<=8&&regional.foundationMeshes<=1);assert.equal(regional.unchangedCenters,true);
   const quayAudit=JSON.parse(status.waterfrontGeometry).quayAudit;assert.equal(quayAudit.length,2);for(const q of quayAudit){assert.ok(q.mode==='source-boundary-visible-waterline-only'||q.mode==='unresolved-invalid-ring');if(q.mode==='source-boundary-visible-waterline-only'){assert.equal(q.clipMode,'exact-probe-polygon-intersections');assert.equal(q.sourceRingUnchanged,true);assert.equal(q.engineeringSurvey,false);assert.ok(q.wetLength>=0&&q.pendingLength>=0&&q.wetLength<=q.totalLength+1e-6&&q.sideFaces===2*q.wetSegments);assert.ok(q.accountingError<1e-8&&Math.abs(q.totalLength-q.wetLength-q.pendingLength)<1e-8&&Math.abs(Object.values(q.lengths).reduce((a,b)=>a+b,0)-q.wetLength)<1e-8);assert.equal(q.pendingSegments,Object.values(q.pendingReasons).reduce((a,b)=>a+b,0));}}
   assert.ok(roadDetail.routes.some(r=>r.turnSupport.fittedJoins>0),'actual source roads must render fitted corner surfaces');const roadSources=JSON.parse(status.sourceRoadSurfaces);assert.equal(roadSources.length,4);assert.ok(roadSources.every(r=>r.shown>0&&r.recoveredLength>=0&&Math.abs(r.sourceLength-r.shownLength-r.pendingLength)<1e-6));assert.ok(!roadSources.some(r=>r.name==='台88線'));const extra=JSON.parse(status.extraProvincial);assert.deepEqual(extra.map(r=>r.points),[30,87,27]);assert.ok(extra.every(r=>r.maxSampleDeviationM<12));
   checkHighways(status);
   const seamNetwork=JSON.parse(status.expressways);
   assert.equal(seamNetwork.closedApproaches,4);
   assert.equal(seamNetwork.deckSeams.length,166);
   assert.equal(seamNetwork.deckSeams.filter(s=>s.route==='ramp').length,81);
   for(const node of [2096670742,5103354313,12198317302])assert.ok(seamNetwork.deckSeams.some(j=>j.node===node));
   console.log(label,'matched deck seams',seamNetwork.deckSeams.length);
   checkBayScene(JSON.parse(status.bayRoadSurfaces),JSON.parse(status.qingzhouVisitor));
   assert.equal(JSON.parse(status.dapengOutlet).bridgeVertices,30);
   const off=JSON.parse(status.offshoreAdmin);assert.equal(off.count,8);assert.equal(off.mode,'administrative-reference-only');assert.equal(off.hotspotSamples,30);
   assert.deepEqual(JSON.parse(status.dapengBridgeReference).point,[120.45483,22.4492]);
   assert.ok(Number(status.fangshanLandTriangles)>0);const portalSupport=JSON.parse(status.fangshanMeshSupport);assert.equal(portalSupport.mode,'indexed-clipped-portal-triangles');assert.equal(portalSupport.triangles,Number(status.fangshanLandTriangles));assert.equal(portalSupport.triangles,portalSupport.indexedTriangles+portalSupport.degenerate);assert.ok(portalSupport.sampled>0&&portalSupport.indexedTriangles>0);assert.equal(portalSupport.missing,0);assert.ok(portalSupport.maxBelow<1e-5&&portalSupport.maxTransformError<1e-7);assert.ok(Number.isFinite(portalSupport.maxAnalyticDelta));
   assert.equal(status.countyFerryArt,'rail-and-bridge-lights');
   assert.equal(status.landscapeMode,'geographic-review');
   const portal=JSON.parse(status.portalArt);
   const {opening,spring,crown,scale,coverDepth,linerStart,linerEnd,linerSections}=portal;
   assert.ok([opening,spring,crown,scale,coverDepth,linerStart,linerEnd,linerSections].every(Number.isFinite),'portal geometry diagnostics are finite');
   assert.equal(scale,style.railScale);
   assert.ok(Math.abs(opening-.102)<1e-8&&Math.abs(crown-.275)<1e-8);
   const halfTrain=2.05*.27*scale+.015,trainTop=(2.05*1.015+.263)*scale;
   assert.ok(halfTrain<opening,'scaled train fits inner sleeve width');
   const clearanceAtEdge=spring+Math.sqrt((opening*Math.cos(Math.PI/160))**2-halfTrain**2);
   assert.ok(trainTop+.01<clearanceAtEdge,'nominal scaled train envelope fits inner arch at its outer edge');
   assert.ok(Math.abs(linerStart-(coverDepth+.046))<1e-9,'liner starts at rear of arch');
   assert.ok(linerEnd>linerStart+2.5&&Number.isInteger(linerSections)&&linerSections>=7,'continuous sleeve section coverage');
   const handoff=portal.handoff;
   assert.equal(handoff.method,'whole-car-mesh-bounds-behind-existing-mask');
   assert.ok(handoff.hiddenRailLength>.2&&handoff.hiddenRailLength<.4,'rail continues behind the same bore mask to support the last visible wheel');
   assert.ok(handoff.railEnd>handoff.maskAt+handoff.radius+handoff.axleReach,'handoff covers full carriage radius and wheelbase');
   assert.ok(handoff.occlusion.point.every(Number.isFinite)&&Math.abs(Math.hypot(...handoff.occlusion.normal)-1)<1e-8);
   assert.equal(handoff.occlusion.margin,.006);
   assert.ok(Number.isFinite(handoff.occlusion.startAt)&&handoff.occlusion.startAt>0,'mask is limited to the source bore segment');
   // Nominal model dimensions are not a mesh occlusion or survey test;
   // keep the same screenshot views for visual review.
   await page.locator('#play-tools > summary').click();
   const first=JSON.parse(status.firstBore);
   assert.equal(first.way,107157358);
   assert.ok(first.profile.clearance>.01&&first.profile.half<.116&&first.profile.rim>first.profile.half);
   console.log(label,'Fangshan No. 1',JSON.stringify(first.profile));
   assert.ok(first.triangles>3100&&first.errors.every(v=>v<.003));
   const estuary=JSON.parse(status.fangshanMouth);
   assert.equal(estuary.way,477689057);
   assert.ok(estuary.sections>130&&estuary.baseGap<.02&&estuary.shoreGap<.1);
   assert.ok(estuary.deckRise-estuary.waterTop>.17);
   const eastDecks=JSON.parse(status.eastBridges);
   assert.deepEqual(eastDecks.map(d=>d.id),[1274413050,1274413052,852338280,852338282,1014326536,1014326537]);
   assert.ok(eastDecks.slice(0,4).every(d=>d.length>.13&&d.length<.33&&d.sections>=10));
   assert.ok(eastDecks.slice(4).every(d=>d.length>.09&&d.length<.094&&d.sections===7));
   assert.equal(Number(status.sixthChannel),38);
   const intake=JSON.parse(status.intakeSite);
   assert.deepEqual(intake,{id:887892474,faces:17,points:24,wetPoints:0,bridge:3});
   const access=JSON.parse(status.intakeAccess);
   assert.equal(access.length,3);
   for(const [a,b] of access){
    const span=Math.hypot(a[0]-b[0],a[2]-b[2]);
    assert.ok(span>.002&&span<.07&&Math.abs(a[1]-b[1])<=span*.75);
   }
   const beforeAccess=await viewRevision();
   await clickGrouped('intake-access-view');
   await waitView(beforeAccess);
   await page.screenshot({path:'audit-output/screens/'+label+'-intake-access.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const beforeIntake=await viewRevision();
   await clickGrouped('intake-view');
   await waitView(beforeIntake);
   assert.ok(Number((await page.locator('#world').getAttribute('data-camera-position')).split(',')[1])>.1,'intake camera above water');
   await page.screenshot({path:'audit-output/screens/'+label+'-intake.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const paths=JSON.parse(status.wetlandPaths);
   assert.deepEqual(paths.links,[1028558091,1028558092,1028558093,1028558095,1028558096,1028558098,1028561765,1028558086,1028561764,1028561766,1028561767,1028561768,1028558087,1028558087,1028558094]);
   assert.equal(paths.areas.length,8);
   assert.ok(paths.dryFraction>.951&&paths.dryFraction<.952);
   assert.deepEqual(paths.areas.slice(0,2).map(b=>[b.id,b.vertices]),[[1274413060,10],[1274413061,14]]);
   assert.ok(paths.areas.every(b=>b.triangles===b.vertices-2));
   await clickGrouped('wetland-paths-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-wetland-paths.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const wetland=JSON.parse(status.wetlandWalk);
   assert.equal(wetland.way,971256813);
   assert.deepEqual(wetland.gaps.map(g=>g.id),[1274413048,1274413050,1274413052]);
   assert.ok(wetland.gaps.every(g=>g.gap>=.006));
   await clickGrouped('wetland-walk-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-wetland-walk.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const cycle=JSON.parse(status.bayCycleLink);
   assert.equal(cycle.way,1274413048);
   assert.ok(cycle.sections===11&&cycle.basinFaces===16&&cycle.length>.339&&cycle.length<.34);
   await clickGrouped('bay-cycle-link-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-bay-cycle.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const pump=JSON.parse(status.linbianPump);
   assert.ok(pump.site===646139558&&pump.axis===646139557&&pump.faces>300);
   await clickGrouped('linbian-pump-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-linbian-pump.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const pavilion=JSON.parse(status.yingxia);
   assert.ok(pavilion.way===651983167&&pavilion.length>.174&&pavilion.length<.175&&pavilion.faces===150);
   await clickGrouped('yingxia-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-yingxia.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   for(const section of ['first','sixth','ringEast']){
    await clickGrouped(section+'-view');
    await page.waitForTimeout(1200);
    await page.screenshot({path:'audit-output/screens/'+label+'-pengwan-'+section+'.png',timeout:30000});
    await page.locator('#play-tools > summary').click();
   }
   const sankongDecks=JSON.parse(status.sankong);
   assert.deepEqual(sankongDecks.map(d=>d.id),[430892177,430892178]);
   assert.ok(sankongDecks.every(d=>d.length>.41&&d.length<.43&&d.sections>25));
   await clickGrouped('sankong-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-sankong.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const deckBands=JSON.parse(status.bayBridgeBands);
   const contactDeck=JSON.parse(status.bayDeckContact);
   assert.equal(contactDeck.samples,1008);
   assert.ok(Number.isFinite(contactDeck.maxAfter)&&contactDeck.maxAfter<1e-8,"bridge contact exceeds rendered surface tolerance");
   console.log(label,"bay deck height comparison",contactDeck);
   assert.ok(bayArt.medianClearance>.0005&&deckBands.faces>500);
   assert.equal(deckBands.linked,4);
   assert.equal(deckBands.groundOnlyPending,4);
   assert.equal(deckBands.pendingAfterTies,0);
   const hall=harborModels.find(x=>x.id==='929277203');
   assert.ok(hall.placed&&hall.sourceVertices===12&&hall.offset===0);
   const offices=harborModels.filter(h=>h.town&&h.placed);
   assert.deepEqual(offices.map(h=>h.town),['T04','T05','T06','T11','T13','T14','T17','T19','T21','T24','T25']);
   const wallGaps=JSON.parse(status.pt27Frontages);
   assert.deepEqual(wallGaps.map(s=>s.id),["307878076","555223577"]);
   assert.ok(wallGaps.every(s=>s.spans>0&&s.minGap>s.margin&&s.illustrative));
   const highway27=gaps.routes.find(r=>r.name==="台27線");
   assert.deepEqual(gaps,combinedGeography.keys.sourceRoadGapLedger.after,'complete source-road receipt differs from the reviewed combined candidate');
   const fit27=JSON.parse(status.villageRoadFit);
   assert.deepEqual(fit27,combinedGeography.stationRoadEvidence.pt27Village.fit);
   assert.ok(fit27.radius>1.27&&fit27.radius<1.29);
   // Bound all surviving gaps individually. The east frontage is now visible.
   const limits=[[-29.01223,-29.63082,.63115],[-60.23237,-60.48334,.28911],[-85.03113,-85.47819,.45419],
    [-97.06328,-97.40199,.33891],[-103.07499,-104.44752,1.40254],
    [-111.53444,-115.05956,4.88194],[-187.78372,-187.79080,.14212],[-187.79079,-190.25553,3.24370]];
   assert.ok(highway27.pendingLength<=11.38362);
   for(const span of highway27.spans){
    const index=limits.findIndex(([south,north,max])=>span.start[1]<=south&&span.end[1]>=north&&span.length<=max);
    assert.ok(index>=0,JSON.stringify(span));limits.splice(index,1);
   }
   assert.equal(limits.length,0,'all eight remaining Highway 27 gaps must remain accounted for');
   const cityPads=stationGround.entries.filter(e=>e.name==='屏東');
   assert.equal(cityPads.length,7);
   assert.ok(cityPads.every(e=>e.geometry?.ok&&e.status!=='unresolved'));
   for(const h of [...offices,hall])assert.equal(h.height,(h.levels??2)*.013);
   const officeMenu=page.locator('#district-office-view');
   assert.equal(await officeMenu.locator('option').count(),offices.length+1);
   await officeMenu.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   const beforeHall=await viewRevision();
   await officeMenu.selectOption({label:'林邊鄉公所'});
   await waitView(beforeHall);
   await page.screenshot({path:'audit-output/screens/'+label+'-linbian-office.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const sites=JSON.parse(status.stationModels);
   const lights=JSON.parse(status.platformLights);
   assert.equal(lights.source,44081);assert.equal(lights.illustrative,true);
   assert.deepEqual(lights.rows.map(r=>[r.station,r.id]),sites.flatMap(s=>s.parts.filter(p=>p.kind==="platform").map(p=>[s.name,p.id])));
   assert.deepEqual(lights.rows.map(r=>r.count),[12,22,22,18,18,22,23,23,23]);
   assert.deepEqual(sites.map(s=>s.name),['崁頂','南州','鎮安','佳冬','加祿']);
   assert.deepEqual(sites.map(s=>s.parts.length),[2,2,2,3,3]);
   assert.ok(sites.every(s=>s.parts.every(p=>p.placed&&Math.abs(p.shift)<.081)));
   const stationParts=JSON.parse(status.fangshanModels);
   assert.deepEqual(stationParts.map(x=>x.id),['980070765','980070766','395071432']);
   assert.ok(stationParts.every(x=>x.placed&&Math.abs(x.shift)<.08));
   const waterCrossings=JSON.parse(status.crossingWater);
   assert.deepEqual(waterCrossings.map(w=>w.way),[1423877951,347958633,524135076,141910265,1055632016]);
   assert.ok(Math.abs(JSON.parse(status.wannianDeck).covered-.12755799507)<1e-8);
   assert.deepEqual(JSON.parse(status.expressways).kmBoards.map(b=>[b.id,b.km]).sort(),[[294847804,387],[294847804,388],[294847806,387],[294847806,388]]);
   for(const id of ['station-1436786010','station-530977654','station-530977645','station-530977657','station-564743107','wetland-east','pt75-level','kanding-stream','pt27-village','liucuo-span','wannian-span','n3-km388','n3-km425','jiuru-span','fangshan-station','donggang-office']){
    const before=await viewRevision();
    await clickGrouped(id+'-view');
    await waitView(before);
    const civicShot=await page.screenshot({path:'audit-output/screens/'+label+'-'+id+'.png',timeout:30000});
    if(id.startsWith('station-'))assert.equal(await page.locator('#world').getAttribute('data-platform-light-detail'),'full',id);
    if(id.startsWith('station-'))assert.equal(JSON.parse(await page.locator('#world').getAttribute('data-trunk-batch')).saved,0,id);
    if(id==='pt27-village'||id==='wannian-span'||id==='n3-km388'||id==='n3-km425')await checkRenderedMap(civicShot,id);
    await page.locator('#play-tools > summary').click();
   }
   for(const name of ['林邊交流道','竹田系統交流道']){
    const prior=await viewRevision();
    await page.locator('#expressway-junction').selectOption({label:name});
    await waitView(prior);
    const shot=await page.screenshot({path:'audit-output/screens/'+label+'-'+name+'.png',timeout:30000});
    await checkRenderedMap(shot,name);
    await page.locator('#play-tools > summary').click();
   }
   const sourceSelect=page.locator('#county-source-view');
   const values=await sourceSelect.evaluate(el=>Array.from(el.options,o=>o.value));
   assert.equal(new Set(values).size,values.length);
   assert.ok(values.includes('rail')&&values.includes('n3-rail'));
   for(const key of ['east','drain','rail','ping19','wukui']){
    await sourceSelect.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
    const prior=await viewRevision();
    await sourceSelect.selectOption('n3-'+key);
    await waitView(prior);
    assert.ok(await page.locator('#n3-crossing-legend').isVisible());
    const shot=await page.screenshot({path:'audit-output/screens/'+label+'-n3-'+key+'.png',timeout:30000});
    await checkRenderedMap(shot,key);
    await page.locator('#play-tools > summary').click();
   }
   for(const key of ["plan-station-530977645","plan-station-1436786010","plan-station-530977654","plan-station-530977657","plan-station-564743107"]){
    assert.ok(values.includes(key),key);
    await sourceSelect.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
    const prior=await viewRevision();
    await sourceSelect.selectOption(key);
    await waitView(prior);
    const plan=await page.locator('#world').evaluate(e=>JSON.parse(e.dataset.stationPlan));
    assert.equal(key,'plan-station-'+plan.parts[0][0]);
    assert.ok(Number.isFinite(plan.maxError)&&plan.maxError<1e-9);
    const legend=page.locator('#n3-crossing-legend');
    const bounds=await legend.evaluate(el=>{
     const box=el.getBoundingClientRect(),map=el.parentElement.getBoundingClientRect();
     return {width:innerWidth,right:(box.right-map.left)/map.width,center:(box.left+box.width/2-map.left)/map.width};
    });
    if(bounds.width>=900)assert.ok(bounds.right<.35);
    else assert.ok(Math.abs(bounds.center-.5)<.02);
    const caption=await legend.innerText();
    for(const [,shift] of plan.parts)assert.ok(caption.includes((shift>0?'+':'')+shift.toFixed(3)));
    console.log('station-plan',label,JSON.stringify(plan));
    assert.ok(await legend.isVisible());
    assert.match(await legend.innerText(),/最大側移 [0-9]+\.[0-9]{3} 模型單位/);
    const shot=await page.screenshot({path:'audit-output/screens/'+label+'-'+key+'.png',timeout:30000});
    await checkRenderedMap(shot,key);
    // Small, map-only previews for manual review without the full PNG archive.
    const preview=await page.evaluate(async data=>{
     const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
     const r=document.querySelector('#world > canvas').getBoundingClientRect();
     const x=Math.max(0,r.left),y=Math.max(0,r.top);
     const w=Math.min(innerWidth,r.right)-x,h=Math.min(innerHeight,r.bottom)-y;
     const scale=Math.min(520/w,490/h),canvas=document.createElement('canvas');
     canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
     const sx=img.width/innerWidth,sy=img.height/innerHeight;
     canvas.getContext('2d').drawImage(img,x*sx,y*sy,w*sx,h*sy,0,0,canvas.width,canvas.height);
     return canvas.toDataURL('image/jpeg',.83).split(',')[1];
    },shot.toString('base64'));
    for(let i=0;i<preview.length;i+=3000)console.log('plan-jpeg',key,i,preview.slice(i,i+3000));
    await page.locator('#play-tools > summary').click();
   }
   await sourceSelect.selectOption('');
   assert.ok(await page.locator('#n3-crossing-legend').isHidden());
   const beforeDeck=await viewRevision();
   await clickGrouped('bay-deck-view');
   await waitView(beforeDeck);
   await page.screenshot({path:'audit-output/screens/'+label+'-bay-deck.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const parallel=JSON.parse(status.bayParallel);
   const lagoonLane=JSON.parse(status.bayRoadSurfaces).find(r=>r.name.endsWith(' OSM 539567262'));
   assert.deepEqual(parallel.ways,[539567262,171702744]);
   assert.ok(parallel.triangles>0&&parallel.minimum>.008);
   const opposite=JSON.parse(status.bayRoadSurfaces).find(r=>r.name.endsWith(' OSM 171702744'));
   assert.ok(opposite.shownLength>9.93&&opposite.pending===0&&opposite.rejectedJoins===0);
   assert.ok(lagoonLane.shownLength>9.89&&lagoonLane.pending===0&&lagoonLane.rejectedJoins===0);
   const beforeParallel=await viewRevision();
   await clickGrouped('bay-parallel-view');
   await waitView(beforeParallel);
   await page.screenshot({path:'audit-output/screens/'+label+'-parallel.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const eastLink=JSON.parse(status.bayJunction);
   assert.equal(eastLink.way,922785993);
   assert.ok(eastLink.shown>.31&&eastLink.pending<1e-6);
   assert.ok(eastLink.heights.every(y=>Math.abs(y-.036695)<.002));
   await clickGrouped('bay-junction-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-bay-junction.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   await clickGrouped('fangshan-mouth-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangshan-mouth.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   const priorBore=await viewRevision();
   await clickGrouped('fangshan-first-view');
   await waitView(priorBore);
   await checkRenderedMap(await page.screenshot({path:'audit-output/screens/'+label+'-fangshan-first.png',timeout:30000}),'Fangshan No. 1');
   await page.locator('#play-tools > summary').click();
   const beforePortal=await viewRevision();
   await clickGrouped('fangshan-rail-view');
   await waitView(beforePortal);
   await checkRenderedMap(await page.screenshot({path:'audit-output/screens/'+label+'-fangshan-portal.png',timeout:30000}),'Fangshan No. 2');
   await page.locator('#play-tools > summary').click();
   await setDev(true);await clickGrouped('audit-reference');
   assert.equal(await page.locator('#audit-reference').getAttribute('aria-pressed'),'true');
   assert.equal(status.harborAuditHotspots,'12');
   assert.equal(status.harborAuditSource,'NLSC-TOWN-MOI-1120317-v513');
   assert.equal(Number(status.harborAuditMaxM),199.01);
   await clickGrouped('harbor-audit-reference');
   assert.equal(await page.locator('#harbor-audit-reference').getAttribute('aria-pressed'),'true');
   await clickGrouped('fangliao-harbor-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangliao-boundary.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   await clickGrouped('harbor-audit-reference');
   assert.equal(await page.locator('#harbor-audit-reference').getAttribute('aria-pressed'),'false');
   // Compare clean water, not overprinted GIS reference lines, at the same camera.
   await clickGrouped('audit-reference');
   assert.equal(await page.locator('#audit-reference').getAttribute('aria-pressed'),'false');await setDev(false);await cleanDeveloper();
   await clickGrouped('fangliao-harbor-view');
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangliao-clean.png',timeout:30000});
   // Repeat named review views with identical camera settings in later revisions.
   // A screenshot is evidence, not automatic geographic or aesthetic approval.
   const surfViews={};
   for(const [id,name] of [['pingtung-rail-view','pingtung-station-ground'],['chaozhou-rail-view','chaozhou-station-ground'],['linbian-rail-view','linbian-station-ground'],['south-corridor-view','south-corridor'],['fangliao-overpass-view','fangliao-overpass'],['neishi-mouth-view','neishi-detail'],['inner-lion-foothills-view','neishi-foothills'],['southwest-shore-view','west-coast'],['nanwan-main-view','nanwan-main'],['nanwan-swash-view','nanwan-detail'],['art-field-view','source-fields'],['art-forest-view','source-forest'],['donggang-market-view','donggang-market'],['donggang-estuary-view','donggang-estuary'],['mapped-ponds-view','mapped-ponds'],['mapped-ponds-detail-view','mapped-ponds-detail'],['baisha-coast-view','baisha-coast'],['dapeng-lagoon-view','dapeng-lagoon'],['dapeng-source-view','dapeng-official-bridge'],['offshore-admin-view','offshore-admin'],['qingzhou-swash-view','qingzhou'],['dawu-ridge-view','dawu-ridge'],['hengchun-dsm-view','hengchun-dsm'],['jialeshui-shore-view','jialeshui-source'],['donggang-mid-river-view','donggang-river'],['linbian-river-view','linbian-mouth'],['gangkou-river-view','gangkou-mouth']]){
    if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();
    const previous=await viewRevision();await clickGrouped(id);
    if(await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();
    await waitView(previous);
    if(id==='southwest-shore-view'||id==='jialeshui-shore-view'){const side=id==='southwest-shore-view'?'west':'east',frame=JSON.parse(await page.locator('#world').getAttribute('data-surf-frame'))[side];assert.equal(frame.visible,true);assert.ok(frame.activeFronts>0&&frame.activeFronts<=surf[side].fronts);assert.ok(frame.maxAlpha>.01&&frame.maxAlpha<=.760001);assert.equal(frame.vertices,surf[side].vertices);surfViews[side]=frame;recordContact('surf-'+side,frame);}
    if(id==='donggang-market-view'){const d=await page.locator('#world').evaluate(e=>({...e.dataset}));assert.equal(d.marketCloseView,'true');const labels=JSON.parse(d.coastalSceneLabels);assert.equal(labels.clean,true);assert.equal(labels.waterfront,0);assert.equal(labels.mainlandFerryMarkers,0);assert.equal(labels.market,false);const [x,z]=d.cameraFocus.split(',').map(Number),[cx,,cz]=d.cameraPosition.split(',').map(Number);assert.ok(Math.hypot(cx-x,cz-z)<3.5);}
    if(['donggang-estuary-view','mapped-ponds-view','mapped-ponds-detail-view','dapeng-lagoon-view'].includes(id)){const labels=JSON.parse(await page.locator('#world').getAttribute('data-coastal-scene-labels'));assert.equal(labels.clean,true);assert.equal(labels.waterfront,0);assert.equal(labels.mainlandFerryMarkers,0);assert.equal(labels.market,false);}
    if(id==='mapped-ponds-detail-view'){const d=await page.locator('#world').evaluate(e=>({...e.dataset})),view=JSON.parse(d.pondRecoveryView),focus=d.cameraFocus.split(',').map(Number);assert.deepEqual(view.sourceIds,[642360512,998666051]);assert.ok(Math.hypot(focus[0]-view.point[0],focus[1]-view.point[1])<.02);assert.deepEqual(JSON.parse(d.mappedPonds),pondManifest.keys.mappedPonds.after);assert.equal(JSON.parse(d.mappedPondRoadClearance).available,true);}
    const stationShot=await page.screenshot({path:'audit-output/screens/'+label+'-'+name+'.png',timeout:30000});
    if(id==='pingtung-rail-view'){
     await checkRenderedMap(stationShot,name);
     const resize=await page.evaluate(resizeProbe);
     writeFileSync('audit-output/resize-'+label+'.json',JSON.stringify(resize,null,2));
     assert.equal(resize.results.length,2);
     for(const frame of resize.results)assert.ok(frame.colors>8,'Empty Pingtung canvas on resize '+JSON.stringify(frame));
    }
   }
   if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools > summary').click();
   const previousCounty=await viewRevision();await page.locator('#art-county-view').click();
   await page.locator('#play-tools > summary').click();
   await waitView(previousCounty);const restored=JSON.parse(await page.locator('#world').getAttribute('data-coastal-scene-labels'));assert.equal(restored.clean,false);assert.equal(restored.market,true);assert.ok(restored.waterfront>0);
   const countyLight=await readLight();assertLight(countyLight,'overview',[-9,18,10]);assert.equal(countyLight.mood,'sunny');assert.equal(countyLight.fogTarget,.00032);lightingViews.overview=countyLight;recordContact('lighting-overview',countyLight);
   const trunkBatch=JSON.parse(await page.locator('#world').getAttribute('data-trunk-batch'));
   assert.ok(trunkBatch.enabled&&trunkBatch.saved>0&&trunkBatch.saved<=trunkBatch.tiles-trunkBatch.groups&&trunkBatch.maxError<=2e-6);
   await page.screenshot({path:'audit-output/screens/'+label+'-county.png',timeout:30000});
   assert.equal(await info.evaluate(e=>e.open),false);await page.screenshot({path:'audit-output/screens/'+label+'-county-clean.png',timeout:30000});
   await page.locator('#play-tools > summary').click();
   await page.locator('#art-pawn-view').click();
   await page.locator('#play-tools > summary').click();
   await page.waitForTimeout(700);
   assert.equal(await page.locator('#world').getAttribute('data-trip'),'on-foot');
   // All 33 towns, same named view in both viewport runs; on mobile retain
   // a separate full county image set for human review, not just smoke results.
   const towns=await page.locator('#town option').evaluateAll(os=>os.map(o=>({id:o.value,name:o.textContent})).filter(o=>o.id));
   assert.equal(towns.length,33);
   const townViews=[];
   for(const t of towns){
    const previous=await viewRevision();await page.locator('#town').evaluate((el,id)=>{el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));},t.id);
    await waitView(previous);
    await page.waitForFunction(name=>document.querySelector('#place')?.textContent===name,t.name,{timeout:10000});
    const focus=await page.locator('#world').getAttribute('data-camera-focus');
    const camera=await page.locator('#world').getAttribute('data-camera-position');
    assert.ok(focus&&camera);
    townViews.push({...t,focus,camera,renderedRevision:await viewRevision()});
    if(touch)await page.screenshot({path:'audit-output/screens/town-'+t.id+'.png',timeout:30000});
   }
   writeFileSync('audit-output/towns-'+label+'.json',JSON.stringify(townViews,null,2));
   assert.equal(new Set(townViews.map(x=>x.focus)).size,33);
   // Real pointer/touch movement after the existing same-view screenshots.
   const priorMotionView=await viewRevision();await page.locator('#art-pawn-view').evaluate(e=>e.click());await waitView(priorMotionView);
   const motionReceipts=[];
   for(const [mode,wardrobe] of [['walk','步行'],['wheelchair','輪椅']]){
    await setMobility(wardrobe);
    const token=label+'-'+mode;await page.locator('#world').evaluate((el,t)=>el.dataset.motionContactRequest=t,token);
    await page.waitForFunction(t=>JSON.parse(document.querySelector('#world').dataset.motionContactProbe||'{}').token===t,token,{timeout:30000});
    const probe=JSON.parse(await page.locator('#world').getAttribute('data-motion-contact-probe'));
    assert.equal(probe.mode,mode);assert.equal(probe.diagnosticOnly,true);recordContact('motionProbe-'+mode,probe);
    assert.ok(probe.targets.length>0,'no reachable visible movement target '+mode);
    const target=probe.targets[0];if(touch)await page.touchscreen.tap(target.x,target.y);else await page.mouse.click(target.x,target.y);
    await page.waitForFunction(()=>{const d=document.querySelector('#world').dataset,a=JSON.parse(d.motionContactAudit||'{}');return a.frames>=3&&a.distance>=1&&d.tapWalk==='ready';},null,{timeout:45000});
    const moving=JSON.parse(await page.locator('#world').getAttribute('data-motion-contact-audit'));recordContact('moving-'+mode,moving);
    assert.equal(moving.mode,mode);assert.equal(moving.frames,moving.supported+moving.unresolved);assert.equal(moving.unresolved,0,JSON.stringify(moving));assert.ok(moving.samples>0&&moving.frames>=3&&moving.distance>=1);assert.ok(Number.isFinite(moving.worstContactGap)&&Number.isFinite(moving.maxEnvelopeGap));assert.equal(moving.thresholdMet,moving.worstContactGap<=.004);assert.equal(moving.engineeringSurvey,false);if(mode==='walk'){assert.equal(moving.gaitFrames,moving.frames);assert.equal(moving.gaitMissing,0);assert.ok(Number.isFinite(moving.stanceWorstGap)&&Number.isFinite(moving.swingMaxGap));assert.ok(moving.stanceWorstGap<=moving.worstContactGap+1e-8&&moving.swingMaxGap<=moving.worstContactGap+1e-8);assert.equal(moving.stanceThresholdMet,moving.stanceWorstGap<=.004);}else{assert.equal(moving.gaitFrames,0);assert.equal(moving.stanceThresholdMet,false);assert.equal(moving.chairFrames,moving.frames);assert.equal(moving.chairMissing,0);assert.ok(moving.chairMaxEvaluated<=9&&moving.chairInvalid<=moving.chairEvaluated&&moving.chairBaseWorstGap>=moving.worstContactGap-1e-8);}
    motionReceipts.push(moving);await page.screenshot({path:'audit-output/screens/'+label+'-moving-'+mode+'.png',timeout:30000});
   }
   await setMobility('步行');
   assert.equal(errors.length,0,errors.join('\n'));
   results.push({label,headSha,candidate,status:'passed',diagnostics:{...status,groundContactStart:groundStart,groundContactArrival:groundArrival,wheelchairContact,restoredWalk,ecologyViews,railContact,motionReceipts,surfViews,lightingViews}});
  }catch(e){const diagnostics=await page.locator('#world').evaluate(e=>({...e.dataset})).catch(()=>({}));results.push({label,headSha,candidate,status:'failed',error:String(e),errors,diagnostics,partialContact});await page.screenshot({path:'audit-output/screens/'+label+'-failure.png',timeout:10000}).catch(()=>{});}
  checkpoint();console.log('Completed viewport: '+label+' '+results.at(-1)?.status);
  await context.close();
 }
}finally{checkpoint();await browser.close();console.log(JSON.stringify(results));}
if(results.length!==devices.length||new Set(results.map(r=>r.label)).size!==devices.length||!devices.every(([label])=>results.some(r=>r.label===label&&r.status==='passed')))process.exitCode=1;
