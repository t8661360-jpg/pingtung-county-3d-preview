// V5.51: adaptive source-cover water-class miniatures, not a cadastral or aquaculture survey.
export function planCoastalWaterCells(cover,{geo,townAt,landAt,heightAt,clear,targetTowns,mobile=false}){
 const limit=mobile?160:300;
 const stats={classified:0,eligible:0,rejected:0,resized:0,omittedByBudget:0,byTown:{},eligibleByTown:{},rejectionReasons:{invalid:0,town:0,terrain:0,clearance:0}};
 const allowed=new Set(targetTowns),buckets=new Map([...allowed].map(t=>[t,[]])),{w,h,west,north,dx,dy,grid}=cover;
 const reject=reason=>{stats.rejected++;stats.rejectionReasons[reason]++;};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(grid[j*w+i]!==80)continue;
  const [x,z]=geo(west+(i+.5)*dx,north+(j+.5)*dy);
  const town=townAt(x,z);if(!allowed.has(town))continue;stats.classified++;
  const a=geo(west+(i+.16)*dx,north+(j+.16)*dy),b=geo(west+(i+.84)*dx,north+(j+.84)*dy);
  const baseX=Math.min(Math.abs(x-a[0]),Math.abs(b[0]-x)),baseZ=Math.min(Math.abs(z-a[1]),Math.abs(b[1]-z));
  if(!Number.isFinite(x+z+baseX+baseZ)||Math.min(baseX,baseZ)<.055){reject('invalid');continue;}
  // Never resize a candidate across township boundaries; no new source cells.
  const offsets=[-1,0,1];
  if(!offsets.every(u=>offsets.every(v=>townAt(x+u*baseX,z+v*baseZ)===town))){reject('town');continue;}
  let chosen=null,passedTerrain=false;
  for(const scale of [1,.82,.66,.5,.4]){
   const hx=baseX*scale,hz=baseZ*scale;if(Math.min(hx,hz)<.055)continue;
   const samples=[];let valid=true;
   for(const u of offsets)for(const v of offsets){
    const xx=x+u*hx,zz=z+v*hz,y=heightAt(xx,zz);
    if(townAt(xx,zz)!==town||landAt(xx,zz)!=='main'||!Number.isFinite(y))valid=false;
    samples.push(y);
   }
   const min=Math.min(...samples),max=Math.max(...samples),radius=Math.hypot(hx,hz);
   if(!valid||max-min>.10)continue;
   passedTerrain=true;
   if(!clear(x,z,radius))continue;
   chosen={i,j,town,x,z,hx,hz,y:max+.022,radius,scale,tone:((i*17+j*37)%11)/10};break;
  }
  if(!chosen){reject(passedTerrain?'clearance':'terrain');continue;}
  stats.eligible++;stats.eligibleByTown[town]=(stats.eligibleByTown[town]??0)+1;
  buckets.get(town).push(chosen);
 }
 // Round-robin among townships so a dense northern grid cannot consume
 // the entire mobile budget. Within each town keep the stable source order.
 const out=[],groups=[...buckets.values()];
 for(let round=0;out.length<limit&&groups.some(g=>g.length>round);round++){
  for(const g of groups){if(out.length>=limit)break;const p=g[round];if(!p)continue;out.push(p);stats.byTown[p.town]=(stats.byTown[p.town]??0)+1;if(p.scale<1)stats.resized++;}
 }
 stats.omittedByBudget=stats.eligible-out.length;
 return {cells:out,...stats,status:'class-80-miniature-not-fishpond-boundary'};
}
export function trainSymbolRadius(distance,fov,viewportHeight){
 if(!(distance>0&&fov>0&&viewportHeight>0))return 1.55;
 return Math.min(12,Math.max(1.55,distance*Math.tan(fov*Math.PI/360)*21/viewportHeight));
}
