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
