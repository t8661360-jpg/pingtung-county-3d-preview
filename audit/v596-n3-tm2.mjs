import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {screen,ways,rows as previous} from './v596-n3-screen-20261215.mjs';
import {NATIONAL3_EDGES as edges} from '../scenic-v30/national3-source-v552.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';

const points=[...new Map([...edges,...ways].flatMap(w=>w.points.map(p=>[String(p),p]))).values()];
const river=sourceLayers.river.find(w=>w.id===761247715&&w.v===18);
const paths={};
for(const row of previous.filter(r=>r.hint!=='review')){
 const way=ways.find(w=>w.id===row.matches[0].id);
 paths['NLSC'+row.sourceId]=edges.find(e=>e.sourceId===row.sourceId).points;
 paths['OSM'+way.id]=way.points;
}
const helper=fileURLToPath(new URL('./v596-n3-tm2.py',import.meta.url));
const result=JSON.parse(execFileSync(process.env.GDAL_PYTHON||'/usr/bin/python3',[helper,process.argv[2]],{
 input:JSON.stringify({points,paths,river:river.points})+'\n',timeout:30000,maxBuffer:4000000
}));
assert.equal(result.points.length,points.length);
const table=new Map(points.map((p,i)=>[String(p),result.points[i]]));
const project=p=>table.get(String(p));
const rows=screen(edges,ways,project);
assert.equal(rows.length,93);
assert.deepEqual(rows.map(r=>[r.sourceId,r.hint]),previous.map(r=>[r.sourceId,r.hint]));
const selected=edges.filter(e=>paths['NLSC'+e.sourceId]);
assert.deepEqual(screen(selected.map(e=>({...e,points:e.points.slice().reverse()})),ways,project),rows.filter(r=>r.hint!=='review'));
for(const id of [52365,52366]){
 const r=rows.find(x=>x.sourceId===id);
 assert.equal(result.profiles['NLSC'+id].crossingTM2,null);
 assert.ok(result.profiles['NLSC'+id].riverDistanceM>300);
 assert.ok(result.profiles['OSM'+r.matches[0].id].crossingTM2);
}
const report={crs:'EPSG:3826',tileSHA256:result.tileSHA256,river:[river.id,river.v],
 samples:rows.reduce((n,r)=>n+r.count,0),profiles:result.profiles,rows};
const out=new URL('./v596-n3-tm2.json',import.meta.url);
if(process.argv[3]==='--write')writeFileSync(out,JSON.stringify(report,null,2)+'\n');
else assert.deepEqual(report,JSON.parse(readFileSync(out,'utf8')));
console.log(report.samples,result.roundTripDegrees,result.profiles);
