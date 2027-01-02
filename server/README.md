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
- http://127.0.0.1:2567/health 와 웹 서버의 `/health`에서 전체 연결 수(`players`), 채널별 번호·Room ID·연결 수·정원(`channels`)을 확인한다. 기존 `channel`/`room` 필드는 1채널이다. 꾸미기 중인 세션도 연결 수에 포함된다.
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

## 채널 분리 직접 확인 (DB 미연결, 로컬 전용)

기존 서버를 중지하지 않아도 다른 포트에서 확인할 수 있다. 저장소 루트의 터미널 두 개에서 실행한다.

```sh
CHANNEL_CAPACITY=2 PORT=2568 npm --prefix server start
PORT=2568 WEB_PORT=8132 LAN_IP=off VITE_ROOM_URL='' VITE_SUPABASE_URL='' VITE_SUPABASE_PUBLISHABLE_KEY='' npm --prefix server run web
```

1. http://127.0.0.1:8132/?net=1&debug=1&intro=0 을 새 탭으로 3개 연다. 기존 개발자 패널에서 앞의 두 탭은 채널 1, 세 번째 탭은 채널 2임을 확인한다. 각 탭에서 마을에 들어간 후 서로 다른 채널의 캐릭터가 표시되지 않는지 확인한다.
2. http://127.0.0.1:8132/health 의 `channels`에서 채널별 연결 수(2명, 1명)를 확인한다.
3. 채널 2 탭을 닫으면 해당 채널은 사라지고 1채널은 유지된다. 채널 1의 탭 하나를 닫은 뒤 새 탭은 1채널에 배정된다.
4. 테스트 후 두 터미널에서 Ctrl+C. 이 예시는 DB 공개 설정을 비워 소원/저장 검사를 하지 않는다. 운영 정원·성능 검증과는 별개다.

## 관리자 페이지에서 채널 정원 실시간 변경 (로컬 개발 전용)

채널 분리 테스트의 서버 터미널만 Ctrl+C로 중지하고 아래 명령으로 다시 실행한다. 기존 `8132` 웹 서버는 그대로 둔다. 서버 재시작은 새 관리 기능을 활성화하기 위한 최초 한 번만 필요하다.

```sh
CHANNEL_ADMIN=1 NODE_ENV=development CHANNEL_CAPACITY=2 PORT=2568 npm --prefix server start
```

- http://127.0.0.1:2568/admin/channels 에 접속하고 서버 터미널의 `Admin access code` 뒤에 출력된 임시 코드를 입력한다. 코드는 매번 서버 재시작 때 바뀌며 브라우저에는 저장하지 않는다.
- 관리자 화면에서 1~200명 정원을 입력(또는 버튼 선택) 후 **정원 적용**을 누르면 서버 재시작 없이 기존 및 신규 채널에 적용된다. 접속자와 이미 예약된 좌석은 강제 퇴장시키지 않는다. 정원에 도달하거나 초과한 채널은 새 입장만 막고 자리가 나면 다시 연다.
- 현재 마을 탭 세 개를 그대로 유지한 채 정원을 1명으로 줄이고 새 탭을 열어 분리 여부를 확인한다. 다시 4명으로 올리고 새 탭을 열어 가장 낮은 번호의 여유 채널로 배정되는지 확인한다. 기존 탭을 이동시키거나 새로고침하지 않는다.
- 페이지의 실시간 현황은 1.5초 간격으로 갱신한다. 정원 변경은 서버 메모리에만 반영되므로 프로세스 재시작 시 `CHANNEL_CAPACITY` 초기값으로 돌아간다. 관리자 화면은 루프백 직접 연결에서만 활성화하며 LAN 웹 프록시나 EC2 게이트웨이, 공개 빌드에는 제공하지 않는다. 실제 운영자 인증·권한·변경 이력 및 영속 저장과 연동은 별도 작업이다.
- 디자인: 기존 `design-system/tokens.css`, `components.css`의 `ds-panel`, `ds-cta`, 간격 및 색 토큰을 사용하고 마을 화면은 변경하지 않는다.

## 초대 링크로 채널 우선 입장 (로컬 확인)

위 채널 관리 서버와 웹 서버를 모두 재시작한다. 새 클라이언트 번들과 서버가 함께 적용되어야 한다. DB 없이 정원 2명으로 시작하는 예시:

```sh
CHANNEL_ADMIN=1 NODE_ENV=development CHANNEL_CAPACITY=2 PORT=2568 npm --prefix server start
PORT=2568 WEB_PORT=8132 LAN_IP=off VITE_ROOM_URL='' VITE_SUPABASE_URL='' VITE_SUPABASE_PUBLISHABLE_KEY='' npm --prefix server run web
```

- 일반 입장: `http://127.0.0.1:8132/?net=1&debug=1&intro=0`
- 채널 2 초대: `http://127.0.0.1:8132/?net=1&debug=1&intro=0&channel=2`
- 존재하지 않는 채널 초대: `http://127.0.0.1:8132/?net=1&debug=1&intro=0&channel=999`

1. 일반 탭 세 개를 열어 각각 1, 1, 2채널에 연결된 것을 확인한다.
2. 1채널 탭 하나를 닫은 뒤 채널 2 초대 링크를 새 탭에서 연다. 1채널에 자리가 있어도 2채널이 우선 선택되고 개발자 패널에 입장 성공이 표시된다.
3. 채널 2 초대 링크를 한 번 더 열면 2채널 정원 초과로 1채널에 자동 배정된다. 이후 존재하지 않는 999채널 초대 링크를 열면 두 채널이 모두 차 있어 3채널에 자동 배정된다.
4. 관리자 화면의 채널별 인원과 개발자 패널의 실제 채널 번호를 대조한다. 개발자 패널과 공유 버튼의 초대 링크에는 실제 채널 번호, `net=1`, 연결별 임의 초대 ID만 담긴다(디버그·개인 링크 정보 제외).

- `channel`은 공개 채널 번호에 대한 입장 선호도일 뿐, 친구 인증이나 비공개 초대권이 아니다. 번호가 폐기·재사용되면 기존 링크는 그 번호의 현재 채널을 가리킨다. 존재하지 않는 번호를 강제로 만들지 않고 기존 자동 배정으로 처리한다. 잘못된 URL 값은 일반 자동 배정으로 처리한다.
- 첫 입장 성공 후 동일 페이지의 네트워크 재연결은 기존 자동 배정 정책을 따른다. 페이지를 새로고침하면 URL의 채널 요청을 다시 평가한다.
- `POST /channels/join`은 서버가 지정 채널의 좌석을 예약하고 정원을 넘지 않도록 Colyseus에 위임한다. LAN 및 EC2/팀 프리뷰의 허용 경로도 함께 갱신했다. 실제 EC2/프리뷰 배포는 하지 않았다.
- 초대 결과는 기존 개발자 패널에서 표시한다. 올리브영 트럭 앞 기존 **친구에게 공유하기** 버튼은 현재 실제 연결된 채널 번호를 공유한다. 연결이 없으면 기존 일반 마을 주소로 공유하며, 의상 선물·쿠폰 링크는 바꾸지 않는다. 정원 초과 시에는 초대받은 사용자와 현재 연결 중인 초대자에게 안내 팝업을 표시한다. 친구와 함께 다른 채널로 이동하는 기능은 별도 단계다.

## 정원 초과 양방향 알림 직접 확인

위 두 서버를 모두 재시작한다(서버에 초대 ID 발급과 알림 전송 코드가 추가됨). 기존 탭은 새로고침한다.

1. 정원 2명인 상태에서 일반 링크 두 탭을 열어 같은 1채널에 연결한다. 첫 탭(A)에서 올리브영 트럭 앞 **친구에게 공유하기** 버튼으로 링크를 복사한다. 개발자 패널의 초대 링크도 동일한 초대 ID를 포함한다.
2. 링크를 새 탭(B)에서 연다. 1채널이 꽉 차 있으므로 2채널로 배정되고, 인트로 및 꾸미기가 끝난 뒤 B는 “친구의 채널이 가득 찼어요”, A는 “친구가 다른 채널에 입장했어요” 팝업을 확인한다. 두 화면 모두 실제 배정된 번호를 표시한다. 같은 1채널의 다른 탭에는 알림이 오지 않는다.
3. 한번 더 복사 링크를 새 탭(C)에서 열어 두 번째 알림을 확인한다. A에서 확인 버튼을 누르기 전 두 번째 알림이 도착하면 차례로 표시한다. 실제 다른 탭마다 별도 알림이고 같은 탭의 새로고침은 중복 통지하지 않는다.
4. 여유가 있는 채널로 초대하면 정원 초과 팝업 없이 정상 입장한다. `channel`만 있고 유효한 `invite`가 없는 이전 링크는 초대받은 사용자에게만 정원 초과를 안내한다.

- 초대 ID는 무작위 연결별 ID로 인증 수단이 아니며, 초대자가 연결된 동안만 유효하다. 초대자가 연결이 끊기면 기존 링크는 채널 우선 입장 기능만 유지한다. 초대자에게 이름, UUID, 위치 등 개인 식별 정보는 전달하지 않는다. 오프라인 알림, 영속 저장, 서버 간 초대 관리, 친구 이동은 이번 범위 밖이다. 남용 방지를 위해 연결당 서로 다른 초대받은 탭 최대 256개 알림을 유지한다.
- 실제 좌석을 소비한 접속에 대해서만 초대자에게 알림을 보낸다. 좌석 예약만 하거나 임의 ID를 전송하는 것으로는 알림을 발생시킬 수 없다. `POST /channels/join`의 선택적 `invite` 값 외 새 공개 API는 없다.
- 디자인: 확인된 `ds-panel ds-modal`, 유리 배경, `ds-cta`, 기존 간격·색·글자 토큰을 사용한다. 인트로/꾸미기/미니게임 중에는 대기하고 가능한 시점에 한 개씩 표시한다.
- 브라우저 자동 검사: `cd server && node tests/channel-share.cjs` (실제 DB 연결 없음, Chrome 필요).

## 구조와 검사

- `village-art/ddalba/patch_network.py`가 공통 `public/village/together-7.js`와 꾸미기 코드를 이용해 `together-9.js`, `dress-33.js` 및 맵의 연결 지점을 생성한다. 원본 수정 후 루트에서 `REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh`를 실행하고 웹 서버를 재시작한다.
- `src/client.ts`가 지도 초기화 전에 connectRoom 어댑터를 등록한다. 기존 로컬 조작과 충돌 판정, pal 렌더러, 의상 리소스와 동작 보간을 사용한다. 원격 입력은 160ms 버퍼로 처리하며 큰 위치 변경은 기존 순간 이동 규칙을 따른다. 미니게임은 각자 실행하고 부스에는 활동 표시만 남긴다.
- `src/server.ts`와 `src/village.ts`는 단일 Colyseus 프로세스에서 여러 village Room을 운영한다. 채널별 기본값은 기존 렌더러 기준 60개 연결이며 `CHANNEL_CAPACITY=1~200`의 정수로 설정한다. 200명은 성능 검증 완료 수치가 아니다. Colyseus는 예약 좌석도 정원에 포함한다. 채널 번호는 서버에서 지정하고, 가장 낮은 번호의 입장 가능한 채널에 자동 배정한다. 정원 초과 시 신규 Room을 생성하며, 1채널은 항상 유지하고 그 외 채널은 연결과 예약 좌석이 모두 없어지면 폐기한다. 비어 폐기된 번호는 재사용하고 기존 채널 번호는 변하지 않는다. 첫 상태와 신규 입장 스냅샷에는 외형을 포함하고, 이후 바뀐 플레이어만 70ms 단위로 묶어 전송한다. `src/protocol.ts`가 좌표, 동작, 의상, 이름과 활동 범위를 검사한다. 패킷은 4KB, 메시지는 초당 32건으로 제한한다.
- 연결별 sessionId와 별도로 탭에 임의 키를 둔다. 새로고침 시 이전 연결을 교체하고 탭 복제 시 새 키를 발급한다. 소켓이 닫히면 바로 제거하고, 무응답 소켓은 서버가 3초 간격으로 확인해 약 9~12초 후 제거한다. 재접속 시 자동 배정으로 새 세션에 입장해 마지막 상태를 다시 보낸다. 채널이 바뀔 수 있으며 같은 탭의 이전 세션은 다른 채널에 있어도 교체한다. 서버 장애 중에도 로컬 플레이는 유지된다.
- EC2 이전에는 TLS 종료, 허용 Origin과 입장 인증, 운영 모니터링, 부하 측정이 필요하다. 친구 초대 UI·채널 직접 이동·Redis 및 서버 간 글로벌 채널 관리·AOI·추가 LOD는 이번 범위 밖이다. 배포할 때는 서버, LAN 프록시, EC2 gateway, 개발 프리뷰 Pages/Router와 클라이언트 번들의 `/matchmake/joinOrCreate/village` 및 `POST /channels/join` 허용을 함께 반영한다. 이전 `join/village` 경로는 기존 클라이언트 호환용으로 남긴다.

```sh
npm --prefix server run check
npm --prefix server run build
npm --prefix server test
npm --prefix server run test:room
TEST_LAN=$(ipconfig getifaddr en0) SHOTS="$PWD/results/multiplayer-step2" npm --prefix server run test:browser
npm run build && node scripts/check-infra.mjs
```

방 및 브라우저 검사는 별도 임시 포트에서 시작한 프로세스만 재시작하고 정리한다. 브라우저 검사는 설치된 Chrome 두 개를 사용하며 실제 개발 DB에 익명 계정을 만들고 소원과 랭킹을 읽는다. `TEST_SCORE=1`을 추가하면 일반 모드에서 한 개를 쌓고 개발 DB에 점수를 저장한다. `TEST_LAN`을 생략하면 두 브라우저 모두 루프백에 접속한다.

### Cloudflare 팀 프리뷰 정식 터널

팀 프리뷰 주소는 `multiplayer-dev.laneige-popup.pages.dev`다. Pages가 팀 코드를 확인하고 기존 라우터로 입장·WebSocket 요청을 보낸다. 라우터의 `TEAM_GATEWAY` Workers VPC 서비스 바인딩은 관리형 Cloudflare Tunnel을 통해 EC2 사설 IPv4의 2569 포트에 연결한다. 외부 도메인과 EC2 인바운드 방화벽 변경은 필요 없다.

- EC2에서 `laneige-team-tunnel.service`를 활성화한다. `/etc/laneige/team-tunnel.token`은 root만 읽을 수 있도록 관리하고 systemd `LoadCredential`로 전달한다. 게이트웨이의 systemd 설정에 `GATEWAY_PRIVATE_HOST`로 해당 EC2의 사설 IPv4를 지정한다. 사설 리스너는 기존 팀 프리뷰 Origin과 라우터 서명을 확인한다. 기존 루프백 리스너는 LAN 개발용으로 사용할 수 있다.
- 원격 계정의 VPC 서비스 ID를 사용해 `server/.run/named-router.toml`을 준비한다. `server/dev/preview/wrangler.toml`을 복사하고 `main`을 `../dev/preview/router.mjs`로 변경한 뒤 `[[vpc_services]]` 항목에 `binding = "TEAM_GATEWAY"`와 `service_id`를 지정한다. `wrangler deploy --config server/.run/named-router.toml --keep-vars`로 기존 팀 코드 검증 설정을 이어받는다.
- 바인딩이 있는 라우터는 항상 사설 경로를 사용한다. 기존 Quick Tunnel 등록 정보는 바인딩을 제거하고 이전 구성을 배포할 때만 팀 프리뷰 라우팅에 사용된다. 배포 직후 팀 프리뷰 `/health`, 실제 WSS 방 입장, 사설 리스너의 미서명 요청 거절을 확인한다.

### GitHub Pages 공개 빌드

`main` 배포 워크플로는 저장소 Actions 변수 `VITE_SUPABASE_URL`과
`VITE_SUPABASE_PUBLISHABLE_KEY`를 사용한다. 값이 비어 있으면 마을과 로컬 게임을
열 수 있고, 소원 저장과 온라인 랭킹에는 DB 설정이 필요하다.
`VITE_ROOM_URL`은 공개 페이지 Origin을 허용하는 WSS가 준비된 뒤 지정한다.
팀 코드가 필요한 STEP 5 프리뷰 주소와 EC2의 가변 Quick Tunnel 주소를 이 변수에 넣지 않는다.
공동 테스트 DB와 실제 운영 DB의 방침은 [Supabase 안내](../supabase/README.md)에 있다.
