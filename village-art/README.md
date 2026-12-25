# 스노우 스무디 빌리지 캐릭터와 소품

맵은 `public/village/`에 있습니다. 여기는 캐릭터와 소품 파일, 만든 방법입니다.

| 파일 | 내용 | 맵에 있나 |
| --- | --- | --- |
| `characters/pink-character.glb` | 핑크 긴머리, 니트, 풍선 치마, 립 가방, 컵 | 있음 |
| `characters/purple-character.glb` | 보라 구름머리, 후드티, 치마, 부츠, 하트 크로스백, 컵 | 옷·부츠·가방이 꾸미기에 있음 |
| `parts/moon-bag.glb` | 잠옷 캐릭터 달 가방 | 꾸미기에 있음 |
| `parts/cloud-slippers.glb` | 잠옷 캐릭터 구름 슬리퍼 | 꾸미기에 있음 |
| `parts/pajama.glb` | 파자마 세트 (면을 줄인 것) | 꾸미기에 있음 |
| `parts/sleep-mask.glb` | 잠옷 캐릭터 안대 | 꾸미기에 있음 |

- 캐릭터 파일은 옷, 머리, 신발, 가방이 따로 나뉘어 있어서 하나씩 바꿔 끼울 수 있습니다.
- `source/`는 블렌더 원본과 색 그림, `scripts/`는 만들 때 쓴 블렌더 파이썬, `tests/`는 맵을 브라우저로 확인한 코드, `pictures/`는 사진입니다.
- `scripts/`와 `tests/`는 작업하던 폴더 구조 그대로라 경로를 고쳐야 돌아갑니다.
- `originals/`는 받은 GLB 원본 중 실제로 적용된 것만 모아 둔 곳입니다. 손대지 않은 파일 그대로입니다.

## 받은 원본 (`originals/`)
| 파일 | 내용 | 적용된 곳 |
| --- | --- | --- |
| `basic_body.glb` | 기본 몸체 | 표정 9종 `public/jjim/assets/basic-body-expressions.glb` |
| `braid-hair.glb` | 땋은 머리 (Meshy, 색 없음) | 딸바 맵 꾸미기의 땋은 머리 `public/village-ddalba/hair3-4.js` |
| `character-body.glb` | 캐릭터 몸과 얼굴 | 모든 캐릭터 |
| `long-hair.glb` | 긴 웨이브 머리 | 꾸미기 > 머리 |
| `short-curly-hair.glb` | 짧은 곱슬 머리 | 꾸미기 > 머리 |
| `knit-top.glb` | 니트 | 꾸미기 > 상의 |
| `hoodie.glb` | 별 후드 | 꾸미기 > 상의 |
| `balloon-skirt.glb` | 풍선 치마 | 꾸미기 > 하의 |
| `frill-skirt.glb` | 프릴 치마 | 꾸미기 > 하의 |
| `pajama.glb` | 파자마 세트 | 꾸미기 > 상의·하의 |
| `strawberry-pin.glb` | 딸기 핀 | 꾸미기 > 머리장식 |
| `sleep-mask.glb` | 수면 안대 | 꾸미기 > 머리장식 |
| `lip-bag.glb` | 입술 가방 | 꾸미기 > 가방 |
| `heart-bag.glb` | 하트 가방 | 꾸미기 > 가방 |
| `moon-bag.glb` | 달 가방 | 꾸미기 > 가방 |
| `shoes.glb` | 통굽 구두와 양말 | 꾸미기 > 신발 |
| `cloud-slippers.glb` | 구름 슬리퍼 | 꾸미기 > 신발 |
| `boots.glb` | 하트 부츠 | 꾸미기 > 신발 |
| `tree.glb` | 눈 나무 | 마을 |
| `jar.glb` | 분수 위 립 마스크 통 | 마을 분수 |
| `fountain-base.glb` | 분수 아랫단 | 마을 분수 |

## 남은 일
- 보라 캐릭터: 부츠 위쪽 하트, 소매 끝, 치마 밑 틈 다듬기, 투명 컵, 그다음 맵용으로 줄이기
