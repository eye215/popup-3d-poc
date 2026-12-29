# 파츠 연결 및 웨이트 정책

| 파츠 | 연결 |
|---|---|
| 상·하의 | 공통 바디 `Chibi_CommonBody`의 웨이트를 전송. 동일 `Chibi_CommonRig` armature modifier, 해당 파츠 독립 mesh만 사용 |
| 신발 | 단순 고정 신발은 ATT_LeftFoot/ATT_RightFoot, 발목과 발끝 굽힘이 필요한 신발은 Foot/Toes 포함 공통 웨이트 |
| 헤어 | ATT_Hair 또는 Head 본. 웨이브/포니테일 독립 물리 구현은 이후 검토 |
| 모자/머리장식 | ATT_Hat 또는 ATT_Head |
| 안경/얼굴 액세서리 | ATT_Face |
| 가방/등 소품 | ATT_Back, ATT_Chest 또는 ATT_Waist |
| 손 소품 | ATT_LeftHand / ATT_RightHand; 손 전체 회전만, 손가락 없음 |

## 툴 제작 기준
- 공통 원점/스케일/A-pose에 맞춰 파츠를 제작한다. 내보내기 전에 Object transform을 적용하고 파츠별 재질 연결을 확인한다.
- 의상은 `transfer_weights.py`로 위치 기준 가까운 면 보간을 사용해 바디에서 웨이트 전송. 결과를 직접 관절별 보정하고 정점당 최대 4개 influence/정규화.
- 파츠 교체 시 별도 skeleton을 로드하지 말고 기존 공통 skeleton과 skin bind 기준을 공유한다. Three.js의 경우 bone name 순서, inverse bind matrix, 공통 rest pose를 대조해야 한다. glTF 별도 파츠의 skin/bone을 자동 합치는 구현은 이번 단계 범위 제외.
- 실시간 교체 후 Idle, Walk, Run, 팔 올리기, 앉기 및 점프에서 관절 간섭 테스트. 의상-바디 관통, 긴 헤어-어깨 충돌, 가방 스트랩 간섭은 각 파츠 제작 단계 검증 필요.
- Blender의 제작용 IK/FK 리그는 추후 필요에 따라 separate control rig로 추가하고, 웹 export는 이 deform skeleton/attachment만 유지한다.
