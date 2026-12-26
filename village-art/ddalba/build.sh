#!/usr/bin/env bash
# Rebuilds public/village-ddalba from base.html, the patches and the small models.
# Needs python3 with numpy, scipy, scikit-image and fast-simplification.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); out=$root/public/village-ddalba; shared=$root/public/village
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; mkdir -p "$t"/{w/tree,sm,vil,braid}
cp "$shared"/{models,props,shop,people,hair2,test}.js "$t/w/tree/"; cp "$here/base.html" "$t/w/tree/index.html"
cp "$here"/{patch,patch2,patch3,patch4,patch5,patch6,patch7,patch8,patch9,patch10,patch11,patch12,patch13,patch14,patch15}.py "$here"/{smoothie,dress}.js "$t/sm/"; cp "$out/hair3-4.js" "$t/braid/hair3.js"
python3 "$here/make.py" "$t/vil/village.js"
cd "$t"; python3 sm/patch.py; python3 sm/patch2.py; python3 sm/patch3.py; python3 sm/patch4.py; python3 sm/patch5.py; python3 sm/patch6.py; python3 sm/patch7.py; python3 sm/patch8.py; python3 sm/patch9.py; python3 sm/patch10.py; python3 sm/patch11.py; python3 sm/patch12.py; python3 sm/patch13.py; python3 sm/patch14.py; python3 sm/patch15.py
# the big model files are the same as the other village's, so both pages load one copy
sed -i -E 's#src="(models|props|shop|people|hair2|test|steps-2|relay-2|together-3)\.js"#src="../village/\1.js"#g' w/make/index.html
python3 "$here/booth.py" w/make/index.html
cp w/make/index.html w/make/mission-7.js w/make/dress-18.js w/make/hair3-4.js w/make/village-4.js "$out/"
cp "$here/gift.js" "$out/gift-4.js"
