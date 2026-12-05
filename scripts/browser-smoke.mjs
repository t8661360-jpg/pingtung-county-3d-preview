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
   await page.goto('http://127.0.0.1:8765/?v=v54',{waitUntil:'domcontentloaded',timeout:30000});
   await page.waitForFunction(()=>['ready','unavailable'].includes(document.querySelector('#world')?.dataset.previewStatus),null,{timeout:150000});
   const status=await page.locator('#world').evaluate(e=>({...e.dataset}));
   assert.equal(status.previewStatus,'ready');
   assert.equal(status.hillsideRail,'source-aligned');
   assert.equal(await page.locator('#town option').count(),33);
   assert.ok(Number(status.mainlandRidgeTriangles)>0);
   assert.ok(Number(status.railSleepers)>0);
   assert.equal(Number(status.railReferenceDeviation),0);
   if(touch){if(!await page.locator('body').evaluate(e=>e.classList.contains('preview-playing')))await page.locator('#start-preview').click();await page.waitForFunction(()=>document.body.classList.contains('preview-playing'));}
   await page.screenshot({path:'audit-output/screens/'+label+'-south.png',timeout:30000});
   assert.equal(status.coastalArtRevision,'v510-recessed-concrete-portal');
   const portal=JSON.parse(status.portalArt);
   assert.ok(portal.opening>.55*portal.scale&&portal.crown>(2.05*1.015+.26)*portal.scale,'scaled train envelope clears illustrated bore');
   await page.locator('#play-tools summary').click();
   await page.locator('#fangshan-rail-view').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-fangshan-portal.png',timeout:30000});
   await page.locator('#play-tools summary').click();
   await page.locator('#audit-reference').click();
   assert.equal(await page.locator('#audit-reference').getAttribute('aria-pressed'),'true');
   await page.locator('#art-county-view').click();
   await page.locator('#play-tools summary').click();
   await page.waitForTimeout(1200);
   await page.screenshot({path:'audit-output/screens/'+label+'-county.png',timeout:30000});
   await page.locator('#play-tools summary').click();
   await page.locator('#art-pawn-view').click();
   await page.locator('#play-tools summary').click();
   await page.waitForTimeout(700);
   assert.equal(await page.locator('#world').getAttribute('data-trip'),'on-foot');
   assert.equal(errors.length,0,errors.join('\n'));
   results.push({label,status:'passed',diagnostics:status});
  }catch(e){results.push({label,status:'failed',error:String(e),errors});await page.screenshot({path:'audit-output/screens/'+label+'-failure.png',timeout:10000}).catch(()=>{});}
  await context.close();
 }
}finally{await browser.close();writeFileSync('audit-output/browser.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}
if(results.some(r=>r.status!=='passed'))process.exitCode=1;
