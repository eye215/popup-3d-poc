# shared by jar.py and truck.py: packing for the page, colour blends and letter outlines
# letters use Jost (SIL Open Font License): npm pack @fontsource/jost, unpack it, and give its files/ folder as the first argument
import numpy as np,json,base64,sys
import mapbox_earcut as ec
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon
OUT={};e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def add(k,p,n,c,i):n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);OUT[k]=dict(p=e(p.astype('f4')),n=e(np.c_[(n*127).round(),np.zeros(len(n))].astype('i1')),c=e(np.c_[(c*255).clip(0,255).round(),np.full(len(c),255)].astype('u1')),i=e(i.astype('u2')));print(k,len(p),len(i))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));mix=lambda a,b,t:np.asarray(a)*(1-t[:,None])+np.asarray(b)*t[:,None]
FT={w_:TTFont(sys.argv[1]+'/jost-latin-%d-normal.woff2'%w_) for w_ in(400,500,600)}
def flat(rec,n_=6):
    C=[];cur=[]
    for op,ar in rec:
        if op=='moveTo':cur=[ar[0]]
        elif op=='lineTo':cur.append(ar[0])
        elif op=='qCurveTo':
            pts=list(ar);p0=cur[-1]
            for q in range(len(pts)-1):
                c1=pts[q];e1=pts[q+1] if q==len(pts)-2 else ((pts[q][0]+pts[q+1][0])/2,(pts[q][1]+pts[q+1][1])/2)
                cur+=[((1-t)**2*p0[0]+2*t*(1-t)*c1[0]+t*t*e1[0],(1-t)**2*p0[1]+2*t*(1-t)*c1[1]+t*t*e1[1]) for t in np.arange(1,n_+1)/n_];p0=e1
        elif op=='curveTo':p0=cur[-1];a_,b_,d_=ar;cur+=[tuple((1-t)**3*np.array(p0)+3*t*(1-t)**2*np.array(a_)+3*t*t*(1-t)*np.array(b_)+t**3*np.array(d_)) for t in np.arange(1,n_+1)/n_]
        elif op in('closePath','endPath'):
            if len(cur)>2:C.append(np.array(cur));cur=[]
    return C
