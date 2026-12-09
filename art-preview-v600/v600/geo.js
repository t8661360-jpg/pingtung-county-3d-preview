// V6.00 fixed WGS84 local equirectangular display projection; never reuse V5 coordinates directly.
export const CONFIG=Object.freeze({originLat:22.45,originLon:120.55,metersPerUnit:100,microScale:3.2,waterY:0,roadLift:.08,railLift:.14,highwayLift:.72,highwayWidth:.58,highwayPierSpacing:1.6});
const LAT=111132.92/100,LON=111412.84*Math.cos(CONFIG.originLat*Math.PI/180)/100;
export const project=(lon,lat)=>[(lon-CONFIG.originLon)*LON,-(lat-CONFIG.originLat)*LAT];
export const unproject=(x,z)=>[CONFIG.originLon+x/LON,CONFIG.originLat-z/LAT];
export const fromV5=(x,z)=>project(120.30+((x/.42+312)-88)/872,22.90-((z/.42+532)-66)/945);
export const fromMap=(x,z)=>project(120.30+(x-88)/872,22.90-(z-66)/945);
export const elevation=m=>!Number.isFinite(m)?NaN:m<=0?Math.max(-.8,m/25):m<=50?m/40:1.25+(m-50)/140;
export const length=p=>p.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);
export function resample(p,step=.35){if(!Array.isArray(p)||p.length<2||!(step>0)||p.some(v=>v.length!==2||!v.every(Number.isFinite)))return [];const q=[[...p[0]]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.hypot(b[0]-a[0],b[1]-a[1]);if(n<1e-9)continue;const k=Math.ceil(n/step);for(let j=1;j<=k;j++){const t=j/k;q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return q;}
export function segmentDistance(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(d||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);}
export function inRing(p,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function ringDistance(p,ring){return Math.min(...ring.map((a,i)=>segmentDistance(p,a,ring[(i+1)%ring.length])));}
export class SpatialMask{
 constructor({ground,water,slope,landmark=[],ponds=[],farm=()=>false}){Object.assign(this,{ground,water,slope,landmark,ponds,farm});this.routes=new Map();this.buildings=new Map();this.cell=4;this.stats={accepted:0,rejected:{}};}
 key(x,z){return Math.floor(x/this.cell)+','+Math.floor(z/this.cell);}
 visit(x,z,r,fn){for(let i=Math.floor((x-r)/this.cell);i<=Math.floor((x+r)/this.cell);i++)for(let j=Math.floor((z-r)/this.cell);j<=Math.floor((z+r)/this.cell);j++)fn(i+','+j);}
 addRoute(points,pad){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],p={a,b,pad},cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;this.visit(cx,cz,Math.hypot(a[0]-b[0],a[1]-b[1])/2+pad,k=>{const g=this.routes.get(k)||[];g.push(p);this.routes.set(k,g);});}}
 routeClear(x,z,r){let ok=true;this.visit(x,z,r,k=>{for(const s of this.routes.get(k)||[])if(segmentDistance([x,z],s.a,s.b)<=r+s.pad)ok=false;});return ok;}
 reason(x,z,r,{village=false}={}){if(![x,z,r].every(Number.isFinite)||r<=0)return 'invalid';
 const p=[x,z],probes=[p,...[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*r/Math.SQRT2,z+b*r/Math.SQRT2])),[x-r,z],[x+r,z],[x,z-r],[x,z+r]];
 if(probes.some(q=>this.water(...q)||!Number.isFinite(this.ground(...q))||this.ground(...q)<=.48))return 'water-beach-ground';
 if(this.ponds.some(ring=>inRing(p,ring)||ringDistance(p,ring)<=r+.35))return 'pond-buffer';
 if(probes.some(q=>this.slope(...q)>12||(!village&&this.ground(...q)>2.2)))return 'slope-altitude';
 if(!this.routeClear(x,z,r))return 'transport';
 if(this.landmark.some(l=>Math.hypot(x-l.x,z-l.z)<=l.r+r))return 'landmark';
 if(this.farm(x,z))return 'farm';
 let conflict=false;this.visit(x,z,r+1.6,k=>{for(const b of this.buildings.get(k)||[])if(Math.hypot(x-b.x,z-b.z)<=r+b.r+.14)conflict=true;});return conflict?'building-spacing':null;
 }
 place(x,z,r,opts){const reason=this.reason(x,z,r,opts);if(reason){this.stats.rejected[reason]=(this.stats.rejected[reason]||0)+1;return false;}const k=this.key(x,z),a=this.buildings.get(k)||[];a.push({x,z,r});this.buildings.set(k,a);this.stats.accepted++;return true;}
}
export function smoothGrade(rows,maxSlope=.18){if(rows.length<2)return rows;const y=rows.map(r=>r.y);for(let i=1;i<rows.length;i++)y[i]=Math.max(y[i],y[i-1]-maxSlope*Math.hypot(rows[i].p[0]-rows[i-1].p[0],rows[i].p[1]-rows[i-1].p[1]));for(let i=rows.length-2;i>=0;i--)y[i]=Math.max(y[i],y[i+1]-maxSlope*Math.hypot(rows[i].p[0]-rows[i+1].p[0],rows[i].p[1]-rows[i+1].p[1]));return rows.map((r,i)=>({...r,y:y[i]}));}
export function portalClearance(trainWidth,trainTop,offset=0){const half=Math.max(.17,trainWidth/2+Math.abs(offset)+.018),spring=.21;let crown=.38;const ratio=Math.min(.98,(trainWidth/2+Math.abs(offset))/half);crown=Math.max(crown,spring+Math.max(0,trainTop+.018-spring)/Math.sqrt(1-ratio**2));return {half,spring,crown,frame:.07,depth:.90};}
