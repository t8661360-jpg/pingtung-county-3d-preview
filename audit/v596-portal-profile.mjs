// Pipe the rendered local geometry into the Blender QA script.
import {register} from 'node:module';
register('../tests/three-vendor-loader.mjs',import.meta.url);
const {Group}=await import('three');
const {addFangshanRailEntry}=await import('../scenic-v30/fangshan-portal-art.js');
const {railwayPoints,FANGSHAN_PORTAL_WORLD}=await import('../scenic-v30/county-geography.js');
const {measureRoute}=await import('../scenic-v30/county-world-model.js');
const route=measureRoute(railwayPoints),root=new Group();
const at=route.prefix[route.points.findIndex(p=>Math.hypot(p[0]-FANGSHAN_PORTAL_WORLD[0],p[1]-FANGSHAN_PORTAL_WORLD[1])<1e-8)];
const portal=addFangshanRailEntry(root,route,at);
portal.fittedShoulders(()=>0,()=>0);
const mesh=name=>{
 const g=root.getObjectByName(name).geometry;
 return {positions:Array.from(g.attributes.position.array),indices:Array.from(g.index.array)};
};
console.log(JSON.stringify({rim:mesh('枋山隧道混凝土拱圈（微縮示意）'),liner:mesh('枋山隧道連續內襯（微縮示意）')}));
