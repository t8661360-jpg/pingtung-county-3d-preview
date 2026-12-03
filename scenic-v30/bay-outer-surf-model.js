// Stylized seaward shoreline: not a surveyed sand profile or a public access path.
export const QINGZHOU_SOURCE='https://www.dbnsa.gov.tw/attraction/AttractionPage?a=260';
export const beachRows=[
 {depth:0,y:.60,color:'#eeddb4'},
 {depth:1.1,y:.45,color:'#f3e2bd'},
 {depth:2.45,y:.23,color:'#f2dfb4'},
 {depth:3.3,y:-.035,color:'#e2cc9f'},
 {depth:3.8,y:-.101,color:'#c4ceaf'},
 {depth:4.6,y:-.11,color:'#8fc6b8'},
 {depth:6.5,y:-.12,color:'#64aeb8'}
];
export function coastPoint(t,depth,y){
 const u=Math.min(1,Math.max(0,t)),bend=Math.sin(Math.PI*u),edge=Math.sin(Math.PI*u)**.65;
 return [-26.1+12.2*u,y,-10.82-depth*edge-bend*1.68*(depth/6.5)];
}
export function tideStripe(seconds,band){
 const f=((seconds*.26+band/3)%1+1)%1;
 return {depth:4.75-1.65*f,opacity:Math.sin(Math.PI*f)**1.5*.52};
}

// Only the scenery bank changes; the existing roadway and bridge ramp retain
// their height, full width and underlying collision model.
export const bankRings=[
 {inset:1.05,y:.716,color:'#9bb681'},
 {inset:.35,y:.667,color:'#a9b987'},
 {inset:.02,y:.54,color:'#c6c497'},
 {inset:-.37,y:.20,color:'#e3d3a9'},
 {inset:-.63,y:-.10,color:'#a6c5b1'},
 {inset:-.88,y:-.123,color:'#64aeb8'}
];
export function bayBankPoint(x,corner,step,inset,y){
 const sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1;
 const angle=corner*Math.PI/2+step*Math.PI/16;
 const r=1.65-inset*.52;
 return [x+sx*(6.5-1.65-inset*.48)+Math.cos(angle)*r,y,2+sz*(13-1.65-inset*.48)+Math.sin(angle)*r];
}

// Keep foam on the actual rendered slope instead of a separate approximate elevation.
export function beachHeightAt(depth){
 if(!Number.isFinite(depth))return beachRows[0].y;
 const index=beachRows.findIndex(row=>row.depth>=depth);
 if(index<=0)return (index<0?beachRows.at(-1):beachRows[0]).y;
 const a=beachRows[index-1],b=beachRows[index];
 return a.y+(b.y-a.y)*(depth-a.depth)/(b.depth-a.depth);
}
export function foamRibbon(u,time,band){
 const last=tideStripe(time,band);
 // Fade irregular breaks at the ends and vary both width and brightness along the break.
 const taper=Math.sin(Math.PI*Math.min(1,Math.max(0,u)))**.62;
 const phase=u*31+time*1.37+band*.88;
 const broken=.38+.36*Math.sin(phase)+.19*Math.cos(u*61-time*.56-band);
 const depth=last.depth+.09*Math.sin(u*18+time*1.55+band);
 return {depth,width:.072+.23*taper*(.55+.45*Math.cos(phase)),alpha:Math.min(.78,last.opacity*1.48)*taper*Math.min(1,Math.max(.06,broken+.19))};
}
