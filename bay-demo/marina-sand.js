// Art-directed pocket by the sailing base, whose artificial beach is documented at
// https://www.dbnsa.gov.tw/attraction/AttractionPage?a=264 . Bounds are illustrative.
import {ANCHORS,signedSeaDist,signedInletDist} from './lagoon-terrain.js';
const fade=(a,b,v)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x);};
export function marinaSand(e,n){
 const [m]=ANCHORS.sailingHarbor;
 const x=e-m,inlet=signedInletDist(e,n),sea=signedSeaDist(e,n);
 const t=Math.max(0,Math.min(1,(x+248)/217));
 const span=t>0&&t<1?Math.sin(Math.PI*t)**.76:0;
 const basin=fade(55,155,sea-inlet);
 const back=21+(54+7*Math.sin((x+95)/26))*span;
 const sand=span*basin*fade(-25,-4,inlet)*(1-fade(back*.51,back,inlet));
 const dry=sand*fade(6,44,inlet);
 const ripple=span*basin*fade(-29,-16,inlet)*(1-fade(-8,-2,inlet));
 // A low land-side berm, level at both waterline and path. No sculpting under the dock.
 const berm=.42*dry*fade(20,42,inlet)*(1-fade(48,77,inlet));
 return {sand,dry,ripple,berm};
}
