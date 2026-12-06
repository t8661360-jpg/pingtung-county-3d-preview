import test from 'node:test';
import assert from 'node:assert/strict';
import {planCoastalWaterCells} from '../scenic-v30/v549-visual-model.js';
import {readFileSync} from 'node:fs';
const cover={w:3,h:1,west:0,north:1,dx:1,dy:-1,grid:new Uint8Array([80,40,80])};
const opts={geo:(x,y)=>[x,-y],townAt:x=>x<2?'coast':'other',landAt:()=>'main',heightAt:()=>0,clear:()=>true,targetTowns:['coast']};
test('adaptive footprint remains inside the same classified cell and passes clearance',()=>{
 const p=planCoastalWaterCells(cover,{...opts,clear:(x,z,r)=>r<.32});
 assert.equal(p.cells.length,1);assert.equal(p.resized,1);
 const c=p.cells[0];assert.ok(c.radius<.32&&c.scale<1&&c.x-c.hx>0&&c.x+c.hx<1);assert.equal(c.i,0);
});
test('adaptive footprint still rejects water, steep ground, roads and town boundaries',()=>{
 for(const o of [{landAt:()=>null},{heightAt:x=>x},{clear:()=>false},{townAt:x=>x>.6?'other':'coast'}]) assert.equal(planCoastalWaterCells(cover,{...opts,...o}).cells.length,0);
 const p=planCoastalWaterCells(cover,{...opts,landAt:x=>x>.24&&x<.76?'main':null});assert.equal(p.cells.length,1);assert.ok(p.cells[0].scale<1);
});
test('mobile water budget allocates to all eligible towns and reports omitted cells',()=>{
 const large={...cover,w:200,grid:new Uint8Array(200).fill(80)};
 const p=planCoastalWaterCells(large,{...opts,townAt:x=>x<190?'north':'south',targetTowns:['north','south'],mobile:true});
 assert.equal(p.cells.length,160);assert.equal(p.byTown.south,10);assert.equal(p.omittedByBudget,40);
 assert.equal(p.classified,p.eligible+p.rejected);assert.equal(p.eligible,p.cells.length+p.omittedByBudget);
});
test('overview uses independent existing reference paths and labels them non-navigable',()=>{
 const src=readFileSync(new URL('../scenic-v30/county-playtest.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.ok(src.includes('reference:[...referencePaths,...hengchunSurfaces].map(p=>p.points)'));
 assert.ok(html.includes('未核橋隧高程')&&html.includes('可通行道路'));
});
