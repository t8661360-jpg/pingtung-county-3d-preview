import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {GEOGRAPHY_KEYS,ALLOWED_POND_IDS,RECOVERED_POND_IDS,BASELINE_SHA,validateGeographyManifest,verifyGeographySources,compareGeography} from '../scripts/perf-geography-v596.mjs';

function fixture(){
 const ids=[...Array.from({length:244},(_,i)=>i+1),...ALLOWED_POND_IDS];
 const ledger=ids.map((id,i)=>({id,sourceVertices:4,sourceCenter:[120+i/1000,22],worldCenter:[i,0],...(i<217?{status:'rendered',method:'circle'}:{status:'rejected',reason:'transport-envelope'})}));
 const before={source:249,rendered:217,ledger};
 const after=structuredClone(before);
 for(const row of after.ledger)if(RECOVERED_POND_IDS.includes(row.id)){delete row.reason;row.status='rendered';row.method='circle';}
 after.rendered=219;
 return {schema:'v596-geography-change-1',baselineSha:BASELINE_SHA,source:{path:'source.js',sha256:'a'.repeat(64),recordCount:249},allowedChangedSourceIds:[...ALLOWED_POND_IDS],expectedRecoveredIds:[...RECOVERED_POND_IDS],changedSourceIds:[...RECOVERED_POND_IDS],keys:{mappedPonds:{before,after}},changes:RECOVERED_POND_IDS.map(id=>({id,before:before.ledger.find(r=>r.id===id),after:after.ledger.find(r=>r.id===id)}))};
}
const geography=ponds=>Object.fromEntries(GEOGRAPHY_KEYS.map(key=>[key,JSON.stringify(key==='mappedPonds'?ponds:{stable:key})]));

test('only the exact full two-pond recovery manifest is accepted against the pinned baseline',()=>{
 const m=fixture();validateGeographyManifest(m);
 const result=compareGeography(geography(m.keys.mappedPonds.before),geography(m.keys.mappedPonds.after),{kind:'new-vs-published',manifest:m});
 assert.equal(result.accepted,true);assert.equal(result.unchanged,false);
 assert.deepEqual(result.changedSourceIds,RECOVERED_POND_IDS);
});

test('a missing recovery cannot pass merely because old and new receipts are unchanged',()=>{
 const m=fixture(),old=geography(m.keys.mappedPonds.before);
 assert.throws(()=>compareGeography(old,old,{kind:'new-vs-published',manifest:m}),/candidate pond receipt/);
});

test('same-candidate on/off remains strict even when a baseline manifest exists',()=>{
 const m=fixture(),next=geography(m.keys.mappedPonds.after);
 assert.equal(compareGeography(next,next,{kind:'optimization-on-vs-off',manifest:m}).accepted,true);
 assert.throws(()=>compareGeography(geography(m.keys.mappedPonds.before),next,{kind:'optimization-on-vs-off',manifest:m}),/may not change geography/);
});

test('an extra changed pond, altered source coordinates, or altered count is rejected',()=>{
 const extra=fixture();extra.keys.mappedPonds.after.ledger[0].method='altered';
 assert.throws(()=>validateGeographyManifest(extra),/exceed or omit/);
 const moved=fixture();moved.keys.mappedPonds.after.ledger.at(-1).worldCenter[0]+=1;
 assert.throws(()=>validateGeographyManifest(moved),/source location/);
 const count=fixture();count.keys.mappedPonds.after.rendered++;
 assert.throws(()=>validateGeographyManifest(count),/count disagrees/);
});

test('unmanifested geography and a partial or broader manifest are rejected',()=>{
 const m=fixture(),old=geography(m.keys.mappedPonds.before),next=geography(m.keys.mappedPonds.after);
 next.sourceRoadGapLedger=JSON.stringify({changed:true});
 assert.throws(()=>compareGeography(old,next,{kind:'new-vs-published',manifest:m}),/unmanifested geography/);
 const broad=fixture();broad.keys.sourceRoadGapLedger={before:{},after:{}};
 assert.throws(()=>validateGeographyManifest(broad),/only the explicit/);
 const short=fixture();short.keys.mappedPonds.after.ledger.pop();
 assert.throws(()=>validateGeographyManifest(short),/full 249-entry/);
});

test('actual original source bytes must match in both checkouts',()=>{
 const root=mkdtempSync(join(tmpdir(),'v596-geography-'));
 try{
  const baseline=join(root,'base'),candidate=join(root,'new');mkdirSync(baseline);mkdirSync(candidate);
  const bytes='unchanged original source';for(const dir of [baseline,candidate])writeFileSync(join(dir,'source.js'),bytes);
  const m=fixture();m.source.sha256=createHash('sha256').update(bytes).digest('hex');
  assert.equal(verifyGeographySources(m,{baselineRoot:baseline,candidateRoot:candidate}).verified,true);
  writeFileSync(join(candidate,'source.js'),'edited coordinates');
  assert.throws(()=>verifyGeographySources(m,{baselineRoot:baseline,candidateRoot:candidate}),/candidate original source file hash mismatch/);
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('manifest source paths cannot escape either checkout',()=>{
 const m=fixture();m.source.path='../source.js';assert.throws(()=>validateGeographyManifest(m),/inside each checkout/);
});
