import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assertSameScenePhase} from './qa-simulation-clock-v596.mjs';

const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const hash=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value);
const matrix=value=>Array.isArray(value)&&value.length===16&&value.every(Number.isFinite);
const integer=value=>Number.isInteger(value)&&value>=0;
const sums=table=>Object.fromEntries(['calls','triangles'].map(key=>[key,Object.values(table??{}).reduce((sum,row)=>sum+Number(row[key]??0),0)]));

export function summarizePassFrames(diagnostic){
 assert.equal(diagnostic?.profileEnabled,true,'pass evidence must come from a separate profiled context');
 assert.ok(diagnostic.frames?.length>0,'missing pass snapshots');
 return diagnostic.frames.map(frame=>{
  assert.ok(frame.profile?.main&&frame.profile?.other,'missing main/shadow profile');
  const main=sums(frame.profile.main),other=sums(frame.profile.other);
  for(const table of [main,other])for(const value of Object.values(table))assert.ok(integer(value),'invalid pass counter');
  assert.equal(main.calls,frame.perf.drawCalls,'profile main calls do not align with native receipt');
  assert.equal(main.triangles,frame.perf.triangles,'profile main triangles do not align with native receipt');
  return {main,other,total:{calls:main.calls+other.calls,triangles:main.triangles+other.triangles}};
 });
}

export function comparePassEvidence(reference,optimized){
 const before=summarizePassFrames(reference),after=summarizePassFrames(optimized);
 const max=(rows,pass,key)=>Math.max(...rows.map(row=>row[pass][key]));
 const stats=rows=>Object.fromEntries(['main','other','total'].map(pass=>[pass,Object.fromEntries(['calls','triangles'].map(key=>[key,max(rows,pass,key)]))]));
 const a=stats(before),b=stats(after);
 const noCallIncrease=['main','other'].every(pass=>b[pass].calls<=a[pass].calls);
 const noTriangleIncrease=['main','other'].every(pass=>b[pass].triangles<=a[pass].triangles);
 const shadowUnchanged=b.other.calls===a.other.calls&&b.other.triangles===a.other.triangles;
 return {before:a,after:b,noCallIncrease,noTriangleIncrease,shadowUnchanged,measuredImprovement:b.total.calls<a.total.calls||b.total.triangles<a.total.triangles,alignedSnapshots:before.length+after.length};
}

export function assertDiagnosticAlignment(timing,diagnostic){
 assert.equal(timing.profileEnabled,false,'timing is contaminated by layer profiling');
 assert.equal(diagnostic.profileEnabled,true,'diagnostic profile was not enabled');
 for(const key of ['variant','device','view','sha'])assert.equal(diagnostic[key],timing[key],'diagnostic identity mismatch: '+key);
 assert.deepEqual(diagnostic.renderer,timing.renderer,'diagnostic renderer mismatch');
 assertSameScenePhase(timing,diagnostic);
 const reference=timing.frames.at(-1);
 for(const frame of diagnostic.frames){
  assert.equal(frame.focus,reference.focus);assert.equal(frame.position,reference.position);
  assert.equal(frame.perf.viewportDpr,reference.perf.viewportDpr);assert.equal(frame.perf.tier,reference.perf.tier);
  for(const key of ['drawCalls','triangles'])assert.ok(timing.frames.every(t=>t.perf[key]===frame.perf[key]),'diagnostic differs from unprofiled '+key);
 }
 summarizePassFrames(diagnostic);
 return true;
}

export function validateCullAudit(audit,{enabled}){
 assert.equal(audit?.schema,'v596-static-instance-cull-audit-v1','missing instance-cull audit');
 assert.equal(audit.enabled,enabled,'wrong instance-cull flag in diagnostic');
 assert.equal(audit.diagnostics,true,'source audit was not enabled');
 assert.equal(audit.scope,'explicit-worldcover-non-shadowing-static-instances');
 const receipt=audit.receipt;
 assert.ok(receipt&&receipt.newDrawObjects===0&&receipt.lod===false&&receipt.geometryChanged===false&&receipt.materialChanged===false,'unexpected culling geometry/material/draw-object change');
 assert.ok(Array.isArray(audit.sources)&&audit.sources.length>0,'empty instance source audit');
 const sources=new Map();
 for(const source of audit.sources){
  assert.ok(typeof source.id==='string'&&!sources.has(source.id),'duplicate or missing source ID');
  assert.ok(integer(source.count)&&integer(source.triangles),'invalid original source count');
  for(const field of ['hashesUnchanged','restored','geometrySame','materialSame','parentSame'])assert.equal(source[field],true,'source was not preserved: '+source.id+'/'+field);
  for(const field of ['geometry','matrices'])assert.ok(hash(source.sha256?.[field]),'invalid source '+field+' SHA');
  assert.ok(source.sha256.colors===null||hash(source.sha256.colors),'invalid source color SHA');
  assert.deepEqual(source.sha256,source.initialSha256,'source changed after enrollment');
  sources.set(source.id,source);
 }
 const frame=audit.frame;
 assert.ok(frame?.restored,'audit must describe a restored, completed render');
 assert.ok(matrix(frame.camera?.projectionMatrix)&&matrix(frame.camera?.matrixWorldInverse)&&matrix(frame.camera?.matrixWorld),'invalid audited camera');
 assert.ok(Array.isArray(frame.camera.planes)&&frame.camera.planes.length===6&&frame.camera.planes.every(p=>p.length===4&&p.every(Number.isFinite)),'invalid camera separating planes');
 const {projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth}=frame.camera;
 assert.equal(frame.camera.sha256,digest({projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth}),'camera digest disagrees with actual matrices');
 assert.equal(frame.sets?.length,sources.size,'audit set coverage mismatch');
 const seen=new Set();let excluded=0,selected=0,sourceCount=0;
 for(const set of frame.sets){
  const source=sources.get(set.id);assert.ok(source&&!seen.has(set.id),'duplicate or unknown audited set');seen.add(set.id);
  assert.equal(set.sourceCount,source.count);assert.ok(integer(set.trianglesPerInstance));assert.equal(source.triangles,source.count*set.trianglesPerInstance);
  assert.ok(matrix(set.worldMatrix),'invalid source world transform');
  assert.ok(Array.isArray(set.keptIds)&&Array.isArray(set.excluded),'complete source-ID partition is required');
  const ids=[...set.keptIds,...set.excluded.map(row=>row.id)];
  assert.equal(ids.length,source.count,'instance partition has missing IDs');
  assert.equal(new Set(ids).size,source.count,'instance partition duplicates source IDs');
  assert.ok(ids.every(id=>integer(id)&&id<source.count),'instance partition contains an invalid source ID');
  assert.ok(set.keptIds.every((id,i)=>i===0||id>set.keptIds[i-1]),'compaction must preserve source instance order');
  assert.equal(set.drawCount,set.keptIds.length,'planned draw count differs from selected source IDs');
  assert.equal(set.selectedCount,set.renderEligible?set.keptIds.length:0,'eligibility/selected count mismatch');
  const prefix=source.selectedAttributeAudit;
  assert.equal(prefix?.mode,'cpu-draw-attribute-prefix','missing live CPU draw-attribute prefix audit');
  assert.equal(prefix.selectedCount,set.selectedCount,'prefix audit selected count differs');
  assert.equal(prefix.matrixWords,set.selectedCount*16,'selected matrix prefix was not fully checked');
  assert.equal(prefix.colorWords,source.sha256.colors===null?0:set.selectedCount*3,'selected color prefix was not fully checked');
  for(const key of ['matrixMismatches','colorMismatches','mismatches'])assert.equal(prefix[key],0,'selected source matrix/color words differ from actual CPU draw prefix');
  assert.equal(prefix.prefixMatchesSourceIds,true,'compact prefix does not match kept source IDs');
  if(!enabled){assert.equal(set.selectionApplied,false);assert.equal(set.excluded.length,0,'control unexpectedly excluded instances');}
  if(set.excluded.length){
   assert.equal(set.selectionApplied,true);assert.equal(set.renderEligible,true);
   for(const row of set.excluded){assert.ok(integer(row.plane)&&row.plane<6);assert.ok(Number.isFinite(row.margin)&&row.margin>0);assert.ok(Number.isFinite(row.maxSupport)&&row.maxSupport < -row.margin,'excluded instance lacks a conservative separating plane');}
   const vertices=source.excludedVertexAudit;
   assert.equal(vertices?.instances,set.excluded.length,'excluded instances lack direct vertex verification');
   assert.ok(integer(vertices.vertices)&&vertices.vertices>0,'no actual source vertices were checked');
   assert.equal(vertices.violations,0,'a rejected source vertex intersects its separating plane');
   assert.ok(Number.isFinite(vertices.maxPlaneDistance)&&vertices.maxPlaneDistance<0,'excluded vertex plane proof is invalid');
  }
  excluded+=set.excluded.length;selected+=set.selectedCount;sourceCount+=source.count;
 }
 assert.equal(receipt.sets,sources.size);assert.equal(receipt.sourceInstances,sourceCount);
 assert.equal(frame.sourceInstances,sourceCount);assert.equal(frame.selectedInstances,selected);
 return {sources,frame,excludedInstances:excluded,selectedInstances:selected,sourceInstances:sourceCount};
}

export function validateInstanceCullPair(control,optimized){
 const a=validateCullAudit(control,{enabled:false}),b=validateCullAudit(optimized,{enabled:true});
 assert.deepEqual([...a.sources.keys()],[...b.sources.keys()],'same-candidate source set IDs changed');
 assert.equal(a.frame.camera.sha256,b.frame.camera.sha256,'control/on culling cameras differ');
 for(const [id,old] of a.sources){
  const next=b.sources.get(id);
  assert.equal(next.count,old.count,'original source count changed');assert.equal(next.triangles,old.triangles,'original source triangle count changed');
  assert.deepEqual(next.sha256,old.sha256,'original geometry/matrix/color buffers changed between candidate flags');
  const before=a.frame.sets.find(s=>s.id===id),after=b.frame.sets.find(s=>s.id===id);
  assert.deepEqual(after.worldMatrix,before.worldMatrix,'source world transform changed between candidate flags');
 }
 return {accepted:true,scope:'same-candidate main-pass instance compaction; sources do not cast shadows',sourceSets:b.sources.size,sourceInstances:b.sourceInstances,selectedInstances:b.selectedInstances,excludedInstances:b.excludedInstances,cameraSha256:b.frame.camera.sha256};
}
