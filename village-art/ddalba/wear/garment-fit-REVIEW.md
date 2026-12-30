# B outfit rollout
Reviewed against the unchanged B models on main 2f66d3e. Source model files, skeleton, animations, color variants, default outfit and A rig are unchanged. The versioned garment-fit data patches only B upper garment vertices, triangles and weights, with exact base topology guards, before the existing game cup/hand adjustments. Binary garments use the same patch when lazily decoded. All original vertex slots remain, so old far-distance simplified indices remain valid through the LOD ID alias; the new near topology is used at full detail.

- Additional underarm posed-surface polish: knit body crease score 36.79 -> 19.00, standing sleeve 4.53 -> 3.75, hood 375.63 -> 296.36; maximum knit offset 0.012 model units. Hood Down/Up are changed together. The additional pajamas geometry trial increased stretch (11 -> 35), so use the prior improved structural candidate instead (1364 -> 11 severe face/clip occurrences).
- Knit cup-held original binding is retained; matching standing right shoulder seam is synchronized.
- Frill, shearling, three hanbok, two capes, both red coat variants included. The cape liner receives nearby shell-weight corrections.
- Bag strap ends classified as bag in the vertex hide pass (no bag selected).
- Offline asset validation: every one of 18 part keys loaded and validated vertex/triangle indices, finite positions, weight sums and inline JS. Local Chromium executable was not installed, therefore full interactive WebGL, cup, FPS, and on-device visual verification were not completed. The review sheets are offline approximations, not full map captures.
- The generated data files are reviewed deterministic source snapshots (archive B_all_tops_review.zip and the review branch fix/b-clothes-stage2); generation scripts on that branch and this commit describe the process. Shards are copied by build.sh; increase the runtime version when updating. Do not re-run the historical source cut on already corrected models.

Design system: 3D existing colors, clothing silhouettes, default white frill and pumpkin shorts unchanged.
