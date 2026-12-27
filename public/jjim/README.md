# 딸바 포토부스

> `photobooth/`는 이제 이 저장소가 원본이에요. 딸바 맵의 캐릭터(`village-ddalba/`)를 그대로 빌려 그리고, 배경·프레임·포즈는 `photobooth/brands/ddalba.js`에 있어요. 아래는 처음 만든 찜질중 버전의 기록이에요.


원본: eye215/jjimjiljung 브랜치 `feature/ai-photo-booth-poc` (`photobooth/`, `character.js`, `vendor/`, 캐릭터 GLB 2개).
이 폴더는 휴대폰 HTTPS 테스트용 복사본입니다. 직접 고치지 말고 원본에서 고친 뒤 다시 복사하세요.
주소: https://eye215.github.io/popup-3d-poc/jjim/photobooth/
MediaPipe(Apache-2.0)·Three.js(MIT) 라이선스는 vendor/ 안에 있습니다.

## 딸바 스무디 만들기 (미니게임 3종 순차 연결)

원본: eye215/jjimjiljung 브랜치 `feature/smoothie-experience-poc` (`minigames/`). 위와 같이 원본에서 고친 뒤 다시 복사하세요.
- 체험 시작 주소: https://eye215.github.io/popup-3d-poc/jjim/minigames/smoothie-experience/
- 스무디는 딸바 하나라 고르는 화면이 없습니다. 시작 주소는 바로 수확으로 넘어갑니다. 재료는 딸기 3, 바나나 2, 우유 1이고, 갈아도 세 가지 색 결이 남습니다(`smoothie-make/liquid.js`의 `uMarble`).
- 딸바 버전은 이 저장소에서 고친 것이라 원본에는 아직 없습니다. 원본을 다시 복사하면 사라집니다.
- 순서: 인트로 → 캐릭터 꾸미기(`smoothie-experience/`) → 딸기·바나나 수확(`harvest/`) → 스무디 제조(`smoothie-make/`) → 스무디 꾸미기(`smoothie-decorate/`) → 캐릭터가 들고 있기(`smoothie-character/`)
- 캐릭터 화면은 `jjim/character.js`(원본과 동일), `props.js`, `outfit.js`, `assets/`를 씁니다.
- 인트로는 이 저장소에서 만든 것입니다(복사본 아님). 비행기에서 실링으로 봉인된 초대장이 떨어짐(`sky.js`, `plane.js`) → **실링을 누르면 펼쳐지고** 포켓에 탑승권이 보임(`papers.js`, 배경 그림은 `art/*.webp`) → `탑승하기`를 누르면 티켓이 점선대로 찢기고, 초대장이 닫히며 비행기로 변해 오른쪽으로 날아감(박자는 `papers.js`의 `LEAVE`) → 스튜디오에 낙하산으로 도착해 꾸미기(`room.js`). 색은 `look.js`에서 바꿉니다.
- **브랜드명·로고·제품명은 `smoothie-experience/brand.js`만 고치면** 비행기와 스튜디오 벽에 한꺼번에 반영되고, 제품명은 초대장 안쪽에 나옵니다. 초대장 문구·편명·좌석도 같은 파일의 `INVITE`에서 바꿉니다. 탑승권의 날짜(접속한 날)와 출발지(한국이면 `Your Place`, 해외면 기기 시간대의 대표 도시 코드)는 `trip.js`가 자동으로 채웁니다. 도착지는 ICN 고정입니다. 로고는 배경이 투명한 PNG/SVG를 같은 폴더에 넣고 `logo: './logo.svg'`처럼 적습니다. 비워 두면 브랜드명을 글자로 씁니다.
- `smoothie-experience/?intro=0`은 인트로 없이 꾸미기부터 시작합니다(`처음부터 다시 하기`가 이 주소로 갑니다). 고른 모습은 `jjimjiljung-popup-look`에 저장되고 마지막 캐릭터 화면에서도 그대로 입습니다.
- `?flow=smoothie`가 붙었을 때만 `smoothie-experience/flow.js`가 다음·캐릭터에게 주기·체험 완료·처음부터 버튼을 붙이고 수확한 개수와 만든 스무디를 다음 게임에 넘깁니다. 각 게임 주소를 그대로 열면 예전처럼 단독으로 실행됩니다.

## 표정 9종 (`expression/`)

이 저장소에서 만든 것입니다(복사본 아님).
- 미리보기: https://eye215.github.io/popup-3d-poc/jjim/expression/ (`#joy`처럼 표정 이름을 붙이면 그 표정으로 시작)
- 모델: `assets/basic-body-expressions.glb`. 얼굴만 `Face` 메시로 나누고 표정별 텍스처(`KHR_materials_variants`)와 모프 타깃을 넣었습니다. 표정 하나는 **같은 이름의 variant + 모프**를 함께 켜야 완성됩니다.
- 표정 이름: `neutral happy joy surprised sad angry wink smug bored`, 눈 깜빡임용 `blink`
- 코드: `expression/expressions.js`의 `createExpressions(THREE, gltf)` → `face.set('joy')`, 매 프레임 `face.update(dt)`
- 다시 만들기: `node scripts/expressions/run.mjs <basic_body.glb>` (Python의 numpy·scipy·pillow, playwright 필요). 눈썹·눈·입 모양은 `scripts/expressions/art.js`의 좌표를 고칩니다.
- 공통 맵에서 여는 인트로(`?for=map`)만 맵과 같은 비행기(`plane-map.js`)를 씁니다. 이 체험을 따로 열 때는 원래 비행기(`plane.js`)입니다. 이 부분은 원본 저장소에 없으니 다시 복사할 때 지워지지 않게 합니다.
