// Existing illustrative plaza footprint, not surveyed geometry; source dimensions unchanged.
export function fangliaoFoundationSpec(fit){
 if(!fit||!Array.isArray(fit.pos)||fit.pos.length!==2)return null;
 const {pos,top,bottom,size,theta}=fit,depthScale=fit.depthScale??size;
 if(![...pos,top,bottom,size,theta,depthScale].every(Number.isFinite)||size<=0||depthScale<=0||top<bottom)return null;
 const height=(top-bottom)/size+.043;
 const local={x:0,y:.016-height/2,z:.025,width:3.11,height,depth:1.232};
 const c=Math.cos(theta),s=Math.sin(theta),world=(x,z)=>[pos[0]+x*size*c+z*depthScale*s,pos[1]-x*size*s+z*depthScale*c];
 const point=world(local.x,local.z),ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>world(local.x+i*local.width/2,local.z+j*local.depth/2));
 const pad={name:'枋寮',kind:'frontage-foundation',point,ring,bottom:top+(local.y-height/2)*size,top:top+(local.y+height/2)*size};
 if(![...ring.flat(),pad.bottom,pad.top].every(Number.isFinite)||pad.top<=pad.bottom)return null;
 return {local,pad,origin:pos.slice(),dimensions:[local.width*size,height*size,local.depth*depthScale],onPlatform:fit.onPlatform===true};
}
