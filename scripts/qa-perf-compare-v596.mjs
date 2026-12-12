import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
mkdirSync('perf-review-output',{recursive:true});
const output='perf-review-output',browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const views=[['default',null],['county-overview','overview'],['pingtung-station','pingtung-rail-view'],['donggang-estuary','donggang-estuary-view'],['dapeng-lagoon','dapeng-lagoon-view'],['fangliao-station','fangliao-station-view'],['south-rail','south-corridor-view']];
const viewports=[{width:1280,height:800},{width:390,height:844}];
const result={status:'incomplete',base:'3543aaec3eef5cf78ff7ad1fea2ff16e70a616bd',renderer:'headless SwiftShader, NOT physical phone FPS',samples:[],comparisons:[],failures:[]};
try{
 for(const viewport of viewports)for(const variant of ['baseline','candidate']){
  const context=await browser.newContext({viewport,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
   await page.goto('http://127.0.0.1:8765/'+variant+'/?mode=qa&perfProfile=1&perfOptimize='+(variant==='candidate'?'1':'0'),{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#world')?.dataset.previewStatus==='ready',null,{timeout:180000});
   for(const [view,id] of views){
    if(id){const before=await page.locator('#world').getAttribute('data-camera-request');await page.locator('#'+id).evaluate(e=>e.click());
     await page.waitForFunction(n=>{const d=document.querySelector('#world').dataset;return Number(d.cameraRequest)>n&&d.cameraRendered===d.cameraRequest&&Number(d.cameraSettleError)<=.02;},Number(before),{timeout:90000});}
    await page.locator('#world').evaluate(e=>{delete e.dataset.renderPerformance;});
    await page.locator('#county-qa-isolation [data-tier="LOW_MOBILE"]').evaluate(e=>e.click());
    await page.waitForFunction(()=>{const d=document.querySelector('#world').dataset,p=JSON.parse(d.renderPerformance||'null');return p?.samples>=30&&p.manual&&p.tier==='LOW_MOBILE'&&p.scene==='county'&&p.context==='active';},null,{timeout:180000});
    const frames=[];
    for(let i=0;i<3;i++){
     const snap=await page.locator('#world').evaluate(e=>({perf:JSON.parse(e.dataset.renderPerformance),focus:e.dataset.cameraFocus,position:e.dataset.cameraPosition,profile:JSON.parse(e.dataset.renderLayerProfile||'null')}));
     frames.push(snap);if(i<2)await page.waitForTimeout(1100);
    }
    const metadata=await page.locator('#world').evaluate(e=>{const d=e.dataset;return {staticReceipt:JSON.parse(d.staticRenderReceipt||'null'),stationGroundAudit:d.stationGroundAudit,sourceRoadGapLedger:d.sourceRoadGapLedger,venueLayouts:d.venueLayouts,harborSourceBuildings:d.harborSourceBuildings,mappedPonds:d.mappedPonds,lighthousePlacement:d.lighthousePlacement};});
    const screenshot=variant+'-'+viewport.width+'-'+view+'.png';await page.screenshot({path:output+'/'+screenshot,timeout:60000});
    result.samples.push({variant,viewport,view,frames,metadata,screenshot,errors:[...errors]});
    writeFileSync(output+'/comparison.json',JSON.stringify(result,null,2));
   }
   assert.equal(errors.length,0,errors.join('\n'));
  }catch(e){result.failures.push({variant,viewport,error:String(e)});}
  finally{await context.close();}
 }
 const keys=['stationGroundAudit','sourceRoadGapLedger','venueLayouts','harborSourceBuildings','mappedPonds','lighthousePlacement'];
 for(const c of result.samples.filter(x=>x.variant==='candidate')){
  const b=result.samples.find(x=>x.variant==='baseline'&&x.viewport.width===c.viewport.width&&x.view===c.view);
  if(!b){result.failures.push({view:c.view,error:'missing paired baseline'});continue;}
  const worst=(r,k)=>Math.max(...r.frames.map(f=>f.perf[k]));
  const bc=worst(b,'drawCalls'),cc=worst(c,'drawCalls'),bt=worst(b,'triangles'),ct=worst(c,'triangles');
  const comparable=c.frames.every((f,i)=>f.focus===b.frames[i].focus&&f.position===b.frames[i].position&&f.perf.viewportDpr===b.frames[i].perf.viewportDpr&&f.perf.tier===b.frames[i].perf.tier);
  const geography=keys.every(k=>c.metadata[k]===b.metadata[k]);
  const receipt=c.metadata.staticReceipt;
  const pass=comparable&&geography&&receipt?.enabled&&receipt.removedDrawObjects>0&&receipt.maxVertexError<=2e-6&&receipt.maxNormalError<=2e-6&&cc<=45&&ct<=bt&&c.errors.length===0&&b.errors.length===0;
  result.comparisons.push({viewport:c.viewport,view:c.view,baseline:{calls:bc,triangles:bt,fps:b.frames.at(-1).perf.fps,p95:b.frames.at(-1).perf.p95FrameMs},candidate:{calls:cc,triangles:ct,fps:c.frames.at(-1).perf.fps,p95:c.frames.at(-1).perf.p95FrameMs},drawCallReduction:1-cc/bc,comparable,geography,drawCallTarget:45,pass});
 }
 result.status=result.comparisons.length===viewports.length*views.length&&result.comparisons.every(x=>x.pass)&&result.failures.length===0?'software-budget-passed':'not-accepted';
}finally{await browser.close();writeFileSync(output+'/comparison.json',JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,comparisons:result.comparisons,failures:result.failures}));}
if(result.status!=='software-budget-passed')process.exitCode=1;
