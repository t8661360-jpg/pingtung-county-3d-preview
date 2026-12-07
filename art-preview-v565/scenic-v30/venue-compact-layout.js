// Preserve all venue identities without allowing a plaza in a water corridor.
export function chooseVenueLayout(findPlot,center,town,count,largeGarden=false){
 const island=town==='T22',range=island?18:35,multi=count>1;
 const full=multi?{unit:2.25,radius:4.9,compact:false}:{unit:1.68,radius:3.65,compact:false};
 const options=[full,...(multi?[]:[{unit:1.02,radius:2.35,compact:false}]),
  ...[1.20,1.0,.82,.66,.52].map(unit=>({unit,radius:unit*(multi?2.35:largeGarden?2.25:1.55)+.06,compact:true}))];
 for(const o of options){
  const point=findPlot(center,town,o.radius,o===full?(island?11:32):range);
  if(point)return {...o,point};
 }
 return null;
}
