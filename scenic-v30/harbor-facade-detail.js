// Procedural, illustrative material, not observed building facades.
// No geometry, parcel, land/water or contact changes.
export const HARBOR_TILE_SIZE=64;
const palettes={
 garage:{wall:[219,211,194],frame:[175,173,162],inner:[100,114,115],trim:[188,183,169],highlight:[151,163,159]},
 security:{wall:[223,216,198],frame:[159,173,170],inner:[93,126,137],trim:[195,197,184],highlight:[151,184,190]},
 temple:{wall:[224,211,187],frame:[159,88,62],inner:[103,66,52],trim:[180,107,77],highlight:[185,148,96]}
};
export function harborFacadeStyle(id){return id==='641395882'?'garage':id==='1137160962'?'temple':id==='643136275'?'security':null;}
export function harborFacadeTile(style){
 const p=palettes[style];if(!Object.prototype.hasOwnProperty.call(palettes,style))return null;
 const size=HARBOR_TILE_SIZE,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size;
  const border=u<.095||u>.905;
  let c=p.wall;
  if(v>=.055&&v<.13)c=p.trim;
  const width=style==='garage'?.40:style==='temple'?.28:.30,dx=Math.abs(u-.5);
  const low=style==='garage'?.25:style==='temple'?.18:.31,high=style==='garage'?.78:.78;
  if(!border&&dx<width&&v>=low&&v<high)c=p.frame;
  if(!border&&dx<width-.055&&v>=low+.06&&v<high-.055){
   c=p.inner;
   if(style==='security'&&(dx<.022||Math.abs(v-.56)<.021))c=p.frame;
   else if(style==='temple'&&(Math.abs(dx-.10)<.017||dx<.018))c=p.highlight;
   else if(style==='garage'&&v>high-.145)c=p.highlight;
   else if(style==='security'&&v>.65)c=p.highlight;
  }
  // Neutral caps and short edges sample u=.025,v=.94.
  const i=(y*size+x)*4;data.set([...c,255],i);
 }
 return data;
}
export function harborSideUV(points,depth,levels=1){
 if(!Array.isArray(points)||points.length!==4||!points.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||
 !Number.isFinite(depth)||depth<=0||![1,3].includes(levels))return null;
 let a=points[0],b=a,best=0;
 for(const p of points)for(const q of points){const n=(p[0]-q[0])**2+(p[1]-q[1])**2;if(n>best){best=n;a=p;b=q;}}
 if(!Number.isFinite(best)||best<1e-14)return null;
 if(points.some(p=>p[2]<-1e-6||p[2]>depth+1e-6))return null;
 const len=Math.sqrt(best),repeat=len<.025?0:Math.max(1,Math.round(len/.048));
 if(repeat>1000)return null;
 const uv=points.map(p=>[repeat?Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/best))*repeat:.025,Math.max(0,Math.min(1,p[2]/depth))*levels]);
 return {uv,repeat};
}
export function identicalPositions(a,b){
 if(!a||!b||a.length!==b.length||!a.length)return false;
 for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])||a[i]!==b[i])return false;
 return true;
}
