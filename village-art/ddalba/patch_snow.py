# the snow hanbok: jacket (top 15, with its tassel), skirt (bottom 15), boots, flower bag and ear muffs. snow-2.js, made by wear/snow/, and pictures in hairs/. Runs after patch_hanbok.py
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# the ear muffs were made to lie on the outside of each hair, far from the ears of the big ones. The cups go onto the ears (AT: how far out and how far forward, for each hair; the two long wavy ones cover the ears, there the cups lie on the hair), the band comes in with them and goes into the hair
MUFF='''{const Y=1.235,AT=[[.44,.17],[.465,.255],[.355,.12],[.335,.10],[.335,.10],[.36,.14],[.485,.17],[.352,.175]],sm=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));for(let n=0;n<8;n++){const m=MODELS['EarMuff'+n],p=new Float32Array(m.p.slice(0));let a=9,b=0;for(let i=0;i<p.length;i+=3)if(p[i+1]<1.3){a=Math.min(a,Math.abs(p[i]));b=Math.max(b,Math.abs(p[i]))}const x=(a+b)/2;for(let i=0;i<p.length;i+=3){const k=1-sm((p[i+1]-1.42)/.30),g=Math.sign(p[i]);p[i]-=g*(x-AT[n][0])*k*Math.min(1,Math.abs(p[i])/.2);p[i+1]+=(Y-1.30)*k;p[i+2]+=(AT[n][1]-.10)*k}MODELS['EarMuff'+n]={...m,p:p.buffer}}}'''
r('<script src="boots-2.js"></script>','''<script src="boots-2.js"></script><script src="snow-2.js"></script><script>'''+MUFF+'''</script>''')
r("'ShoePink','PinkLow','PinStar0'","'ShoePink','PinkLow','Jeogori','JeoSkirt','JeoBall','HanSkirt','HanDark','HanBoot','HanLow','BagFlower',...[0,1,2,3,4,5,6,7].map(n=>'EarMuff'+n),...[1,2,3,4,5].flatMap(b=>['ChainJ'+b+0,'ChainJ'+b+1]),'PinStar0'")
r("...[1,2,3,4].flatMap(b=>[0,1,2,3,4]","...[1,2,3,4,5].flatMap(b=>[0,1,2,3,4]")
r("'HatBon','HatWin'],bag:['','BagLips','BagHeart','BagMoon','BagBunny']","'HatBon','HatWin','EarMuff'+l.hair],bag:['','BagLips','BagHeart','BagMoon','BagBunny','BagFlower']")
r("...[1,2,3,4].map(b=>'Chain'","...[1,2,3,4,5].map(b=>'Chain'")
r("const wear0=(k,l)=>","const wear0=(k,l)=>k==='chain'&&l.top===15&&l.bag?'ChainJ'+l.bag+outfit(l):k==='top'&&l.top===15&&(l.bot<6||l.bot>12)?l.bot<6?'JeoBall':'JeoSkirt':")
r("'PinkLow':'ShoePink'],chain","'PinkLow':'ShoePink','',l.top>5&&l.top<10?'HanLow':'HanBoot'],chain")
r("'BaseTop','Shearling'],bot:","'BaseTop','Shearling','','','Jeogori'],bot:")
r("...Array(5).fill(''),'BaseBot']","...Array(5).fill(''),'BaseBot','','',l.botd?'HanDark':'HanSkirt']")
r("if(l.shoe===1||l.shoe===4){","if(l.shoe===1||l.shoe===4||l.shoe===6){")
r("l.top>12||l.bot>12||l.shoe===5?HB.load()","l.top>12&&l.top<15||l.bot>12&&l.bot<15||l.shoe===5?HB.load()")
r("?l[k]>12:k==='shoe'","?l[k]>12&&l[k]<15:k==='shoe'")
r("(l.bot===6||l.bot>11?1:0);","(l.bot===6||l.bot===12?1:0);") # the snow skirt stands out as far as the balloon skirts
r("k==='chain'||k==='hand'?-1:DR.variant(k,l)","k==='chain'||k==='hand'||k==='bot'&&l.bot===15?-1:DR.variant(k,l)")
r("hatOf=l=>l.head>=HATS&&l.top!==10?","hatOf=l=>l.head>=HATS&&l.head<7&&l.top!==10?")
r("...(hatOf(l)<0?[]:['head'])","...(l.head<HATS||l.top===10?[]:['head'])")
r("WEAR.PinkLow.pic=WEAR.ShoePink.pic;","WEAR.PinkLow.pic=WEAR.ShoePink.pic;for(const[f,rgb,...k]of[['jeo',[252,234,230],'Jeogori','JeoSkirt','JeoBall'],['han-0',[208,186,245],'HanSkirt'],['han-1',[128,96,196],'HanDark'],['hanb',[140,94,76],'HanBoot','HanLow'],['flo',[255,208,221],'BagFlower'],['ear',[255,226,230],...[0,1,2,3,4,5,6,7].map(n=>'EarMuff'+n)]]){const pic={f:`hairs/${f}.webp`,rgb};for(const n of k)WEAR[n].pic=pic}")
r("else gl.clearColor(.992,.937,.957,1);gl.clear(","else gl.clearColor(...(k==='head'&&l.head===7?[1,1,1]:[.992,.937,.957]),1);gl.clear(")
r("g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}","g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height);if(k==='head'&&l.head===7){g.globalCompositeOperation='multiply';g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height);g.fillStyle='#fdeff4';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'}}") # pale muffs on a pale card: only the picture gets deeper, on white, then the card's own pink over it
open(d+'/index.html','w').write(s)
