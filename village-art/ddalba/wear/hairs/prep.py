import sys,json,struct,numpy as np,glob,trimesh,fast_simplification as fs
U='originals/';ID=['579eb88d','cfd6833e','3116846b','5569a474','1a29adc9']
def go(k):
    f=glob.glob(U+ID[k]+'*')[0];b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    A=lambda i,t,w:np.frombuffer(B,t,g['accessors'][i]['count']*w,g['bufferViews'][g['accessors'][i]['bufferView']].get('byteOffset',0)+g['accessors'][i].get('byteOffset',0)).reshape(-1,w)
    p=g['meshes'][0]['primitives'][0];v=A(p['attributes']['POSITION'],'f4',3);t=A(p['indices'],{5125:'u4',5123:'u2'}[g['accessors'][p['indices']]['componentType']],1).reshape(-1,3).astype('i8')
    u,inv=np.unique(v.round(6),axis=0,return_inverse=True);t=inv.reshape(-1)[t]
    a,b_=fs.simplify(u.astype('f4'),t.astype('i4'),target_count=90000,agg=3);m=trimesh.Trimesh(a,b_,process=True);c=m.split(only_watertight=False);np.savez('lo%d.npz'%k,v=m.vertices,f=m.faces)
    V=np.array(m.vertices);x=V[(abs(V[:,0]-0)<.02)];print(k,len(m.faces),'watertight',m.is_watertight,'parts',sorted([len(q.faces) for q in c],reverse=True)[:6])
go(int(sys.argv[1]))
