# 현재 작업 및 인수인계

기준: 2026-12-30 main `7144eeb`. 코드·열린 PR·기존 QA 기록 기준이며 운영 실기기 검증 결과는 아님. 정책 원본을 복제하지 않는다.

| ID | 영역 | 상태 | 다음 작업 / 근거 |
| --- | --- | --- | --- |
| DEV-01 | 개발 문서·경로 | 정리 완료(문서 PR) | AGENTS/README/디자인/public 참조 구조 유지 |
| DEV-02 | 맵 원본-생성본 일치 | 확인 필요 | main의 공개 index에 호텔·소원/동전 비활성화 등 직접 반영된 로직이 있음. build.sh 경로와 대조·원본 이관 검증 후 재생성. 기존 변경 보존이 우선 |
| PHOTO-07 | 포토부스 인원 우선 플로우·친구 대기 중 촬영·키오스크 개선 | 로컬 회귀 6/6 PASS / 시각 CI 78/78 PASS / 실기기 QA 필요 / 미배포 | [PR #137](https://github.com/eye215/popup-3d-poc/pull/137), main `e50a9c4` 기준. 기존 정책·자산 유지. 미리보기 테스트 복구 및 CI 등록, 방장 연결 종료 시 결과 유지·코드 참여자는 단독 촬영 복귀, 늦은 프레임 폐기 및 공유 결과 대기 180초 후 오류 안내. 초대·모의 연결·AI 추적·레이아웃·미리보기·저장/공유 회귀 및 JS 구문 PASS. Chromium 미설치/다운로드 차단으로 로컬 시각 QA 불가; CI push [#12](https://github.com/eye215/popup-3d-poc/actions/runs/52922211429) 실패(실행 job 0), PR 브랜치 직접 push 및 수동 실행 트리거 추가; 재실행 [#13](https://github.com/eye215/popup-3d-poc/actions/runs/52922641113) YAML 문법 오류(Playwright 실행행) 확인·수정, YAML 파싱 PASS; [CI #14](https://github.com/eye215/popup-3d-poc/actions/runs/52922814276) Chromium/회귀 통과; 78 화면 조합 중 844×390 초대방 재연결 버튼 겹침 1건 발견, 가로 화면 전용 행 정렬 수정. [CI #16](https://github.com/eye215/popup-3d-poc/actions/runs/52923269685) 코드 커밋 `cc080c7`: 회귀 6/6 및 시각 78/78 통과. 두 실기기 실제 카메라/포즈/저장/Instagram·Cloudflare 확인 전 병합/배포 보류 |
| PHOTO-08 | 카메라 거리·위치 추적 및 키오스크 중앙 UI | 거리·이동·중앙 UI 구현 / 회귀 6/6·시각 78/78 PASS / 실기기 QA 필요 / 미배포 | PR #137, main `e50a9c4`: 얼굴 크기·중심/포즈 대체, 상대 거리·XY 적응형 스무딩, 추적 끊김 시 유지, 그룹 슬롯과 수동 드래그·핀치 분리. 운영 main 브라우저 시작/선택 화면에서 캐릭터 미표시·중앙 공백 확인. 기존 내장 예시만 임시 표시(예시 라벨), 실제 착장 렌더 교체 및 공유 이미지 정책 유지. 카드·선택·CTA 정리, 상하단 유지. CI [#19](https://github.com/eye215/popup-3d-poc/actions/runs/52933162250) 회귀 6/6 및 시각 78/78 PASS, 390×844 캡처 직접 검토. 초기 일러스트 임시 예시를 기존 디자인 시스템 기본 캐릭터 PNG(동일 blob)의 명시된 기본 예시로 교체, 친구/내 모습 구분, 카드 텍스트 높이 정렬; 새 이미지 생성 없음. 최종 [CI #21](https://github.com/eye215/popup-3d-poc/actions/runs/52933705287) 코드 커밋 `eefab87`: 회귀 6/6 및 시각 78/78 PASS, 모바일 390×844 예시 화면 직접 확인. 기본 예시는 원본 크림 배경을 유지하며 실제 착장 렌더는 투명 배경으로 교체. 운영 main 브라우저와 CI fixture만 확인했으며 실제 카메라 거리·위치 추적/3D 렌더 및 실기기·사진 저장/공유 미검증, main 병합·배포 안 함. |
| PHOTO-09 | 실제 착장·절대 얼굴 크기 추적·중앙 키오스크 개선 | 리뷰 중 / 실기기 QA 필요 | `fix/photobooth-framing-wardrobe-ui-261231` — #137 병합 이후 최신 main 기준, #131 렌더러 재시도/카메라 리소스 취소와 #138 중앙 UI의 필요한 변경만 반영. 얼굴 최초 점유율·cover 보정·얼굴 중심 확대, 실제 맵 hash→opener→저장 착장→신규 랜덤 순서 보존, 선택 미리보기 고해상도 및 예시 착장 제거, 중앙 배경/CTA/카드/촬영 조정. JS 구문·AI 추적·초대/세션·미리보기·레이아웃·저장/공유 회귀 PASS. [PR #142](https://github.com/eye215/popup-3d-poc/pull/142). 로컬 Chromium 실행 바이너리 누락; [GitHub Actions #52957789347](https://github.com/eye215/popup-3d-poc/actions/runs/52957789347) 코드 커밋 `3f19f66` 회귀 6/6·시각 fixture 78/78 PASS, 390×844 인트로·모드·촬영·배경 캡처 직접 확인. 실제 iOS/Android 카메라·3D 착장·저장/공유 검증 필요. 기존 #131/#138 미병합 및 운영 미배포. |
| PHOTO-10 | 포토부스 프리미엄 중앙 화면 재디자인 | 진행 / 로컬 회귀 6/6 PASS | #142 최신 main 동기화(TASKS 충돌 해결). 상하단 보존, 인트로 겨울 배경·큰 현재 착장, 모바일 가로 선택 카드·실제/친구 가이드, 프레임·전체 배경칩·CTA·결과 정돈, 기존 촬영 기능 유지. 1차 CI 78/78 PASS ([캡처](https://github.com/eye215/popup-3d-poc/actions/runs/52964372739/artifacts/18327889982)); 직접 검토 후 인물 카드 수직 정렬 및 사진 레이아웃 선택을 더 큰 세로 목록으로 재구성. 2차 시각/실제 렌더러 확인 진행, 실기기 QA 필요. 운영 미배포. |
| PHOTO-01 | 포토부스 촬영 UI | 리뷰 중 | [PR #128](https://github.com/eye215/popup-3d-poc/pull/128) 촬영 버튼 가시성/정사각 프레임 수정. 병합·운영 확인 전 완료 아님 |
| PHOTO-02 | 포토부스 원격 촬영·저장 | QA 필요 | [기존 QA](docs/photobooth-final-qa-20261230.md)의 미검증/부분 항목 대조: 두 기기 준비/촬영·표정·사진 선택·저장·공유·폭죽. 현 main에 재검증; 기존 기록을 새 테스트 결과로 간주하지 않음 |
| PHOTO-04 | 포토부스 전 단계 무스크롤 키오스크 | QA 필요 (GitHub Pages 배포 완료) | [PR #133](https://github.com/eye215/popup-3d-poc/pull/133) main 병합 `7978f7e`, [배포 #160](https://github.com/eye215/popup-3d-poc/actions/runs/52876018342) 성공. 공개 페이지 CSS kiosk-10/JS pb-28 확인. 데스크톱 1363×936에서 프레임 7종 3페이지·배경 6종 2페이지, 촬영 화면 진입 및 모니터 scrollWidth/Height=clientWidth/Height 검증. 구문·초대·페이지 회귀 PASS. 클라우드 브라우저의 Village renderer unavailable로 실제 카메라·사진 선택/출력·저장/공유 E2E와 모바일 실기기 화면·Cloudflare 배포 검증은 미완료. 저장·공유 로직 불변 |
| PHOTO-06 | 포토부스 키오스크 시각 고도화 | 운영 배포 완료 / 실기기 QA 남음 | [PR #135](https://github.com/eye215/popup-3d-poc/pull/135) — 상하단 고정·무스크롤, 초대 착장 선택 제거, 기존 착장 우선/없으면 월드 랜덤, 현재 캐릭터 썸네일. 기존 13단계×6 및 변경 초대 3단계×3 fixture PASS, 구문·초대·레이아웃 회귀 PASS. [Pages 배포 성공](https://github.com/eye215/popup-3d-poc/actions/runs/52887104112), 별도 visual QA push run 실패(실행 job 없음). 실제 카메라/3D·원격 촬영·기기 저장/공유 미검증 | 실기기 QA |
| PHOTO-05 | AI 포즈 추적 안정화 | QA 필요 (main 병합) | [PR #134](https://github.com/eye215/popup-3d-poc/pull/134) `fix/photobooth-ai-tracking-stability-261231` — 1인 모델, 프레임별 추론 분산/중복 제외, 적응형 필터·신뢰도/1초 유지, 제스처 디바운스, auto idle 전환 방지, FPS/배경 합성 부하 개선. Node 구문·합성 추적(정지/움직임/가림/복구/스케줄)·초대 회귀 PASS. main 병합 `ca5a74b`, GitHub Pages 배포 확인 중; iOS/Android 실제 카메라 FPS·추적 지연·프레임 합성 및 위치/크기 조절 실기기 QA 필요 |
| PHOTO-03 | 한국 프레임 | 중복 검토 | [PR #124](https://github.com/eye215/popup-3d-poc/pull/124) draft. main에도 한국 프레임 자산 존재. 병합 전 중복/차이 확인 |
| PHOTO-04 | 사진 저장·인스타그램 공유 | 리뷰 중 / QA 필요 | `fix/photobooth-no-share-sheet-261231`: 메인·레거시 결과 공유창 제거, 원본 다운로드 요청+브라우저 알림, iOS/iPadOS `instagram://camera`·Android Instagram 전용 intent로 작성/카메라 화면 이동 시도, 실패/앱 미설치·PC는 웹 링크 및 만들기(+) 안내. 공유창·이미지 자동 첨부 없음. Node 문법·delivery(플랫폼별 딥링크 및 두 버튼)·초대 흐름 테스트 통과; 실제 앱 진입/사진첩 저장/다운로드 완료는 모바일 실기기 QA 필요. [PR #132](https://github.com/eye215/popup-3d-poc/pull/132) 갱신; 운영 미배포 |
| WORLD-01 | 호텔 체험 | 구현 범위 확인 필요 | 공개 맵에 호텔 지오메트리 표시 코드 확인. 상세 미션·진입·애니메이션·보상은 확정 정책 대비 별도 QA 필요 |
| WORLD-03 | 눈썰매 드래그·속도·HUD | GitHub Pages 배포 완료 / 실기기 QA 필요 | `feature/sled-drag-speed-hud-261231` — 원본/공개본 일치 구간 부분 패치, 드래그·방향키·가속·장애물·HUD·일시정지·완주 선택 반영. Node 구문/썰매 로직 PASS (딸기 28.3초, 껍질 41.0초); 모바일 브라우저/3D 실기기 QA는 실행 환경 Chromium 바이너리 부재로 미검증. [PR #139](https://github.com/eye215/popup-3d-poc/pull/139) main 병합 c403d6f, [Pages 배포 성공](https://github.com/eye215/popup-3d-poc/actions/runs/52937756877); Cloudflare 배포 미확인, 모바일 실측 조정 필요 |
| WORLD-02 | 입장/스무디/눈썰매/리워드 | 회귀 QA 필요 | 현재 공개 index와 mission/dress/playing 경로 기준으로 최신 확정 정책 및 모바일 흐름 확인. 과거 README/디자인 문서와 충돌 시 최신 사용자 승인 기준 적용 |
| AV-01 | A/B 캐릭터 | 실험/QA | [A/B README](avatar-ab/README.md)에서 조건·미완성 파츠 확인. 실기기 FPS·Draw Calls 및 피팅 회귀 검증 |
| AV-02 | 의상/선물 자산 PR | 리뷰 필요 | [#93](https://github.com/eye215/popup-3d-poc/pull/93), [#83](https://github.com/eye215/popup-3d-poc/pull/83). 병합 전에 main과 충돌/중복 확인 |
| NET-01 | 멀티플레이 및 DB | QA 필요 | [서버 안내](server/README.md)의 연결·채널·데이터 검사. 운영 환경/최대 인원 성능 별도 검증 |
| ASSET-01 | 자산 정리 | 보류 | [public 경로 안내](public/README.md)의 후보 확인. 참조/캐시/롤백/생성 원본 검증 전 파일 이동·삭제 금지 |

## 갱신 규칙
- 새 작업 시작 시 ID/작업/브랜치/담당(알 수 있는 경우)을 등록하고 진행으로 표시한다. 기존 작업은 해당 행만 갱신한다.
- 작은 작업 하나를 끝낼 때마다 즉시 해당 행을 갱신한다(가능하면 동일 커밋). 변경 요약·테스트 결과·배포 상태·다음 작업·근거 PR/커밋을 남긴다. 작업 중단/실패 시에도 남은 단계와 오류를 기록한다.
- 상태: 진행 / 리뷰 중 / QA 필요 / 완료 / 보류. 모든 필수 검증과 요청된 배포가 끝나야 완료로 표시한다. 코드 완료만으로 완료 처리하지 않는다.
- 새 세션은 현재 작업의 관련 행만 읽고 이어서 작업한다. 전체 이력을 채팅에 재출력하지 않는다.
- 기능의 코드 완료, QA 통과, 운영 배포는 구분한다. 사용자가 확정하지 않은 정책은 미정으로 표시한다.
- 완료된 상세 기록은 PR 또는 docs/에 남긴다. 오래된 완료 행은 필요할 때만 제거하고 미완료는 보존한다.
- 같은 작업을 여러 에이전트가 수행할 때 대상 브랜치와 변경 경로를 먼저 확인한다. 작업 중인 다른 브랜치를 임의로 병합/되돌리지 않는다.
