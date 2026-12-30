# 딸바 맵 작업 파일

- 파일마다 하는 일은 [`files.md`](files.md)에 있습니다. 통째로 읽지 말고 이름으로 찾습니다: `grep -n '포토부스' village-art/ddalba/files.md`
- 원칙적으로 이 원본을 수정하고 `bash village-art/ddalba/build.sh`로 `public/village-ddalba/`에 반영합니다. JS 파일명 버전 변경 시 build.sh/index/관련 patch 참조를 함께 맞춥니다.

> **재생성 주의 (2026-12-30):** main의 공개 map index에는 호텔, 소원/동전 비활성화 등 직접 반영된 코드가 있습니다. 빌드 체인의 원본 반영 여부를 검증하지 않고 재생성하면 해당 로직을 잃을 수 있습니다. 작업 전 관계된 원본과 생성본을 대조하고, 원본으로 이관하거나 보존한 후 격리된 작업 트리에서 재생성·diff·테스트하세요. 확인 없이 public 파일을 덮어쓰거나 삭제하지 마세요. [TASKS DEV-02](../../TASKS.md) 참조.


## 검사
화면을 직접 눌러 보는 검사. `python3 -m http.server 8125 -d public`을 켠 뒤 `node tests/mission.cjs start`, `node tests/hands.cjs drag`, `node tests/two.cjs`, `node tests/dress.cjs`, `node tests/play.cjs`, `node tests/sled-logic.cjs`(브라우저 없는 환경의 썰매 로직 검사), `node tests/boutique.cjs`, `node tests/photo.cjs`, `node tests/hanbok.cjs`, `node tests/hairs.cjs`, `node tests/buttons.cjs`, `node tests/footprints.cjs`, `node tests/ease.cjs`, `node tests/dare.cjs`(10초 도전과 갈기 판정), `node tests/together.cjs`, `node tests/fireworks.cjs`(together와 같은 준비), `node tests/reward.cjs`(보상 카드, 선물받은 친구, 남에게 보이는 컵과 '만드는 중' 표시. `together.cjs`처럼 중계 서버 두 개와 8136이 필요), `node tests/wish.cjs`(소원 쓰기, 걸러지는 글, 동전 던지기, 두 사람이 서로 읽고 응원하기. 중계 서버 두 개와 8136이 필요), `node tests/gift.cjs`, `node tests/photobooth.cjs`, `node tests/fourcut.cjs`(포토부스 안의 인생네컷), `node tests/friends.cjs`(친구와 네컷. 9000에 PeerJS 서버가 필요), `node tests/booth-motion.mjs`, `node tests/opening.cjs full` (선물 링크로 비행기 탑승부터 의상 수령까지는 `gift`, 그 외 `skip`, `reduced`) (Playwright 필요)

## Colyseus, 소원, 용기 쌓기

딸바 마을에는 인증된 소원 RPC와 Colyseus 연결을 주입합니다. 공용 `public/village/`
맵은 기존 중계 방식으로 계속 동작합니다. 딸바 마을에서는 [서버 안내](../../server/README.md)의
멀티플레이 브라우저 검사와 DB 검사를 사용합니다. 기존 중계 서버용 `together.cjs`,
`fireworks.cjs`, `reward.cjs`, `wish.cjs`는 이 연결을 검사하지 않습니다.
`REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh`로 기존 지형을 유지하며
스크립트와 게임 파일을 재생성할 수 있습니다.
