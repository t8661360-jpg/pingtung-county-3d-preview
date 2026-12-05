import {signedSeaDist,waterDistance} from './lagoon-terrain.js';
import {sailingMarina} from './bay-marina.js';
// Illustrative local sailboats, not operating timetables or a ferry boarding point.
export function mooredSailboats(marina=sailingMarina()){
 const pick=[[-11,marina.cantilever-23,0,'#688e89'],[12,marina.cantilever-17,Math.PI,'#6d889e'],[32,marina.cantilever+17,0,'#b66d54']];
 return pick.map(([dx,n,yaw,stripe],i)=>({e:marina.e+dx,n,yaw,stripe,mastHeight:8.9+i*.8,length:8.1,beam:2.6,waterline:0}))
 .filter(b=>signedSeaDist(b.e,b.n)>0&&waterDistance(b.e,b.n)<-(b.length*.5+5));
}
