# the other versions of the shearling jacket (JACKET in dress.js, number in topd): coloured in the shader from coat-1.webp, which says what is cloth, leather, metal, sleeve and how light it is
import re
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
J=re.findall(r"\['[^']+'((?:,'#[0-9a-f]{6}'){5}),(\d)\]",re.search(r"JACKET=\[(.*?)\];",open('sm/dress.js').read()).group(1));assert len(J)==10
v=lambda x:'vec3('+','.join(f'{int(x[i:i+2],16)/255:.3f}' for i in(1,3,5))+')'
pal=','.join(v(x) for j in J for x in re.findall(r"#[0-9a-f]{6}",j[0]));kind=','.join(j[1] for j in J)
r("uniform sampler2D tex,strand;","uniform sampler2D tex,strand,coat;")
r("vec3 shade(vec3 k,float s){",f"const vec3 jacks[50]=vec3[50]({pal});const int jackKind[10]=int[10]({kind});\n"+"""/* pattern: 1 checks, 2 hearts, 3 quilted, 4 smooth leather */
vec3 jacket(int d,vec3 n){vec2 u=clamp(hU.xy,.002,.998)*vec2(.33333,.5);float cl=smoothstep(.3,.7,texture(coat,u).r),le=smoothstep(.3,.7,texture(coat,u+vec2(.33333,0.)).r),me=smoothstep(.3,.7,texture(coat,u+vec2(.66667,0.)).r),s=texture(coat,u+vec2(0.,.5)).r*1.6,sl=smoothstep(.3,.7,texture(coat,u+vec2(.33333,.5)).r);
int i=d*5,k=jackKind[d];vec3 p=B.xyz,c=mix(jacks[i],jacks[i+1],sl);float t,px=pix()/max(abs(dot(n,normalize(eye-W))),.35);vec3 a=along(p,t);vec2 q=sl>.5?vec2(atan(a.x*a.z,a.y)*.085,-t):vec2(atan(p.x/.27,(p.z-.15)/.20)*.27,p.y);
if(k==1){vec2 f=fract(q/.105),w=vec2(px/.105);vec2 b=smoothstep(-w,w,f-.0)*(1.-smoothstep(.42-w,.42+w,f)),l=1.-smoothstep(vec2(.035)-w*.5,vec2(.035)+w,abs(f-.71));c=mix(mix(c,vec3(.933,.561,.635),(b.x+b.y)*.5),vec3(1.,.992,.973),max(l.x,l.y)*.65);}
else if(k==2){float j=floor(q.y/.085);vec2 f=vec2(fract(q.x/.085+mod(j,2.)*.5)-.5,q.y/.085-j-.5)/.27;f.y+=.15;float w=px/.085/.27,e=dot(f,f)-.55,h=e*e*e-f.x*f.x*f.y*f.y*f.y*1.6;h/=max(length(vec2(6.*f.x*e*e-3.2*f.x*f.y*f.y*f.y,6.*f.y*e*e-4.8*f.x*f.x*f.y*f.y)),.2);c=mix(c,vec3(.933,.435,.533),1.-smoothstep(-w*.6,w*.6,h));}
else if(k==3){vec2 f=vec2(q.x+q.y,q.x-q.y)/.075,g=abs(f-floor(f+.5));c*=.82+.22*smoothstep(0.,.26+px*4.,min(g.x,g.y));}
c=mix(jacks[i+2],c,cl);c=mix(c,jacks[i+3],le);c=mix(c,jacks[i+4],me);c=c*pow(vec3(max(s,.05)),vec3(.85,1.05,1.1))*1.08*(.92+.12*dot(n,normalize(vec3(-.45,.75,.5))));if(k==4)c+=.10*cl*pow(max(dot(n,normalize(normalize(eye-W)+normalize(vec3(-.35,.8,.5)))),0.),18.);return min(c,1.);}
vec3 shade(vec3 k,float s){""")
r("if(abs(K1.w-9.)<.1&&T.x<0.)c=K2*swirl","if(K1.w>79.5){if(hU.z>.5&&K1.w>80.5)c=jacket(int(K1.w-80.5),n);}else if(abs(K1.w-9.)<.1&&T.x<0.)c=K2*swirl")
r("gl.uniform1i(mesh.u.strand,8);","gl.uniform1i(mesh.u.strand,8);gl.uniform1i(mesh.u.coat,9);")
r("strands(WEAR.Shearling,'cream-1.webp');","""strands(WEAR.Shearling,'cream-1.webp');{const t=gl.createTexture(),im=new Image,on=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t)},off=()=>gl.activeTexture(gl.TEXTURE0);on();gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([160]));off();im.onload=()=>{on();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,4);off();DR.again?.()};im.src='coat-1.webp'}""")
open(d+'/index.html','w').write(s)
