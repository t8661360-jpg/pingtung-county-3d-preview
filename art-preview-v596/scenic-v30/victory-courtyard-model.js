// Game-scale interpretive courtyard, not a reconstruction or a map of current access.
export const VICTORY_COURTYARD_SOURCES=Object.freeze([
 'https://www.tad.gov.tw/m1.aspx?id=A12-00501&sNo=0001016',
 'https://tcmb.culture.tw/zh-tw/detail?id=683171&indexCode=Culture_Object',
 'https://summer.pthg.gov.tw/'
]);
export const VICTORY_WALK=Object.freeze({length:23.8,clearHalfWidth:1.14,indoor:false,title:'勝利星村・眷舍與庭院'});
export const VICTORY_STOPS=Object.freeze([
 Object.freeze({at:0,title:'青島街側',detail:'屏東市的勝利星村從官舍與眷村聚落演變而來；這裡是遊戲縮景。'}),
 Object.freeze({at:7,title:'並排的老屋庭院',detail:'觀察日式宿舍的斜屋頂、木牆和磚基，房舍之間留有院落。'}),
 Object.freeze({at:16,title:'從眷舍到生活園區',detail:'老屋經修復後成為文化與創意聚落。場景中的店牌和路線不是現地店家地圖。'}),
 Object.freeze({at:23.8,title:'巷尾回望',detail:'可沿原路返回，或按返回縣圖，回到原本的角色位置。'})
]);
export const VICTORY_HOUSES=Object.freeze([
 {x:-4.1,z:-2.8,sx:4.3,sz:3.0,porch:.45,roof:0x594e46,wall:0xd8c5a6},
 {x:4.4,z:-4.8,sx:4.8,sz:3.0,porch:.49,roof:0x554946,wall:0xe4d2ad},
 {x:-4.9,z:-11.0,sx:5.0,sz:3.24,porch:.53,roof:0x614f46,wall:0xc4b28f},
 {x:4.4,z:-12.0,sx:4.0,sz:3.45,porch:.55,roof:0x565650,wall:0xd6c7a6},
 {x:-4.3,z:-19.6,sx:4.2,sz:2.9,porch:.45,roof:0x66564d,wall:0xe2cfaa},
 {x:4.6,z:-19.7,sx:4.5,sz:3.18,porch:.55,roof:0x4e4b48,wall:0xd4c199}
].map(Object.freeze));
function clamp(x){return Number.isFinite(x)?Math.max(0,Math.min(x,VICTORY_WALK.length)):0;}
export function victoryCourtyardAt(distance){
 const at=clamp(distance);
 return {at,x:.24*Math.sin(at*.27),z:.85-at,stop:[...VICTORY_STOPS].reverse().find(s=>at>=s.at)};
}
export function clearVictoryCourtyard(h){
 return !!h&&[h.x,h.z,h.sx,h.sz,h.porch].every(Number.isFinite)&&h.sx>0&&h.sz>0&&h.porch>=0
  &&Math.abs(h.x)-h.sx/2-h.porch>=VICTORY_WALK.clearHalfWidth+.24;
}
