// World-space obstacle registry shared by scenery, route planner and avatar.
// Circles approximate solid trunks and building footprints with avatar clearance.
const obstacles=[];
export function registerObstacle(x,z,r,kind='scenery'){if([x,z,r].every(Number.isFinite)&&r>0)obstacles.push({x,z,r,kind})}
export function isBlocked(x,z){return obstacles.some(o=>(x-o.x)**2+(z-o.z)**2<o.r**2)}
export function clearObstacles(){obstacles.length=0}
export function getObstacles(){return obstacles}
