# 딸바 스무디 빌리지

휴대폰 웹에서 여는 온라인 팝업 3D 맵입니다. 서버나 DB 없이 브라우저만으로 동작합니다.

## 지금 뭐가 어디 있나
**맵은 https://eye215.github.io/popup-3d-poc/ 한 곳에서 같이 작업합니다.** 예전 주소(`/village-ddalba/`)로 들어가도 여기로 옵니다. 따로 복사본을 만들지 않습니다. 작업 순서는 [CLAUDE.md](CLAUDE.md)에 있습니다.

새로 올리거나 바꾸면 여기에 한 줄 적어 주세요.

| 내용 | 위치 | 상태 |
| --- | --- | --- |
| **디자인 시스템** (색, 버튼, 아이콘 규칙) | `design-system/` | **작업 전 필독.** 기준만 있고 맵에는 아직 적용 전 |
| 예전 온실 맵 | `public/village/` | `/village/`로 들어오면 딸바 맵으로 넘어감. 예전 맵은 `/village/?old` |
| **딸바 맵** (꾸미기, 딸바 미션, 과일 발자국, 서로 보이기) | `public/village-ddalba/`, 작업 파일은 `village-art/ddalba/` | **공통 작업 맵.** 폰 확인 필요 |
| 핑크·보라 캐릭터, 잠옷 캐릭터 소품 | `village-art/` | 핑크 캐릭터와 잠옷 소품(구름 슬리퍼, 달가방, 수면안대)은 맵에 있음. 보라 캐릭터는 아직 |
| 팝업 인트로와 캐릭터 꾸미기 | `public/jjim/minigames/smoothie-experience/` | 합침. 딸바 맵과는 아직 연결 안 됨 |
| 스무디 체험 (수확 → 제조 → 꾸미기) | `public/jjim/minigames/` | 합침 |
| AI 포토부스 | `public/jjim/photobooth/` | 딸바 맵의 핑크 부스나 사진 버튼으로 들어가 지금 꾸민 캐릭터로 촬영. 표정 9종, 포즈 9종(손하트·볼하트·양손하트). 한 장, 인생네컷(프레임 6종), 친구와 원격 네컷. 폰 확인 필요 |
| 찜질중 표정 9종 | `public/jjim/expression/` | 합침 |
| 찜질중 렌더링 성능 테스트 | 측정 기록만 `docs/RESULTS.md`, `results/` | 테스트 프로그램은 지움. 이전 기록(커밋 `425bbc4`의 `src/`)에서 되살릴 수 있음 |
| 찜질중 치비 모델 2개 | `public/models/` | 보관용 |

## 실행
```bash
npm install
npm run dev        # 개발 서버 (같은 Wi-Fi의 휴대폰에서 http://<PC IP>:5173 으로 접속)
npm run build      # dist/ 빌드
npm run preview    # dist/ 미리보기 (http://127.0.0.1:4173)
```
`main`에 합치면 GitHub Pages에 자동으로 배포됩니다.
