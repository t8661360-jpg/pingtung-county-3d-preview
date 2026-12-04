// Ground alignment from NLSC EMAP, 2026-11. WGS84 frame:
// 120.648,22.234–120.747,22.295, 1500x925.
// Dotted section and first visible approach are kept separate. The game can
// hide its shuttle turn in the corridor; the railway itself continues east.
const ll=([x,y])=>[+(120.648+x*.099/1500).toFixed(6),+(22.295-y*.061/925).toFixed(6)];
export const FANGSHAN_ANCHOR=[120.659669,22.267211];
const approach=[
 [196,428],[215,433],[233,440],[252,446],[271,450],[295,450],[314,450],
 [334,449],[351,446],[365,440],
].map(ll);
export const FANGSHAN_PORTAL=approach.at(-1);
const east=[
 [384,430],[407,417],[431,405],[454,391],[477,376],[505,359],[523,345],
 [543,328],[557,311],[573,290],[584,270],[596,246],[607,226],[620,214],
 [638,206],[654,201],[679,196],[701,193],[722,193],
].map(ll);
export const FANGSHAN_GAME_APPROACH=[FANGSHAN_ANCHOR,...approach];
export const FANGSHAN_MAPPED_EAST=[FANGSHAN_PORTAL,...east];
