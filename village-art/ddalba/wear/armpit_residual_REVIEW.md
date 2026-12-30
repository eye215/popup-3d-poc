# B garment residual correction v2

Baseline: main a3acd74c (PR #117). No further mesh topology, rest silhouette, UV, material, joint, palette or LOD changes in v2; only local skinning weights changed on eight keys. Keep red coat, other already reviewed variants and original asset files unchanged.

Five existing animation clips, nine samples each. Affected upper-side local faces counted once per clip at worst sample. "Severe" is edge stretch >2× with a 0.01 rest-length floor; "collapse" is area <30% of rest on meaningful triangles. Counts represent face/clip occurrences rather than unique triangles.

| key | severe v1→v2 | collapse v1→v2 |
|---|---:|---:|
| ChBody (knit) | 10→0 | 62→22 |
| ArmDown (knit) | 42→25 | 128→83 |
| TopHood | 88→87 | 221→175 |
| HoodDown | 22→4 | 217→177 |
| HoodUp | 2→0 | 563→419 |
| SetPj | 31→20 | 157→122 |
| Jeogori | 71→67 | 263→227 |
| Jeog | 44→37 | 397→294 |

Actual shared knit rim vertices are fixed; interior cap vertices are not pinned based on material tag alone. Compact support, normalized weights, trim anchors preserved. Geometry candidate for pajamas was rejected by the validation guard. Residual deformation remains, especially hood body/arm, pajama cuffs, knit raised arm and hanbok. Offline matched-pose renders show subtle changes, not a full new mesh. No live WebGL device render verified. Source data shards are the reproducible build inputs; the numerical fitting scripts also accept intermediate NPZ snapshots from the offline workflow.

Build: REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh
Verification: node village-art/ddalba/tests/garment-fit-assets.cjs (18 keys, all pass). The generated index differs from v1 only by shard version, and unchanged shard content is reused.
