# V5.96 continuity pass (2026-12-20)
User: stations either huge or invisible; roads and interchange roads interrupted; township buildings too large; fish ponds unattractive; missing beaches; rivers intermittent. Before/after in `v596-continuity-20261220/`.

## Changes
- Rivers: new `visual-continuity-v596.js` draws all 93 non-tunnel OSM river ways already in `county-osm-v596.js` (only a few reaches were drawn before) as terrain-draped ribbons with sand banks; 32 main rivers wider. Gaoping (already modelled) and sea are skipped.
- Beaches: continuous sand strip along the modelled land edge (mainland and islands) wherever it meets open water, smoothed per-vertex normals, short gaps closed; Fangliao harbour and Gaoping water skipped.
- Fish ponds: same planned cells; each grows to its full source cell where the same clearance test passes, so blocks share dikes; aligned 2x2 ponds, consistent teal palette.
- Stations: 潮州 platforms (5.1 long, ~4 across) and regular elevated stations (2.5) scaled to the 屏東 miniature scale; source-outline stations (崁頂, 佳冬, 加祿, 枋山, 鎮安, 南州) get a standard kit beside the track (platform, shelter, station house) and a smaller name board.
- Expressways/ramps/junction streets: drawn width only (`drawHalfWidth`) N3/N10/T88 .019 -> .07, ramps .012 -> .03, junction streets .016 -> .034; planning, clearance and seat checks keep the original widths. Ramp ends taper to the logic width at street seats. Expressway columns drawn 2.4x their clearance radius.
- Town venues/park houses ART_K .6 -> .42; V541 attractions .6 -> .45.

## Checks
Expressway ledger unchanged (seats 41/41, closedApproaches 4, crossings 34, min deck gap .093); bay roads, bay bridge bands and east bridges unchanged; piers 761 -> 730 (clearance under wider decks). stationGroundAudit installed 6 -> 5, unresolved 0. Tests 6/6, no page errors. Draw calls 252 -> 256.

## Still open
里港交流道 street cluster has no modelled road towards 台3/台22; train size; elevated rail height.
