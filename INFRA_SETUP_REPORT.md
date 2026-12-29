# 라네즈 3D 팝업 인프라 구축 결과

2026-12-27 KST · STEP 2 · `eye215/popup-3d-poc` · `backend`

## 접속 주소와 결과

| 용도 | 주소 |
| --- | --- |
| Mac·iPhone 기본 접속 | [라네즈 3D 팝업](https://laneige-popup.pages.dev/) |
| 인트로를 건너뛰고 인증 확인 | [연결 테스트](https://laneige-popup.pages.dev/?infra=1&intro=0) |
| 이번 배포 고유 주소 | [78ef5265 배포본](https://78ef5265.laneige-popup.pages.dev/) |
| Supabase 사용자 대조 | [Authentication → Users](https://supabase.com/dashboard/project/bqciotctfuduyiekbkdm/auth/users) |

**기본 주소에서 익명 가입, 실제 Auth 서버 조회, 동일 브라우저의 UUID 복원, 다른 브라우저의 별도 UUID 발급을 확인했다.** Mac에서 Playwright의 Chromium과 WebKit으로 검사했다. iPhone 실기기는 미검증이다. 배포 직후 일부 정적 파일에서 HTTP 522가 있었고, 이후 재검사한 런타임 자산 289개 전체가 빌드와 일치했다.

- 로그인한 단일 Cloudflare 계정에서 동명 프로젝트가 없음을 확인한 뒤, 승인받아 Pages 전용 `laneige-popup`을 새로 만들었다. Git provider는 No, Wrangler 배포 목록에서 Production 브랜치는 `backend`다.
- 빌드 버전은 `2026-12-27T11:01:58.147Z`(UTC), 진입 번들은 `assets/infra-BbJ74NLN.js`다. 커밋하지 않은 작업 트리에서 만든 배포이며 Git의 `be8dcde`만 체크아웃하면 이번 변경은 없다.
- 분석 보고서 5개(PROJECT_ANALYSIS, FEATURE_STATUS, BACKEND_ANALYSIS, DEPLOYMENT_ANALYSIS, DEVELOPMENT_PLAN)는 모두 `be8dcde` 기준이다. 시작 시 backend의 추적 소스와 차이가 없고 기존 미추적 `supabase/`가 있었다. 원격 main은 조회 시 `691ec59`로 82개 파일 차이(머리·의상·맵 패치 등)가 있어 병합하지 않았다.
- 로컬 main, GitHub Pages 워크플로, 기존 Cloudflare 프로젝트, 미추적 Supabase 구성은 그대로다. 커밋·푸시, 유료 플랜 전환, AWS 생성, DB 테이블·RLS·마이그레이션·Edge Function 생성과 원격 Auth 설정 변경은 하지 않았다.

## 구조와 설정

```text
backend 작업 트리 → Node 22 + Vite → dist → Wrangler Direct Upload → Cloudflare Pages
                                                                     ↓ HTTPS
브라우저 ── 3D 맵 · 인트로 · 포토부스 · 개인 콘텐츠
         └─ 별도 SDK 번들 → Supabase Auth (서울) → 브라우저별 세션
```

Supabase CLI 3.8.0에서 연결된 `laneige-popup`은 `bqciotctfuduyiekbkdm`, `ap-northeast-2`, ACTIVE_HEALTHY였다. 원격 익명 로그인이 켜져 있고 일반 가입도 허용된다. 기존 로컬 `supabase/config.jsonc`의 익명 로그인 값은 false다. 원격과 다르므로 그대로 push하지 않는다.

실제 설정은 Git에서 제외되는 루트 `.env.local`에 둔다. 새 환경에서만 `.env.example`을 복사하고 [프로젝트 API Keys](https://supabase.com/dashboard/project/bqciotctfuduyiekbkdm/settings/api-keys)의 Publishable Key를 입력한다. 기존 파일을 덮어쓰지 않는다.

```dotenv
VITE_SUPABASE_URL=https://bqciotctfuduyiekbkdm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<sb_publishable_로 시작하는 공개 키>
```

두 값은 브라우저에 공개된다. 변경 후에는 재빌드·재배포한다. Vite 설정에서 다른 프로젝트 주소 또는 공개 키 형식에 맞지 않는 값은 거부한다. 설정 누락 시 맵은 열리고 인증은 실패로 표시된다. 배포 전 검사는 누락된 설정을 거부한다. 로컬 CLI 인증, 비밀번호, Secret Key, Service Role 및 JWT는 넣지 않는다.

- 개발 서버는 정적 맵에 별도 모듈을 연결한다. 배포 시에는 Vite가 `base: './'`와 루트 문서의 `<base href="./village-ddalba/">`를 유지하고 해시가 붙은 번들을 주입한다. 하위 주소의 최상위 방문은 쿼리·해시를 유지해 루트로 이동한다. 포토부스의 `#studio` iframe에는 SDK가 들어가지 않는다.
- 세션이 있으면 복원하고 없을 때만 익명 가입한다. SDK의 세션 영속화와 자동 갱신을 켰다. `getUser()`의 실제 응답을 확인한 후에만 연결됨으로 표시한다. 세션과 토큰을 캐릭터·닉네임·선물 링크에 전달하지 않는다.
- 같은 페이지의 요청은 하나의 Promise로 합친다. Web Locks 지원 환경에서는 다른 탭이 가입을 끝낸 뒤 저장소를 재확인한다. 미지원 브라우저는 탭 사이 동시 가입을 완전히 막을 수 없다. 네트워크 복귀 또는 패널에서 재시도할 수 있다. 인증은 맵 로딩을 기다리게 하지 않는다.
- `?infra=1`을 붙인 최상위 맵에서만 패널이 열린다. 제목을 누르면 접힌다. 호스트·빌드 시각·Supabase 상태·Auth HTTP 응답·인증 유형·UUID·세션·공개 MQTT 비활성화·마지막 확인·오류를 표시한다. MQTT 표시는 빌드 정책이며 네트워크 감시기는 아니다. 재시도는 세션이 없으면 익명 로그인을 수행한다. 일반 링크에는 패널이 없지만 URL을 아는 사람은 자기 상태를 볼 수 있다. 관리 권한이나 임의 데이터 쓰기는 제공하지 않는다.

## 실제 검사

| 항목 | 관찰 결과 |
| --- | --- |
| 설치 및 로컬 | Node 22.17.1, npm 10.9.2, 기존 lockfile로 npm ci와 변경 전 빌드 성공. SDK 2.121.0 추가 후 빌드·개발 서버 확인. 390×844 꾸미기, 이동, 사진 화면, 소원 작성·던지기 확인 |
| 인증 요청 | 로컬 Chromium 1명, 배포 Chromium 1명, 배포 WebKit 1명의 개발 테스트 가입. 각 signup과 user가 HTTP 200. 대량 가입 없음 |
| 세션 복원 | 배포 Chromium의 같은 탭 새로고침과 브라우저 프로세스 종료 후 같은 프로필 재실행에서 동일 UUID를 비교했다. 재가입 요청 없이 user 200. 별도 WebKit에서 다른 UUID 확인 |
| 자동 갱신 | 로컬과 배포 Chromium의 테스트 페이지에서만 시계를 한 시간 앞당겨 만료 조건을 모의했다. SDK의 실제 token, user 요청 모두 200과 동일 UUID 확인. 실제 한 시간 연속 사용은 미검증 |
| 중복 방지 | 로컬 모의 Auth 응답으로 두 탭을 동시에 열어 탭마다 재시도 이벤트 8회를 보냈다. 가입 1건, 사용자 확인 2건. 운영 부하 시험은 하지 않았다 |
| 기본 HTTPS 및 개인 기능 | 인트로 iframe 재생 시작, 건너뛰기, 비행기 도착 후 꾸미기 진입 확인. 피부색 변경, 방향키 이동으로 좌표 변화, 사진 화면, 소원·동전 확인. 기본 URL에는 패널 없음 |
| 장애 시 | 배포 Chromium에서 Supabase 호스트 요청을 차단했다. 응답 없음·인증 실패가 표시됐고 꾸미기·이동·사진·소원 연출이 동작했다. 차단 해제 후 재시도로 user 200과 기존 UUID 복원 |
| 선물·포토부스 | `/gift/?k=…&name=…&intro=0`에서 한글 이름을 유지해 이동, 키트 열기·착용·수령 안내 확인. `/jjim/photobooth/`의 createStage와 `/village-ddalba/index.html?intro=0#studio`의 photoRenderer 초기화 확인. iframe 가입 요청 없음. 기존 booth-motion 검사 통과. 실카메라 촬영·공유는 미검증 |
| 자산 | 업로드 310개, 106,791,466바이트. 최대 vision_wasm_internal.wasm 14,754,812바이트(14.07MiB). 재검사에서 JS·MJS·CSS·WASM·BIN·GLB·텍스처·폰트·인식 모델 등 289개를 로컬과 HTTPS 모두 바이트 비교 통과. 나머지 HTML·문서는 주요 경로 위주 검사 |
| 공개 중계 | 현재 맵·이전 맵·소원과 인증 장애 시 네트워크 관찰에서 공개 브로커 요청 및 소켓 0건. `/village/?old&intro=0`은 WE.live가 false, setupRelay 미정의. 정적 검사도 통과 |
| 비밀 정보 | dist에 .env, Git, Supabase CLI 구성, village-art 원본 없음. 알려진 비밀 키·JWT·접속 문자열 형식 검사 통과. SDK에 있는 `sb_secret_` 단독 접두사는 키 종류 판별 문자열이다. 실제 키 값은 없다 |

### 공개 중계 비활성화

기존 MQTT 클라이언트는 `village-art/legacy/relay-2.js.txt`에 보관하고 배포에서 제외했다. 두 맵의 Claude room·공개 중계 자동 선택, 소원 연결, 폭죽의 전역 중계 후킹을 제거했다. EMQX와 HiveMQ로의 재접속·대체 경로가 없다. 캐릭터 보간과 렌더링은 유지했다. 나중에 명시적으로 `connectRoom`을 전달하고 폭죽이 필요하면 `withFireworks`로 감싼다. 소원은 현재 화면의 메모리에만 보이며 동전 결과와 저장 불가를 안내한다. 저장·공유·랭킹은 구현하지 않았다. 기존 main에서 서비스 중인 중계 동작에는 영향이 없다.

## 재현 및 재배포

저장소 루트의 `backend`에서 실행한다. 아래 Wrangler 버전은 이번에 사용한 버전이다. 전역 설치 없이 npx를 사용했다. Direct Upload에서는 로컬에서 빌드하고 정적 결과만 보낸다.

```sh
git status --short --branch
node --version
npm ci
npm run dev -- --host 127.0.0.1 --port 5176
```

맵 원본을 변경할 때만 빌드 전에 `bash village-art/ddalba/build.sh`를 실행한다. 이번에는 macOS에서 기본 생성도 실행해 확인한 뒤, 플랫폼별 메시 수치 차이로 기존 모델이 바뀌지 않도록 스크립트만 다시 생성했다.

```sh
REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh
```

일반 재배포는 다음 순서로 진행한다. 로그인이 만료됐으면 `npx wrangler@4.147.0 login`으로 브라우저 인증을 한다. whoami와 목록에서 같은 계정 및 기존 laneige-popup임을 확인한다.

```sh
npx wrangler@4.147.0 whoami
npx wrangler@4.147.0 pages project list
test "$(git branch --show-current)" = backend &&
  npm run build &&
  node scripts/check-infra.mjs &&
  npx wrangler@4.147.0 pages deploy dist --project-name laneige-popup --branch backend --commit-dirty=true
npx wrangler@4.147.0 pages deployment list --project-name laneige-popup --environment production
```

`--commit-dirty=true`는 미커밋 빌드임을 표시한다. Git 커밋을 생성하지 않는다. 깨끗한 작업 트리에서는 생략한다. 이번 최초 생성 때 Wrangler가 Workers로 자동 위임해 실패한 뒤 Pages 전용 생성 명령 `npx wrangler@4.147.0 pages project create laneige-popup --production-branch backend --force`로 성공했다. 재배포 때 프로젝트를 다시 생성할 필요가 없다. [Cloudflare Direct Upload 안내](https://developers.cloudflare.com/pages/get-started/direct-upload/)에 따라 추후 Git 자동 연결에는 별도 새 프로젝트가 필요하다.

## 주의 사항과 비용

- 배포 직후 한 차례의 289개 검사 중 17개에서 HTTP 522가 발생했다. 브라우저에서도 일부 모델 JS 로딩이 실패했다. 같은 배포를 재검사해 289개 일치와 맵 동작을 확인했다. 원인은 확정할 수 없으며 재발 시 요청 시각·경로·CF-Ray를 기록하고 배포본 주소와 기본 도메인을 대조한다.
- 초기 Vite 탐색에서 별도 표정 데모의 import map에 있는 three를 npm 의존성으로 잘못 해석했다. Vite 탐색 대상을 SDK 진입점으로 제한했다. macOS sed 호환성, 개발용 빌드 시각 표시 및 접힌 테스트 패널의 버튼 가림도 수정했다.
- 원격 읽기 전용 설정 비교 결과 **같은 IP의 익명 가입은 시간당 30건이고 CAPTCHA는 꺼져 있다.** 공용 와이파이에서는 신규 방문자가 제한에 걸릴 수 있다. 공개 홍보 전에 예상 동시 가입 규모와 제한을 검토하고, 승인 후 Turnstile 등 남용 방지를 클라이언트와 함께 도입한다. [Supabase 익명 인증 및 계정 정리](https://supabase.com/docs/guides/auth/auth-anonymous)와 [요청 제한](https://supabase.com/docs/guides/auth/rate-limits)을 참고한다.
- [Pages 정적 요청](https://developers.cloudflare.com/pages/functions/pricing/)은 Functions를 사용하지 않아 무료다. [Pages 제한](https://developers.cloudflare.com/pages/platform/limits/)의 Free 기준 20,000개, 파일당 25MiB 이내다. Supabase는 [월간 활성 사용자](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users), DB 용량, 네트워크와 프로젝트 컴퓨트의 플랜별 사용량을 확인한다. 익명 계정은 자동 삭제되지 않는다. 실제 청구 내역이나 잔여 할당량은 확인하지 않았다. 이번에 테스트 계정은 삭제하지 않았다.
- 전체 콘텐츠 회귀, 실제 모바일 성능, 대규모 트래픽, 외부 공유 미리보기는 이번 범위 밖이다. 테스트 패널은 고객 데이터나 운영 권한을 추가할 경로로 사용하지 않는다.

## 직접 확인할 체크리스트

- [ ] Mac과 iPhone에서 [기본 주소](https://laneige-popup.pages.dev/)를 열고 인트로, 꾸미기 완료, 방향키나 조이스틱, 사진 메뉴를 확인한다.
- [ ] 같은 브라우저에서 [연결 테스트](https://laneige-popup.pages.dev/?infra=1&intro=0)를 열어 연결됨, HTTP 200, 익명 인증 완료, UUID, 공개 MQTT 비활성화를 확인한다.
- [ ] UUID를 기록하고 새로고침 후 같은 브라우저를 종료·재실행해 UUID와 기존 세션 복원을 확인한다. 다른 기기·브라우저·도메인, 비공개 모드, 사이트 데이터 삭제 후에는 달라질 수 있다.
- [ ] [Supabase Authentication → Users](https://supabase.com/dashboard/project/bqciotctfuduyiekbkdm/auth/users)에서 패널 UUID와 일치하는 행의 익명 여부 및 생성 시각을 대조한다. 이 목록의 행은 사용자가 별도로 확인할 수 있으며 이번 검증은 Auth의 실제 사용자 응답 기준이다.

## 다음 단계

1. 홍보 전 가입 한도·봇 방지·익명 계정 보관 정책과 522 재발 여부를 점검한다.
2. 소원 저장·응원·신고와 랭킹의 데이터 구조, 권한, 중복 요청 및 실패 UX를 설계한다.
3. 콘텐츠 팀과 최신 main 변경을 조율하고 생성 원본과 결과를 함께 검토한다. 이후 별도 단계에서 Colyseus 변환기와 AWS 용량·비용·부하 시험을 검토한다.
