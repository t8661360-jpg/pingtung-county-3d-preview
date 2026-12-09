// Digitized NLSC EMAP shoreline, checked against PHOTO2 and Kenting NP map. No images used in the game.
const reference=[[345,397],[355,397],[365,392],[375,390],[385,389],[395,385],[405,382],[415,378],[425,373],[435,368],[445,364],[455,358],[465,339],[475,341],[485,335],[495,331],[505,338],[515,328],[525,326],[535,325],[545,323],[555,322],[565,321],[575,320],[585,320],[595,319],[605,319],[615,319],[625,319],[635,326],[645,315],[655,315],[665,317],[675,320],[685,325],[695,341],[705,358],[715,371],[725,389],[735,405],[745,416],[755,441],[765,456],[775,465],[785,481]];
// Driver's egress and wet edge are distinct traces from the same official extent.
// The relief Y-axis is game stylization, not survey height or an access statement.
const roadReference=[[445,143],[463,171],[481,194],[508,216],[534,233],[559,240],[584,255],[603,275],[624,290],[648,301],[669,308],[688,321],[701,342],[714,364],[732,392],[753,418],[776,443]];
const c=[550,325],s=.113,lerp=(a,b,t)=>a+(b-a)*t;
const local=([x,y])=>[(x-c[0])*s,(y-c[1])*s];
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(x,a,b)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const ring=reference.map(local);
const arc=ring.map((p,i)=>[p[0],(ring[Math.max(i-1,0)][1]+2*p[1]+ring[Math.min(i+1,ring.length-1)][1])*.25]);
const sandyLeft=local([461,0])[0], sandyRight=local([674,0])[0];
const ix=arc.length-1,u=arc[0][0],v=arc[ix][0];
export function makeNanwanRelief(){
 const coastZ=x=>{
  if(x<=u)return arc[0][1]+(x-u)*-.64;
  if(x>=v)return arc[ix][1]+(x-v)*1.15;
  const i=arc.findIndex(p=>p[0]>x),p=arc[i-1],q=arc[i];
  return lerp(p[1],q[1],(x-p[0])/(q[0]-p[0]));
 };
 const sandFactor=x=>smooth(x,sandyLeft-.9,sandyLeft+1.8)*(1-smooth(x,sandyRight-1.5,sandyRight+.3));
 const height=(x,z)=>{
  const d=coastZ(x)-z,k=sandFactor(x);
  if(d<0)return -.69*smooth(-d,0,2.9+1.4*k)-.42*smooth(-d,2.3,15);
  const slope=lerp(.34,.095,k);
  const low=Math.min(1.18,d*slope);
  const hills=(.68+.33*Math.cos(x*.29)+.72*smooth(x,3,14))*smooth(d,3.7,18);
  return low+hills*2.35;
 };
 const road=roadReference.map(local);
 return {coastZ,sandFactor,height,road,u,v,origin:[120.762515,21.958986]};
}
