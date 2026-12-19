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

## Round 2 (user report: tiny stations, broken roads and bridges, interchange stubs, fish ponds)
- Source-outline stations (崁頂, 佳冬, 加祿, 枋山, 鎮安 etc.) drawn 0.16 tall instead of 0.034 and given a name board on a post. Pad checks and receipts unchanged.
- Source roads: a rejected run between two accepted ends (<= 6 units) or a short rejected tail (<= 0.7) is drawn as a plain low slab instead of a gap. Reported per road as bridgedGaps/bridgedLength/bridged. 台24線 23 gaps (15.7), 台27線 6 (8.0), 台26線 13, local streets 21.
- Local streets ending 0.06-1.8 from another drawn road get a short link slab (streetEndLinks: 保香路, 泉順街, 社皮路, 交流道聯絡道 x2).
- Ramp ends: all 41 already seated; optional illustrative link added but not triggered (illustrativeRampLinks []).
- Coastal fish ponds (新園-枋寮): same planned cells; drawn as an earthen pad with 1-3 ponds of varied width and tone, turned up to +-8 degrees, with paddle-aerator foam on about half.
- Still open: 里港 and 竹田 interchange ramp tails end where the seated street is hidden under a provincial road; 大潭路, 中興路, 中山路 remain undrawn (they overlap provincial roads).

## Open proportion issues (need a design decision)
- Train (0.9 long, 0.1 tall for five cars) versus stations (platform models 2-3 long, 1-2 tall). Enlarging the train touches gauge fit, platform edges, the Fangshan bore and the truss bridge.
- North elevated rail rise 1.24 is about five train heights; lowering it touches station levels and N3/road crossings.
- No waterfall exists in the county scene; ecology has three selectable demo animals only.
