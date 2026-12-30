# 공개 런타임 파일 지도

이 폴더는 Vite가 배포할 정적 파일입니다. 모든 파일이 원본은 아닙니다. 상위 [README](../README.md) 및 [AGENTS](../AGENTS.md)를 먼저 참조하세요.

| 경로 | 역할 | 수정 위치 |
| --- | --- | --- |
| village-ddalba/index.html | 공통 월드 런타임 | village-art/ddalba/base.html + patches. 현재 배포본의 직접 수정 이력도 반드시 보존 |
| village-ddalba/mission-*.js, dress-*.js | 스무디/미션, 착장 | village-art/ddalba/smoothie.js, dress.js와 관련 patches |
| village-ddalba/photo-*, gift-*, play-*, playing-*, sitting-* | 월드 촬영, 선물, 놀이, 앉기 | village-art/ddalba/의 동일 기능 원본 |
| village-ddalba/ds-* | 공통 UI 복제본 | design-system/tokens.css, components.css, icons.js |
| village-ddalba/stack-3/ | 용기 쌓기 배포 모듈 | village-art/stack-game/, village-art/lip-mask/product.js |
| village-ddalba/ (모델·텍스처·LOD·의상) | 월드 자산 | village-art/ddalba/wear 등 원본·생성 스크립트; 필요 시 files.md 검색 |
| village/ | 구버전 온실 + 공통 모델/스크립트 | 공유 원본이므로 두 맵과 포토부스 영향 확인 |
| jjim/photobooth/ | 현 포토부스의 실제 원본 | 직접 수정. booth.js/css, index.html, fourcut-frames.js, tracker/retarget, room.js, village-stage.js |
| jjim/minigames/, expression/, assets/, vendor/ | 독립 체험·표정·공유 자산 | 실제 사용하는 하위 경로 확인. [jjim 안내](jjim/README.md) |
| models/ | 별도 치비 GLB 보관 | 참조 확인 전 보존 |

## 안전한 정리 기준
- 현재 main의 월드 index 로드 대상은 mission-27.js, dress-38.js, wear-13.js, together-10.js, garment-fit-data-2-1~7.js 등이다. 실제 참조는 최신 index/build.sh를 검색하고 판단한다. 목록을 계속 복제하지 않는다.
- 이전 mission/dress/wear 버전과 garment-fit-data-1-*는 정리 후보일 뿐이다. 데이터 1-6/2-6, 1-7/2-7은 현재 동일 Git blob이지만 이름이 다른 것은 캐시·이전 페이지·롤백에서 사용될 수 있다.
- 모델·이미지·생성 JS 삭제/이동 전 정적 경로, 동적 import, 문자열로 만든 URL, 빌드/테스트, 이전 배포 캐시와 롤백 의존성을 검증한다.
- 신규 버전은 기존 파일명 캐시 무효화 관례와 참조를 일치시킨다. 생성본을 단독 수정하거나, 직접 수정된 생성본을 무조건 재생성하지 않는다.
- 바이너리·대형 JS 전문을 AI 대화에 출력하지 말고 경로, 크기, 해시, 필요한 범위만 확인한다.
