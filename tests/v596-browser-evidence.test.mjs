import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedBrowserDevices,REQUIRED_SCREEN_SUFFIXES,aggregateBrowserPartitions} from '../scripts/browser-evidence-v596.mjs';

const sha='9a64af3ad9102fb05a3d0e2acf5b60886dc8e4c9';
function fixture(device){
 const screens=REQUIRED_SCREEN_SUFFIXES.map(name=>device+'-'+name);
 if(device==='mobile')for(let i=1;i<=33;i++)screens.push('town-T'+String(i).padStart(2,'0')+'.png');
 const candidate={token:'v596-native',hud:'V5.96 交通與地景候選'};
 return {manifest:{schema:'v596-browser-partition-1',headSha:sha,cleanCheckout:true,candidate,devices:[device],complete:true,screens:[...screens]},results:[{label:device,headSha:sha,candidate,status:'passed'}],screens};
}
test('both partitions retain all 189 existing screenshots plus twelve N3, ten station views and four Highway 27 views',()=>{
 assert.deepEqual(selectedBrowserDevices().map(d=>d[0]),['desktop','mobile']);
 assert.deepEqual(selectedBrowserDevices('mobile').map(d=>d[0]),['mobile']);
 assert.throws(()=>selectedBrowserDevices('mobile-viewport'));
 const result=aggregateBrowserPartitions([fixture('desktop'),fixture('mobile')],sha);
 assert.equal(result.status,'passed');assert.equal(result.complete,true);assert.equal(result.screenshotCount,215);
});
test('one successful viewport or duplicate device cannot pass a browser release',()=>{
 assert.throws(()=>aggregateBrowserPartitions([fixture('desktop')],sha));
 assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),fixture('desktop')],sha));
});
test('mixed source SHA and dirty checkouts cannot use another device evidence',()=>{
 for(const kind of ['sha','dirty','candidate']){
  const mobile=fixture('mobile');
  if(kind==='sha')mobile.manifest.headSha='a'.repeat(40);
  if(kind==='dirty')mobile.manifest.cleanCheckout=false;
  if(kind==='candidate')mobile.manifest.candidate={token:'v565'};
  assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),mobile],sha));
 }
});
test('failed or incomplete browser suite cannot pass despite its screenshots',()=>{
 for(const kind of ['failed','incomplete','resultSha']){
  const mobile=fixture('mobile');
  if(kind==='failed')mobile.results[0].status='failed';
  if(kind==='incomplete')mobile.manifest.complete=false;
  if(kind==='resultSha')mobile.results[0].headSha='b'.repeat(40);
  assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),mobile],sha));
 }
});
test('missing scene and township PNGs fail even if removed from both lists',()=>{
 for(const name of ['mobile-fangshan-portal.png','town-T33.png']){
  const mobile=fixture('mobile');mobile.screens=mobile.screens.filter(x=>x!==name);mobile.manifest.screens=[...mobile.screens];
  assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),mobile],sha));
 }
});
test('archive mismatch, duplicate and path traversal screenshot names fail',()=>{
 for(const name of ['unexpected.png','../unsafe.png','bad\\path.png']){
  const mobile=fixture('mobile');mobile.screens.push(name);
  if(name!=='unexpected.png')mobile.manifest.screens.push(name);
  assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),mobile],sha));
 }
 const mobile=fixture('mobile');mobile.screens.push(mobile.screens[0]);mobile.manifest.screens.push(mobile.screens[0]);
 assert.throws(()=>aggregateBrowserPartitions([fixture('desktop'),mobile],sha));
});
