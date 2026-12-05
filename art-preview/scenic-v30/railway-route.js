/**
 * Invented game railway, not Taiwan Railways GIS or real timetable.
 * Long tangent runs connect surveyed game switchpoints. Explicit circular
 * fillets replace interpolated bends; platform chains stay on tangent track.
 */
import {WORLD_CENTER_SCALE,BRIDGES,bridgeSegment,insideIsland} from './islands.js';

export const RAIL_STOP_IDS=Object.freeze(['pingtung','linluo','zhutian','chaozhou','kanding','nanzhou','linbian','fangliao']);
const codes={pingtung:'5000',linluo:'5020',zhutian:'5040',chaozhou:'5050',kanding:'5060',nanzhou:'5070',linbian:'5090',fangliao:'5120'};
const hometown={pingtung:'屏東市',linluo:'麟洛鄉',zhutian:'竹田鄉',chaozhou:'潮州鎮',kanding:'崁頂鄉',nanzhou:'南州鄉',linbian:'林邊鄉',fangliao:'枋寮鄉'};
export const RAIL_HEAD_Y=.36;
const builtLayouts=new WeakMap();
export const railLayoutForPoints=points=>builtLayouts.get(points);

// [Easting, southing, circular radius] in the art plan, not map coordinates.
// Indexed edge 2 is the straight 竹田–潮州–崁頂 trunk, and edge 8 is the
// single straight return viaduct north of 東港. No serpentine sub-controls.
const plan=[
 [-18.50,-.73,3.70],[-1.90,-12.94,2.18],[-1.65,-6.23,1.84],
 [28.95,-4.98,3.70],[28.30,2.10,3.70],[17.25,4.75,2.25],
 [17.35,10.45,2.40],[11.00,15.95,3.40],[4.95,13.00,3.20]
];
// Nominal platform references and the straight alignment edge each sits on.
const markers={
 pingtung:[0,-11.60,-6.10],linluo:[0,-4.90,-10.70],
 zhutian:[2,.80,-5.75],chaozhou:[2,11.77,-5.70],kanding:[2,21.10,-5.40],
 nanzhou:[4,24.40,3.50],linbian:[5,17.35,6.80],fangliao:[6,12.50,14.40]
};
const houseShift={zhutian:-1.52,chaozhou:-1.69,fangliao:-1.04};
const dot=(ax,az,bx,bz)=>ax*bx+az*bz;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const perpendicular=(dx,dz)=>[-dz,dx];
const platformLength=4.12;

function designLoop(scale){
 const bends=plan.map(([x0,z0,r0],i)=>{
  const prev=plan[(i+plan.length-1)%plan.length],next=plan[(i+1)%plan.length];
  const incoming=Math.hypot(x0-prev[0],z0-prev[1]),outgoing=Math.hypot(next[0]-x0,next[1]-z0);
  const ax=(x0-prev[0])/incoming,az=(z0-prev[1])/incoming;
  const bx=(next[0]-x0)/outgoing,bz=(next[1]-z0)/outgoing;
  const theta=Math.atan2(ax*bz-az*bx,dot(ax,az,bx,bz));
  const lengthTrim=r0*Math.tan(Math.abs(theta)/2),sense=Math.sign(theta),radius=r0*scale;
  const tx=(x0-ax*lengthTrim)*scale,tz=(z0-az*lengthTrim)*scale;
  const ux=(x0+bx*lengthTrim)*scale,uz=(z0+bz*lengthTrim)*scale;
  const cx=tx-az*sense*radius,cz=tz+ax*sense*radius;
  return {entry:[tx,tz],exit:[ux,uz],radius,cx,cz,theta,sense,angle:Math.atan2(tz-cz,tx-cx),length:Math.abs(theta)*radius};
 });
 const segments=[],edges=[];
 let length=0;
 for(let i=0;i<plan.length;i++){
  const n=(i+1)%plan.length,a=bends[i].exit,b=bends[n].entry;
  const dx=b[0]-a[0],dz=b[1]-a[1],line=Math.hypot(dx,dz);
  if(dot(dx,dz,plan[n][0]-plan[i][0],plan[n][1]-plan[i][1])<=0||line<.1)
   throw Error('Overlapping rail fillets at edge '+i);
  const edge={kind:'tangent',edge:i,x:a[0],z:a[1],tx:dx/line,tz:dz/line,length:line,start:length};
  segments.push(edge);edges.push(edge);length+=line;
  const next=bends[n];
  segments.push({kind:'circular',corner:n,...next,start:length});length+=next.length;
 }
 return {segments,edges,length};
}

function bridgeCrossing(ret,islands){
 const a=islands.findIndex(i=>i.id==='pingtung'),b=islands.findIndex(i=>i.id==='donggang');
 if(!BRIDGES.some(([x,z])=>x===a&&z===b))throw Error('Expected 東港 pedestrian crossing is missing');
 const sea=bridgeSegment(a,b);
 const dx=sea.bx-sea.ax,dz=sea.bz-sea.az;
 const cross=ret.tx*dz-ret.tz*dx;
 const rx=sea.ax-ret.x,rz=sea.az-ret.z;
 const along=(rx*dz-rz*dx)/cross,bridgePosition=(rx*ret.tz-rz*ret.tx)/cross;
 if(!(along>0&&along<ret.length&&bridgePosition>0&&bridgePosition<1))
  throw Error('Rail viaduct no longer clears the designated pedestrian bridge');
 return ret.start+along;
}

export function buildRailLayout(islands){
 const {segments,edges,length}=designLoop(WORLD_CENTER_SCALE);
 const normalChain=distance=>((distance%length)+length)%length;
 const overpass=bridgeCrossing(edges[8],islands),ramp=4.4*WORLD_CENTER_SCALE,rise=1.44;
 function sample(distance){
  const s=normalChain(distance);
  let next=segments.length-1;
  for(let j=0;j<segments.length;j++){
   if(s<segments[j].start+segments[j].length){next=j;break}
  }
  const d=segments[next],local=s-d.start;
  let x,z,tx,tz;
  if(d.kind==='tangent'){
   tx=d.tx;tz=d.tz;x=d.x+local*tx;z=d.z+local*tz;
  }else{
   const a=d.angle+d.sense*local/d.radius,cos=Math.cos(a),sin=Math.sin(a);
   x=d.cx+d.radius*cos;z=d.cz+d.radius*sin;tx=-sin*d.sense;tz=cos*d.sense;
  }
  // A soft vertical crest spans the single crossing on the straight ocean run.
  const delta=s-overpass,active=Math.abs(delta)<ramp;
  const y=RAIL_HEAD_Y+(active?rise*.5*(1+Math.cos(Math.PI*delta/ramp)):0);
  const grade=active?-rise*Math.PI/(2*ramp)*Math.sin(Math.PI*delta/ramp):0;
  return {x,y,z,tx,tz,grade,kind:d.kind};
 }
 const land=new Map(islands.map((a,i)=>[a.id,{a,i}]));
 const stations=RAIL_STOP_IDS.map(id=>{
  const region=land.get(id);
  if(!region)throw Error('Missing railway township: '+id);
  const {a,i}=region,[e,rx,rz]=markers[id],d=edges[e];
  const projected=dot(WORLD_CENTER_SCALE*rx-d.x,WORLD_CENTER_SCALE*rz-d.z,d.tx,d.tz);
  const u=clamp(projected,.68*WORLD_CENTER_SCALE,d.length-.68*WORLD_CENTER_SCALE);
  const x=d.x+u*d.tx,z=d.z+u*d.tz;
  let [nx,nz]=perpendicular(d.tx,d.tz);
  if(dot(a.cx-x,a.cz-z,nx,nz)<0){nx=-nx;nz=-nz}
  const shoulder=.79;
  // Candidate offsets preserve an on-land platform without cutting the rail.
  // A platform can occupy several studs behind or ahead of its stopboard.
  const playable=bias=>[-.49,.49].every(f=>[.439,1.321].every(n=>
   insideIsland(x+d.tx*(bias+f*platformLength)+nx*n,z+d.tz*(bias+f*platformLength)+nz*n,i)));
  const offsets=[-.82,-.48,0,.36,.72,1.1,1.4];
  const bias=offsets.find(playable);
  if(bias===undefined)throw Error('No dry station platform: '+id);
  const name=a.name+'站',railwayCode=codes[id];
  const foyerShift=houseShift[id]||0;
  return {id,name,township:hometown[id],railwayCode,officialUrl:'https://tip.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/'+railwayCode,
   x,z,distance:d.start+u,tangentEdge:e,platformX:x+shoulder*nx,platformZ:z+shoulder*nz,
   houseShift:foyerShift,platformBias:bias,platformLength,
   foyerX:x+nx*1.79-nz*foyerShift,foyerZ:z+nz*1.79+nx*foyerShift};
 });
 const points=[];
 // Polyline for map, tree and wildlife planners; rail render and ride instead use the analytic alignment.
 for(let i=0,n=Math.ceil(length/.68);i<n;i++){
  const p=sample(i/n*length);
  points.push([p.x,p.z,p.y]);
 }
 const result={stations,points,segments,edges,length,overpass,sample};
 builtLayouts.set(points,result);
 return result;
}
export const railStationWalkPosition=(st)=>[st.platformX,st.platformZ];
