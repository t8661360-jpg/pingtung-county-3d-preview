# V5.96 stations, interchange roads and rounded edges (2026-12-20)
User: interchange roads incomplete; station sizes odd; coastline and roads angular, round them (others too). Stills in `v596-smooth-stations-20261220/`.

## Stations
- Regular elevated stations (六塊厝, 歸來, 麟洛, 西勢, 竹田): platform slab .24 -> .06 thick, columns .12 -> .06, roof .12 -> .03 (tilted), ground hall shortened to a small building with a stair block; name boards .78 x .25.
- 潮州: island platforms .15 -> .07 thick; canopy columns .87 -> .36 tall and roof .1 -> .04, roof now just above the lowered deck (columns no longer stick out).
- 林邊: footprint drawn at .5 x .42 (pads scaled the same), canopy and posts lowered, name board smaller.
- 枋寮 station drawn at .72 of its frontage fit; 屏東 across/along .32/.27 -> .25/.22.
- Side platforms (東海, 內獅) clamped to width .3 and length 1.25; boards .78 x .22.

## Interchange roads
Street ends up to 6 units from another road (was 1.8, straight slab) now get a curved, terrain-draped link that leaves in the street's own direction (streetEndLinks with shown length). With the earlier gap bridging and the 里港 link, every junction street connects.

## Rounded edges
- `smoothPolyline`: centripetal Catmull-Rom through every source vertex, applied to provincial reference roads, 恆春 roads, junction streets and all OSM rivers. Vertices stay, so ramp seats and junction nodes are unchanged. 台27 (劉厝橋 split) and bridge streets keep their source polylines.
- Beach strip positions averaged along the ring (corner radius ~.3), short gaps closed (up to 3 vertices).

## Checks
Expressway ledger unchanged (seats 41, closedApproaches 4, crossings 34, min deck gap .093); 劉厝橋, crossingWater and pt27 frontages unchanged. Tests 6/6, no page errors.

## Not changed
The modelled land edge itself (township/raster polygons) is not reshaped; the rounded beach covers it where the coast meets open sea.
