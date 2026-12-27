# the duffle coat as in the drawing: a short coat that ends at the hips, sleeves that close round the arm. fit.py had made it a dress and left the under side of the cuffs behind.
# python3 village-art/ddalba/wear/red/short.py   from the top of the repository: wear/red/red-1.bin (what fit.py wrote) -> public/village-ddalba/red/red-2.bin
import sys,json,struct;sys.path.insert(0,'village-art/ddalba/wear')
from meshy import *
b=open('village-art/ddalba/wear/red/red-1.bin','rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);b=b[4+n:];out={};blob=b''
def add(x):
    global blob
    at=len(blob);blob+=x+b'\0'*(-len(x)%4);return[at,len(x)]
def get(k,q,t,c):o,l=H[k][q];return np.frombuffer(b[o:o+l],t).reshape(-1,c)
h=H['Coat'];pl=h['plain'];lo,sz=A(h['b'][:3]),A(h['b'][3:]);p=lo+get('Coat','p','<u2',3)/65535*sz;f=get('Coat','i','<u2',3).astype(int);w8=get('Coat','w','u1',8);n0=get('Coat','n','i1',4)
w=np.zeros((len(p),len(NAMES)))
for j in range(4):np.add.at(w,(np.arange(len(p)),w8[:,j]),w8[:,4+j]/255)
arm=[ID[a+e] for a in('UpperArm','Forearm','Hand') for e in('.L','.R')];q=w[:,arm].sum(1);co=np.arange(len(p))<pl;sg=np.where(p[:,0]>0,1,-1)
# --- sleeve: along the arm and across it
B0,B1=A([.208,.930]),A([.366,.708]);d=B1-B0;lt=L(d);d=d/lt;r=np.c_[abs(p[:,0]),p[:,1]]-B0;al=r@d;pe=r@A([-d[1],d[0]]);s=sm(.12,.42,q)*co
low=.058;pin=np.where(pe<-low,-low+(pe+low)*.28,pe);far=sm(.10,.24,al)*s;pe2=pe*(1-far)+pin*far
o=p.copy();a2=B0+al[:,None]*d+pe2[:,None]*A([-d[1],d[0]]);o[:,0]=sg*(abs(p[:,0])*(1-s)+a2[:,0]*s);o[:,1]=p[:,1]*(1-s)+a2[:,1]*s
full=co&(q>.93)&(al>.10)
for g in(1,-1): # the whole cuff turns with the arm
    k=co&(sg==g)&(al>.13)&(q>.30);t=cKDTree(np.c_[al[full&(sg==g)]*3,p[full&(sg==g)][:,2]]);dd,j=t.query(np.c_[al[k]*3,p[k][:,2]],8);u=w[full&(sg==g)][j].mean(1);e=(sm(.13,.22,al[k])*sm(.30,.50,q[k]))[:,None];w[k]=w[k]*(1-e)+u*e
# --- length: the pegs keep their size, the cloth between and below them gets shorter
short=lambda y:np.interp(y,[.49,.62,.70,.76,.84,.88],[.592,.672,.744,.782,.860,.88])
o[:,1]=np.where(co,o[:,1]+(np.where(p[:,1]<.88,short(p[:,1]),p[:,1])-p[:,1])*(1-s),o[:,1])
def put(k,q_):
    m=normals(q_[:pl],f[(f<pl).all(1)]);N=n0.copy();N[:pl,:3]=(m*127).round();l=q_.min(0);z=np.ptp(q_,0)
    out[k]={**h,'b':[round(float(x),6) for x in(*l,*z)],'p':add(((q_-l)/z*65535).round().astype('<u2').tobytes()),'n':add(N.tobytes()),'u':add(get('Coat','u','u1',4).tobytes()),'i':add(get('Coat','i','u1',4).tobytes() if h['i'][1]%4==0 else b[h['i'][0]:sum(h['i'])]),'w':add(pack(w).tobytes()),'c':add(get('Coat','c','u1',4).tobytes())};print(k,l.round(3),q_.max(0).round(3))
put('Coat',o)
# over the wide skirts it opens a little; the sleeves stay on the arms
y=o[:,1];k=(sm(.80,.60,y)*(1-s)*co)[:,None];wide=o.copy();wide[:,[0,2]]=(o[:,[0,2]]-[0,.155])*(1+k*A([.20,.38]))+[0,.155];put('CoatWide',wide)
for k in H:
    if k not in out:out[k]={**H[k],**{q_:add(b[H[k][q_][0]:sum(H[k][q_])]) for q_ in 'pnuiwc' if q_ in H[k]}}
for k in('Plaid','PlaidU'):t=out[k]['b'];top=t[1]+t[4];t[4]=round(t[4]*.86,6);t[1]=round(top-t[4],6) # the skirt shows under the coat by a third of its length
j=json.dumps(out,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(V+'red/red-2.bin','wb').write(struct.pack('<I',len(j))+j+blob)
