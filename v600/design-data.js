// User supplied design anchors, not survey coordinates. The source bridge and lighthouse
// use existing independently grounded source points at runtime where available.
export const HEROES=[
 ['gaoping','高屏溪斜張橋',22.7686,120.4517,3.4,2.8,'bridge'],
 ['guchuan','霧臺谷川大橋',22.7322,120.6685,2.45,2.2,'bridge'],
 ['glass','山川琉璃吊橋',22.7092,120.6535,1.45,1.8,'bridge'],
 ['star','勝利星村',22.6756,120.4896,.38,2,'village'],
 ['tobacco','屏菸1936',22.668,120.4998,1.25,1.8,'factory'],
 ['park','屏東縣民公園',22.6625,120.497,.42,1.9,'park'],
 ['wanjin','萬金聖母聖殿',22.596,120.6105,.95,1.5,'church'],
 ['opera','潮州戲曲故事館／圓環',22.5508,120.5405,.46,1.4,'opera'],
 ['donglong','東隆宮黃金牌樓',22.4638,120.4494,.88,1.6,'gate'],
 ['ponds','林邊佳冬養殖魚塭',22.420,120.515,.34,0,'pond'],
 ['aquarium','國立海洋生物博物館',22.0465,120.6987,.78,2.4,'aquarium'],
 ['oldtown','恆春古城',22.0044,120.7438,.72,1.6,'gate'],
 ['sail','船帆石',21.9317,120.8235,.75,1.2,'rock'],
 ['lighthouse','鵝鑾鼻燈塔',21.90225,120.8526666667,1.15,2,'lighthouse'],
 ['vase','小琉球花瓶岩',22.3556,120.3808,.48,1.1,'rock'],
 ['baybridge','鵬灣跨海大橋',22.4487,120.4552,2.65,0,'baybridge'],
 ['seachurch','大鵬灣海上教堂',22.4525,120.4648,1.12,1.3,'church'],
 ['marina','濱灣碼頭／濱灣之心',22.4558,120.4712,.72,1.2,'marina'],
 ['oyster','蚵殼島',22.4426,120.474,.48,1.0,'oyster'],
 ['goddess','海之女神',22.4536,120.4628,.95,.9,'goddess'],
 ['qingzhou','青洲灣',22.4472,120.4558,.52,1.2,'beach'],
 ['visitor','大鵬灣遊客中心與濕地',22.459,120.4785,.55,1.5,'visitor']
].map(([id,name,lat,lon,height,r,kind])=>({id,name,lat,lon,height,r,kind}));
export const BEACHES=[
 ['鎮海／青洲灣',22.462,120.437,22.443,120.460,.8,'#d6c29f'],
 ['林邊佳冬礫岸',22.418,120.495,22.370,120.550,.38,'#a89d8a'],
 ['枋寮枋山礫岸',22.360,120.590,22.230,120.660,.58,'#cbb896'],
 ['車城海口後灣',22.095,120.715,22.035,120.695,.9,'#e2cfa7'],
 ['白沙灣',21.933,120.717,21.936,120.719,1.0,'#efe3c4'],
 ['南灣',21.963,120.764,21.957,120.776,1.05,'#efe3c4'],
 ['小灣大灣',21.942,120.802,21.947,120.796,1.0,'#efe3c4'],
 ['蛤板灣',22.337,120.362,22.334,120.359,.48,'#f2e8cf'],
 ['中澳沙灘',22.353,120.384,22.350,120.389,.48,'#f2e8cf']
].map(([name,lat,lon,lat2,lon2,width,color])=>({name,lat,lon,lat2,lon2,width,color}));
export const DESIGN_LIGHT=Object.freeze({exposure:1.06,sun:0xfff0d8,sunPower:2.2,sky:0x8ec5f8,ground:0xd9c7a8,hemi:.95,fill:0xcce2ff,fillPower:.35,fog:0xd9ecfa,fogDensity:.0014});
