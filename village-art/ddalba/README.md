# 딸바 맵 작업 파일

- 파일마다 하는 일은 [`files.md`](files.md)에 있습니다. 통째로 읽지 말고 이름으로 찾습니다: `grep -n '포토부스' village-art/ddalba/files.md`
- 고친 뒤 `bash village-art/ddalba/build.sh`로 `public/village-ddalba/`에 넣습니다.

## 검사
화면을 직접 눌러 보는 검사. `python3 -m http.server 8125 -d public`을 켠 뒤 `node tests/mission.cjs start`, `node tests/hands.cjs drag`, `node tests/two.cjs`, `node tests/dress.cjs`, `node tests/play.cjs`, `node tests/sled-logic.cjs`(브라우저 없는 환경의 썰매 로직 검사), `node tests/boutique.cjs`, `node tests/photo.cjs`, `node tests/hanbok.cjs`, `node tests/hairs.cjs`, `node tests/buttons.cjs`, `node tests/footprints.cjs`, `node tests/ease.cjs`, `node tests/dare.cjs`(10초 도전과 갈기 판정), `node tests/together.cjs`, `node tests/fireworks.cjs`(together와 같은 준비), `node tests/reward.cjs`(보상 카드, 선물받은 친구, 남에게 보이는 컵과 '만드는 중' 표시. `together.cjs`처럼 중계 서버 두 개와 8136이 필요), `node tests/wish.cjs`(소원 쓰기, 걸러지는 글, 동전 던지기, 두 사람이 서로 읽고 응원하기. 중계 서버 두 개와 8136이 필요), `node tests/gift.cjs`, `node tests/photobooth.cjs`, `node tests/fourcut.cjs`(포토부스 안의 인생네컷), `node tests/friends.cjs`(친구와 네컷. 9000에 PeerJS 서버가 필요), `node tests/booth-motion.mjs`, `node tests/opening.cjs full` (선물 링크로 비행기 탑승부터 의상 수령까지는 `gift`, 그 외 `skip`, `reduced`) (Playwright 필요)
