// Approximate ground centerline digitized against NLSC EMAP 2026-11.
// WMS view: 120.489,22.422 to 120.527,22.519 (WGS84), 600 x 1530.
// Ground line and platform marker are distinct. No map reference pixels shipped.
const lonlat=([x,y])=>[+(120.489+x*.038/600).toFixed(6),+(22.519-y*.097/1530).toFixed(6)];
const k=[120.514771,22.512948],z=[120.511162,22.457935],nanzhou=lonlat([360,425]);
export const NANZHOU_LINK={
 line:[k,...[[397,106],[389,116],[381,128],[375,140],[372,151],[370,164],[369.5,190],[368,248],[366,311],[363,362]].map(lonlat),nanzhou,...[[357,535],[354.5,658],[352.5,792],[350.5,903]].map(lonlat),z],
 trackAnchor:nanzhou,
 platform:lonlat([363,425])
};
