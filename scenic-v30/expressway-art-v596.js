import {deckSeams} from './deck-seams-v596.js';
import {rampSeat} from './ramp-contact-v596.js';
import * as T from 'three';
import {geo} from './county-geography.js?v=v579';
import {elevatedPlan,junctions,n3StripePlan,southStripePlans} from './expressway-model-v596.js';
import {pointSegmentDistance} from './footprint-support-v566.js';

export function mountExpressways(scene,paths,heightAt,clearPier,contacts=new Map(),plan=elevatedPlan(paths,heightAt)){
 const {roads,crossings,nodes,exits}=plan;
 const positions=[],colors=[],indices=[],piers=[],bins=new Map();
 const palette=['#505b63','#6c747a','#faf0ca','#d3c8ad','#aaa38e','#dcac54','#126949'].map(c=>new T.Color(c).toArray());
 function quad(a,b,c,d,tint){
  const ix=positions.length/3;
  positions.push(...a,...b,...c,...d);
  for(let i=0;i<4;i++)colors.push(...palette[tint]);
  indices.push(ix,ix+1,ix+2,ix,ix+2,ix+3);
 }
 function section(n,dx,dz,width){
  const [x,z]=n.p;
  return (u,h=0)=>[x-dz*width*u,n.y+h,z+dx*width*u];
 }
 const norm=(a,b)=>{
  const dx=b.p[0]-a.p[0],dz=b.p[1]-a.p[1],d=Math.hypot(dx,dz);
  return [dx/d,dz/d];
 };
 const kmBoards=[];
 function board(post,p,q,edge,id){
  const [dx,dz]=norm(p,q),[x,y,z]=edge;
  // Right shoulder post. Lettering only on the approach face.
  const at=(u,h,d=0)=>[x-dz*u+dx*d,y+h,z+dx*u+dz*d];
  function rect(l,b,r,t,d,color){
   quad(at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),color);
  }
  rect(-.0008,-.008,.0008,.027,0,4);
  rect(-.001,.023,.033,.042,0,6);
  rect(.0002,.0242,.0318,.0408,-.0002,2);
  rect(.0008,.0248,.0312,.0402,-.0004,6);
  const segments=[[0,12,7,13],[6,6,7,13],[6,0,7,7],[0,0,7,1],[0,0,1,7],[0,6,1,13],[0,6,7,7]];
  const digits={3:[0,1,2,3,6],7:[0,1,2],8:[0,1,2,3,4,5,6]};
  for(const [i,digit] of [...String(post.km)].entries()){
   const left=.0035+.009*i;
   for(const j of digits[digit]){
    const [a,b,c,d]=segments[j];
    rect(left+a*.001,.026+b*.001,left+c*.001,.026+d*.001,-.0006,2);
   }
  }
  kmBoards.push({id,km:post.km,offset:post.offset,edge});
 }
 const seams=deckSeams(roads);
 const south=southStripePlans(roads,geo);
 const seats=[],exitSet=new Set(exits);
 let rejected=0,spans=0;
 for(const {w,line} of roads){
  const ramp=w.route==='ramp',width=w.halfWidth;
  const sections=line.map((n,i)=>{
   const shared=seams.vectors.get(line)?.get(i);
   if(shared)return section(n,shared[0],shared[1],width);
   const a=norm(line[Math.max(0,i-1)],line[Math.max(i,1)]);
   const b=norm(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
   const den=Math.max(1,1+a[0]*b[0]+a[1]*b[1]);
   return section(n,(a[0]+b[0])/den,(a[1]+b[1])/den,n.terminal?.012:width);
  });
  const joined=new Set();
  if(ramp)for(const i of [0,line.length-1]){
   if(!exitSet.has(line[i]))continue;
   const id=w.nodes[i===0?0:w.nodes.length-1];
   const seat=line[i].seat;
   if(seat&&Math.abs(line[i].y-seat.y)<1e-6){
    const {route,run,dx,dz,target,heights}=seat;
    const a=sections[i];
    if(run){
     const b=(k,h=0)=>{const [x,,z]=a(k);return [x+dx*run,target+h,z+dz*run];};
     quad(a(-1),b(-1),b(1),a(1),1);
     // Continue the underside through the approach, stopping at the sampled pavement.
     quad(a(-1,-.032),a(1,-.032),b(1,-.032),b(-1,-.032),4);
     quad(b(-1),b(1),b(1,-.032),b(-1,-.032),3);
     for(const side of [-1,1])quad(a(side),b(side),b(side,-.032),a(side,-.032),3);
    }
    seats.push({id,way:w.id,name:w.name,street:['台'+route+'線'],provincial:{route,run,target,heights,approach:line[i].y},delta:null});
    joined.add(i);continue;
   }
   const fit=rampSeat(line[i],id,contacts,sections[i],heightAt);
   seats.push({id,way:w.id,name:w.name,street:contacts.get(id)?.ways??[],delta:fit?.delta??null});
   if(fit){sections[i]=fit.section;joined.add(i);}
  }
  const stripes=n3StripePlan({w,line},geo)??south.get(w.id);
  let run=0;
  for(let i=1;i<line.length;i++){
   const a=sections[i-1],b=sections[i],p=line[i-1],q=line[i];
   const len=Math.hypot(q.p[0]-p.p[0],q.p[1]-p.p[1]);
   const mid=run+len/2;
   if(joined.has(i-1)||joined.has(i)){
    quad(a(-1),b(-1),b(0),a(0),1);quad(a(0),b(0),b(1),a(1),1);
   }else quad(a(-1),b(-1),b(1),a(1),ramp?1:0);
   for(const side of [-1,1]){
    quad(a(side),b(side),b(side,-.032),a(side,-.032),3);
    // Stop the edge paint at the mouth, without erasing a whole long span.
    const start=joined.has(i-1)?Math.min(.5,.018/len):0;
    const end=joined.has(i)?Math.max(.5,1-.018/len):1;
    const mark=(u,t)=>a(side*u,.001).map((v,k)=>v+(b(side*u,.001)[k]-v)*t);
    if(end>start)quad(mark(.82,start),mark(.82,end),mark(.94,end),mark(.94,start),side<0?5:2);
   }
   quad(a(-1,-.032),a(1,-.032),b(1,-.032),b(-1,-.032),4);
   if(stripes){
    const point=(u,t,h)=>a(u,h).map((v,j)=>v+(b(u,h)[j]-v)*t);
    for(const [l,r] of stripes.intervals(i))
     quad(point(-.035,l,.001),point(-.035,r,.001),point(.035,r,.001),point(.035,l,.001),2);
    for(const post of stripes.posts??[])if(post.i===i)board(post,p,q,point(1,post.t,0),w.id);
   }else if(!ramp&&Math.floor(mid/.13)%2===0)quad(a(-.035,.001),b(-.035,.001),b(.035,.001),a(.035,.001),2);
   run+=len;spans++;
   // A second road below a deck, including another ramp, must remain clear.
   const key=Math.floor(q.p[0])+','+Math.floor(q.p[1]);
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push({p,q,width});
  }
 }
 for(const {w,line} of roads){
  let distance=0;
  for(let i=1;i<line.length;i++){
   const p=line[i-1],q=line[i];
   const [x,z]=q.p;
   distance+=Math.hypot(x-p.p[0],z-p.p[1]);
   if(distance<.32||q.y-q.ground<.115)continue;
   const radius=w.route==='ramp'?.007:.011;
   let safe=clearPier(x,z,radius);
   for(let u=Math.floor(x)-1;safe&&u<=Math.floor(x)+1;u++)
   for(let v=Math.floor(z)-1;safe&&v<=Math.floor(z)+1;v++){
    for(const s of bins.get(u+','+v)??[]){
     if(Math.min(s.p.y,s.q.y)<q.y-.04&&pointSegmentDistance(q.p,s.p.p,s.q.p)<s.width+radius+.012){safe=false;break;}
    }
   }
   if(!safe){rejected++;continue;}
   distance=0;piers.push({x,z,base:q.ground,top:q.y-.032,radius});
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 const deck=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.9}));
 deck.name='國3、國10、台88及匝道｜OSM 線形，橋高示意';
 scene.add(deck);
 const pillars=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial({color:'#c7bda8'}),piers.length);
 const transform=new T.Object3D();
 piers.forEach(({x,z,base,top,radius},i)=>{
  transform.position.set(x,(base+top)/2,z);
  transform.scale.set(radius,top-base,radius);
  transform.updateMatrix();pillars.setMatrixAt(i,transform.matrix);
 });
 pillars.name='高架道路示意橋墩';scene.add(pillars);
 return {kmBoards,mode:'osm-horizontal-illustrative-grade',main:paths.filter(w=>w.route!=='ramp').length,
  ramps:paths.filter(w=>w.route==='ramp').length,taggedBridges:paths.filter(w=>w.bridge).length,
  bayTerminals:plan.terminals.map(n=>({id:n.terminal,lift:n.y-n.ground})),
  deckSeams:seams.joins,closedApproaches:seats.filter(s=>s.provincial?.run>0).length,
  seats,openRampEnds:exits.length,unmatchedGrade:exits.filter(n=>Math.abs(n.y-(n.seat?.y??(n.ground+.052)))>1e-6).length,
  crossings:crossings.length,minDeckGap:Math.min(...crossings.map(c=>c.upper.y-c.lower.y))-.032,
  maxLift:Math.max(...nodes.map(n=>n.y-n.ground)),piers:piers.length,rejectedPierSamples:rejected,spans};
}

export function addJunctionMenu(panel,paths,focus){
 const menu=document.createElement('select');
 menu.id='expressway-junction';
 menu.style.cssText='max-width:100%;width:100%;min-width:0';
 menu.setAttribute('aria-label','交流道近景');
 const items=junctions(paths);
 menu.add(new Option('交流道近景｜國3・國10・台88',''));
 for(const item of items)menu.add(new Option(item.name,item.name));
 menu.onchange=()=>{
  const item=items.find(j=>j.name===menu.value);
  if(item)focus(item);
  menu.value='';
 };
 const note=document.createElement('small');
 note.textContent='高架與匝道採 OSM 線形，橋高、引坡和橋墩為示意。';
 panel.prepend(menu,note);
}
