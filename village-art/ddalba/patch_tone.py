# calmer colours and a shade of each thing's own colour: mint is shaded with deeper mint, red with deeper red, white fur with beige. Clothes and hair only: skin, face and the white starting clothes stay as they are. Runs after patch_lux
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 tone(vec3 c,vec3 n,vec3 V){c=clamp(c,0.,1.);float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),l=dot(c,vec3(.32,.55,.13)),ch=hi-lo,sa=ch/max(hi,.01);
float cool=smoothstep(-.05,.45,(max(c.g,c.b)-c.r)/max(ch,.03))*smoothstep(.02,.12,ch),vio=smoothstep(.0,.5,(min(c.r,c.b)-c.g)/max(ch,.03))*smoothstep(.0,.3,(c.b-c.r)/max(ch,.03)),yel=smoothstep(.45,.85,(min(c.r,c.g)-c.b)/max(ch,.03))*smoothstep(.06,.2,ch),red=(1.-cool)*(1.-yel)*(1.-vio);
float blu=cool*(1.-vio)*smoothstep(.05,.40,(c.b-c.g)/max(ch,.03));float k=mix(1.,mix(.52,.86,blu),cool);k=mix(k,.80,vio);k=mix(k,.86,red*smoothstep(.8,.5,sa));k=mix(k,.88,yel);
c=l+(c-l)*k;c*=mix(vec3(1.),vec3(1.07,.955,.95),yel);c*=mix(vec3(1.),vec3(1.08,.99,1.03),vio);if(hU.z>.5&&me<.5&&hT.r>hT.g*3.){float t=clamp(l*1.9,0.,1.);c=mix(c,mix(vec3(.62,.15,.20),vec3(.97,.52,.57),t),.72);}c*=mix(vec3(1.),mix(vec3(1.10,1.05,.99),vec3(1.03,1.01,1.),blu),cool*(1.-vio));c*=mix(vec3(1.),vec3(1.01,.985,.95),red*smoothstep(.1,.3,sa));
c=mix(c,c*vec3(1.,.962,.945),smoothstep(.55,.95,l)*(1.-smoothstep(.10,.30,sa)));
vec3 m=faceforward(n,-V,n);float d=dot(m,normalize(vec3(-.42,.74,.52)))*.5+.5,f=1.-max(dot(m,V),0.),sh;bool lock=hU.z>1.5||me<.5&&hU.z>.5&&B.y>1.03;
// clothes: the cloth itself stays bright; the shade is narrow and a richer colour, not a darker one
sh=lock?(1.-smoothstep(.22,.86,d))*.64+f*f*.22:(1.-smoothstep(.24,.70,d))*.95+f*f*.26;if(!lock){float top=max(c.r,max(c.g,c.b));c*=mix(1.17,1.,smoothstep(.45,1.,top));c=mix(vec3(dot(c,vec3(.32,.55,.13))),c,1.06);} // by its own colour: white mixed in makes navy and red milky
if(hU.z<1.5&&B.y<1.05&&B.y>.2)sh+=.34*smoothstep(.93,1.04,B.y)*smoothstep(.30,.10,abs(B.x)); // the head's shadow on the collar
if(me<.5&&B.y>1.2&&B.z>0.)sh*=1.-.85*max(exp(-dot((B.xy-vec2(.325,1.43))/.075,(B.xy-vec2(.325,1.43))/.075)),exp(-dot((B.xy-vec2(-.30,1.35))/.06,(B.xy-vec2(-.30,1.35))/.06))); // the bob is uneven under its star pins
float hh=max(c.r,max(c.g,c.b)),sc=(hh-min(c.r,min(c.g,c.b)))/max(hh,.01);
vec3 own=pow(max(c,vec3(.01)),vec3(1.42))*.92,milk=c*(lock?vec3(.92,.835,.79):vec3(.93,.80,.775));if(!lock){vec3 rich=pow(max(c,vec3(.01)),vec3(2.1));own=min(rich*(.68*dot(c,vec3(.32,.55,.13))/max(dot(rich,vec3(.32,.55,.13)),.01)),vec3(1.));} // its own colour, deeper; beige for what is white
c=mix(c*1.03,mix(milk,own,smoothstep(.10,.28,sc)),clamp(sh,0.,hU.z>.5&&me<.5&&B.y>1.03?.42:.84));
// everything beside the face shares its light (patch_face.py): cream satin from the top left, a rose bounce from below and round the edge, and no colour louder than the lips
{vec3 L=normalize(vec3(-.42,.74,.52)),hv=normalize(L+V);float nh=max(dot(m,hv),0.),t=max(c.r,max(c.g,c.b)),u=(t-min(c.r,min(c.g,c.b)))/max(t,.01),ll=dot(c,vec3(.32,.55,.13));
float co=smoothstep(.0,.35,(c.b-c.r)/max(t,.01)); // cool colours: cream over blue turns grey, so theirs is a pale tint of their own
c=mix(c,vec3(t),(lock?.05:.13)*smoothstep(.42,.85,u));c*=mix(vec3(1.045,.985,.975),vec3(1.05,1.02,1.03),co); // softer means paler, not darker
vec3 gl=mix(vec3(1.,.95,.92),min(c/max(t,.01)*.55+.52,1.),co);
if(lock){c=mix(c,mix(vec3(1.,.90,.87),gl,co),.06);c+=(gl-c)*(.17*pow(nh,7.)+.15*pow(nh,30.));}
else c+=max(gl-c,0.)*mix(c,vec3(1.),.45)*(.40*pow(nh,20.)+.18*smoothstep(.78,.98,d));
c=mix(c,mix(c,vec3(1.,.70,.74),.5)*mix(.86,1.,ll),(lock?.30:.22)*(1.-.45*co)*max(smoothstep(-.10,-.85,m.y),f*f*smoothstep(.2,.9,f)));}
return c;}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("if(H>0.){float q=H*64.,","if(kit<.5&&!(me>.5&&T.x>=0.&&T.x<.5)&&abs(fab-1.02)>.005&&E.z<.5)c=tone(c,n,V);\nif(H>0.){float q=H*64.,")
r("const FAB=[","const FAB=[[/^Base/,1.02],") # the starting clothes keep their white
r("if(m===palLeg||jarArm.includes(m))gl.uniform4f(mesh.u.mHide,0,0,0,0);","if(m===palLeg||jarArm.includes(m))gl.uniform4f(mesh.u.mHide,0,0,0,0);gl.uniform1f(mesh.u.fab,m===jarArm[12]||m===jarArm[13]?1.02:0);")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}}};","gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}}gl.uniform1f(mesh.u.fab,0)};")
open(d+'/index.html','w').write(s)
