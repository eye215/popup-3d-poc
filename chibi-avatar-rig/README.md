# Chibi Common Rig v1

라네즈 캐릭터 공통 바디 리깅 개발 브랜치용 첫 번째 검증본. 운영 코드와 분리한다.

## 파일
- `Meshy_AI_ChibiBaseBodyModel_20261229_image-to-3d-texture.glb`: 브랜치 루트의 변경하지 않은 원본.
- `Chibi_CommonRig_v1.blend`: 편집용 리깅, 표정 Shape Key, FK 테스트 Action, Attachment Empty.
- `Chibi_CommonRig_v1.glb`: 웹 테스트용 단일 skin, deform skeleton, 모프 타겟 및 애니메이션.
- `skeleton.json`: 본 이름, 부모, 실제 Blender rest head/tail 좌표와 attachment 규칙.
- `motion_tracking_mapping.md`: 모션 트래킹 본 매핑 및 리타겟팅 기준.
- `morph_targets.md`: Face Landmarker 계수 매핑과 지원 제한.
- `parts_and_weights.md`, `transfer_weights.py`: 파츠 연결 규칙 / 웨이트 전송 스크립트.
- `validation.json`: 수치 검증 (실시간 카메라 또는 외부 소스 모션은 테스트하지 않음).
- `build_rig.py`: Blender 5.3에서 동일 원본으로 산출물 재생성.

## 실행
```powershell
blender -b --python build_rig.py -- <original.glb> <output-directory>
```

## 공통 기준
- 원본 A-pose / 원본 스케일·형태·UV·재질 유지. 바닥이 Z=0(Blender) 또는 Y=0(GLB)이 되도록 원점만 정렬했다.
- Blender X(캐릭터 왼쪽) / -Y(정면) / +Z(위), GLB X / +Z(정면) / +Y(위).
- Root 포함 23개 본, 손가락 본 없음. 측정된 치비 관절을 기준으로 좌우 대칭 배치. 웨이트는 1~4 영향, 정규화.
- 사용하기 쉬운 단일 FK 리그; Blender IK/FK 제어 리그는 별도 제작 단계로 남긴다. 웹에서는 불필요한 제어 본을 만들지 않았다.
- 얼굴이 단일 메시와 텍스처이므로 표정은 제한적 지오메트리 변형이다. 눈썹 및 입 내부는 아직 없다.
- 원본 고해상도 162,570 삼각형은 유지했다. 모바일 다중 아바타 성능/LOD는 아직 검증하지 않았다.
