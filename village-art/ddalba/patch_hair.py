# hair as in the character sheet: calm milk colours, matte, and the hollows a deeper tone of the hair's own colour, never grey or brown. Before: the hollows between the locks stay close to the hair's own colour, so bangs, braids and buns read as one colour,
# and the bows and star pins on it lose their grey-brown shade. Runs after patch30
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("deep=pow(a,vec3(mix(1.28,1.75,pale)))*mix(.84,.91,pale)*vec3(1.06,.96,.98)","deep=pow(a,vec3(mix(1.62,2.5,pale)))*mix(.84,.86,pale)*vec3(1.05,.96,.97)")
r("pic={f:`hairs/${i}.webp`,gray:1}","pic={f:`hairs/${i}-2.webp`,gray:1}") # the shade follows the shape of the hair: wear/hairs/hollow.py. In yellow and cream hair it goes to apricot, not to brown
r("vec3 c=g<.55?mix(deep,a,smoothstep(-.06,.55,g)):mix(a,hi,smoothstep(.55,1.,g));","deep=mix(deep,deep*vec3(1.13,1.0,1.06)+vec3(.05,.0,.012),smoothstep(.05,.16,a.g-a.b)*step(a.g,a.r)*smoothstep(.5,.8,a.r));deep*=mix(.74,.80,pale);vec3 c=g<.55?mix(deep,a,smoothstep(-.06,.55,g)):mix(a,hi,.62*smoothstep(.55,1.,g));")
r("c*=mix(.93,1.05,smoothstep(-.5,.7,dot(n,normalize(vec3(-.35,.75,.55)))));return c","c*=mix(.985,1.02,smoothstep(-.5,.7,n.y));c=c*vec3(1.08,1.01,1.03)+vec3(.03,.008,.018);return c")
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="knots-1.js"></script>') # hair where a bow is taken off
r("const load=(k,cap)=>{","""for(const[k,lo,hi]of[...[3,4,5,6,8].map(i=>['ChHair'+i,[238,194,190],[254,241,233]]),['ChHair7',[246,184,84],[255,226,128]]]){const c=new Uint8Array(MODELS[k].c);for(let i=0;i<c.length;i+=4)if(c[i+3]>=200){const l=(c[i]+c[i+1]+c[i+2])/3,t=Math.max(0,Math.min(1,k==='ChHair7'?(l-85)/115:(l-100)/125));for(let j=0;j<3;j++)c[i+j]=lo[j]+(hi[j]-lo[j])*t}} // bows and pins
const load=(k,cap)=>{""")
# the ears, the jaw below them and the nape had a brown shade and smears baked in: clear skin, with a light pink left in the hollows
r("tx*mix(vec3(1),C*2.,doll),step(0.,T.x));","tx*mix(vec3(1),C*2.,doll),step(0.,T.x));if(doll>.5&&T.x>=0.&&T.x<.5&&abs(B.w)<.5&&B.y>1.03){float ax=abs(B.x),jaw=1.-smoothstep(1.13,1.20,B.y),q=max(smoothstep(mix(.222,.165,jaw),mix(.262,.215,jaw),ax),1.-smoothstep(.15,.22,B.z))*(1.-smoothstep(1.42,1.50,B.y));q=max(q,smoothstep(.192,.212,ax)*smoothstep(.48,.62,lum(c))*smoothstep(.07,.14,c.r-c.b)*(1.-smoothstep(1.38,1.44,B.y)));c=mix(c,vec3(.985,.850,.812)*mix(vec3(.96,.80,.825),vec3(1),smoothstep(.44,.735,lum(c))),q);}")
# hair and clothes are matte, and what is white is cream. Round forms: towards the edges and below, every colour deepens into itself (little on cloth and skin: patch_lux.py has shaded those already). The light comes from above on the side one looks from, so nobody turns dark by turning round
r("(.13*pow(s,9.)+(.12*pow(s,38.))*smoothstep(.45,.95,g))+a*.10*e*e*e","(.095*pow(s,8.)*smoothstep(.40,.85,g))+a*.08*e*e*e") # a soft satin light along the top of every lock, none in the grooves
r("o=vec4(haze(min(c,1.),W),1);return;}","c=min(c,1.);c=form(c,V);c=mix(c,c*vec3(1.,.968,.945),smoothstep(.78,.95,min(c.r,min(c.g,c.b))));o=vec4(haze(c,W),1);return;}")
r("float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}","""float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}
uniform sampler2D faces;uniform float hairNo;
float spot(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
vec3 form(vec3 c,vec3 V){vec3 m=normalize(N);if(dot(m,V)<0.)m=-m;bool skin=T.x>=0.&&T.x<.5,cloth=!skin&&hU.z<1.5;float ax=abs(B.x),y=B.y,lf=smoothstep(-.60,.70,dot(m,normalize(vec3(0.,.75,0.)+.55*normalize(vec3(V.x,0.,V.z)+1e-4)-.35*normalize(vec3(V.z,0.,-V.x)+1e-4)))),ed=1.-max(dot(m,V),0.),k=.36*(1.-lf)+.26*ed*ed;
if(cloth){k=.36*(1.-lf)+.25*ed*ed+.22*smoothstep(.84,.97,y)*(1.-smoothstep(.99,1.12,y));} // the shoulders lie in the shade of the hair
if(skin)k*=.5;k=min(k,.9);float w=smoothstep(.72,.93,min(c.r,min(c.g,c.b)));c=mix(c,c*pow(max(c,vec3(.02)),vec3(cloth?.95:.62))*mix(mix(vec3(.985),vec3(1.,.93,.92),smoothstep(.12,.30,c.r-max(c.g,c.b))),cloth?vec3(.965,.835,.80):skin?vec3(1.,.90,.88):vec3(.985),w),k);
if(skin&&abs(B.w)<.5&&y>1.&&B.z>.0){vec2 e=vec2(ax-.1316,y-1.230)/.061;float el=length(e),lit=smoothstep(.50,.72,lum(c))*smoothstep(1.05,1.25,el); // the face: fringe, cheeks, nose, lids and chin
float hs=0.;if(me>.5&&hairNo>-.5){vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y-1.)/.64);h=clamp(h,vec2(.008),vec2(.992));hs=texture(faces,vec2(h.x,(hairNo+h.y)/8.)).r;} // every hair throws its own shade: wear/hairs/face_shade.py
float q=.12*smoothstep(1.33,1.44,y)+.62*spot(vec2(ax-.178,y-1.140),vec2(.062,.040))+.30*spot(vec2(ax,y-1.172),vec2(.020,.016))+.34*spot(e*vec2(.8,1.),vec2(1.5))+.34*(1.-smoothstep(1.03,1.12,y))+.10*smoothstep(.17,.25,ax);
c*=mix(vec3(1.),vec3(.985,.785,.785),min(q*.72,.7)*lit);c*=mix(vec3(1.),vec3(.775,.625,.610),.95*hs*smoothstep(.95,1.3,el));if(ax<.235&&el>1.02&&el<1.75&&e.y>-.35)c*=mix(vec3(1.),vec3(.66,.52,.55),1.-smoothstep(.40,.66,lum(c)));}
else if(skin&&y<.50)c*=mix(vec3(1.),vec3(.98,.80,.79),.75*smoothstep(.30,.46,y)); // and the legs under the skirt
return c;}""")
# the light of the materials (patch_lux.py) stood still, so clothes went grey on whoever turned away from it. It comes along with the viewer too; in the wardrobe it is where it was
r("vec3 fine(vec3 c,float al,","vec3 lit(vec3 l,vec3 V){vec3 f=normalize(vec3(V.x,0.,V.z)+vec3(0.,0.,1e-4));return normalize(vec3(0.,l.y,0.)+f*l.z+vec3(f.z,0.,-f.x)*l.x);}\nvec3 fine(vec3 c,float al,")
r("L=normalize(vec3(-.5,.68,.54)),R","L=lit(vec3(-.5,.68,.54),V),R")
r("dot(R,normalize(vec3(.80,.30,.52)))","dot(R,lit(vec3(.80,.30,.52),V))")
r("dot(m,normalize(vec3(-.45,.72,.55)))*.5","dot(m,lit(vec3(-.45,.72,.55),V))*.5")
r("dot(n,normalize(vec3(-.5,.68,.54)))),fl","dot(n,lit(vec3(-.5,.68,.54),V))),fl")
r("gl.uniform4fv(mesh.u.mHide,q.hide);","gl.uniform4fv(mesh.u.mHide,q.hide);gl.uniform1f(mesh.u.hairNo,q.hair??-1);")
r("gl.uniform1i(mesh.u.coat,12);","gl.uniform1i(mesh.u.coat,12);gl.uniform1i(mesh.u.faces,13);{const t=gl.createTexture(),im=new Image,put=(...a)=>{gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,...a);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)};put(1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(1));im.onload=()=>put(gl.RED,gl.UNSIGNED_BYTE,im);im.src='hairs/face-1.webp'}")
open(d+'/index.html','w').write(s)
