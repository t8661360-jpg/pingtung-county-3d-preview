import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('audit-output/screens',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const results=[];
try{
 for(const [label,viewport,touch] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]){
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
   await page.goto('http://127.0.0.1:8765/?v=v540',{waitUntil:'domcontentloaded',timeout:30000});
   await page.waitForFunction(()=>['ready','unavailable'].includes(document.querySelector('#world')?.dataset.previewStatus),null,{timeout:150000});
   const status=await page.locator('#world').evaluate(e=>({...e.dataset}));
   assert.equal(status.previewStatus,'ready');
   assert.equal(status.hillsideRail,'source-aligned');
   assert.equal(status.transportWidthRevision,'v537-fixed-cross-sections');
   assert.equal(status.reliefSeamRevision,'v536-retained-coarse-edge-hengchun');const hs=JSON.parse(status.hengchunDsm);assert.equal(hs.cells,3000);assert.ok(hs.faces>0,JSON.stringify(hs));assert.equal(hs.sha256,'c6e957617efc58468a924156684114c836320b0e0d6f40356ec56f36a79d745b');
   assert.equal(status.roadVisualScale,'0.15');const style=JSON.parse(status.transportScale);assert.equal(style.railScale,.10);
   const trackWidth=JSON.parse(status.railWidthAudit);assert.ok(trackWidth.segments>0&&trackWidth.unresolved===0&&trackWidth.joins>0,JSON.stringify(trackWidth));assert.ok(Math.abs(trackWidth.minGauge-style.railGauge)<1e-9&&Math.abs(trackWidth.maxGauge-style.railGauge)<1e-9);assert.ok(Math.abs(trackWidth.minBallast-style.railBallastFull)<1e-9&&Math.abs(trackWidth.maxBallast-style.railBallastFull)<1e-9);
   assert.equal(status.fangliaoRoadSurface,'shared-ribbon');
   const roadAudit=JSON.parse(status.roadRibbonAudit);assert.ok(roadAudit.length>=4);assert.ok(roadAudit.every(x=>x.omitted===0&&x.width.invalid===0&&Math.abs(x.width.min-style.roadFull)<1e-8&&Math.abs(x.width.max-style.roadFull)<1e-8),JSON.stringify(roadAudit));
   const plotAudit=JSON.parse(status.plotWaterAudit);assert.ok(plotAudit.accepted>=12);assert.equal(plotAudit.unsafe,0);
   const neishi=JSON.parse(status.neishiRailBridge);assert.equal(neishi.active,true);assert.ok(neishi.sourceGap<.025&&neishi.waterGap<.025);assert.ok(neishi.rise>.28);
   assert.ok(await page.locator('#build-version').isVisible());
   assert.equal(status.waterfrontRevision,'v530-connected-outlet');const wf=JSON.parse(status.waterfrontGeometry);assert.equal(wf.bridges,5);assert.equal(wf.piers,2);assert.equal(wf.breakwaters,3);assert.equal(wf.market,9);assert.ok(wf.coast>140);assert.ok(wf.lagoonSlopeEdges>0);assert.ok(wf.lagoonFallbackEdges>=0);
   const displayDatum=JSON.parse(status.coastalDisplayDatum);assert.equal(displayDatum.factor,.12);assert.ok(Math.abs(displayDatum.displaySeaY+.0876)<1e-8);assert.ok(displayDatum.materials>10);assert.equal(displayDatum.unsupported,0,JSON.stringify(displayDatum));assert.ok(displayDatum.explicitWaterShaders>=2,JSON.stringify(displayDatum));
   assert.equal(status.shoreBaseRevision,'source-outline-no-seaward-bevel');const es=JSON.parse(status.gangkouEstuary);assert.ok(es.shoreDistance>0&&es.cutVertices>0,JSON.stringify(es));
   assert.equal(status.marketReference,'120.44256,22.467916');
   assert.equal(JSON.parse(status.northRoadApproaches).length,2);
   assert.ok(Object.keys(JSON.parse(status.fittedBeachSections)).length===4);
   const nw=JSON.parse(status.nanwanMainShore);assert.ok(nw.sections>=40&&nw.anchorOffset<.04,JSON.stringify(nw));
   assert.equal(await page.locator('#town option').count(),33);
   assert.ok(Number(status.mainlandRidgeTriangles)>0);
   assert.ok(Number(status.railSleepers)>0);
   assert.equal(Number(status.railReferenceDeviation),0);
   if(touch){if(!await page.locator('body').evaluate(e=>e.classList.contains('preview-playing')))await page.locator('#start-preview').click();await page.waitForFunction(()=>document.body.classList.contains('preview-playing'));}
   const primary=JSON.parse(status.primaryRoadReferences);assert.deepEqual(primary.map(r=>r.route),[1,17,26]);assert.equal(primary.reduce((n,r)=>n+r.sourceEdges,0),1677);
   const anchors=JSON.parse(status.townshipAnchors);assert.equal(anchors.length,33);assert.equal(new Set(anchors.map(v=>v.id)).size,33);
   await page.locator('#play-tools summary').click();await page.locator('#tai24-reference').click();assert.equal(await page.locator('#tai24-reference').getAttribute('aria-pressed'),'true');await page.locator('#tai24-reference').click();
   await page.locator('#town').selectOption('T04');await page.waitForFunction(()=>document.querySelector('#place')?.textContent==='恆春鎮');
   const before=await page.locator('#world').getAttribute('data-playtest-position');assert.ok(await page.locator('#teleport-to-view').isEnabled());
   await page.locator('#play-tools summary').click();await page.locator('#teleport-to-view').click();
   await page.waitForFunction(()=>Boolean(document.querySelector('#world').dataset.teleportResult));
   const arrival=JSON.parse(await page.locator('#world').getAttribute('data-teleport-result'));assert.equal(arrival.town,'T04');assert.equal(arrival.land,'main');await page.waitForFunction(old=>document.querySelector('#world').dataset.playtestPosition!==old,before);
   await page.locator('#play-tools summary').click();await page.locator('#offshore-admin-view').click();await page.waitForFunction(()=>document.querySelector('#teleport-to-view')?.disabled===true);
   await page.locator('#play-tools summary').click();await page.locator('#south-corridor-view').click();await page.waitForTimeout(800);
   await page.waitForFunction(()=>document.querySelector('#world').dataset.qaPins==='44',null,{timeout:30000});
   const qa=page.locator('#county-qa-panel');await qa.locator('[data-toggle]').click();assert.equal(await qa.locator('[data-pin]').count(),44);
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
   if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools summary').click();
   await page.locator('#south-corridor-view').click();await page.waitForTimeout(800);
   await page.screenshot({path:'audit-output/screens/'+label+'-south.png',timeout:30000});
   assert.equal(status.coastalArtRevision,'v515-continuous-portal-liner');
   assert.equal(status.fangliaoMaskRevision,'v519-shared-basin-and-base-sea-cut');
   assert.deepEqual([status.fangliaoPlainMasks,status.fangliaoReliefMasks,status.fangliaoBaseMasks,status.fangliaoContextMasks],['1','2','3','2']);
   assert.ok(Number(status.fangliaoFishingBoats)>=4,'retain fishing vessels');
   assert.equal(Number(status.connectedLandmasses),2);
   assert.equal(Number(status.originalVenueCount),12,JSON.stringify(JSON.parse(status.venueLayouts)));
   assert.ok(JSON.parse(status.venueLayouts).every(v=>v.status==='placed'));
   assert.equal(JSON.parse(status.tai24Source).points,262);
   assert.equal(status.landcoverSource,'ESA-WorldCover-2021-v200');const cover=JSON.parse(status.coverScenery);assert.ok(cover.fields>25&&cover.trees>100&&cover.buildings>25,JSON.stringify(cover));
   const roadSources=JSON.parse(status.sourceRoadSurfaces);assert.equal(roadSources.length,4);assert.ok(roadSources.every(r=>r.shown>0));assert.ok(!roadSources.some(r=>r.name==='台88線'));const extra=JSON.parse(status.extraProvincial);assert.deepEqual(extra.map(r=>r.points),[30,87,27]);assert.ok(extra.every(r=>r.maxSampleDeviationM<12));
   assert.equal(JSON.parse(status.dapengOutlet).bridgeVertices,30);
   const off=JSON.parse(status.offshoreAdmin);assert.equal(off.count,8);assert.equal(off.mode,'administrative-reference-only');assert.equal(off.hotspotSamples,30);
   assert.deepEqual(JSON.parse(status.dapengBridgeReference).point,[120.45483,22.4492]);
   assert.ok(Number(status.fangshanLandTriangles)>0);
   assert.equal(status.countyFerryArt,'rail-and-bridge-lights');
   assert.equal(status.landscapeMode,'geographic-review');
   const portal=JSON.parse(status.portalArt);
   const {opening,crown,scale,coverDepth,linerStart,linerEnd,linerSections}=portal;
   assert.ok([opening,crown,scale,coverDepth,linerStart,linerEnd,linerSections].every(Number.isFinite),'portal geometry diagnostics are finite');
   assert.ok(scale>0&&scale<=1);
   const halfTrain=.55*scale,trainTop=(2.05*1.015+.26)*scale;
   assert.ok(halfTrain<opening*.98,'scaled train fits inner sleeve width');
   const clearanceAtEdge=(.94+(crown-.94)*Math.sqrt(1-(halfTrain/(opening*.98))**2))*.99;
   assert.ok(trainTop<clearanceAtEdge,'nominal scaled train envelope fits inner arch at its outer edge');
   assert.ok(Math.abs(linerStart-(coverDepth+.12))<1e-9,'liner starts at rear of arch');
   assert.ok(linerEnd>linerStart+2.5&&Number.isInteger(linerSections)&&linerSections>=7,'continuous sleeve section coverage');
   // Nominal model dimensions are not a mesh occlusion or survey test;
   // keep the same screenshot views for visual review.
   await page.locator('#play-tools summary').click();
   await page.locator('#fangshan-rail-view').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangshan-portal.png',timeout:30000});
   await page.locator('#play-tools summary').click();
   await page.locator('#audit-reference').click();
   assert.equal(await page.locator('#audit-reference').getAttribute('aria-pressed'),'true');
   assert.equal(status.harborAuditHotspots,'12');
   assert.equal(status.harborAuditSource,'NLSC-TOWN-MOI-1120317-v513');
   assert.equal(Number(status.harborAuditMaxM),199.01);
   await page.locator('#harbor-audit-reference').click();
   assert.equal(await page.locator('#harbor-audit-reference').getAttribute('aria-pressed'),'true');
   await page.locator('#fangliao-harbor-view').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangliao-boundary.png',timeout:30000});
   await page.locator('#play-tools summary').click();
   await page.locator('#harbor-audit-reference').click();
   assert.equal(await page.locator('#harbor-audit-reference').getAttribute('aria-pressed'),'false');
   // Compare clean water, not overprinted GIS reference lines, at the same camera.
   await page.locator('#audit-reference').click();
   assert.equal(await page.locator('#audit-reference').getAttribute('aria-pressed'),'false');
   await page.locator('#fangliao-harbor-view').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangliao-clean.png',timeout:30000});
   // Repeat named review views with identical camera settings in later revisions.
   // A screenshot is evidence, not automatic geographic or aesthetic approval.
   for(const [id,name] of [['south-corridor-view','south-corridor'],['fangliao-overpass-view','fangliao-overpass'],['neishi-mouth-view','neishi-detail'],['inner-lion-foothills-view','neishi-foothills'],['southwest-shore-view','west-coast'],['nanwan-main-view','nanwan-main'],['nanwan-swash-view','nanwan-detail'],['art-field-view','source-fields'],['art-forest-view','source-forest'],['donggang-market-view','donggang-market'],['donggang-estuary-view','donggang-estuary'],['baisha-coast-view','baisha-coast'],['dapeng-lagoon-view','dapeng-lagoon'],['dapeng-source-view','dapeng-official-bridge'],['offshore-admin-view','offshore-admin'],['qingzhou-swash-view','qingzhou'],['dawu-ridge-view','dawu-ridge'],['hengchun-dsm-view','hengchun-dsm'],['jialeshui-shore-view','jialeshui-source'],['donggang-mid-river-view','donggang-river'],['linbian-river-view','linbian-mouth'],['gangkou-river-view','gangkou-mouth']]){
    if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools summary').click();
    await page.locator('#'+id).click();
    if(await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools summary').click();
    await page.waitForTimeout(800);
    await page.screenshot({path:'audit-output/screens/'+label+'-'+name+'.png',timeout:30000});
   }
   if(!await page.locator('#play-tools').evaluate(e=>e.open))await page.locator('#play-tools summary').click();
   await page.locator('#art-county-view').click();
   await page.locator('#play-tools summary').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-county.png',timeout:30000});
   await page.locator('#play-tools summary').click();
   await page.locator('#art-pawn-view').click();
   await page.locator('#play-tools summary').click();
   await page.waitForTimeout(700);
   assert.equal(await page.locator('#world').getAttribute('data-trip'),'on-foot');
   // All 33 towns, same named view in both viewport runs; on mobile retain
   // a separate full county image set for human review, not just smoke results.
   const towns=await page.locator('#town option').evaluateAll(os=>os.map(o=>({id:o.value,name:o.textContent})).filter(o=>o.id));
   assert.equal(towns.length,33);
   const townViews=[];
   for(const t of towns){
    await page.locator('#town').evaluate((el,id)=>{el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));},t.id);
    await page.waitForFunction(name=>document.querySelector('#place')?.textContent===name,t.name,{timeout:10000});
    const focus=await page.locator('#world').getAttribute('data-camera-focus');
    const camera=await page.locator('#world').getAttribute('data-camera-position');
    assert.ok(focus&&camera);
    townViews.push({...t,focus,camera});
    if(touch)await page.screenshot({path:'audit-output/screens/town-'+t.id+'.png',timeout:30000});
   }
   writeFileSync('audit-output/towns-'+label+'.json',JSON.stringify(townViews,null,2));
   assert.equal(new Set(townViews.map(x=>x.focus)).size,33);
   assert.equal(errors.length,0,errors.join('\n'));
   results.push({label,status:'passed',diagnostics:status});
  }catch(e){const diagnostics=await page.locator('#world').evaluate(e=>({...e.dataset})).catch(()=>({}));results.push({label,status:'failed',error:String(e),errors,diagnostics});await page.screenshot({path:'audit-output/screens/'+label+'-failure.png',timeout:10000}).catch(()=>{});}
  await context.close();
 }
}finally{await browser.close();writeFileSync('audit-output/browser.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}
if(results.some(r=>r.status!=='passed'))process.exitCode=1;
