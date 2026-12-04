import {test} from 'node:test';import a from 'node:assert/strict';import {shoreCamera} from '../bay-demo/shore-camera.js';
const v=[-2.5,2.5,3.8],equal=(x,y)=>Math.hypot(...x.map((p,i)=>p-y[i]))<1e-9;
test('single tap remains a path selection; crossing drag threshold never triggers it even if returning to the starting point',()=>{
 const c=shoreCamera(),standard=c.offset(...v);
 a(equal(standard,v));c.start(1,100,100);a(c.end(1,103,105));a(equal(c.offset(...v),standard));
 c.start(1,100,100);c.move(1,155,130);a(!equal(c.offset(...v),v));c.move(1,100,100);a(!c.end(1,100,100));
 c.reset();a(equal(c.offset(...v),v));
});
test('pinch and remaining pointer cannot become a tap; wheel and pinch stay bounded and above terrain',()=>{
 const c=shoreCamera();c.start(1,100,100);c.start(2,130,100);c.move(2,160,100);
 a(Math.hypot(...c.offset(...v))<Math.hypot(...v));
 a(!c.end(2,160,100));a(!c.end(1,100,100));
 c.start(3,50,90);c.cancel(3);a(!c.end(3,50,90));
 for(let i=0;i<120;i++)c.wheel(1000);
 a(Math.abs(Math.hypot(...c.offset(...v))/Math.hypot(...v)-1.85)<1e-9);
 c.start(4,50,50);c.move(4,100,4000);c.end(4,110,4000);a(c.offset(...v)[1]>0);
});
