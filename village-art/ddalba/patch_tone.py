# calmer colours and a shade of each thing's own colour: mint is shaded with deeper mint, red with deeper red, white fur with beige. Clothes and hair only: skin, face and the white starting clothes stay as they are. Runs after patch_lux
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 tone(vec3 c,vec3 n,vec3 V){c=clamp(c,0.,1.);float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),l=dot(c,vec3(.32,.55,.13)),ch=hi-lo,sa=ch/max(hi,.01);
float cool=smoothstep(-.05,.45,(max(c.g,c.b)-c.r)/max(ch,.03))*smoothstep(.02,.12,ch),vio=smoothstep(.0,.5,(min(c.r,c.b)-c.g)/max(ch,.03))*smoothstep(.0,.3,(c.b-c.r)/max(ch,.03)),yel=smoothstep(.45,.85,(min(c.r,c.g)-c.b)/max(ch,.03))*smoothstep(.06,.2,ch),red=(1.-cool)*(1.-yel)*(1.-vio);
float blu=cool*(1.-vio)*smoothstep(.05,.40,(c.b-c.g)/max(ch,.03));float k=mix(1.,mix(.52,.86,blu),cool);k=mix(k,.80,vio);k=mix(k,.86,red*smoothstep(.8,.5,sa));k=mix(k,.88,yel);
c=l+(c-l)*k;c*=mix(vec3(1.),vec3(1.07,.955,.95),yel);c*=mix(vec3(1.),vec3(1.08,.99,1.03),vio);if(hU.z>.5&&me<.5&&hT.r>hT.g*3.){float t=clamp(l*1.9,0.,1.);c=mix(c,mix(vec3(.52,.12,.16),vec3(.88,.40,.44),t),.72);}c*=mix(vec3(1.),mix(vec3(1.10,1.05,.99),vec3(1.03,1.01,1.),blu),cool*(1.-vio));c*=mix(vec3(1.),vec3(1.01,.985,.95),red*smoothstep(.1,.3,sa));
c=mix(c,c*vec3(1.,.962,.945),smoothstep(.55,.95,l)*(1.-smoothstep(.10,.30,sa)));
vec3 m=faceforward(n,-V,n);float d=dot(m,normalize(vec3(-.42,.74,.52)))*.5+.5,f=1.-max(dot(m,V),0.),sh;bool over=me<.5&&hU.z>.5&&B.y>mix(1.13,1.03,smoothstep(.20,.26,abs(B.x))),lock=hU.z>1.5||over;
// clothes: the cloth itself stays bright; the shade is narrow and a richer colour, not a darker one
sh=lock?(1.-smoothstep(.22,.86,d))*.64+f*f*.22:(1.-smoothstep(.24,.70,d))*.95+f*f*.26;if(!lock){float top=max(c.r,max(c.g,c.b));c*=mix(1.17,1.,smoothstep(.45,1.,top));c=mix(vec3(dot(c,vec3(.32,.55,.13))),c,1.06);} // by its own colour: white mixed in makes navy and red milky
if(hU.z<1.5&&B.y<1.05&&B.y>.2)sh+=.34*smoothstep(.93,1.04,B.y)*smoothstep(.30,.10,abs(B.x)); // the head's shadow on the collar
if(me<.5&&B.y>1.2&&B.z>0.)sh*=1.-.85*max(exp(-dot((B.xy-vec2(.325,1.43))/.075,(B.xy-vec2(.325,1.43))/.075)),exp(-dot((B.xy-vec2(-.30,1.35))/.06,(B.xy-vec2(-.30,1.35))/.06))); // the bob is uneven under its star pins
float hh=max(c.r,max(c.g,c.b)),sc=(hh-min(c.r,min(c.g,c.b)))/max(hh,.01);
vec3 own=pow(max(c,vec3(.01)),vec3(1.42))*.92,milk=c*(lock?vec3(.92,.835,.79):vec3(.92,.855,.805));if(!lock){vec3 rich=pow(max(c,vec3(.01)),vec3(2.1));own=min(rich*(.68*dot(c,vec3(.32,.55,.13))/max(dot(rich,vec3(.32,.55,.13)),.01)),vec3(1.));} // its own colour, deeper; beige for what is white
c=mix(c*1.03,mix(milk,own,smoothstep(.10,.28,sc)),clamp(sh,0.,over?.42:.84));
// everything beside the face shares its light (patch_face.py): cream satin from the top left, a peach bounce from below and round the edge, and no colour louder than the lips
{vec3 L=normalize(vec3(-.42,.74,.52)),hv=normalize(L+V);float nh=max(dot(m,hv),0.),t=max(c.r,max(c.g,c.b)),u=(t-min(c.r,min(c.g,c.b)))/max(t,.01),ll=dot(c,vec3(.32,.55,.13));
float co=smoothstep(.0,.35,(c.b-c.r)/max(t,.01)); // cool colours: cream over blue turns grey, so theirs is a pale tint of their own
c=mix(c,vec3(t),(lock?.05:.13)*smoothstep(.42,.85,u));c*=mix(vec3(1.015,1.,.975),vec3(1.03,1.03,1.02),co); // softer means paler, not darker
vec3 gl=mix(vec3(1.,.95,.92),min(c/max(t,.01)*.55+.52,1.),co);
if(lock){c=mix(c,mix(vec3(1.,.90,.87),gl,co),.06);c+=(gl-c)*GLOW*(.17*pow(nh,7.)+.15*pow(nh,30.));}
else c+=max(gl-c,0.)*mix(c,vec3(1.),.45)*GLOW*(.40*pow(nh,20.)+.18*smoothstep(.78,.98,d));
c=mix(c,mix(c,vec3(1.,.85,.79),.5)*mix(.88,1.,ll),(lock?.18:.13)*(1.-.45*co)*max(smoothstep(-.10,-.85,m.y),f*f*smoothstep(.2,.9,f)));}
// the finish of the character sheets: dusty colours, satin and no plastic. Hair is combed: long fine grooves, and every lock turns deeper towards its edge
{float l=dot(c,vec3(.32,.55,.13)),t=max(c.r,max(c.g,c.b)),u=(t-min(c.r,min(c.g,c.b)))/max(t,.01),co=smoothstep(.0,.30,(max(c.g,c.b)-c.r)/max(t,.01)+.10);vec3 dp=mix(vec3(.85,.655,.67),vec3(.74,.78,.76),co);dp.b=mix(dp.b,.88,(1.-co)*smoothstep(.07,.20,(c.b-c.g)/max(t,.01))); // violet is shaded with violet
float pl=(1.-smoothstep(.16,.36,u))*smoothstep(.55,.8,t),dk=1.-smoothstep(.40,.62,t);dp=mix(mix(dp,vec3(.92,.835,.75),pl),vec3(.74,.70,.72),dk); // cream hair with beige, black and brown with themselves
float rm=smoothstep(1.06,1.38,shadeIs().a); // out on the map the light of the place deepens hair once more, so it starts paler there
if(lock){c+=(1.-c)*c*.34*(1.-rm)*(1.-dk);c*=mix(vec3(1.),vec3(1.10,.93,.86),dk*smoothstep(.10,.25,sa));c=mix(c,vec3(t),(.16+.16*smoothstep(.02,.16,(c.r-c.b)/max(t,.01))*smoothstep(.10,.0,abs(c.g-c.b-.09)))*(1.-dk)*smoothstep(.12,.40,u))*mix(vec3(1.,.995,1.01),vec3(1.06),co);c*=mix(vec3(1.),dp,clamp(.36*(1.-smoothstep(.30,.76,d))+.46*f*f,0.,.8)); // paler, not greyer: the shade keeps the colour of the lock
if(hU.z>1.5){float g=(texture(strand,hU.xy).g-.502)*2.9;c*=mix(vec3(1.),dp,clamp(-g*mix(.30,.44,rm),0.,.80));c+=(1.-c)*GLOW*clamp(g*.12,0.,.12);}}
else{c=mix(c,vec3(t),.10*smoothstep(.35,.80,u))*mix(1.,.82,smoothstep(.45,.80,u));// clothes and little things are as round and as calm as the face: chalky colours, one wide soft light, the shade turning round the form like on the cheeks
float vi=smoothstep(.0,.07,(c.r-c.g)/max(t,.01))*smoothstep(.07,.20,(c.b-c.g)/max(t,.01))*smoothstep(-.05,.12,(c.b-c.r)/max(t,.01)),rd=smoothstep(.40,.62,u)*smoothstep(.22,.42,(c.r-c.b)/max(t,.01))*smoothstep(.30,.12,(c.g-c.b)/max(t,.01)),ye=smoothstep(.30,.60,(min(c.r,c.g)-c.b)/max(t,.01));
c=mix(c,vec3(t),mix(.16+.20*vi+.14*ye,.02,rd)*smoothstep(.18,.50,u));c*=mix(vec3(1.),vec3(.985,.955,.905),vi);c*=mix(vec3(1.),vec3(.985,.945,.96),ye);c+=(vec3(1.,.93,.90)-c)*.07*(1.-rd)*smoothstep(.30,.60,t)*smoothstep(.2,.5,u);{float wo=rd*mix(.26,1.,felt)*mix(.10,1.,rm);c=mix(c,c*c/max(t,.01),.56*wo)*mix(1.,.90,wo);c=mix(c,vec3(1.,.62,.62)*t,.12*rd*(1.-felt));} // reds and berries stay deep, like wool and ripe fruit

float ro=.62*(1.-smoothstep(.26,.88,d))+.42*f*f;c*=mix(vec3(1.),mix(dp,vec3(.93,.80,.76),pl),clamp(ro*mix(.55,1.,rm),0.,.85));c+=(1.-c)*c*mix(.42,0.,rm)*mix(1.,.6,rd);c+=(1.-c)*c*.16*GLOW*smoothstep(.72,1.,d)*(1.-f);}}
return c;}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("if(H>0.){float q=H*64.,","if(kit<.5&&!(me>.5&&T.x>=0.&&T.x<.5)&&abs(fab-1.02)>.005&&E.z<.5)c=tone(c,n,V);else if(kit>.5&&hU.z>1.5){float t=max(c.r,max(c.g,c.b));c=mix(c,vec3(t),.20*smoothstep(.45,.65,t));} // the doll in the gift kit has the same dusty hair\nif(H>0.){float q=H*64.,")
r("vec3(1.,.95,.92)*(.40*box+.10*strip+.30*f*f*f*smoothstep(-.3,.6,R.y))","(vec3(1.,.95,.92)*.55+c*.45)*GLOW*(.26*smoothstep(.35,1.,dot(R,L))+.14*smoothstep(.80,.99,dot(R,L))+.12*f*f*f*smoothstep(-.3,.6,R.y))") # shoes, pins and bags: satin leather, a wide soft light instead of the hard window of a plastic toy
r("const FAB=[","const FAB=[[/^Base/,1.02],") # the starting clothes keep their white
r("if(m===palLeg||jarArm.includes(m))gl.uniform4f(mesh.u.mHide,0,0,0,0);","if(m===palLeg||jarArm.includes(m))gl.uniform4f(mesh.u.mHide,0,0,0,0);gl.uniform1f(mesh.u.fab,m===jarArm[12]||m===jarArm[13]?1.02:0);")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}}};","gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}}gl.uniform1f(mesh.u.fab,0)};")
open(d+'/index.html','w').write(s)
