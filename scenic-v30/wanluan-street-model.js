// Local cultural vignette, not a surveyed road, storefront inventory or travel directions.
export const WANLUAN_SOURCES=Object.freeze([
 'https://tcmb.culture.tw/zh-tw/detail?id=558532&indexCode=Culture_Place',
 'https://romantichakka.hakka.gov.tw/zh-TW/attraction/Spot?a=928&id=731'
]);
export const WANLUAN_STREET=Object.freeze({
 title:'萬巒豬腳街', roads:Object.freeze(['民和路','褒忠路']), origin:'屏東縣萬巒鄉萬巒村',
 style:'客庄飲食街區縮景，非店家地圖', walkwayHalf:1.55, laneHalf:2.45, length:29
});
const NAMES=['客庄滋味','萬巒小食','粄條小舖','街口老灶','滷香食堂','客家食材'];
export const WANLUAN_SHOPS=Object.freeze(Array.from({length:12},(_,i)=>{
 const side=i%2===0?-1:1,run=Math.floor(i/2),z=1-4.5*run;
 return Object.freeze({label:NAMES[(run+(side===1?2:0))%NAMES.length],x:side*(5.48+(run%2)*.13),z,
  width:3.15+(run%3)*.10,depth:3.8,awning:1.1,stories:run%3===1?2:1,
  paint:['#e3c7a1','#d9a386','#cad2b2','#bfd0cc'][i%4],
  trim:['#876948','#8c5750','#467567','#5d7d8a'][i%4]});
}));
export const WANLUAN_STOPS=Object.freeze([
 Object.freeze({at:0,label:'民和路街口',detail:'這裡是萬巒客庄飲食街區的遊戲縮景。'}),
 Object.freeze({at:13,label:'客庄食物風景',detail:'除豬腳，街區也有粄條、客家小炒及傳統食材。'}),
 Object.freeze({at:29,label:'褒忠路口',detail:'民和路與褒忠路口一帶形成在地飲食街景；店面是創作原型。'})
]);
const safe=n=>Number.isFinite(n)?Math.max(0,Math.min(WANLUAN_STREET.length,n)):0;
export function wanluanWalk(distance){
 const at=safe(distance);return {at,x:Math.sin(at*.18)*.55,z:2-at,stop:[...WANLUAN_STOPS].reverse().find(s=>s.at<=at)};
}
export function wanluanStep(distance,direction,delta){
 return safe(safe(distance)+Math.sign(Number(direction)||0)*Math.max(0,Math.min(.22,Number(delta)||0))*2.35);
}
export function clearWanluanShop(s){
 if(![s.x,s.width,s.awning].every(Number.isFinite)||s.width<=0||s.awning<0)return false;
 return Math.abs(s.x)-s.width/2-s.awning>WANLUAN_STREET.laneHalf;
}
