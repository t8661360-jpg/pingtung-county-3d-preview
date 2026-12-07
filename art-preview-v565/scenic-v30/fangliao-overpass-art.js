import * as T from 'three';
import {OVERPASS_DECK_RISE,OVERPASS_RAMP} from './fangliao-overpass-profile.js';
export function mountFangliaoOverpass(scene,span,clearRail,fit=1) {
 const concrete=new T.MeshStandardMaterial({color:'#a49f8f',roughness:.91});
 // Deck, side walls and guards now share the asphalt ribbon; retain supports only.
 let posts=0;
 for(let s=-OVERPASS_RAMP+.6;s<span.length+OVERPASS_RAMP;s+=.78){
  const h=span.at(s),p=span.point(s);
  if(h<.42||!clearRail(p,.37))continue;
  const m=new T.Mesh(new T.BoxGeometry(.34*fit,h,.31*fit),concrete);
  m.position.set(p[0],h*.5,p[1]);m.castShadow=true;scene.add(m);posts++;
 }
 return {posts,clearance:OVERPASS_DECK_RISE-.119};
}
