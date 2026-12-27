# 스노우 스무디 빌리지 (맵)

빌드 없이 그대로 열리는 WebGL2 페이지입니다. 합쳐지면 https://eye215.github.io/popup-3d-poc/village/ 에서 열립니다.

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 마을, 걷기, 카메라, 버튼 |
| `mission-4.js` | 딸바 스무디 미션 (따기, 갈기, 따르기, 크림, 빨대) |
| `steps-3.js` | 미션을 끝내면 걸을 때 찍히는 유리 딸기·바나나 발자국 |
| `together-4.js` | 다른 캐릭터와 발자국 보간 코드 (현재 연결 없음) |
| `test.js` | 렌더링 테스트 창 |
| `people.js` `hair2.js` `shop.js` `props.js` `models.js` | 3D 모델 |

이 브랜치는 두 맵 모두 싱글플레이입니다. 이전 온실 맵은 `/village/?old`에서 열립니다. 현재 맵은 공통 모델, `steps-3.js`, `together-7.js`를 사용합니다. 향후 `setupTogether`의 `connectRoom`으로 통신 구현을 주입할 수 있습니다.
