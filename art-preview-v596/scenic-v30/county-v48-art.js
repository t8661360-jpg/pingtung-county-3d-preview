// Building, tree, pavilion details and palette from Happiness Island V4.8 (a41f12b).
// World position and uniform scale are assigned by the county geometry adapter.
import * as THREE from 'three';
import {getVenueGuide} from './v48-art/venue-guide.js';
import {hasClearFootprint} from './county-world-model.js';
import {foundationSkirt} from './ground-contact-v560.js?v=v560';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v560';
import {chooseVenueLayout} from './venue-compact-layout.js?v=v528';
import {mountGreenbeltInstances} from './greenbelt-instances-v589.js?v=v589';
const R=[
{id:'yanpu',name:'鹽埔區域',theme:'果園與山麓',districts:'鹽埔 高樹 里港 三地門 霧臺',phone:'08-793-0669',desc:'認識屏北活動空間與家庭支持服務。',x:0,z:-3.22,color:'#a6c776',venues:[['yanpu_hall','鹽埔社福館','鹽埔鄉勝利路193號','08-793-0669']]},
{id:'pingtung',name:'屏東區域',theme:'城市與綠園',districts:'屏東 萬丹 長治 麟洛',phone:'08-738-5188',desc:'探索親子活動與身心障礙支持資源。',x:-.93,z:-1.61,color:'#d9c386',venues:[['pingtung_hall','屏東社福綜合館','屏東市華正路95號','08-738-5188'],['disability','身心障礙福利服務中心','屏東市建豐路180巷35號','08-737-8402'],['pingtung_elder','屏東縣老人文康中心','屏東市華正路97號','08-737-0359']]},
{id:'neipu',name:'內埔區域',theme:'客庄與山城',districts:'內埔 萬巒 瑪家 泰武',phone:'08-779-0363',desc:'探索全齡共學與專業社工服務。',x:.93,z:-1.61,color:'#8fb37e',venues:[['neipu_hall','內埔社福綜合館','內埔鄉學人路627號','08-779-0363']]},
{id:'donggang',name:'東港區域',theme:'港灣與海洋',districts:'東港 新園 林邊 南州 崁頂 琉球',phone:'08-833-0958',desc:'認識跨世代服務與營運狀態的差異。',x:-1.86,z:0,color:'#94c9bb',venues:[['donggang_hall','東港社福綜合館','新館完整門牌待核實',null]]},
{id:'chaozhou',name:'潮州區域',theme:'鐵道與平原',districts:'潮州 竹田 新埤 來義',phone:'08-789-1694',desc:'分辨長者活動空間與專業社工服務。',x:0,z:0,color:'#d5be78',venues:[['chaozhou_center','潮州社福服務中心','潮州鎮光春路292號','08-789-1694']]},
{id:'fangliao',name:'枋寮區域',theme:'山海與鐵道',districts:'枋寮 佳冬 枋山 春日 獅子',phone:'08-878-8540',desc:'協助居民找到對應服務窗口。',x:0,z:1.61,color:'#94b999',venues:[['fangliao_service','枋寮中心服務標記','實際洽公地址待核實',null]]},
{id:'hengchun',name:'恆春區域',theme:'半島與古城',districts:'恆春 車城 滿州 牡丹',phone:'08-889-1233',desc:'探索親子共讀、學習課程與社區活動。',x:.93,z:3.22,color:'#bdc780',venues:[['hengchun_hall','恆春社福館','恆春鎮文化路33號','08-889-1233']]}
];
const EXTRA_REGIONS=[
{id:'jiuru',name:'九如鄉',theme:'親子與田園',districts:'九如',phone:'08-739-6011',desc:'九如社福館獨立島嶼，親子共融與家庭支持。',venues:[['jiuru','九如社福館','九如鄉九如路二段266號','08-739-6011']]},
{id:'zhutian',name:'竹田鄉',theme:'客庄與樂齡',districts:'竹田',phone:'08-778-5885',desc:'竹田老人文康中心獨立島嶼，樂齡共學與長者活動。',venues:[['zhutian','竹田老人文康中心','竹田鄉龍南路26-1號2樓','08-778-5885']]}
];R.push(...EXTRA_REGIONS);
R.push({id:'xiaoliuqiu',name:'琉球鄉',theme:'海島社福探索',districts:'琉球',phone:'',desc:'搭乘東港渡輪抵達的海島探索區；遊戲內的社福導覽場館為示意設計。',venues:[['liu_explore','琉球社福探索中心（遊戲示意）','小琉球島內示意位置','']]});
const VENUE_OFFSETS={
 yanpu:[[0,0]],pingtung:[[-1.3,-.65],[1.3,-.65],[0,.8]],
 neipu:[[0,0]],donggang:[[0,0]],chaozhou:[[0,0]],fangliao:[[0,0]],
 hengchun:[[0,0]],jiuru:[[0,0]],zhutian:[[0,0]],xiaoliuqiu:[[0,0]]
};
export const ORIGINAL_STYLE_REV='a41f12ba91838b7cfc317cc2b799aab98eb3bf74';
export function mountOriginalTownArt(world,{centers,localities,routes,raster,heightAt,reserved=[],plotClear=()=>true,sceneryClear=()=>true}){
 const footprints=[],landmarks=[],siteSpots=[],used=[],venueLayouts=[],foundations=[],greenbeltParts=[],staticRenderRoots=[],staticVenueModels=[];
 const tier=2.25;
 const ringSamples=(x,z,r)=>Array.from({length:12},(_,k)=>[x+Math.cos(k*Math.PI/6)*r,z+Math.sin(k*Math.PI/6)*r]);
 const findPlot=(center,town,r,range,optionalScenery=false)=>{
  for(let d=0;d<=range;d+=.4)for(let k=0;k<20;k++){
   const a=k*Math.PI/10,p=[center[0]+Math.cos(a)*d,center[1]+Math.sin(a)*d];
   if(raster(...p)!==town||heightAt(...p)>.45||!hasClearFootprint(p,r,routes))continue;
   if(!ringSamples(...p,r).every(q=>raster(...q)===town&&Math.abs(heightAt(...q)-heightAt(...p))<.14))continue;
   if([...used,...reserved].some(({point,radius})=>Math.hypot(p[0]-point[0],p[1]-point[1])<r+radius+.35))continue;
   if(!plotClear(...p,r))continue;
   if(optionalScenery&&!sceneryClear(...p,r,'optional-street-plot'))continue;
   used.push({point:p,radius:r});return p;
  }
  return null;
 };
 const registerObstacle=(x,z,radius,kind)=>footprints.push({x,z,radius:radius*tier,kind});
 const isProtectedRoad=(x,z,r)=>!hasClearFootprint([x,z],r*tier,routes);
 const isRoadClearance=isProtectedRoad;
 const lit=()=>false;
 const mat=(c,roughness=.85)=>new THREE.MeshStandardMaterial({color:c,roughness});
 const m={ocean:mat('#76c7c7'),sand:mat('#f1ddab'),earth:mat('#bcae7f'),grass:mat('#7fb768'),green:mat('#6aae7c'),pale:mat('#d9c9a2'),road:mat('#f2d9b4'),line:mat('#fff8df'),trunk:mat('#936c53'),leaf:mat('#4d9878'),leaf2:mat('#77b98b'),roof:mat('#ed9978'),roof2:mat('#e5ba70'),roof3:mat('#5a9a95'),wall:mat('#fff0d7'),wall2:mat('#f8cfab'),wall3:mat('#dce9cf'),window:mat('#78b9b9'),door:mat('#ad856d'),white:mat('#fffaf0'),wood:mat('#bf9475'),mountain:mat('#83b29a'),hill:mat('#a4c69d'),stone:mat('#d9c8a9'),seaFoam:mat('#dcf7df'),gold:mat('#f9d07a')};
 const mesh=(parent,geo,material,x=0,y=0,z=0)=>{const a=new THREE.Mesh(geo,material);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a};
 const box=(parent,w,h,d,material,x=0,y=0,z=0)=>mesh(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z);
 const ball=(parent,r,material,x,y,z,detail=1)=>mesh(parent,new THREE.IcosahedronGeometry(r,detail),material,x,y,z);
 const cylinder=(parent,rt,rb,h,n,material,x=0,y=0,z=0)=>mesh(parent,new THREE.CylinderGeometry(rt,rb,h,n),material,x,y,z);
 const path=(parent,coords,radius,material)=>{const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(curve,Math.max(24,coords.length*12),radius,7,false),material)};
 // Shared geometry and materials avoid allocating a unique geometry per tree.
 // Retain the original two crown meshes, clearance and collision footprint.
 const treeStem=new THREE.CylinderGeometry(.027,.052,.46,7);
 const treeCrown=new THREE.IcosahedronGeometry(.28,2);
 const treeUpper=new THREE.IcosahedronGeometry(.20,1);
 const treeShade=['#4c805b','#598d62','#6b9560','#65936d'].map(c=>mat(c,.96));
 const upperShade=['#7eab72','#9cb879','#78a37a','#8caf69'].map(c=>mat(c,.96));
 function tree(parent,x,z,size=1,greenbelt=false){
  parent.updateWorldMatrix(true,false);
  const pos=parent.localToWorld(new THREE.Vector3(x,0,z));
  if(isProtectedRoad(pos.x,pos.z,.49)||!sceneryClear(pos.x,pos.z,Math.max(.49*tier,.15*size*tier),'tree'))return;
  registerObstacle(pos.x,pos.z,.15*size,'tree');
  const v=Math.sin(pos.x*127.1+pos.z*311.7)*43758.5453;
  const seed=v-Math.floor(v),a=seed*Math.PI*2,k=Math.min(3,Math.floor(seed*4));
  const stretch=.93+seed*.18;
  const trunk=mesh(parent,treeStem,m.trunk,x,.22*size,z);
  trunk.scale.set(size,stretch*size,size);
  const main=mesh(parent,treeCrown,treeShade[k],x,.54*size*stretch,z);
  main.scale.set(size*(.93+.12*seed),size*.92*stretch,size*(1.05-.1*seed));main.rotation.y=a;
  const top=mesh(parent,treeUpper,upperShade[k],x+Math.cos(a)*.12*size,.65*size*stretch,z+Math.sin(a)*.12*size);
  top.scale.set(size*.96,size*stretch,size);top.rotation.y=a+.8;
  if(greenbelt)greenbeltParts.push(trunk,main,top);
 }

 function palm(parent,x,z,size=1){parent.updateWorldMatrix(true,false);const pos=parent.localToWorld(new THREE.Vector3(x,0,z));if(isRoadClearance(pos.x,pos.z,.47)||!sceneryClear(pos.x,pos.z,Math.max(.47*tier,.15*size*tier),'palm'))return;registerObstacle(pos.x,pos.z,.15*size,'palm');const trunk=cylinder(parent,.035*size,.06*size,.67*size,8,m.trunk,x,.34*size,z);trunk.rotation.z=.12;for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=mesh(parent,new THREE.ConeGeometry(.13*size,.56*size,3),i%2?m.leaf:m.leaf2,x+Math.sin(a)*.18*size,.76*size,z+Math.cos(a)*.18*size);leaf.rotation.z=Math.sin(a)*1.1;leaf.rotation.x=Math.cos(a)*1.1}}
 // Original hand-built building vocabulary.
 const hits=[],flags=new Map(),highlight=new Map(),animations=[];
 function makeLabel(txt,w=1.6,accent='#2f6d5b'){
  const c=document.createElement('canvas');c.width=768;c.height=180;const ctx=c.getContext('2d');ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.roundRect(8,10,752,155,56);ctx.fill();ctx.strokeStyle='#c8e5d5';ctx.lineWidth=8;ctx.stroke();ctx.fillStyle=accent;ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,384,86,705);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));spr.scale.set(w,w*180/768,1);return spr;
 }
 // Miniature architectural vocabulary, not surveyed building facades.
 const facadeTrim=mat('#d6c7ad',.94),glassDark=mat('#426a71',.55),glassLight=mat('#83aeb0',.63);
 const roofEdge=mat('#9e7358',.91);
 const roofProfile=new THREE.Shape();
 roofProfile.moveTo(-.57,0);roofProfile.lineTo(.57,0);roofProfile.lineTo(0,.40);roofProfile.closePath();
 const gableRoof=new THREE.ExtrudeGeometry(roofProfile,{depth:.94,bevelEnabled:false});
 gableRoof.translate(0,0,-.47);
 const sideGlass=new THREE.BoxGeometry(.025,.16,.21);
 // V5.96 proportion pass: town venues, town-centre models and park houses were
 // 5-7x a settlement house. One factor brings them to about 3-4x.
 const ART_K=.42;
 function building(parent,x,z,style=0,scale=1,venueId=''){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
  const floors=style===2?3:style===3?2:style===4?4:2;
  const h=.36*floors, wall=[m.wall,m.wall2,m.wall3][style%3],roof=[m.roof,m.roof2,m.roof3][style%3];
  const eave=.26+h;
  const plinth=box(g,1.17,.14,.92,m.stone,0,.1,0);foundations.push({plinth,venueId});
  // Continuous wall up to the roof, with a shallow foundation course.
  box(g,1,eave-.18,.77,wall,0,(eave+.18)/2,0);
  box(g,1.018,.065,.79,facadeTrim,0,.205,0);
  if(style%2===0){
   mesh(g,gableRoof,roof,0,eave,0);
   box(g,1.15,.045,.94,roofEdge,0,eave-.012,0);
  }else{
   box(g,1.12,.13,.92,roof,0,eave,0);
   for(const z of [-.405,.405])box(g,1.08,.095,.055,wall,0,eave+.09,z);
   for(const x of [-.515,.515])box(g,.055,.095,.76,wall,x,eave+.09,0);
   box(g,.25,.17,.27,m.white,.2,eave+.13,0);
  }
  box(g,.27,.40,.026,facadeTrim,0,.30,.397);
  box(g,.20,.35,.035,m.door,0,.28,.419);
  for(let f=0;f<floors;f++){
   const wy=.39+f*.32;
   for(const xx of [-.32,.32])for(const side of [-1,1]){
    box(g,.235,.214,.027,facadeTrim,xx,wy,side*.396);
    box(g,.178,.155,.027,f%2?glassLight:glassDark,xx,wy,side*.416);
    box(g,.225,.035,.047,facadeTrim,xx,wy-.10,side*.415);
   }
   for(const side of [-1,1])mesh(g,sideGlass,glassLight,side*.508,wy,-.07);
  }
  if(venueId){
   const theme=getVenueGuide(venueId).theme;
   const accents={
    forest:'#90bd8b',play:'#f3b68d',city:'#74adba',access:'#89bfc1',
    elder:'#d1bf8c',fitness:'#73b1a8',ocean:'#78bdcf',town:'#d9be94',
    hakka:'#bf917a',coast:'#89b99e',peninsula:'#d0a47f',island:'#6dbcae'
   };
   const trim=mat(accents[theme]||'#9fc5a7'),trimWhite=mat('#f7eee0'),glass=mat('#a4d9df');
   box(g,1.13,.065,.85,trim,0,.18+h+.07,0);
   box(g,1.18,.12,.39,trim,0,.88,.58);
   // Thin accessible entrance walkway and planted pots stay inside the
   // building courtyard; they are purely decorative and non-collidable.
   box(g,.43,.065,.36,trimWhite,0,.13,.56);
   for(const px of [-.46,.46]){
    box(g,.078,.65,.085,trim,px,.52,.41);
    cylinder(g,.10,.12,.16,9,m.stone,px,.20,.67);
    ball(g,.13,m.leaf2,px,.36,.67);
    for(let floor=0;floor<floors;floor++){
     box(g,.035,.21,.032,trimWhite,px,.41+floor*.32,.424);
    }
   }
   for(let floor=0;floor<floors;floor++){
    box(g,.76,.036,.042,trimWhite,0,.30+floor*.32,.427);
   }
   if(theme==='ocean'){
    // Ship-shaped Donggang-inspired horizontal ribbon, no false official facade.
    const wave=mesh(g,new THREE.TorusGeometry(.36,.027,5,22,Math.PI),glass,0,.31+h,.51);
    wave.rotation.z=Math.PI;
   }else if(theme==='fitness'){
    for(const px of [-.20,.20])box(g,.13,.055,.04,trimWhite,px,.30+h,.52);
   }else if(theme==='hakka'){
    box(g,.78,.095,.12,m.wood,0,.25+h,.49);
    for(const px of [-.24,.24])box(g,.025,.37,.035,m.wood,px,.50,.43);
   }
  }
  if(style===3){cylinder(g,.2,.2,.15,10,m.roof3,-.55,.14,.42);box(g,.1,.42,.12,m.wood,-.58,.34,.43)}
  return g;
 }
 R.forEach((region,i)=>{
  const anchor=centers[region.id];if(!anchor)return;
  const [town,...center]=anchor;
  const layout=chooseVenueLayout(findPlot,center,town,region.venues.length,region.id==='jiuru');
  if(!layout){venueLayouts.push({region:region.id,town,status:'no-safe-plot'});return;}
  const {point:p,compact,radius}=layout,unit=layout.unit*ART_K;
  venueLayouts.push({region:region.id,town,status:'placed',compact,unit,radius,point:p,offset:Math.hypot(p[0]-center[0],p[1]-center[1]),ids:region.venues.map(v=>v[0])});
  const district=new THREE.Group();district.position.set(p[0],heightAt(...p),p[1]);district.scale.setScalar(unit);world.add(district);
  // Original patio and buildings are unchanged apart from their county positions.
  const x=0,z=0;
  // Circular neighborhood green, flower beds and cobbled walkways.
  cylinder(district,1.35,1.35,.065,32,m.pale,0,.01,0);
  cylinder(district,1.23,1.23,.065,32,i%2?m.green:m.grass,0,.055,0);
  // Trees live in the outer park belt; the central boulevard and entrances remain clear.
  if(!compact)for(let j=0;j<7;j++){const a=j*2.39996+i,tx=Math.sin(a)*2.05,tz=Math.cos(a)*2.05;if(Math.abs(tx)<.6&&tz>0)continue;if(plotClear(p[0]+tx*unit,p[1]+tz*unit,.34*unit))tree(district,tx,tz,.55+(j%2)*.12)}
  // No intersecting decorative cross-roads: the authoritative WALK_ROADS
  // network below renders collision-checked, island-bounded pedestrian streets.
  // Keep this civic plaza green and readable around welfare buildings.
  const venues=region.venues;
  venues.forEach((venue,j)=>{
   const [gx,gz]=VENUE_OFFSETS[region.id]?.[j]||[0,0];
   const holder=new THREE.Group();holder.position.set(gx,.12,gz);holder.userData={regionId:region.id,venueId:venue[0]};district.add(holder);
   const model=building(holder,0,0,(i+j)%5,venues.length===1?.88:.78,venue[0]);registerObstacle(p[0]+gx*unit,p[1]+gz*unit,venues.length===1?.62:.54,'building');
   model.traverse(obj=>{if(obj.isMesh){obj.userData={regionId:region.id,venueId:venue[0]};hits.push(obj)}});
   if(venue[0]==='jiuru'){
    // Jiuru Welfare Complex: separate building, not merged into Yanpu Hall.
    const facade=mat('#e8ddc7'),teal=mat('#71b8b6'),orange=mat('#dd9e78');
    box(holder,1.16,.16,.14,orange,0,.93,.41);
    for(const px of [-.38,0,.38])box(holder,.22,.35,.04,teal,px,.57,.5);
    box(holder,1.3,.09,.58,facade,0,.16,.53);
    for(const px of [-.48,.48]){cylinder(holder,.055,.07,.44,8,m.wood,px,.38,.72);ball(holder,.21,m.leaf2,px,.7,.72)}
    // Small outdoor storybook garden with accessible benches and a colorful play structure.
    const play=new THREE.Group();play.position.set(0,.13,1.18);holder.add(play);
    const playColors=[mat('#f0aa81'),mat('#f1d46f'),mat('#7abbb3'),mat('#c9a6d8')];
    for(let k=0;k<4;k++){const x=-.52+k*.34;box(play,.25,.07,.32,playColors[k],x,.18,0)}
    for(const x of [-.42,.42]){cylinder(play,.035,.035,.66,8,m.wood,x,.34,-.4);ball(play,.09,m.gold,x,.72,-.4)}
    const canopy=mesh(play,new THREE.ConeGeometry(.65,.34,4),playColors[0],0,.85,-.4);canopy.rotation.y=Math.PI/4;
    for(const x of [-.7,.7]){const pot=cylinder(play,.13,.16,.17,8,m.stone,x,.09,.25);ball(play,.17,m.leaf2,x,.3,.25)}
    const welcome=makeLabel('九如社福館｜親子共伴',1.6,'#a65e48');welcome.position.set(0,2.08,.18);holder.add(welcome);
    welcome.userData={regionId:region.id,venueId:venue[0]};hits.push(welcome);
   }
   // An unmistakable separate elderly center with a welcoming accessible front plaza.
   if(venue[0]==='pingtung_elder'){
    const elderStone=mat('#f2dfc5'),elderTeal=mat('#5f9b94'),elderGold=mat('#e5b46c');
    box(holder,1.25,.13,.14,elderTeal,0,.91,.43);
    box(holder,.92,.1,.5,elderStone,0,.15,.68);
    for(const px of [-.42,.42]){cylinder(holder,.05,.05,.46,8,elderGold,px,.38,.75);ball(holder,.11,m.leaf2,px,.65,.75)}
    const elderlySign=makeLabel('屏東縣老人文康中心',2.2,'#306c73');
    elderlySign.position.set(0,2.2,.1);holder.add(elderlySign);
    elderlySign.userData={regionId:region.id,venueId:venue[0]};hits.push(elderlySign);
   }
   const flag=ball(holder,.15,m.gold,.52,1.36,0);flag.userData.staticRenderSkip=true;flag.visible=lit(venue[0]);flags.set(venue[0],flag);
   const halo=cylinder(holder,.67,.67,.04,24,mat('#fff5cb'),0,.04,0);halo.userData.staticRenderSkip=true;halo.visible=false;highlight.set(venue[0],halo);
   const lbl=makeLabel(venue[1].replace('社福綜合館','社福館').replace('身心障礙福利服務中心','身障中心').replace('社福服務中心','社福中心'),venues.length===1?1.5:1.1);
   lbl.position.set(0,1.73,0);holder.add(lbl);lbl.userData={regionId:region.id,venueId:venue[0]};hits.push(lbl);
   landmarks.push({id:venue[0],name:venue[1],town,point:[p[0]+gx*unit,p[1]+gz*unit],target:holder});
   // Batch only visible static meshes below their original picking parent.
   // Visit flags/highlights are explicitly excluded even when already lit;
   // Sprite labels stay separate.
   staticVenueModels.push(holder);
  });
  staticRenderRoots.push(...district.children.filter(o=>!o.userData.venueId));
 

  siteSpots.push({town,region:region.id,point:p});
 });
 // 23 other towns do not invent welfare halls: they inherit original street houses and park trees.
 for(const [i,t] of localities.entries()){
  if(siteSpots.some(x=>x.town===t.id))continue;
  const p=findPlot(t.center,t.id,2.8,9,true);if(!p)continue;
  // V5.96 hourly: the generic town-centre plaza (pale disc about 1 unit across
  // the radius) dwarfed the street houses; drawn at .62 of that size.
  const g=new THREE.Group();g.position.set(p[0],heightAt(...p),p[1]);g.scale.setScalar(tier*.76*ART_K*.62);world.add(g);staticRenderRoots.push(g);
  cylinder(g,1.35,1.35,.065,32,m.pale,0,.01,0);
  for(let j=0;j<3;j++){
    const a=j*2.39996+i;
    tree(g,Math.sin(a)*1.14,Math.cos(a)*1.14,.58);
  }
  building(g,0,0,i%5,.72);
  footprints.push({x:p[0],z:p[1],radius:.79,kind:'building'});
 }
 // Build nearby miniature streets from the original building and park pieces.
 // These are scenery, not additional real-world service counters.
 for(const [i,t] of siteSpots.entries()){
  if(t.town==='T22')continue;
  for(let k=0;k<5;k++){
   const a=k*1.49+i*.72,dist=6.8+(k%2)*3.55;
   const aim=[t.point[0]+Math.cos(a)*dist,t.point[1]+Math.sin(a)*dist];
   const point=findPlot(aim,t.town,1.55,3.4,true);
   if(!point)continue;
   const park=new THREE.Group();park.position.set(point[0],heightAt(...point),point[1]);park.scale.setScalar(ART_K);world.add(park);staticRenderRoots.push(park);
   cylinder(park,1.03,1.03,.055,32,m.pale,0,.026,0);
   const house=building(park,0,-.13,(i+k)%5,.98);
   house.rotation.y=(i+k)%2?Math.PI/7:0;
   for(const [x,z] of [[-.82,.52],[.8,.44]])tree(park,x,z,.69);
   box(park,.5,.055,.18,m.wood,-.35,.07,.77);
   for(const x of [-.50,-.19])box(park,.04,.13,.08,m.trunk,x,.03,.77);
   footprints.push({x:point[0],z:point[1]-.13,radius:.72,kind:'building'});
  }
 }
 // Full-size terrain needs greenbelts between the smaller original parks. The
 // original two-canopy trees are used in low clusters, not replaced by large boulders.
 let count=0;
 for(const [i,t] of localities.entries()){
  const base=siteSpots.find(x=>x.town===t.id)?.point??t.center;
  for(let j=0;j<29;j++){
   const a=(2.39996*j+i),distance=5.8+(j%7)*2.05;
   const point=[base[0]+Math.cos(a)*distance,base[1]+Math.sin(a)*distance];
   if(raster(...point)!==t.id||!hasClearFootprint(point,.82,routes))continue;
   if([...used,...reserved].some(o=>Math.hypot(point[0]-o.point[0],point[1]-o.point[1])<o.radius+.59))continue;
   if(!ringSamples(...point,.54).every(q=>raster(...q)===t.id&&Math.abs(heightAt(...q)-heightAt(...point))<.26))continue;
   if(!plotClear(...point,.82)||!sceneryClear(...point,Math.max(.82,.49*tier),'greenbelt-cluster'))continue;
   const parent=new THREE.Group();parent.position.set(point[0],heightAt(...point),point[1]);world.add(parent);staticRenderRoots.push(parent);
   tree(parent,0,0,.94+j%3*.15,true);
   if(count++%5===0)for(const x of [-.22,.24])ball(parent,.09,m.roof2,x,.08,.16,0);
   if(count>478)break;
  }
  if(count>478)break;
 }
 const foundationBuffer={positions:[],indices:[]},foundationAudit={checked:0,filled:0,unresolved:0,intrusion:0,maxOriginalGap:0};
 for(const {plinth} of foundations){
  plinth.updateWorldMatrix(true,false);
  const corners=[[-.585,-.07,-.46],[.585,-.07,-.46],[.585,-.07,.46],[-.585,-.07,.46]].map(p=>plinth.localToWorld(new THREE.Vector3(...p)));
  const top=corners[0].y,plan=foundationSkirt(corners.map(p=>[p.x,p.z]),top,heightAt);
  foundationAudit.checked++;
  if(!plan){foundationAudit.unresolved++;continue;}
  foundationAudit.maxOriginalGap=Math.max(foundationAudit.maxOriginalGap,plan.maxGap);
  if(plan.maxIntrusion>.14*plinth.getWorldScale(new THREE.Vector3()).y)foundationAudit.intrusion++;
  if(plan.indices.length){appendSkirt(foundationBuffer,plan);foundationAudit.filled++;}
 }
 mountSkirts(world,foundationBuffer,new THREE.MeshStandardMaterial({color:'#cbbd9d',roughness:.93,side:THREE.DoubleSide}),'原創建物底座貼地補面');
 const beforeBatches=new Set(world.children),greenbeltBatching=mountGreenbeltInstances(world,greenbeltParts);
 staticRenderRoots.push(...world.children.filter(o=>!beforeBatches.has(o)));
 return {landmarks,footprints,siteSpots,plots:used,venueLayouts,foundationAudit,greenbeltBatching,staticRenderRoots,staticVenueModels,artRev:ORIGINAL_STYLE_REV};
}
