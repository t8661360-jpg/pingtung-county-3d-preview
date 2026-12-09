import {WORLDCOVER} from './worldcover-v530-data.js?v=v530';
const allowed=new Set([0,10,20,30,40,50,60,70,80,90,95,100]);
export async function loadWorldcover(){
 const bytes=Uint8Array.from(atob(WORLDCOVER.data),x=>x.charCodeAt(0));
 const grid=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
 if(grid.length!==WORLDCOVER.width*WORLDCOVER.height||grid.some(x=>!allowed.has(x)))throw Error('WorldCover grid invalid');
 const counts={};for(const c of grid)counts[c]=(counts[c]??0)+1;
 for(const [key,n] of Object.entries(WORLDCOVER.histogram))if(counts[key]!==n)throw Error('WorldCover class receipt mismatch');
 const [dx,,west,,dy,north]=WORLDCOVER.transform,w=WORLDCOVER.width,h=WORLDCOVER.height;
 const sample=(lon,lat)=>{const col=Math.floor((lon-west)/dx),row=Math.floor((lat-north)/dy);return col>=0&&row>=0&&col<w&&row<h?grid[row*w+col]:0;};
 return {grid,w,h,west,north,dx,dy,sample,counts};
}
export const hash=(i,j,k=0)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x);};
// Class-driven miniature locations, never represented as actual farm parcels,
// individual houses or trees. Preserve existing scene and routes.
export function planCoverScenery(cover,{geo,heightAt,landAt,clear,mobile=false}){
 const fields=[],buildings=[],trees=[];
 const {w,h,west,north,dx,dy,grid}=cover;
 const limits={fields:mobile?460:800,buildings:mobile?520:850,trees:mobile?1600:2600};
 const choices=[],occupied=new Map(),cell=1.2;
 const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 const near=(x,z,r)=>{const i=Math.floor(x/cell),j=Math.floor(z/cell);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of occupied.get(a+','+b)??[])if(Math.hypot(x-p.x,z-p.z)<r+p.radius+.025)return true;return false;};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const code=grid[j*w+i],r=hash(i,j,8);
  if(code===10&&r>.15||code===40&&r>.60||code===50&&r>.74||![10,40,50].includes(code))continue;
  choices.push({i,j,code,priority:hash(i,j,31)});
 }
 choices.sort((a,b)=>a.priority-b.priority);
 for(const {i,j,code} of choices){
  const [x,z]=geo(west+(i+.50+(hash(i,j,1)-.5)*.34)*dx,north+(j+.50+(hash(i,j,2)-.5)*.34)*dy);
  const y=heightAt(x,z);if(!Number.isFinite(y)||!landAt(x,z))continue;
  const kind=code===10?'trees':code===40?'fields':'buildings',out=code===10?trees:code===40?fields:buildings;
  if(out.length>=limits[kind])continue;
  const radius=code===10?.31:code===40?.53:.43,slope=code===10?.22:code===40?.055:.08;
  if(![[0,0],[-radius,0],[radius,0],[0,-radius],[0,radius],[-radius*.7,-radius*.7],[radius*.7,radius*.7]].every(([a,b])=>landAt(x+a,z+b)===landAt(x,z)&&Math.abs(heightAt(x+a,z+b)-y)<slope))continue;
  if(near(x,z,radius)||!clear(x,z,radius))continue;
  const item={i,j,x,z,y,code,radius,tone:hash(i,j,4),turn:hash(i,j,5)>.5?Math.PI/2:0};out.push(item);
  const k=key(x,z);if(!occupied.has(k))occupied.set(k,[]);occupied.get(k).push(item);
 }
 return {fields,buildings,trees};
}
