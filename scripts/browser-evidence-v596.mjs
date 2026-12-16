import assert from 'node:assert/strict';

export const BROWSER_DEVICES = [
 ['desktop', {width:1440,height:900}, false],
 ['mobile', {width:390,height:844}, true]
];
// Existing full browser suite at 9a64af3: every view remains required in each
// independent device job. Mobile also retains all 33 township screenshots.
export const REQUIRED_SCREEN_SUFFIXES = [
 "baisha-coast.png",
 "bay-cycle.png",
 "bay-deck.png",
 "plan-station-530977645.png","plan-station-1436786010.png","plan-station-530977654.png","plan-station-530977657.png","plan-station-564743107.png",
 "n3-east.png","n3-drain.png","n3-rail.png","n3-ping19.png","n3-wukui.png",
 "bay-junction.png",
 "chaozhou-station-ground.png",
 "county-clean.png",
 "county.png",
 "dapeng-lagoon.png",
 "dapeng-official-bridge.png",
 "dawu-ridge.png",
 "donggang-estuary.png",
 "donggang-market.png",
 "donggang-office.png",
 "donggang-river.png",
 "ecology-green-turtle.png",
 "ecology-grey-faced-buzzard.png",
 "ecology-sika-deer.png",
 "fangliao-boundary.png",
 "fangliao-clean.png",
 "fangliao-overpass.png",
 "fangshan-first.png",
 "fangshan-mouth.png",
 "fangshan-portal.png",
 "fangshan-station.png",
 "gangkou-mouth.png",
 "ground-arrival.png",
 "ground-start.png",
 "hengchun-dsm.png",
 "intake-access.png",
 "intake.png",
 "jialeshui-source.png",
 "jiuru-span.png",
 "kanding-stream.png",
 "lighting-mist.png",
 "lighting-sunny.png",
 "lighting-sunset.png",
 "linbian-mouth.png",
 "linbian-office.png",
 "linbian-pump.png",
 "linbian-station-ground.png",
 "liucuo-span.png",
 "wannian-span.png",
 "n3-km388.png",
 "n3-km425.png",
 "pt27-village.png",
 "mapped-ponds.png",
 "mapped-ponds-detail.png",
 "moving-walk.png",
 "moving-wheelchair.png",
 "nanwan-detail.png",
 "nanwan-main.png",
 "neishi-detail.png",
 "neishi-foothills.png",
 "offshore-admin.png",
 "parallel.png",
 "pengwan-first.png",
 "pengwan-ringEast.png",
 "pengwan-sixth.png",
 "pingtung-station-ground.png",
 "pt75-level.png",
 "qa-offshore.png",
 "qingzhou.png",
 "rail-wheel-check.png",
 "sankong.png",
 "source-fields.png",
 "source-forest.png",
 "south-corridor.png",
 "south.png",
 "station-1436786010.png",
 "station-530977645.png",
 "station-530977654.png",
 "station-530977657.png",
 "station-564743107.png",
 "v542-landmark.png",
 "west-coast.png",
 "wetland-east.png",
 "wetland-paths.png",
 "wetland-walk.png",
 "wheelchair-ground.png",
 "yingxia.png",
 "林邊交流道.png",
 "竹田系統交流道.png"
];

export function selectedBrowserDevices(value='both'){
 assert.ok(['both','desktop','mobile'].includes(value),'BROWSER_DEVICE must be both, desktop or mobile');
 return BROWSER_DEVICES.filter(([name])=>value==='both'||value===name);
}

export function validateBrowserPartition({manifest,results,screens},device,expectedSha){
 assert.match(expectedSha,/^[a-f0-9]{40}$/,'expected checkout SHA is required');
 assert.equal(manifest.schema,'v596-browser-partition-1');
 assert.equal(manifest.headSha,expectedSha,'browser source does not match summary checkout');
 assert.equal(manifest.cleanCheckout,true,'browser checkout contains uncommitted changes');
 assert.deepEqual(manifest.devices,[device],'one exact device is required per partition');
 assert.equal(manifest.complete,true,'browser device did not finish');
 assert.equal(results.length,1,'partition must contain one result');
 const result=results[0];
 assert.equal(result.label,device);assert.equal(result.headSha,expectedSha);
 assert.equal(result.status,'passed');assert.deepEqual(result.candidate,manifest.candidate);
 assert.equal(new Set(screens).size,screens.length,'duplicate screenshot path');
 assert.deepEqual([...manifest.screens].sort(),[...screens].sort(),'screenshot manifest differs from archive');
 const required=REQUIRED_SCREEN_SUFFIXES.map(name=>device+'-'+name);
 if(device==='mobile')for(let i=1;i<=33;i++)required.push('town-T'+String(i).padStart(2,'0')+'.png');
 for(const name of screens)assert.ok(!name.includes('/')&&!name.includes('\\')&&name.endsWith('.png'),'invalid screenshot name');
 for(const name of required)assert.ok(screens.includes(name),'missing required screenshot '+name);
 return {device,headSha:expectedSha,candidate:manifest.candidate,screenshotCount:screens.length,requiredScreenshots:required.length,result};
}

export function aggregateBrowserPartitions(partitions,expectedSha){
 assert.equal(partitions.length,2,'desktop and mobile partitions are both required');
 const byDevice=new Map();
 for(const partition of partitions){
  const device=partition.manifest.devices[0];
  assert.ok(['desktop','mobile'].includes(device),'unknown device');
  assert.ok(!byDevice.has(device),'duplicate device partition');
  byDevice.set(device,validateBrowserPartition(partition,device,expectedSha));
 }
 assert.ok(byDevice.has('desktop')&&byDevice.has('mobile'),'missing browser device');
 const desktop=byDevice.get('desktop'),mobile=byDevice.get('mobile');
 assert.deepEqual(desktop.candidate,mobile.candidate,'candidate identity differs between devices');
 return {schema:'v596-browser-combined-1',headSha:expectedSha,candidate:desktop.candidate,complete:true,status:'passed',devices:['desktop','mobile'],screenshotCount:desktop.screenshotCount+mobile.screenshotCount,partitions:[desktop,mobile].map(({result,...receipt})=>receipt),results:[desktop.result,mobile.result]};
}
