# 딸바 스무디 빌리지

모바일 웹 기반 3D 온라인 팝업. 브라우저에서 기본 맵을 실행하며, 설정에 따라 Supabase 인증/데이터 및 Colyseus 멀티플레이를 연결합니다.

- 공통 맵: https://eye215.github.io/popup-3d-poc/
- 개발 규칙: [AGENTS.md](AGENTS.md)
- 현재 작업·미완료: [TASKS.md](TASKS.md)
- 서비스 기능 정책은 승인된 기획 및 최신 사용자 지시 기준이며, 코드 구현 상태와 구분합니다.

## 어디를 고치나

| 영역 | 원본 / 작업 경로 |
| --- | --- |
| 월드, 스무디, 꾸미기, 보상, 월드 사진 | [village-art/ddalba/](village-art/ddalba/README.md) → public/village-ddalba/ |
| 포토부스 UI·AI·친구 촬영 | [public/jjim/](public/jjim/README.md)의 photobooth/ (직접 수정하는 원본) |
| 독립 미니게임·표정·공용 렌더러 | public/jjim/minigames/, expression/, character.js |
| 용기 쌓기·제품 모델 | village-art/stack-game/, [village-art/lip-mask/](village-art/lip-mask/README.md) |
| UI 공통 토큰·3D 외형 | [design-system/](design-system/README.md) |
| A/B 성능 실험 / 공통 리그 | [avatar-ab/](avatar-ab/README.md), [chibi-avatar-rig/](chibi-avatar-rig/README.md) |
| 인증·데이터·멀티플레이 | src/, [server/](server/README.md), [supabase/](supabase/README.md) |
| 공개 파일·공유 의존성 | [public/README.md](public/README.md) |
| 검사 및 기록 | tests/, scripts/tests/, village-art/ddalba/tests/, docs/, results/ |

기존 온실 맵 public/village/는 구버전이면서 공통 모델과 스크립트 공급원입니다. 별도 서비스 복제본을 만들거나 공유 파일을 임의 삭제하지 않습니다.

## 실행 (Node 22)

```sh
npm ci
npm run dev       # http://localhost:5173 (동일 Wi-Fi 휴대폰 접속 가능)
npm run build     # dist/
npm run preview   # http://localhost:4173
```

- Vite가 공개 맵을 사용해 루트 페이지, 인프라 모듈, 선물 경로, A/B 테스트 페이지를 생성합니다. dist/는 직접 수정하지 않습니다.
- 설정 없는 기본 빌드는 오프라인 맵용입니다. 멀티플레이/DB는 [server 안내](server/README.md), [.env.example](.env.example), [supabase 안내](supabase/README.md)를 참조합니다.
- 월드 원본→배포본 재생성은 [맵 작업 안내](village-art/ddalba/README.md)의 주의사항을 먼저 확인합니다.

## 검증·배포

- 정적 빌드: npm run build. 관련 단위·브라우저 검사는 해당 폴더 문서를 참조합니다.
- 포토부스 초대 흐름: `node tests/photobooth-invite-flow.cjs`.
- 모바일 UI: 390×844 기준 및 360/430 폭, safe area, 실제 촬영/저장 등 필요한 기능을 검증합니다.
- [.github/workflows/pages.yml](.github/workflows/pages.yml)은 main push 및 수동 실행 시 GitHub Pages에 배포합니다. PR에서 변경을 확인한 뒤 사용자가 승인한 경우에만 병합합니다.
- GitHub Pages와 다른 호스팅의 배포는 별개입니다. Cloudflare 등 배포 여부는 실제 호스팅 또는 배포 기록으로 확인하며, GitHub 병합만으로 성공을 단정하지 않습니다.
