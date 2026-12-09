import {measureRoute,sampleRoute} from './county-world-model.js';
import {deckHeight,allowedBridgeStep} from './bay-crossing-model.js';
// Art-directed circuit in model coordinates. Landmark order is based on the official tourism cycling route.
export const BAY_BIKE_SOURCE='https://www.dbnsa.gov.tw/zh-tw/Experience/Articles?a=330';
export const LOOPSITES=['大鵬灣單車站','落日灣','右岸濕地','崎峰濕地','濱灣碼頭','鵬灣跨海大橋'];
const pts=[[-14.4,.87],[-23,3],[-31,12],[-34,24],[-28,36],[-15,41],[-2,42],[14,39],[25,32],[32,21],[30,10],[23,3],[13,.87],[-13,.87],[-14.4,.87]];
export const BAY_BIKE=measureRoute(pts);
export const BAY_BIKE_MARKERS=[0,3,5,8,10,13].map((i,k)=>({name:LOOPSITES[k],point:pts[i],distance:BAY_BIKE.prefix[i]}));
export const BIKE_SPEED=10.4;
function onBridgeDistance(d){return d>=BAY_BIKE.prefix[12]&&d<=BAY_BIKE.prefix[13];}
export function sampleBayBike(distance){
 const d=Math.max(0,Math.min(BAY_BIKE.length,distance));
 const p=sampleRoute(BAY_BIKE,d);
 const y=onBridgeDistance(d)?deckHeight(p.x)+.13:.81;
 return {...p,y,d,finished:d>=BAY_BIKE.length};
}
/** Lift and cyclist use the same collision interval. The frame loop supplies small elapsed steps. */
export function advanceBayBike(from,delta,angle){
 if(!Number.isFinite(from)||!Number.isFinite(delta))return {position:sampleBayBike(0),blocked:false};
 const end=Math.max(0,Math.min(BAY_BIKE.length,from+delta));
 const steps=Math.ceil(Math.abs(end-from)/.15)||1;
 let d=from;
 for(let i=1;i<=steps;i++){
  const next=from+(end-from)*i/steps;
  if(onBridgeDistance(d)&&onBridgeDistance(next)){
   const x0=sampleBayBike(d).x,x1=sampleBayBike(next).x;
   if(!allowedBridgeStep(x0,x1,angle))return {position:sampleBayBike(d),blocked:true};
  }
  d=next;
 }
 return {position:sampleBayBike(end),blocked:false};
}
