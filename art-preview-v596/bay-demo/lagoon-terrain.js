// A stylized terrain study in nominal metres. Only the landmark anchors below
// are sourced positions; the bank outline is art-directed, not survey data.
export const ANCHORS=Object.freeze({
 bridge:[0,0], qingzhou:[91,-227], sailingHarbor:[2016,-1253],
 qifeng:[3623,-1905], visitorCenter:[2464,803], lagoon:[1936,-107]
});
export const BANK=[
 [95,86],[415,348],[1100,610],[1880,604],[2360,500],
 [2860,81],[3200,-490],[3040,-950],[2650,-1290],[2095,-1192],
 [1460,-1030],[785,-707],[281,-250],[89,-64]
];
const shore=[[-3000,-850],[-700,-575],[-85,-309],[335,-309],[1100,-910],[2200,-1785],[4650,-2775]];
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
function oceanBorder(e){
 for(let i=1;i<shore.length;i++)if(e<=shore[i][0]){
  const [x0,y0]=shore[i-1],[x1,y1]=shore[i];return y0+(y1-y0)*Math.max(0,(e-x0)/(x1-x0));
 }return shore.at(-1)[1];
}
function inPolygon(x,y) {let inside=false;for(let i=0,j=BANK.length-1;i<BANK.length;j=i++){const [xi,yi]=BANK[i],[xj,yj]=BANK[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}return inside;}
function toSegment(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const s=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-s*dx,y-a[1]-s*dy);}
function boundaryDist(e,n){let d=Infinity;for(let i=0;i<BANK.length;i++)d=Math.min(d,toSegment(e,n,BANK[i],BANK[(i+1)%BANK.length]));return d;}
export const signedSeaDist=(e,n)=>n-oceanBorder(e);
export function signedInletDist(e,n){
 const main=inPolygon(e,n)?-boundaryDist(e,n):boundaryDist(e,n);
 // Single southwest-facing mouth under the bridge; continuously blends into the main basin.
 const mouth=Math.min(toSegment(e,n,[-50,-420],[-10,-160]),toSegment(e,n,[-10,-160],[0,0]),toSegment(e,n,[0,0],[138,24]))-47;
 return Math.min(main,mouth);
}
export function waterDistance(e,n){return Math.min(signedSeaDist(e,n),signedInletDist(e,n));}
export function terrain(e,n){const d=waterDistance(e,n);return -2.4+4.7*smooth(-65,50,d);}
export function classify(e,n){
 if(signedSeaDist(e,n)<0)return 'outer sea';
 if(signedInletDist(e,n)<0)return e<160?'inlet':'lagoon';
 if(waterDistance(e,n)<125)return 'shore / quay candidate';
 return 'land';
}
