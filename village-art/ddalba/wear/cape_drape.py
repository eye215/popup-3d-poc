# the fur cape's file is wide and flat (its snowflakes too), so it looked squashed. Collar, bow and band stay; the cloth below hangs longer and closer
# python3 village-art/ddalba/wear/cape_drape.py   from the top of the repository: wear/cape-1.bin (from cape.py) -> public/village-ddalba/cape/cape-2.bin
import struct,json,numpy as np
TOP,LONG,CLOSE=.905,1.42,.13 # where the cloth begins, how much longer it gets, how much closer it hangs at the hem
b=open('village-art/ddalba/wear/cape-1.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);B=bytearray(b[4+n:]);m=h['Cape'];q=m['plain']
g=lambda k,t,c:np.frombuffer(bytes(B[m[k][0]:m[k][0]+m[k][1]]),t).reshape(-1,c)
bb=np.array(m['b']);p=g('p','<u2',3)/65535*bb[3:]+bb[:3];nr=g('n','i1',4).astype(float)
def drape(p):
    d=np.maximum(TOP-p[:,1],0);e=.03;s=np.where(d<e,d*d/(2*e),d-e/2);t=np.clip(d/.16,0,1);t=t*t*(3-2*t);o=p.copy();o[:,1]-=(LONG-1)*s;o[:,0]*=1-CLOSE*t;return o
o=p.copy();o[:q]=drape(p[:q]);J=np.stack([(drape(p[:q]+e)-drape(p[:q]-e))/2e-4 for e in np.eye(3)*1e-4],-1)
k=np.einsum('nji,nj->ni',np.linalg.inv(J),nr[:q,:3]);nr[:q,:3]=k/np.linalg.norm(k,axis=1)[:,None]*127
lo=o.min(0);sz=o.max(0)-lo;m['b']=[round(float(x),6) for x in(*lo,*sz)]
for a,x in(('p',((o-lo)/sz*65535).round().astype('<u2')),('n',nr.round().astype('i1'))):B[m[a][0]:m[a][0]+m[a][1]]=x.tobytes()
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open('public/village-ddalba/cape/cape-2.bin','wb').write(struct.pack('<I',len(j))+j+B);print(o[:q].min(0).round(3),o[:q].max(0).round(3))
