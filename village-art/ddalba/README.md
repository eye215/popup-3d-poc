# 딸바 맵 작업 파일

| 파일 | 하는 일 |
| --- | --- |
| `base.html` | 바탕이 되는 온실 맵 |
| `patch.py`, `smoothie.js` | 스무디 미션. 과일을 따는 화면의 '10초 도전'은 딸기 3개와 바나나 2개를 10초 안에 따는 것이고 숫자는 `DARE`에 있습니다. 두 번 이어서 실패하면 과일이 두 배 빨리 익습니다(`ripen`). 따르기는 블렌더를 끌거나 한 번 톡 누르면 됩니다. 갈기는 노란 칸(`ZONE`)에서 손을 떼면 Perfect, 아니면 Good이고 둘 다 다음으로 넘어갑니다 |
| `patch2.py`, `dress.js` | 꾸미기 화면, 땋은 머리, 닉네임. 들어올 때마다 100가지(`dress.js`의 `WORDS`) 중 랜덤이고 직접 입력도 됩니다. 막는 말은 `RUDE`에 있습니다. |
| `patch3.py` | 작은 광장, 색, 마블 분수, 딸바 컵 |
| `patch4.py` | 과일 발자국, 다른 사람과 같이 보기 |
| `patch5.py` | 버튼 정리: 지도, 꾸미기, 설정, 모션 (모양은 `patch25.py`가 다시 정함) |
| `patch6.py` | LANEIGE 인트로 연결. 인트로 화면은 `public/jjim/minigames/smoothie-experience/`에 있음 |
| `patch7.py` | 소품 따로 입히기, 꾸미기 카드 그림 |
| `patch8.py`, `wear/legs.py` | 구름 슬리퍼는 양말 없이 맨발로 신기. 다리는 `originals/basic_body.glb`에서 잘라 `legs-1.js`로 만듦 |
| `patch9.py`, `landmark/` | 분수 위 본품 립마스크 통(`jar-1.js`)과 올리브영 차(`truck-1.js`). 모델을 고치려면 `npm pack @fontsource/jost`를 풀고 `python3 landmark/jar.py <글꼴 files 폴더>`, `python3 landmark/truck.py <글꼴 files 폴더>`. `build.sh`는 두 js를 다시 만들지 않음 |
| `patch10.py` | 파자마 무늬와 테두리 색. 디자인 목록은 `dress.js`의 `PJ`에 있습니다. |
| `patch11.py`, `prints.py` | 무늬 후드 12벌, 짝 치마, 무늬 파자마 12벌. `prints.py`가 옷감 그림을 `prints/`에 만들고(따로 돌림), 이름과 색은 `dress.js`의 `HOOD`, `SKIRT`, `NIGHT`에 있습니다. 옷 모양은 카드 하나씩이고 무늬는 아래 줄에서 고릅니다. 무늬 줄 그림은 `swatch-1.webp`입니다. 색을 고르면 바탕, 테두리, 소매가 같이 바뀌는데 그 규칙은 `GROUND`와 `DYE`입니다. 그림은 입거나 보일 때만 받습니다. 그림을 바꾸면 파일 이름도 바꿔야 폰에 예전 그림이 안 남습니다. |
| `patch12.py`, `gift.js`, `kit/` | 올리브영 차 앞 버튼, 의상세트 선물하기(이름표를 적으면 링크에 포함되어 친구 캐릭터의 닉네임이 됩니다), 키트 그림(`gift-40.js`, `kit/`). 쿠폰 링크와 카카오 JavaScript 키는 `gift.js` 맨 위 `LINKS`에 적음. 열린 상자는 받은 그림 `kit/case-open-split.webp`(상의와 하의), `kit/case-open-set.webp`(세트 옷)를 그대로 쓰고, `python3 kit/trays.py`가 이름표의 예시 닉네임과 흰 배경을 지워 `arrival-tray-*-6.webp`로 만듭니다. 통, 스푼, 거울, 이름표는 이 그림에 들어 있고 닉네임만 `drawVelvetTag`가 씁니다. 칸 자리는 `gift.js`의 `moldSlots`(그림에서 잰 값), 깊이는 `tray-depth-*-3.png`. 파츠 크기는 `gift.js`의 `ZOOM`, 허리가 긴 치마는 `shortWaist`가 허리띠만 남기고 줄임, 그림자를 흐리는 일은 `soften`(아이폰 사파리의 캔버스에는 `filter`가 없어서 쓰지 않음), 포장하는 동안 뜨는 카드는 `finish`의 `.packing`. 보내는 사진은 `photograph`가 하늘을 깔고, 채팅방 링크 그림은 분수 사진 `kit/share-3.jpg`, 바닥 그림자 3단계는 `SHADOWS`, 주름과 머리카락 사이 그늘은 `sculpt`, 빛은 `patch12.py`에 있습니다. `kit/case.py`는 케이스 그림을 비우고(`set`을 붙이면 세트옷용 큰 칸 `set-2.webp`), `kit/jar.py`는 립마스크 그림(블렌더), `kit/base.py`는 키트 인형의 몸(옷은 맵의 기본옷 `base-2.js`를 입힘), `kit/bake-trays.py`는 첨부한 분리형·세트형 이미지에 맞춘 깊이 맵을 만듦 |
| `patch13.py` | 립 마스크 통을 입으면 머리와 신발이 통의 코랄과 노랑이 됩니다. 벗으면 전에 고른 색으로 돌아옵니다. 색 번호는 8이고 `dress.js`의 `MASK`입니다 |
| `patch14.py`, `wear/basewear.py` | 기본 옷(흰 프릴 상의와 호박바지, 맨발). 비행기에서 내린 직후와 상의, 하의, 신발의 '없음'에 보입니다. 옷은 `originals/plain-top.glb`, `plain-shorts.glb`, 팔다리는 `originals/basic_body.glb`에서 만들어 `base-2.js`에 넣습니다 |
| `patch20.py`, `wear/cream.py` | 무스탕 재킷(상의 12번, 상의 목록의 카드). 재킷, 안에 입은 흰 이너, 스무디를 든 팔을 `originals/cream-jacket.glb`에서 뼈 연결까지 그대로 가져와 `cream-1.js`, `cream-1.webp`로 만듭니다(xatlas와 embreex 필요, `rig.py` 다음에 돌림). 하의 '없음'이면 재킷과 같이 온 흰 이너 바지가 보입니다. 받은 원본(150MB)은 GitHub 한도 때문에 컵 포즈의 재킷 복사본 하나를 빼고 올렸습니다 |
| `patch23.py` | 무스탕 재킷의 다른 버전 10개(`topd`에 번호 저장, 0은 원래 크림). 색 목록은 `dress.js`의 `JACKET`. 어디가 천, 벨트, 쇠장식, 소매인지는 `coat-1.webp`(`wear/cream.py`가 만듦)에 있고 색과 무늬는 화면에서 입힙니다. 버튼 그림은 `prints/jacket-1.webp` |
| `dress.js`의 `KIN`, `wear/knit_swatch.py` | 처음 만든 니트 5벌과 벌룬 치마 6벌은 모양이 같아 카드 한 장으로 묶고 나머지는 무늬 버튼에 넣음. 저장되는 번호(상의 0–4, 하의 0–5)는 그대로라 예전 선물 링크도 맞음. 무늬 버튼 그림은 `prints/knit-1.webp` |
| `patch15.py`, `landmark/plane.cjs` | 길 끝에 착륙한 LANEIGE 비행기(`plane-2.js`)와 시작 위치. 비행기는 인트로의 `plane.js`를 그대로 가볍게 구운 것이고 바퀴, 열린 문, 계단, 카펫만 더했습니다. 다시 구우려면 `python3 -m http.server 8125 -d public`을 켜고 `node landmark/plane.cjs`. `build.sh`는 다시 굽지 않음 |
| `landmark/film-plane.cjs` | 인트로 비행기를 맵 비행기와 같게 만드는 도구. `plump.js`의 비행기에서 계단과 바퀴를 빼고 문을 닫아 `jjim/minigames/smoothie-experience/plane-map.js`로 저장. 맵 비행기를 고치면 다시 돌리고 `sky.js`에 적힌 번호를 올림. `build.sh`는 다시 굽지 않음 |
| `patch16.py`, `wear/rig.py` | 캐릭터 뼈대와 동작. `originals/body-rigged.glb`의 뼈와 동작(손인사, 만세, 브이, 볼하트, 양손하트, 걷기, 달리기)을 몸, 머리, 옷, 가방, 신발에 같이 심어 `rig-5.js`로 만듭니다. 하얀 프릴 상의는 몸통과 소매가 따로라 뼈 값을 한 장으로 이어 구합니다(안 그러면 팔을 들 때 어깨가 벌어집니다). 꾸벅은 `patch16.py`에서 허리를 굽혀 만듭니다. 양손하트는 `patch19.py`에서 메뉴에 넣고, 하는 동안만 손에 든 스무디를 내려놓습니다. **옷, 머리, 몸 모델을 고치면 `python3 village-art/ddalba/wear/rig.py`를 다시 돌려야** 뼈가 맞습니다. `build.sh`는 다시 만들지 않음 |
| `patch17.py` | 걷는 중에 방향키를 더 누르거나 조이스틱을 다른 쪽으로 밀면 지금 화면 기준으로 방향을 다시 잡기 |
| `patch18.py`, `landmark/booth.py` | 올리브영 차 왼쪽의 핑크 포토부스(`originals/photobooth.glb`를 모양 그대로 `booth-2.js`로)와 '사진 찍기' 버튼. 포토부스 화면은 `public/jjim/photobooth/`에 있고, 맵을 `#studio`로 몰래 열어 지금 꾸민 캐릭터를 그대로 빌려 그립니다. 포즈는 `brands/ddalba.js`에서 고칩니다. 표정 그림 위에서 눈꺼풀 두 개와 눈동자가 따로 움직이고(`patch18.py`의 `drawnFace`), 손가락은 하나씩 구부러진 만큼 따라 합니다(`retarget.js`의 `readHand`). 가만히 있는 얼굴은 사람마다 달라서 그 사람의 평소 값을 배워 빼고 봅니다. 포토부스 js를 고치면 `?v=` 번호를 올립니다. 부스가 시야를 가리면 부스를 숨기지 않고 카메라가 비켜남 |
| `patch21.py`, `wish.js` | 분수 앞 '소원 빌고 동전 던지기'와 '사람들 소원 응원하기'(`wish-1.js`). 소원은 저장되지 않고 쓴 사람이 맵에 있는 동안만 보입니다. 공개 시험 중계를 쓰므로 내부 확인용이고, 정식 오픈 때는 저장하는 서버를 `room`에 연결합니다. 주소에 `?wish=demo`를 붙이면 예시 소원이 채워진 화면을 볼 수 있습니다 |
| `patch22.py`, `fireworks/` | 폭죽 11종(`fireworks.js` → `fireworks-3.js`)과 하늘(`daylight.js` → `daylight-6.js`). 줄기는 실시간으로 그리고 딸기·바나나·왕관·눈꽃은 `sprites.py`가 `originals/fireworks.webp`에서 땁니다. 버튼을 한 번 누르면 랜덤으로 5종이 차례로 터지고, 한 발은 서서히 피어 3초 머물다 서서히 사라집니다. 터지는 동안 하늘이 보랏빛이 되고, 같은 맵에 있는 사람에게도 보입니다. 하늘은 폰 설정과 상관없이 한국 시간을 따르고, 해는 일 년 내내 1월 말 서울 기준입니다(뜸 7:40, 짐 17:50쯤). 밤에도 캐릭터와 옷 색이 보이게 밝습니다. 시험: `village.SKY.at=21`, `village.FW.launch(0)` |
| `patch25.py`, `wear/hairs/` | 머리 8종(새 머리 5종: 사이드 포니테일, 양갈래 번, 리본 컬, 별핀 단발, 트위스트 양갈래)의 머릿결, 꽃 보닛, 방한모, 토끼 가방. 모델은 `wear/hairs/pack.py`가 `hairs-1.js`로 묶고(핀, 안대, 병 뚜껑 자리도 여기서 맞춤), 그림은 `hairs/`에 있어 처음 쓸 때만 받습니다. 방한모 크기는 `SNUG`, 그림은 `wear/hanbok/clean_hats.py`가 갈색 그늘을 걷어내 만듭니다. 모자를 쓰면 `tuck`이 머리를 모자 안으로 넣습니다. 머리색은 `dress.js`의 `HUE`(8번은 립 마스크 통 전용이라 새 색은 그 뒤에 추가). 원본 GLB는 용량이 커서 저장소에 없고, 나머지 스크립트는 만든 기록입니다 |
| `patch24.py` | 가로등 추가(벤치 사이, 비행기 계단 옆, 올리브영 차와 포토부스 뒤, 온실 둘레), 밤에 가로등 빛이 캐릭터와 물건에 닿기, 밤에 불 켜진 온실, 스무디 만드는 화면의 밤. 빛이 닿는 자리는 `lightMap` 그림 한 장에 담아 가로등 수와 상관없이 가볍습니다. 설정의 '하늘'에서 시스템(한국 시간), 낮만, 밤만을 고를 수 있습니다(그 폰에서만, 다시 열면 시스템) |
| `patch26.py`, `public/village-ddalba/ui/` | 화면 버튼 모양. 분홍 유리 버튼에 글자 없는 아이콘, 왼쪽 위 작은 지도(누르면 큰 지도), 오른쪽 위에 설정 하나, 머리 위 이름, 스무디샵 위 딸기 핀. 달리기는 뺐습니다. 꾸미기 화면은 분홍 방에서 얼굴, 머리, 상의, 하의, 세트, 머리장식, 가방, 신발을 '다음'으로 넘기거나 캐릭터의 점을 눌러 고릅니다(목록은 `dress.js`의 `PARTS`). 캐릭터는 어느 단계에서나 같은 크기이고, 가장 높은 패널 높이가 `TALL`입니다. 방 그림(`room-2.webp`)과 아이콘(`icons-2.webp`: 딸기, 가게, 분수, 나무)은 UI 시안 그림에서 딴 것입니다 |
| `patch27.py` | 인트로가 끝나면 비행기 문에서 걸어 나와 웃으며 손을 흔들고, 계단을 내려온 뒤 꾸미기로. 화면을 누르면 건너뜁니다. 웃는 얼굴은 `basic-body-expressions.glb`의 `happy`, `joy` 그림(`face-happy-1.webp`, `face-joy-1.webp`) |
| `patch28.py` | 포토부스에서 입 내밀기, 눈썹 올리기(한쪽씩도), 찡그리기 따라 하기. 알아보는 쪽은 `public/jjim/photobooth/tracker.js`. 입은 인식 모델의 점수가 0으로 나와서 `readPout`이 입술 모양을 직접 잽니다 |
| `patch29.py`, `wear/pinkboots.py` | 분홍 하트 부츠. 원본 GLB를 가볍게 줄이고 그림을 다시 구워 `boots-2.js`와 `hairs/boot.webp`로 만듦. 잠옷 바지 안에서는 목이 짧고 좁은 모양을 씀 |
| `patch30.py`, `soft.js` | 과일 따기와 스무디 만들기를 분홍 온실 그림에 맞춘 것. 화분, 잎, 바나나 나무, 바구니, 블렌더 모양은 `smoothie.js`가 만들고 카메라는 `scene()`의 `SHOT`(도는 각도, 눈높이, 보는 높이)에 있음. 온실 화분은 높이 `STEP`인 단 위에 있음. `soft.js` → `soft-1.js`는 맵의 둥근 눈 나무로, `models.js`의 `Tree`, `TreeFar` 자리에 들어감. `cosy.js`는 가로등·벤치·매다는 등, `shop.js`는 온실 문 양옆 스무디샵 두 채(자리·손님·등 위치는 `STORE`), `plump.js`·`patch40.py`는 둥근 비행기(문·계단 자리는 그대로), 눈더미, 분수 딸기, 부스와 차 위의 눈, 티테이블, 뭉게구름, `houses.js`는 온실과 부티크를 시안대로 만드는 코드(모델 파일 없이 화면이 열릴 때 만들어짐, 온실 벽 자리는 `GH_WALLS`). 스무디 마블링은 `marble()` 하나로 블렌더, 컵, 지붕 컵에 같이 쓰고, 와인색 소품은 `berry`가 딸기 핑크로 바꿈 |
| `patch31.py`, `photo.js` | 낮의 따뜻한 빛(그늘, 벽돌, 눈밭, 먼 산)과 부티크 자리, 그리고 카메라 버튼. 서 있는 자리에서 배경 그대로 앞모습을 찍어 저장합니다. 버튼 모양은 `design-system/`에서 가져옵니다 |
| `patch32.py`, `play.js`, `playing.js` | 눈에서 노는 것 네 가지. 마을 뒤 언덕의 눈썰매(좌우 버튼으로 과일 7개), 입구 왼쪽의 눈사람(문질러 굴린 뒤 모자와 목도리 색, 만든 것은 그 폰에 남음), 밤에만 뜨는 오로라와 별똥별, 숨은 딸바 5쌍을 다 찾으면 열리는 '오로라' 옷(망토, 주름치마, 털부츠의 색 한 벌, 그림은 `wear/aurora.py`). 모양과 자리는 `play.js`, 놀이와 화면은 `playing.js` |
| `fruit.py` | 과일수확의 딸기와 바나나를 `smoothie.js`에서 꺼내 `fruit-2.js`로 만듭니다. 초대장, 스무디샵, 온실 간판, 눈썰매가 이것을 씁니다. 과일 모양은 `smoothie.js` 한 곳에서만 고칩니다. 분수 둘레, 머리핀(`SM.berryPin`)도 같은 과일이고, 이름표의 작은 딸기 그림(`ui/icons-2.webp` 첫 칸)은 `berry-icon.cjs`로 그립니다 |
| `patch_boutique.py`, `landmark/boutique.py` | 들어오는 길 오른쪽의 딸기 부티크(자리는 `patch31.py`가 옮김)와 문 앞 '꾸미기' 버튼. 위치와 크기는 `BQ`에서 고칩니다. 모델(`boutique-1.js`, `boutique-1.webp`)은 맵이 뜬 다음에 받습니다. 받은 원본 `딸기-부티크.glb`는 97MB라 저장소에 없습니다. `build.sh`는 다시 굽지 않음 |
| `patch_jarbooth.py`, `landmark/boutique.py` | 눈썰매장 입구 왼쪽의 화장품 부스. 위치와 크기는 `JB`에서 고칩니다. 앞의 둥근 단은 비워 둡니다. 모델(`jarbooth-1.js`, `jarbooth-1.webp`)은 Meshy로 만든 GLB를 `boutique.py … 24000 JarBooth`로 줄인 것입니다 |
| `wear/cup/` | 딸기 컵케이크 가방(가방 6)과 금색 체인. `bake.py`가 가벼운 모양과 그림을, `chains.py`가 옷마다 체인을, `pack.py`가 `bags/`의 묶음을 만듭니다. 맵에 넣는 코드는 `patch_cape.py`. 원본 GLB와 중간 파일은 저장소에 없습니다 |
| `wear/cape.py` | 눈꽃 퍼 케이프(상의 16). 받은 GLB의 모양과 뼈 움직임을 그대로 쓰고, 분홍 천과 리본만 색을 바꿔 6색(딸기, 코랄 핑크, 라벤더, 민트, 체리, 하늘)을 만듭니다. 맵에 넣는 코드는 `patch_cape.py`. GLB가 244MB라 저장소에는 없습니다. `build.sh`는 다시 굽지 않음 |
| `patch_red.py`, `wear/red/fit.py` | 빨강 세트: 떡볶이 코트(상의 17), 체크 주름치마(하의 16), 체리 가방(가방 7, 체인은 컵케이크 가방 것을 같이 씀), 빨강 리본(머리장식 8, 옆묶음 머리에서는 묶은 자리 앞뒤에 달림). 받은 그림에서 Meshy로 만든 GLB 네 개를 `fit.py`가 줄이고 색을 맞추고 뼈에 연결해 `wear/red/red-1.bin`에 넣고, `wear/red/short.py`가 코트와 치마를 시안 길이로 줄이고 소매를 팔에 맞춰 `red/red-2.bin`을 만듭니다. 넓은 치마 위에서는 코트 아래쪽이 더 벌어진 `CoatWide`를 씁니다. 신발은 새로 만들지 않고 분홍 하트 부츠의 체리색을 씁니다. GLB는 하나에 30~60MB라 저장소에 없습니다. `build.sh`는 다시 굽지 않음 |
| `patch_mint.py`, `wear/mint/fit.py` | 민트 세트: 눈꽃 케이프(상의 18, 팔 움직임과 안쪽 흰 옷은 딸기 케이프 것을 씀), 눈꽃 퍼 치마(하의 17), 손에 드는 눈꽃 가방(가방 8, 체인 없음). 만드는 방법은 빨강 세트와 같고 `mint/`에 넣습니다. 신발은 분홍 하트 부츠의 흰색을 씁니다. 두 세트가 같이 쓰는 코드는 `wear/meshy.py`에 있습니다 |
| `patch_lux.py`, `wear/lux_boots.py` | 고급 재질: 그림의 투명도 값이 재질을 뜻함(천 1, 새틴 .9, 에나멜 .78, 금속 .68, 유리 .56). 투명도가 없는 그림은 천으로 보임. 하트 부츠 6색은 `lux_boots.py`가 만듦. 손에 든 컵은 늘 딸바 스무디로 그림 |
| `patch_tone.py` | 옷과 머리의 색 정리와 음영. 민트·노랑·보라·분홍은 차분하게, 흰색은 아이보리로, 그늘은 그 물건 자기 색의 진한 색으로(흰 것은 베이지). 얼굴·살색·기본옷은 바꾸지 않음 |
| `patch_wearfix.py`, `bagline.js`, `wear/bag_paths.py` | 옷과 소품 마감. 토끼·꽃·컵케이크·체리 가방을 몸 가운데 쪽으로 붙이고 줄을 새로 계산(`bagpaths-1.js`). 하트 부츠 목, 양말 그늘, 귀마개 털 테두리, 안대 자리와 색, 소매 속 손목, 트위스트 양갈래의 묶은 자리. `bag_paths.py`가 읽는 `meshes.json`은 열린 맵의 `MODELS`를 base64로 적은 것이라 저장소에 없음 |
| `wear/mask_fine.py` | 안대. 원본을 한 겹으로 부드럽게 감싸 다시 만듦(`mask-1.js`). 얇은 리본이 뚫려 보이던 것을 막고, 속눈썹 선 둘레만 촘촘하게 나눔 |
| `wear/hairs/seam.py` | 묶은 머리에서 장식을 뺐을 때 비던 자리. 둘레 머릿결의 그늘과 결을 그대로 이어서 메움(`seams-1.js`, 결 그림 `hairs/{2,4,5,6,7}-4.webp`). 동그란 컬이나 따로 붙인 조각을 얹지 않음. 땋은 머리는 리본에 눌린 쪽을 버리고 깨끗한 반쪽을 뒤집어 쓰며, 묶은 자리는 이음새 없는 한 장으로 덮음. 뒤에 번호를 붙이면(`seam.py 2`) 그 머리만 다시 만듦. 결 그림 `N-3.webp`가 바뀌면 다시 돌림. 저장소 맨 위에서 `PYTHONPATH=village-art/ddalba/wear/hairs python village-art/ddalba/wear/hairs/seam.py` |
| `patch_sit.py`, `sitting.js` | 벤치, 테이블 의자, 분수 턱에 앉기. 가까이 가면 `앉기` 버튼이 뜨고, 버튼이나 이동으로 일어남. 따로 보내는 신호 없이, 자리에 있는 사람은 앉은 것으로 보임. 검사는 `node tests/sit.cjs` |
| `patch_mood.py`, `shade/` | 캐릭터 인형에 맞춘 배경 색과 재질. 거의 다 핑크가 살짝 도는 크림이고 물건마다 포인트 색은 하나(부티크는 리본·문·간판, 스무디샵은 어닝, 온실은 문과 간판 테두리, 포토부스는 커튼, 자리는 `palette`에 있음). 구역마다 색이 하나씩 있어 가로등, 벤치, 벽돌 몇 장에 들어감(`zone`). 하늘은 라벤더. 무광 피규어처럼 보이고 그늘은 피치 로즈, 빛은 크림. 무엇이 어느 색을 받는지는 `upal`(-1은 원래 색 그대로: 과일, 음료, 제품, 올리브영 차)에 있습니다. 건물과 벤치·가로등·테이블·썰매·비행기·화장품 부스의 이음새 그늘은 `shade/dump.cjs`로 모양을 꺼내 `shade/bake.py`로 구운 `village-ddalba/shade/`의 그림이고, 이것들의 모양이나 크기를 바꾸거나 스무디샵과 온실, 포토부스, 부티크 건물을 고치면 다시 굽습니다(맵이 뜬 다음에 받음). `build.sh`는 다시 굽지 않음. 맨 마지막에 돌림 |
| `patch_hanbok.py`, `wear/hanbok/` | 한복: 꽃 저고리·체크 저고리·주름치마·겹치마·털부츠, 그리고 보닛·방한모·토끼 가방·분홍 하트 부츠의 색. 색 이름과 순서는 `dress.js`의 `VAR`. 모양은 `hanbok/clothes-1.bin`에 묶여 맵이 뜬 다음에 받고, 색 그림은 입을 때 하나씩 받습니다. 여자 한복 옷고름은 고리를 캐릭터 기준 왼쪽 하나만 둡니다(`one_loop.py`). `colours.py`·`hats.py`·`heart.py`가 색 그림을, `pack.py`가 묶음을 만듦. 원본 GLB와 중간 파일은 커서 저장소에 없습니다. `build.sh`는 다시 굽지 않음 |
| `patch_snow.py`, `wear/snow/` | 눈꽃 한복: 저고리(노리개 포함)·치마·부츠·꽃 가방·귀도리(`snow-2.js`, 그림은 `hairs/{jeo,han-0,han-1,hanb,flo,ear}.webp`). 치마는 연보라와 진보라 두 색이고, 나머지는 한 가지 색이라 색상 줄이 없습니다. `bake.py`가 원본 GLB를 줄이고 색을 옮긴 뒤, `fit.py`가 색을 밝게 바꾸고 캐릭터에 맞춥니다. 원본 GLB는 커서 저장소에 없습니다. `build.sh`는 다시 굽지 않음 |
| `wear/goreum.py` | 세 저고리의 옷고름. 눈꽃 저고리는 캐릭터 오른쪽 고리를 옷감에 눌러 넣어 왼쪽 하나만 남기고(`snow-2.js`), 꽃 저고리는 옷감 색이던 끈 절반과 고리 안쪽을 고름 색으로 칠함. 처음 파일(커밋 `5f5dfbd`의 `snow-1.js`, `hairs/jeo.webp`, `hanbok/jeog-*.webp`, `hanbok/jeor-*.webp`)을 넣고 돌립니다. 결과를 다시 넣지 않습니다. `build.sh`는 돌리지 않음 |
| `patch_hair.py` | 머릿결 사이 어두운 색을 옅게, 머리 리본과 별핀의 갈색 그늘을 밝게, 귀와 귀 밑·턱 옆 피부의 갈색 얼룩을 깨끗하게. 맵에서도 꾸미기 방과 같은 머리색으로 보임. 눈을 감는 움직임도 여기 |
| `patch_face.py` | 얼굴 전체. 눈(`drawEye`), 속눈썹(`lash`), 눈썹, 코, 입술(`mouth`), 볼과 턱의 빛, 얼굴 폭(`cheek`). 앞 파일의 얼굴을 덮어쓰니 얼굴은 여기서 고침 |
| `patch_body.py` | 몸의 살. 팔다리를 얼굴과 같은 살색으로 맞추고 왼쪽 위에서 오는 빛 하나로 둥글게 보이게 함. 목 그늘이 가슴 쪽으로 풀리게 함. 거친 팔다리 모델은 모양은 두고 빛 받는 방향만 고르게 함. `patch_face.py` 다음에 돎 |
| `patch_ear.py` | 사이드 포니테일과 리본 컬 모델에 붙어 머리색으로 칠해지던 귀를 모양은 그대로 두고 살색으로만 칠함(귀 테두리를 따라 모델을 나눔). 사이드 포니테일은 핀, 병 뚜껑, 얼굴 그림자와 같이 아래로 내리되 귀는 제자리에 두고, 묶은 방울 네 개를 매끈한 구로 바꿈 |
| `wear/hairs/knot.py`, `hollow.py`, `face_shade.py` | 머리 모양에서 계산한 음영. `knot.py`는 리본과 핀을 뺐을 때 파여 보이던 자리를 머리로 메움(`knots.npz`). `hollow.py`는 `wear/hairs/grey/`의 머릿결 그림에 가닥 사이의 좁은 그늘을 더해 `hairs/0-2.webp`~`7-2.webp`와 메운 자리 `knots-1.js`를 만듦. `face_shade.py`는 머리마다 얼굴에 드리우는 그림자를 `hairs/face-1.webp` 한 장(위에서부터 머리 0~7)으로 만듦. 화면에 넣는 곳은 `patch_hair.py`. 뺄 수 있는 리본과 핀은 그늘 계산에서 뺌 |
| `patch_fit.py` | 옷과 머리가 놓이는 자리와 모직 재질. 머리마다 이마로 내리는 길이(`DROP`), 후드 밑단 안으로 들어가는 긴 치마(이름 끝 `H`), 코트 아래로 들어가는 벌룬 치마, 손이 소매 가운데로 나오는 후드 소매. 맨 마지막에 돕니다 |
| `wear/hairs/grooves.py`, `wear/hairs/shade/` | 머리 가닥을 따라 흐르는 결. `hollow.py`가 만든 음영(`shade/N-2.webp`)에 결을 더해 `hairs/N-3.webp`로 저장합니다. 빨강 칸은 음영, 초록 칸은 결이고 128이 평평한 곳입니다 |
| `wear/cape_drape.py` | 받은 케이프가 옆으로 넓고 납작해서, 리본과 깃은 두고 아래 천을 길게 내리고 폭을 줄임. `wear/cape-1.bin`(`cape.py` 결과)을 읽어 `cape/cape-2.bin`을 만듦 |
| `patch_snow.py`의 `MUFF` | 귀도리 자리. 머리 8가지마다 귀에서 얼마나 바깥, 앞인지 `AT`에 적음 |
| `patch_view.py` | 걷는 카메라 높이와 보는 곳(`LOOK`). 위에서 내려다보지 않고 발이 버튼에 가리지 않게 함 |
| `patch_icons.py` | 모든 선 아이콘의 굵기를 화면에서 1.8px로. 맨 마지막에 돌림 |
| `wear/shoes.py`, `patch_shoes.py` | 하얀 하트 부츠를 원본 모델에서 매끈하게 다시 만들어 `shoes-2.js`로. 구름 슬리퍼 앞을 발가락 위로 올림. 스무디를 들 때 입는 잠옷 소매(`SetPjUp`), 주름치마 안으로 들어가는 후드 밑단(`TopHoodIn`), 모자 옆 양갈래 파마, 꾸미기 방을 맵보다 촘촘하게 그리기(기기 배율, 최대 2.5배). 후드의 겉모양은 바꾸지 않음 |
| `wear/pajama_whole.py` | 파자마를 원본(`originals/pajama.glb`)에서 자르지 않고 한 벌로 만들기. 소매와 몸통이 맞닿은 곳만 떼어 팔을 들어도 안 찢어짐. `wear-10.js`를 읽어 `wear-12.js`를 만듦. 그다음 `wear/rig.py`를 돌림 |
| `wear/trim.py` | 파자마 테두리 선을 매끈하게 (맨 마지막에 돌림). 두 번 돌리지 말고 다듬기 전 파일에서 시작합니다. |
| `wear/` | 소품 모델을 `wear-10.js`로 만드는 스크립트 기록. `build.sh`는 `wear-10.js`를 다시 만들지 않음 |
| `wear/braidfix.py`, `wear/cut.py`, `wear/mask.py` | 땋은 머리의 리본 밑 구멍 메우기, 안대를 원본 프릴 그대로 만들어 앞머리에 얹기 (`gen.py` 다음에 돌림) |
| `wear/hood.py` | 별 후드는 `originals/hoodie.glb`로, 프릴 치마는 캐릭터 GLB로 만들기 (`mask.py` 다음에 돌리고, 끝나면 `chains.py`를 다시 돌림) |
| `wear/pajama.py`, `wear/boots.py`, `wear/pajama_small.py` | 파자마 세트와 하트 부츠를 원본 모양대로 색을 나누고 가볍게 줄이기 (`gen.py` 전에 돌림) |
| `wear/jarsuit.py` | 립 마스크 통 옷. 분수 위 통과 뚜껑(`jar-1.js`)을 줄여 `suit-1.js`로 만듦. 크림은 넘치도록 키움. 손 흔들 때 보이는 팔은 `originals/basic_body.glb`에서 자름 |
| `wear/longhair.py` | 긴 머리에 남은 핀 그림자를 지운 색을 `long-1.js`로 만듦. 지금 맵은 `hairs-1.js`의 긴 머리를 써서 읽지 않음 |
| `wear/tuck.py` | 프릴 치마 허리를 후드 밑단 안으로 들어가게 조이기. 프릴 모양과 길이는 그대로 (`hood.py` 다음에 돌림) |
| `wear/chains.py` | 옷 조합마다 가방 자리를 맞추고, 어깨와 등을 한 바퀴 도는 체인 만들기 (맨 마지막에 돌림) |
| `wear/braidskin.py` | 땋은 머리에서 옆 리본을 뺐을 때 보이던 자국을 주변 머리와 이어지게 메우기 (`braidfix.py` 다음에 돌림) |
| `wear/seat.py` | 딸기, 별, 리본이 머리에 붙게 자리와 각도 맞추기. 모양은 그대로 (`gen.py`로 머리장식을 다시 만들었을 때만 돌림) |
| `make.py`, `kit.py` | 컵, 바나나, 눈더미 모델 만들기 |
| `build.sh` | 전부 합쳐 `public/village-ddalba/`에 넣기 |
| `tests/` | 화면을 직접 눌러 보는 검사. `python3 -m http.server 8125 -d public`을 켠 뒤 `node tests/mission.cjs start`, `node tests/hands.cjs drag`, `node tests/two.cjs`, `node tests/dress.cjs`, `node tests/play.cjs`, `node tests/boutique.cjs`, `node tests/photo.cjs`, `node tests/hanbok.cjs`, `node tests/hairs.cjs`, `node tests/buttons.cjs`, `node tests/footprints.cjs`, `node tests/dare.cjs`(10초 도전과 갈기 판정), `node tests/together.cjs`, `node tests/fireworks.cjs`(together와 같은 준비), `node tests/reward.cjs`(보상 카드, 선물받은 친구, 남에게 보이는 컵과 '만드는 중' 표시. `together.cjs`처럼 중계 서버 두 개와 8136이 필요), `node tests/wish.cjs`(소원 쓰기, 걸러지는 글, 동전 던지기, 두 사람이 서로 읽고 응원하기. 중계 서버 두 개와 8136이 필요), `node tests/gift.cjs`, `node tests/photobooth.cjs`, `node tests/booth-motion.mjs`, `node tests/opening.cjs full` (선물 링크로 비행기 탑승부터 의상 수령까지는 `gift`, 그 외 `skip`, `reduced`) (Playwright 필요) |
