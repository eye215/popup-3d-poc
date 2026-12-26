# 작업 안내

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
