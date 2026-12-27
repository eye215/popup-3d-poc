from kit import *
mix=lambda o,c,m:o+(c-o)*m[:,None]
def go(npz,pic,out,cap,rib,cl,leaf,y,x):
    g=G(npz,pic);c=cl(g);lf=leaf(g) if leaf else np.zeros(len(g.v),bool);c&=~lf;r=c&(g.p[:,1]<y)&(abs(g.p[:,0])<x)&(g.p[:,2]>.2);c&=~r;o=g.c.copy();print(out,c.sum(),r.sum())
    for m,k in((c,cap),(r,rib),(lf,P['forest'])):
        if m.any():o=mix(o,k*g.shade(m*1.,.55,1.22,.9),g.soft(m*1.,.9))
    g.save(o,out)
go('var/HatBon.npz','var/one/bon.webp','bon6.webp',A(255,214,190),A(236,96,82),lambda g:(g.s>.40)&(g.h>24)&(g.h<54),lambda g:(g.h>47)&(g.h<130)&(g.s>.3)&(g.v<165),1.04,.29)
go('var/HatWin.npz','var/one/win.webp','win3.webp',A(255,180,142),A(236,96,82),lambda g:((g.h>70)&(g.h<260)&(g.s>.06))|(g.v<118),None,1.115,.32)
