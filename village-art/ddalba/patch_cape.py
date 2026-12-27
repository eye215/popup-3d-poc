# the fur cape (top 16, wear/cape.py) and the strawberry cupcake bag (bag 6, wear/cup/). Shapes and pictures come after the map has started, in cape/ and bags/, the same way as the hanbok's. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("HB.ready=fetch('hanbok/clothes-1.bin').then(","HB.ready=Promise.all(['hanbok/clothes-1.bin','cape/cape-1.bin','bags/cup-1.bin'].map(f=>fetch(f).then(")
# c: colours of its own; plain: from there on the points have no picture; z: a bag, how far it moves for each outfit; no w: all of it follows the chest
r("c:new Uint8Array(q.length/3*4).map((x,i)=>i%4<3?255:150).buffer","c:m.c?cut(m.c):new Uint8Array(q.length/3*4).map((x,i)=>i%4<3?255:150).buffer")
r("u:Float32Array.from(new Uint16Array(cut(m.u)),x=>x/65535).buffer,w:cut(m.w)}","u:m.u&&Float32Array.from(new Uint16Array(cut(m.u)),(x,i)=>m.plain&&i>=m.plain*2?i%2-1:x/65535).buffer,w:m.w?cut(m.w):RIG.names.indexOf('Chest')}")
r("HB.base[k]=load(k,62)}HB.ok=true;DR.again()})","if(m.z)BAGZ[k]=m.z;HB.base[k]=load(k,62);if(!m.w){wears.push(WEAR[k]=HB.base[k]);if(m.z)WEAR[k].pic={f:'bags/cup-1.webp',rgb:[246,196,170]}}}}))).then(()=>{HB.ok=true;DR.again()})")
r("{f:`hanbok/${f}-${v}.webp`","{f:`${f==='cape'?f:'hanbok'}/${f}-${v}.webp`")
r("const wearOf=(k,l)=>{const v=","""/* where the cupcake hangs: like the other bags, but over a wide skirt, a hanbok or the cape it stays in front of the cloth */
const cupAt=l=>l.top>5&&l.top<11?4:(l.top===5?2:0)+(l.bot===6?1:0);
const wearOf=(k,l)=>{if(l.bag===6&&(k==='bag'||k==='chain'))return!HB.ok?'':k==='bag'?'BagCup':'ChainCup'+cupAt(l);const v=""")
r("if(k==='top'&&l.top>12)return HB.ok?","if(k==='top'&&l.top===16)return HB.ok?colourOf('Cape','cape',v):'Shearling';\nif(k==='top'&&l.top>12)return HB.ok?")
r("BAGZ[n][outfit(l)]","BAGZ[n][n==='BagCup'?cupAt(l):outfit(l)]")
r("l.shoe===5?HB.load()","l.shoe===5||l.top===16||l.bag===6?HB.load()")
r("?l[k]>12&&l[k]<15:k==='shoe'&&l.shoe===5);","?l[k]>12&&l[k]<15||k==='top'&&l.top===16:k==='shoe'&&l.shoe===5||k==='bag'&&l.bag===6);")
open(d+'/index.html','w').write(s)
