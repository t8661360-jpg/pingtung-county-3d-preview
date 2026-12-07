// Art-directed surf mask: use the exposed Qingzhou shore, not the inlet or lagoon.
import {ANCHORS,signedSeaDist,signedInletDist} from './lagoon-terrain.js';
const ramp=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export function surfExposure(e,n){
  const sea=signedSeaDist(e,n), inlet=signedInletDist(e,n);
  const sandWindow=1-ramp(180,430,Math.abs(e-ANCHORS.qingzhou[0]));
  const inletClearance=ramp(14,108,inlet-sea);
  return sandWindow*inletClearance;
}
