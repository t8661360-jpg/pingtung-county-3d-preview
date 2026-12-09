// Original game-scale terrain inspired by the 林業保育署 Northern Dawu trail.
// This geographic fiction is not a real route or access recommendation.
export const DAWU_ID='dawu';
export const DAWU_ISLAND=Object.freeze({id:DAWU_ID,name:'大武山島',cx:34,cz:-75,rx:9.0,rz:8.1,outline:[1,.98,.92,1.07,1.04,.91,.96,1.01,.94,1.03,1.05,.99]});
export const DAWU_REFERENCE='https://www.forest.gov.tw/0000333';
export const DAWU_FOREST_REFERENCE='https://kgonline.forest.gov.tw/introduction/index.php?parent_id=215';
export const DAWU_TRAIL=Object.freeze([[-3.42,5.16],[-2.35,4.65],[-1.12,4.42],[.38,4.65],[2.06,4.27],[3.34,3.44],[4.38,2.65],[4.96,1.55],[4.87,.76]]);
export const DAWU_SPOTS=Object.freeze({
 trailhead:{name:'山徑入口',at:DAWU_TRAIL[0],note:'從內埔側的步行橋登島，沿碎石山徑走到觀景台。'},
 forest:{name:'雲霧鐵杉林',at:DAWU_TRAIL[5],note:'參考北大武山高處的臺灣鐵杉林相；遊戲的山形、路線與森林不是實地的指引。'},
 overlook:{name:'雲海觀景台',at:DAWU_TRAIL.at(-1),note:'北大武山著名景觀之一是雲海。遊戲觀景平台為原創縮景，實地步道與開放資訊請查官方資料。'}
});
export const mountainFoot=(x,z)=>((x+.85)/5.9)**2+((z+1.72)/4.9)**2;
export function dawuHeight(x,z){
 const q=mountainFoot(x,z);
 if(q>=1)return .08;
 const mask=(1-q)**1.38;
 const peakA=3.82*Math.exp(-((x+2.63)**2/2.8+(z+2.45)**2/4.4));
 const peakB=4.65*Math.exp(-((x-.83)**2/1.4+(z+1.58)**2/5.3));
 const spur=1.62*Math.exp(-((x-2.3)**2/3+(z+2.3)**2/1.5));
 const erosion=.30*(Math.sin((x-z)*3.8)+.53*Math.sin(x*8.4+z*3))+.15*Math.sin(x*2.6-z*3.2);
 return .08+mask*Math.max(0,1.07+peakA+peakB+spur+erosion);
}
export function dawuCliff(x,z){
 const dx=x-DAWU_ISLAND.cx,dz=z-DAWU_ISLAND.cz;
 return mountainFoot(dx,dz)<.91 && dawuHeight(dx,dz)>.27;
}
export function dawuPoint(id){
 const [x,z]=DAWU_SPOTS[id].at;return {x:DAWU_ISLAND.cx+x,z:DAWU_ISLAND.cz+z};
}
