# hair as in the character sheet: calm milk colours, matte, and the hollows a deeper tone of the hair's own colour, never grey or brown. Before: the hollows between the locks stay close to the hair's own colour, so bangs, braids and buns read as one colour,
# and the bows and star pins on it lose their grey-brown shade. Runs after patch30
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("deep=pow(a,vec3(mix(1.28,1.75,pale)))*mix(.84,.91,pale)*vec3(1.06,.96,.98)","deep=pow(a,vec3(mix(1.62,2.5,pale)))*mix(.84,.86,pale)*vec3(1.05,.96,.97)")
r("pic={f:`hairs/${i}.webp`,gray:1}","pic={f:`hairs/${i}-2.webp`,gray:1}") # the shade follows the shape of the hair: wear/hairs/hollow.py. In yellow and cream hair it goes to apricot, not to brown
r("vec3 c=g<.55?mix(deep,a,smoothstep(-.06,.55,g)):mix(a,hi,smoothstep(.55,1.,g));","deep=mix(deep,deep*vec3(1.13,1.0,1.06)+vec3(.05,.0,.012),smoothstep(.05,.16,a.g-a.b)*step(a.g,a.r)*smoothstep(.5,.8,a.r));deep*=mix(.64,.72,pale);vec3 c=g<.55?mix(deep,a,smoothstep(-.02,.56,g)):mix(a,hi,.62*smoothstep(.55,1.,g));")
r("c*=mix(.93,1.05,smoothstep(-.5,.7,dot(n,normalize(vec3(-.35,.75,.55)))));return c","c*=mix(.985,1.02,smoothstep(-.5,.7,n.y));c=c*vec3(1.02,1.03,1.02)+vec3(.008,.012,.008);return c")
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="knots-1.js"></script>') # hair where a bow is taken off
r("const load=(k,cap)=>{","""for(const[k,lo,hi]of[...[3,4,5,6,8].map(i=>['ChHair'+i,[238,194,190],[254,241,233]]),['ChHair7',[246,184,84],[255,226,128]]]){const c=new Uint8Array(MODELS[k].c);for(let i=0;i<c.length;i+=4)if(c[i+3]>=200){const l=(c[i]+c[i+1]+c[i+2])/3,t=Math.max(0,Math.min(1,k==='ChHair7'?(l-85)/115:(l-100)/125));for(let j=0;j<3;j++)c[i+j]=lo[j]+(hi[j]-lo[j])*t}} // bows and pins
const load=(k,cap)=>{""")
# the ears, the jaw below them and the nape had a brown shade and smears baked in: clear skin, with a light pink left in the hollows
r("tx*mix(vec3(1),C*2.,doll),step(0.,T.x));","tx*mix(vec3(1),C*2.,doll),step(0.,T.x));if(doll>.5&&T.x>=0.&&T.x<.5&&abs(B.w)<.5&&B.y>1.03){float ax=abs(B.x),jaw=1.-smoothstep(1.13,1.20,B.y),q=max(smoothstep(mix(.222,.165,jaw),mix(.262,.215,jaw),ax),1.-smoothstep(.15,.22,B.z))*(1.-smoothstep(1.42,1.50,B.y));q=max(q,smoothstep(.192,.212,ax)*smoothstep(.48,.62,lum(c))*smoothstep(.07,.14,c.r-c.b)*(1.-smoothstep(1.38,1.44,B.y)));c=mix(c,vec3(.985,.850,.812)*mix(vec3(.96,.80,.825),vec3(1),smoothstep(.44,.735,lum(c))),q);}")
# hair and clothes are matte, and what is white is cream. The light comes from above on the side one looks from, so nobody turns dark by turning round
r("(.13*pow(s,9.)+(.12*pow(s,38.))*smoothstep(.45,.95,g))+a*.10*e*e*e","(.095*pow(s,8.)*smoothstep(.40,.85,g))+a*.08*e*e*e") # a soft satin light along the top of every lock, none in the grooves
r("o=vec4(haze(min(c,1.),W),1);return;}","c=min(c,1.);c=form(c,V);o=vec4(haze(c,W),1);return;}")
r("float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}","""float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}
uniform sampler2D faces;uniform float hairNo;
float spot(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
vec3 form(vec3 c,vec3 V){bool skin=T.x>=0.&&T.x<.5;float ax=abs(B.x),y=B.y;if(!skin)return c; // skin only: patch_tone.py shades hair and clothes
if(skin&&abs(B.w)<.5&&y>1.&&B.z>.0){vec2 e=vec2(ax-.1316,y-1.230)/.061;float el=length(e),lc=lum(me>.5&&mSkin.x>0.?c*vec3(.992,.847,.804)/max(mSkin,vec3(.02)):c),lit=smoothstep(.50,.72,lc)*smoothstep(1.05,1.25,el); // the face: fringe, cheeks, nose, lids and chin
float hs=0.;if(me>.5&&hairNo>-.5){vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y-1.)/.64);h=clamp(h,vec2(.008),vec2(.992));hs=texture(faces,vec2(h.x,(hairNo+h.y)/8.)).r;} // every hair throws its own shade: wear/hairs/face_shade.py
float q=.62*spot(vec2(ax-.178,y-1.140),vec2(.062,.040))+.30*spot(vec2(ax,y-1.172),vec2(.020,.016))+.34*spot(e*vec2(.8,1.),vec2(1.5))+.34*(1.-smoothstep(1.03,1.12,y))+.10*smoothstep(.17,.25,ax);
c*=mix(vec3(1.),vec3(.985,.785,.785),min(q*.72,.7)*lit);c*=mix(vec3(1.),vec3(.775,.625,.610),(hairNo<1.5||abs(hairNo-4.5)<.7?.56:.76)*hs*smoothstep(.95,1.3,el));}
else if(skin&&y<.50)c*=mix(vec3(1.),vec3(.98,.80,.79),.75*smoothstep(.30,.46,y)); // and the legs under the skirt
return c;}""")
# a closed lid is skin: only the white and the iris of an open eye keep their own colour (they stayed pale discs on darker skins, and took the colour of the eyes)
r("float keep=max(in1,near*(1.-smoothstep(.06,.13,sa)));","float lid=mood>0.?(p.x>0.?eyes.y:eyes.x):0.,sq=1.-.82*min(lid/.8,1.),qt=-19.6-3200.*a.y,shut=max(smoothstep(.66,.82,lid),smoothstep(.0,.06,lid)*smoothstep(.97,1.06,length(vec2((a.x-.003)/.0355,qt/(sq*(qt<0.?122.:80.))))));in1*=1.-shut;near*=1.-smoothstep(.66,.82,lid);float keep=max(in1,near*(1.-smoothstep(.06,.13,sa)));")
# the painted upper lashes broke off half way over the iris. As on the character sheets: a smooth oval eye, a brown band over it that is widest at the outer end, five short thorns there, a light line on the lid
r("vec3 wear(vec3 c,vec3 raw){","""float oval(vec2 a,vec2 m,vec2 r){vec2 q=(a-m)/r;float l=length(q);return (l-1.)*l/max(length(q/r),1.);}
float thorn(vec2 p,float g){vec2 d=vec2(cos(g),sin(g));p-=vec2(.0075,.0027)+vec2(.0342,.0319)*d;d=normalize(d+vec2(0.,.10));float t=dot(p,d),k=clamp((t+.002)/.0116,0.,1.);return max(max(abs(dot(p,vec2(-d.y,d.x))-.0026*k*k)-.0023*(1.-k),t-.0096),-.002-t);}
// the mouth of the sheets, measured from them: deep red inside that fades outwards, an upper lip that is flat above, a line that rises twice, short corners turned up so that it pouts and does not sulk, a full pink lower lip with a glint, a glint under the nose. a: from its middle, in half widths
vec3 mouth(vec3 c,vec2 a){float x=abs(a.x),y=a.y,line=.0+.12*smoothstep(-.06,.44,x)-.12*smoothstep(.50,1.10,x)+.05*smoothstep(1.0,1.6,x),v=y-line,top=1.36-.07*(1.-smoothstep(.0,.36,x))-.20*smoothstep(.50,1.05,x),side=.84+.68*exp(-max(v,0.)/.27);
vec2 g=vec2(a.x/.55,(y+.62)/.36),w=vec2(a.x/.50,(v-.72)/.36),d=vec2(max(x-.30,0.)/.32,(v-.04)/.25),b=vec2(a.x/.62,(y+1.36)/.20),h=vec2(a.x/.42,(y+.52)/.22),z=vec2((x-.30)/.17,(y-.98)/.15);
float e=pow(pow(x/mix(.78,1.08,smoothstep(-1.05,-.10,y)),2.8)+pow(abs(y+.02)/1.17,2.8),.3571),lo=(1.-smoothstep(.58,1.12,e))*(1.-smoothstep(-.09,.09,v))*.90;c*=1.-vec3(.07,.16,.14)*exp(-dot(b,b));
vec3 l=mix(vec3(.985,.610,.605),vec3(.975,.450,.490),exp(-dot(g,g)));l=mix(l,vec3(.84,.36,.41),.62*smoothstep(.58,1.,e)*smoothstep(-.15,-.80,y));l=mix(l,vec3(.76,.20,.27),.82*exp(-v*v/.050)*(1.-smoothstep(.6,1.05,x)));c=mix(c,l,lo);c=mix(c,vec3(1.,.82,.80),lo*.42*exp(-dot(h,h)));
float up=smoothstep(-.08,.08,v)*(1.-smoothstep(-.70,.18,y-top))*(1.-smoothstep(-.50,.24,x-side)),dark=max(exp(-dot(d,d)),.85*exp(-v*v/.020)*(1.-smoothstep(.60,1.10,x)));
c=mix(c,mix(mix(vec3(.935,.38,.45),vec3(1.,.42,.49),exp(-dot(w,w))),vec3(.70,.05,.16),min(1.,dark*.96+.16*smoothstep(.45,1.0,x)*smoothstep(.7,.1,v))),up*(1.-.55*smoothstep(.85,1.45,x)));c=mix(c,vec3(1.,.74,.74),up*.42*exp(-dot(z,z)));
c=mix(c,vec3(.70,.36,.36),exp(-v*v/.0075)*smoothstep(.75,1.15,x)*(1.-smoothstep(1.15,1.78,x))*.46);return mix(c,vec3(1.,.97,.93),.75*exp(-(a.x*a.x+(y-1.62)*(y-1.62))/.07));}
vec3 wear(vec3 c,vec3 raw){""")
r("in1*smoothstep(.05,.16,sa));return c*mix(sk,vec3(1),keep);","""in1*smoothstep(.05,.16,sa));
if(p.z>.1&&abs(b)<50.&&mood<1.){float o=1.-max(mood,0.),l=length(a),px=max(length(fwidth(a))*.7,.0003),e1=oval(a,vec2(.0030,-.0004),vec2(.0335,.0305)),e2=oval(a,vec2(.0075,.0027),vec2(.0345,.0322)),up=smoothstep(-.012,.004,a.y),t=atan(a.y,a.x);
float white=o*(1.-smoothstep(-px,px,e1))*smoothstep(.0287,.0299,l)*smoothstep(.004,.010,a.x)*smoothstep(-.012,-.004,a.y);c=mix(c,vec3(.975,.945,.930),white);keep=max(keep,white);
c=mix(c,vec3(.985,.835,.79),o*up*step(0.,e1)*(1.-smoothstep(.047,.052,length(a-vec2(.006,0.))))*(1.-smoothstep(.76,.86,lum(raw))));
c=mix(c,vec3(1.,.93,.90),o*.6*smoothstep(.0004,.0011,e2)*(1.-smoothstep(.0015,.0026,e2))*smoothstep(.85,1.2,t)*(1.-smoothstep(1.9,2.5,t)));
float d=max(e2,-e1);if(a.x>0.)for(int i=0;i<5;i++)d=min(d,thorn(a,-.02+.27*float(i)));
float k=o*(1.-smoothstep(-px,px,d))*smoothstep(-.016,-.006,a.y);c=mix(c,mix(vec3(.47,.26,.25),vec3(.36,.19,.19),smoothstep(.004,.0,abs(e1))),k*.96);keep*=1.-k;
if(part==5.){vec2 u=p.xy-vec2(0.,1.116);vec3 fl=vec3(1.004,mix(.892,.866,smoothstep(-.05,.05,u.x)),mix(.834,.812,smoothstep(-.05,.05,u.x)));c=mix(c,fl,o*smoothstep(.008,.035,length(c-fl))*(1.-smoothstep(.62,1.,length((u-vec2(0.,.016))/vec2(.088,.046)))));c=mix(c,mouth(c,(u-vec2(0.,.003))/.0232),o);}}return c*mix(sk,vec3(1),keep);""")
# the light of the materials (patch_lux.py) stood still, so clothes went grey on whoever turned away from it. It comes along with the viewer too; in the wardrobe it is where it was
r("vec3 fine(vec3 c,float al,","vec3 lit(vec3 l,vec3 V){vec3 f=normalize(vec3(V.x,0.,V.z)+vec3(0.,0.,1e-4));return normalize(vec3(0.,l.y,0.)+f*l.z+vec3(f.z,0.,-f.x)*l.x);}\nvec3 fine(vec3 c,float al,")
r("s+=.34*smoothstep(1.34,1.52,p.y)+","s+=") # the forehead was red on every hair that leaves it open: each hair throws its own shade now
r("L=normalize(vec3(-.5,.68,.54)),R","L=lit(vec3(-.5,.68,.54),V),R")
r("dot(R,normalize(vec3(.80,.30,.52)))","dot(R,lit(vec3(.80,.30,.52),V))")
r("dot(m,normalize(vec3(-.45,.72,.55)))*.5","dot(m,lit(vec3(-.45,.72,.55),V))*.5")
r("dot(n,normalize(vec3(-.5,.68,.54)))),fl","dot(n,lit(vec3(-.5,.68,.54),V))),fl")
r("gl.uniform4fv(mesh.u.mHide,q.hide);","gl.uniform4fv(mesh.u.mHide,q.hide);gl.uniform1f(mesh.u.hairNo,q.hair??-1);")
r("gl.uniform1i(mesh.u.coat,12);","gl.uniform1i(mesh.u.coat,12);gl.uniform1i(mesh.u.faces,13);{const t=gl.createTexture(),im=new Image,put=(...a)=>{gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,...a);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)};put(1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(1));im.onload=()=>put(gl.RED,gl.UNSIGNED_BYTE,im);im.src='hairs/face-1.webp'}")
open(d+'/index.html','w').write(s)
