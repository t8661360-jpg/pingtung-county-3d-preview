'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test');
const read=name=>import('data:text/javascript;base64,'+fs.readFileSync(__dirname+'/scenic-v30/'+name).toString('base64'));
const toWorld=(x,z)=>[(x-312)*.39,(z-532)*.39];
test('select one contiguous west shore arc only, no eastern arc or reroute',async()=>{
 const [{COUNTY_SHORES},{marineArc,shoreSlices}]=await Promise.all([read('county-v48-shore.js'),read('southwest-shore-profile.js')]);
 const line=marineArc(COUNTY_SHORES[0]);
 assert.deepEqual(line[0],[346.4,578]);assert.deepEqual(line.at(-1),[412.5,702]);
 assert.equal(line.length,47);
 assert.ok(line.every((p,i)=>i===0||Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])<8));
 assert.deepEqual(marineArc(COUNTY_SHORES[1]),[]);
 const s=shoreSlices(COUNTY_SHORES[0],toWorld);
 assert.ok(s.length>140&&s.length<165);
 assert.ok(s.at(-1).d>59&&s.at(-1).d<61);
 assert.ok(s.every((x,i)=>x.normal[0]<-.4&&Math.abs(Math.hypot(...x.normal)-1)<1e-9&&(!i||x.d-s[i-1].d<=.4601)));
});
test('continuous slope descends below sea, with no elevated endcaps',async()=>{
 const [{COUNTY_SHORES},{shoreSlices,SEA_PLANE}]=await Promise.all([read('county-v48-shore.js'),read('southwest-shore-profile.js')]);
 const s=shoreSlices(COUNTY_SHORES[0],toWorld), mid=s[Math.floor(s.length/2)].bands;
 assert.equal(s[0].ends,0);assert.equal(s.at(-1).ends,0);
 assert.ok(mid.every((p,i)=>i===0||p.y<mid[i-1].y));
 assert.ok(mid.find(p=>p.kind==='swash').y>SEA_PLANE);
 assert.ok(mid.find(p=>p.kind==='submerged').y<SEA_PLANE);
});
test('visual slope fades before the three conservatively reserved river openings',async()=>{
 const [{COUNTY_SHORES},{shoreSlices}]=await Promise.all([read('county-v48-shore.js'),read('southwest-shore-profile.js')]);
 const shore=shoreSlices(COUNTY_SHORES[0],toWorld);
 const geo=(x,y)=>toWorld(88+(x-120.30)*872,66+(22.90-y)*945);
 const mouths=[[120.6085,22.34313,3.15],[120.63785,22.30895,2.2],[120.654,22.2555,3.25]].map(([x,y,radius])=>({at:geo(x,y),radius}));
 const split=shoreSlices(COUNTY_SHORES[0],toWorld,{mouths});
 assert.equal(split.length,shore.length); assert.deepEqual(split.map(s=>s.p),shore.map(s=>s.p));
 for(const {at,radius} of mouths){
  assert.ok(split.filter(x=>Math.hypot(x.p[0]-at[0],x.p[1]-at[1])<radius).length>=3);
  assert.ok(split.filter(x=>Math.hypot(x.p[0]-at[0],x.p[1]-at[1])<radius).every(x=>x.gap===0));
 }
 assert.ok(split.filter(s=>s.gap===1).length>70);
 assert.ok(split.some(s=>s.gap>0&&s.gap<1));
});
test('material alpha fades smoothly at sea edge and at the river reserve',async()=>{
 const {shoreOpacity}=await read('southwest-shore-profile.js');
 assert.equal(shoreOpacity(7,1),0);assert.equal(shoreOpacity(4,0),0);
 assert.ok(shoreOpacity(6,1)<.05);assert.ok(shoreOpacity(3,1)>.95);
 const a=[0,.1,.2,.4,.6,.8,1].map(x=>shoreOpacity(4,x));
 assert.ok(a.every((x,i)=>i===0||x>a[i-1]));
 assert.ok(a[1]<.04);
});
