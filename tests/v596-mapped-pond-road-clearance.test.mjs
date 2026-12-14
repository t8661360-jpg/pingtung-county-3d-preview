import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('three');
const {renderedMainRoadClearance,sourcePondTransportClearance,sourcePondBlocker}=await import('../scenic-v30/mapped-pond-road-clearance-v596.js');
const {addGroundedRoadFinish}=await import('../scenic-v30/county-landscape-finish.js');
const {geo,modelRoads,railwayPoints,modelFerry}=await import('../scenic-v30/county-geography.js');
const {MAPPED_PONDS,planMappedPonds,POND_RECEIPT}=await import('../scenic-v30/mapped-ponds-v557.js');
const {makeRouteClearance}=await import('../scenic-v30/route-clearance-index.js');
const {densifyRoute}=await import('../scenic-v30/route-rounded-corners.js');
const {roadScale}=await import('../scenic-v30/unified-transport-scale.js');
const {chuantouShoulder}=await import('../scenic-v30/bay-junction-v596.js');
const {ringDistance,bounds,overlaps}=await import('../scenic-v30/footprint-support-v566.js');
const {pondFoamPlan}=await import('../scenic-v30/pond-surface-v567.js');
const {expressways,junctionStreets}=await import('../scenic-v30/expressway-model-v596.js');
const {bayRoadPaths}=await import('../scenic-v30/county-comparison-v596.js');
const {EXTRA_PROVINCIAL}=await import('../scenic-v30/extra-provincial-source.js');
const ids=[642360512,998666051,998666055,998669210,998669234];
const recoveredIds=[642360512,998666051];
const targets=MAPPED_PONDS.filter(p=>ids.includes(p.id));
const sourceHash='6a6d849f671926c23bb66ad21b76431d06cf72ba415270b67a6826940d2368bb';

function meshRings(scene){
 const out=[],v=new T.Vector3();scene.updateMatrixWorld(true);
 scene.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.name.startsWith('道路連續表面-'))return;
  const p=mesh.geometry.getAttribute('position'),ix=mesh.geometry.index;
  for(let i=0;i<ix.count;i+=3){const ring=[0,1,2].map(k=>{v.fromBufferAttribute(p,ix.getX(i+k)).applyMatrix4(mesh.matrixWorld);return [v.x,v.z];});out.push({ring,box:bounds(ring)});}
 });return out;
}

test('actual shoulders, bevels, bridge outer edges and transformed world triangles remain protected',()=>{
 const scene=new T.Scene(),parent=new T.Group();scene.add(parent);
 addGroundedRoadFinish(parent,[[[0,0],[2,0],[2,1],[3,1],[3.1,2]]],()=>0,roadScale,{bridgeDeckAt:()=>.5});
 let road=renderedMainRoadClearance(scene);
 assert.equal(road.available,true);assert.equal(Object.keys(road.receipt.layers).length,6);
 assert.equal(road.clear([1,.082],0),false,'outer shoulder beyond asphalt remains occupied');
 assert.equal(road.clear([1,.12],.025),true);
 assert.equal(road.clear([1,.12],.04),false,'clearance circle reaches the true shoulder');
 parent.position.set(30,2,-20);parent.rotation.y=.37;parent.scale.set(1.8,1,.7);
 road=renderedMainRoadClearance(scene);
 const rings=meshRings(scene);assert.equal(road.receipt.triangles,rings.length);
 for(const {ring} of rings){
  const center=ring.reduce((sum,p)=>[sum[0]+p[0]/3,sum[1]+p[1]/3],[0,0]);
  assert.equal(road.clear(center,0),false);
  for(const p of ring)assert.equal(road.clear(p,0),false);
 }
 assert.equal(road.clear([100,100],.1),true);
 assert.equal(road.clear([NaN,0],0),false);assert.equal(road.clear([0,0],-.1),false);
});

test('missing or unsupported rendered geometry falls back to the unchanged legacy guard',()=>{
 const empty=renderedMainRoadClearance(new T.Scene());assert.equal(empty.available,false);
 const legacy=([x])=>x<0,guard=sourcePondTransportClearance({legacyClear:legacy,otherClear:()=>true,roadMesh:empty});
 assert.equal(guard([-1,0],.02),true);assert.equal(guard([1,0],.02),false);
 const scene=new T.Scene(),mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),1);mesh.name='道路連續表面-shoulder';scene.add(mesh);
 assert.equal(renderedMainRoadClearance(scene).available,false);
});

test('recover only the two source ponds that also clear every unchanged transport reservation',t=>{
 const scene=new T.Scene(),paths=modelRoads.map(r=>densifyRoute(r.points));
 // Elevation does not change x/z. Bridge layers along every route conservatively
 // include the outer edges even where the actual road has no bridge slab.
 addGroundedRoadFinish(scene,paths,()=>0,roadScale,{bridgeDeckAt:()=>.5,shoulderEdge:chuantouShoulder(geo)});
 const roadMesh=renderedMainRoadClearance(scene),legacyRoads=modelRoads.map(r=>({...r,halfWidth:.69,buffer:.55}));
 const yanpu=[[120.43733,22.47047],[120.419,22.459],[120.400,22.420],[120.398,22.368],[120.396,22.350],[120.395,22.335],[120.37396,22.33444]].map(p=>geo(...p));
 const otherRoutes=[{points:railwayPoints,halfWidth:.48,buffer:.55},{points:modelFerry,halfWidth:1.8,buffer:1},{points:yanpu,halfWidth:1.8,buffer:1},...expressways(geo),...junctionStreets(geo),...bayRoadPaths(geo),...EXTRA_PROVINCIAL.map(p=>({points:p.points.map(q=>geo(...q)),halfWidth:.14,buffer:.14}))];
 const legacyClear=makeRouteClearance([...legacyRoads,...otherRoutes]),otherClear=makeRouteClearance(otherRoutes);
 const transportClear=sourcePondTransportClearance({legacyClear,otherClear,roadMesh});
 const blocker=transport=>sourcePondBlocker({transportClear:transport,dryClear:()=>true,footprints:[],reserved:[]});
 const options=b=>({geo,landAt:()=> 'main',heightAt:()=>0,clear:(x,z,r)=>b(x,z,r)===null,diagnose:b});
 const before=planMappedPonds(targets,options(blocker(legacyClear))),after=planMappedPonds(targets,options(blocker(transportClear)));
 assert.equal(before.rendered,0);assert.equal(before.reasons['transport-envelope'],5);
 assert.equal(after.rendered,2);assert.equal(after.clearanceAudit.circleAccepted,2);
 assert.deepEqual(after.ponds.map(p=>p.id),recoveredIds);
 for(const e of after.ledger.filter(e=>!recoveredIds.includes(e.id))){assert.equal(e.reason,'transport-envelope');assert.equal(e.legacy.samples,4);assert.equal(e.exact.samples,2);}
 const triangles=meshRings(scene),evidence=[];
 for(const source of targets){
  const p={id:source.id,ring:source.ring.map(q=>geo(...q))},accepted=after.ponds.find(v=>v.id===p.id);
  if(accepted)assert.deepEqual(accepted.ring,p.ring);
  const box=bounds(p.ring),near=triangles.filter(t=>overlaps(box,t.box,2));assert.ok(near.length>0);
  const gap=Math.min(...near.map(t=>ringDistance(p.ring,t.ring)));
  assert.ok(gap>.8,'actual outer-road gap for pond '+p.id);
  const entry=after.ledger.find(e=>e.id===p.id);
  evidence.push({id:p.id,minimumActualRoadGap:gap,status:entry.status,method:entry.method,reason:entry.reason});
 }
 t.diagnostic(JSON.stringify({roadMesh:roadMesh.receipt,recovered:evidence}));
});

test('water, scene, reservations and ferries still reject source ponds after road recovery',()=>{
 const center=geo(...targets[0].ring[0]),through={points:[[center[0]-1,center[1]],[center[0]+1,center[1]]],halfWidth:1.8,buffer:1};
 const ferry=sourcePondTransportClearance({legacyClear:()=>false,otherClear:makeRouteClearance([through]),roadMesh:{available:true,clear:()=>true}});
 const configs=[
  {transportClear:ferry,dryClear:()=>true,footprints:[],reserved:[],reason:'transport-envelope'},
  {transportClear:()=>true,dryClear:()=>false,footprints:[],reserved:[],reason:'water-or-hydrographic-envelope'},
  {transportClear:()=>true,dryClear:()=>true,footprints:[{x:center[0],z:center[1],radius:1}],reserved:[],reason:'existing-scene-footprint'},
  {transportClear:()=>true,dryClear:()=>true,footprints:[],reserved:[{point:center,radius:1}],reason:'reserved-location'}
 ];
 for(const config of configs){
  const b=sourcePondBlocker(config),plan=planMappedPonds([targets[0]],{geo,landAt:()=> 'main',heightAt:()=>0,clear:(x,z,r)=>b(x,z,r)===null,diagnose:b});
  assert.equal(plan.rendered,0);assert.equal(plan.ledger[0].reason,config.reason);
 }
 const args=[],b=sourcePondBlocker({transportClear:(p,r)=>(args.push(r),true),dryClear:(x,z,r)=>(args.push(r),true),footprints:[],reserved:[]});
 assert.equal(b(1,2,.04),null);assert.deepEqual(args,[.065,.04]);
});

test('all 249 source records and the precise five-entry geography manifest are immutable',()=>{
 const bytes=readFileSync(new URL('../scenic-v30/mapped-ponds-v557.js',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sourceHash);
 assert.equal(MAPPED_PONDS.length,249);assert.equal(MAPPED_PONDS.reduce((n,p)=>n+p.ring.length,0),1503);
 assert.equal(POND_RECEIPT.sourceSHA256,'58213c17cc9c58b9f01e4e869e1042f889479af8a2ea5bb84830d080da2177c6');
 const manifest=JSON.parse(readFileSync(new URL('../audit/v596-pond-road-geography-change.json',import.meta.url),'utf8'));
 assert.equal(manifest.source.sha256,sourceHash);assert.deepEqual(manifest.changedSourceIds,ids);
 const {before,after}=manifest.keys.mappedPonds;
 assert.equal(before.ledger.length,249);assert.equal(after.ledger.length,249);
 for(let i=0;i<before.ledger.length;i++){
  const a=before.ledger[i],b=after.ledger[i];assert.equal(a.id,b.id);
  for(const k of ['sourceVertices','sourceCenter','worldCenter'])assert.deepEqual(a[k],b[k]);
  if(!ids.includes(a.id))assert.deepEqual(a,b);
  else if(recoveredIds.includes(a.id)){assert.equal(a.status,'rejected');assert.equal(b.status,'rendered');assert.equal(b.method,'circle');}
  else{assert.equal(b.status,'rejected');assert.equal(b.reason,'transport-envelope');assert.equal(b.legacy.samples,4);assert.deepEqual(b.exact,a.exact);}
 }
 assert.equal(after.rendered-before.rendered,2);assert.equal(after.clearanceAudit.cellSamples,387);
 const effects=targets.filter(p=>recoveredIds.includes(p.id)).filter(p=>{const ring=p.ring.map(q=>geo(...q)),tri=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(q[0],-q[1])),[]);return pondFoamPlan(p.id,ring,tri)?.enabled;});
 assert.equal(effects.length,1);assert.equal(after.surfaceDetail.effectPonds-before.surfaceDetail.effectPonds,effects.length);
 const flat=planMappedPonds(MAPPED_PONDS,{geo,landAt:()=> 'main',heightAt:()=>0,clear:()=>true});
 assert.equal(flat.rendered,248);assert.equal(flat.rejected.overlap,1);
 for(const pond of flat.ponds)assert.deepEqual(pond.ring,MAPPED_PONDS.find(p=>p.id===pond.id).ring.map(q=>geo(...q)));
});
