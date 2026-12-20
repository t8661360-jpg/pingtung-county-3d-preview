# V5.96 proportion and continuity pass (2026-12-20)
User: overall art poor; buildings and attractions badly out of proportion; roads intermittent. Before/after stills in `v596-proportion-20261220/`.

## Measured scale (world units, before)
Settlement house 0.19 x 0.27 tall; town venues and park houses 1.3-1.65 tall; V541 attractions 0.9-1.8 tall, up to 2.7 wide; avatar ~1.2 tall; five-car train 0.13 tall.

## Changes
- One factor (0.6) for town venues, town-centre models and park houses (county-v48-art ART_K) and V541 attraction models; all venue entry points, obstacles and footprints derive from the same unit, so they stay consistent. Landmarks now about 3-4x a house.
- Avatar 1.17 -> 0.58 (bike 1 -> 0.5). Ferry piers .52 -> .34; Donggang golden gate x0.65.
- Shadow/depth: the mainland sand base top sat 0.005 below the plains, compressed to 0.0006 by the coastal display datum, so it z-fought through the plains as pale striped triangles across the whole county. Base material now polygon-offset back. Sun shadow bias -0.0006, normalBias .04.
- Sea roughness .42 -> .62 (softer glare streaks).
- County roads 200/200甲: illustrative terrain-draped road on a centripetal spline through the existing approximate anchors, closing the 台26 港口-港仔 gap (84.5 + 8.0 units, no rejected spans). Labelled as not a surveyed line.

## Checks
Tests 6/6, no page errors, draw calls 248 -> 252. Dataset changes limited to scaled models (venue unit, landmark LOD tops, smaller foundation gaps), avatar scale, new countyCorridorSurfaces, and small knock-on counts (trees +16, fields +4, coastal ponds -1).

## Not changed
Train size (gauge fit, tunnel and truss clearance), elevated rail height and station models (tied to rail profile), sunset/mist moods.
