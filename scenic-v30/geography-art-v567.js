// Navigation groups and explicit developer overlay visibility. Grouping is UI only; not a new geographic boundary.
export const GROUPS=[["屏北",["T01","T05","T06","T07","T08","T09","T10","T11"]],["屏中",["T02","T12","T13","T14","T15","T18","T20"]],["屏南及沿海",["T03","T04","T16","T17","T19","T21","T23","T24","T25"]],["原鄉",["T26","T27","T28","T29","T30","T31","T32","T33"]],["離島",["T22"]]];
export function groupedTowns(towns){
 const by=new Map(towns.map(t=>[t.id,t]));if(by.size!==33||towns.length!==33)throw Error("township roster requires 33 unique IDs");
 const out=GROUPS.map(([label,ids])=>({label,towns:ids.map(id=>{if(!by.has(id))throw Error("missing "+id);return by.get(id);})}));
 if(new Set(out.flatMap(g=>g.towns.map(t=>t.id))).size!==33)throw Error("invalid township group");
 return out;
}
export function developerLayerVisibility(enabled,requested,overview=false){return Boolean(enabled&&requested&&(overview===null||overview));}
export function planJindeArch(line,ring,contains){
 if(!Array.isArray(line)||line.length<2||!Array.isArray(ring)||ring.length<3)return null;
 const a=line[0],b=line.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 if(!(length>.001)||![...a,...b].every(Number.isFinite))return null;
 // Known 155 m main span / 440 m total length; placement centred on the
 // mapped deck for illustrative art. Actual main-span endpoints not surveyed.
 const fraction=155/440,start=.5-fraction/2,span=length*fraction,rise=span*30/155;
 const point=(u,side=0,y=.144)=>[a[0]+dx*(start+fraction*u)-dz/length*side,y,a[1]+dz*(start+fraction*u)+dx/length*side];
 const archY=u=>.144+rise*4*u*(1-u);
 const has=p=>contains([p[0],p[2]],ring);
 // Actual source outline, not an enlarged invented deck. All rib and
 // hanger points must stay inside it. Adapt only decorative transverse size.
 const halfCandidates=[.022,.018,.014,.010,.006];
 const half=halfCandidates.find(w=>[0,1].every(u=>[-w,w].every(s=>has(point(u,s)))));
 if(!half)return null;
 const ribs=[],hangers=[],feet=[];
 const join=.20,arch=Array.from({length:25},(_,i)=>{const u=join+(1-2*join)*i/24;return point(u,0,archY(u));});
 for(let i=1;i<arch.length;i++)ribs.push([arch[i-1],arch[i]]);
 for(const u of [0,1]){
  const j=u===0?join:1-join,top=point(j,0,archY(j));
  for(const s of [-half,half]){const foot=point(u,s);feet.push(foot);ribs.push([foot,top]);}
 }
 for(let i=0;i<13;i++){const u=.22+.56*i/12;hangers.push([point(u,0,.145),point(u,0,archY(u))]);}
 if([...ribs,...hangers].some(pair=>!pair.every(p=>p.every(Number.isFinite)&&has(p))))return null;
 return {ribs,hangers,feet,span,rise,half,mode:"official-photo-forked-single-steel-arch-illustrative",source:"https://www.thb.gov.tw/News_Photo_Content.aspx?n=193&s=1970"};
}
