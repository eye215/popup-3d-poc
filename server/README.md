# 라네즈 딸바 마을 멀티플레이

Node 22에서 처음 설치할 때만 저장소 루트에서 `npm ci`와 `npm --prefix server ci`를 실행한다. 로컬 멀티플레이에는 루트의 `.env.local`과 기존 laneige-popup 프로젝트를 쓴다.

## 실행과 종료

저장소 루트의 터미널 두 개에서 한 줄씩 실행한다.

```sh
npm --prefix server start
LAN_IP=$(ipconfig getifaddr en0) npm --prefix server run web
```

- Mac은 http://127.0.0.1:8130/?net=1 에 접속한다. iPhone은 같은 Wi-Fi에서 두 번째 명령이 출력한 사설 IP 주소에 `?net=1`을 붙여 연다. 네트워크가 바뀌면 IP를 다시 확인하고 웹 서버를 재시작한다.
- 각자 꾸미기를 마치고 마을에 들어가면 서로 보인다. 출발 지점에서 겹쳐 보이면 조금 움직인다. `&intro=0`은 인트로를 생략한다. `?net=0`으로 접속하면 실시간 연결을 생략한다.
- `?net=1&debug=1`은 개발자 패널을 켠다. 제목을 눌러 접거나 펼치고 긴 목록은 스크롤한다. 메시지 수는 게임 메시지 기준이며 WebSocket 제어 패킷과 Ping은 제외한다. 기존 부스의 디버그 모드는 기록을 제출하지 않는다. 점수 확인에는 일반 링크를 쓴다.
- http://127.0.0.1:2567/health 와 웹 서버의 `/health`에서 채널, Room ID, 연결 수를 확인한다. 꾸미기 중인 세션도 연결 수에 포함된다.
- 각 터미널에서 Ctrl+C로 종료하거나 아래 명령을 쓴다. 스크립트는 macOS의 ps로 이 프로젝트에서 시작한 프로세스인지 검사한다. 기본값과 다른 포트로 실행했다면 종료할 때도 같은 포트를 지정한다.

```sh
npm --prefix server run stop:web
npm --prefix server stop
```

## 데이터와 설정

- `src/web.ts`는 루프백과 사설 IP에서만 정적 맵과 번들을 제공한다. `LAN_IP=off`는 루프백 전용이다. 기본 `WEB_PORT=8130`에서 입장 요청과 WS를 `127.0.0.1:2567`로 프록시한다. 실시간 서버의 기본값은 `HOST=127.0.0.1`, `PORT=2567`이다. 포트를 변경하면 웹에도 같은 PORT를 준다. 신뢰하는 LAN에서만 사용하고 외부 터널과 포트 포워딩은 열지 않는다.
- 기존 루트 `src/infra.ts`가 익명 인증, 소원, 랭킹, 게임 기록 RPC를 맡는다. 브라우저로 전달되는 DB 설정은 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_PUBLISHABLE_KEY`뿐이다. 서비스 역할 키나 DB 비밀번호를 넣지 않는다. 실시간 서버에는 Supabase 인증 세션과 UUID를 보내지 않는다. 기존 실험용 `local-db.ts`는 실행 경로에서 분리했다. 임시 DB를 생성하지 않는다.
- 추후 별도 운영 프로젝트에 `supabase/migrations`를 시간순으로 적용하고 빌드 환경의 두 공개 설정을 변경한다. 같은 개발 DB의 마이그레이션을 중복 적용하거나 초기화하지 않는다.
- 별도 WS/WSS 엔드포인트를 시험하려면 LAN 웹 실행 시 `ROOM_URL` 또는 루트 `VITE_ROOM_URL`을 사용한다. 기본 프록시를 사용할 때는 비워 둔다. 일반 Vite 개발과 정적 빌드는 `VITE_ROOM_URL`을 지정한 경우에만 Colyseus 클라이언트를 포함한다. 이때 server 의존성도 설치해야 한다. 운영 빌드와 `NODE_ENV=production` LAN 번들에서는 멀티플레이 패널이 제거된다.

## 구조와 검사

- `village-art/ddalba/patch_network.py`가 공통 `public/village/together-7.js`와 꾸미기 코드를 이용해 `together-9.js`, `dress-33.js` 및 맵의 연결 지점을 생성한다. 원본 수정 후 루트에서 `REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh`를 실행하고 웹 서버를 재시작한다.
- `src/client.ts`가 지도 초기화 전에 connectRoom 어댑터를 등록한다. 기존 로컬 조작과 충돌 판정, pal 렌더러, 의상 리소스와 동작 보간을 사용한다. 원격 입력은 160ms 버퍼로 처리하며 큰 위치 변경은 기존 순간 이동 규칙을 따른다. 미니게임은 각자 실행하고 부스에는 활동 표시만 남긴다.
- `src/server.ts`는 단일 village Room과 ddalba3 채널을 메모리에서 유지한다. 기존 렌더러 기준으로 60개 연결까지만 허용한다. 첫 상태와 신규 입장 스냅샷에는 외형을 포함하고, 이후 바뀐 플레이어만 70ms 단위로 묶어 전송한다. `src/protocol.ts`가 좌표, 동작, 의상, 이름과 활동 범위를 검사한다. 패킷은 4KB, 메시지는 초당 32건으로 제한한다.
- 연결별 sessionId와 별도로 탭에 임의 키를 둔다. 새로고침 시 이전 연결을 교체하고 탭 복제 시 새 키를 발급한다. 소켓이 닫히면 바로 제거하고, 무응답 소켓은 서버가 3초 간격으로 확인해 약 9~12초 후 제거한다. 재접속 시 새 세션으로 입장해 마지막 상태를 다시 보낸다. 서버 장애 중에도 로컬 플레이는 유지된다.
- EC2 이전에는 TLS 종료, 허용 Origin과 입장 인증, 운영 모니터링, 부하 측정이 필요하다. 다중 채널·친구 기능·Redis·AOI 및 추가 LOD는 이번 범위 밖이다.

```sh
npm --prefix server run check
npm --prefix server run build
npm --prefix server test
npm --prefix server run test:room
TEST_LAN=$(ipconfig getifaddr en0) SHOTS="$PWD/results/multiplayer-step2" npm --prefix server run test:browser
npm run build && node scripts/check-infra.mjs
```

방 및 브라우저 검사는 별도 임시 포트에서 시작한 프로세스만 재시작하고 정리한다. 브라우저 검사는 설치된 Chrome 두 개를 사용하며 실제 개발 DB에 익명 계정을 만들고 소원과 랭킹을 읽는다. `TEST_SCORE=1`을 추가하면 일반 모드에서 한 개를 쌓고 개발 DB에 점수를 저장한다. `TEST_LAN`을 생략하면 두 브라우저 모두 루프백에 접속한다.

### GitHub Pages 공개 빌드

`main` 배포 워크플로는 저장소 Actions 변수 `VITE_SUPABASE_URL`과
`VITE_SUPABASE_PUBLISHABLE_KEY`를 사용한다. 값이 비어 있으면 마을과 로컬 게임을
열 수 있고, 소원 저장과 온라인 랭킹에는 DB 설정이 필요하다.
`VITE_ROOM_URL`은 공개 페이지 Origin을 허용하는 WSS가 준비된 뒤 지정한다.
팀 코드가 필요한 STEP 5 프리뷰 주소와 EC2의 가변 Quick Tunnel 주소를 이 변수에 넣지 않는다.
공동 테스트 DB와 실제 운영 DB의 방침은 [Supabase 안내](../supabase/README.md)에 있다.
