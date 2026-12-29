// Strawberry Shortcake 20 g. One unit is the outer diameter, not a physical metre.
// Origin at the bottom centre. Y up, +Z is the printed face.
export const HEIGHT = 1.13;
export const collider = Object.freeze({
  shape:'cylinder', axis:'y', radius:0.5, height:HEIGHT,
  center:Object.freeze([0, HEIGHT / 2, 0])
});

// Reconstructed from the front of the supplied pack. A has no crossbar.
export const mark = [
  'M0 0H13V88H50L45 100H0Z',
  'M62 100L101 0L142 100H128L101 32L76 100Z',
  'M161 100V0L224 70V1H237V101L174 32V100Z',
  'M266 1H327L322 13H279V43H324V55H279V88H323L328 100H266Z',
  'M353 1H366V100H353Z',
  'M478 24L466 31C459 18 449 12 436 12C415 12 403 29 403 51C403 73 416 89 436 89C455 89 466 76 467 61H443L437 49H481C483 83 464 102 436 102C409 102 389 81 389 51C389 22 408 0 436 0C454 0 469 8 478 24Z',
  'M507 1H568L563 13H520V43H565V55H520V88H564L569 100H507Z'
].join(' ');

export function labelCanvas(size=1536, canvas=document.createElement("canvas"), Path=Path2D, height=Math.round(size*2/3)) {
  // The front arc covers 2.32 radians. Project the lettering onto the curved wall.
  canvas.width=size; canvas.height=height;
  const g=canvas.getContext('2d');
  g.scale(size/1.16,canvas.height/.76);
  g.translate(.58,0);
  g.fillStyle='white';
  g.save();
  g.translate(-.307,.085);
  g.scale(.614/569,.104/102);
  g.fill(new Path(mark));
  g.restore();
  function line(text,y,width,height,weight,spacing){
    g.save();
    g.font=weight+' 100px Arial, Helvetica, sans-serif';
    const chars=Array.from(text);
    const widths=chars.map(c=>g.measureText(c).width);
    const sum=widths.reduce((a,b)=>a+b)+spacing*(chars.length-1);
    g.translate(-width/2,.76-y);
    g.scale(width/sum,height/70);
    chars.forEach((c,i)=>{g.fillText(c,0,0);g.translate(widths[i]+spacing,0)});
    g.restore();
  }
  line('LIP SLEEPING MASK',.424,.53,.039,400,4);
  line('MASQUE DE NUIT POUR LES LÈVRES',.369,.924,.039,400,4);
  line('STRAWBERRY SHORTCAKE',.293,.731,.040,700,3);
  line('GÂTEAU À LA FRAISE',.239,.571,.040,700,3);
  line('Net wt. 0.70 oz. / Poids net 20 g',.114,.984,.044,400,3);
  return canvas;
}

// Each profile goes from the centre of the underside to the centre of the top.
// The third argument is the normal's elevation in degrees from the radial direction.
const cap=[
  [0,.751,-90],[.444,.751,-90],[.46,.753,-40],[.463,.766,0],
  [.485,.768,-90],[.494,.770,-56],[.499,.776,-20],[.5,.782,0],
  [.5,1.101,0],[.498,1.113,19],[.492,1.123,49],[.482,1.129,75],
  [.47,HEIGHT,90],[0,HEIGHT,90]
];
const cream=[
  [0,.137,-90],[.335,.137,-90],[.381,.143,-71],[.414,.161,-45],
  [.439,.194,-24],[.446,.227,0],[.446,.709,0],[.427,.752,16],[0,.752,90]
];
const frost=[
  [0,0,-90],[.420,0,-90],[.447,.003,-75],[.467,.011,-60],
  [.484,.025,-38],[.495,.046,-17],[.499,.069,0],[.499,.727,0],
  [.498,.739,13],[.493,.747,45],[.48,.751,90],[0,.751,90]
];

export function surfaces(THREE,segments=64) {
  const build=paths=>{
    const pos=[],norm=[],uv=[],kind=[],idx=[];
    for(const [type,profile] of paths){
      const base=kind.length;
      for(const [radius,y,a] of profile) {
        const slope=a*Math.PI/180;
        for(let i=0;i<=segments;i++){
          const phi=(2*i/segments-1)*Math.PI,s=Math.sin(phi),c=Math.cos(phi);
          pos.push(radius*s,y,radius*c);
          norm.push(s*Math.cos(slope),Math.sin(slope),c*Math.cos(slope));
          uv.push(i/segments,y/.76);
          kind.push(type);
        }
      }
      for(let row=0;row<profile.length-1;row++)for(let i=0;i<segments;i++){
        const a=base+row*(segments+1)+i, b=a+segments+1;
        if(profile[row][0])idx.push(a,a+1,b);
        if(profile[row+1][0])idx.push(b,a+1,b+1);
      }
    }
    const mesh=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['part',kind,1]])
      mesh.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    mesh.setIndex(idx);
    return mesh;
  };
  return {solid:build([[0,cap],[1,cream]]),glass:build([[2,frost]])};
}

const vertex=`
attribute float part;
varying vec3 vN;
varying vec3 vP;
varying vec3 vEye;
varying vec2 vArc;
varying float vPart;
void main(){
  mat4 mv = modelViewMatrix * instanceMatrix;
  vec4 p = mv * vec4(position,1.);
  vN = mat3(mv) * normal;
  vP = position;
  vEye = isOrthographic ? vec3(0.,0.,1.) : -p.xyz;
  vArc = uv;
  vPart = part;
  gl_Position = projectionMatrix * p;
}`;

const common=`
varying vec3 vN;
varying vec3 vP;
varying vec3 vEye;
varying vec2 vArc;
varying float vPart;
// Diffused pink and ivory filling. Use the same field at the wall for the
// blurred internal reflection, without a second scene render.
vec3 filling(float a,float y) {
  float phase=a+.45*(y-.42)+.105*sin(4.*y+2.*a)-.035;
  float pink=smoothstep(-.38,.79,cos(2.26*sin(phase)+.54*sin(phase)*cos(phase)));
  float fold=smoothstep(-.4,.85,cos(2.*phase+.40*sin(phase)));
  pink=mix(pink,fold,.66);
  vec3 ivory=mix(vec3(.98,.675,.48),vec3(1.,.87,.7),smoothstep(-.89,.68,sin(a)));
  return mix(ivory,vec3(.967,.305,.411),pink);
}
float gauss(float x){return exp(-x*x);}
float satin(vec3 n, vec3 l, float power){
  return pow(max(0., dot(n,normalize(l))),power);
}
// Curved softbox reflections in view space. No scene copy or transmission pass.
float boxLight(vec3 n, float x, float width){
  return gauss((n.x-x)/width)*smoothstep(.01,.4,n.z);
}
float grain(){
  return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
}
`;

const solid=common+`
void main(){
  vec3 n=normalize(vN);
  float y=vP.y;
  float facing=clamp(dot(n,normalize(vEye)),0.,1.);
  float side=1.-facing;
  float light=dot(n,normalize(vec3(-.52,.66,.56)));
  vec3 color;
  if(vPart<.5){
    // Pigmented satin lid with a small highlight along the rolled edge.
    color=mix(vec3(.79,.245,.31),vec3(1.,.55,.57),smoothstep(-.6,.95,light));
    color+=vec3(.04,.102,.115)*satin(n,vec3(-.41,.26,1.),8.);
    color+=vec3(.03,.10,.10)*boxLight(n,.80,.18);
    color+=vec3(.06,.09,.085)*pow(side,3.);
    color+=vec3(.055,.18,.17)*satin(n,vec3(-.39,.84,.52),10.);
    color+=vec3(.06,.13,.12)*satin(n,vec3(.68,.72,.02),22.);
    color+=vec3(.04,.09,.09)*gauss((y-.782)/.005);
    color*=mix(vec3(.63,.46,.44),vec3(1.),smoothstep(.761,.779,y));
    color+=vec3(.08,.077,.064)*vP.x;
    color+=vec3(.045,.063,.071)*(y-.91);
    color+=vec3(.025)*grain();
  } else {
    // Broad, gently twisted flavour bands, viewed through a diffusing wall.
    float a=(vArc.x-.5)*6.2831853;
    color=filling(a,y);
    color*=.86+.13*light+.032*facing;
    color+=vec3(.04,.034,.034)*gauss((y-.37)/.19);
    color*=1.-.19*exp(-max(0.,.752-y)*15.);
    color*=.91+.09*smoothstep(.128,.23,y);
  }
  gl_FragColor=vec4(color,1.);
}`;

const glass=common+`
uniform sampler2D ink;
void main(){
  vec3 n=normalize(vN);
  float y=vP.y;
  float f=clamp(dot(n,normalize(vEye)),0.,1.);
  float rim=pow(1.-f,2.);
  float a=(vArc.x-.5)*6.2831853;
  // The transition is broad enough to obscure the sharp inner vessel silhouette.
  float base=1.-smoothstep(.118,.212,y-.075*pow(abs(n.x),6.));
  float edge=smoothstep(.65,.90,abs(n.x));
  vec3 color=mix(vec3(1.,.90,.829),vec3(.985,.831,.845),.5+.5*n.x);
  float alpha=.155+.24*rim;
  vec3 blur=filling(a,y)*vec3(.96,.96,.96);
  blur=mix(blur,vec3(.955,.77,.711),.18+edge*.35);
  color=mix(color,blur,smoothstep(.57,.82,abs(n.x)));
  alpha=mix(alpha,.92,edge);
  // Frosted foot and an internal curved reflection along its bottom.
  vec3 foot=mix(vec3(.81,.607,.624),vec3(.897,.789,.782),.52-.35*n.x);
  foot-=vec3(.115,.125,.087)*gauss((y-.056)/.029);
  foot+=vec3(.15,.14,.147)*gauss((y-.014)/.019);
  foot+=vec3(.063,.016,.008)*gauss((y-.136)/.020);
  foot+=.045*cos(n.x*8.+1.);
  color=mix(color,foot,base);
  alpha=mix(alpha,.89+.07*rim,base);
  float soft=boxLight(n,-.74,.135)*.19+boxLight(n,.72,.16)*.18;
  float strip=boxLight(n,-.93,.032)*.28+boxLight(n,.944,.035)*.23;
  float gloss=(soft+strip)*(.74+.26*gauss((y-.49)/.3));
  gloss+=.34*gauss((y-.744)/.004)+.14*rim;
  color=mix(color,vec3(1.,.99,.985),clamp(gloss*1.32,0.,1.));
  alpha+=gloss;
  color-=vec3(.15,.18,.16)*smoothstep(.67,.747,y);
  color+=grain()*.045;
  alpha=clamp(alpha,0.,.98);
  float printMask=texture2D(ink,vec2(.5+(vArc.x-.5)*2.70827,vArc.y)).r;
  alpha=mix(alpha,1.,printMask);
  color=mix(color,vec3(1.,.996,.983),printMask/alpha);
  gl_FragColor=vec4(color,alpha);
}`;

// Both draws reuse the same instance buffer. Rigid transforms or uniform scales only.
// The art-directed shader outputs display sRGB for the game's standard canvas.
export function createLipMasks(THREE,capacity=50,segments=64){
  if(!Number.isInteger(capacity)||capacity<1||!Number.isInteger(segments)||segments<12||segments>256)
    throw new RangeError('Invalid capacity or radial segment count');
  const view=new THREE.Group();
  view.name='LANEIGE • Strawberry Shortcake';
  const geometry=surfaces(THREE,segments);
  const src=labelCanvas(),ctx=src.getContext('2d');
  const rgba=ctx.getImageData(0,0,src.width,src.height).data;
  const red=new Uint8Array(src.width*src.height);
  for(let i=0;i<red.length;i++)red[i]=rgba[i*4+3];
  const ink=new THREE.DataTexture(red,src.width,src.height,THREE.RedFormat);
  ink.flipY=true;
  ink.generateMipmaps=true;
  ink.minFilter=THREE.LinearMipmapLinearFilter;
  ink.magFilter=THREE.LinearFilter;
  ink.needsUpdate=true;
  const create=(geo,fragmentShader,transparent)=>{
    const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader,
      uniforms:transparent?{ink:{value:ink}}:{},transparent,depthWrite:true,toneMapped:false});
    const mesh=new THREE.InstancedMesh(geo,material,capacity);
    mesh.frustumCulled=false;
    mesh.count=0;
    view.add(mesh);
    return mesh;
  };
  const core=create(geometry.solid,solid,false);
  const shell=create(geometry.glass,glass,true);
  shell.instanceMatrix=core.instanceMatrix;
  let reduced;
  return {view,collider,
    get triangles(){return (core.geometry.index.count+shell.geometry.index.count)/3},
    setProjectedWidth(pixels){
      // Keep the shared high detail geometry available for close inspection.
      const useLow=segments>24 && pixels<105;
      if(useLow && !reduced)reduced=surfaces(THREE,24);
      const shape=useLow?reduced:geometry;
      core.geometry=shape.solid;
      shell.geometry=shape.glass;
    },
    // Pass world transforms in far-to-near order for overlapping translucent feet.
    update(matrices){
      if(matrices.length>capacity)throw new RangeError('Instance capacity exceeded');
      for(let i=0;i<matrices.length;i++)core.setMatrixAt(i,matrices[i]);
      shell.count=core.count=matrices.length;
      core.instanceMatrix.needsUpdate=true;
    },
    dispose(){
      core.dispose();shell.dispose();ink.dispose();
      for(const shape of [geometry,reduced]){
        if(shape){shape.solid.dispose();shape.glass.dispose()}
      }
      core.material.dispose();shell.material.dispose();
      view.removeFromParent();
    }
  };
}
