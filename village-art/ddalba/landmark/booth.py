# the pink photo booth of originals/photobooth.glb, shape untouched: its flat colours become point colours. Run from the repository root; writes booth-2.js
import json,struct,base64,numpy as np
b=open('village-art/originals/photobooth.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};W=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];w=W[a['type']];d=np.dtype(CT[a['componentType']])
    return np.ndarray((a['count'],w),d,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',w*d.itemsize),d.itemsize)).copy()
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
assert not any({'rotation','scale','matrix'}&set(o) or 'children' in o for o in g['nodes']);off={o['mesh']:o.get('translation',[0,0,0]) for o in g['nodes']}
P,N,C,F,k=[],[],[],[],0
for mi,m in enumerate(g['meshes']):
    for p in m['primitives']:
        q=acc(p['attributes']['POSITION'])+np.array(off[mi],'f4');t=g['materials'][p['material']];c=srgb(np.array(t['pbrMetallicRoughness']['baseColorFactor'][:3]))
        if 'diffuser' in t['name']:c=np.array([1.,.97,.93]) # the lit strips
        P.append(q);N.append(acc(p['attributes']['NORMAL']));C.append(np.tile(np.r_[c*255,255].round().astype('u1'),(len(q),1)));F.append(acc(p['indices']).reshape(-1,3).astype(int)+k);k+=len(q)
P,N,C,F=map(np.concatenate,(P,N,C,F));assert k<65536
P=P-[(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2]
e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
s='/* village-art/originals/photobooth.glb, built by village-art/ddalba/landmark/booth.py */\nwindow.MODELS.PhotoBooth='+json.dumps(dict(p=e(P.astype('<f4')),n=e(np.c_[(N*127).round(),np.zeros(k)].astype('i1')),c=e(C),i=e(F.astype('<u2'))))+';\n'
open('public/village-ddalba/booth-2.js','w').write(s);print(k,len(F),P.min(0).round(2),P.max(0).round(2),len(s)//1024,'KB')
