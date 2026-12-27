# finer materials on everything that has a picture: the picture's alpha says what it is made of (wear/meshy.py): cloth 1, satin .9, patent leather .78, metal .68, glass .56. Pictures without alpha are cloth. And the drink in the hand is always the strawberry banana smoothie. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
import re
s=re.sub(r"'(red|mint)/(coat|plaid|cherry|bow|cape|skirt|bag)\.webp'",r"'\1/\2-2.webp'",s)
r("['ShoePink','boot',240,110,130]","['ShoePink','boot-2',240,110,130]")
# white cloth stays white: its shade is warm cream and pink, never grey
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 fine(vec3 c,float al,vec3 n,vec3 V){vec3 m=faceforward(n,-V,n),L=normalize(vec3(-.5,.68,.54)),R=reflect(-V,m);float d=dot(m,L)*.5+.5,nv=max(dot(m,V),0.),f=1.-nv,g=smoothstep(1.,.79,al),me=smoothstep(.75,.69,al),gl=smoothstep(.65,.58,al);
vec3 deep=pow(max(c,vec3(.01)),vec3(1.22,1.30,1.26))*vec3(.86,.80,.84);
vec3 cl=mix(mix(deep,c*vec3(.965,.865,.840),smoothstep(.70,.88,min(c.r,min(c.g,c.b)))),c*mix(1.05,.985,smoothstep(.82,.97,min(c.r,min(c.g,c.b)))),smoothstep(.18,.92,d));cl+=(c*.30+.035)*f*f*f*smoothstep(.25,.9,d);
float box=smoothstep(.80,.93,dot(R,L)),strip=smoothstep(.90,1.,dot(R,normalize(vec3(.80,.30,.52))));
vec3 en=mix(deep*.92,c*1.08,smoothstep(.12,.80,d))+vec3(1.,.95,.92)*(.40*box+.10*strip+.30*f*f*f*smoothstep(-.3,.6,R.y));
vec3 go=mix(c*.62,c*1.12,smoothstep(-.5,.55,R.y))+vec3(1.,.93,.76)*(.60*box+.22*strip);
vec3 ir=.5+.5*cos(6.283*(f*.9+m.y*.25)+vec3(0.,2.1,4.2)),gs=mix(c*1.04,vec3(1.,.985,1.),.62*smoothstep(.25,.95,f))+(ir-.5)*.10*smoothstep(.05,.6,f)+vec3(1.)*(.55*box+.20*strip);
return mix(mix(mix(cl,en,g),go,me),gs,gl);}
// for what is plain: cables, quilting, velvet, embroidered snowflakes
float cable(vec2 q,float w){float u=fract(q.x/.115)-.5,a=q.y/.115*6.2832,s=sin(a)*.13,o=step(0.,cos(a)),A=max(0.,1.-pow(abs(u-s)/.135,2.)),Bb=max(0.,1.-pow(abs(u+s)/.135,2.)),h=sqrt(max(A*mix(.72,1.,o),Bb*mix(1.,.72,o)));return mix(1.,mix(.76,1.06,h),smoothstep(.36,.27,abs(u))*(1.-smoothstep(.10,.30,w/.115)));}
float quilt(vec2 q,float w){vec2 f=vec2(q.x+q.y,q.x-q.y)/.105,g=abs(f-floor(f+.5));return mix(1.,.86+.16*smoothstep(0.,.42,min(g.x,g.y)),1.-smoothstep(.12,.4,w/.105));}
vec3 warm(float k){return pow(vec3(max(k,.01)),vec3(.62,1.04,1.10));}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float flake(vec2 p,float w){float a=atan(p.x,p.y),k=1.0472;a=abs(mod(a+k*.5,k)-k*.5);vec2 q=length(p)*vec2(sin(a),cos(a));float d=min(seg(q,vec2(0.),vec2(0.,1.)),min(seg(q,vec2(0.,.52),vec2(.27,.80)),seg(q,vec2(0.,.27),vec2(.17,.44))));return 1.-smoothstep(.075-w*.5,.075+w*.8,d);}
// skin like a fine figure: peach under the fringe, along the cheeks and the jaw, a clear blush. The shade runs on around the eyes
// (leaving them out drew white patches there); only what is white or drawn in the eye itself keeps its colour
vec3 skin(vec3 c,vec3 n,vec3 V){vec3 m=faceforward(n,-V,n),p=B.xyz;float d=dot(m,normalize(vec3(-.45,.72,.55)))*.5+.5,f=1.-max(dot(m,V),0.);vec2 a=vec2(abs(p.x),p.y);bool head=p.y>1.03&&abs(B.w)<50.;
float own=smoothstep(.03,.12,c.r-c.b)*smoothstep(.45,.62,c.g),s=.62*(1.-smoothstep(.20,.80,d))+.55*smoothstep(.25,.95,f);
if(head&&p.z>0.)s=s*.75+.50*smoothstep(1.27,1.47,p.y)+.34*smoothstep(.15,.33,a.x)+.40*smoothstep(1.115,1.03,p.y);
s=clamp(s,0.,.95)*own;c*=mix(vec3(1.),vec3(1.,.815,.800),s);
if(head&&p.z>.05){vec2 k=(a-vec2(.198,1.128))/vec2(.072,.046);c=mix(c,c*vec3(1.,.70,.735),.80*own*exp(-dot(k,k)));vec2 t=(p.xy-vec2(0.,1.165))/.017;c+=vec3(.05,.05,.05)*exp(-dot(t,t));}
else if(!head)c=mix(c,c*vec3(1.,.86,.86),.25*own);return c;}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("if(H>0.){float q=H*64.,","if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);\nif(H>0.){float q=H*64.,")
r("shoe:'heart'}[k],v)","shoe:'patent'}[k],v)")
# the shearling's colours: its picture shared unit 9 with the laughing face, which painted every colour yellow. It gets a unit of its own
r("on=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t)}","on=()=>{gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,t)}")
r("gl.uniform1i(mesh.u.coat,9)","gl.uniform1i(mesh.u.coat,12)")
# the drink
r("if(own)wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held&&!both(S))}","if(own){const mine=!SM.held&&DR.L.hand===1&&!both(S)&&SM.room();wear(o,DR.L,bd,h,y,yaw,l,wk,mine||!!SM.held&&!both(S));if(mine)SM.give(bd)}}")
# what has no picture: the first clothes of the map. fab says what a worn thing is made of, the same numbers; on the body itself the part does
r("uniform float doll,me,kit;","uniform float doll,me,kit,fab;float PT=-1.;")
r("vec3 wear(vec3 c,vec3 raw){","vec3 wear(vec3 c,vec3 raw){PT=-1.;")
r("if(mHide.z==5.)return mSkin;","PT=part;if(mHide.z==5.)return mSkin;")
r("if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);","""if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);
else if(kit<.5&&me<.5&&fab>0.&&hU.z<.5){vec2 q=vec2(atan(B.x,B.z-.15)*.27,B.y);if(fab>1.15&&K1.w<.5)c*=warm(quilt(q,pix()));c=fine(c,fab,n,V);if(fab>1.05&&fab<1.15){float f=1.-max(dot(faceforward(n,-V,n),V),0.);c=c*mix(.80,1.,f)+(c*.9+.05)*f*f*.55;}}
else if(me>.5&&kit>.5){if(T.x>=0.&&T.x<.5)c=mix(c,skin(c,n,V),.80);}
else if(me>.5&&kit<.5){if(PT==1.){float w=pix();vec2 q=vec2(atan(B.x,B.z-.15)*.27,B.y)*.42;float hi=max(tx.r,max(tx.g,tx.b)),ac=smoothstep(.22,.42,(hi-min(tx.r,min(tx.g,tx.b)))/max(hi,.01)),kn=mix(1.,mix(.86,1.04,knit(q)),1.-smoothstep(.35,.9,w*76.));if(mPat.x<.5&&B.y<1.0)kn*=mix(cable(q/.42,w),1.,ac);c=fine(c*warm(mix(kn,1.,ac)),mix(1.,.9,ac),n,V);}
else if((PT==5.||PT==6.)&&T.x>=0.&&T.x<.5)c=skin(c,n,V);
else if(PT==9.){float fl=0.;if(mPat.y<.5&&mHide.w<.5){float an=atan(B.x,B.z-.15),k=6.2832/11.;fl=flake(vec2((mod(an,k)-k*.5)*.33,B.y-.60)/.066,pix()/.066);}c=fine(c,.95,n,V);c=mix(c,vec3(1.,.985,.975)*(.90+.10*dot(n,normalize(vec3(-.5,.68,.54)))),fl*.92);}else if(PT==2.){float hi=max(tx.r,max(tx.g,tx.b));c=mix(fine(c,1.,n,V),fine(c,.80,n,V),smoothstep(.16,.32,(hi-min(tx.r,min(tx.g,tx.b)))/max(hi,.01)));}}""")
r("wears.forEach(draw)","fabrics()",2)
r("function person(o,yaw,","""const FAB=[[/^Chain[45]/,1],[/^BotFrill/,1.1],[/^(Pj|SetPj)/,1.2],[/^Chain/,.68],[/^ShoeBoots|^BootsLow/,.80],[/^BagLips|^Pin(?!Bow)/,.80],[/^BagMoon/,.86],[/^PinBow/,.9],[/^BagHeart/,.58],[/^Hand(Berry|Banana)|^Jar/,.86]];let fabOf=null;
const fabrics=()=>{if(!fabOf||fabOf.size!==wears.length)fabOf=new Map(wears.map(m=>[m,(FAB.find(f=>f[0].test(Object.keys(WEAR).find(k=>WEAR[k]===m)||''))||[0,1])[1]]));for(const m of wears){if(!m.k)continue;gl.uniform1f(mesh.u.fab,fabOf.get(m)||1);draw(m)}gl.uniform1f(mesh.u.fab,0)};
function person(o,yaw,""")
open(d+'/index.html','w').write(s)
