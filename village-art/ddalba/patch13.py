# hair and shoes in the colours of the lip mask jar: coral and yellow ribbons with a little milk. dress.js marks them with 9 in the whole part of the tint (shoes of the body: 18 on red)
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
SWIRL="vec3 swirl(vec3 p,float f){float a=sin(p.x*f+p.y*f*.55+p.z*f*.3+.9*sin(p.y*f*.8+p.x*f*.35));vec3 c=mix(vec3(1.,.46,.52),vec3(1.,.90,.84),smoothstep(.05,.22,a)*(1.-smoothstep(.22,.42,a))*.7);return mix(c,vec3(1.,.76,.36),smoothstep(.26,.50,a));}\n"
r("void main(){T=uv;vec3 tk=",SWIRL+"void main(){T=uv;vec3 tk=")
r("tr=t.rgb-2.*tk;","tr=t.rgb-2.*tk;bool jar=abs(tk.r-9.)<.1;if(jar&&c.a>.1&&c.a<.4)tr=swirl(p,5.5);")
r("vec3 wear(vec3 c,vec3 raw){",SWIRL+"vec3 wear(vec3 c,vec3 raw){")
r("return mShoe.x>=0.?mix(c,mShoe*lum(c)/.70,ac):c;","return mShoe.x>=0.?mix(c,(mShoe.x>17.?swirl(p,15.):mShoe)*lum(c)/.70,ac):c;")
r("if(K1.w>19.5&&T.x<0.)","if(abs(K1.w-9.)<.1&&T.x<0.)c=K2*swirl(B.xyz,15.);else if(K1.w>19.5&&T.x<0.)")
open(d+'/index.html','w').write(s)
