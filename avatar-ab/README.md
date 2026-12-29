# A/B 캐릭터 테스트 (2026-12-29)
운영 메인과 독립된 테스트 경로: `/village-ddalba/avatar-ab.html?variant=B&npc=0`.
빌드: `npm ci && npm run build` 후 `dist`를 호스팅. 로컬: `node avatar-ab/generate.mjs public`, `npm run dev` 후 같은 경로.
맵 수정 원본은 그대로 두고 Vite의 빌드 단계에서 기존 공개 맵 HTML을 읽어 명시적 훅으로 별도 테스트 페이지를 만든다. 기존 미션, 맵, 버튼은 재사용. 일반 맵 페이지에는 테스트 로더, 모델이 추가로 로딩되지 않는다.
## A/B 분류
- A: 12/29 업로드 바디 원본 및 `chibi-avatar-rig/Chibi_CommonRig_v1.glb` (162,570 tri), BrownBobHairModel, StrawberryWavyHairModel, PinkTwinTailsHairMode, CreamHoodieModel, PurpleOverallDressMod.
- B: 기존 맵 기본 바디/헤어/의상/파츠와 기존 렌더러.
- A는 원본의 메시·텍스처 자산을 공유하고 몸은 기존 A 리그의 Idle/Walk/Jump/Wave/Crouch를 사용. 정규화 피팅한 헤어·의상은 임시로 Head/Chest/Hips에 고정. 후드 하의, 신발, 가방, 별도 머리장식, 의상 스킨 웨이트, 표정/정밀 미션 포즈 및 소품 그립은 **미완성**. 딸기 웨이브 원본에는 텍스처가 없어 임시 핑크 재질 사용. A/B 애니메이션 타이밍은 같은 시뮬레이션에서 실행하지만 서로 다른 리그의 포즈는 동일하지 않다.
- A 캐릭터 실측은 원본 고해상도 파츠에 B map 렌더 준비 비용 및 A WebGL 상태 복원 비용이 합산된 실험값으로, 최적화 완료 성능이 아님. A 실제 모델은 1인당 0.9–1.2M 삼각형으로 50명 이상에서 발열/컨텍스트 손실 위험 있음.
## 두 비교 방식
- 실제 모델: A/B 원본 계열 모델로 실제 프레임의 API draw calls 및 삼각형 제출 수 측정. NPC 인원은 0/50/100/150 (내 캐릭터 별도), 같은 배경, 고정 낮, DPR≤1.5, LOD OFF, culling ON, 동일 초기 시드.
- 동일 기하 부하: 동일 seed/NPC/프리셋/캔버스 크기에서 먼저 A/B 실제 측정을 완료. 각 결과의 최대 draw calls·삼각형 수를 기준으로 현재 프레임의 부족분을 rasterizer discard로 GPU에 실제 제출. 이 수치는 **기하/호출 부하의 합성 비교**이며, 텍스처 메모리, 스키닝, 픽셀 셰이딩, 파일 네트워크 용량은 같게 보장하지 않는다. 목표를 초과한 프레임과 패딩량을 결과에 기록.
- 3초 고정 시뮬레이션 준비, 이후 20초 60Hz 시뮬레이션 경로. FPS와 CPU wall-clock 프레임 시간, 1% low, p95/p99, 끊김, 실제 draw call 및 submitted triangle 계수 표시/JSON 저장. FPS가 극단적으로 낮아 5초 이상 프레임 지연이 발생하면 비교를 중단.
- 캐릭터 A/B 전환은 현재 맵/미션 상태를 유지. NPC/모드/프리셋 변경은 테스트 페이지 다시 로딩. 자동 측정은 최초 진입 위치로 재설정. 서로 간 정확한 비교는 같은 브라우저/화면 크기/미션 상태에서 실행.
- 실제 멀티플레이 서버에 연결하지 않는다. 결과는 현재 브라우저의 별도 localStorage 키에만 저장. 테스트 페이지의 타 부가 기능(선물/포토부스/꾸미기 특히 A)에는 전용 A 리깅이 적용되지 않으므로 성능 비교와 스무디 플레이를 위한 실험용.
- 내 캐릭터가 1인칭 미션 중 숨겨지는 상황은 기존 맵과 동일하다.
