import * as T from 'three';
import {selectWaterDemo,selectLandDemo,detailVisible} from './county-world-v562-model.js?v=v562';
import {ecologyFocusAllowed} from './landmark-focus-v564.js?v=v564';
export const ECOLOGY_SOURCES=[{"id":"green-turtle","name":"綠蠵龜","scientific":"Chelonia mydas","region":"小琉球周邊海域","note":"依海洋保育署調查，小琉球是覓食及繁殖地區之一；保育類。畫面是虛構的區域教育示意，非實際個體位置、數量或產卵點。","url":"https://www.oca.gov.tw/ch/home.jsp?dataserno=202401260015&id=220&mcustomize=research_view.jsp&parentpath=0%2C2%2C219"},{"id":"sika-deer","name":"臺灣梅花鹿","region":"恆春半島","note":"墾丁國家公園長期復育並追蹤野放族群；遊戲模型不代表實際鹿群位置或當前數量。","url":"https://www.ktnp.gov.tw/News_Content4.aspx?n=5FFD3F069D988527&s=95AA9DEED59AFE8F&sms=5DFE1CEE0F8B6FFD"},{"id":"grey-faced-buzzard","name":"灰面鵟鷹","scientific":"Butastur indicus","region":"恆春半島上空","note":"秋季過境教育示意，不代表現時鳥況、繁殖地或夜棲座標。","url":"https://www.ktnp.gov.tw/cp.aspx?n=878A02401BC1B95E"}];
const ballGeo=new T.SphereGeometry(1,14,10),tubeGeo=new T.CylinderGeometry(1,1,1,8);
const colors=new Map(),mat=c=>{if(!colors.has(c))colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));return colors.get(c);};
function part(parent,color,x,y,z,sx,sy,sz,geometry=ballGeo){const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
function limb(g,color,a,b,r){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),m=part(g,color,...p.clone().lerp(q,.5).toArray(),r,v.length(),r,tubeGeo);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
function turtle(g){
 const fins=[];part(g,'#74694a',0,.025,0,.16,.07,.115);part(g,'#575b35',-.01,.048,0,.155,.069,.111);part(g,'#8e9270',.16,.015,0,.065,.036,.037);
 for(const x of [-.068,0,.068])for(const z of [-.042,.042])part(g,'#77744a',x,.105-Math.abs(x)*.24,z,.032,.013,.027);
 for(const z of [-1,1]){const f=new T.Group();f.position.set(.05,0,z*.083);g.add(f);part(f,'#8a9575',-.028,-.006,z*.068,.061,.012,.105).rotation.y=z*.35;fins.push(f);part(g,'#8a9575',-.11,-.005,z*.088,.045,.013,.06);part(g,'#182a2b',.185,.034,z*.025,.008,.008,.006);}
 return fins;
}
function deer(g,p,heightAt){
 const feet=[[-.13,-.065],[-.13,.065],[.13,-.065],[.13,.065]],h=feet.map(([x,z])=>heightAt(p[0]+x,p[1]+z)),bodyY=Math.max(...h)+.24;
 part(g,'#a16d40',0,bodyY,0,.205,.092,.087);part(g,'#d3ad83',.03,bodyY-.035,0,.154,.045,.067);
 limb(g,'#a16d40',[.115,bodyY+.015,0],[.22,bodyY+.16,0],.047);part(g,'#ad7f50',.26,bodyY+.17,0,.077,.052,.046);
 part(g,'#51443a',.321,bodyY+.151,0,.023,.021,.026);
 for(const s of [-1,1]){part(g,'#a77b4d',.213,bodyY+.225,s*.046,.023,.044,.016).rotation.z=.4;part(g,'#281d17',.285,bodyY+.184,s*.037,.009,.009,.007);for(let i=0;i<7;i++)part(g,'#ede1c3',-.15+(i%4)*.077,bodyY+.015+Math.floor(i/4)*.037,s*.078,.014,.012,.008);}
 for(const [i,[x,z]] of feet.entries()){const y=h[i];limb(g,'#9b704d',[x,bodyY-.035,z],[x+.014,y+.026,z],.019);part(g,'#40392e',x+.014,y+.014,z,.027,.014,.021);}
 part(g,'#b08a62',-.208,bodyY+.006,0,.052,.035,.036);
}
function raptor(g){part(g,'#716b60',0,0,0,.06,.048,.15);part(g,'#b3aaa0',0,.012,.135,.047,.039,.052);part(g,'#b79a55',0,-.008,.178,.021,.019,.032);const wings=[];
 for(const s of [-1,1]){const w=new T.Group();g.add(w);part(w,'#675f53',s*.16,0,-.025,.17,.021,.071).rotation.y=s*.16;for(let k=0;k<4;k++)part(w,'#4c4943',s*(.25+k*.04),-.002,-.048-k*.016,.067,.014,.044).rotation.y=s*.32;wings.push(w);}part(g,'#5f574c',0,-.002,-.17,.079,.017,.09);return wings;}
export function mountCountyEcology(scene,{geo,openWater,landClear,heightAt,displayHeight,camera,mobile,waterY=-.73}){
 const root=new T.Group();root.name='區域生態教育縮景（非真實個體位置）';scene.add(root);
 const entries=[],receipt=[];const water=selectWaterDemo(geo(120.374,22.339),openWater);
 const land=selectLandDemo(geo(120.79,21.97),{clear:landClear,heightAt});
 const raptorCenter=geo(120.82,22.01);
 function add(id,p,build,meta){const source=ECOLOGY_SOURCES.find(s=>s.id===id);if(!p){receipt.push({id,placed:false,reason:'no-safe-demo-surface',region:source.region,source:source.url});return;}const g=new T.Group();g.name=source.name+'（教育示意）';root.add(g);g.visible=false;const parts=build(g);entries.push({id,source,p,g,parts,meta});receipt.push({id,placed:true,region:source.region,source:source.url,mode:'illustrative-not-observation'});}
 add('green-turtle',water?.point,g=>turtle(g),water);
 add('sika-deer',land?.point,g=>deer(g,land.point,(x,z)=>displayHeight(heightAt(x,z))),land);
 add('grey-faced-buzzard',raptorCenter,g=>raptor(g),{});
 let visible=0;
 function pose(e,clock,fixed){
  const {id,p,g,parts,meta}=e;
  if(id==='green-turtle'){const a=fixed?.7:clock*.26;g.position.set(p[0]+Math.cos(a)*meta.rx,displayHeight(waterY)+.016+(!fixed?.008*Math.sin(a*2):0),p[1]+Math.sin(a)*meta.rz);g.rotation.y=-Math.atan2(meta.rz*Math.cos(a),-meta.rx*Math.sin(a));parts.forEach((w,i)=>{w.rotation.x=(i?1:-1)*(fixed?0:Math.sin(clock*2.6)*.32);});}
  else if(id==='sika-deer'){g.position.set(p[0],0,p[1]);}
  else {const a=fixed?.8:clock*.12,x=p[0]+Math.cos(a)*1.45,z=p[1]+Math.sin(a)*1.45;g.position.set(x,Math.max(0,displayHeight(heightAt(x,z)))+.90,z);g.rotation.y=Math.PI/2-a;parts.forEach((w,i)=>w.rotation.z=(i?1:-1)*(fixed?.1:.13+Math.sin(clock*1.9)*.10));}
 }
 const v=new T.Vector3(),box=new T.Box3();let focused=null;
 return {receipt,entries:entries.map(({id,source,p})=>({id,source,point:p})),
 focus(id){const e=entries.find(q=>q.id===id);if(!e)return null;pose(e,0,true);e.g.updateWorldMatrix(true,true);box.setFromObject(e.g,true);if(box.isEmpty())return null;
  const bounds={min:box.min.toArray(),max:box.max.toArray()};if(![...bounds.min,...bounds.max].every(Number.isFinite))return null;
  return {id:'eco-'+id,bounds,yaw:id==='grey-faced-buzzard'?.85:1.05};},
 update(clock,{overview,reduced,hidden,focusId}){
  visible=0;focused=null;
  for(const e of entries){const {id,p,g}=e,d=Math.hypot(camera.position.x-p[0],camera.position.z-p[1],camera.position.y-displayHeight(heightAt(...p))),focus=focusId==='eco-'+id&&ecologyFocusAllowed(focusId,true,overview,hidden);
   g.visible=focus||detailVisible(d,overview,hidden,mobile);if(!g.visible)continue;visible++;pose(e,clock,reduced||focus);if(focus)focused=e;
  }return visible;
 },
 frame(activeId){
  const ids=entries.filter(e=>e.g.visible).map(e=>e.id);
  if(!focused||activeId!=='eco-'+focused.id)return {focus:null,visibleIds:ids,inFrame:false};
  camera.updateMatrixWorld();focused.g.updateWorldMatrix(true,true);box.setFromObject(focused.g,true);box.getCenter(v).project(camera);
  return {focus:focused.id,visibleIds:ids,inFrame:!box.isEmpty()&&[v.x,v.y,v.z].every(Number.isFinite)&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&Math.abs(v.z)<=1,mode:'actual-mesh-center-projection-not-pixel-segmentation'};
 }};
}
