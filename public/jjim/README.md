# 찜질중 AI 포토부스 PoC (테스트 배포본)

원본: eye215/jjimjiljung 브랜치 `feature/ai-photo-booth-poc` (`photobooth/`, `character.js`, `vendor/`, 캐릭터 GLB 2개).
이 폴더는 휴대폰 HTTPS 테스트용 복사본입니다. 직접 고치지 말고 원본에서 고친 뒤 다시 복사하세요.
주소: https://eye215.github.io/popup-3d-poc/jjim/photobooth/
MediaPipe(Apache-2.0)·Three.js(MIT) 라이선스는 vendor/ 안에 있습니다.

## 스무디 체험 PoC (미니게임 3종 순차 연결)

원본: eye215/jjimjiljung 브랜치 `feature/smoothie-experience-poc` (`minigames/`). 위와 같이 원본에서 고친 뒤 다시 복사하세요.
- 체험 시작 주소: https://eye215.github.io/popup-3d-poc/jjim/minigames/smoothie-experience/
- 순서: 과일 고르기(`smoothie-experience/`) → 과일 수확(`harvest/`) → 스무디 제조(`smoothie-make/`) → 스무디 꾸미기(`smoothie-decorate/`) → 캐릭터가 들고 있기(`smoothie-character/`)
- 캐릭터 화면은 `jjim/character.js`(원본과 동일), `props.js`, `outfit.js`, `assets/`를 씁니다.
- `?flow=smoothie`가 붙었을 때만 `smoothie-experience/flow.js`가 다음·캐릭터에게 주기·체험 완료·처음부터 버튼을 붙이고 고른 과일과 만든 스무디를 다음 게임에 넘깁니다. 각 게임 주소를 그대로 열면 예전처럼 단독으로 실행됩니다.
