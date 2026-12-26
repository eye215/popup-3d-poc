# the shearling jacket is top 12 (cream-1.js, made by wear/cream.py): it has a picture of its own, its own bones, and an arm posed around the drink
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="rig-5.js"></script>','<script src="rig-5.js"></script><script src="cream-1.js"></script>')
r("return k in RIG.w?tie(o,RIG.w[k]):o};","const b=m.w||RIG.w[k];return b==null?o:tie(o,b)};")
# --- models with a picture of their own: alpha 150 and a place in the picture. Their u never reaches the body's paint
r("uniform highp sampler2D bones;\n","uniform highp sampler2D bones;out vec3 hU;\n")
r("void main(){T=uv;","void main(){bool ht=c.a>.57&&c.a<.60&&uv.x>=0.;T=ht?vec2(-1):uv;hU=vec3(uv,ht?1.:0.);")
r("G=c.a>.1&&c.a<.9?1.:0.;","G=c.a>.1&&c.a<.9&&!ht?1.:0.;")
r("uniform sampler2D tex;${FOG}\n","uniform sampler2D tex,strand;in vec3 hU;${FOG}\n")
r("vec3 c=mix(C,tx*mix(vec3(1),C*2.,doll),step(0.,T.x));if(abs(K1.w-9.)<.1","vec3 c=hU.z>.5?texture(strand,hU.xy).rgb*(.92+.12*dot(n,S)):mix(C,tx*mix(vec3(1),C*2.,doll),step(0.,T.x));if(abs(K1.w-9.)<.1")
r("if(kit>.5){vec3 m=","if(kit>.5&&hU.z<.5){vec3 m=")
r("const draw=m=>{if(!m.k)return;","const draw=m=>{if(!m.k)return;if(m.hx){gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,m.hx);gl.activeTexture(gl.TEXTURE0)}")
r("gl.uniform1i(mesh.u.bones,7);","gl.uniform1i(mesh.u.bones,7);gl.uniform1i(mesh.u.strand,8);")
r("const CROWD=2100,chBody=","""const strands=(m,f)=>{const t=m.hx=gl.createTexture(),im=new Image;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([232,214,198,255]));im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4)};im.src=f;return m};
const CROWD=2100,chBody=""")
r("const wears=Object.values(WEAR);","const wears=Object.values(WEAR);strands(WEAR.Shearling,'cream-1.webp');")
# the frill skirt's waist goes inside the jacket
r("const WEAR={};for(","{const m=MODELS.BotFrill,p=new Float32Array(bytes(m.p));for(let i=0;i<p.length;i+=3){const k=clamp((p[i+1]-.63)/.07,0,1),x=p[i],z=p[i+2]-.15,l=hypot(x/.158,z/.125),f=1+(min(1,1/max(l,.01))-1)*k*k*(3-2*k);p[i]=x*f;p[i+2]=.15+z*f}let t='';const y=new Uint8Array(p.buffer);for(let i=0;i<y.length;i+=8192)t+=String.fromCharCode(...y.subarray(i,i+8192));MODELS.FrillSlim={...m,p:btoa(t)};RIG.w.FrillSlim=RIG.w.BotFrill}\nconst WEAR={};for(")
r("'BaseTop','BaseTuck','BaseBot'","'BaseTop','BaseTuck','BaseBot','Shearling','SuitBot','FrillSlim'");r("'JarSuit','BaseTop']","'JarSuit','BaseTop','Shearling']")
r("const wearOf=(k,l)=>k==='top'&&l.top===11","const wearOf=(k,l)=>k==='bot'&&l.top===12&&l.bot===6?'FrillSlim':k==='bot'&&l.top===12&&l.bot===12?'SuitBot':k==='top'&&l.top===11")
# --- the arm around the drink, for the jacket only: the other sleeves were made around the cup
r("const M4=['','Wave'","const around=N.map(k=>HOLD[k]);\nconst M4=['','Wave'")
r("if(holds)for(let j=0;j<n;j++)if(right[j])out.copyWithin(O+j*12,O+chest*12,O+chest*12+12)}","if(holds)for(let j=0;j<n;j++)if(right[j]){const H=l.top===12&&around[j],c=O+chest*12;if(!H)out.copyWithin(O+j*12,c,c+12);else for(let r=0;r<3;r++)for(let k=0;k<4;k++)out[O+j*12+r*4+k]=out[c+r*4]*H[k]+out[c+r*4+1]*H[4+k]+out[c+r*4+2]*H[8+k]+(k===3?out[c+r*4+3]:0)}}")
r("k==='top'&&l.top!==10)one(","k==='top'&&l.top<10)one(")
# hands and neck: the sleeves cover the rest of the arms
r("'RigHandL','RigHandR']","'RigHandL','RigHandR','RigNeck']")
r("if(l.top!==11){bare(7,","if(l.top===12)for(const i of[7,8,9])bare(i,o,l,b===chMe,y,yaw,t,wk);else if(l.top!==11){bare(7,")
r("o.look.top!==11&&","o.look.top<11&&")
open(d+'/index.html','w').write(s)
