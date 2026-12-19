# V5.96 visual proportion review (2026-12-20)
Branch review/v596-portable-batch-20261219, after 2b4e779. Art only; no source geometry, routes or audit rules changed. Reviewed in headless Chrome (SwiftShader) from ~40 close and overview cameras; not checked on a real phone.

## Changed
- Fangliao overpass: `OVERPASS_DECK_RISE` 2.74 -> 0.62, ramp 4.85 -> 2.6. The old rise was sized for the full-size locomotive (2.35 tall); the county train is now drawn at rail scale 0.10 (about 0.24 tall), so the deck stood about ten train heights above the track on needle posts. Posts widened (.34x.31 -> .62x.4 of road scale); posts 4 -> 1.
- Rail viaduct piers: shafts (0.036 wide, up to 1.23 tall) replaced by tapered pylons at the same checked position, top and heading; foot buried 0.04. Caps unchanged. Evidence entries unchanged.
- Expressway columns drawn 1.7x the clearance radius (0.011 -> 0.019). Placement logic unchanged.
- Urban settlement palette (T01-T03): grey walls/roofs -> cream walls with terracotta, slate-blue, sand and teal roofs, so city blocks no longer read as grey lumps.

## Dataset diff vs 2b4e779 (242 keys)
Only fangliaoOverpassPosts (4 -> 1), road triangle count (34076 -> 33608), coastal miniature rejection split (terrain 81 -> 79, clearance 105 -> 107) and static-plan counts changed. No page errors. Draw calls 246 -> 247.

## Reviewed, not changed
Stations, Gaoping truss bridge, Jinde bridge, Dapeng lagoon and cross-bay bridge, fish ponds, coast and beaches, rivers, terrain, Fangshan portal, Eluanbi, South Gate, Xiaoliuqiu, turtle model: consistent with the miniature style.

## Open proportion issues (need a design decision)
- Train (0.9 long, 0.1 tall for five cars) versus stations (platform models 2-3 long, 1-2 tall). Enlarging the train touches gauge fit, platform edges, the Fangshan bore and the truss bridge.
- North elevated rail rise 1.24 is about five train heights; lowering it touches station levels and N3/road crossings.
- No waterfall exists in the county scene; ecology has three selectable demo animals only.
