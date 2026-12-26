# patterns and trims for the pajamas, on top of patch9.py's output: dress.js puts the numbers in the whole part of the tint
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("out vec4 B;","out vec4 B;out vec3 K2;flat out vec4 K1;uniform vec3 inks[13];")
r("void main(){T=uv;","void main(){T=uv;vec3 tk=floor(t.rgb*.5+1e-4),tr=t.rgb-2.*tk;K1=vec4(inks[int(tk.g+.5)],c.a<.1?tk.r:0.);K2=c.rgb;")
i=s.index("C=c.a<.1?");j=s.index("// hair: tint",i);s=s[:i]+s[i:j].replace("t.rgb","tr").replace("t.r-t.g","tr.r-tr.g")+s[j:]
r("only strong pink keeps the pink ombre hue\n","only strong pink keeps the pink ombre hue\nif(tk.b>.5&&c.a>.5&&c.g>c.r*.45&&c.g<c.r*.8)C=inks[int(tk.b+.5)-1]*min(c.r/.94,1.06); // piping and buttons; the strawberry on the pocket stays\n")
r("in vec4 B;","in vec4 B;in vec3 K2;flat in vec4 K1;")
r("vec3 wear(vec3 c,vec3 raw){","""vec3 pyjama(vec3 c){vec3 p=B.xyz;float k=K1.w,b=abs(B.w),n=k<3.5?18.:k<5.5?15.:24.,f=k<3.5?9.5:k<5.5?8.:13.3;vec2 q=vec2(atan(p.x/.27,(p.z-.15)/.20)*n/f/6.28319,p.y); // whole repeats once round the body
if(b>63.)q.x=p.x+(p.z-.15)*.7;else if(p.y<.635){float m=k<3.5?8.:k<5.5?7.:11.;q.x=(atan(p.x-.14*sign(p.x),p.z-.15)/6.28319*m+.5*step(p.x,0.))/f;} // and round each leg
if(k<5.5)return ink(c,K2*K1.rgb,k,q,p);float w=max(fwidth(q.x),.002)*13.3;return mix(c,K2*K1.rgb,smoothstep(.27-w,.27+w,abs(fract(q.x*13.3)-.5)));}
vec3 wear(vec3 c,vec3 raw){""")
r("vec3 c=mix(C,tx*mix(vec3(1),C*2.,doll),step(0.,T.x));","vec3 c=mix(C,tx*mix(vec3(1),C*2.,doll),step(0.,T.x));if(K1.w>.5&&T.x<0.)c=pyjama(c);")
r("DR.shot=shot;","DR.shot=shot;gl.useProgram(mesh.p);gl.uniform3fv(gl.getUniformLocation(mesh.p,'inks'),DR.INKS.flat());")
open(d+'/index.html','w').write(s)
