import * as T from 'three';
import {sourceLayers,baySites} from './county-osm-v596.js';

// The paired carriageways are often only ~0.03 model units apart.
// Narrow symbols keep both original lines instead of merging or offsetting them.
export function bayRoadPaths(geo){
 return sourceLayers.bay.filter(e=>e.kind==='line').map(e=>({
  name:e.name+' OSM '+e.id,points:e.points.map(p=>geo(...p)),halfWidth:.012,buffer:.04
 }));
}

export function mountComparison({visitor,panel,scene,host,geo,heightAt,focus,overview,canFocus}){
 const modes={
  bay:['大鵬灣｜藍 道路・綠 自行車道・橙 橋梁',['bay','bike']],
  rail:['鐵路｜藍 軌道・橙 橋梁・紫 隧道',['rail']],
  highway:['藍 國道3號・綠 台88線・橙 橋梁',['n3','t88']],
  water:['藍 海岸・綠 河川',['shore','river']]
 };
 const select=document.createElement('select');
 select.id='county-source-view';
 select.style.cssText='max-width:100%;width:100%;min-width:0';
 select.setAttribute('aria-label','圖資比對與大鵬灣景點');
 select.add(new Option('關閉圖資比對｜選擇圖層或景點',''));
 for(const [id,[label]] of Object.entries(modes))select.add(new Option(label,id));
 for(const site of baySites)select.add(new Option('大鵬灣・'+site.name,String(site.id)));
 const note=document.createElement('small');
 note.textContent='© OpenStreetMap contributors · 2026-12-11｜僅比對平面位置，非實測高度或導航。';
 panel.prepend(select,note);
 const group=new T.Group();
 group.name='OSM 平面比對（不參與接地或碰撞）';
 scene.add(group);
 function clear(){
  for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}
  group.clear();
 }
 let active='';
 select.onchange=()=>{
  const value=select.value;
  if(value&&!canFocus()){select.value=active;return;}
  clear();active=value;host.dataset.sourceView=value;
  if(!value)return;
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
}
