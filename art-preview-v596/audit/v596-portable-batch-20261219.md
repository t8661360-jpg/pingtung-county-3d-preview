# V5.96 portable batch, deepened (2026-12-19)
Base cce2321 (review/v596-portable-batch-20261219). Still opt-in, default off; main untouched; no release approval.

## Finding on cce2321
With WEBGL_multi_draw removed, `perfPortableBatch=1` built 2 instance sets (35 objects) and draw calls stayed at 825 main / 1454 shadow. Rejections: 2799 shadow casters, ~930 non-BoxGeometry shapes, 220 below y=0.

## Changes
- Level 1 (`perfPortableBatch=1`): instancing keyed by byte-identical geometry (any type, indexed or not; FNV hash then full compare) instead of BoxGeometry params. Shadow casters allowed (flags inherited). Vertex-coloured and plain parts never share a set. The y<0 exclusion is removed.
- Level 2 (`perfPortableBatch=2`): per cell and render state, shape sets of 8 or more are instanced; the rest are baked into one mesh. Positions and normals are transformed in double precision and checked after Float32 storage (2e-6); vertex colour = source vertex colour x linear diffuse. Triangle counts are checked. Culling becomes per cell.
- `perfPortableCell=N` QA parameter (default 8 at level 1, 16 at level 2).
- The Pingtung City starting streetscape (`civic-streetscape`) is now enrolled in the static plan. This also lowers the multi-draw path.

## Round 2 (same day)
- Enrolled the Victory Village courtyard block (`victory-village`, 24 parts) and each placed V541 landmark model (`v541-landmark`). Each landmark keeps its own group as the batch parent, so LOD labels, picking and measured bounds are unchanged; the animated fountain jets are marked `staticRenderSkip`. The v541 module query was bumped so browsers refetch it.
- Multi-draw path now 246 main / 215 shadow; level 2 276 main / 295 shadow (1280x800).
- Deterministic frame vs unbatched: 155 px (multi-draw), 98 px (level 1), 149 px (level 2), isolated edge pixels.
- Still outside the plan: venue buildings (per-building groups with highlights, ~60), player avatar (animated, ~30), train cars (moving, wheel contact audit, 56).

## Local measurements, round 1 (headless Chrome 1280x800 / 390x780, SwiftShader, county start view; sampled, not certified)
| path | main | shadow |
|---|---|---|
| multi-draw, cce2321 | 340 | 268 |
| multi-draw, this change | 288 | 215 |
| no multi-draw, off | 825 | 1454 |
| no multi-draw, level 1, cell 8 | 572 | 757 |
| no multi-draw, level 2, cell 16 | 318 | 295 |
| mobile, no multi-draw, off | 474 | 1454 |
| mobile, no multi-draw, level 2, cell 16 | 197 | 295 |

Max vertex error 4.7e-7, normal 5.4e-8. Deterministic frames (fixed clock, seeded random, frame 150, 960x640): two unbatched runs are identical; vs unbatched, cce2321 multi-draw differs in 61 px (>2/255), this change 150 px (multi-draw), 98 px (level 1) and 149 px (level 2), all isolated edge pixels.

## Not verified
Frame time on real GPUs or phones (SwiftShader timings are not meaningful). The 45 draw-call target is still not met: train cars (56), unlabeled terrain/water meshes (68) and LOD landmarks (21) stay outside the static plan. No geography, source data or lighting changes.
