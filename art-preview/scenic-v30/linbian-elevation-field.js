import {LINBIAN_RELIEF as d} from './linbian-relief-data.js?v=20261205-linbian-valleys';
const raw=atob(d.b), get=k=>raw.charCodeAt(2*k)|(raw.charCodeAt(2*k+1)<<8);
const ease=v=>{const u=Math.max(0,Math.min(v,1));return u*u*(3-2*u);};
export function linbianElevation(lon,lat,coarse){
 const x=(lon-d.west)/d.step,y=(d.north-lat)/d.step,edge=Math.min(x,y,d.cols-1-x,d.rows-1-y);
 if(edge<=0)return coarse;
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,k=j*d.cols+i;
 const m=(get(k)*(1-u)+get(k+1)*u)*(1-v)+(get(k+d.cols)*(1-u)+get(k+d.cols+1)*u)*v;
 return coarse+(m-coarse)*ease(edge/19);
}
