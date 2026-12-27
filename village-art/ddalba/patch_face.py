# the face after the character sheets: big eyes with a thin lid band, short sweeping lashes, plump short brows, a button nose, small soft lips, a round short jaw.
# Light and blush are warm and pale: no grey, and the red stays a hint. Runs last, over patch_lux, patch_hair and patch_tone
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# --- eye
r("vec3 q=p,nn=n.xyz;","vec3 q=p,nn=n.xyz;if(uv.x>=0.&&uv.x<.5&&!ht&&!hs&&abs(n.w*127.)<.5&&p.y>1.03){q.x+=sign(p.x)*cheek(abs(p.x),p.y);q.y+=(.0105+.0050*exp(-p.x*p.x/.0064))*(1.-smoothstep(1.060,1.172,p.y))*smoothstep(1.035,1.06,p.y);}")
i=s.index("if(p.z>.1&&abs(b)<50.&&mood<1.){float o=1.-max(mood,0.)");j=s.index("if(part==5.){vec2 u=p.xy-vec2(0.,1.116);",i)
s=s[:i]+'''if(p.z>.1&&abs(b)<50.){float o=1.-smoothstep(.17,.75,mood),px=max(length(fwidth(a))*.7,.0003);if(lid<.84)c=drawEye(c,a,vec2(a.x+.0022+.47582*cheek(abs(p.x),p.y),-.0061+(a.y+.0061)/sq)*1.150-vec2(.0009,0.),px,1.-smoothstep(.62,.84,lid),lum(raw),keep); // the lid presses the whole eye flat towards its lash line
'''+s[j:]
r("vec3 wear(vec3 c,vec3 raw){",'''float plump(vec2 a,vec2 m,vec2 r){vec2 d=a-m;d.x-=.060*d.y;vec2 q=abs(d)/r;float l=pow(pow(q.x,2.4)+pow(q.y,2.4),.41667);return (l-1.)*l/max(length(q/r),1.);} // the iris of the sheets, traced: rounder than an egg, full below and leaning a little to the nose
float starAt(vec2 p,float R){float t=atan(p.x,p.y),k=1.2566;t=abs(mod(t+k*.5,k)-k*.5);vec2 q=length(p)*vec2(sin(t),cos(t)),A=vec2(0.,R),C=.52*R*vec2(sin(k*.5),cos(k*.5)),d=C-A;return dot(q-A,normalize(vec2(-d.y,d.x)));}
float melt(float a,float b){float h=max(.0050-abs(a-b),0.)/.0050;return min(a,b)-h*h*.00125;} // joins a hair to the band without a step
float lash(vec2 p,vec2 A,vec2 B,float w){vec2 D=B-A;float L=length(D),t=dot(p-A,D)/(L*L),u=clamp(t,0.,1.),s=dot(p-A,vec2(-D.y,D.x)/L)+.0060*u*(1.-u);return max(abs(s)-w*pow(1.-u,.62)-.0010*exp(-max(t,0.)*3.),max(t-1.,-.6-t)*L);} // one hair: a soft foot in the band, slim, its tip curling up
// the eye of the sheets: a tall egg of an iris, dark above and pale below, a thin cream crescent outside it, a brown band that hugs it and grows into short thick lashes
vec3 drawEye(vec3 c,vec2 a0,vec2 a,float px,float o,float dark,inout float keep){
vec2 m=vec2(-.0019,-.0018);float ir=plump(a,m+vec2(0.,.0014),vec2(.0297,.0322)),wh=oval(a,vec2(.0046,-.0010),vec2(.0328,.0310)),cut=a.y>-.0022?oval(a,vec2(.0040,-.0022),vec2(.0355,.0304)):-1.,in2,bd=oval(a,vec2(.0076,-.0020),vec2(.0384,.0362)),t=atan(a.y,a.x),y=(a.y-m.y)/.0307;ir=max(ir,cut);wh=max(wh,cut);in2=min(ir,wh); // one lid line from the outer corner to the nose: it lies over the top of the iris and runs out down its side
float in3=in2;
vec3 E=mEye.x>=0.?mEye:vec3(.84,.16,.32);E=mix(E,vec3(1.,.80,.86),.17);vec3 sn=vec3(.990,.838,.795);
float ring=(1.-smoothstep(.044,.058,length(a0-vec2(.006,-.002))));
c=mix(c,sn,o*ring);
{vec2 q=(a-vec2(.0370,-.0090))/vec2(.0190,.0270);c*=mix(vec3(1.),vec3(.992,.850,.862),o*.60*exp(-dot(q,q)));q=(a-vec2(.0030,.0400))/vec2(.0230,.0100);c*=mix(vec3(1.),vec3(.997,.890,.900),o*.40*exp(-dot(q,q)));q=(a-vec2(-.0345,-.0070))/vec2(.0095,.0210);c*=mix(vec3(1.),vec3(.990,.845,.855),o*.55*exp(-dot(q,q)));} // a flush beside both corners and over the middle of the lid
float W=o*(1.-smoothstep(-px,px,wh));c=mix(c,mix(vec3(.985,.918,.862),vec3(.80,.62,.59),.75*smoothstep(-.35,.85,y)),W);
vec3 I=mix(min(mix(E*1.30+.05,vec3(1.,.95,.92),.62),1.),min(E*1.14+.02,1.),smoothstep(-.95,.34,y));I=mix(I,E*E*.55+E*.24,smoothstep(.02,.86,y));I=mix(I,mix(E*E*.5+E*.14,vec3(.36,.13,.14),.45),.88*smoothstep(-.0036,-.0006,ir)*smoothstep(-1.15,-.35,y));
vec2 h=vec2(abs(a.x-m.x),a.y-m.y)/vec2(.0297,.0307);float yb=mix(-.40,.10,smoothstep(-.10,.52,h.x)),in4=smoothstep(.0,-.0035,ir); // two milky petals under a heart, brightest at the foot, and a glint on each side
I=mix(I,mix(E*E*.55+E*.40,E,smoothstep(yb+.10,yb+.75,h.y)*.3),.30*smoothstep(yb-.20,yb+.20,h.y)*(1.-smoothstep(-.15,.45,h.y)));
vec3 pale=mix(min(E*1.2+.06,1.),vec3(1.,.93,.92),.44);I=mix(I,pale,smoothstep(yb+.26,yb-.46,h.y)*in4);
vec2 g=(h-vec2(.17,-.80))/vec2(.34,.27);I=mix(I,mix(pale,vec3(1.,.95,.94),.62),.88*exp(-dot(g,g))*in4);I=mix(I,pale*.90,.55*exp(-h.x*h.x/.0009)*smoothstep(-.45,-.62,h.y)*in4);
{vec2 n=vec2(m.x-a.x,a.y-m.y)/vec2(.0297,.0307);float l=length(n);I=mix(I,E*E*.55+E*.20,.72*smoothstep(.28,1.06,dot(n,vec2(.90,.43)))*smoothstep(.25,.95,l)+.0);} // deeper towards the nose
I=mix(I,vec3(1.),1.-smoothstep(.070,.105,length(h-vec2(.59,-.44))));
vec2 gp=a-vec2(-.0128,.0178);gp=vec2(gp.x*.80+gp.y*.60,-gp.x*.60+gp.y*.80);I=mix(I,E*E*.45+E*.14,.55*exp(min(cut,0.)/.0042)*smoothstep(-.0022,.0075,a.y));{float gl=length(gp/vec2(.0078,.0052));I=mix(I,mix(E*1.05,vec3(1.,.95,.945),.45+.50*smoothstep(-.0040,.0040,gp.y)),.92*(1.-smoothstep(.72,1.05,gl))*smoothstep(-.0012,-.0034,cut));} // a half moon of light tucked under the lid
float st=starAt(a-vec2(-.0026,.0068),.0139);I=mix(I,E*E*.62+E*.26,.46*exp(-max(starAt(a-vec2(-.0024,.0060),.0139),0.)/.0022)*smoothstep(.45,-.55,ir/.0297-.3)); // the deep colour of the iris gathers round the star, and a little of it shines through
vec3 sc=mix(vec3(1.,.915,.890),mix(E,vec3(1.,.93,.91),.50),clamp(.26*smoothstep(-.0042,-.0004,st)+.95*smoothstep(.010,-.004,a.y),0.,1.));I=mix(I,sc,1.-smoothstep(-px,px,st));
float J=o*(1.-smoothstep(-px,px,ir));c=mix(c,I,J);keep=max(keep*(1.-o*ring),max(W,J));
{float hl=exp(-pow((ir-.0034)/.0021,2.))*smoothstep(-.006,-.020,a.x);c=mix(c,vec3(1.,.965,.935),o*hl*min(.88*exp(-pow((a.y-.0050)/.0145,2.))+.40*exp(-pow((a.y+.0060)/.0050,2.)),1.));} // a cream light along the inner corner
float ti=atan(a.y+.004,a.x-.003),fold=o*smoothstep(.55,1.05,ti)*(1.-smoothstep(2.35,2.95,ti));c=mix(c,mix(vec3(1.,.955,.925),vec3(1.,.880,.865),exp(-pow((a.x-.003)/.0180,2.))),.55*fold*smoothstep(.0001,.0010,bd)*(1.-smoothstep(.0022,.0036,bd))); // the double lid: a light fold and the fine line above it
c=mix(c,vec3(.78,.44,.42),(.26+.34*exp(-pow((a.x-.002)/.0170,2.)))*fold*exp(-pow((bd-.0046)/.00100,2.)));{float md=exp(-pow((a.x-.002)/.0200,2.));c=mix(c,c*vec3(.895,.700,.695),(.55+.45*md)*fold*smoothstep(.0036,.0050,bd)*exp(-max(bd-.0050,0.)/(.0050+.0028*md)));} // and a soft shade in the crease, deepest in the middle
c=mix(c,vec3(.80,.47,.43),o*.75*smoothstep(-px,px,wh)*step(0.,a.x)*exp(-wh*wh/pow(max(.0012,px*1.6),2.))*smoothstep(.002,-.008,a.y)*(1.-smoothstep(-.018,-.0305,a.y)*.85)); // a fine rosy rim under the white
float d=max(bd+.0009+.0074*clamp((.0085-a.y)/.0235,0.,1.)*step(0.,a.x),-in2);if(a.x>0.){float th=atan(a.y+.0020,a.x-.0076);d=max(d-.0030*smoothstep(-.22,.42,th)*(1.-smoothstep(.70,1.75,th)),-in2);d=melt(d,lash(a,vec2(.0258,.0318),vec2(.0330,.0396),.0014));d=melt(d,lash(a,vec2(.0368,.0254),vec2(.0460,.0324),.0017));d=melt(d,lash(a,vec2(.0424,.0152),vec2(.0526,.0194),.0017));d=melt(d,lash(a,vec2(.0430,.0044),vec2(.0526,.0060),.0016));d=melt(d,lash(a,vec2(.0420,-.0044),vec2(.0482,-.0050),.0011));d=max(d,-in2);}
float k=o*(1.-smoothstep(-px,px,d))*(a.x<0.?smoothstep(-.020,.010,a.y):smoothstep(-.0160,-.0065,a.y));float f=clamp(in2/max(in2-d,.0004),0.,1.),wd=max(in2-d,0.),side=atan(a.y+.0020,a.x-.0076);vec3 ink=mix(vec3(.285,.105,.095),vec3(.475,.215,.205),smoothstep(.10,.72,f)); // deep against the eye, warmer outwards
ink=mix(ink,vec3(.830,.520,.475),.78*exp(-pow((f-.66)/.17,2.))*smoothstep(.0018,.0042,wd)*(exp(-pow((side-1.72)/.42,2.))+.85*exp(-pow((side-.42)/.36,2.)))); // a soft light on the roll of the lid, over the pupil and at the outer corner
ink=mix(ink,vec3(.385,.155,.145),.60*smoothstep(.0078,.0125,in2)); // the tips of the hairs go deep again
c*=mix(vec3(1.),vec3(.955,.865,.850),o*.60*exp(-max(d,0.)/.0016)*smoothstep(-.012,.004,a.y));c=mix(c,ink,k*.97*(1.-.62*smoothstep(-.019,-.031,a.x)));keep*=1.-k;return c;}
vec3 wear(vec3 c,vec3 raw){''')
r("p-=vec2(.0075,.0027)+vec2(.0342,.0319)*d;d=normalize(d+vec2(0.,.10));","p-=vec2(.0076,-.0020)+vec2(.0380,.0360)*d;d=normalize(vec2(d.x+.42,d.y*.88));") # the lashes sweep out to the side
r(",-.002-t)",",-.006-t)")
r("-.0023*(1.-k),t-.0096)","-.0038*(1.-k),t-.0099+.0026*fract(g*2.6))")
CH="float cheek(float x,float y){return mix(.009*smoothstep(.04,.19,x),.001*smoothstep(.10,.25,x),smoothstep(1.13,1.25,y))*smoothstep(1.075,1.150,y)*(1.-smoothstep(1.25,1.44,y));} // a wide soft jaw, room beside the eyes\n"
r("void bend(inout vec3 q,inout vec3 n,vec3 o,float a,float z){","\n"+CH+"void bend(inout vec3 q,inout vec3 n,vec3 o,float a,float z){")
r("float plump(vec2 a",CH+"float plump(vec2 a")
r("if(!skin)return c;","if(!skin)return c;c*=vec3(.995,.950,.948);")
# --- the lips: traced from the sheet, then matched to it row by row
# line: the seam with its two low peaks. top, side: the edge of the upper lip. e: the lower lip. Dark gathers in the dip and rolls up into the upper lip; every edge fades into the skin
i=s.index("vec3 mouth(vec3");k=s.index("{",i);h=0
while True:
    h+=(s[k]=="{")-(s[k]=="}");k+=1
    if h==0:break
s=s[:i]+'''vec3 mouth(vec3 c,vec2 a){float x=abs(a.x),y=a.y,line=.21*smoothstep(-.10,.45,x)-.28*smoothstep(.45,1.08,x)+.02*smoothstep(1.2,1.8,x),v=y-line,top=1.47-.09*(1.-smoothstep(.0,.42,x))-.34*smoothstep(.50,1.20,x),side=.97+.38*exp(-max(v,0.)/.22)-.05*smoothstep(.25,1.30,v);
vec2 g=vec2(a.x/.55,(y+.84)/.50),w=vec2(a.x/.50,(v-.72)/.36),d=vec2(max(x-.42,0.)/.27,(v-.01)/.165),b=vec2(a.x/.62,(y+1.70)/.20),h=vec2(a.x/.42,(y+.60)/.28),z=vec2((x-.30)/.17,(y-.98)/.15);
c*=mix(vec3(1.),vec3(.975,.915,.895),exp(-pow(x/3.6,4.)-pow((y+1.30)/1.15,2.)));c*=mix(vec3(1.),vec3(.945,.880,.860),exp(-pow((x-1.50)/.50,2.)-pow((y+.14)/.28,2.)));float e=pow(pow(x/mix(.72,1.13,smoothstep(-1.55,-.15,y)),4.4)+pow(abs(y+.02)/1.60,4.4),.22727),lo=(1.-smoothstep(mix(.68,.60,smoothstep(-.30,-1.10,y)),mix(1.06,1.17,smoothstep(-.30,-1.10,y)),e))*(1.-smoothstep(-.09,.09,v))*.92;c*=1.-vec3(.008,.080,.066)*exp(-pow((e-.92)/.19,2.))*smoothstep(-.45,-1.25,y);c*=1.-vec3(.022,.085,.072)*exp(-pow(x/mix(.34,.72,smoothstep(-1.95,-1.40,y)),2.)-pow((y+1.50)/(y<-1.50?.34:.16),2.));
vec3 l=mix(vec3(.990,.610,.610),vec3(.985,.455,.480),exp(-dot(g*vec2(.80,1.),g*vec2(.80,1.))));l=mix(l,vec3(.925,.445,.460),.70*smoothstep(.50,.98,e)*smoothstep(-.55,-1.35,y));l=mix(l,vec3(.76,.20,.27),.80*exp(-v*v/.085)*(1.-smoothstep(.6,1.05,x)));c=mix(c,l,lo);c=mix(c,vec3(1.,.82,.80),lo*.14*exp(-dot(h,h)));c=mix(c,vec3(1.,.705,.735),lo*.64*exp(-pow((x-.45)/.30,2.)-pow((v+.36)/(v<-.36?.36:.17),2.)));
c=mix(c,vec3(.985,.540,.555),.74*smoothstep(-.10,.10,v)*(1.-smoothstep(.10,mix(1.10,.55,smoothstep(.9,1.8,x)),v))*smoothstep(.45,.85,x)*(1.-smoothstep(.85,1.95,x)));float up=smoothstep(-.13,.11,v)*(1.-smoothstep(-.78,.26,y-top))*(1.-smoothstep(-.62,.46,x-side)),dark=max(exp(-dot(d,d)),.80*exp(-v*v/.036)*(1.-smoothstep(.60,1.10,x)));
c=mix(c,mix(mix(vec3(.935,.38,.45),vec3(1.,.42,.49),exp(-dot(w,w))),vec3(.68,.04,.14),min(1.,dark*.96+(1.-dark)*(.36*exp(-pow(max(v,0.)/.42,1.5))+.14*smoothstep(.45,1.0,x)*smoothstep(.7,.1,v)))),up*(1.-.55*smoothstep(.85,1.45,x)));c=mix(c,vec3(.735,.190,.265),.22*exp(-pow((x-.74)/.30,2.)-pow((v-.07)/(v>.07?.30:.13),2.)));c=mix(c,vec3(1.,.475,.545),up*.60*exp(-pow(x/.27,2.)-pow((v-.62)/(v>.62?.40:.24),2.)));c=mix(c,vec3(1.,.74,.74),up*.42*exp(-dot(z,z)));
c=mix(c,vec3(.70,.36,.36),exp(-v*v/.0130)*smoothstep(.85,1.20,x)*(1.-smoothstep(1.25,2.0,x))*.66);return mix(c,vec3(1.,.97,.93),.75*exp(-(a.x*a.x+(y-1.72)*(y-1.72))/.045));}'''+s[k:]
r("c=mix(c,mouth(c,","{vec2 n=vec2(abs(p.x)-.0103,p.y-1.1850)/vec2(.0038,.0034),b=vec2(p.x,p.y-1.1860)/vec2(.0140,.0058),t=vec2(p.x,p.y-1.1985)/vec2(.0085,.0060);c*=mix(vec3(1.),vec3(.935,.845,.860),o*min(.52*exp(-dot(n,n))+.36*exp(-dot(b,b)),1.));c=mix(c,min(c*1.05+.035,1.),o*.75*exp(-dot(t,t)));} // a button nose: two soft nostrils joined below, a small light on the tip\n{float bx=abs(p.x)-.127,by=p.y-1.3485,q=clamp(bx,-.040,.055),w=mix(.0062,.0030,smoothstep(-.03,.055,bx)),v=(by-(.0070-4.6*q*q-.05*q))/w,e=length(vec2(bx-q,v*w));c=mix(c,vec3(1.,.866,.815),o*smoothstep(.002,.026,.866-c.g)*(1.-smoothstep(.075,.105,abs(bx-.025)))*(1.-smoothstep(.030,.045,abs(by-.0115))));c*=mix(vec3(1.),vec3(.955,.895,.880),o*exp(-pow((length(vec2(bx-q,(v+.95)*w))/(w*1.25)),2.)));vec3 k=mix(vec3(.850,.450,.480),vec3(.950,.605,.615),smoothstep(-.80,.15,v));k=mix(k,vec3(1.,.745,.735),.85*exp(-pow((v-.42)/.30,2.))*(1.-smoothstep(.012,.040,abs(bx+.006))));c=mix(c,k,o*.76*(1.-smoothstep(w*.62,w*1.30,e)));} // short, plump, round-ended brows: light along the top, shade below\nc=mix(c,mouth(c,")
# --- where the mouth sits
r("(u-vec2(0.,.016))/vec2(.088,.046)","(u-vec2(0.,.022))/vec2(.108,.056)")
r("mouth(c,(u-vec2(0.,.003))/.0232)","mouth(c,(u-vec2(0.,.0295))/.0182)")
r("o*smoothstep(.008,.035,length(c-fl))","o*smoothstep(.002,.014,length(c-fl))")
# --- light and blush
i=s.index("float q=.62*spot(vec2(ax-.178");j=s.index("c*=mix(vec3(1.),vec3(.775,.625,.610)",i)
s=s[:i]+'''float R=pow(pow(ax/.258,2.7)+pow(max(1.255-y,0.)/.182,2.7),.3704),jaw=smoothstep(.70,1.04,R)*(1.-smoothstep(1.24,1.32,y))*(1.-smoothstep(1.05,1.10,R)),q=.86*spot(vec2(ax-.190,y-1.142),vec2(.078,.044))+.42*jaw*smoothstep(1.03,1.10,y)+.14*spot(vec2(ax-.0103,y-1.1845),vec2(.0042,.0040))+.40*spot(e*vec2(.8,1.),vec2(1.5));
c*=mix(vec3(1.),vec3(.985,.785,.785),min(q*.64,.62)*lit);c*=mix(vec3(1.),vec3(.975,.825,.800),jaw*.50*lit);c*=mix(vec3(1.),vec3(.955,.845,.785),.88*smoothstep(.84,1.03,R)*smoothstep(1.052,1.078,y)*(1.-smoothstep(1.13,1.24,y))*lit);c=min(c*(1.+vec3(.010,.092,.094)*(spot(vec2(ax-.052,y-1.168),vec2(.044,.036))+.55*spot(vec2(ax-.118,y-1.158),vec2(.050,.018))+.5*spot(vec2(ax,y-1.225),vec2(.026,.040)))),vec3(1.)); // a thin warm edge turns the chin, a soft light sits beside the nose and round the mouth
c*=1.+vec3(.014,.050,.052)*spot(vec2(ax,y-1.36),vec2(.11,.09));'''+s[j:]
# --- the open smile sits as high as the lips do
r("(B.xy*.47582-vec2(.02,.63))","((B.xy-vec2(0.,.020*(1.-smoothstep(1.17,1.25,B.y))))*.47582-vec2(.02,.63))")
# --- on deep skin the nose and lips keep their own light
r("c=mix(c,mouth(c,","{vec3 c0=c;float dk=1.-smoothstep(.45,.85,lum(sk));c=mix(c,mouth(c,")
r("/.0182),o);}}","/.0182),o);keep=max(keep,dk*.42*smoothstep(.04,.24,(c.r-c.g)-(c0.r-c0.g)));}}}")
r("vec3(.935,.845,.860),o*min(","mix(vec3(.935,.845,.860),vec3(.80,.66,.68),1.-smoothstep(.45,.85,lum(sk))),o*min(")
open(d+'/index.html','w').write(s)
