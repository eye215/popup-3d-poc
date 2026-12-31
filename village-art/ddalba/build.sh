#!/usr/bin/env bash
# Rebuilds public/village-ddalba from base.html, the patches and the small models.
# Needs python3 with numpy, scipy, scikit-image and fast-simplification.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); out=$root/public/village-ddalba; shared=$root/public/village
# Preserve production-only hotel and mission changes on a lip-care-only build.
if [[ ${LIP_CARE_ONLY:-0} == 1 ]]; then
  python3 "$here/patch_lip_care.py" "$out"
  exit
fi
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; mkdir -p "$t"/{w/tree,sm,vil,braid}
cp "$shared"/{models,props,shop,people-2,hair2,test-2}.js "$t/w/tree/"; cp "$here/base.html" "$t/w/tree/index.html"
cp "$here"/{patch,patch2,patch3,patch4,patch5,patch6,patch7,patch8,patch9,patch10,patch11,patch12,patch13,patch14,patch15,patch16,patch17,patch18,patch19,patch20,patch21,patch22,patch23,patch24,patch25,patch26,patch27,patch28,patch29,patch_boutique,patch_hanbok,patch_snow,patch30,patch_cape,patch31,patch_red,patch_mint,patch40,patch32,patch_lux,patch_hair,patch_tone,patch_view,patch_icons,patch_shoes,patch_face,patch_body,patch_jarbooth,patch_ear,patch_sit,patch_fit,patch_mood,patch_wearfix,patch_ease,patch_lod,patch_far,patch_entry,patch_smoothie_tone,patch_gesture_face,patch_return,patch_enter}.py "$here"/{smoothie,dress}.js "$t/sm/"; cp "$out/hair3-4.js" "$t/braid/hair3.js"
# Preserve the checked-in geometry for script-only builds.
if [[ ${REUSE_VILLAGE_MESH:-0} == 1 ]]; then
  cp "$out/village-4.js" "$t/vil/village.js"
else
  python3 "$here/make.py" "$t/vil/village.js"
fi
cd "$t"; python3 sm/patch.py; python3 sm/patch2.py; python3 sm/patch3.py; python3 sm/patch4.py; python3 sm/patch5.py; python3 sm/patch6.py; python3 sm/patch7.py; python3 sm/patch8.py; python3 sm/patch9.py; python3 sm/patch10.py; python3 sm/patch11.py; python3 sm/patch12.py; python3 sm/patch13.py; python3 sm/patch14.py; python3 sm/patch15.py; python3 sm/patch16.py; python3 sm/patch17.py; python3 sm/patch18.py; python3 sm/patch19.py; python3 sm/patch20.py; python3 sm/patch21.py; python3 sm/patch22.py; python3 sm/patch23.py; python3 sm/patch24.py; python3 sm/patch25.py; python3 sm/patch26.py; python3 sm/patch27.py; python3 sm/patch28.py; python3 sm/patch29.py; python3 sm/patch_boutique.py; python3 sm/patch_hanbok.py; python3 sm/patch_snow.py; python3 sm/patch30.py; python3 sm/patch_cape.py; python3 sm/patch31.py; python3 sm/patch_red.py; python3 sm/patch_mint.py; python3 sm/patch40.py; python3 sm/patch32.py; python3 sm/patch_lux.py; python3 sm/patch_hair.py; python3 sm/patch_tone.py; python3 sm/patch_view.py; python3 sm/patch_icons.py; python3 sm/patch_shoes.py; python3 sm/patch_face.py; python3 sm/patch_body.py; python3 sm/patch_jarbooth.py; python3 sm/patch_ear.py; python3 sm/patch_sit.py; python3 sm/patch_fit.py; python3 sm/patch_mood.py; python3 sm/patch_wearfix.py; python3 sm/patch_ease.py; python3 sm/patch_lod.py; python3 sm/patch_far.py; python3 sm/patch_entry.py; python3 sm/patch_smoothie_tone.py; python3 sm/patch_gesture_face.py; python3 sm/patch_return.py; python3 sm/patch_enter.py
python3 "$here/patch_network.py" "$shared/together-7.js"
# the big model files are the same as the other village's, so both pages load one copy
sed -E 's#src="(models|props|shop|people-2|hair2|test-2|steps-3|relay-3|together-7)\.js"#src="../village/\1.js"#g' w/make/index.html > w/front.html
mv w/front.html w/make/index.html
cp w/make/index.html w/make/mission-27.js w/make/dress-38.js w/make/together-10.js w/make/hair3-4.js w/make/village-4.js "$out/"
cp "$here/gift.js" "$out/gift-41.js"
cp "$here/soft.js" "$out/soft-1.js"; cp "$here/cosy.js" "$out/cosy-3.js"; cp "$here/houses.js" "$out/houses-2.js"; cp "$here/shop.js" "$out/shop-2.js"; cp "$here/plump.js" "$out/plump-3.js"
cp "$here/bagline.js" "$out/bagline-1.js"; cp "$here/wish.js" "$out/wish-6.js"; cp "$here/photo.js" "$out/photo-1.js"
python3 "$here/fruit.py" "$here/smoothie.js" "$out/fruit-2.js"; cp "$here/play.js" "$out/play-1.js"; cp "$here/playing.js" "$out/playing-1.js"; cp "$here/sitting.js" "$out/sitting-2.js"
ds=$root/design-system; cp "$ds/tokens.css" "$out/ds-tokens-3.css"; cp "$ds/components.css" "$out/ds-components-2.css"; cp "$ds/icons.js" "$out/ds-icons-3.js" # change the numbers here and in patch31.py when they change
cp "$here/fireworks/fireworks.js" "$out/fireworks-5.js"; cp "$here/fireworks/daylight.js" "$out/daylight-7.js" # their pictures: fireworks/sprites.py
# Package only the playable module. The versioned directory also versions its imports.
stack="$out/stack-3"
mkdir -p "$stack"
cp "$here/stack-booth.js" "$out/stack-booth-3.js"
cp "$here/stack-booth.html" "$stack/booth.html"
cp "$here/stack-display.js" "$stack/display.js"
cp "$here/../lip-mask/product.js" "$stack/"
for file in game.js game.css config.js engine.js scene.js effects.js feedback.js sky.js; do
  sed 's#../../public/jjim/#../../jjim/#g;s#\.\./lip-mask/product\.js#./product.js#g' "$here/../stack-game/$file" > "$stack/$file"
done
# Versioned reviewed B clothing corrections. Both static JS and lazy binary models
# use the same validated overlay. Leave all original model files available.
for f in "$here"/wear/garment_fit_data_[0-9]*.js; do
  part=${f##*data_}; part=${part%.js}; cp "$f" "$out/garment-fit-data-2-$part.js"
done
cp "$here/wear/garment_fit.js" "$out/garment-fit-1.js"
python3 "$here/patch_garment_fit.py" "$out/index.html"

# Match the checked-in sled HUD script cache keys without rebuilding unrelated runtime changes.
sed -i -E 's#mission-27\.js(\?[^"]*)?"#mission-27.js?v=sled-drag-4"#g; s#ds-icons-3\.js(\?[^"]*)?"#ds-icons-3.js?v=sled-drag-4"#g' "$out/index.html"

python3 "$here/patch_lip_care.py" "$out"
