# 모션 트래킹 본 매핑 / Humanoid Retarget

## MediaPipe Pose Landmarker
입력은 worldLandmarks 또는 정규화된 3D pose landmarks. 33개 표준 인덱스를 사용한다. 화면 좌우 반전은 디스플레이에서만 처리하고, 데이터는 anatomical left/right를 유지한다.

| 본 | MediaPipe 관절 / 방향 | 보정 |
|---|---|---|
| Root | 골반 중심 (23,24) | 초기 기준 좌표, 이동 범위 별도 설정 |
| Hips | 23→24 좌우 축, hip midpoint→shoulder midpoint 상향 | pelvis basis; 위치/회전 분리 |
| Spine / Chest / UpperChest | (23,24) 중심→(11,12) 중심 | 몸통 회전을 가중 분배, 길이 고정 |
| Neck / Head | 어깨 중심→귀 중심(7,8), 코(0) / 얼굴 회전 행렬 | 머리 회전과 기울기 분리, 목에 일부 분배 |
| LeftShoulder / RightShoulder | 어깨 중심→11 / 12 | 어깨 상승/하강 제한 |
| LeftUpperArm / RightUpperArm | 11→13 / 12→14 | rest A-pose offset |
| LeftLowerArm / RightLowerArm | 13→15 / 14→16 | elbow plane 기반 굽힘, twist 제한 |
| LeftHand / RightHand | 15→(17,19 평균) / 16→(18,20 평균) | 손 전체 방향만, 손가락 변형 없음 |
| LeftUpperLeg / RightUpperLeg | 23→25 / 24→26 | 골반 기준 |
| LeftLowerLeg / RightLowerLeg | 25→27 / 26→28 | knee plane 기준 |
| LeftFoot / RightFoot | 27→31 / 28→32, 뒤꿈치 29/30 | 발 방향과 접지 |
| LeftToes / RightToes | 29→31 / 30→32 | 약한 회전, 필요 시 고정 |

## 런타임 개발 기준
1. 입력 좌표를 캐릭터 좌표계로 변환하고 신체 크기로 정규화한다. 입력의 자체 길이를 리그 본 길이로 바꾸지 않는다.
2. 부모의 회전을 제거해 local relative quaternion을 계산한다. 각 본의 rest quaternion offset을 적용한다. 180도 근처 quaternion 부호 flip을 방지한다.
3. 관절의 visibility/presence가 낮으면 직전 안정 포즈를 유지하고 복귀 시 스무딩한다. 급격한 회전 및 손목 축은 제한한다.
4. 모션 소스의 발 스텝/root translation은 별도로 처리한다. 지면 접지, 골반 높이, 캐릭터 충돌은 서비스 연동 단계에서 구현한다.
5. 외부 Humanoid 애니메이션은 동일한 의미의 본 이름/계층으로 매핑. 소스 T-pose와 이 모델의 A-pose 간 rest orientation offset을 반드시 계산. 길이 스케일은 리그 길이 유지.
6. 사진 촬영 입력은 추론 결과를 이 본에 매핑한다. 실제 카메라 입력, 지연 및 모바일 환경은 이번 단계에서 미검증.

참조: https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
