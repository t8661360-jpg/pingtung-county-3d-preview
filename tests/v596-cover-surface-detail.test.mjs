import test from 'node:test';
import assert from 'node:assert/strict';
import {forestCanopyTile} from '../scenic-v30/forest-surface-v559.js';
import {FOREST_DETAIL,forestSurfaceUV,buildForestDetailTile,patchCoverSurfaceDetail} from '../scenic-v30/cover-surface-detail-v596.js';
test('larger original canopy tile keeps nominal crown spacing and deterministic RGBA',()=>{
 const t=buildForestDetailTile(),other=buildForestDetailTile();
 assert.equal(t.size,256);assert.equal(t.rgba.length,256*256*4);assert.deepEqual(t.rgba,other.rgba);
 assert.ok(Math.abs(FOREST_DETAIL.period/FOREST_DETAIL.cells-4.8/12)<1e-12);
 assert.ok(t.sample(.23,.77).every((v,i)=>Math.abs(v-t.sample(1.23,-.23)[i])<1e-10));
 assert.ok(t.rgba.every((v,i)=>i%4!==3||v===255));
});
export function repeatMetrics(){
 const old=forestCanopyTile(),next=buildForestDetailTile(),diff=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0)/3;
 let legacyX=0,legacyZ=0,nextX=0,nextZ=0,count=0;
 for(let i=0;i<32;i++)for(let j=0;j<32;j++){
  const x=i*.69-11,z=j*.77-12,g=.5+.25*Math.sin(x*.3+z*.1),u=forestSurfaceUV(x,z,g),a=next.sample(...u);
  legacyX+=diff(old.sample(x/4.8,z/4.8),old.sample((x+4.8)/4.8,z/4.8));
  legacyZ+=diff(old.sample(x/4.8,z/4.8),old.sample(x/4.8,(z+4.8)/4.8));
  nextX+=diff(a,next.sample(...forestSurfaceUV(x+4.8,z,g)));
  nextZ+=diff(a,next.sample(...forestSurfaceUV(x,z+4.8,g)));count++;
 }
 return {count,legacyX:legacyX/count,legacyZ:legacyZ/count,nextX:nextX/count,nextZ:nextZ/count,oldBytes:old.rgba.length,newBytes:next.rgba.length};
}
test('rotated larger repeat reduces exact old axis repetition without stretching nominal scale',()=>{
 const r=repeatMetrics();assert.ok(r.legacyX<1e-10&&r.legacyZ<1e-10);assert.ok(r.nextX>.08&&r.nextZ>.08);
 const a=forestSurfaceUV(0,0,.5),b=forestSurfaceUV(8,0,.5);
 assert.ok(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-1)<1e-8);
 assert.deepEqual(forestSurfaceUV(1,2,-1),forestSurfaceUV(1,2,0));assert.equal(forestSurfaceUV(NaN,1,.5),null);
});
test('guarded shader patch preserves masks, one forest lookup and original field footprints',()=>{
 const raw='float forestMask=smoothstep(.55,.94,lc.b);\nfloat grove=artFbm(countyWorld.xz*.65+31.);\nvec3 forestTexel=texture2D(forestCanopyMap,countyWorld.xz/4.8).rgb;\nfloat cropMask=smoothstep(.48,.94,lc.r);\nfloat cropBank=1.-smoothstep(.018,.085,min(min(cropTile.x,1.-cropTile.x),min(cropTile.y,1.-cropTile.y)));';
 const s=patchCoverSurfaceDetail(raw);assert.ok(s.includes('forestMask=smoothstep(.55,.94,lc.b)')&&s.includes('cropMask=smoothstep(.48,.94,lc.r)'));
 assert.equal(s.split('texture2D(forestCanopyMap,').length,2);assert.ok(s.includes('forestUV')&&!s.includes('countyWorld.xz/4.8'));
 assert.ok(s.includes('cropBankAA=min(.08,length(fwidth(cropP/vec2(.75,.58))))'));
 assert.equal(patchCoverSurfaceDetail(raw+raw),null);assert.equal(patchCoverSurfaceDetail(''),null);
});
