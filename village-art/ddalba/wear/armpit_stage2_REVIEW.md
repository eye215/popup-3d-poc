# Stage 2 review candidate (not applied to the map)
Base: 1b9d9a6. Keep all mesh, UV, textures, animations and original files.
Run from repository root:
```sh
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_stage2.py /tmp/stage2.npz
python village-art/ddalba/wear/armpit_stage2_preview.py /tmp/stage2.npz
```
The first script emits candidate weights only (no asset writes). Shared hoodie/frill
seams are welded before smoothing; pajama and other jackets use inverse-edge-length
smoothing over a wider region. The lower shirt's leg weights transition to torso bones.
The second script renders fixed-pose source meshes without the game's shader, hair,
shoe, texture/material and runtime fit transformations. This is a diagnostic preview,
not a deployed map screenshot. The bag-end classification is staged in patch_lod.py;
patch7's fragment color function has no vec4 alpha and the actual hiding is in patch_lod.
No map build, asset version rollout, mobile checks or A-character work before review.

## Second correction (pose-aware)
After generating the first candidate:
```sh
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_stage2_refine.py /tmp/stage2.npz /tmp/refined.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_stage2_refine.py /tmp/refined.npz /tmp/residual.npz --residual
python village-art/ddalba/wear/armpit_refine_preview.py /tmp/stage2.npz /tmp/residual.npz /tmp/review
```
This minimizes excess posed edge length in the high-strain neighborhood of
the two worst sampled frames per clip while keeping a posed-position anchor.
UV and garment seam duplicates share weights; four influences and byte sum
255 remain intact. Seam-sharing groups are accepted together only when
the full nine-frame-per-clip audit improves total severe-triangle count and
does not substantially increase the worst ratio. A residual pass targets the
outstanding pajama, two hanbok and hoodie peaks. The preview compares the
original, first candidate and current candidate using the same camera.
The output is still offline; live shader, fit, mobile/LOD and cup/combination
checks are required before the production map is changed.

## Local mesh seam cleanup (review only)
```sh
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_mesh_repair.py /tmp/residual.npz /tmp/small-holes.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_seam_trial.py /tmp/residual.npz /tmp/mesh-final.npz
python village-art/ddalba/wear/armpit_mesh_preview.py /tmp/residual.npz /tmp/mesh-final.npz /tmp/mesh-review
```
Exact welded boundary loops identified several small closed holes. Repair them
with short minimum-diagonal triangulation, not a blanket closure of cuff,
neck or lining openings. The long hoodie raglan crack required the paired
seam weights to be reconciled as well; its initial direct cap was rejected
(19.9x peak), then accepted after two pose-aware refinement passes.
For either hoodie variant, exact-coordinate open edges decreased from 324
to 60; pajamas from 155 to 144. The hoodie body gained 141 faces, each
swappable sleeve 115 faces and 45 copied seam vertices; pajamas gained 5 faces.
No original vertices were removed or moved. Every new cap edge in the
hoodie variants passed the sampled audit (max 1.95x). Existing hoodie body
peak increased from 2.09x to 2.54x, and >2x faces from 13 to 31 across clips,
a disclosed tradeoff for seam closure. Remaining edges are not assumed all
defects: avoid closing intentionally open clothing. Check visual rendering,
cup variant, runtime fit, LOD and mobile before publishing. NPZ is an offline
candidate whose arrays include the final mesh and weights; no public assets
have been replaced.

## Further local polish (review only)
```sh
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_mesh_polish.py /tmp/mesh-final.npz /tmp/polished.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_polish_finalize.py /tmp/polished.npz /tmp/polished-final.npz
python village-art/ddalba/wear/armpit_polish_preview.py /tmp/residual.npz /tmp/mesh-final.npz /tmp/polished-final.npz /tmp/polish-review
```
The exact seam repair identifies 12 coincident T-junctions shared by the
two hoodie variants and splits existing triangles (12 added vertices and
12 added faces), retaining the rest silhouette. After seam-aware weight
optimization, measured exact-coordinate hoodie open edges are 60 -> 32
and peak strain for TopHood is 2.54x -> 2.41x; >2x triangles across the
three hoodie parts and five sampled clips are 33 -> 24. Open edges may
include intentional garment openings; do not blanket-close them.
The pajama local smoothing preserves printed/trim points and all open
boundaries. It moves 896 welded unprinted side vertices by at most 0.004
world units, and the sampled sharp-fold score drops 235.316 -> 194.268
(17.4%). The geometry-only trial had peak strain 2.34x and 56 severe triangles.
A full weight update was rejected because its peak increased to 2.53x.
A 50% combination of the previous and refined weights was accepted after
checking 25%, 50%, 75%, and 100% blends. The final pajama peak is 2.35x ->
2.34x and severe triangles fall from 49 to 19 across five clips. The final
images are diagnostic renders, not game screenshots; no map or public
asset is modified.

## Structural review — red coat, hoodie and pajamas
```sh
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_red_coat.py /tmp/coat-original.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_red_weights.py /tmp/coat-weights.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_rebuild.py /tmp/polished-final.npz /tmp/coat-weights.npz /tmp/b-rebuilt.npz /tmp/coat-rebuilt.npz
OPENBLAS_NUM_THREADS=1 python village-art/ddalba/wear/armpit_rebuild_bind.py /tmp/b-rebuilt.npz /tmp/polished-final.npz /tmp/b-rebuilt-bound.npz
python village-art/ddalba/wear/armpit_polish_preview.py /tmp/residual.npz /tmp/polished-final.npz /tmp/b-rebuilt-bound.npz /tmp/b-review
python village-art/ddalba/wear/armpit_red_preview.py /tmp/residual.npz /tmp/coat-rebuilt.npz /tmp/coat-review
```

This is a feature-preserving local retopology and surface repair covering
all three garments, not a complete from-scratch remesh. Edge flips are
limited to same-attribute-chart edges that improve minimum rest triangle
quality, preserve face orientation, avoid sharp rest folds, and do not
create excessive posed distortion. No additional vertices are introduced;
small closed gaps are selectively capped; neck/cuff openings are not
blanket filled. Geometry candidates with unacceptable pose strain are
rejected; hoodie/pajama geometry receives a second guarded rebind so its
smoother posed surface can be retained. Red coat retains its original
positions because the additional red surface-relaxation candidates
increased the high-strain count beyond the acceptance bound. Both coat
variants retain the exact UV and original underlayer.

| Garment | Reference | Edge flips (each flips a pair of faces) | Added faces | Welded open edges | Severe (>2x) counts across five clips |
|---|---|---:|---:|---|---|
| Hoodie (common + either sleeve) | previous polished | 2,036 + 296 | 4 | 32 -> 26 | 24 -> 20, all three parts |
| Pajamas | previous polished | 2,007 | 5 | 144 -> 135 | 19 -> 11 |
| Red coat | original | 708 | 2 | 50 -> 44 | 924 -> 294 |
| Red coat wide | original | same 708 | same 2 | 50 -> 44 | 909 -> 219 |

Hoodie common body and downward sleeve geometry is relaxed together; the
matching displacement transfers to the raised sleeve option. Peak hoodie
strain remains 2.41x and the pre-rebind crease score drops 830.57 -> 435.96.
Pajama peak decreases 2.34x -> 2.26x; the pre-rebind crease score drops
274.51 -> 200.39. Red coat peak decreases 17.63x -> 3.34x, wide 19.09x ->
3.34x. There are residual jagged underarm overlays in hoodie and pajamas
and hand/cuff intersections in the red coat's running preview. Remaining
open edges and nonmanifold edges are not necessarily unintended gaps; no
blanket closure or topology simplification has been performed. These
comparison images are matched offline renders, not a production map test.
No map, main branch, packed public asset or deployment has been changed.
