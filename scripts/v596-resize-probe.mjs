export async function resizeProbe(){
 const host=document.querySelector('#world'),canvas=host.querySelector('canvas'),gl=canvas.getContext('webgl2');
 const original=host.style.cssText,initial=canvas.height,results=[];
 async function transition(css){
  const before=canvas.height;
  host.style.cssText=css;
  return new Promise((resolve,reject)=>{
   let frames=0;
   function observe(){
    if(canvas.height===before){
     if(++frames>30)return reject(Error('canvas height did not change'));
     requestAnimationFrame(observe);return;
    }
    const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
    const pixels=new Uint8Array(width*4);
    gl.readPixels(0,Math.floor(height/2),width,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    const colors=new Set(new Uint32Array(pixels.buffer)).size;
    results.push({width,height,colors,frames});
    resolve();
   }
   // Registered after the application observer so this samples after its resize callback.
   const observer=new ResizeObserver(()=>{observer.disconnect();requestAnimationFrame(observe);});
   observer.observe(host);
  });
 }
 try{
  const h=host.getBoundingClientRect().height;
  await transition(original+';height:'+Math.round(h*.75)+'px!important;min-height:0!important;max-height:none!important;');
  await transition(original);
 }finally{host.style.cssText=original;}
 return {initial,results};
}
