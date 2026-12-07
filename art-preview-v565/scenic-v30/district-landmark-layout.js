// Public location references identify the real sites; positions and shapes in
// the game are original miniatures, not survey coordinates or scale replicas.
import {ISLANDS,coastRadius,insideIsland,insideDonggangLagoon} from './islands.js';
import {WALK_ROADS,distanceToSegment} from './roads.js';
import {buildRailLayout} from './railway-route.js';
import {planPonds} from './pond-layout.js';
import {ferryRoute} from './ferry.js';
import {railFootprintClear} from './terrain-rail-clearance.js';

export const DISTRICT_SIGHTS=Object.freeze({
 yanpu:{name:'隘寮溪鹽埔段綠色隧道',description:'隘寮溪堤防的綠蔭自行車道，從鹽埔朝山脈與溪谷望去。',source:'https://www.i-pingtung.com/pingtung/view/隘寮溪鹽埔段堤防自行車道綠色隧道',size:[1.40,.75],angle:2.3},
 pingtung:{name:'勝利星村',description:'保存日式宿舍與眷村生活記憶的街區；留意木窗、黑瓦和庭院。',source:'https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_376530000a_000001',size:[1.44,1.12],angle:2.4},
 neipu:{name:'六堆天后宮',description:'內埔老街的六堆信仰地標，常與一旁的昌黎祠一起走訪。',source:'https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=274',size:[1.18,1.09],angle:5.05},
 donggang:{name:'東隆宮金牌樓',description:'東港迎王信仰的重要場域，金色牌樓是廟埕入口最顯眼的地標。',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=181',size:[1.24,1.05],angle:2.85},
 chaozhou:{name:'屏東戲曲故事館',description:'舊潮州郵局的紅磚與黑瓦如今保存地方戲曲、掌中戲的故事。',source:'https://ezgo.ardswc.gov.tw/zh-tw/spot/1616/',size:[1.1,.86],angle:2.3},
 fangliao:{name:'枋寮鐵道藝術村',description:'舊鐵道宿舍成為展演與創作街區，從枋寮車站步行可到。',source:'https://www.i-pingtung.com/pingtung/view/枋寮鐵道藝術村(枋寮f3藝文特區)',size:[1.29,.9],angle:3.8},
 hengchun:{name:'恆春古城南門',description:'又稱明都門，磚石門洞上還保留帶屋簷的城樓。',source:'https://tcmb.culture.tw/zh-tw/detail?id=566736&indexCode=Culture_Object',size:[1.23,.8],angle:4.4},
 jiuru:{name:'九如三山國王廟',description:'九如的三山國王信仰地標，以翹脊與紅磚護龍呈現。',source:'https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=141',size:[1.00,1.04],angle:3.8},
 zhutian:{name:'竹田驛園',description:'保留日式木造舊站、古井等鐵道生活痕跡；不是今天的營運站房。',source:'https://romantichakka.hakka.gov.tw/zh-tw/attraction/Spot?a=928&id=1885',size:[1.06,.77],angle:2.3},
 xiaoliuqiu:{name:'花瓶岩',description:'海蝕留下上寬下窄的珊瑚礁岩，岩頂可見一小簇綠植。',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=222',size:[.76,.69],angle:1.75,shore:true},
 linluo:{name:'徐家祖堂',description:'麟洛客家祖堂以燕尾屋脊、紅磚門柱、禾埕和單側橫屋為特色。',source:'https://tcmb.culture.tw/zh-tw/detail?id=20110922000001&indexCode=BOCH_CountryCulture_12',size:[1.05,.97],angle:2.0},
 kanding:{name:'崁頂生態公園',description:'從生態池、疏林棧道到水車，把平原聚落的綠地縮成一景。',source:'https://www.i-pingtung.com/pingtung/view/崁頂生態公園',size:[1.48,1.06],angle:1.6},
 nanzhou:{name:'南州糖廠',description:'保留砂糖倉庫等糖業記憶，以貨棚、五分車和煙囪呈現產業景觀。',source:'https://www.taisugar.com.tw/Chinese/Attractions_detail.aspx?n=10048&s=62',size:[1.25,1.04],angle:2.1},
 linbian:{name:'崎峰濕地',description:'林邊的潮間帶濕地，以九曲棧橋、賞鳥設施與木造瞭望塔呈現。',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=194',size:[1.32,1.12],angle:1.35},
});
const range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
export function landmarkPlacements({obstacles=[],rail=buildRailLayout(ISLANDS),track=rail.points,modelExtents={}}={}){
 const out=[];
 const stations=rail.stations||[];
 const segments=track.map((point,i)=>[point,track[(i+1)%track.length]]);
 const ferry=ferryRoute('donggang','xiaoliuqiu');
 const waterLanes=ferry.slice(1).map((p,i)=>[ferry[i],p]);
 const avoid=[...obstacles,...planPonds(rail.points).filter(p=>p.x!=null).map(p=>({x:p.x,z:p.z,r:p.rx+.24}))];
 for(let index=0;index<ISLANDS.length;index++){
  const island=ISLANDS[index],def=DISTRICT_SIGHTS[island.id];
  if(!def)continue;
  const options=[];
  for(const scale of [1,.85,.72,.56]){
   const extent=(modelExtents[island.id]||def.size).map((v,i)=>Math.max(v,def.size[i]));
   const pad=Math.hypot(...extent)*scale, yaw=def.shore?-.32:(index%3-1)*.25;
   const fractions=def.shore?[1.37,1.42,1.32]:[.55,.48,.62,.38,.29,.70];
   for(const fraction of fractions)for(let step=0;step<36;step++){
    const theta=def.angle+((step+1)>>1)*Math.PI/18*(step%2?-1:1),ux=Math.cos(theta),uz=Math.sin(theta);
    const radius=coastRadius(index,ux,uz),x=island.cx+ux*radius*fraction,z=island.cz+uz*radius*fraction;
    const [w,d]=extent.map(v=>v*scale),c=Math.cos(yaw),s=Math.sin(yaw);
    const probes=range(-w,w,5).flatMap(px=>range(-d,d,5).map(pz=>[x+c*px+s*pz,z-s*px+c*pz]));
    if(def.shore){
     if(probes.some(([a,b])=>ISLANDS.some((_,j)=>insideIsland(a,b,j))))continue;
     if(waterLanes.some(([a,b])=>distanceToSegment(x,z,a,b)<1.70))continue;
    }else if(probes.some(([a,b])=>!insideIsland(a,b,index)||insideDonggangLagoon(a,b)))continue;
    const clear=(segments,extra)=>segments.every(([a,b])=>distanceToSegment(x,z,a,b)>pad+extra+.05||probes.every(([u,v])=>distanceToSegment(u,v,a,b)>extra));
    const hw=Math.abs(c)*w+Math.abs(s)*d, hd=Math.abs(s)*w+Math.abs(c)*d;
    if(!railFootprintClear(x,z,hw,hd,0,.94))continue;
    if(!clear(WALK_ROADS,.45)||!clear(segments,.85))continue;
    if(stations.some(k=>Math.hypot(k.foyerX-x,k.foyerZ-z)<pad+1.18))continue;
    if(avoid.some(o=>{const dx=o.x-x,dz=o.z-z;if(Math.hypot(dx,dz)>pad+o.r+.12)return false;
     const u=Math.max(0,Math.abs(c*dx-s*dz)-w),v=Math.max(0,Math.abs(s*dx+c*dz)-d);
     return Math.hypot(u,v)<o.r+.12;
    }))continue;
    options.push({id:island.id,name:def.name,def,x,z,yaw,scale,index,score:step+Math.abs(fraction-fractions[0])*40+(1-scale)*400});
   }
   if(options.length)break;
  }
  options.sort((a,b)=>a.score-b.score);
  if(options.length)out.push(options[0]);
 }
 return out;
}
