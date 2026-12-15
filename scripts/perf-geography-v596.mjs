import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,relative,isAbsolute} from 'node:path';
import {STATION_ROAD_KEYS,STATION_ROAD_FINGERPRINTS,validateStationRoadReceipts} from './station-road-geography-v596.mjs';

export const GEOGRAPHY_KEYS=['stationGroundAudit','sourceRoadGapLedger','venueLayouts','harborSourceBuildings','mappedPonds','lighthousePlacement','national3Ground'];
export const ALLOWED_POND_IDS=[642360512,998666051,998666055,998669210,998669234];
export const RECOVERED_POND_IDS=[642360512,998666051];
export const BASELINE_SHA='9a64af3ad9102fb05a3d0e2acf5b60886dc8e4c9';
const sorted=values=>[...values].sort((a,b)=>a-b);
const decode=value=>typeof value==='string'?JSON.parse(value):value;

export function validateGeographyManifest(manifest){
 assert.equal(manifest?.schema,'v596-geography-change-1','unexpected geography manifest schema');
 assert.equal(manifest.baselineSha,BASELINE_SHA,'geography manifest must pin the measured 9a baseline');
 const keys=Object.keys(manifest.keys??{}),combined=keys.some(key=>STATION_ROAD_KEYS.includes(key));
 assert.deepEqual([...keys].sort(),(combined?[...STATION_ROAD_KEYS,'mappedPonds']:['mappedPonds']).sort(),'only the explicit complete pond or combined station/road changes are authorized');
 if(combined){
  validateStationRoadReceipts(manifest.keys);
  assert.equal(manifest.stationRoadEvidence?.schema,'v596-exact-station-road-change-1');
  assert.equal(manifest.stationRoadEvidence.baseline.candidateSha,BASELINE_SHA,'station receipts must use the published 9a baseline');
  assert.equal(manifest.stationRoadEvidence.priorCandidate.candidateSha,'1e25f3d57aac2f0336533368307e351afa4b4d3a');
  assert.deepEqual(manifest.stationRoadEvidence.receiptSha256,STATION_ROAD_FINGERPRINTS);
 }
 assert.deepEqual(sorted(manifest.allowedChangedSourceIds??[]),ALLOWED_POND_IDS,'only the five reviewed source ponds may change');
 assert.deepEqual(sorted(manifest.expectedRecoveredIds??[]),RECOVERED_POND_IDS,'only the two demonstrated recoveries may be claimed');
 const changedIds=manifest.changedSourceIds??[];
 assert.ok(changedIds.length>=2&&new Set(changedIds).size===changedIds.length&&changedIds.every(id=>ALLOWED_POND_IDS.includes(id)),'manifest contains unreviewed or duplicated changed source IDs');
 assert.equal(manifest.source?.recordCount,249,'source pond count must remain 249');
 assert.match(manifest.source?.sha256??'',/^[0-9a-f]{64}$/,'source SHA256 is required');
 const file=manifest.source?.path;
 assert.ok(typeof file==='string'&&file&&!isAbsolute(file)&&!file.split(/[\\/]/).includes('..'),'source path must stay inside each checkout');
 const {before,after}=manifest.keys.mappedPonds;
 for(const receipt of [before,after]){
  assert.ok(receipt&&typeof receipt==='object'&&!Array.isArray(receipt),'complete pond receipts are required');
  assert.equal(receipt.source,249,'receipt source count changed');
  assert.equal(receipt.ledger?.length,249,'full 249-entry pond ledger is required');
  assert.equal(new Set(receipt.ledger.map(row=>row.id)).size,249,'duplicate pond ID');
  assert.equal(receipt.rendered,receipt.ledger.filter(row=>row.status==='rendered').length,'rendered count disagrees with ledger');
 }
 const oldById=new Map(before.ledger.map(row=>[row.id,row])),newById=new Map(after.ledger.map(row=>[row.id,row]));
 assert.deepEqual(sorted(oldById.keys()),sorted(newById.keys()),'source IDs changed');
 const changed=[];
 for(const [id,old] of oldById){
  const next=newById.get(id);
  for(const key of ['sourceVertices','sourceCenter','worldCenter'])assert.deepEqual(next[key],old[key],'original source location/shape metadata changed for '+id);
  if(!isDeepStrictEqual(old,next))changed.push(id);
 }
 assert.deepEqual(sorted(changed),sorted(changedIds),'ledger changes exceed or omit the explicit manifest');
 assert.equal(manifest.changes?.length,changedIds.length,'complete ledger transitions are required');
 assert.deepEqual(sorted(manifest.changes.map(row=>row.id)),sorted(changedIds),'ledger transition IDs disagree');
 for(const row of manifest.changes){
  assert.deepEqual(row.before,oldById.get(row.id),'manifest before entry disagrees with complete receipt');
  assert.deepEqual(row.after,newById.get(row.id),'manifest after entry disagrees with complete receipt');
  assert.equal(row.before.status,'rejected');assert.equal(row.before.reason,'transport-envelope');
  if(RECOVERED_POND_IDS.includes(row.id)){assert.equal(row.after.status,'rendered');assert.equal(row.after.method,'circle');}
  else assert.equal(row.after.status,'rejected','a remaining blocked pond must not be counted as recovered');
 }
 assert.deepEqual(sorted(after.ledger.filter(row=>row.status==='rendered'&&oldById.get(row.id).status!=='rendered').map(row=>row.id)),RECOVERED_POND_IDS,'recovered source IDs disagree with demonstrated clearances');
 assert.equal(after.rendered-before.rendered,2,'expected exactly two recovered ponds');
 return manifest;
}

export function verifyGeographySources(manifest,{baselineRoot,candidateRoot}){
 validateGeographyManifest(manifest);
 const hashes={};
 for(const [name,root] of [['baseline',baselineRoot],['candidate',candidateRoot]]){
  assert.ok(root,'both source checkouts must be available for manifest verification');
  const file=resolve(root,manifest.source.path),rel=relative(resolve(root),file);
  assert.ok(rel&&!rel.startsWith('..')&&!isAbsolute(rel),'source escapes checkout');
  const sha256=createHash('sha256').update(readFileSync(file)).digest('hex');
  assert.equal(sha256,manifest.source.sha256,name+' original source file hash mismatch');hashes[name]=sha256;
 }
 return {verified:true,path:manifest.source.path,recordCount:manifest.source.recordCount,...hashes};
}

export function compareGeography(reference,candidate,{kind,manifest=null}={}){
 const changedKeys=GEOGRAPHY_KEYS.filter(key=>!isDeepStrictEqual(decode(reference[key]),decode(candidate[key])));
 if(kind==='new-vs-published'&&manifest){
  validateGeographyManifest(manifest);
  for(const [key,receipts] of Object.entries(manifest.keys)){
   const label=key==='mappedPonds'?'pond':key;
   assert.deepEqual(decode(reference[key]),receipts.before,'baseline '+label+' receipt does not match the complete manifest');
   assert.deepEqual(decode(candidate[key]),receipts.after,'candidate '+label+' receipt does not match the complete manifest');
  }
 }
 if(changedKeys.length===0)return {unchanged:true,accepted:true,changedKeys:[],manifestApplied:false};
 assert.equal(kind,'new-vs-published','same-candidate optimization may not change geography');
 validateGeographyManifest(manifest);
 assert.deepEqual(changedKeys,GEOGRAPHY_KEYS.filter(key=>Object.hasOwn(manifest.keys,key)),'unmanifested geography field changed');
 return {unchanged:false,accepted:true,changedKeys,manifestApplied:true,changedSourceIds:[...manifest.changedSourceIds]};
}
