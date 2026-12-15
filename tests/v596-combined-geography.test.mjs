import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BASELINE_SHA,GEOGRAPHY_KEYS,compareGeography,validateGeographyManifest} from '../scripts/perf-geography-v596.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../audit/'+name,import.meta.url),'utf8'));
const manifest=()=>load('v596-combined-geography-change.json');
const geography=(m,side)=>Object.fromEntries(GEOGRAPHY_KEYS.map(key=>[key,JSON.stringify(m.keys[key]?.[side]??{stable:key})]));
const compare=(m,old=geography(m,'before'),next=geography(m,'after'))=>compareGeography(old,next,{kind:'new-vs-published',manifest:m});

test('the complete combined receipts retain the exact pond proof and explicitly accept all three geography changes',()=>{
 const m=manifest(),pond=load('v596-pond-road-geography-change.json');
 assert.equal(validateGeographyManifest(m),m);assert.equal(m.baselineSha,BASELINE_SHA);
 assert.deepEqual(Object.keys(m.keys).sort(),['mappedPonds','sourceRoadGapLedger','stationGroundAudit']);
 assert.deepEqual(m.keys.mappedPonds,pond.keys.mappedPonds);assert.deepEqual(m.source,pond.source);
 assert.deepEqual(m.expectedRecoveredIds,[642360512,998666051]);
 const result=compare(m);
 assert.equal(result.accepted,true);assert.equal(result.manifestApplied,true);assert.equal(result.unchanged,false);
 assert.deepEqual(result.changedKeys,['stationGroundAudit','sourceRoadGapLedger','mappedPonds']);
 const road=side=>m.keys.sourceRoadGapLedger[side].routes.find(r=>r.name==='台27線');
 assert.equal(road('before').spans.length,8);assert.equal(road('after').spans.length,8);
 assert.ok(road('after').pendingLength<road('before').pendingLength);
});

test('combined evidence cannot silently omit either station/road receipt, add a key, or substitute the old baseline',()=>{
 for(const key of ['stationGroundAudit','sourceRoadGapLedger','mappedPonds']){
  const m=manifest();delete m.keys[key];assert.throws(()=>validateGeographyManifest(m),/only the explicit complete/);
 }
 const broad=manifest();broad.keys.venueLayouts={before:{},after:{}};
 assert.throws(()=>validateGeographyManifest(broad),/only the explicit complete/);
 const old=manifest();old.baselineSha='a1b2b44158c069fff97374758eafb2b92dc7757b';
 assert.throws(()=>validateGeographyManifest(old),/measured 9a baseline/);
 const provenance=manifest();provenance.stationRoadEvidence.baseline.candidateSha=provenance.stationRoadEvidence.priorCandidate.candidateSha;
 assert.throws(()=>validateGeographyManifest(provenance),/published 9a baseline/);
});

test('same-candidate control/on must preserve each manifested pond, station and road receipt exactly',()=>{
 const m=manifest(),next=geography(m,'after');
 assert.equal(compareGeography(next,next,{kind:'optimization-on-vs-off',manifest:m}).accepted,true);
 for(const key of Object.keys(m.keys)){
  const changed={...next,[key]:JSON.stringify(m.keys[key].before)};
  assert.throws(()=>compareGeography(next,changed,{kind:'optimization-on-vs-off',manifest:m}),/may not change geography/);
 }
});

test('altering any complete station entry or its expected manifest cannot pass a boolean or a summary count',()=>{
 for(const index of [0,1,16,60]){
  const m=manifest(),raw=structuredClone(m.keys.stationGroundAudit.after);raw.entries[index].padTop+=.001;
  const next=geography(m,'after');next.stationGroundAudit=JSON.stringify(raw);
  assert.throws(()=>compare(m,geography(m,'before'),next),/candidate stationGroundAudit receipt/);
  m.keys.stationGroundAudit.after=raw;
  assert.throws(()=>validateGeographyManifest(m),/unreviewed stationGroundAudit after receipt/);
 }
});

test('a missing Highway 27 gap cannot be concealed by recomputing the smaller pending total',()=>{
 const m=manifest(),raw=structuredClone(m.keys.sourceRoadGapLedger.after);
 const road=raw.routes.find(r=>r.name==='台27線'),removed=road.spans.pop();road.pendingLength-=removed.length;
 const next=geography(m,'after');next.sourceRoadGapLedger=JSON.stringify(raw);
 assert.throws(()=>compare(m,geography(m,'before'),next),/candidate sourceRoadGapLedger receipt/);
 m.keys.sourceRoadGapLedger.after=raw;
 assert.throws(()=>validateGeographyManifest(m),/unreviewed sourceRoadGapLedger after receipt/);
});

test('the complete baseline and the other geography keys remain strict around the authorized changes',()=>{
 for(const key of Object.keys(manifest().keys)){
  const m=manifest(),old=geography(m,'before');old[key]=JSON.stringify(m.keys[key].after);
  assert.throws(()=>compare(m,old,geography(m,'after')),/baseline .* receipt/);
 }
 const m=manifest(),next=geography(m,'after');next.venueLayouts=JSON.stringify({unexpected:true});
 assert.throws(()=>compare(m,geography(m,'before'),next),/unmanifested geography field/);
 const missing=geography(m,'after');const ponds=JSON.parse(missing.mappedPonds);ponds.ledger.pop();missing.mappedPonds=JSON.stringify(ponds);
 assert.throws(()=>compare(m,geography(m,'before'),missing),/candidate pond receipt/);
});

test('legacy verifiedStationDelta cannot replace the raw full before/after manifest',()=>{
 const m=manifest(),old=geography(m,'before'),next=geography(m,'after');
 assert.throws(()=>compareGeography(old,next,{kind:'new-vs-published',verifiedStationDelta:true}),/manifest schema/);
 const missing={...next,verifiedStationDelta:true};delete missing.stationGroundAudit;
 assert.throws(()=>compareGeography(old,missing,{kind:'new-vs-published',manifest:m,verifiedStationDelta:true}),/candidate stationGroundAudit receipt/);
});
