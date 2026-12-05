import {FANGSHAN_RELIEF as d} from './fangshan-relief-data.js';
const ease=v=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u);};
// Blend the checked 60 m raster into the common georeferenced height field.
// It does not make another patch surface or change the world vertical scale.
export function fangshanElevation(lon,lat,base){
 const x=(lon-d.west)/d.step,y=(d.north-lat)/d.step;
 const edge=Math.min(x,y,d.cols-1-x,d.rows-1-y);
 if(edge<=0)return base;
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,k=j*d.cols+i;
 const up=d.meters[k]*(1-u)+d.meters[k+1]*u;
 const down=d.meters[k+d.cols]*(1-u)+d.meters[k+d.cols+1]*u;
 return base+(up*(1-v)+down*v-base)*ease(edge/26);
}
