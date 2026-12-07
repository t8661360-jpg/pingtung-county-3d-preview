// V5.61: real-source landmarks stay at their recorded source anchors; only game concepts may seek a nearby safe location.
import {fixedSitePolicy,anchoredMiniature} from './fixed-ground-v561.js?v=v561';
export const PLACES=[
 ['dajian-deck','大尖山觀景平台（遊戲設計）','T04',120.8025,21.9515,'deck',1.45,'user-concept',.8],
 ['county-park','屏東縣民公園','T01',120.4939,22.6588,'park',1.95,'https://www.1968services.tw/travel/C1_376530000A_000333',.18],
 ['nmmba','國立海洋生物博物館','T23',120.69889,22.04607,'museum',1.95,'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=202',1.18],
 ['south-gate','恆春古城南門','T04',120.74476719,22.00085253,'oldgate',1.35,'https://www.vrbyby.com.tw/tw/scenery_view.php?serno=1405&tbname=scenerys',.14],
 ['fuan','車城福安宮','T23',120.71088,22.07098,'temple',1.85,'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=225',-.26],
 ['gateway-ligang','里港迎賓牌坊（遊戲設計）','T09',120.4965,22.7905,'welcome',1.12,'user-concept',-1.1],
 ['gateway-gaoping-cable','斜張橋東側迎賓牌坊（遊戲設計）','T08',120.4576,22.7623,'welcome',1.12,'https://www.1968services.tw/cam/n3-s-387k%2B260',-1.3],
 ['gateway-gaoping-highway','高屏大橋迎賓牌坊（遊戲設計）','T01',120.4573304,22.6528731,'welcome',1.12,'NLSC ROAD SHP 1150409; tai1 approach',-1.3],
 ['gateway-shuangyuan','雙園大橋迎賓牌坊（遊戲設計）','T17',120.442757,22.4966753,'welcome',1.12,'NLSC ROAD SHP 1150409; tai17 approach',-1.3]
].map(([id,name,town,lng,lat,kind,radius,source,yaw])=>({id,name,town,at:[lng,lat],kind,radius,source,yaw}));
export function placeMiniature(spec,{geo,townAt,landAt,heightAt,clear,maxOffset=4}){
 if(fixedSitePolicy(spec))return anchoredMiniature(spec,{geo,townAt,landAt,heightAt,clear});
 const anchor=geo(...spec.at);if(!anchor.every(Number.isFinite))return null;
 for(const scale of [1,.8,.65]){
  const radius=spec.radius*scale;
  for(let i=0;i<=Math.ceil(maxOffset/.25);i++){
   const d=Math.min(maxOffset,i*.25);
   for(let k=0;k<(i?24:1);k++){
    const a=k*Math.PI/12,p=[anchor[0]+d*Math.cos(a),anchor[1]+d*Math.sin(a)],y=heightAt(...p);
    if(!Number.isFinite(y)||!clear(...p,radius))continue;
    const probes=[p,...Array.from({length:16},(_,j)=>[p[0]+radius*Math.cos(j*Math.PI/8),p[1]+radius*Math.sin(j*Math.PI/8)])];
    if(!probes.every(q=>townAt(...q)===spec.town&&landAt(...q)==='main'&&Number.isFinite(heightAt(...q))&&Math.abs(heightAt(...q)-y)<=.18))continue;
    return {point:p,anchor,y,scale,radius,offset:d};
   }
  }
 }
 return null;
}
export function riverBoundarySegments(points,{nearWater,minZ,maxZ}){
 const out=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(m[1]>=minZ&&m[1]<=maxZ&&nearWater(...m)&&Math.hypot(a[0]-b[0],a[1]-b[1])>0)out.push([a,b]);
 }
 return out;
}
