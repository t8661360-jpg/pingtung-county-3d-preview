// Pack already transformed local vertices without welding or changing topology.
export function packStaticPrimitives(parts){
 if(!Array.isArray(parts)||!parts.length)return null;
 const position=[],normal=[],uv=[],index=[];let vertices=0;
 const finite=(v)=>v&&typeof v.length==='number'&&Array.from(v).every(Number.isFinite);
 for(const p of parts){
  if(!p||!finite(p.position)||p.position.length===0||p.position.length%3||
    !finite(p.normal)||p.normal.length!==p.position.length||
    !finite(p.uv)||p.uv.length!==p.position.length/3*2||
    !finite(p.index)||!p.index.length||p.index.length%3)return null;
  const count=p.position.length/3;
  if(!Array.from(p.index).every(i=>Number.isSafeInteger(i)&&i>=0&&i<count))return null;
  for(const v of p.position)position.push(v);
  for(const v of p.normal)normal.push(v);
  for(const v of p.uv)uv.push(v);
  for(const i of p.index)index.push(i+vertices);
  vertices+=count;
 }
 return {position:new Float32Array(position),normal:new Float32Array(normal),uv:new Float32Array(uv),index:vertices>65535?new Uint32Array(index):new Uint16Array(index),vertices,triangles:index.length/3};
}
