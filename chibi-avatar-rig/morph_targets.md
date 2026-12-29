# 얼굴 Morph Target 정의

Face Landmarker 출력은 52개 blendshape 점수이다. 본 에셋은 아래 13개 키만 직접 지원. 각 값 0~1, Neutral=모두 0. 눈과 입은 별도의 실체 메시가 아니라 원본 단일 텍스처 특징이므로 결과는 스타일화된 근사 표현이다.

| 입력 이름 | Morph Target | 구현 상태 |
|---|---|---|
| eyeBlinkLeft, eyeBlinkRight | 동일 | 좌우 독립 눈 압축. 실제 눈꺼풀/완전한 닫힌 눈은 없음 |
| eyeWideLeft, eyeWideRight | 동일 | 텍스처 눈 크기 확대 |
| eyeSquintLeft, eyeSquintRight | 동일 | 텍스처 눈 세로 압축 |
| mouthSmileLeft, mouthSmileRight | 동일 | 입꼬리 위쪽 변형 |
| mouthFrownLeft, mouthFrownRight | 동일 | 입꼬리 아래쪽 변형 |
| jawOpen | 동일 | 입 주변 형상 변형만; 입 안·치아·혀 없음 |
| mouthPucker | 동일 | 입술 주변 수축/전방 돌출 |
| cheekPuff | 동일 | 볼 돌출 |
| 놀람 | eyeWideLeft/Right + jawOpen 조합 | 근사 표현; 별도 타겟 대신 조합 |
| browInnerUp / browOuterUpLeft/Right / browDownLeft/Right | 없음 | 원본 눈썹 없음. 별도 눈썹 메시/텍스처가 필요하므로 미구현 |

## 런타임 기준
- 지원하는 키만 계수를 clamp 0..1로 적용. `eyeBlink`가 높을 때 같은 눈의 `eyeWide`를 감쇠한다. Smile과 Frown 상호 감쇠. jawOpen 및 pucker가 동시에 강하지 않도록 제한.
- 얼굴 회전은 Head/Neck 본으로 처리; 얼굴 형태 변화는 Morph Target에만 적용.
- 인생네컷용 실제 얼굴 추론 연결과 사진 촬영 결과 검증은 미실행. 표정의 사실적 재현을 원하면 별도 눈꺼풀, 눈썹, 입 안 구조 또는 표정 텍스처 교체 시스템을 제작해야 한다.

참조: https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker
