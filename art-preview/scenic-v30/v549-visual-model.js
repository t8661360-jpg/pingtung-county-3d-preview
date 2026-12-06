// Source-cover water-class miniatures, not a cadastral or aquaculture survey.
export function planCoastalWaterCells(cover,{geo,townAt,landAt,heightAt,clear,targetTowns,mobile=false}){
 const out=[],stats={classified:0,eligible:0,rejected:0,byTown:{}},limit=mobile?160:300;
 const allowed=new Set(targetTowns),{w,h,west,north,dx,dy,grid}=cover;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(grid[j*w+i]!==80)continue;
  const [x,z]=geo(west+(i+.5)*dx,north+(j+.5)*dy);
  const town=townAt(x,z);if(!allowed.has(town))continue;stats.classified++;
  // Stay well inside this exact class-80 cell. No extrapolation to adjacent cells.
  const a=geo(west+(i+.16)*dx,north+(j+.16)*dy),b=geo(west+(i+.84)*dx,north+(j+.84)*dy);
  const hx=Math.min(Math.abs(x-a[0]),Math.abs(b[0]-x)),hz=Math.min(Math.abs(z-a[1]),Math.abs(b[1]-z));
  if(!Number.isFinite(hx+hz)||Math.min(hx,hz)<.055){stats.rejected++;continue;}
  const samples=[];let ok=true;
  for(const u of [-1,0,1])for(const v of [-1,0,1]){
   const xx=x+u*hx,zz=z+v*hz,y=heightAt(xx,zz);
   if(townAt(xx,zz)!==town||landAt(xx,zz)!=='main'||!Number.isFinite(y))ok=false;
   samples.push(y);
  }
  const min=Math.min(...samples),max=Math.max(...samples),radius=Math.hypot(hx,hz);
  if(!ok||max-min>.10||!clear(x,z,radius)){stats.rejected++;continue;}
  stats.eligible++;
  if(out.length>=limit)continue;
  out.push({i,j,town,x,z,hx,hz,y:max+.022,radius,tone:((i*17+j*37)%11)/10});stats.byTown[town]=(stats.byTown[town]??0)+1;
 }
 return {cells:out,...stats,status:'class-80-miniature-not-fishpond-boundary'};
}
export function trainSymbolRadius(distance,fov,viewportHeight){
 if(!(distance>0&&fov>0&&viewportHeight>0))return 1.55;
 return Math.min(12,Math.max(1.55,distance*Math.tan(fov*Math.PI/360)*21/viewportHeight));
}
