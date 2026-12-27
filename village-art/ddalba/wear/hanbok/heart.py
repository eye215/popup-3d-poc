from kit import *
mix=lambda o,c,m:o+(c-o)*m[:,None]
g=H('public/village-ddalba/hairs/boot.webp');go=(g.h>24)&(g.h<56)&(g.s>.30);cr=(g.s<.20)&(g.v>150);le=~(go|cr);print(go.mean(),cr.mean(),le.mean(),np.median(g.c[le],0))
m=g.soft(cr*1.,.9);gm=g.soft(go*1.,.8);l=g.shade(le*1.,.5,1.2,.85)
for i,(c,w,k) in enumerate(((A(255,180,142),P['cream'],A(246,122,106)),(P['lilac'],P['white'],P['silver']),(P['mint'],P['cream'],P['gold']),(A(196,52,70),P['cream'],P['gold']),(P['ivory'],P['white'],P['gold'])),1):g.save(mix(mix(c*l,w*g.shade(cr*1.,.6,1.12),m),k*g.shade(go*1.,.6,1.25),gm),f'pink{i}.webp')
