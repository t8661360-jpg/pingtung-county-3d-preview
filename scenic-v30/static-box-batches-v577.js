// Group unrotated opaque local box primitives by exact material identity.
export function groupStaticBoxes(boxes){
 if(!Array.isArray(boxes))throw Error('invalid box list');
 const groups=new Map();
 for(const b of boxes){
  if(!b||!b.material||!Array.isArray(b.size)||b.size.length!==3||!b.size.every(n=>Number.isFinite(n)&&n>0)||!Array.isArray(b.center)||b.center.length!==3||!b.center.every(Number.isFinite))throw Error('invalid static box');
  // Group exact material identity only; translucent objects retain individual sort order.
  const key=b.material.transparent?Symbol():b.material;
  if(!groups.has(key))groups.set(key,{material:b.material,boxes:[]});
  groups.get(key).boxes.push({size:[...b.size],center:[...b.center]});
 }
 return [...groups.values()];
}
export function batchCounts(groups){
 const boxes=groups.reduce((n,g)=>n+g.boxes.length,0),batches=groups.length;
 return {boxes,batches,removedBoxMeshes:boxes-batches,triangles:boxes*12,instances:groups.reduce((n,g)=>n+(g.boxes.length>1?g.boxes.length:0),0)};
}
