// Three instancing supports orthogonal positive scales; reject shear, reflection,
 // perspective, and unknown state. Tile only explicitly supplied static scenery.
export function validTreeMatrix(m){
 if(!m||m.length!==16||!Array.from(m).every(Number.isFinite)||m[3]!==0||m[7]!==0||m[11]!==0||Math.abs(m[15]-1)>1e-9)return false;
 const a=[m[0],m[1],m[2]],b=[m[4],m[5],m[6]],c=[m[8],m[9],m[10]],dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0),len=v=>Math.hypot(...v);
 const x=len(a),y=len(b),z=len(c);
 if(Math.min(x,y,z)<1e-8||Math.abs(dot(a,b))>1e-7*x*y||Math.abs(dot(a,c))>1e-7*x*z||Math.abs(dot(b,c))>1e-7*y*z)return false;
 return dot(a,[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]])>0;
}
export function treeInstanceGroups(parts,cell=16){
 if(!Array.isArray(parts)||!Number.isFinite(cell)||cell<=0)throw Error('invalid tree tile size');
 const geometries=new Map(),groups=[],retained=[];
 for(const p of parts){
  if(!p?.geometry||!p.material||p.material.transparent||!validTreeMatrix(p.matrix)){retained.push(p);continue;}
  if(!geometries.has(p.geometry))geometries.set(p.geometry,new Map());
  const mats=geometries.get(p.geometry);
  if(!mats.has(p.material))mats.set(p.material,new Map());
  const tiles=mats.get(p.material),x=Math.floor(p.matrix[12]/cell)*cell,z=Math.floor(p.matrix[14]/cell)*cell;
  const k=[x,z,p.castShadow,p.receiveShadow,p.layers,p.renderOrder].join(':');
  if(!tiles.has(k)){const g={geometry:p.geometry,material:p.material,anchor:[x,0,z],parts:[]};tiles.set(k,g);groups.push(g);}
  tiles.get(k).parts.push(p);
 }
 return {groups,retained};
}
export function affineBoxError(a,b,min,max,anchor=[0,0,0]){
 if(!validTreeMatrix(a)||!validTreeMatrix(b)||![min,max,anchor].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||min.some((v,i)=>v>max[i]))return Infinity;
 let worst=0;
 for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])for(const z of [min[2],max[2]]){
  const errors=[0,1,2].map(i=>(a[i]-b[i])*x+(a[i+4]-b[i+4])*y+(a[i+8]-b[i+8])*z+a[i+12]-b[i+12]-anchor[i]);
  worst=Math.max(worst,Math.hypot(...errors));
 }
 return worst;
}

// Secondary pass: combine only singleton primary groups in a bounded 32-unit tile.
// Keep the 16-unit primary grouping and exact render-state key unchanged. Centre
// each secondary tile to keep Float32 translation error bounded; the runtime
// must still pass its existing world-corner error check before removing originals.
export function coalesceSingletonTreeGroups(plan,cell=32){
 if(!Number.isFinite(cell)||cell<=0)throw Error('invalid secondary tree tile size');
 const primary=plan.groups.filter(g=>g.parts.length>1);
 const singletons=plan.groups.filter(g=>g.parts.length===1).flatMap(g=>g.parts);
 const secondary=treeInstanceGroups(singletons,cell);
 return {groups:[...primary,...secondary.groups.map(g=>g.parts.length>1?{...g,anchor:[g.anchor[0]+cell/2,0,g.anchor[2]+cell/2],secondary:true}:g)],retained:[...plan.retained,...secondary.retained]};
}
