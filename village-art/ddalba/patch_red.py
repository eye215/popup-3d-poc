# the red duffle coat (top 17) its plaid skirt (bottom 16), the cherry bag (bag 7, on the chains of the cupcake) and the red bow (head 8), made by wear/red/fit.py. Shapes and pictures are in red/ and come after the map has started, the same way as the hanbok's. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("'bags/cup-1.bin'].map(","'bags/cup-1.bin','red/red-2.bin'].map(")
r("HB.base[k]=load(k,62);if(!m.w){","HB.base[k]=load(k,62);if(REDS[k]){wears.push(WEAR[k]=HB.base[k]);WEAR[k].pic=REDS[k]}else if(!m.w){")
r("const HB={ok:false,","const REDS=(c=>(p=>({Coat:c,CoatWide:c,Plaid:p,PlaidU:p}))({f:'red/plaid.webp',rgb:[150,72,62]}))({f:'red/coat.webp',rgb:[200,44,60]});REDS.BagCherry={f:'red/cherry.webp',rgb:[214,40,60]};for(let i=0;i<8;i++)REDS['BowRed'+i]={f:'red/bow.webp',rgb:[222,44,64]};\nconst HB={ok:false,")
r("const v=k==='lid'||k==='arm'","""if(k==='top'&&l.top===17)return!HB.ok?'Shearling':l.bot<6||l.bot>12&&l.bot<16?'CoatWide':'Coat'; // open below over the wide skirts
if(k==='bot'&&l.bot===16){const u=l.top===5||l.top>11;return HB.ok?u?'PlaidU':'Plaid':u?'SuitBot':'BaseBot'}
const v=k==='lid'||k==='arm'""")
r("if(l.bag===6&&(k==='bag'||k==='chain'))return!HB.ok?'':k==='bag'?'BagCup'","if(k==='head'&&l.head===8)return HB.ok?'BowRed'+l.hair:'';if(l.bag>5&&(k==='bag'||k==='chain'))return!HB.ok?'':k==='bag'?l.bag===7?'BagCherry':'BagCup'")
r("n==='BagCup'?cupAt","l.bag>5?cupAt")
r("k==='bag'&&l.bag===6)","k==='bag'&&l.bag>5||k==='head'&&l.head===8)")
r("(l.head===1||l.head===3)?-1.15","(l.head===1||l.head===3||l.head===8)?-1.15")
r("l.shoe===5||l.top===16||l.bag===6?HB.load()","l.shoe===5||l.top>15||l.bot===16||l.bag>5||l.head===8?HB.load()")
r("k==='top'&&l.top===16:k==='shoe'&&l.shoe===5||","k==='top'&&l.top>15||k==='bot'&&l.bot===16:k==='shoe'&&l.shoe===5||")
open(d+'/index.html','w').write(s)
