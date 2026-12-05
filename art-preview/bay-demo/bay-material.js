// Art zones for the local prototype, not field measurements of coastal sand extent.
import {ANCHORS as a,signedSeaDist,signedInletDist} from './lagoon-terrain.js';
const near=(e,n,p,r)=>Math.hypot(e-p[0],n-p[1])<=r;
export function bankStyle(e,n,underwaterBank=false){
 const coast=signedSeaDist(e,n), inlet=signedInletDist(e,n);
 if (!underwaterBank && coast < -15) return 'open water';
 if (!underwaterBank && inlet < -15) return 'lagoon water';
 if (Math.min(coast,inlet)>142) return near(e,n,a.qifeng,620)?'wetland inland':'green bank';
 if (e>25&&n<-135&&near(e,n,a.qingzhou,170)) return 'outer pocket sand';
 if (coast<=inlet) {
  if (near(e,n,a.qingzhou,320)) return 'outer pocket sand';
  return 'outer vegetated coast';
 }
 if (near(e,n,a.sailingHarbor,230)) return 'sailing basin';
 if (near(e,n,a.qifeng,690)) return 'wetland bank';
 if (near(e,n,a.bridge,170)) return 'inlet stone';
 return 'lagoon vegetated bank';
}
