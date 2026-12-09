/** Small playable exhibit, not a reconstruction of every real-world lane or operating schedule. */
export const BAY_BRIDGE={
 name:'鵬灣跨海大橋',
 location:[120.45483,22.4492],
 source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=198',
 halfSpan:13,
 width:3.9
};
export const deckHeight=x=>.82+1.85*Math.exp(-((Math.max(0,Math.abs(x-1.93)-1.93)/10.2)**2));
export const BANK_APPROACHES=[[-15,-13],[13,15]].map(([from,to])=>({from,to,yFrom:deckHeight(from),yTo:deckHeight(to)}));
export function allowedBridgeStep(from,to,state){
 if(Math.abs(to)>BAY_BRIDGE.halfSpan+2)return false;
 const overlap=Math.min(from,to)<3.85&&Math.max(from,to)>.02;
 return !(overlap&&state>.001);
}
export function mayOpenDeck(x,opened){return opened||x<=.02||x>=3.85;}
export function saveCountyReturn({pos,look,overview}){
 return {pos:[...pos],look:look?[...look]:null,overview:!!overview};
}

// Gameplay overlook: the fixed raised deck west of the movable leaf, not a surveyed attraction.
export function atBayLookout(x,z=0){
 return Number.isFinite(x)&&Number.isFinite(z)&&x>=-3.15&&x<=-.7&&Math.abs(z)<=1.74;
}

// Model camera places, not navigable positions or exact real-world view bearings.
export function bayCrestCamera(x,z,direction='lagoon'){
 const deck=deckHeight(x);
 if(direction==='sea')return {position:[x-2,deck+5.0,z-1.9],look:[-19,.12,-15.3]};
 return {position:[x-5,deck+4.4,z-8],look:[4,.85,10]};
}
