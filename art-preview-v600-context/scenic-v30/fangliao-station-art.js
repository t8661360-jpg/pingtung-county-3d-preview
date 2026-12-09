import * as T from 'three';
import {fangliaoFoundationSpec} from './fangliao-foundation-v578.js?v=v578';
// Hand-built study based on the TaRail front photograph and station plan.
// Palette and proportions are interpreted at miniature scale.
export function addFangliaoStation(scene,fit){
 const g=new T.Group();g.name='枋寮車站：格柵站房與站前廣場';g.position.set(fit.pos[0],fit.top,fit.pos[1]);g.scale.set(fit.size,fit.size,fit.depthScale??fit.size);g.rotation.y=fit.theta;scene.add(g);
 const colors={cream:'#e7dfc6',sand:'#cbbea0',tile:'#b7b1a0',blue:'#2b6b92',darkBlue:'#264c64',blueLight:'#76aebc',wood:'#a06f47',woodLight:'#cf9b63',dark:'#373f41',glass:'#75a3a0',ivory:'#fbf1d3',green:'#648965',yellow:'#b67d4c',berry:'#b25255',silver:'#8ca4a0',sea:'#4d8fa7'};
 const mats=Object.fromEntries(Object.entries(colors).map(([key,color])=>[key,new T.MeshStandardMaterial({color,roughness:.87})]));
 const mesh=(geo,x,y,z,k)=>{const m=new T.Mesh(geo,mats[k]);m.position.set(x,y,z);g.add(m);m.receiveShadow=true;return m;};
 const box=(x,y,z,w,h,d,k)=>mesh(new T.BoxGeometry(w,h,d),x,y,z,k);
 const cylinder=(x,y,z,r,t,h,k)=>mesh(new T.CylinderGeometry(r,t,h,10),x,y,z,k);
 const slab=fangliaoFoundationSpec(fit)?.local;
 if(!slab)throw Error('Invalid Fangliao plaza geometry');
 box(slab.x,slab.y,slab.z,slab.width,slab.height,slab.depth,'tile');
 if(fit.onPlatform){box(0,.035,-.53,3.08,.029,.057,'sand');}
 box(0,.486,-.04,2.58,.89,.97,'cream');
 box(0,.969,-.04,2.73,.096,1.09,'darkBlue');
 box(0,.698,.449,2.53,.441,.039,'darkBlue');
 for(let k=0;k<37;k++)box((k-18)*.068,.716,.482,.024,.375,.034,k%7===0?'ivory':k%3===0?'blueLight':'blue');
 box(0,.255,.455,2.47,.39,.026,'dark');
 for(const x of [-.95,-.71,.71,.95])box(x,.277,.481,.169,.28,.022,'glass');
 for(const x of [-.48,0,.48])box(x,.22,.492,.034,.3,.031,'darkBlue');
 for(let i=0;i<=28;i++){
  const x=(i-14)*.083,top=.46,arch=.12+.31*Math.sqrt(Math.max(0,1-(x/1.17)**2));
  if(top-arch>.018)box(x,(top+arch)/2,.510,.029,top-arch,.063,i%4===0?'woodLight':'wood');
 }
 for(const [i,z] of [.505,.55,.60].entries())box(0,.053-.013*i,z,1.78+.07*i,.086-.02*i,.056,'sand');
 const label=document.createElement('canvas');label.width=768;label.height=164;const c=label.getContext('2d');
 c.fillStyle='#f1ecdc';c.fillRect(0,0,768,164);c.textAlign='center';c.fillStyle='#245579';
 c.font='700 86px sans-serif';c.fillText('枋寮車站',384,86);c.font='600 39px sans-serif';c.fillText('FANGLIAO STATION',384,138);
 const tex=new T.CanvasTexture(label);tex.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(1.60,.32),new T.MeshBasicMaterial({map:tex}));
 sign.position.set(0,.702,.565);g.add(sign);
 cylinder(-.91,.034,.51,.105,.105,.028,'sand');
 const wave=mesh(new T.TorusGeometry(.071,.013,6,16,Math.PI*1.25),-.94,.065,.51,'sea');wave.rotation.x=-Math.PI/4;
 mesh(new T.IcosahedronGeometry(.035,1),- .87,.065,.52,'berry').scale.set(.83,1.19,.84);
 for(const x of [-1.37,1.37]){
  cylinder(x,.02,.47,.105,.11,.044,'sand');
  const trunk=cylinder(x,.234,.47,.029,.043,.41,'yellow');trunk.rotation.z=x<0?.08:-.08;
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3,leaf=mesh(new T.SphereGeometry(.11,7,5),x+Math.cos(a)*.081,.449,.47+Math.sin(a)*.081,'green');
   leaf.scale.set(1.39,.23,.40);leaf.rotation.y=-a;leaf.rotation.z=.21;
  }
 }
 return g;
}
