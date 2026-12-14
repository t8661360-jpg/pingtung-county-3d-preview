// Named waterfront scenery views omit decorative game markers, without changing gameplay.
export function coastalSceneryMode(name,overview=false){
 return !overview&&['東港華僑市場｜來源建築輪廓','東港溪下游與雙港｜來源水岸','大鵬灣潟湖與跨海大橋','新園鹽埔｜OSM 養殖池輪廓縮景','大鵬灣西北側｜來源養殖池近景'].includes(name);
}
