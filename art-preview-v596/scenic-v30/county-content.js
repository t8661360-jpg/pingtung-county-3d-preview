import {ELUANBI_REFERENCE} from './eluanbi-source-v579.js';
export const ATLAS_PROFILE='https://www.i-pingtung.com/townshipintroduction';
export const FERRY_INFO='https://www.dbnsa.gov.tw/zh-TW/PlanTrip/articles?a=162';
export const RAIL_INFO='https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip126/query';
export const COUNTY_BOUNDS='https://data.gov.tw/dataset/7441';
export const WELFARE_INFO='https://www.mohw.gov.tw/SS/cp-4528-48219-204.html';

// Each township has its own stop. "scene" opens an existing playable setting;
// serviceZone sends the player to that regional venue, never to a fabricated facility.
export const GUIDE={
 T01:['平原','城市與眷村','pingtung','pingtung'],
 T02:['平原','鐵道、戲曲與街市','chaozhou','chaozhou'],
 T03:['海岸','港灣、海產與迎王','donggang','donggang'],
 T04:['半島','古城與墾丁海岸','hengchun','hengchun'],
 T05:['平原','農田與河岸','','pingtung'], T06:['平原','六堆客庄與生活街區','','pingtung'],
 T07:['平原','客家聚落與老車站','linluo','pingtung'],
 T08:['平原','田園與親子生活','jiuru','jiuru'], T09:['平原','溪畔與農產聚落','','yanpu'],
 T10:['平原','溪谷、綠廊與果園','yanpu','yanpu'], T11:['山麓','沿溪果園與山景','','yanpu'],
 T12:['山麓','客庄、美食與山麓聚落','','neipu'], T13:['平原','六堆歷史與地方信仰','neipu','neipu'],
 T14:['平原','木造舊站與樂齡生活','zhutian','zhutian'], T15:['平原','南六堆農村與傳統民居','','chaozhou'],
 T16:['海岸','南迴門戶與鐵道藝術','fangliao','fangliao'], T17:['海岸','高屏溪河口與漁鄉','','donggang'],
 T18:['平原','平原水路與生態公園','kanding','donggang'], T19:['海岸','潮間帶、漁塘與濕地','linbian','donggang'],
 T20:['平原','糖業、老車站與田園','nanzhou','donggang'], T21:['海岸','客庄古蹟與養殖海岸','','fangliao'],
 T22:['離島','珊瑚礁、沙灘與海龜','',''],
 T23:['半島','海灣、溫泉與落山風','','hengchun'], T24:['半島','候鳥、東海岸與半島村落','','hengchun'],
 T25:['海岸','南迴山海走廊','','fangliao'], T26:['山麓','部落工藝與山門地景','','yanpu'],
 T27:['山地','魯凱聚落與山谷石板文化','','yanpu'], T28:['山麓','部落與山麓文化地景','','neipu'],
 T29:['山地','北大武山與排灣文化','dawu','neipu'], T30:['山地','河谷與排灣部落','','chaozhou'],
 T31:['山地','山谷與排灣聚落','','fangliao'], T32:['山地','南迴山林與部落地景','','fangliao'],
 T33:['半島','東岸草原與半島山地','','hengchun']
};
export const VENUES={pingtung:'屏東社福綜合館',yanpu:'鹽埔社福館',neipu:'內埔社福綜合館',donggang:'東港社福綜合館',chaozhou:'潮州社福服務中心',fangliao:'枋寮中心服務標記',hengchun:'恆春社福館',jiuru:'九如社福館',zhutian:'竹田老人文康中心'};
export const VENUE_PINS=[
 ['T01',120.496,22.681],['T02',120.539,22.544],['T03',120.466,22.462],['T04',120.743,22.012],['T08',120.492,22.734],['T10',120.564,22.744],['T13',120.567,22.622],['T14',120.54,22.586],['T16',120.603,22.36]
];
// Educational railway tracing, ordered as the Taiwan Railways station directory.
// These are cartographic marker positions, not for directions or station entrances.
export const STATIONS=[
 ['六塊厝',120.466,22.669,'T01'],['屏東',120.486,22.669,'T01'],['歸來',120.502,22.652,'T01'],
 ['麟洛',120.515,22.634,'T07'],['西勢',120.527,22.615,'T14'],['竹田',120.54,22.586,'T14'],
 ['潮州',120.536,22.551,'T02'],['崁頂',120.514,22.514,'T18'],['南州',120.508,22.491,'T20'],
 ['鎮安',120.513,22.457,'T19'],['林邊',120.516,22.434,'T19'],['佳冬',120.548,22.417,'T21'],
 ['東海',120.572,22.403,'T16'],['枋寮',120.595,22.368,'T16'],
 ['加祿',120.625,22.331,'T25'],['內獅',120.638,22.307,'T25'],['枋山',120.659,22.269,'T32'],
];
export const ROAD_SKETCH=[
 {name:'台1線｜平原南下',points:[[120.455,22.681],[120.488,22.679],[120.529,22.647],[120.562,22.61],[120.555,22.563],[120.55,22.507],[120.568,22.465],[120.603,22.421],[120.6,22.369],[120.63,22.317],[120.644,22.267],[120.68,22.194]]},
 {name:'台17線｜西部沿海',points:[[120.443,22.517],[120.453,22.49],[120.461,22.471],[120.487,22.445],[120.526,22.432],[120.567,22.415],[120.603,22.421]]},
 {name:'台26線｜恆春半島',points:[[120.68,22.194],[120.704,22.131],[120.716,22.073],[120.746,22.013],[120.767,21.969],[120.808,21.942],[120.852,21.903]]}
];
export const FERRY=[[120.444,22.466],[120.425,22.452],[120.398,22.410],[120.386,22.37],[120.389,22.353]];
export const BEACHES=[
 {town:'T22',name:'中澳沙灘',points:[[120.386292,22.3514458],[120.3876606,22.3509827],[120.3887006,22.3502214]],url:'https://www.dbnsa.gov.tw/attraction/AttractionPage?a=254'},
 {town:'T04',name:'墾丁南灣',points:[[120.758,21.964],[120.767,21.961],[120.776,21.957]],url:'https://www.wra.gov.tw/News_Content.aspx?n=3253&s=19361'},
 {town:'T04',name:'白沙灣',points:[[120.7162433,21.9347331],[120.7173843,21.9342376],[120.7184316,21.93361]],url:'https://www.wra.gov.tw/News_Content.aspx?n=3253&s=19361'},
 {town:'T22',name:'蛤板灣',points:[[120.3598455,22.3342701],[120.3601901,22.3345881],[120.3603869,22.3349821]],url:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=231'}
];
export const SPECIES=[
 {town:'T29',name:'臺灣長鬃山羊',kind:'山林',note:'臺灣特有種。北大武山林域有紀錄。',at:[120.738,22.629],url:'https://kgonline.forest.gov.tw/introduction/index.php?parent_id=192'},
 {town:'T24',name:'灰面鵟鷹',kind:'天空',note:'秋季過境的候鳥，滿州是夜棲區之一；不是屏東特有種。',at:[120.853,22.034],url:'https://www.ktnp.gov.tw/cp.aspx?n=878A02401BC1B95E'},
 {town:'T22',name:'綠蠵龜',kind:'海洋',note:'小琉球近海有紀錄。保持距離、不追逐、不觸碰；不是屏東特有種。',at:[120.363,22.332],url:'https://www.dbnsa.gov.tw/zh-tw/experience/JourneyPage?a=344'}
];

// Local landmarks can use the lightweight map model; this does not imply an accessible interior.
export const LOCAL_SIGHTS={
 T01:{name:'勝利星村創意生活園區',description:'屏東市青島街一帶，從黑瓦、低矮磚牆與庭院看舊眷舍。這裡是可走近的遊戲街廓縮景，不代表真實住家或園區室內動線。',source:'https://www.tad.gov.tw/m1.aspx?id=A12-00501&sNo=0001016',at:[120.48449,22.678632],model:'victory-village'},
 T03:{name:'東港東隆宮金牌樓',description:'從金牌樓認識東港迎王平安祭典。東隆宮位在東隆街 21-1 號。此處為遊戲縮景，並非船頭路的屏東縣王船文化館。',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=181',at:[120.44852,22.46314],model:'donggang-gate'},
 T21:{name:'佳冬蕭宅（蕭家古厝）',description:'沿著庭院與堂屋的中軸看五進合院，認識六堆客庄的大宅格局。屏東縣定古蹟；開放狀態請查管理單位。',source:'https://nchdb.boch.gov.tw/assets/advanceSearch/monument/19851127000088',at:[120.5485,22.4108]},
 T04:{name:'鵝鑾鼻燈塔',description:'位於恆春半島南端岬角，1883年竣工啟用，2024年指定為國定古蹟。依遊戲陸地及交通淨空決定是否可呈現步道。步道與外觀為縮景，不是實地導航或開放資訊。',source:'https://nchdb.boch.gov.tw/assets/overview/monument/20240318000001',at:[...ELUANBI_REFERENCE.at],model:'eluanbi'}
};
