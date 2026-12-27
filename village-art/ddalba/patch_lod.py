# lighter versions of the models, made by lod/bake.mjs (lod/lods-N.json: only other triangles over the same points). Each frame every thing takes the lightest one
# that is less than a pixel off from where the eye stands. The models themselves stay as they are; one that has changed since the bake is drawn in full. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("function model(p,n,c,i,cap=1,uv=null){","""/* lodE: where the eye is and how many pixels a metre has at a distance of one metre; null: everything in full */
const LOD={on:true,px:.9,all:[],at:null};let lodE=null;
const lodMark=(m,p,i)=>{if(i.length<1500)return;let h=2166136261;for(let k=0;k<i.length;k++)h=Math.imul(h^i[k],16777619);m.id=[p.length/3,i.length,h>>>0].join('.');let R=0;for(let k=0;k<p.length;k+=3)R=max(R,p[k]*p[k]+p[k+1]*p[k+1]+p[k+2]*p[k+2]);m.r=Math.sqrt(R);if(LOD.at)lodPut(m);else LOD.all.push(m)};
const lodPut=m=>{const f=LOD.at[m.id];if(!f||abs(f.r-m.r)>.01*m.r)return;const u=new Uint8Array(bytes(f.i)),b=new Uint16Array(f.n);let at=0,was=0;for(let i=0;i<f.n;i++){let z=0,k=0,c;do{c=u[at++];z|=(c&127)<<k;k+=7}while(c>127);const g=i%3?b[i-1]:was;b[i]=g+(z&1?-(z+1)/2:z/2);if(i%3===0)was=b[i]}gl.bindVertexArray(null);m.lb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.lb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);m.lv=f.l};
/* binds the triangles for the things a to b of m, says how many; m.at is where they begin */
const lodN=(m,a,b,px=LOD.px)=>{let v=null;if(m.lv&&lodE&&LOD.on){let q=1e9;const d=m.d,[x,y,z]=lodE[0];for(let k=a;k<b;k++){const o=k*20,s=hypot(d[o],d[o+1],d[o+2])||1;q=min(q,(hypot(d[o+12]-x,d[o+13]-y,d[o+14]-z)-m.r*s)/s)}q=max(q,.2);for(const l of m.lv)if(l[2]*lodE[1]/q<px)v=l}
if(m.lb)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v?m.lb:m.ib);m.at=v?v[0]*2:0;return v?v[1]:m.n};
function model(p,n,c,i,cap=1,uv=null){""")
r("gl.bindVertexArray(null);return{v,n:i.byteLength/2,d,b,k:0}}","gl.bindVertexArray(null);const m={v,n:i.byteLength/2,d,b,k:0,ib,at:0};lodMark(m,p instanceof Float32Array?p:new Float32Array(p.buffer||p),i instanceof Uint16Array?i:new Uint16Array(i.buffer||i));return m}")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,m.k);tris+=m.n/3*m.k","const N=lodN(m,0,m.k);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,m.k);tris+=N/3*m.k")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3","const N=lodN(m,i,i+1,1.8);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,1);tris+=N/3",2)
r("const V=look(e,t,up),vp=mul(P,V)","lodE=top?null:[e,h/2/k[1]];const V=look(e,t,up),vp=mul(P,V)")
r("function render(){","function render(){try{render_()}finally{lodE=null}}\nfunction render_(){")
r("if(!studio)setTimeout(()=>fetch('shade/seams-1.json')","if(!studio)setTimeout(()=>fetch('lod/lods-1.json').then(q=>q.json()).then(a=>{LOD.at=a;LOD.all.forEach(lodPut);LOD.all=[]}).catch(()=>{}),500);if(!studio)setTimeout(()=>fetch('shade/seams-1.json')")
r("window.village={","window.village={LOD,get tris(){return tris},")
open(d+'/index.html','w').write(s)
