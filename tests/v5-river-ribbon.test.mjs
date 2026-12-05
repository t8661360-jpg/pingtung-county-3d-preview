import test from 'node:test';
import assert from 'node:assert/strict';
import {fitRiverRows} from '../scenic-v30/river-ribbon-topology.js';
import {makeLinbianRiver,makeLaisheRiver} from '../scenic-v30/linbian-river-model.js';
import {makeGangkouRiver} from '../scenic-v30/gangkou-river-model.js';
import {geo} from '../scenic-v30/county-geography.js';
function check(rows,center,sign){
 const v=fitRiverRows(rows,center,sign),flat=v.rows.flat();
 assert.ok(v.faces.length>0);
 for(let i=0;i<rows.length;i++)assert.deepEqual(v.rows[i][center],rows[i][center]);
 for(let i=0;i<v.faces.length;i+=3){const [a,b,c]=v.faces.slice(i,i+3).map(n=>flat[n]);assert.ok((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])< -1e-10);}
 return v;
}
test('both ribbon orientations face upward and keep channel anchors',()=>{
 const a=[[[1,0],[0,0],[-1,0]],[[1,2],[0,2],[-1,2]]];
 assert.equal(check(a,1,1).omitted,0);
 assert.equal(check(a.map(r=>r.slice().reverse()),1,-1).omitted,0);
});
test('all existing Linbian and Laishe river ribbon faces remain finite, nonfolded and anchored',()=>{
 const main=makeLinbianRiver(geo);
 for(const data of [main,makeLaisheRiver(geo,main)]){
 const r=data.route.map(p=>[-1.26,-.7,0,.7,1.23].map(k=>[p.x+k*p.w*p.tail*p.nx,p.z+k*p.w*p.tail*p.nz]));check(r,2,1);}
});
test('Gangkou lower and upper reach ribbon retains centerlines and upward faces',()=>{
 const data=makeGangkouRiver(geo),r=data.profile(.11).map(s=>[-1,-.5,0,.5,1].map(k=>[s.p[0]+s.right[0]*k*s.width,s.p[1]+s.right[1]*k*s.width]));check(r,2,-1);
});
