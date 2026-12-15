// © OpenStreetMap contributors, ODbL 1.0, Geofabrik Taiwan 2026-12-11.
export const townHall={"id":"929277203","version":8,"name":"東港鎮公所","kind":"building","levels":null,"ring":[[120.4592065,22.4637293],[120.4593448,22.4636934],[120.4594865,22.4641351],[120.4593787,22.4641645],[120.4593589,22.4641476],[120.4589855,22.4642474],[120.4589087,22.4640411],[120.4589489,22.4640247],[120.4589303,22.4639697],[120.4589658,22.4639595],[120.4589745,22.4639851],[120.4592647,22.4639012]]};
export const fangshanSources=[
 {"id":"980070765","version":3,"name":"第一月台","kind":"platform","levels":null,"ring":[[120.6587215,22.267471],[120.6587096,22.267442],[120.660707,22.2667369],[120.660719,22.266766]]},
 {"id":"980070766","version":2,"name":"第二月台","kind":"platform","levels":null,"ring":[[120.6587888,22.2675346],[120.658806,22.2675759],[120.6607285,22.2668911],[120.6607113,22.2668498]]},
 {"id":"395071432","version":3,"name":"枋山車站","kind":"building","levels":null,"ring":[[120.6594033,22.2670764],[120.659436,22.2671594],[120.6595247,22.2671294],[120.6595368,22.2671418],[120.6596315,22.2671098],[120.6596225,22.2670871],[120.6596859,22.2670656],[120.6596596,22.266999],[120.6596038,22.2670179],[120.6595939,22.2669927],[120.65945,22.2670414],[120.6594567,22.2670584]]}
];
// Keep source scale and heading. Shift each side outward only enough
// to clear the widened single display track. The hall follows platform 1.
export function fangshanLayout(geo,rail,distance){
 const rings=fangshanSources.map(s=>s.ring.map(p=>geo(...p)));
 const [a,b]=rings[0].slice(1,3),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const normal=[-dz/length,dx/length];
 const shifted=(ring,t)=>ring.map(p=>p.map((v,j)=>v+normal[j]*t));
 function offset(ring,side){
  for(let step=0;step<=40;step++){
   const t=step*side*.005;
   const points=shifted(ring,t);
   if(points.every((p,i)=>{
    const q=points[(i+1)%points.length];
    for(let k=0;k<50;k++)if(distance(p.map((x,j)=>x+(q[j]-x)*k/50),rail)<.078)return false;
    return true;
   }))return t;
  }
  throw Error('Fangshan platform clearance');
 }
 const one=offset(rings[0],1),two=offset(rings[1],-1);
 return rings.map((source,i)=>{
  const shift=i===1?two:one,ring=shifted(source,shift);
  const point=[0,1].map(j=>ring.reduce((sum,p)=>sum+p[j],0)/ring.length);
  return {...fangshanSources[i],shift,ring,point};
 });
}

// Taiwan extract as above. Null levels mean no surveyed storey count.
export const districtHalls=[
{"id":"253051973","version":9,"name":"屏東市公所","town":"T01","kind":"building","levels":null,"ring":[[120.4913388,22.6627798],[120.4913937,22.6627656],[120.4914004,22.662783],[120.4916216,22.6627235],[120.491702,22.6627018],[120.4916528,22.6625592],[120.491604,22.6624199],[120.4914338,22.6624673],[120.4912496,22.6625215],[120.4912978,22.6626501]]},
{"id":"772270835","version":5,"name":"恆春鎮公所","town":"T04","kind":"building","levels":null,"ring":[[120.7471469,22.0038662],[120.7472273,22.0037589],[120.7471972,22.0037395],[120.7472253,22.003702],[120.7472648,22.0037274],[120.7472849,22.0037006],[120.7472123,22.0036538],[120.7472359,22.0036224],[120.7473068,22.0036681],[120.7473329,22.0036334],[120.7472994,22.0036117],[120.7473187,22.0035859],[120.7473491,22.0036055],[120.7474325,22.0034944],[120.7475213,22.0035463],[120.7475986,22.0036016],[120.747518,22.0037089],[120.7475404,22.0037234],[120.7475112,22.0037623],[120.7474846,22.0037452],[120.747425,22.0038246],[120.7474469,22.0038386],[120.747425,22.0038677],[120.7473978,22.0038502],[120.747308,22.00397],[120.747223,22.0039232]]},
{"id":"1530881170","version":1,"name":"萬丹鄉公所","town":"T05","kind":"building","levels":null,"ring":[[120.4848203,22.5893517],[120.485202,22.5892146],[120.4852463,22.5893174],[120.4854186,22.5893966],[120.485426,22.5894307],[120.4854206,22.5894536],[120.4853838,22.5894796],[120.4853536,22.5894796],[120.4851947,22.5894233],[120.4849881,22.5894988],[120.4849197,22.5896486],[120.4848956,22.5896616],[120.4848688,22.5896641],[120.484846,22.5896647],[120.4848078,22.5896449],[120.484799,22.5896127],[120.4848654,22.5894573]]},
{"id":"335696520","version":2,"name":"長治鄉公所","town":"T06","kind":"building","levels":null,"ring":[[120.5269786,22.6766482],[120.5269491,22.6763611],[120.5274829,22.6763165],[120.527507,22.6766209],[120.5269759,22.676668]]},
{"id":"307878076","version":2,"name":"高樹鄉公所","town":"T11","kind":"building","levels":null,"ring":[[120.6007105,22.8262927],[120.6006796,22.8264986],[120.6008472,22.826522],[120.6008423,22.826578],[120.6008913,22.8265839],[120.6009382,22.8264087],[120.6008945,22.8263996],[120.6009179,22.8262898],[120.6008955,22.8262644],[120.6007883,22.8262487],[120.6007743,22.8263016]]},
{"id":"775026872","version":6,"name":"內埔鄉公所","town":"T13","kind":"building","levels":null,"ring":[[120.5668492,22.6123627],[120.5665837,22.6118861],[120.5666803,22.6118428],[120.5667272,22.6119109],[120.5668626,22.6118428],[120.5670075,22.6121015]]},
{"id":"948468410","version":3,"name":"竹田鄉公所","town":"T14","kind":"building","levels":null,"ring":[[120.5440827,22.5848855],[120.5439066,22.5846051],[120.5437873,22.5846689],[120.5438367,22.5847476],[120.5437784,22.5847789],[120.5438502,22.5848933],[120.5439128,22.5848598],[120.5439676,22.5849471]]},
{"id":"101808637","version":7,"name":"枋寮鄉公所","town":"T16","kind":"building","levels":null,"ring":[[120.593367,22.3656969],[120.5935159,22.3654712],[120.5936295,22.3655353],[120.5934806,22.365761]]},
{"id":"555223577","version":3,"name":"新園鄉公所","town":"T17","kind":"building","levels":null,"ring":[[120.4614403,22.5438178],[120.461531,22.5439757],[120.4616506,22.5439171],[120.4615969,22.5438237],[120.4616548,22.5437953],[120.461588,22.5436791],[120.4615126,22.543716],[120.4614699,22.5436416],[120.4613678,22.5436916]]},
{"id":"267594307","version":8,"name":"林邊鄉公所","town":"T19","kind":"building","levels":3,"ring":[[120.5103702,22.4315328],[120.5106162,22.4313938],[120.510395,22.4310192],[120.5101384,22.4311566],[120.5102097,22.4312723]]},
{"id":"310011170","version":3,"name":"佳冬鄉公所","town":"T21","kind":"building","levels":null,"ring":[[120.5521747,22.4192995],[120.5522295,22.4191867],[120.552305,22.419218],[120.5523265,22.4191738],[120.5524658,22.4192315],[120.5524378,22.4192894],[120.5525014,22.4193158],[120.5524515,22.4194188],[120.552384,22.4193908],[120.5523637,22.4194328],[120.5523313,22.4194194],[120.5523233,22.4194359],[120.5522408,22.4194017],[120.5522478,22.4193875],[120.552214,22.4193734],[120.5522373,22.4193255]]},
{"id":"232037157","version":3,"name":"車城鄉公所","town":"T23","kind":"building","levels":null,"ring":[[120.7141537,22.0741067],[120.7141697,22.0738941],[120.7143934,22.0739012],[120.7143792,22.074126]]},
{"id":"457373974","version":6,"name":"滿州鄉公所","town":"T24","kind":"building","levels":3,"ring":[[120.8386189,22.021116],[120.838438,22.0207931],[120.8386204,22.0207048],[120.838803,22.0210285]]},
{"id":"1348714404","version":1,"name":"枋山鄉公所","town":"T25","kind":"building","levels":null,"ring":[[120.6522906,22.2638947],[120.6525329,22.2638058],[120.6525955,22.2639518],[120.6525303,22.2639758],[120.6525222,22.2639568],[120.6523451,22.2640218]]},
{"id":"671275365","version":4,"name":"三地門鄉公所","town":"T26","kind":"building","levels":null,"ring":[[120.6539655,22.7163523],[120.6541316,22.7165499],[120.6544119,22.7163441],[120.6542364,22.7161515],[120.6540908,22.7162594]]},
{"id":"406561751","version":2,"name":"瑪家鄉公所","town":"T28","kind":"building","levels":null,"ring":[[120.6493317,22.7085748],[120.649565,22.7087282],[120.6496764,22.7085996],[120.6497179,22.7085377],[120.6495744,22.7084561],[120.6495302,22.7085204],[120.6495208,22.7085328],[120.6494671,22.7085006],[120.6494604,22.7085142],[120.6493759,22.7084734],[120.6493612,22.7084932],[120.649388,22.7085093]]},
{"id":"376793359","version":3,"name":"來義鄉公所","town":"T30","kind":"building","levels":null,"ring":[[120.631486,22.5264206],[120.6317503,22.5263564],[120.6317338,22.5262982],[120.6318972,22.5262585],[120.6318557,22.5261124],[120.6316753,22.5261562],[120.6316719,22.5261445],[120.6316086,22.5261598],[120.6316119,22.5261715],[120.6314974,22.5261993],[120.6314279,22.5262162]]}
];

// Compare every corner with the same administrative polygons used by the map.
// A raster sample alone can miss a footprint straddling a boundary.
export function hallInsideTown(ring,shape,mapToWorld,inRing){
 const polygons=(shape?.match(/M[^Z]+Z/gi)??[]).map(section=>{
  const nums=section.match(/-?\d+(?:\.\d+)?/g)?.map(Number)??[],points=[];
  for(let i=0;i<nums.length;i+=2)points.push(mapToWorld(nums[i],nums[i+1]));
  return points;
 });
 return ring.length>=3&&ring.every(p=>polygons.filter(r=>inRing(p,r)).length%2===1);
}

// © OpenStreetMap contributors, Geofabrik Taiwan 2026-12-11, ODbL.
// axisEnd selects the long platform edge. side groups parts sharing a
// lateral translation, not a surveyed track or boarding designation.
export const stationSites=[
 {"station":"崁頂","axisEnd":3,"parts":[{"id":"530977645","version":4,"name":"月台 1","kind":"platform","side":1,"ring":[[120.5151539,22.5134004],[120.515126,22.5134231],[120.5141728,22.5124218],[120.5142007,22.5123991]]},{"id":"1228838480","version":1,"name":"崁頂站房","kind":"building","side":1,"ring":[[120.5147262,22.5130596],[120.5147666,22.5131055],[120.5148097,22.5130731],[120.5147693,22.5130272]]}]},
 {"station":"南州","axisEnd":3,"parts":[{"id":"1436786010","version":1,"name":"第一月台","kind":"platform","side":-1,"ring":[[120.5119643,22.4931318],[120.5120104,22.4931298],[120.5119389,22.4907891],[120.5118996,22.4907882],[120.5118778,22.491214],[120.5118829,22.4914967],[120.5119252,22.4927126]]},{"id":"1436786011","version":1,"name":"第二月台","kind":"platform","side":-1,"ring":[[120.5120888,22.4931285],[120.5120111,22.4907861],[120.5120527,22.4907845],[120.5121044,22.4912159],[120.5121243,22.4914845],[120.5121558,22.492958],[120.5121488,22.4931273]]}]},
 {"station":"鎮安","axisEnd":2,"parts":[{"id":"530977654","version":3,"name":"東側月台","kind":"platform","side":1,"ring":[[120.5112266,22.4572196],[120.511195,22.4572205],[120.5112466,22.4592064],[120.5112782,22.4592056]]},{"id":"797862668","version":2,"name":"西側月台","kind":"platform","side":-1,"ring":[[120.5111471,22.4592078],[120.5111067,22.4592087],[120.5110643,22.4572333],[120.5111047,22.4572323]]}]},
 {"station":"佳冬","axisEnd":3,"parts":[{"id":"530977657","version":3,"name":"月台 1","kind":"platform","side":-1,"ring":[[120.5454937,22.4150028],[120.5455208,22.4150456],[120.5477827,22.4138186],[120.5477556,22.4137758]]},{"id":"800278931","version":2,"name":"月台 2","kind":"platform","side":1,"ring":[[120.5477068,22.4137141],[120.5476821,22.4136749],[120.5453902,22.4149115],[120.5454149,22.4149506]]},{"id":"593366022","version":5,"name":"佳冬車站","kind":"building","side":-1,"ring":[[120.5476625,22.4141642],[120.5479202,22.4140454],[120.5478665,22.413946],[120.5476088,22.4140648]]}]},
 {"station":"加祿","axisEnd":1,"parts":[{"id":"564743107","version":2,"name":"第一月台","kind":"platform","side":1,"ring":[[120.624089,22.3320961],[120.6255898,22.3300585],[120.6255389,22.3300264],[120.6240377,22.3320637]]},{"id":"564743109","version":2,"name":"第二月台","kind":"platform","side":1,"ring":[[120.6241929,22.3321662],[120.6241446,22.3321359],[120.6256483,22.3300884],[120.6256962,22.3301184]]},{"id":"564743102","version":3,"name":"加祿站房","kind":"building","side":1,"ring":[[120.6245769,22.3311559],[120.6244398,22.3310755],[120.6244877,22.3310056],[120.6244734,22.3309972],[120.6245924,22.3308237],[120.6246162,22.3308377],[120.6246882,22.3307328],[120.6248158,22.3308077],[120.6247774,22.3308637],[120.6248177,22.3308874],[120.6246832,22.3310835],[120.6246428,22.3310598]]}]}
];

export function stationLayout(site,geo,rail,segmentRingDistance,ringDistance){
 const rings=site.parts.map(w=>w.ring.map(q=>geo(...q)));
 const a=rings[0][0],b=rings[0][site.axisEnd],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
 const normal=[-dz/len,dx/len];
 const move=(ring,t)=>ring.map(q=>q.map((x,i)=>x+t*normal[i]));
 const offsets=new Map(),placed=[];
 // Keep all corners and edge lengths. Clear the display railway with
 // a coarse search, then refine the last interval at legend precision.
 const railClear=ring=>rail.every((p,i)=>!i||segmentRingDistance(rail[i-1],p,ring)>=.078);
 for(const {side} of site.parts){
  if(offsets.has(side))continue;
  const group=rings.filter((_,i)=>site.parts[i].side===side);
  for(let k=0;k<=40;k++){
   const fits=step=>group.every(r=>railClear(move(r,side*step/1000)));
   if(!fits(k*5))continue;
   let step=Math.max(0,k*5-4);
   while(step<k*5&&!fits(step))step++;
   offsets.set(side,side*step/1000);
   break;
  }
  if(!offsets.has(side))return null;
 }
 for(const [i,source] of site.parts.entries()){
  let shift=offsets.get(source.side),ring=move(rings[i],shift);
  // Kanding's source building overlaps the edge of the platform.
  if(source.kind==='building'){
   const initial=shift;
   for(let k=1;k<=30&&placed.some(p=>ringDistance(p.ring,ring)<.002);k++){
    shift=initial+source.side*k/1000;ring=move(rings[i],shift);
   }
  }
  if(!railClear(ring)||placed.some(p=>ringDistance(p.ring,ring)<.002))return null;
  const point=[0,1].map(j=>ring.reduce((s,q)=>s+q[j],0)/ring.length);
  placed.push({...source,ring,point,shift});
 }
 const position=placed[0].point;
 const radius=Math.max(...placed.flatMap(w=>w.ring.map(q=>Math.hypot(q[0]-position[0],q[1]-position[1]))));
 return {name:site.station,position,radius,normal,parts:placed};
}
