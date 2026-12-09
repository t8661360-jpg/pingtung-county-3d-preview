import {isBlocked} from './obstacles.js';
import {walkable,ISLANDS,BRIDGES,insideIsland} from './islands.js';
// Priority queue avoids repeatedly scanning all candidates on the larger archipelago.
class OpenQueue {
 constructor(){this.items=[];}
 get length(){return this.items.length;}
 clear(){this.items.length=0;}
 push(node){const a=this.items,entry={node,score:node.f,cost:node.g};let i=a.length;a.push(entry);
  while(i){const parent=(i-1)>>1;if(a[parent].score<=entry.score)break;a[i]=a[parent];i=parent;}a[i]=entry;}
 pop(){const a=this.items,root=a[0],last=a.pop();
  if(a.length){let i=0;while(i*2+1<a.length){let k=i*2+1;if(k+1<a.length&&a[k+1].score<a[k].score)k++;
   if(a[k].score>=last.score)break;a[i]=a[k];i=k;}a[i]=last;}
  return root;
 }
}
// Grid A* navigation across islands and bridges. No shortcuts through water.
export function findWalkingPath(start,end,step=.28){
 const [sx,sz]=start,[ex,ez]=end;
 if(!walkable(sx,sz)||!walkable(ex,ez)||isBlocked(ex,ez))return null;
 const startIsland=ISLANDS.findIndex((_,i)=>insideIsland(sx,sz,i));
 const endIsland=ISLANDS.findIndex((_,i)=>insideIsland(ex,ez,i));
 if(startIsland>=0&&endIsland>=0){const reachable=new Set([startIsland]);let changed=true;while(changed){changed=false;for(const [a,b] of BRIDGES){if(reachable.has(a)&&!reachable.has(b)){reachable.add(b);changed=true}if(reachable.has(b)&&!reachable.has(a)){reachable.add(a);changed=true}}}if(!reachable.has(endIsland))return null;}
 const key=(x,z)=>x+','+z;
 const ix=x=>Math.round(x/step),to=x=>x*step;
 const startNode=[ix(sx),ix(sz)],goal=[ix(ex),ix(ez)];
 const nodes=new Map(),open=new OpenQueue(),closed=new Set(),cellCache=new Map();
 function clearCell(x,z){const k=key(x,z);if(cellCache.has(k))return cellCache.get(k);
  const a=to(x),b=to(z),v=walkable(a,b)&&!isBlocked(a,b);cellCache.set(k,v);return v;}
 function node(x,z){const k=key(x,z);if(!nodes.has(k))nodes.set(k,{x,z,k,g:Infinity,f:Infinity,parent:null});return nodes.get(k)}
 const first=node(...startNode);first.g=0;first.f=Math.hypot(goal[0]-first.x,goal[1]-first.z);open.push(first);
 // Off-grid starting points may lie on narrow bridges; seed walkable neighboring cells.
 if(!clearCell(first.x,first.z)){open.clear();for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const x=first.x+dx,z=first.z+dz;if(!clearCell(x,z))continue;const n=node(x,z);n.g=Math.hypot(x-sx/step,z-sz/step);n.f=n.g+Math.hypot(goal[0]-x,goal[1]-z);open.push(n)}}
 let expanded=0;const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 while(open.length&&expanded<60000){
  const entry=open.pop(),current=entry.node;if(entry.cost!==current.g||closed.has(current.k))continue;expanded++;
  if(Math.abs(current.x-goal[0])<=1&&Math.abs(current.z-goal[1])<=1){
   const path=[[ex,ez]];let n=current;while(n){path.push([to(n.x),to(n.z)]);n=n.parent}
   path.reverse();path[0]=[sx,sz];return path;
  }
  closed.add(current.k);
  for(const [dx,dz] of dirs){
   const x=current.x+dx,z=current.z+dz,k=key(x,z);
   if(closed.has(k)||!clearCell(x,z))continue;
   if(dx&&dz&&(!clearCell(current.x+dx,current.z)||!clearCell(current.x,current.z+dz)))continue;
   const next=node(x,z),cost=current.g+Math.hypot(dx,dz);
   if(cost>=next.g)continue;
   next.g=cost;next.parent=current;next.f=cost+Math.hypot(goal[0]-x,goal[1]-z);
   open.push(next);
  }
 }
 return null;
}
