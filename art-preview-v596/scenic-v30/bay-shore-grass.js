import * as T from 'three';
import {dunePatches} from './bay-shore-grass-model.js';
export function mountDuneGrass(scene){
 const p=[],c=[],blue=new T.Color('#80965c'),tip=new T.Color('#adbd6f'),root=new T.Color('#7b995c');
 // Short merged blades leave the old silhouettes, roads and walkable areas untouched.
 for(const [index,[x,z,w]] of dunePatches.entries())for(let j=0;j<15;j++){
  const v=index*17+j*19,a=v*2.39996,r=w*(.18+.65*(j%7)/7);
  const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,h=.12+.25*((v%11)/10),w0=.023+((v%7)/7)*.021;
  const sign=j%2?1:-1;
  p.push(px-Math.cos(a)*w0,.728,pz+Math.sin(a)*w0,px+Math.cos(a)*w0,.728,pz-Math.sin(a)*w0,px+Math.sin(a)*h*.42*sign,.728+h,pz+Math.cos(a)*h*.42*sign);
  c.push(root.r,root.g,root.b,blue.r,blue.g,blue.b,tip.r,tip.g,tip.b);
 }
 // Irregular green floor fades into the surrounding turf, so each group reads as plants rather than speckle.
 const edge=new T.Color('#9bb681'),inner=new T.Color('#8ba46a');
 for(const [i,[x,z,w]] of dunePatches.entries())for(let j=0;j<11;j++){
  const a=j/11*Math.PI*2,b=(j+1)/11*Math.PI*2;
  const rr=t=>w*(.83+.12*Math.sin(3*t+i));
  p.push(x,.723,z,x+Math.cos(a)*rr(a),.723,z+Math.sin(a)*rr(a),x+Math.cos(b)*rr(b),.723,z+Math.sin(b)*rr(b));
  c.push(inner.r,inner.g,inner.b,edge.r,edge.g,edge.b,edge.r,edge.g,edge.b);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});scene.add(new T.Mesh(g,m));return m;
}
