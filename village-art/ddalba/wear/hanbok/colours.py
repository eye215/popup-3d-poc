import sys;from kit import *
which=sys.argv[1]
def mix(o,c,m):return o+(c-o)*m[:,None]
def jeo_uv(p,q): # along the sleeve and round it on the sleeves, round the body and up on the body
    sx=np.sign(p[:,0])+(p[:,0]==0);sh=A(.18,.925,.155);w=A(.333,.732,.183);U=(w-sh)/np.linalg.norm(w-sh);r=p*np.c_[sx,1+0*sx,1+0*sx]-sh;al=r@U;ot=r-al[:,None]*U;arm=(al>.035)&(np.linalg.norm(ot,axis=1)<.13)&(p[:,1]>.6)
    e=np.cross(U,[0,0,1]);u=np.where(arm,np.arctan2(ot[:,2],ot@e)*.085,np.arctan2(p[:,0],p[:,2]-.155)*.20);return u,np.where(arm,al,p[:,1])
if which=='jeog':
    g=G('var/one/jeog.npz','var/one/jeog.webp');pink=((g.h>300)|(g.h<14))&(g.s>.10)&(g.c[:,0]>g.c[:,1]+14)&(g.c[:,2]>g.c[:,1]);rib=g.ribbon(-.17,.068,.887);leaf=(g.h>45)&(g.h<140)&(g.s>.25)&(g.v<205)&~rib;trim=(g.s<.30)&~pink&~rib;pink&=~rib
    m={k:g.soft(v*1.,1.) for k,v in dict(pink=pink,leaf=leaf,trim=trim,rib=rib).items()};cl=~(pink|leaf|trim|rib);S0=g.shade(cl*1.,.62,1.2)
    def make(name,cloth,ribbon,trimc,pet,lf):
        o=cloth*S0;o=mix(o,lf*g.shade(leaf*1.),m['leaf']);o=mix(o,pet*g.shade(pink*1.,.6,1.25),m['pink']);o=mix(o,ribbon*g.shade(rib*1.,.6,1.2),m['rib']);o=mix(o,trimc*g.shade(trim*1.,.6,1.1),m['trim']);g.save(o,name)
    make('jeog0.webp',A(255,214,190),A(248,126,110),P['cream'],P['pink'],P['forest']);make('jeog1.webp',P['pink'],P['rose'],P['cream'],P['white'],P['sage']);make('jeog2.webp',P['lilac'],P['navy'],P['white'],P['white'],P['violet']);make('jeog3.webp',P['teal'],A(96,160,162),P['cream'],P['cream'],P['mint']);make('jeog4.webp',P['cherry'],P['wine'],P['cream'],P['blush'],P['gold']);make('jeog5.webp',P['ivory'],P['pink'],P['white'],P['pink'],P['sage'])
if which=='red':
    g=G('var/one/red.npz','var/one/red.webp');trim=(g.s<.32)&(g.v>120);rib=(g.v>95)&(g.s>.55)&g.ribbon(-.17,.085,.887,.012);cl=~(trim|rib);l=g.c.sum(1);u,v=jeo_uv(g.p,None)
    I=np.zeros((g.Z,g.Z));W=I.copy();q=cl&(g.v<110);I[g.yx]=np.where(q,l,0);W[g.yx]=q;b=gaussian_filter(I,14)/(gaussian_filter(W,14)+1e-6);b=b[g.yx];b=(b/np.median(b[q]));SH=(.99+.06*(b-1)).clip(.93,1.04)[:,None]*(.98+.03*g.n[:,1:2]);rib|=(g.s>.45)&(g.p[:,1]<.60)&(g.p[:,2]>.30)&(g.p[:,0]>-.13)&(g.p[:,0]<-.02)&(g.v>70);tr,rb=g.soft(trim*1.,1.),g.soft(rib*1.,1.);wv=(.975+.03*np.sin(u*900)*np.sin(v*900))[:,None]
    def make(name,a,b_,t,r,c2=None,rep=.115,bw=.40,cream=P['cream']):
        o=plaid(u,v,a,b_,t,rep,bw,.042,.03,c2)*SH*wv;o=mix(o,r*g.shade(rib*1.,.6,1.2),rb);o=mix(o,cream*g.shade(trim*1.,.6,1.1),tr);g.save(o,name)
    make('red0.webp',A(222,204,216),A(196,174,190),A(250,140,152),A(242,112,130),P['white']);make('red1.webp',A(255,228,231),A(250,178,192),P['white'],P['deep'],A(244,140,160));make('red2.webp',A(255,232,216),A(255,190,162),P['white'],A(246,122,106),A(246,122,106));make('red3.webp',A(234,220,250),A(208,186,240),P['white'],P['plum'],A(240,176,214));make('red4.webp',A(214,240,226),A(182,220,200),P['white'],A(140,186,158),A(255,206,196));make('red5.webp',A(255,246,234),A(246,226,208),A(250,178,192),P['pink'],P['white'])
if which=='rs':
    g=G('up2/bag_rs.npz','up2/rs.webp');un=(g.s<.42);re=~un;l=g.shade(re*1.,.5,1.25,.75);um=g.soft(un*1.,.9)
    def make(name,c,under,deco=None):
        o=c*l
        if deco:g.sh=l.clip(.8,1.1);o=deco(o)
        g.save(mix(o,under*g.shade(un*1.,.62,1.1),um),name)
    out=re&(g.p[:,1]<.70)&((g.n*np.c_[g.p[:,0],0*g.p[:,0],g.p[:,2]-.155]).sum(1)>0);sp=lambda gap,s=1:g.spots(out,gap,s)
    make('rs0.webp',A(238,112,124),P['cream']);make('rs1.webp',P['pink'],P['cream'],lambda o:g.stamp(o,sp(.095),.030,flower(P['white'],P['butter'],P['sage'])));make('rs2.webp',A(255,180,142),P['cream'],lambda o:g.stamp(o,sp(.07),.013,dot(P['white'])));make('rs3.webp',P['lilac'],P['white'],lambda o:g.stamp(g.stamp(o,sp(.10),.034,flake(P['white'])),sp(.045,5),.006,dot(P['white'])));make('rs4.webp',P['sage'],P['cream'],lambda o:g.stamp(o,sp(.10),.030,flower(P['cream'],P['gold'],P['forest'])));make('rs5.webp',P['ivory'],P['blush'],lambda o:g.stamp(o,sp(.075),.017,heart(P['pink'])))
if which=='sk':
    g=G('skirt/bag_sk.npz','skirt/sk.webp');L=g.shade(np.ones(len(g.c)),.62,1.18);z=np.load(S+'skirt/hem.npz');q=(g.p-A(0,.5626,.155))/.405;th=np.arctan2(q[:,0],q[:,2]);H=(q[:,1]-np.interp(th,z['a'],z['Y']))*1.12;band=C((q[:,1]-.40)/.01);ln=lambda c,w:C((w/2-abs(H-c))/.008+.5)*(1-band);g.sh=L.clip(.85,1.1);out=(g.n*np.c_[np.sin(th),0*th,np.cos(th)]).sum(1)>-.1
    hemrow=lambda n,h:[int(np.argmin(np.where(out,(np.angle(np.exp(1j*(th-a)))*.9)**2+(H-h)**2,9))) for a in np.linspace(-np.pi,np.pi,n,endpoint=False)]
    o=A(255,182,142)*L;g.save(o,'sk0.webp')
    o=P['sage']*L;o=mix(o,P['cream']*g.sh,np.maximum(ln(.13,.05),ln(.22,.018)));g.save(o,'sk3.webp')
    o=plaid(th/(2*np.pi)*1.0,H*.28,P['cherry'],A(176,140,136),P['gold'],1/14.,.44,.05,.04,P['cream'])*g.sh;g.save(o,'sk4.webp')
    o=P['lilac']*L;o=mix(o,P['white'],ln(.07,.035));o=g.stamp(o,hemrow(14,.27),.036,flake(P['white']),turn=.1);g.save(o,'sk5.webp')
    o=P['ivory']*L;o=mix(o,P['pink'],np.maximum(ln(.08,.03),0*H));o=g.stamp(o,hemrow(16,.22),.020,heart(P['pink']),turn=.1);g.save(o,'sk6.webp')
    o=P['navy']*L;o=mix(o,P['cream'],np.maximum(ln(.10,.03),ln(.17,.014)));g.save(o,'sk7.webp')
if which=='boot':
    g=G('new/bag_boot.npz','new/boot.webp');cr=(g.s<.42);sole=(~cr)&(g.p[:,1]<.045);le=~cr;m=g.soft(cr*1.,.9);so=g.soft(sole*1.,1.);l=g.shade(le*1.,.6,1.25)
    for i,(c,s_,w) in enumerate(((P['pink'],P['blush'],P['white']),(P['lilac'],P['silver'],P['white']),(P['mint'],P['cream'],P['white']),(P['cherry'],A(172,92,100),P['cream']),(P['ivory'],P['beige'],P['blush']),(A(250,144,124),A(255,230,214),P['cream'])),1):
        o=mix(c*l,s_*l,so);g.save(mix(o,w*g.shade(cr*1.,.6,1.12),m),f'boot{i}.webp')
if which=='heart':
    g=G('up3/bag_boot.npz','up3/boot.webp');go=(g.h>24)&(g.h<50)&(g.s>.36);cr=(g.s<.26);le=~(go|cr);m=g.soft(cr*1.,.9);gm=g.soft(go*1.,.8);l=g.shade(le*1.,.5,1.2,.85)
    for i,(c,w,k) in enumerate(((A(255,180,142),P['cream'],A(246,122,106)),(P['lilac'],P['white'],P['silver']),(P['mint'],P['cream'],P['gold']),(P['cherry'],P['cream'],P['gold']),(P['ivory'],P['white'],P['gold']),(A(178,140,126),P['cream'],P['gold']),(A(252,170,186),P['cream'],P['gold'])),1):
        g.save(mix(mix(c*l,w*g.shade(cr*1.,.6,1.12),m),k*g.shade(go*1.,.6,1.25),gm),f'heart{i}.webp')

def recol(pic,out,parts,rows):
    g=H(pic);ms=parts(g);so=[g.soft(m*1.,.9) for m in ms];sh=[g.shade(m*1.,.55,1.22,.9) for m in ms]
    for i,cs in enumerate(rows,1):
        o=g.c.copy()
        for c,m,l in zip(cs,so,sh):
            if c is not None:o=mix(o,c*l,m)
        g.save(o,f'{out}{i}.webp')
D='public/village-ddalba/hairs/'
if which=='hats':
    hat=lambda lo,hi:(lambda g:(lambda cl,lf:[cl,lf,(g.s<.34)&(g.v>120)])((g.s>.42)&(g.h>lo)&(g.h<hi)&(g.v>40),(g.h>54)&(g.h<120)&(g.s>.35)&(g.v<150)))
    recol(D+'bon.webp','bon',lambda g:(lambda lf:[(g.s>.40)&(g.h>24)&(g.h<54)&~lf,lf])((g.h>47)&(g.h<130)&(g.s>.3)&(g.v<165)),[(P['pink'],P['sage']),(P['lilac'],P['violet']),(P['mint'],P['forest']),(P['cherry'],P['gold']),(P['ivory'],P['sage']),(A(255,214,190),P['forest'])])
    recol(D+'win.webp','win',lambda g:[((g.h>70)&(g.h<260)&(g.s>.06))|(g.v<118)],[(P['pink'],),(P['lilac'],),(A(255,180,142),),(P['cherry'],),(P['beige'],),(P['navy'],),(P['teal'],)])
    recol(D+'bun.webp','bun',lambda g:[(g.s<.36)&(g.v>120)&(g.h<46)&(g.h>8)],[(A(255,214,220),),(A(226,212,246),),(A(206,164,136),)])
