import {BAY_BIKE} from './bay-bike-model.js';
export const SHORE_PROFILE=[
 {offset:1.86,height:.653,color:'#a6bc88'},
 {offset:2.65,height:.38,color:'#c5b895'},
 {offset:3.66,height:.09,color:'#a8b898'},
 {offset:4.92,height:-.024,color:'#8cc1b4'},
 {offset:6.05,height:-.045,color:'#77bdb8'}
];
// Inner bank only. Leave the bridge and single outlet unobstructed.
// Coordinates follow the interpretive game route and are not geographic survey points.
export function shorePoint(i,offset){
 const [x,z]=BAY_BIKE.points[i],dx=-x,dz=20-z,h=Math.hypot(dx,dz);
 return [x+dx/h*offset,z+dz/h*offset];
}
