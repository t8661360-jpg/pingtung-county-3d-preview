// Seamless decorative forest canopy tile; no surveyed individual trees or new geometry.
export function forestCanopyTile(size=128,cells=12){
 if(!Number.isInteger(size)||size<32||size>256||(size&(size-1))!==0||!Number.isInteger(cells)||cells<4||cells>20)throw Error('invalid canopy tile');
 const wrap=i=>((i%cells)+cells)%cells;
 const hash=(i,j,k)=>{const t=Math.sin((wrap(i)+1)*127.1+(wrap(j)+1)*311.7+k*74.7)*43758.5453;return t-Math.floor(t);};
 const patches=Array.from({length:cells*cells},(_,i)=>{const x=i%cells,z=Math.floor(i/cells);return {dx:.22+.56*hash(x,z,1),dz:.22+.56*hash(x,z,2),r:.54+.29*hash(x,z,3),tone:hash(x,z,4),h:.80+.33*hash(x,z,5)};});
 const sample=(u,v)=>{
  u=((u%1)+1)%1*cells;v=((v%1)+1)%1*cells;
  const x=Math.floor(u),z=Math.floor(v);let top=-1,shade=.18,tone=.4,cover=0;
  for(let j=z-1;j<=z+1;j++)for(let i=x-1;i<=x+1;i++){
   const p=patches[wrap(j)*cells+wrap(i)],dx=(u-i-p.dx)/p.r,dz=(v-j-p.dz)/(p.r*(.82+.27*p.tone)),d=dx*dx+dz*dz;
   if(d>=1)continue;
   const dome=Math.sqrt(1-d),h=dome*p.h;
   if(h>top){
    top=h;cover=Math.min(1,dome*2.8);tone=p.tone;
    const light=Math.max(0,Math.min(1,.50*dome-.37*dx-.32*dz+.42));
    shade=.12+.68*light+.12*p.tone;
   }
  }
  return [shade,tone,cover];
 };
 const rgba=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){const p=sample((i+.5)/size,(j+.5)/size),k=(j*size+i)*4;for(let q=0;q<3;q++)rgba[k+q]=Math.round(Math.max(0,Math.min(1,p[q]))*255);rgba[k+3]=255;}
 return {rgba,size,sample};
}
