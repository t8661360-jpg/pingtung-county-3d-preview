// Game-scale interpretation of the beach at the mouth of Dapeng Bay:
// https://www.dbnsa.gov.tw/attraction/AttractionPage?a=260
export const QINGZHOU_MAIN=Object.freeze({at:[120.45572,22.44716],name:'青洲灣沙灘與浪花'});
const ocean=[-.80,.60],along=[.60,.80];
export const wetRows=Object.freeze([
 {depth:-.75,y:.055,color:'#e6d5a9',a:0},
 {depth:-.38,y:.041,color:'#f6e2b4',a:.97},
 {depth:.04,y:.039,color:'#ead7ad',a:1},
 {depth:.32,y:.030,color:'#d2bb92',a:.93},
 {depth:.62,y:-.26,color:'#afd3bc',a:.61},
 {depth:1.29,y:-.715,color:'#9ecfc4',a:0}
]);
const move=(p,n,t)=>[p[0]+n[0]*t,p[1]+n[1]*t];
const land=(fn,p)=>fn(...p)==='main';
// Start on the official site's coordinates, then fit only to a continuous seaward
// edge in the simplified game mask. This never changes where the player can walk.
export function qingzhouShore(geo,landAt,clear=()=>true){
 const site=geo(...QINGZHOU_MAIN.at);
 const runs=[];let run=[];
 for(let i=0;i<=24;i++){
  const station=move(site,along,(i-12)*.13);
  let edge;
  for(let k=-30;k<25;k++){
   const a=move(station,ocean,k*.14),b=move(station,ocean,(k+1)*.14);
   if(!land(landAt,a)||land(landAt,b))continue;
   if(![.52,.9,1.35,1.95].every(s=>!landAt(...move(b,ocean,s))))continue;
   let lo=k*.14,hi=(k+1)*.14;
   for(let n=0;n<7;n++){const m=(lo+hi)*.5;if(land(landAt,move(station,ocean,m)))lo=m;else hi=m;}
   const p=move(station,ocean,(hi+lo)*.5);
   if(wetRows.every(row=>clear(move(p,ocean,row.depth))))edge=p;
   break;
  }
  if(!edge||run.length&&Math.hypot(edge[0]-run.at(-1)[0],edge[1]-run.at(-1)[1])>.44){
   if(run.length)runs.push(run);
   run=[];
  }
  if(edge)run.push(edge);
 }
 if(run.length)runs.push(run);
 let chain=runs.sort((a,b)=>b.length-a.length)[0]??[];
 // Raster pixels identify the candidate bay, not the final beach contour.
 // Smooth within the scale of the source mask (0.39 game units per pixel).
 for(let pass=0;pass<3;pass++)chain=chain.map((p,i)=>p.map((v,j)=>.25*(chain[Math.max(0,i-1)][j]+chain[Math.min(chain.length-1,i+1)][j])+.5*v));
 if(chain.length<12||!chain.every(p=>wetRows.every(row=>clear(move(p,ocean,row.depth)))))return null;
 return {chain,center:chain[Math.floor(chain.length/2)],site};
}
export function shorePoint(shore,u,depth){
 const f=Math.max(0,Math.min(1,u))*(shore.chain.length-1),k=Math.min(Math.floor(f),shore.chain.length-2),p=shore.chain[k],q=shore.chain[k+1],t=f-k;
 const taper=Math.sin(Math.PI*Math.max(0,Math.min(1,u)))**.95;
 return move([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],ocean,depth*taper);
}
export function swashProfile(time,u,band){
 const t=((time*.34+band*.51)%1+1)%1, taper=Math.max(0,Math.sin(Math.PI*u))**.71;
 const depth=.93-1.02*t+.034*Math.sin(u*21-time*1.25+band);
 const alpha=.69*(Math.sin(Math.PI*t)**1.32)*taper*(.72+.28*Math.sin(u*32+time+band));
 return {depth,width:.028+.062*taper,alpha};
}

export function shoreHeight(depth){
 const i=wetRows.findIndex(row=>row.depth>=depth);
 if(i<=0)return wetRows[i<0?wetRows.length-1:0].y;
 const a=wetRows[i-1],b=wetRows[i];
 return a.y+(b.y-a.y)*(depth-a.depth)/(b.depth-a.depth);
}
