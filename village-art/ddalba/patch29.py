# the pink heart boots: boots-1.js, made by wear/pinkboots.py, and their picture hairs/boot.webp
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="boots-1.js"></script>')
r("'HatBon','HatWin','BagBunny','PinStar0'","'HatBon','HatWin','BagBunny','ShoePink','PinkLow','PinStar0'")
r("l.top>5&&l.top<10?'BootsLow':'ShoeBoots']","l.top>5&&l.top<10?'BootsLow':'ShoeBoots','',l.top>5&&l.top<10?'PinkLow':'ShoePink']")
r("['BagBunny','bun',230,204,178]])WEAR[k].pic={f:`hairs/${f}.webp`,rgb};","['BagBunny','bun',230,204,178],['ShoePink','boot',240,110,130]])WEAR[k].pic={f:`hairs/${f}.webp`,rgb};WEAR.PinkLow.pic=WEAR.ShoePink.pic;")
r("WEAR[wearOf('bag',l)]].map(m=>m?.pic","WEAR[wearOf('bag',l)],WEAR[wearOf('shoe',l)]].map(m=>m?.pic")
r("if(l.shoe===1){const m=WEAR.ShoeCloud;","if(l.shoe===1||l.shoe===4){const m=WEAR[l.shoe===4?'ShoePink':'ShoeCloud'];")
open(d+'/index.html','w').write(s)
