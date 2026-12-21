import * as T from 'three';
// Fictional foreground layout, not a depiction of named buildings. The palette
// and visual scale follow the original Happiness Island miniature.
export function buildCivicStreetscape(scene,center,heightAt,civicPlotClear){
 if(!center)return {plots:[],footprints:[]};
 const [cx,cz]=center,plots=[],footprints=[];
 const root=new T.Group();root.name='屏東市起點附近街景';scene.add(root);
 const materials=new Map(),box=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(.5,1),trunk=new T.CylinderGeometry(.055,.089,.63,7),roof=new T.ConeGeometry(1,1,4);
 const paint=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.92}));return materials.get(c);};
 function put(g,geo,col,x,y,z,w,h,d,cast=true){
  const m=new T.Mesh(geo,paint(col));m.position.set(x,y,z);m.scale.set(w,h,d);
  m.castShadow=cast;m.receiveShadow=true;g.add(m);return m;
 }
 function clay(g,c,x,y,z,w,h,d,cast=true){return put(g,box,c,x,y,z,w,h,d,cast);}
 function patch(plot,color,x,z,w,d){
  const [px,pz]=plot,wx=px+x,wz=pz+z;
  if(w<=0||d<=0)return;
  clay(root,color,wx,heightAt(wx,wz)+.032,wz,w,.065,d,false);
 }
 function stampPlot(kind,options,r){
  const fallback=Array.from({length:18},(_,i)=>[-19+i*2.2]).flatMap(([x])=>[5.8,8,10.2,12.4,14.6,16.8].map(z=>[x,z]))
   .sort((a,b)=>Math.hypot(a[0]+5,a[1]-9)-Math.hypot(b[0]+5,b[1]-9));
  for(const [dx,dz] of [...options,...fallback]){
   const x=cx+dx,z=cz+dz;
   if(!civicPlotClear(x,z,r)||plots.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r+.95))continue;
   plots.push({kind,x,z,r});return [x,z];
  }
  return null;
 }
 function obj(p,x,z,r,make){
  const px=p[0]+x,pz=p[1]+z,y=heightAt(px,pz);
  const g=new T.Group();g.position.set(px,y,pz);root.add(g);make(g);
  if(r)footprints.push({x:px,z:pz,radius:r,kind:'civic-miniature'});
 }
 function tree(g,index){
  const tones=['#65966a','#78a674','#88b580'];
  put(g,trunk,'#8b6348',0,.31,0,1,1,1);
  put(g,sphere,tones[index%3],-.22,.72,.11,1.04,1,1);
  put(g,sphere,tones[(index+1)%3],.19,.94,-.12,1.25,1.24,1.08);
  put(g,sphere,tones[(index+2)%3],0,1.31,.04,1.02,.92,1.05);
 }
 function house(g,color,n){
  const front='#f2e7cc',stone='#bbb497',wood='#94664d',glass='#87b3ae',shadow='#597d77';
  clay(g,stone,0,.06,0,1.44,.12,1.2);
  clay(g,front,0,.56,0,1.32,.95,1.02);
  const cap=put(g,roof,color,0,1.23,0,1.04,.41,.85);
  cap.rotation.y=Math.PI/4;
  clay(g,'#9f8e6d',0,1.028,0,1.55,.07,1.2);
  clay(g,wood,n%2?.21:-.18,.279,.53,.249,.45,.055);
  const x=n%2?-.30:.30;
  clay(g,shadow,x,.63,.532,.42,.34,.046);
  clay(g,glass,x,.63,.564,.365,.285,.03);
  for(const j of [-.105,.105])clay(g,front,x+j,.63,.58,.026,.285,.021);
  clay(g,'#d7b08b',0,.07,.68,.52,.135,.32,false);
 }
 const green=stampPlot('garden',[[-2,9],[-7.3,7.1],[-8.5,6.3],[-8.5,10.0],[-8.7,12.8],[6.6,8.8],[-6.8,-4.7],[8.8,-6.9]],3.30);
 if(green){
  patch(green,'#b2c998',0,0,5.0,3.76);
  patch(green,'#d7c7a4',0,0,3.85,1.00);
  patch(green,'#d7c7a4',0,0,.80,3.78);
  for(const [x,z,n] of [[-1.82,-1.05,0],[1.74,-1.10,1],[-1.95,1.10,2],[1.84,1.12,0]])obj(green,x,z,.19,g=>tree(g,n));
  for(const sign of [-1,1]){
   obj(green,sign*.89,sign*1.14,.24,g=>{
    clay(g,'#7c6047',0,.198,0,.74,.075,.27);
    clay(g,'#b59871',0,.355,-.125,.74,.099,.04);
    for(const x of [-.25,.25])clay(g,'#7c6b54',x,.083,0,.066,.166,.19);
   });
   for(let i=0;i<5;i++)obj(green,sign*(1.30+i*.18),-sign*.63,0,g=>{
    put(g,sphere,['#dfae7a','#dd8d6f','#f0cf90'][i%3],0,.107,0,.25,.21,.21,false);
   });
  }
 }
 const block=stampPlot('homes',[[6,15],[4.8,10.6],[7.6,10.1],[-4.4,13.2],[9.2,13.4],[-5.8,-7.4],[-8.0,4.0],[6.4,-10.0]],3.25);
 if(block){
  patch(block,'#d7c4a3',0,0,4.62,3.85);
  patch(block,'#b5c69c',-1.32,1.29,1.35,.60);
  const warm=['#dd9370','#d5ae65','#5d9992'];
  for(const [i,x,z] of [[0,-1.32,-.18],[1,.70,-.64],[2,.77,1.15]])obj(block,x,z,.82,g=>house(g,warm[i],i));
  obj(block,-1.69,1.22,.18,g=>tree(g,1));
 }
 // V5.96 manual: these miniatures kept the original Happiness Island scale
 // (houses 1.3 wide and 1.2 tall, trees 1.3 tall) while every other house and
 // tree on the county map is drawn about a fifth of that, so the 長治/屏東
 // start area showed one giant house and tree. Shrink each plot about its
 // centre to the map's scale; clearance footprints stay as planned.
 const S=.22;let layer=0;
 for(const child of [...root.children]){
  const plot=plots.reduce((b,p)=>Math.hypot(child.position.x-p.x,child.position.z-p.z)<Math.hypot(child.position.x-b.x,child.position.z-b.z)?p:b,plots[0]);
  if(!plot)break;
  const x=plot.x+(child.position.x-plot.x)*S,z=plot.z+(child.position.z-plot.z)*S;
  if(child.isMesh){child.scale.set(child.scale.x*S,.024,child.scale.z*S);child.position.set(x,heightAt(x,z)+.012+.0025*(layer++%4),z);}
  else{child.scale.multiplyScalar(S);child.position.set(x,heightAt(x,z),z);}
 }
 return {plots,footprints};
}
