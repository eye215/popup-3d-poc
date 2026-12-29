# 작업 안내

## 필요한 문서만 읽기 (모든 AI 작업자)
작업에 맞는 문서만 읽습니다. 해당하지 않으면 읽지 않습니다.

| 작업 | 읽을 문서 |
| --- | --- |
| 화면, 버튼, 아이콘, 색, 3D의 **보이는 모습**을 고칠 때 (짧은 수정도) | [`design-system/README.md`](design-system/README.md)와 그 안의 표에서 맞는 문서 하나 |
| 맵 파일을 고칠 때 | [`village-art/ddalba/README.md`](village-art/ddalba/README.md). 파일 설명은 `files.md`에서 이름으로 찾아 그 줄만 |
| 질문, 조사, 속도, 서버, 빌드, 문서처럼 보이는 모습이 그대로인 작업 | 디자인 문서를 읽지 않습니다 |

js와 json에는 몇 MB짜리가 있습니다. 통째로 열지 말고 필요한 곳만 찾아 봅니다.

## 보이는 모습을 고칠 때
- 색과 크기는 `design-system/tokens.css`, 부품은 `components.css`, 아이콘은 `icons.js`에 있는 것을 씁니다. 새 값을 화면 코드에 바로 적지 않습니다.
- 정리 → 이미지 시안 확인 → 제작 순서입니다. 확인받기 전에는 맵을 바꾸지 않습니다.
- 문서와 사람의 말이 다르면 사람의 말을 따르고, 문서도 같이 고칩니다.
- PR에 어떤 규칙과 부품을 썼는지 한 줄 적습니다.

## 기본옷은 무조건 이것
**흰 프릴 상의 + 흰 호박바지 + 맨발.** 꾸미기의 '없음', 선물 키트 인형까지 전부 같습니다. 최초 맵 진입 시에는 기존 파츠를 랜덤 세팅합니다. 그림과 파일은 [`design-system/README.md`](design-system/README.md#기본옷은-무조건-이것)에 있습니다. 다른 기본옷을 만들거나 바꾸지 않습니다.

## 맵은 한 곳에서 같이 작업합니다
- 공통 맵: https://eye215.github.io/popup-3d-poc/
- 맵 파일은 그대로 `village-ddalba/`에 있습니다. 배포할 때 `vite.config.ts`가 첫 주소에서 열리게 만들고, `/village-ddalba/`로 들어오면 첫 주소로 보냅니다. 그래서 배포된 `index.html`에는 저장소 파일보다 한 줄이 더 있습니다.
- 맵을 고칠 때는 이 맵을 고칩니다. 복사본이나 별도 링크를 새로 만들지 않습니다.
- `main`에 합치면 1분쯤 뒤 이 주소에 반영됩니다.

## 순서
1. 시작하기 전에 최신 `main`을 받습니다. 다른 사람이 방금 합친 것이 있을 수 있습니다.
2. `village-art/ddalba/`의 파일을 고치고 `bash village-art/ddalba/build.sh`를 실행합니다. `public/village-ddalba/`를 직접 고치면 다음 빌드 때 덮어써집니다.
3. js 내용이 바뀌면 파일 이름의 번호를 올립니다(`mission-6.js` → `mission-7.js`). 안 그러면 폰에 예전 파일이 남습니다. `build.sh`와 `patch*.py`에 적힌 이름도 같이 바꿉니다.
4. `village-art/ddalba/README.md`에 적힌 검사를 돌립니다.
5. PR을 올리고, 합치는 것은 사람이 정합니다.

`public/village/`의 모델과 js는 공통 맵도 같이 씁니다. 고치면 공통 맵도 바뀝니다.
