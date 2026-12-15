import {geo,railwayPoints as rail} from '../scenic-v30/county-geography.js';
import {segmentRingDistance as distance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {stationLayout,stationSites} from '../scenic-v30/civic-footprints-v596.js';
for (const site of stationSites) {
 const {parts}=stationLayout(site,geo,rail,distance,ringDistance);
 for (const p of parts) {
  const track=Math.min(...rail.slice(1).map((q,j)=>distance(rail[j],q,p.ring)));
  const nearest=Math.min(...parts.filter(q=>p!==q).map(q=>ringDistance(p.ring,q.ring)));
  console.log(site.station,p.id,p.shift.toFixed(4),track.toFixed(7),nearest.toFixed(7));
 }
}
