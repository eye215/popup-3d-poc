import numpy as np,sys
from PIL import Image,ImageDraw
def draw(p,c,i,w=460,box=None,ax=(0,1,2)):
    p=p[:,ax];lo,hi=(p.min(0),p.max(0)) if box is None else box;s=(w-20)/max(hi[0]-lo[0],hi[1]-lo[1]);im=Image.new('RGB',(w,w),'#fdeff4');d=ImageDraw.Draw(im)
    x=10+(p[:,0]-lo[0])*s;y=w-10-(p[:,1]-lo[1])*s
    for f in i[np.argsort(p[i][:,:,2].mean(1))]:d.polygon([(x[k],y[k]) for k in f],fill=tuple((np.clip(c[f].mean(0),0,1)*255).astype(int)))
    for v in np.linspace(lo[0],hi[0],5):d.text((10+(v-lo[0])*s,2),'%.2f'%v,fill='black')
    for v in np.linspace(lo[1],hi[1],7):d.text((0,w-12-(v-lo[1])*s),'%.2f'%v,fill='black')
    return im
if __name__=='__main__':
    m=np.load('moon.npz');b=np.load('bow.npz') if __import__('os').path.exists('bow.npz') else None;ims=[draw(m['p'],m['c'],m['i'],700)]
    from an import L;h=L('ChHair3');s=h[2][:,3]>150;print(np.unique(h[2][:,3],return_counts=True));f=h[3][s[h[3]].all(1)];ims.append(draw(h[0],h[2][:,:3]/255*1.0,h[3],500));ims.append(draw(h[0],h[2][:,:3]/255,f,500))
    I=Image.new('RGB',(1700,700),'white');x=0
    for q in ims:I.paste(q,(x,0));x+=q.width
    I.save('look.png')
