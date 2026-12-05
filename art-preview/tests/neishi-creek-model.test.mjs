import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNeishiCreek,NEISHI_CREEK} from '../scenic-v30/neishi-creek-model.js';
import {geo,modelRoads,railwayPoints} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('surveyed Neishi channel meets the coast, road, railway and two shown arms without a seam',()=>{
 const creek=makeNeishiCreek(geo);
 assert.equal(creek.channels.length,3);
 const [main,north,east]=creek.channels;
 assert(dist(main.route.points[0],geo(120.63785,22.30895))<1e-6);
 assert(distanceToRoute(north.route.points[0],main.route.points)<.025);
 assert(distanceToRoute(east.route.points[0],main.route.points)<.025);
 const road=modelRoads.find(r=>r.name.startsWith('台1')).points;
 const initial=main.route.points.slice(0,33);
 assert(Math.min(...initial.map(p=>distanceToRoute(p,road)))<.15);
 assert(Math.min(...initial.map(p=>distanceToRoute(p,railwayPoints)))<.15);
});
test('game rendering strip can stay continuous while sampling uphill terrain',()=>{
 const creek=makeNeishiCreek(geo);
 const out=creek.surface(x=>x>32,(x,z)=>x*.05);
 assert(out.every(x=> x.slices.length>20&&x.slices.every(y=>y.w>0&&Number.isFinite(y.h))));
 for(const {slices} of out)assert(slices.slice(1).every((p,i)=>dist(p.q,slices[i].q)<=.161));
 assert(out[0].slices.some(p=>!p.land));
 assert(out[0].slices.at(-1).h>out[0].slices[0].h);
});
