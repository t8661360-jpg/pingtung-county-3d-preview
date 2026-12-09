// Cache exact original dimensions only, for optional noninteractive houses.
export function makeOptionalBoxCache(factory){
 if(typeof factory!=='function')throw Error('box factory required');
 const cache=new Map();
 const get=(w,h,d)=>{
  const dims=[w,h,d];if(!dims.every(x=>Number.isFinite(x)&&x>0))throw Error('invalid box dimensions');
  const key=dims.join(',');
  if(!cache.has(key))cache.set(key,factory(...dims));
  return cache.get(key);
 };
 return {get,count:()=>cache.size};
}
export function optionalHouseParts(group,plinth,venueId){
 if(venueId||!group||!Array.isArray(group.children)||!group.children.includes(plinth))return [];
 return group.children.filter(m=>m!==plinth&&m?.isMesh&&m.parent===group&&!m.userData?.venueId&&m.children?.length===0);
}
