# B upper garment re-audit (2026-12-30)
Main baseline 2f66d3e62c05953b56c54b4066336603e822bc50; B asset files unchanged since 1b9d9a6. No map asset or deployment changed by this pass.

Audit 5 existing rig animations at 9 frames each. Counts represent face/clip occurrences with an edge at least twice its rest length (12 mm denominator floor), not unique faces or an intersection test. Main / current candidate:
- Strawberry knit ChBody (visible standing part): 104 -> 22; ArmDown: 131 -> 29 after exact shared-rim synchronization. Fixed chest-bound cup sleeve is preserved. 17 matching right rim vertices are synchronized. Still unresolved folds at the underarm.
- Hoodie: 794 -> 20 (TopHood), 769 -> 0 (down), 1569 -> 0 (up). Residual visible seam puckering; structural work still needed. No new edit compared with the earlier mesh rebuild.
- Pajamas: 1364 -> 11. Residual underarm folds/cuff and trim overlap; no new edit compared with earlier mesh rebuild.
- Frill: four variants each zero severe residual; original stock mesh unchanged, first candidate weights used.
- Shearling: 482 -> 0, residual belt lining needs visual inspection.
- Snow hanbok: 1922 -> 48, flower hanbok: 1740 -> 42; check hanbok: 2107 -> 0.
- Red coat / wide: earlier approved candidates, retained; still some posed cuff/belt artifacts.
- Cape / mint shell: 492 -> 38 and 904 -> 0. Inner lining requires matched weights and in-map QA; preview uses local shell correction transfer rather than independently optimizing liner.
- Rigid JarSuit not part of sleeve audit. Color variants share mesh.
The offline render uses the real asset geometry and skinning, approximated shading and diagnostic undergarments. It is not a validation of all live texture variants, cup-held interaction, or production performance. No deployment until visual approval.

Reproduce from repository root, following prior review steps to prepare weight/geometry NPZs:
```
python village-art/ddalba/wear/armpit_all_top_audit.py stage2_residual.npz b_rebuilt_bound.npz coat_rebuilt.npz all_top_audit.json
python village-art/ddalba/wear/armpit_all_top_refine.py all_top_audit.json.npz stage2_residual.npz all_top_refined
python village-art/ddalba/wear/armpit_knit_sync.py all_top_refined.npz all_top_synced.npz
python village-art/ddalba/wear/armpit_all_top_preview.py stage2_residual.npz all_top_synced.npz b_rebuilt_bound.npz coat_rebuilt.npz
```
