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
