# 현재 작업 및 인수인계

기준: 2026-12-30 main `7144eeb`. 코드·열린 PR·기존 QA 기록 기준이며 운영 실기기 검증 결과는 아님. 정책 원본을 복제하지 않는다.

| ID | 영역 | 상태 | 다음 작업 / 근거 |
| --- | --- | --- | --- |
| DEV-01 | 개발 문서·경로 | 정리 완료(문서 PR) | AGENTS/README/디자인/public 참조 구조 유지 |
| DEV-02 | 맵 원본-생성본 일치 | 확인 필요 | main의 공개 index에 호텔·소원/동전 비활성화 등 직접 반영된 로직이 있음. build.sh 경로와 대조·원본 이관 검증 후 재생성. 기존 변경 보존이 우선 |
| PHOTO-01 | 포토부스 촬영 UI | 리뷰 중 | [PR #128](https://github.com/eye215/popup-3d-poc/pull/128) 촬영 버튼 가시성/정사각 프레임 수정. 병합·운영 확인 전 완료 아님 |
| PHOTO-02 | 포토부스 원격 촬영·저장 | QA 필요 | [기존 QA](docs/photobooth-final-qa-20261230.md)의 미검증/부분 항목 대조: 두 기기 준비/촬영·표정·사진 선택·저장·공유·폭죽. 현 main에 재검증; 기존 기록을 새 테스트 결과로 간주하지 않음 |
| PHOTO-04 | 포토부스 전 단계 무스크롤 키오스크 | QA 필요 (GitHub Pages 배포 완료) | [PR #133](https://github.com/eye215/popup-3d-poc/pull/133) main 병합 `7978f7e`, [배포 #160](https://github.com/eye215/popup-3d-poc/actions/runs/52876018342) 성공. 공개 페이지 CSS kiosk-10/JS pb-28 확인. 데스크톱 1363×936에서 프레임 7종 3페이지·배경 6종 2페이지, 촬영 화면 진입 및 모니터 scrollWidth/Height=clientWidth/Height 검증. 구문·초대·페이지 회귀 PASS. 클라우드 브라우저의 Village renderer unavailable로 실제 카메라·사진 선택/출력·저장/공유 E2E와 모바일 실기기 화면·Cloudflare 배포 검증은 미완료. 저장·공유 로직 불변 |
| PHOTO-06 | 포토부스 키오스크 시각 고도화 | 운영 배포 완료 / 실기기 QA 남음 | [PR #135](https://github.com/eye215/popup-3d-poc/pull/135) — 상하단 고정·무스크롤, 초대 착장 선택 제거, 기존 착장 우선/없으면 월드 랜덤, 현재 캐릭터 썸네일. 기존 13단계×6 및 변경 초대 3단계×3 fixture PASS, 구문·초대·레이아웃 회귀 PASS. [Pages 배포 성공](https://github.com/eye215/popup-3d-poc/actions/runs/52887104112), 별도 visual QA push run 실패(실행 job 없음). 실제 카메라/3D·원격 촬영·기기 저장/공유 미검증 | 실기기 QA |
| PHOTO-07 | 중앙 UI 재구성 | QA 필요 | `fix/photobooth-central-ui-261231` — 중앙 레이아웃·투명 아바타·4인 초대/상태·프레임/색칩·선택 배경 미리보기·전체 폭 카메라 영역 수정. 구문/초대/페이지/미리보기 회귀 PASS. 운영 페이지 기존 UI 확인. 로컬 Chromium 실행 바이너리 누락, [PR #138](https://github.com/eye215/popup-3d-poc/pull/138) 생성·병합 가능 확인. [push QA 실행](https://github.com/eye215/popup-3d-poc/actions/runs/52936232912)은 실행 Job 없이 실패, pull_request QA 실행 확인 대기; 실기기 카메라/동시 접속 미검증, 운영 미배포 |
| PHOTO-09 | 포토부스 키오스크 통합(#138 기준 + #131 고유 변경) | 보류 | 2026-12-31 중단: main 충돌(#137·#139)이 커서 PR #140 종료. #138 PR을 기준으로 유지, #131 고유 변경은 `fix/photobooth-kiosk-consolidated-261231` 브랜치에만 보관. 아래 내용은 이전 시도 기록: `fix/photobooth-kiosk-consolidated-261231`: #138 기준, #131 단독 변경 중 카메라 초기화 순서(cameraEpoch·스튜디오 실패 시 재연결)·AI 트래커 epoch 처리만 이식. 공유는 #138 `deliverPhoto` 유지(#131 `shareFile`/`makeStory` 미적용). CSS는 #138 우선, 겹치지 않는 #131 규칙만 추가. 테스트: `photobooth-kiosk-layout.cjs` 6/7 PASS, `photobooth-kiosk-regression.cjs` PASS(공유 부분 제외), `photobooth-photo-delivery.test.mjs` PASS, `photobooth-kiosk-layout-131.cjs`(Playwright) 미실행. 미검증: 실기기 카메라·iOS/Android 저장·Chromium 시각 QA. 병합·배포 안 함 |
| PHOTO-05 | AI 포즈 추적 안정화 | QA 필요 (main 병합) | [PR #134](https://github.com/eye215/popup-3d-poc/pull/134) `fix/photobooth-ai-tracking-stability-261231` — 1인 모델, 프레임별 추론 분산/중복 제외, 적응형 필터·신뢰도/1초 유지, 제스처 디바운스, auto idle 전환 방지, FPS/배경 합성 부하 개선. Node 구문·합성 추적(정지/움직임/가림/복구/스케줄)·초대 회귀 PASS. main 병합 `ca5a74b`, GitHub Pages 배포 확인 중; iOS/Android 실제 카메라 FPS·추적 지연·프레임 합성 및 위치/크기 조절 실기기 QA 필요 |
| PHOTO-03 | 한국 프레임 | 중복 검토 | [PR #124](https://github.com/eye215/popup-3d-poc/pull/124) draft. main에도 한국 프레임 자산 존재. 병합 전 중복/차이 확인 |
| PHOTO-04 | 사진 저장·인스타그램 공유 | 리뷰 중 / QA 필요 | `fix/photobooth-no-share-sheet-261231`: 메인·레거시 결과 공유창 제거, 원본 다운로드 요청+브라우저 알림, iOS/iPadOS `instagram://camera`·Android Instagram 전용 intent로 작성/카메라 화면 이동 시도, 실패/앱 미설치·PC는 웹 링크 및 만들기(+) 안내. 공유창·이미지 자동 첨부 없음. Node 문법·delivery(플랫폼별 딥링크 및 두 버튼)·초대 흐름 테스트 통과; 실제 앱 진입/사진첩 저장/다운로드 완료는 모바일 실기기 QA 필요. [PR #132](https://github.com/eye215/popup-3d-poc/pull/132) 갱신; 운영 미배포 |
| WORLD-01 | 호텔 체험 | 구현 범위 확인 필요 | 공개 맵에 호텔 지오메트리 표시 코드 확인. 상세 미션·진입·애니메이션·보상은 확정 정책 대비 별도 QA 필요 |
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
