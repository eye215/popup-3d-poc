# colours and patterns for what came in one only (snow boots, snow jacket, duffle coat, plaid skirt, mint cape and skirt, ear muffs, red bow, four bags): pictures more/<name>-<number>.webp, made by wear/variants.py.
# What they are called: VAR in dress.js; which thing takes which picture: MORE. Number 0 is the thing as it was. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("const wearOf=(k,l)=>{if(k==='head'&&l.head===8)","const wear1=(k,l)=>{if(k==='head'&&l.head===8)")
r("k==='bot'&&l.bot===15?-1:DR.variant(k,l)","k==='bot'&&l.bot===15||MORE[k]?.[l[k]]?-1:DR.variant(k,l)")
r("const HB={ok:false,","const MORE={top:{15:'jeo',17:'coat',18:'mcape'},bot:{16:'plaid',17:'mskirt'},head:{7:'ear',8:'bow'},bag:{5:'flo',6:'cup',7:'cherry',8:'snow'},shoe:{6:'hanb'}},STAND=['','Shearling','SuitBot','BaseBot'];/* STAND: what is worn until the shapes are there */\nconst HB={ok:false,")
r("`${f==='cape'?f:'hanbok'}/${f}-${v}.webp`","`${f==='cape'?f:Object.values(MORE).some(o=>Object.values(o).includes(f))?'more':'hanbok'}/${f}-${v}.webp`")
r("/* puts on what body b and hair hh,","const wearOf=(k,l)=>{const n=wear1(k,l),f=MORE[k]?.[l[k]],v=f?DR.variant(k,l):0;return v>0&&!STAND.includes(n)?colourOf(n,f,v):n};\n/* puts on what body b and hair hh,")
r("['BagBunny','BagFlower'][l.bag-4]:n]","['BagBunny','BagFlower'][l.bag-4]:n.split('_')[0]]") # a bag in another colour hangs in the same place
open(d+'/index.html','w').write(s)
