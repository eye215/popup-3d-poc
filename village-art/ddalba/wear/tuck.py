# the frilled skirt was wider at the waist than the hoodie's ribbed hem, so the hem sank into it and only a thin line of it showed.
# Takes the skirt in at the waist until it fits inside the hem; the frill below keeps its shape and length. Run after hood.py
# python3 village-art/ddalba/wear/tuck.py old-wear.js new-wear.js
import json,base64,re,sys,numpy as np
from scipy.ndimage import gaussian_filter1d as blur
s=open(sys.argv[1]).read();g=lambda o,k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w).copy()
def at(k):
    m=re.search(r'"?%s"?\s*:\s*(?=\{)'%k,s);o,e=json.JSONDecoder().raw_decode(s[m.end():]);return o,m.end(),m.end()+e
polar=lambda p:(np.arctan2(p[:,0],p[:,2]-.15),np.hypot(p[:,0],p[:,2]-.15));B=72;bin_=lambda a:((a+np.pi)/(2*np.pi)*B).astype(int)%B
HOOD=[k for k in('TopHood','HoodDown','HoodUp') if '"%s"'%k in s]
hem=np.concatenate([g(at(k)[0],'p','f4',3) for k in HOOD]);col=np.concatenate([g(at(k)[0],'c','u1',4) for k in HOOD])
q=(hem[:,1]>.555)&(hem[:,1]<.635)&(col[:,3]==255);a,r=polar(hem[q]);R=np.full(B,np.nan)
for b in range(B):
    z=r[(np.abs((bin_(a)-b+B//2)%B-B//2)<=2)];R[b]=np.percentile(z[z>.86*z.max()],4) if len(z) else np.nan
ok=~np.isnan(R);R=np.interp(np.arange(B),np.where(ok)[0],R[ok],period=B);R=blur(R,1.5,mode='wrap')-.010 # room inside the hem
o,x,y=at('BotFrill');p=g(o,'p','f4',3).astype(float);n=g(o,'n','i1',4);a,r=polar(p);TOP,LOW=.555,.515
f=(a+np.pi)/(2*np.pi)*B-.5;fit=np.interp(f,np.arange(B),R,period=B)*(1-.14*np.clip((p[:,1]-.60)/.03,0,1)+.10*np.clip((p[:,1]-.68)/.04,0,1)) # a little more room where the hem is gathered
ys=np.arange(.49,.83,.01);E=np.zeros((len(ys),B))
for j,h in enumerate(ys): # how wide the skirt is, all around, at each height
    k=np.abs(p[:,1]-h)<.016
    for b in range(B):
        z=r[k&(np.abs((bin_(a)-b+B//2)%B-B//2)<=2)];E[j,b]=z.max() if len(z) else np.nan
    if np.isnan(E[j]).all():E[j]=E[j-1]
    w=~np.isnan(E[j]);E[j]=blur(np.interp(np.arange(B),np.where(w)[0],E[j][w],period=B),1.2,mode='wrap')
jy=np.clip((p[:,1]-ys[0])/.01,0,len(ys)-1.001);j=jy.astype(int);t=jy-j;env=np.array([(1-t[i])*np.interp(f[i],np.arange(B),E[j[i]],period=B)+t[i]*np.interp(f[i],np.arange(B),E[j[i]+1],period=B) for i in range(len(p))])
k=np.clip((p[:,1]-LOW)/(TOP-LOW),0,1);k=k*k*(3-2*k);sc=1-(1-np.minimum(1,fit/env))*k;new=r*sc
print('waist taken in by up to',round(float((r-new).max()),3),'over the hem before',int(((p[:,1]>TOP)&(r>fit)).sum()),'after',int(((p[:,1]>TOP)&(new>fit+.002)).sum()))
p[:,0]=np.sin(a)*new;p[:,2]=.15+np.cos(a)*new;n[:,3]=np.round(n[:,3]*np.clip((.575-p[:,1])/.06,0,1)) # the part under the hem stays with the body when walking
o['p']=base64.b64encode(p.astype('f4').tobytes()).decode();o['n']=base64.b64encode(n.tobytes()).decode();open(sys.argv[2],'w').write(s[:x]+json.dumps(o)+s[y:])
