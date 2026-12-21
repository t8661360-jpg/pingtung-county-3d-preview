// Official park description: beach about 600 m, not a measured current
// tidal boundary. Anchor from the existing NLSC EMAP/PHOTO2 detail model.
// Fit the visible county shoreline, not the coarse gameplay raster.
export const NANWAN_REVIEW=Object.freeze({center:[120.762515,21.958986],spanM:600,dryWidthM:40,source:'https://www.ktnp.gov.tw/News_Photo_Content.aspx?n=8DC97C01DCF594B0&s=83413ED8E49170C8&sms=33A85D15BF81526B',status:'shore-fitted-approximation'});
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function nanwanShoreRows(ring,project,landAt,clear,groundAt=()=>0){
 const origin=project(...NANWAN_REVIEW.center),points=[...ring,ring[0]],prefix=[0];
 let closest=Infinity,center=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=distance(a,b);prefix.push(prefix.at(-1)+length);
  if(length<1e-10)continue;
  const t=clamp(((origin[0]-a[0])*dx+(origin[1]-a[1])*dz)/(length*length),0,1),gap=distance(origin,mix(a,b,t));
  if(gap<closest){closest=gap;center=prefix[i-1]+length*t;}
 }
 const total=prefix.at(-1),span=NANWAN_REVIEW.spanM*.00331;
 if(closest>.25||total<span*2)return {rows:[],closest,span,source:NANWAN_REVIEW.status};
 const at=s=>{s=(s%total+total)%total;let i=1;while(i<prefix.length-1&&prefix[i]<s)i++;return mix(points[i-1],points[i],clamp((s-prefix[i-1])/(prefix[i]-prefix[i-1]||1),0,1));};
 const rows=[],n=Math.ceil(span/.035);
 for(let i=0;i<=n;i++){
  const u=i/n,s=center+(u-.5)*span,p=at(s),a=at(s-.07),b=at(s+.07),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<1e-10){rows.push(null);continue;}
  let normal=[-dz/len,dx/len];
  const offset=d=>[p[0]+normal[0]*d,p[1]+normal[1]*d];
  if(landAt(...offset(.025))==='main'&&!landAt(...offset(-.025)))normal=normal.map(x=>-x);
  if(landAt(...offset(-.025))!=='main'||landAt(...offset(.025))){rows.push(null);continue;}
  let row=null;const taper=.20+.80*Math.sin(Math.PI*u)**.6;
  for(const factor of [1,.8,.6,.4]){
   const dry=NANWAN_REVIEW.dryWidthM*.00331*taper*factor,wet=.30*taper*factor;
   const bands=[[-dry,.018,'#b7b78b',0],[-dry*.58,.028,'#efdbad',1],[-.010,.025,'#e6c996',1],[0,.022,'#d9bd91',1],[wet*.42,-.040,'#cbbd99',.97],[wet*.76,-.35,'#91bdb2',.78],[wet,-.718,'#80bfc0',0]];
   const candidate=bands.map(([d,y,color,alpha])=>{const point=offset(d);return {point,y:d<0?Math.max(y,groundAt(...point)+y):y,color,alpha,d};});
   if(candidate.every(v=>clear(v.point)&&(v.d<-.02?landAt(...v.point)==='main':v.d>.02?!landAt(...v.point):true))){row=candidate;break;}
  }
  rows.push(row);
 }
 // V5.96 manual: at the sharp corner the outer (wet) offsets of neighbouring
 // rows crossed and folded the beach over itself (a dark notch and loose pale
 // slivers in the 南灣 close view). Hold a band on the previous row's point
 // when it would run backwards relative to the shoreline row.
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];if(!a||!b)continue;
  const t=[b[3].point[0]-a[3].point[0],b[3].point[1]-a[3].point[1]],tt=t[0]*t[0]+t[1]*t[1];if(!(tt>0))continue;
  for(let k=0;k<b.length;k++){const d=[b[k].point[0]-a[k].point[0],b[k].point[1]-a[k].point[1]];if(d[0]*t[0]+d[1]*t[1]<.2*tt)b[k]={...b[k],point:[...a[k].point]};}
 }
 return {rows,closest,span,source:NANWAN_REVIEW.status};
}
export function validBeachPatch(a,b,clear){
 if(!a||!b||a.length!==b.length)return false;
 for(let k=1;k<a.length;k++)for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(!clear(mix(mix(a[k-1].point,a[k].point,j/4),mix(b[k-1].point,b[k].point,j/4),i/4)))return false;
 return true;
}
