// Conservative, model-space clearance/coverage checks; no new surveyed geometry.
export function polygonCellCover(ring,clear,{step=.06,margin=.025,budget=1000}={}){
 if(!Array.isArray(ring)||ring.length<3||ring.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||!(step>0&&margin>=0&&budget>0))return {ok:false,reason:'invalid',samples:0};
 const minX=Math.min(...ring.map(p=>p[0])),maxX=Math.max(...ring.map(p=>p[0])),minZ=Math.min(...ring.map(p=>p[1])),maxZ=Math.max(...ring.map(p=>p[1]));
 const nx=Math.max(1,Math.ceil((maxX-minX)/step)),nz=Math.max(1,Math.ceil((maxZ-minZ)/step));
 if(nx*nz>budget)return {ok:false,reason:'budget',samples:0};
 const dx=(maxX-minX)/nx,dz=(maxZ-minZ)/nz;
 if(dx<=0||dz<=0)return {ok:false,reason:'invalid',samples:0};
 const radius=Math.hypot(dx,dz)/2+margin;
 const inside=(x,z)=>{let v=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;};
 // Conservative bounding-box test for edges: may include extra cells, never skip
 // an intersecting edge. Cell-centre disks cover the entire selected cells.
 const edgeBoxes=ring.map((a,i)=>{const b=ring[(i+1)%ring.length];return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];});
 let samples=0;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const x=minX+(i+.5)*dx,z=minZ+(j+.5)*dz,left=x-dx/2,right=x+dx/2,top=z-dz/2,bottom=z+dz/2;
  if(!inside(x,z)&&!edgeBoxes.some(([a,b,c,d])=>a<=right&&c>=left&&b<=bottom&&d>=top))continue;
  samples++;
  if(!clear(x,z,radius))return {ok:false,reason:'clearance',samples};
 }
 return {ok:samples>0,reason:samples?'clear':'invalid',samples};
}
export function alignedRoadIndex(lines,cell=1){
 const grid=new Map(),key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 for(const line of lines)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!(l>1e-8))continue;
  const s={a,dx,dz,l};
  for(let x=Math.floor((Math.min(a[0],b[0])-.08)/cell);x<=Math.floor((Math.max(a[0],b[0])+.08)/cell);x++)for(let z=Math.floor((Math.min(a[1],b[1])-.08)/cell);z<=Math.floor((Math.max(a[1],b[1])+.08)/cell);z++){
   const k=x+','+z,list=grid.get(k)??[];list.push(s);grid.set(k,list);
  }
 }
 return (p,ux,uz)=>{for(const s of grid.get(key(...p))??[]){
  if(Math.abs((ux*s.dx+uz*s.dz)/s.l)<.965)continue;
  const t=Math.max(0,Math.min(1,((p[0]-s.a[0])*s.dx+(p[1]-s.a[1])*s.dz)/(s.l*s.l)));
  if(Math.hypot(p[0]-s.a[0]-t*s.dx,p[1]-s.a[1]-t*s.dz)<=.045)return true;
 }return false;};
}
export function roadGapLedger(plans,existingLines,roadTop,heightAt){
 const match=alignedRoadIndex(existingLines);
 return plans.map(({name,result})=>{
  let near=0,remaining=0,longest=0,run=0,last=null;const reasons={},samples=[];
  for(const s of result.unresolved){
   const dx=s.q[0]-s.p[0],dz=s.q[1]-s.p[1],l=Math.hypot(dx,dz);if(!(l>0))continue;
   const n=Math.max(4,Math.ceil(l/.035));
   const candidate=s.reason==='water-or-clearance'&&Array.from({length:n+1},(_,i)=>[s.p[0]+dx*i/n,s.p[1]+dz*i/n]).every(p=>{
    const y=roadTop(...p),h=heightAt(...p);
    return match(p,dx/l,dz/l)&&Number.isFinite(y)&&Number.isFinite(h)&&y>=h-.02&&y-h<=.12;
   });
   if(candidate){near+=l;run=0;last=null;continue;}
   remaining+=l;reasons[s.reason]=(reasons[s.reason]??0)+l;
   if(!last||Math.hypot(last[0]-s.p[0],last[1]-s.p[1])>1e-7)run=0;
   run+=l;longest=Math.max(longest,run);last=s.q;
   if(samples.length<8)samples.push({p:s.p,q:s.q,reason:s.reason});
  }
  return {name,sourceLength:result.sourceLength,newSurfaceLength:result.shownLength,originalPendingLength:result.pendingLength,alignedExistingSurfaceCandidateLength:near,remainingUnresolvedLength:remaining,longestUnresolvedRun:longest,reasons,samples,mode:'geometry-candidate-not-confirmed-route-or-grade'};
 });
}
export function fitDryBeachRows(rows,heightAt,landAt,side){
 if(!rows)return null;
 const next=[];
 for(const r of rows){
  if(r.d>=0){next.push({...r});continue;}
  if(landAt(...r.point)!==side)return null;
  const y=heightAt(...r.point);
  // A mapped beach band must not be drawn up a cliff or bridge. Keep wet
  // side and source horizontal location unchanged.
  if(!Number.isFinite(y)||y<-.03||y>.18)return null;
  next.push({...r,y:Math.max(r.y,y+.012)});
 }
 if(next.slice(0,3).some((r,i)=>i&&Math.abs(r.y-next[i-1].y)>.14))return null;
 return next;
}
