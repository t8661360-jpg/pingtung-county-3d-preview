// Independent NLSC 1150409 components. Never connect the unbuilt coast.
// These horizontal references are not routing edges or certified open roads.
import {PRIMARY_ROAD_SOURCE} from './primary-road-source-v539.js?v=v539';
import {HIGHWAY26} from './southern-transport-centerlines.js?v=20261204-south-corridors';
export const HENGCHUN_ROAD_RECEIPT=Object.freeze({
 source:'https://data.gov.tw/dataset/73232', archive:15961707782,
 countyRouteList:'https://www.thb.gov.tw/News.aspx?n=107&sms=13789&PageSize=200&page=1',
 missingConnections:['港口至港仔','旭海至臺東南田'],
 countyRoutes:[{code:'200',from:'恆春',to:'港仔',km:32.677,status:'source-geometry-pending'},{code:'200甲',from:'新庄',to:'港口',km:3.801,status:'source-geometry-pending'}]
});
export function hengchunRoadReferences(){
 const parts=PRIMARY_ROAD_SOURCE.find(r=>r.route===26)?.parts??[];
 const western=parts[2],eastern=parts[3],end=HIGHWAY26.at(-1);
 if(!western||!eastern||eastern.length!==59||western.length!==91)throw Error('Tai 26 source revision requires review');
 let k=-1,gap=Infinity;
 for(let i=0;i<western.length;i++){const d=Math.hypot((western[i][0]-end[0])*.925,western[i][1]-end[1]);if(d<gap){gap=d;k=i;}}
 if(k<0||k>=western.length-1||gap>.002)throw Error('Tai 26 west extension anchor requires review');
 return [
  {name:'台26線｜鵝鑾鼻至港口來源補段',route:26,points:western.slice(k),status:'horizontal-source',component:2},
  {name:'台26線｜港仔至旭海來源段',route:26,points:eastern.slice(),status:'horizontal-source',component:3}
 ];
}
