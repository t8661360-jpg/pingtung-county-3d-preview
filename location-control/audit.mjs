import {readFileSync,writeFileSync,appendFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {toLL,meters,distLine,auditPoint,auditLighthouseWorld} from './geometry.mjs';
const root=resolve(process.argv[2]??'candidate');
const refs=JSON.parse(readFileSync(new URL('./references.json',import.meta.url),'utf8'));
const candidate=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(process.env.CANDIDATE&&candidate!==process.env.CANDIDATE)throw Error('candidate mismatch');
const load=name=>import(pathToFileURL(resolve(root,'scenic-v30',name)).href);
const g=await load('county-geography.js'),places=await load('v541-place-model.js'),market=await load('donggang-market-reference.js'),bay=await load('dapeng-lagoon-model.js');
const points=[],lines=[],runtime=[];
const add=(category,name,expected,actual,threshold,extra={})=>points.push({category,name,...auditPoint(expected,actual,threshold),...extra});
for(const [name,p] of Object.entries(refs.stations)){
 const matches=g.railwayStations.filter(s=>s.name===name);
 add('station-marker',name,p,matches.length===1?toLL(matches[0].point):null,name==='南州'?60:30,{source:name==='南州'?'NLSC EMAP digitized':'NLSC/TRA 1151110',matchCount:matches.length});
}
for(const [id,name,town,p,source] of refs.sights){const a=g.modelSights.find(x=>x.name===name);add('landmark-reference',name,p,a?toLL(a.point):null,30,{id,town,source});}
for(const [id,name,town,p,source] of refs.places){const a=places.PLACES.find(x=>x.id===id);add('place-reference',name,p,a?.at??null,30,{id,town,source});}
add('market-reference',market.HUAQIAO_MARKET.name,refs.market,market.HUAQIAO_MARKET.at,30,{source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=256'});
const rail=[g.railwayPoints.map(toLL)];
for(const [name,p] of Object.entries(refs.railAnchors)){const m=distLine(p,rail);lines.push({category:'rail-anchor',name,reference:p,offsetM:Number.isFinite(m)?Math.round(m*100)/100:null,thresholdM:60,status:Number.isFinite(m)&&m<=60?'within-review-threshold':'review-required'});}
const deck=bay.dapengLagoon(g.geo).deck.map(toLL),bridgeDistance=distLine(refs.bridge,[deck]);
lines.push({category:'bridge-source-point',name:'大鵬灣跨海大橋',reference:refs.bridge,offsetM:Math.round(bridgeDistance*100)/100,thresholdM:75,status:bridgeDistance<=75?'within-review-threshold':'review-required',note:'Official tourist point versus model bridge centerline, not surveyed deck endpoints or bridge elevation.'});
for(const road of g.modelRoads){
 const number=Number(road.name.match(/^台(\d+)線/)?.[1]),source=refs.roadParts[number];
 if(!source){lines.push({category:'road',name:road.name,status:'source-missing'});continue;}
 const actual=road.points.map(toLL);
 if(actual.some(x=>!x)||actual.length<2){lines.push({category:'road',name:road.name,status:'missing'});continue;}
 const threshold=80;let checked=0,over=0,max=0;const discrepancies=[];
 for(let i=1;i<actual.length;i++){const a=actual[i-1],b=actual[i],n=Math.max(1,Math.ceil(meters(a,b)/60));for(let k=0;k<=n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],m=distLine(p,source);checked++;max=Math.max(max,m);if(m>threshold){over++;if(discrepancies.length<50)discrepancies.push({point:p,offsetM:Math.round(m*100)/100});}}}
 lines.push({category:'road',name:road.name,samples:checked,overThreshold:over,maxOffsetM:Number.isFinite(max)?Math.round(max*100)/100:null,thresholdM:threshold,discrepancies,status:over?'review-required':'within-review-threshold',note:'Model-to-source only, clipped archived route components; no claim of full route coverage, engineering elevation or all county roads.'});
}
const receiptPath=process.env.LOCATION_BROWSER_JSON,receipt=receiptPath&&existsSync(receiptPath)?JSON.parse(readFileSync(receiptPath,'utf8')):[];
const sceneRefs=[...refs.places,...refs.sights.filter(x=>['eluanbi','donglong'].includes(x[0]))];
for(const label of ['desktop','mobile']){
 const scene=Array.isArray(receipt)?receipt.find(r=>r.label===label&&r.status==='passed'):null;
 let entries=[];try{entries=JSON.parse(scene?.diagnostics?.v541Places??'[]');if(!Array.isArray(entries))entries=[];}catch{}
 for(const [id,name,town,ref,source] of sceneRefs){const e=entries.find(x=>x.id===id&&x.placed===true);runtime.push({category:'browser-placement-receipt',viewport:label,id,name,town,source,...auditPoint(ref,e?toLL(e.point):null,75),note:'Runtime reported placed model anchor, not measured individual mesh vertices; label-only or missing model is not pass.'});if(id==='eluanbi')runtime.push({category:'browser-actual-plinth-receipt',viewport:label,id,name,town,source,...auditLighthouseWorld(ref,scene?.diagnostics),note:'Independent reconstruction of the actual plinth horizontal center from four bottom vertices, plus geometry and support evidence. Model scale is illustrative.'});}
}
const all=[...points,...lines,...runtime],issueCount=all.filter(x=>x.status!=='within-review-threshold').length;
const report={candidate,referenceCommit:refs.sourceCommit,referenceNotes:refs.sourceNotes,referenceUpdates:refs.referenceUpdates??{},reviewThresholds:'Internal approximate metre thresholds for detecting suspect horizontal offsets, not engineering or surveying tolerances.',status:issueCount?'review-required':'sampled-checks-within-threshold',points,lines,runtime,issueCount,coveragePending:['county roads and local roads without independent archived geometry','full track alignment and actual station mesh world positions','all actual building footprints, labels and meshes','all bridges, terrain heights and grade-separated crossings','rivers, coast, beaches, aquaculture, landmarks without independent source anchors','complete 33-town geographic and visual review'],limits:'Automatic checks cover recorded reference points, selected transport paths and available runtime placement receipts only. Never certify countywide positional correctness from this report. No automatic geographic relocation or invented coordinates.'};
mkdirSync('location-audit-output',{recursive:true});writeFileSync('location-audit-output/location-report.json',JSON.stringify(report,null,2));
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'ready='+String(issueCount===0)+'\n');
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## 地物位置巡檢\n候選：'+candidate+'\n\n點位 '+points.length+'，線位 '+lines.length+'，渲染收據 '+runtime.length+'；待複核 '+issueCount+'。\n\n僅檢核已有來源與收據的範圍；未有來源的縣鄉道、建物、橋梁及完整地景仍須逐項補查。\n');
console.log(JSON.stringify({candidate,points:points.length,lines:lines.length,runtime:runtime.length,issueCount,issues:all.filter(x=>x.status!=='within-review-threshold').map(({name,status,offsetM,maxOffsetM,viewport})=>({name,status,offsetM,maxOffsetM,viewport}))},null,2));
