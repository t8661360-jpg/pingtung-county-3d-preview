import test from 'node:test';import {smoothPlain,protectionGrid} from '../scenic-v30/protected-plain-v572.js';
function runChecks(){
 const w=21,h=21,n=w*h,i=10*w+10,base=new Float32Array(n).fill(10),mask=new Uint8Array(n),cfg={width:w,rows:h,pixelX:100,pixelY:100,sigmaM:100};
 const run=(height,protection=mask)=>smoothPlain({...cfg,height,protection});
 const checks=[];function check(name,ok){if(!ok)throw Error(name);checks.push(name);}
 check('flat unchanged',run(base).receipt.changed===0);
 const bump=base.slice();bump[i]=30;const before=bump.slice(),r=run(bump);
 check('spike reduced bounded',r.delta[i]===-300&&r.receipt.maxAbsCm<=300);
 check('source untouched',bump.every((x,j)=>x===before[j]));
 const protectedMask=mask.slice();protectedMask[i]=4;const p=run(bump,protectedMask);
 check('corridor and kernel protected',p.delta[i]===0&&p.delta[i+1]===0);
 const wet=bump.slice();wet[i-1]=0;check('sea protected',run(wet).delta[i]===0&&run(wet).delta[i-1]===0);
 const no=bump.slice();no[i+1]=NaN;check('nodata protected',run(no).delta[i]===0);
 const mountain=bump.slice();mountain[i+1]=150;check('mountain and neighbors protected',run(mountain).delta[i]===0&&run(mountain).delta[i+1]===0);
 check('edge protected',r.delta[0]===0);
 const high=new Float32Array(n).fill(60);high[i]=64;check('blend fades near 65m',Math.abs(run(high).delta[i])<10);
 const tr=[.001,0,120.4,0,-.001,22.5],cover={width:w,height:h,transform:tr,grid:new Uint8Array(n).fill(40)};cover.grid[i]=80;
 const m=protectionGrid({width:w,rows:h,transform:tr,cover,pondRings:[[[120.403,22.497],[120.404,22.497],[120.404,22.496]]],routeLines:[[[120.415,22.485],[120.417,22.485]]],marginM:250});
 check('water class protected',(m[i]&1)!==0);check('pond protected',(m[3*w+3]&2)!==0);check('road protected',(m[15*w+15]&4)!==0);check('dry cell outside all guards eligible',m[20*w]===0);
 check('pond buffer includes initial test cell',(m[0]&2)!==0);
 return checks;
}
test('protected lowland smoothing invariants',()=>runChecks());
