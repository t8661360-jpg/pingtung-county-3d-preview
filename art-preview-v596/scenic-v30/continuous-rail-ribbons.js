// Continuous render-only railway ribbons. Every valid centerline segment is
// represented, including sub-.018-unit source spans. No move of source coordinates.
const EPS=1e-9, TAU=Math.PI*2;
function direction(a,b){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);return len>EPS?{nx:-dz/len,nz:dx/len,len}:null;}
// V5.96 hourly (:31, U72): approach ramps (rail below the .28 viaduct cut) keep
// the deck slab, but its underside drops to a fixed ground datum so the ramp
// reads as a solid approach wall instead of a square deck end in mid-air.
const RAMP_FLOOR=-.06;
const band=(n,normal,left,right,y,h,floor)=>[left,right].flatMap(k=>{const top=n.rise+(y+h/2)*n.detail,low=floor===undefined?n.rise+(y-h/2)*n.detail:Math.min(top-.02,floor);return [n.x+normal.nx*k*n.fit,top,n.z+normal.nz*k*n.fit,n.x+normal.nx*k*n.fit,low,n.z+normal.nz*k*n.fit];});
const definition={ballast:[-.455,.455,.186,.09],leftRail:[-.2075,-.1725,.255,.057],rightRail:[.1725,.2075,.255,.057],deck:[-.54,.54,.054,.209],leftGuard:[-.5345,-.4755,.215,.172],rightGuard:[.4755,.5345,.215,.172]};
export function buildContinuousRail(nodes,isDeck=()=>false){
 const meshes=Object.fromEntries(Object.keys(definition).map(k=>[k,{vertices:[],indices:[]}]));
 const segments=[];let duplicates=0,shortSegments=0,joins=0,reversals=0,unresolved=0,minGauge=Infinity,maxGauge=0,minBallast=Infinity,maxBallast=0;
 let last=null;
 for(const p of nodes){
  if(!p||![p.x,p.z,p.rise,p.d,p.fit,p.detail].every(Number.isFinite)||p.fit<=0||p.detail<=0){unresolved++;last=null;continue;}
  if(!last){last=p;continue;}
  const normal=direction(last,p);
  if(!normal){duplicates++;continue;}
  if(normal.len<.018)shortSegments++;
  const kind=isDeck((last.d+p.d)/2,(last.rise+p.rise)/2);segments.push({a:last,b:p,n:normal,deck:kind===true,ramp:kind==='ramp'});last=p;
 }
 const strip=(key,a,b,na,nb,def=definition[key],floor)=>{
  const m=meshes[key],o=m.vertices.length/3;m.vertices.push(...band(a,na,...def,floor),...band(b,nb,...def,floor));
  // Top, two sides and underside. Adjacent spans and turn wedges share
  // exactly the same coordinates on their end faces, not loose boxes.
  for(const [u,v,w,q] of [[0,2,4,6],[1,0,5,4],[2,3,6,7],[3,1,7,5]])m.indices.push(o+u,o+w,o+v,o+v,o+w,o+q);
 };
 const keys=['ballast','leftRail','rightRail'],deckKeys=['deck','leftGuard','rightGuard'];
 let prior=null;
 for(const s of segments){
  for(const p of [s.a,s.b]){
   const left=[p.x-s.n.nx*.19*p.fit,p.z-s.n.nz*.19*p.fit],right=[p.x+s.n.nx*.19*p.fit,p.z+s.n.nz*.19*p.fit];
   const gauge=Math.hypot(left[0]-right[0],left[1]-right[1]),w=Math.hypot(s.n.nx*.91*p.fit,s.n.nz*.91*p.fit);
   minGauge=Math.min(minGauge,gauge);maxGauge=Math.max(maxGauge,gauge);minBallast=Math.min(minBallast,w);maxBallast=Math.max(maxBallast,w);
  }
  if(prior&&Math.hypot(prior.b.x-s.a.x,prior.b.z-s.a.z)<EPS){
   const start=Math.atan2(prior.n.nz,prior.n.nx),end=Math.atan2(s.n.nz,s.n.nx);
   const angle=((end-start+Math.PI)%TAU+TAU)%TAU-Math.PI;
   if(Math.abs(angle)>1e-7){
    joins++;if(Math.abs(angle)>Math.PI-.01)reversals++;
    const count=Math.max(1,Math.ceil(Math.abs(angle)/(Math.PI/18))),slab=x=>x.deck||x.ramp,bands=slab(prior)&&slab(s)?[...keys,...deckKeys]:keys,floor=prior.ramp||s.ramp?RAMP_FLOOR:undefined;
    for(let i=0;i<count;i++){
     const normal=t=>({nx:Math.cos(start+angle*t),nz:Math.sin(start+angle*t)});
     for(const k of bands){const na=i===0?prior.n:normal(i/count),nb=i===count-1?s.n:normal((i+1)/count),def=definition[k];
      // A wide ribbon that crosses its pivot needs two sectors, not a bow-tie.
      const f=k==='deck'?floor:undefined;if(def[0]<0&&def[1]>0){strip(k,s.a,s.a,na,nb,[def[0],0,...def.slice(2)],f);strip(k,s.a,s.a,na,nb,[0,def[1],...def.slice(2)],f);}else strip(k,s.a,s.a,na,nb,def,f);
     }
    }
   }
  }else if(prior)unresolved++;
  for(const k of s.deck||s.ramp?[...keys,...deckKeys]:keys)strip(k,s.a,s.b,s.n,s.n,definition[k],k==='deck'&&s.ramp?RAMP_FLOOR:undefined);
  prior=s;
 }
 return {meshes,width:{minGauge,maxGauge,minBallast,maxBallast,segments:segments.length,duplicates,shortSegments,joins,reversals,unresolved},deck:segments.filter(s=>s.deck).length};
}
