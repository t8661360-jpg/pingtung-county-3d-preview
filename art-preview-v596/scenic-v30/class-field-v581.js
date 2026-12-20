// WorldCover 2021 aggregated class-40 cells, not agricultural parcels or crops.
// Preserve approved centre and envelope; shrink inside its original classified cell.
export function buildClassField(p,cover,{geo,heightAt,landAt}){
 const reject=(reason)=>({ok:false,reason});
 if(!p||p.code!==40||!Number.isInteger(p.i)||!Number.isInteger(p.j)||p.i<0||p.i>=cover.w||p.j<0||p.j>=cover.h||cover.grid[p.j*cover.w+p.i]!==40)return reject('not-source-cropland');
 if(![p.x,p.z,p.radius,p.tone,p.turn].every(Number.isFinite)||!(p.radius>0))return reject('invalid-plan');
 const a=geo(cover.west+p.i*cover.dx,cover.north+p.j*cover.dy),b=geo(cover.west+(p.i+1)*cover.dx,cover.north+(p.j+1)*cover.dy);
 if(![...a,...b].every(Number.isFinite))return reject('invalid-cell');
 const margin=.014,lo=[Math.min(a[0],b[0])+margin,Math.min(a[1],b[1])+margin],hi=[Math.max(a[0],b[0])-margin,Math.max(a[1],b[1])-margin];
 const ax=Math.min(p.x-lo[0],hi[0]-p.x),az=Math.min(p.z-lo[1],hi[1]-p.z);
 const cs=Math.cos(p.turn),sn=Math.sin(p.turn);
 if(Math.min(ax,az)<=.09||Math.min(Math.abs(cs),Math.abs(sn))>1e-8)return reject('source-cell-clearance');
 const tone=Math.max(0,Math.min(1,p.tone)),turn=Math.abs(sn)>.5;
 const hw=Math.min((.62+.15*tone)/2,turn?az:ax,p.radius*.67),hd=Math.min((.57+.12*(1-tone))/2,turn?ax:az,p.radius*.67);
 if(Math.min(hw,hd)<.09)return reject('source-cell-clearance');
 const radius=Math.hypot(hw,hd);
 if(radius>p.radius+1e-9)return reject('footprint-expanded');
 const toWorld=(u,v)=>[p.x+cs*u+sn*v,p.z-sn*u+cs*v],hAt=(x,z)=>x>=lo[0]-1e-9&&x<=hi[0]+1e-9&&z>=lo[1]-1e-9&&z<=hi[1]+1e-9&&landAt(x,z)==='main'?heightAt(x,z):NaN;
 const lift=.018;
 for(const factor of [1,1.6]){
  const nu=Math.max(3,Math.ceil(hw*2/.14*factor)),nv=Math.max(3,Math.ceil(hd*2/.14*factor)),positions=[],colors=[],indices=[];
  let low=Infinity,high=-Infinity;
  // sRGB tones matched to the painted paddy checker; converted to linear below
  const palettes=[[.47,.67,.33],[.53,.71,.36],[.58,.72,.38],[.63,.73,.40],[.68,.72,.43]];
  const tint=(i,j)=>{const seed=Math.sin((p.i+1)*127.1+(p.j+1)*311.7)*43758.5453,phase=seed-Math.floor(seed),band=(p.i+p.j)%2===0?i:j;
   const index=tone>.57?3+(band%3===0?1:0):Math.min(2,Math.floor(tone*3.8)+(band%3===0?1:0));
   const base=palettes[index],edge=i===0||j===0||i===nu||j===nv?.79:1,shade=edge*(.91+.09*Math.cos(band*1.8+phase*6.28)+.035*Math.sin((i+j)*1.7));
   return base.map(c=>Math.min(1,Math.max(0,c*shade))**2.2);};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const [x,z]=toWorld(hw*(2*i/nu-1),hd*(2*j/nv-1)),h=hAt(x,z);
   if(!Number.isFinite(h))return reject('dry-source-support');
   low=Math.min(low,h);high=Math.max(high,h);positions.push(x,h+lift,z);colors.push(...tint(i,j));
  }
  if(high-low>.055+1e-9)return reject('steep-field');
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;indices.push(a,c,b,b,c,d);
  }
  let maxGap=0,maxIntrusion=0,samples=0,invalid=false;
  for(let i=0;i<indices.length;i+=3){
   const ids=indices.slice(i,i+3).map(k=>k*3);
   for(const weights of [[1/3,1/3,1/3],[.5,.5,0],[.5,0,.5],[0,.5,.5]]){
    const v=k=>ids.reduce((s,q,j)=>s+positions[q+k]*weights[j],0),h=hAt(v(0),v(2));
    if(!Number.isFinite(h)){invalid=true;break;}const gap=v(1)-h;samples++;maxGap=Math.max(maxGap,gap);maxIntrusion=Math.max(maxIntrusion,-gap);
   }
   if(invalid)break;
  }
  if(invalid)return reject('dry-source-support');
  if(maxGap>.036||maxIntrusion>1e-6)continue;
  return {ok:true,positions,colors,indices,radius,point:[p.x,p.z],sourceCell:[p.i,p.j],samples,maxGap,maxIntrusion,refined:factor>1};
 }
 return reject('terrain-triangle-support-unresolved');
}
