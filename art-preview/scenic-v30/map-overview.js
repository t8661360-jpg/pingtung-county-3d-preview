import {DAWU_ISLAND,DAWU_TRAIL} from './dawu-terrain.js';
import {BRIDGES,ISLANDS,coastPoints,bridgeSegment} from './islands.js';
import {ferryRoute} from './ferry.js';
import {coastCharacter,shoreRadius,WATERLINE_RADIUS} from './coast-profile.js';
import {STREET_ALIGNMENTS} from './roads.js';
import {buildRailLayout} from './railway-route.js';

const ns='http://www.w3.org/2000/svg';
function svg(tag, attrs,parent,text=''){
 const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 if(text)el.textContent=text;parent.append(el);return el;
}
const path=(pts,close=false)=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+(close?' Z':'');
export function mountLayoutOverview(root,{reason}={}){
 const L=buildRailLayout(ISLANDS), xs=ISLANDS.flatMap(a=>[a.cx-a.rx*1.3,a.cx+a.rx*1.3]),zs=ISLANDS.flatMap(a=>[a.cz-a.rz*1.3,a.cz+a.rz*1.3]);
 const left=Math.min(...xs)-3,top=Math.min(...zs)-2;
 const w=Math.max(...xs)-left+3,h=Math.max(...zs)-top+2;
 const wrap=document.createElement('section');wrap.className='overview-fallback';
 const message=document.createElement('p');
 message.textContent=reason||'平面圖｜15 座島、車站與列車路線';
 wrap.append(message);root.append(wrap);
 const el=svg('svg',{viewBox:[left,top,w,h].join(' '),role:'img','aria-label':'屏東幸福島擴充版平面圖，含 15 座島、大武山島、鐵道及渡輪'},wrap);
 const defs=svg('defs',{},el),sea=svg('linearGradient',{id:'sea-flat',x2:'.7',y2:'1'},defs);
 svg('stop',{offset:'0%','stop-color':'#63adab'},sea);
 svg('stop',{offset:'52%','stop-color':'#2e8395'},sea);
 svg('stop',{offset:'100%','stop-color':'#225d78'},sea);
 svg('rect',{x:left,y:top,width:w,height:h,fill:'url(#sea-flat)',rx:1.2},el);
 ISLANDS.forEach((a,i)=>{
  const stride=120,raw=coastPoints(i,stride,1);
  const colorAt=k=>coastCharacter(a.id,k*2*Math.PI/stride,i);
  const shoreline=(land,beach)=>path(raw.map(([x,z],k)=>{
   const {bay,stretch}=colorAt(k),r=shoreRadius(land+beach*bay,stretch);
   return [a.cx+r*x,a.cz+r*z];
  }),true);
  svg('path',{d:shoreline(WATERLINE_RADIUS+.11,.05),fill:'#66c4b3',opacity:'.34'},el);
  svg('path',{d:shoreline(WATERLINE_RADIUS,.018),fill:'#83cbbb',opacity:'.76'},el);
  svg('path',{d:shoreline(1.12,.10),fill:'#c0ae81'},el);
  svg('path',{d:shoreline(1.08,.07),fill:'#f1ddb2'},el);
  svg('path',{d:shoreline(1.04,-.23),fill:i%2?'#6e9f72':'#85ad79'},el);
  svg('path',{d:shoreline(.70,.04),fill:i%2?'#7ca97a':'#94b485',opacity:'.59'},el);
  const fronts=raw.map(([x,z],k)=>{
   const {bay,stretch}=colorAt(k),r=shoreRadius(WATERLINE_RADIUS+.036,stretch);
   return {p:[a.cx+x*r,a.cz+z*r],bay};
  });
  const swash=[];let run=[];
  for(let k=0;k<=fronts.length;k++){
   const item=fronts[k%fronts.length];if(item.bay>.48&&k<fronts.length)run.push(item.p);
   else if(run.length){if(run.length>2)swash.push(path(run));run=[];}
  }
  if(swash.length)svg('path',{d:swash.join(' '),fill:'none',stroke:'#effbf0','stroke-width':'.22','stroke-linecap':'round',opacity:'.85'},el);
 });
 for(const lane of STREET_ALIGNMENTS)svg('path',{d:path(lane),fill:'none',stroke:'#ddc29b','stroke-width':'.31','stroke-linecap':'round','stroke-linejoin':'round'},el);
 for(const [a,b] of BRIDGES){
  const q=bridgeSegment(a,b);svg('path',{d:path([[q.ax,q.az],[q.bx,q.bz]]),fill:'none',stroke:'#f9e3b7','stroke-width':'.27'},el);
 }
 svg('path',{d:path(ferryRoute('donggang','xiaoliuqiu')),fill:'none',stroke:'#eafcfa','stroke-width':'.18','stroke-dasharray':'.5 .45'},el);
 svg('path',{d:path(DAWU_TRAIL.map(([x,z])=>[DAWU_ISLAND.cx+x,DAWU_ISLAND.cz+z])),fill:'none',stroke:'#f3dfb9','stroke-width':'.40','stroke-linecap':'round'},el);
 svg('path',{d:path([[-4,0],[-2.5,-3.2],[-.65,-.3],[.78,-4.6],[3.4,-.45]].map(([x,z])=>[DAWU_ISLAND.cx+x,DAWU_ISLAND.cz+z])),fill:'none',stroke:'#254c42','stroke-width':'.50','stroke-linecap':'round','stroke-linejoin':'round'},el);
 const trace=Array.from({length:661},(_,k)=>{const p=L.sample(k*L.length/660);return [p.x,p.z];});
 const track=path(trace,true);
 svg('path',{d:track,fill:'none',stroke:'#223b46','stroke-width':'.23','stroke-linejoin':'round'},el);
 const red=svg('circle',{r:'.52',fill:'#ffeba4',stroke:'#522f35','stroke-width':'.12'},el);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)svg('animateMotion',{path:track,dur:'126s',repeatCount:'indefinite'},red);
 else{red.setAttribute('cx',trace[0][0]);red.setAttribute('cy',trace[0][1]);}
 const dots=new Map();
 for(const st of L.stations)dots.set(st.id,svg('circle',{cx:st.x,cy:st.z,r:'.27',stroke:'#faecd5','stroke-width':'.07',fill:'#a5463d'},el));
 for(const a of ISLANDS)svg('text',{x:a.cx,y:a.cz+1.22,'text-anchor':'middle','font-size':'2.2','font-weight':'700',fill:'#15342e',stroke:'#edfad9','stroke-width':'.20','paint-order':'stroke'},el,a.name);
 const key=document.createElement('small');key.textContent='深色線：遊戲鐵道　白色虛線：小琉球渡輪　圓點：車站';wrap.append(key);
 return st=>{
  for(const [id,c] of dots){c.setAttribute('r',id===st.id?'.59':'.27');c.setAttribute('fill',id===st.id?'#ffeb6f':'#a5463d');}
  message.textContent='已在平面圖標出 '+st.name+'。目前裝置未能開啟 3D，可用上方連結查看台鐵資訊。';
 };
}
