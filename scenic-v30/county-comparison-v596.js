import {crossings} from './n3-crossings-v596.js';
import {NATIONAL3_EDGES} from './national3-source-v552.js';
import * as T from 'three';
import {sourceLayers,baySites} from './county-osm-v596.js';

// The paired carriageways are often only ~0.03 model units apart.
// Narrow symbols keep both original lines instead of merging or offsetting them.
export function bayRoadPaths(geo){
 return sourceLayers.bay.filter(e=>e.kind==='line').map(e=>({
  name:e.name+' OSM '+e.id,points:e.points.map(p=>geo(...p)),halfWidth:.012,buffer:.04
 }));
}

export function mountComparison({visitor,stationSites,clearPlatforms,stationModels,panel,scene,host,geo,heightAt,focus,overview,canFocus}){
 const modes={
  bay:['大鵬灣｜藍 道路・綠 自行車道・橙 橋梁',['bay','bike']],
  rail:['鐵路｜藍 軌道・橙 橋梁・紫 隧道',['rail']],
  highway:['藍 國道3號・綠 台88線・橙 橋梁',['n3','t88']],
  water:['藍 海岸・綠 河川',['shore','river']]
 };
 const legend=document.createElement('div');
 legend.id='n3-crossing-legend';
 legend.style.cssText='position:absolute;top:52px;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;background:#fff9e9f2;color:#1d453b;font:600 13px/1.55 sans-serif;text-align:center;border-radius:9px;padding:6px 11px;box-shadow:0 2px 8px #18383633;pointer-events:none;z-index:3';
 legend.hidden=true;
 const style=document.createElement('style');
 style.textContent='@media(min-width:900px){#n3-crossing-legend[data-station]{left:14px!important;transform:none!important;max-width:29%!important}}';
 host.append(style,legend);
 const titles={east:'斜張橋東側・三條地方道路',drain:'九如・排水涵管',rail:'林邊・屏東線雙軌與地方道路',ping19:'屏19・德新路',wukui:'五魁橋・東港溪'};
 function crossingView(key){
  const data=crossings[key],points=data.hits.map(r=>geo(...r.ll));
  const center=[0,1].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length);
  const y=heightAt(...center)+.025;
  const vertices=[],colors=[];
  function segment(a,b,color){
   vertices.push(a[0],y,a[1],b[0],y,b[1]);
   const rgb=new T.Color(color).toArray();
   colors.push(...rgb,...rgb);
  }
  function trace(line,color){
   const path=line.map(ll=>geo(...ll));
   for(let i=1;i<path.length;i++)segment(path[i-1],path[i],color);
  }
  for(const id of data.edges)trace(NATIONAL3_EDGES.find(e=>e.sourceId===id).points,0x104ab9);
  for(const way of data.ways)trace(way.points,way.tags.ref==='屏75'?0x8838c7:way.tags.waterway?0x008a91:way.tags.railway?0x7e238f:0xb63711);
  const radius=key==='wukui'?.025:key==='east'?.014:.005;
  for(const p of points){
   const ring=t=>[p[0]+radius*Math.cos(t),p[1]+radius*Math.sin(t)];
   for(let j=0;j<24;j++)segment(ring(j*Math.PI/12),ring((j+1)*Math.PI/12),0x912645);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,depthTest:false,depthWrite:false,transparent:true}));
  lines.renderOrder=110;group.add(lines);
  const title=titles[key]+'｜平面交點 '+points.length+' 處・高程待核';
  const span=key==='wukui'?3.8:key==='east'?2.25:key==='ping19'?.86:.52;
  legend.replaceChildren(document.createTextNode(titles[key]+' · '+points.length+' 處平面交點'),document.createElement('br'));
  const symbols=[['國3','#104ab9']];
  if(key==='drain')symbols.push(['涵管','#007276']);
  else if(key==='wukui')symbols.push(['縣189','#b63711'],['屏75','#8838c7'],['東港溪','#007276']);
  else symbols.push([key==='ping19'?'屏19':'地方道路','#b63711']);
  if(key==='rail')symbols.push(['鐵路','#7e238f']);
  for(const [label,color] of symbols){
   const item=document.createElement('span');
   item.style.color=color;item.textContent=' ━ '+label+' ';
   legend.append(item);
  }
  legend.append(' · 高程待核');
  if(key==='wukui')legend.append(document.createElement('br'),'OSM 標記國3在五魁橋上方');
  focus(center,title,1);
  return {title,span,y};
 }
 // Read the actual fitted rings, including the extra building clearance step.
 const stations=new Map();
 for(const site of stationSites){
  const layout=clearPlatforms.find(d=>d.name===site.station);
  const model=stationModels.find(d=>d.name===site.station);
  if(!layout?.parts||!model||!site.parts.every(p=>model.parts.some(r=>r.id===p.id&&r.placed)))continue;
  stations.set('plan-station-'+site.parts[0].id,{site,layout,model});
 }
 function stationView({site,layout,model}){
  const entries=site.parts.map(p=>({
   source:p.ring.map(q=>geo(...q)),fit:layout.parts.find(r=>r.id===p.id),
   bottom:model.parts.find(r=>r.id===p.id).bottom
  }));
  const maxError=Math.max(...entries.flatMap(e=>e.source.map(([x,z],i)=>{
   const [u,v]=e.fit.ring[i];
   return Math.hypot(u-x-layout.normal[0]*e.fit.shift,v-z-layout.normal[1]*e.fit.shift);
  })));
  host.dataset.stationPlan=JSON.stringify({name:site.station,maxError,parts:entries.map(e=>[e.fit.id,e.fit.shift])});
  const points=entries.flatMap(e=>[...e.source,...e.fit.ring]);
  const bounds=[0,1].map(i=>points.map(q=>q[i]));
  const center=bounds.map(v=>(Math.min(...v)+Math.max(...v))/2);
  const radius=Math.max(...points.map(q=>Math.hypot(q[0]-center[0],q[1]-center[1])));
  const y=Math.max(...entries.map(e=>e.bottom))+.04;
  const vertices=[],colors=[];
  function outline(ring,color){
   const rgb=new T.Color(color).toArray();
   ring.forEach(([x,z],i)=>{
    const next=ring[(i+1)%ring.length];
    vertices.push(x,y,z,next[0],y,next[1]);colors.push(...rgb,...rgb);
   });
  }
  for(const e of entries)outline(e.source,0xad2612);
  for(const e of entries)outline(e.fit.ring,e.fit.kind==='building'?0x60228a:0x103ea3);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,depthTest:false,depthWrite:false,transparent:true}));
  lines.renderOrder=110;group.add(lines);
  legend.dataset.station=site.station;
  const title=site.station+'站｜月台與站房平面比對';
  const shift=Math.max(...entries.map(e=>Math.abs(e.fit.shift)));
  const building=entries.some(e=>e.fit.kind==='building');
  legend.replaceChildren(site.station+'站 · 最大側移 '+shift.toFixed(3)+' 模型單位',document.createElement('br'),
   '紅 原始輪廓 · 藍 模型月台'+(building?' · 紫 模型站房':' · 缺站房輪廓'));
  const offsets=entries.map(({fit})=>(fit.kind==='building'?'站房':fit.name)+' '+(fit.shift>0?'+':'')+fit.shift.toFixed(3));
  legend.append(document.createElement('br'),offsets.join(' ｜ '),document.createElement('br'),'正負為月台法線兩側 · 高度示意');
  focus(center,title,1);
  return {title,span:radius*3.5,y};
 }
 const select=document.createElement('select');
 select.id='county-source-view';
 select.style.cssText='max-width:100%;width:100%;min-width:0';
 select.setAttribute('aria-label','圖資比對與大鵬灣景點');
 select.add(new Option('關閉圖資比對｜選擇圖層或景點',''));
 for(const [id,[label]] of Object.entries(modes))select.add(new Option(label,id));
 for(const [key,title] of Object.entries(titles))select.add(new Option('國3比對・'+title,'n3-'+key));
 for(const [id,{site}] of stations)select.add(new Option('車站比對・'+site.station,id));
 for(const site of baySites)select.add(new Option('大鵬灣・'+site.name,String(site.id)));
 const note=document.createElement('small');
 const credit='© OpenStreetMap contributors · 2026-12-11｜僅比對平面位置，非實測高度或導航。';
 note.textContent=credit;
 panel.prepend(select,note);
 const group=new T.Group();
 group.name='OSM 平面比對（不參與接地或碰撞）';
 scene.add(group);
 function clear(){
  for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}
  group.clear();
 }
 let active='',detail=null;
 select.onchange=()=>{
  const value=select.value;
  if(value&&!canFocus()){select.value=active;return;}
  delete legend.dataset.station;
  delete host.dataset.stationPlan;
  clear();active=value;host.dataset.sourceView=value;
  detail=null;legend.hidden=true;group.visible=true;note.textContent=credit;
  if(!value)return;
  if(value.startsWith('n3-')&&Object.hasOwn(crossings,value.slice(3))){
   detail=crossingView(value.slice(3));
   note.textContent='藍 國3（國土測繪中心），其餘依畫面圖例。'+credit;
   return;
  }
  if(stations.has(value)){
   detail=stationView(stations.get(value));
   note.textContent='側移量依模型避讓軌道後的位置計算。'+credit;
   return;
  }
  const site=baySites.find(s=>String(s.id)===value);
  if(site?.id===641918269&&visitor){
   focus(geo(...site.point),'青洲遊客中心｜來源輪廓・立面示意',.68);
   return;
  }
  const mode=site?'bay':value;
  const positions=[],colors=[];
  for(const [layerIndex,key] of modes[mode][1].entries()){
   for(const edge of sourceLayers[key]){
    const color=new T.Color(edge.kind==='bridge'?0xf77912:edge.kind==='tunnel'?0x932fc5:layerIndex?0x008052:0x1458c6);
    let previous;
    for(const ll of edge.points){
     const [x,z]=geo(...ll),y=heightAt(x,z);
     const p=Number.isFinite(y)?[x,y+.08,z]:null;
     if(previous&&p){positions.push(...previous,...p);colors.push(...color.toArray(),...color.toArray());}
     previous=p;
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,depthTest:false,depthWrite:false,transparent:true}));
  lines.renderOrder=110;group.add(lines);
  if(site){
   const p=geo(...site.point);
   const ring=new T.Mesh(new T.RingGeometry(.18,.27,32),new T.MeshBasicMaterial({color:0xcd2525,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true}));
   ring.rotation.x=-Math.PI/2;ring.position.set(p[0],heightAt(...p)+.12,p[1]);ring.renderOrder=111;group.add(ring);
   focus(p,site.name+'｜OSM '+(site.type==='way'?'範圍內參考點':'定位點'),.74);
  }else if(mode==='bay')focus(geo(120.474,22.446),modes.bay[0],1.55);
  else overview();
 };
 return (peekName,looking)=>{
  if(!detail)return null;
  const show=looking&&peekName===detail.title;
  group.visible=show;
  if(legend.hidden===show)legend.hidden=!show;
  return show?detail:null;
 };
}
