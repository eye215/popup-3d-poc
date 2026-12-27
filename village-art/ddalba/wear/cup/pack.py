# the strawberry cupcake bag (bag 6) and its gold chains, one per outfit. python3 village-art/ddalba/wear/cup/pack.py <work folder with cup_out.json and cup.webp>
# -> public/village-ddalba/bags/cup-1.bin (same layout as hanbok/clothes-1.bin) and cup-1.webp. bake.py draws the picture and the lighter shape, chains.py hangs it on the shoulder; both need files from the GLB that are not in the repository
import sys,json,base64,struct,shutil,numpy as np
W=sys.argv[1].rstrip('/')+'/';O='public/village-ddalba/bags/';o=json.load(open(W+'cup_out.json'));blob=b'';head={};D=lambda s,t:np.frombuffer(base64.b64decode(s),t)
def add(b):
    global blob
    blob+=b'\0'*(-len(blob)%4);q=[len(blob),len(b)];blob+=b;return q
for k,m in o['M'].items():
    if k=='Chain55':continue
    p=D(m['p'],'<f4').reshape(-1,3);lo=p.min(0);sz=np.ptp(p,0);u=D(m['u'],'<f4') if 'u' in m else None;n=D(m['n'],'i1').reshape(-1,4).copy();n[:,3]=0
    k=k.replace('Chain5','ChainCup');head[k]={'b':[round(float(x),6) for x in(*lo,*sz)],'p':add(((p-lo)/sz*65535).round().astype('<u2').tobytes()),'n':add(n.tobytes()),'c':add(base64.b64decode(m['c'])),'i':add(base64.b64decode(m['i']))}
    if u is not None:head[k]['u']=add((u*65535).round().astype('<u2').tobytes())
head['BagCup']['z']=o['Z'][:5];h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(O+'cup-1.bin','wb').write(struct.pack('<I',len(h))+h+blob);shutil.copyfile(W+'cup.webp',O+'cup-1.webp');print((len(h)+len(blob))//1024,'KB')
