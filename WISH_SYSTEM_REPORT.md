# STEP 3 · 라네즈 분수 소원 시스템

2026-12-27 KST · eye215/popup-3d-poc · backend

[팝업사이트](https://laneige-popup.pages.dev/) · [개발자 테스트](https://laneige-popup.pages.dev/?infra=1&intro=0) · [이번 배포본](https://b253247d.laneige-popup.pages.dev/) · [Supabase 소원 테이블](https://supabase.com/dashboard/project/bqciotctfuduyiekbkdm/editor/17678)

## 결과

실제 Cloudflare 프로덕션 주소에서 Chromium으로 쓴 소원을 WebKit에서 읽었다. 새로고침과 브라우저 재시작 후에도 같은 UUID로 기존 소원과 색상이 복원됐다. 두 번째 방문자가 더 최근에 쓴 글이 있어도 내 소원이 맨 위에 표시됐다. 삭제 없이 교체, 본인 삭제, 재등록도 확인했다.

Supabase에서 소원과 제한 기록을 직접 SQL로 대조했다. **테스트 소원 16건(교체·삭제 이력 포함)과 쓰기 제한 기록 4건을 제거했고, 이번 테스트 계정의 잔여 기록은 각각 0건이다.** 기존 방문자 데이터 및 Auth 계정은 삭제하지 않았다. Dashboard 화면을 직접 조작하거나 iPhone 실기기를 시험하지는 않았다.

## 직접 확인하기

1. Mac에서 [기본 주소](https://laneige-popup.pages.dev/)로 들어가 꾸미기를 마치고 분수 앞으로 이동한다. **소원 빌고 동전 던지기**를 눌러 짧은 글과 메모지 색을 정한다. 길게 눌렀다 놓고 저장 완료 안내를 기다린다.
2. **소원 보기**에서 내 소원이 첫 카드인지 확인한다. 페이지를 새로고침하거나 같은 브라우저로 다시 들어간다. [테스트 패널](https://laneige-popup.pages.dev/?infra=1&intro=0)에서 UUID, 익명 인증, 소원 DB 연결, 내 소원 등록 여부와 내용, 다른 공개 글 건수를 확인한다. 패널 제목을 누르면 접힌다. 소원 화면을 열면 접힌 패널은 잠시 숨는다.
3. iPhone의 다른 브라우저 세션에서 **같은 기본 주소**를 열고 분수에서 소원 보기를 누른다. 새 글을 올린 뒤 다른 기기에서는 목록을 닫았다가 다시 연다. 실시간 구독은 사용하지 않는다.
4. Supabase 계정으로 [Table Editor](https://supabase.com/dashboard/project/bqciotctfuduyiekbkdm/editor/17678)에 로그인해 `public.wishes`를 선택한다. `campaign_id = laneige-popup`, `author_id = 패널 UUID`, `deleted_at IS NULL`로 필터링한다. 활성 소원은 최대 한 줄이다. 공개 피드와 같은 범위는 `visibility = public`까지 설정한다. `body`, `color`, `created_at`을 대조한다.
5. 새 글을 던지면 기존 행에 종료 시각이 기록되고 새 UUID의 행 하나가 활성화된다. 지우면 활성 행이 사라진다. 이력을 보려면 `deleted_at` 필터만 해제한다. 데이터 확인을 마친 뒤 작성자 본인의 화면에서 삭제할 수 있다.

테스트 패널의 **소원 데이터 새로고침**은 읽기 요청이다. **연결 재시도**는 인증을 다시 확인한다. 최근 등록·교체·삭제 결과는 현재 페이지에서 수행한 작업만 표시하므로 새로고침하면 초기화된다. 패널은 테스트 모드이며 관리자 인증 수단이 아니다. JWT, 갱신 토큰, 다른 사람의 UUID, 관리용 조작을 제공하지 않는다.

## 기존 기획과 변경 사항

STEP 1 보고서 5개와 INFRA_SETUP_REPORT.md, 생성 원본 및 실제 맵을 함께 검토했다. STEP 2까지 소원은 탭 메모리에만 있었다. 과거 MQTT는 3바이트 임시 ID `i`, 닉네임 `n`, 글 `w`, 색 `c`, 시각 `t`, 반응 `v`를 공유했다. 소원 자체를 localStorage에 저장하는 경로는 없었다. 이번에는 기존 Supabase Auth 세션을 그대로 이용한다. 소원 정보는 DB에서 읽고 입력 초안은 현재 화면의 메모리에만 둔다.

| 기획 | 적용 |
| --- | --- |
| 캠페인별 1인 1소원 | 인증 UUID별 한 칸. 새로 쓰면 기존 글을 닫고 새 ID로 교체한다. 본인이 삭제한 뒤 다시 등록할 수 있다. |
| 동전 | 분수 버튼, 작성지, 6색, 유도 문구, 누르고 놓는 힘 조절과 기존 포물선을 유지했다. 힘 0.70~0.86은 상단 크림 그릇, 그 외는 아래 물에 들어간다. 상단 14개·하단 9개의 물방울 및 기존 반짝임 수식을 유지했다. 힘에 따른 등록 실패가 없다. |
| 피드 | 본인 카드를 분리해 최상단에 고정하고 나머지는 서버 생성 시각·ID 내림차순으로 30개씩 읽는다. 더 보기로 다음 페이지를 요청한다. 기존 정렬은 경과 초에 반응당 40초를 더했다. 이번에는 반응이 없어 최신순만 쓴다. |
| 보상·반응 | 의상이나 쿠폰을 지급하지 않는다. 기존 응원 3종과 신고 버튼은 비활성 상태로 두고 준비 중임을 알린다. 댓글·신고·알림·운영자·랭킹은 구현하지 않았다. |
| 싱글플레이 | Auth와 소원 요청이 실패해도 개인 콘텐츠가 열린다. 공개 MQTT 재연결, AWS, Colyseus는 없다. |

## DB 및 권한

서울 `ap-northeast-2`의 `laneige-popup` 프로젝트 `bqciotctfuduyiekbkdm`에서 PostgreSQL 17.12를 확인했다. 적용 전 public 테이블과 원격 마이그레이션 이력이 비어 있었고 기존 `rls_auto_enable` 함수는 유지했다. [20261227112500_wish_board.sql](supabase/migrations/20261227112500_wish_board.sql) 한 건만 dry-run 후 승인 범위에서 적용했다. `supabase migration list`에서 로컬과 원격 버전이 일치했다. Vault, 시드, 역할 설정, 기존 프로젝트 설정은 변경하지 않았다.

| public.wishes 컬럼 | 역할 |
| --- | --- |
| id, author_id | 서버 발급 소원 UUID 기본 키, auth.users를 참조하는 작성자 UUID |
| campaign_id | 서버 함수가 이번 캠페인 값인 laneige-popup으로 고정 |
| nickname, body | 저장 시점의 표시명 1~10자와 소원 1~20자. 재접속 시 캐릭터의 임의 닉네임이 달라져도 기존 글의 표시명은 유지 |
| color | 0 노랑, 1 분홍, 2 연두, 3 하늘, 4 보라, 5 살구 |
| visibility | public 또는 hidden. 일반 클라이언트가 직접 지정할 수 없다. |
| created_at, updated_at, deleted_at | 서버가 기록하는 시간대 포함 시각. deleted_at은 교체·삭제로 비활성화된 시점이며 활성 글은 NULL |

- `wishes_one_active`는 삭제 시각이 없는 행에만 적용하는 작성자·캠페인 고유 인덱스다. 숨긴 글도 한 칸을 차지한다. `wishes_feed`는 활성 공개 행에 대해 캠페인·생성 시각·ID 순서로 페이지를 조회한다.
- `wish_private.writers`는 작성자·캠페인 복합 기본 키와 최근 성공한 변경 시각 배열을 저장한다. 쓰기마다 60초가 지난 항목을 제외한다. 한도는 60초에 최대 10회이며 등록·교체는 9회까지 허용해 마지막 자리를 삭제에 남긴다. 실패한 트랜잭션은 횟수에 포함되지 않는다. 잘못된 요청 자체와 여러 계정 사용까지 차단하는 네트워크 제한은 아니다.
- **두 테이블은 RLS를 활성화하고 일반 역할 정책을 두지 않아 기본 거부한다.** anon과 authenticated의 테이블 권한도 회수했다. 직접 SELECT, INSERT, UPDATE, DELETE 및 임의 공개 상태 변경은 허용하지 않는다.
- 외부에는 `public.wish_board`, `public.wish_save`, `public.wish_delete` 세 가지 invoker RPC만 추가했다. 내부 함수는 별도 스키마에서 search_path를 비우고 필요한 객체를 명시한다. 조회와 변경의 definer 함수는 각자 필요한 역할에만 실행 권한을 준다. [Supabase 함수 권한](https://supabase.com/docs/guides/database/functions)과 [RLS 기본 동작](https://supabase.com/docs/guides/database/postgres/row-level-security)을 따른다.
- 공개 조회는 anon과 authenticated에 허용한다. 공개 항목은 id, nickname, body, color, created_at만 보낸다. 숨김·삭제·교체된 항목은 공개되지 않는다. 숨긴 소원 작성자에게는 별도 본인 영역에서 ID와 숨김 여부만 알려 삭제할 수 있게 한다.
- 변경은 authenticated 역할 중 `auth.uid()`가 있고 서명된 JWT의 `is_anonymous`가 true인 세션으로 제한한다. 작성자, 캠페인, 공개 상태, 시간은 클라이언트 인자가 아니다. [Supabase 익명 인증](https://supabase.com/docs/guides/auth/auth-anonymous)의 사용자와 비인증 anon 역할을 구분한다.

## 등록과 오류 처리

1. 소원 쓰기·보기를 열 때 세션을 확인하고 내 글과 공개 피드를 한 스냅샷으로 가져온다. 테스트 모드에서도 조회한다. 동시 조회는 한 요청으로 합친다.
2. 소원과 닉네임은 NFC 정규화, 공백 정리, 기존 허용 문자, 길이, 금칙어 및 사칭 검사를 거친다. 닉네임은 숫자 5개 이상을 막고 소원은 숫자 7개 이상을 막는다. 기존 예외인 ‘자지 않기’ 같은 표현과 이모지를 보존했다. 승인된 공백 분리 연락처·도메인·ID·비가시 문자 단독 입력 차단을 추가했다. 화면은 textContent로 그린다.
3. 동전이 물에 닿으면 저장 중 안내를 표시하고 기존 소원 ID 또는 null과 입력값을 전송한다. 서버도 동일한 필터와 색 범위를 검사한다. 본인·캠페인별 쓰기 행을 잠근 뒤 현재 ID가 요청 당시와 일치하는지 확인한다. 오래된 탭이나 중복 요청은 새 글을 덮어쓸 수 없다.
4. 현재 글 종료와 새 글 INSERT는 한 트랜잭션이다. INSERT가 실패하면 기존 글과 쓰기 횟수 변경도 롤백한다. 삭제는 본인 활성 ID가 일치할 때만 수행한다. 응답에서 동작과 ID를 확인한 뒤 완료를 표시한다.
5. 저장 실패나 응답 단절 시 완료로 표시하지 않고 초안과 색을 유지한다. **다시 불러오기**로 현재 글을 확인한 뒤 다시 던질 수 있다. 응답이 끊기면 서버에 이미 반영됐을 가능성이 있으므로 자동으로 재등록하지 않는다. 저장 성공 후 목록 갱신만 실패한 경우도 구분한다.

## 검증 기록

| 범위 | 결과 |
| --- | --- |
| 로컬 DB | 격리한 PGlite에서 실제 Migration 실행. 비인증 및 일반 회원 거부, 숨김·삭제 제외, 소유권, 강제 INSERT 실패 후 원본 롤백, 오래된 ID 차단, 쓰기 한도 및 시간 경과, 33건 페이지 경계 검사 통과 |
| 원격 DB | RLS와 테이블 권한, 실행 역할, 인덱스 3개(기본 키 포함) 확인. 동시 최초 등록 2건 중 1건 성공·1건 충돌, 활성 글 1건. 9번째 쓰기 이후 추가 등록 거부, 삭제 허용, 10건 이후 재등록 제한 확인 |
| 원격 API 보안 | 비인증 쓰기와 테이블 직접 CRUD는 42501, 위조 작성자 인자는 PGRST202, 타인 글 교체·삭제는 wish_conflict. 본인 글과 공개 반환 필드 대조. 본문 공백·초과 길이·금칙어·전화번호·주소·아이디·스크립트·비가시 문자·부적절한 닉네임·색상 거부 및 기존 글 유지 확인 |
| 로컬·배포 UI | 실제 익명 인증과 소원 RPC로 문구·색상 저장, 새로고침·프로세스 재시작, 약한 힘과 상단 착지, 요청 중 표시, 저장 요청 차단 시 초안·원본 유지, 교체, 공개 피드의 이전 글 제거, 삭제·재등록·재삭제 확인 |
| 다른 브라우저 | 별도 WebKit UUID로 Chromium의 글 조회, 응원·신고 비활성, WebKit에서 새 글 작성 후 Chromium에서 본인 글 최상단 확인 |
| 기존 맵 회귀 | HTTPS 기본 주소에서 인트로 시작과 건너뛰기, 비행기 도착·꾸미기 진입, 한글 이름이 포함된 선물 링크 개봉·착용 확인. 이전 맵의 WE.live는 false, setupRelay는 정의되지 않았다. 브라우저 검사 중 공개 MQTT 요청과 WebSocket 연결 0건 |
| 전체 장애 | 배포 사이트에서 Supabase 호스트 요청 차단. 인증·소원 DB 실패 표시, 꾸미기·방향키 이동·사진 화면 정상. 차단 해제 후 재시도와 데이터 새로고침으로 동일 UUID 및 DB 연결 복구 |
| 배포 자산 | Node 22.17.1, npm run build 성공. dist 310개, 106,795,417바이트, 최대 14,754,812바이트. 공개 키·금지 문자열·파일 경로 검사 통과. HTTPS에서 JS·CSS·모델·텍스처 등 289개가 로컬과 바이트 일치. 포토부스 iframe의 photoRenderer와 createStage 초기화 및 booth-motion 검사 통과 |
| 데이터 정리 | 개발 테스트 익명 계정 5개를 사용했다. 이 중 4개가 저장했다. 해당 UUID, 캠페인, ‘기능점검 ’ 접두사로 대상을 확인한 뒤 16개 소원 이력과 4개 제한 기록만 정리했다. 재조회 결과 0건. 실제 방문자 데이터는 정리 대상에서 제외했다. |

## 변경 파일과 재현

STEP 2는 승인된 로컬 커밋 `4eadcc6`으로 분리했다. STEP 3은 미커밋 상태다. push는 수행하지 않았다. 원격 main은 확인 당시 `691ec59`였으며 병합하지 않았다. 로컬 main과 GitHub Pages 워크플로는 변경하지 않았다.

- `supabase/migrations/20261227112500_wish_board.sql`에 신규 스키마·테이블과 서버 RPC를 작성했다. 기존 미추적 `supabase/config.jsonc`, README, .gitignore, CLI 연결 설정은 그대로 뒀다.
- `src/anonymous.ts`, `src/wishes.ts`, `src/infra.ts`가 인증 공유, RPC 연결 및 패널을 담당한다.
- `village-art/ddalba/wish.js`, `patch21.py`, `build.sh`, `README.md`가 원본과 빌드 경로다. 생성한 `public/village-ddalba/index.html`과 `wish-3.js`가 기존 wish-2.js를 대체한다. 해당 폴더 README도 갱신했다.
- `scripts/check-infra.mjs`, `scripts/tests/wish-db.mjs`, `WISH_SYSTEM_REPORT.md`에 빌드 일치 검사, 독립 DB 테스트, 결과를 남겼다.

이번 배포는 Wrangler Direct Upload, 프로젝트 `laneige-popup`, 프로덕션 브랜치 `backend`다. 빌드 시각은 `2026-12-27T11:32:24.898Z`이고 SDK 번들은 `infra-DvJaIrsx.js`다. 환경변수는 STEP 2의 로컬 공개 설정 그대로다. 아래 로컬 테스트는 원격 DB나 사용자 계정에 접근하지 않는다.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" --no-audit --no-fund @electric-sql/pglite@0.3.16
NODE_PATH="$tools_dir/node_modules" node scripts/tests/wish-db.mjs
REUSE_VILLAGE_MESH=1 bash village-art/ddalba/build.sh
npm run build
node scripts/check-infra.mjs
```

## 남은 정책과 한계

- 한 사람의 기준은 한 익명 Auth UUID다. 다른 기기·프로필·도메인, 저장소 삭제, 비공개 모드에서는 새 사용자일 수 있다. 이전 세션을 잃으면 해당 글을 직접 지울 수 없다. 계정 복구와 삭제 요청 절차는 공개 운영 전 결정해야 한다.
- 글은 교체·삭제 시 공개 목록에서 제외하고 종료 시간을 보관한다. 영구 보관이나 파기 주기는 정하지 않았다. 익명 계정 정리 시 참조하는 글 처리 정책도 필요하다. 필터는 패턴 기반이라 오탐과 미탐 가능성이 있다. 기존 Auth 가입 제한과 CAPTCHA 설정은 변경하지 않았다.
- 다음 단계에서는 새 소원 ID와 응원자 ID의 조합을 유일하게 두고 같은 종류 재선택 시 취소, 다른 종류면 변경한다. 신고에는 소원 ID와 신고자 ID별 유일성을 적용하고 3명 누적 시 숨김을 원자적으로 처리한다. 작성자 알림, 운영자 확인·복구 권한 및 기록은 별도 설계한다. **교체된 글에 대한 응원·신고 이력의 보존·파기·복구 정책은 미정**이다. 현재 새 ID에 이전 이력을 연결하지 않는다.
- 모바일 실기기 성능, 실카메라 촬영, 전체 콘텐츠 및 대규모 부하 검증은 하지 않았다. 현재 응원·신고가 동작하지 않으므로 대외 홍보 전 공개 글 대응 체계를 마련해야 한다.
