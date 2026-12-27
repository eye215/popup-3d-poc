# the mint set: snowflake cape (top 18), snowflake skirt (bottom 17) and the round snowflake bag (bag 8, in the left hand, without a chain), made by wear/mint/fit.py. Files: mint/. Runs after patch_red.py
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("'red/red-2.bin'].map(","'red/red-2.bin','mint/mint-1.bin'].map(")
r("REDS.BagCherry={","REDS.MintCape={f:'mint/cape.webp',rgb:[176,212,194]};REDS.MintSkirt=REDS.MintSkirtU={f:'mint/skirt.webp',rgb:[250,240,232]};REDS.BagSnow={f:'mint/bag.webp',rgb:[214,204,244]};REDS.BagCherry={")
r("if(k==='top'&&l.top===17)return","if(k==='top'&&l.top===18)return HB.ok?'MintCape':'Shearling';if(k==='bot'&&l.bot===17){const u=l.top===5||l.top>11&&l.top<16||l.top===17;return HB.ok?u?'MintSkirtU':'MintSkirt':u?'SuitBot':'BaseBot'}\nif(k==='top'&&l.top===17)return")
r("if(l.bag>5&&(k==='bag'||k==='chain'))return","if(k==='chain'&&l.bag===8)return'';if(l.bag>5&&(k==='bag'||k==='chain'))return")
r("k==='bag'?l.bag===7?'BagCherry':'BagCup'","k==='bag'?['BagCup','BagCherry','BagSnow'][l.bag-6]")
r("l.bot===16||l.bag>5","l.bot>15||l.bag>5");r("k==='bot'&&l.bot===16:k==='shoe'","k==='bot'&&l.bot>15:k==='shoe'")
open(d+'/index.html','w').write(s)
