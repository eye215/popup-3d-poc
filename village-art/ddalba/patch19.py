"""Render the representative gift kit with a geometric shadow receiver."""
from pathlib import Path

file = Path('w/make/index.html')
html = file.read_text()


def replace(before, after):
    global html
    assert html.count(before) == 1, before
    html = html.replace(before, after)


replace('function shot(c,k,l,big){', '''// Rectify the tray plane before compositing it into the reference camera.
function kitPlaneCamera([x,y,z],span){
  const s=2/span;
  return new Float32Array([s,0,0,0,0,s,0,0,0,0,-.25,0,-x*s,-y*s,z*.25,1]);
}
const receiverHeightScale=.58;
function shot(c,k,l,big,pilot=false){''')
replace('vp=mul(persp(.4,1,D*.2,D*3),look(e,v.slice(0,3),[0,1,0]))',
        'vp=pilot?kitPlaneCamera(v,v[3]*1.45):mul(persp(.4,1,D*.2,D*3),look(e,v.slice(0,3),[0,1,0]))')
replace("gl.uniform2f(mesh.u.kitHeight,v[2],k==='shoe'?2.6:k==='head'||k==='lid'?2.1:k==='bag'?1.65:.78)",
        "gl.uniform2f(mesh.u.kitHeight,v[2],pilot?receiverHeightScale:k==='shoe'?2.6:k==='head'||k==='lid'?2.1:k==='bag'?1.65:.78)")
replace('  if(k===\'hand\'&&l.hand===1)SM.pictureDrink(one);else if(!own)',"  const drawSubject=()=>{if(k==='hand'&&l.hand===1)SM.pictureDrink(one);else if(!own)")
replace('  gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.cut,0);gl.disable(gl.SCISSOR_TEST);gl.uniform1f(mesh.u.kit,0);if(film){resetKitPose();return film(c)}',
        '''  };
  drawSubject();
  gl.disable(gl.SCISSOR_TEST);
  const filmed=film&&film(c,pilot?drawSubject:null,v[2]);
  gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.cut,0);gl.uniform1f(mesh.u.kit,0);
  if(filmed){resetKitPose();return filmed}''')
replace('function picture(k,l,N){const c=document.createElement(\'canvas\');if(k!==\'doll\')return shot(c,k,l,N);',
        "function picture(k,l,N,pilot=false){const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N,pilot);")
replace('vp=mul(persp(.26,1,D*.5,D*2),look(e,target,[0,1,0]))',
        'vp=pilot?kitPlaneCamera(target,2.82):mul(persp(.26,1,D*.5,D*2),look(e,target,[0,1,0]))')
replace('gl.uniform2f(mesh.u.kitHeight,.15,.65);',
        'gl.uniform2f(mesh.u.kitHeight,.15,pilot?receiverHeightScale:.65);')
replace("poseKitPart(target,'doll');", """poseKitPart(target,'doll');
  // Rotate the body towards its rear supports. Keep the face close to level.
  if(pilot)gl.uniform4f(mesh.u.kitPose,.12,2*radians,-.11,2*radians);""")
replace("  gl.uniform1f(mesh.u.kit,1);gl.bindTexture(gl.TEXTURE_2D,paint);setKitMaterial('hair');",
        "  const drawSubject=()=>{gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.kit,1);gl.bindTexture(gl.TEXTURE_2D,paint);setKitMaterial('hair');")
replace("draw(plain[0]);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.kit,0);resetKitPose();all.forEach(m=>m.k=0);return film(c)}",
        """draw(plain[0]);};
  drawSubject();
  film(c,pilot?drawSubject:null,.15,21);
  gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.kit,0);resetKitPose();all.forEach(m=>m.k=0);
  return c;
}""")
replace('  return canvas=>{\n    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,views[1]);\n    const color=resolve(gl.COLOR_ATTACHMENT0),surface=resolve(gl.COLOR_ATTACHMENT1);',
        '''  return (canvas,drawSubject,origin,contactTolerance=9)=>{
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,views[1]);
    const color=resolve(gl.COLOR_ATTACHMENT0),surface=resolve(gl.COLOR_ATTACHMENT1);
    if(drawSubject){
      // The nearest surface seen from below gives the actual resting height.
      gl.bindFramebuffer(F,views[0]);
      gl.drawBuffers([gl.NONE,gl.COLOR_ATTACHMENT1]);
      gl.clearDepth(0);
      gl.depthFunc(gl.GREATER);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      drawSubject();
      gl.clearDepth(1);
      gl.depthFunc(gl.LESS);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,views[1]);
      const underside=resolve(gl.COLOR_ATTACHMENT1);
      const counts=new Uint32Array(256);
      let population=0;
      for(let i=0;i<underside.length;i+=16){
        if(underside[i+3]<230)continue;
        counts[underside[i]]++;
        population++;
      }
      if(population){
        let remaining=population*.025,rest=0;
        while(rest<255&&(remaining-=counts[rest])>0)rest++;
        const floor=origin+(rest/255-.5)/receiverHeightScale;
        gl.bindFramebuffer(F,views[0]);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.uniform2f(mesh.u.kitReceiver,1,floor);
        drawSubject();
        gl.uniform2f(mesh.u.kitReceiver,0,0);
        gl.enable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,views[1]);
        const shadow=resolve(gl.COLOR_ATTACHMENT1);
        canvas.kitReceiver={
          underside:downsample(underside,document.createElement('canvas')),
          shadow:downsample(shadow,document.createElement('canvas')),
          contactLimit:rest+contactTolerance
        };
      }
    }''')
replace('uniform vec4 kitPose;uniform vec3 kitPivot;', 'uniform vec4 kitPose;uniform vec3 kitPivot;uniform vec2 kitReceiver;')
replace('\ngl_Position=vp*vec4(W,1);}`,', '''
vec3 projected=W;
if(kitReceiver.x>.5){
  float height=max(0.,W.z-kitReceiver.y);
  projected=vec3(W.xy+height*vec2(.52,-.64)/.57,kitReceiver.y);
}
gl_Position=vp*vec4(projected,1);}`,''')

replace('uniform float kitRoughness;', 'uniform float kitRoughness,kitPilotStudio;')
replace('  drawSubject();\n  gl.disable(gl.SCISSOR_TEST);',
        '  if(big)gl.uniform1f(mesh.u.kitPilotStudio,pilot?1:0);\n  drawSubject();\n  gl.disable(gl.SCISSOR_TEST);')
replace('  if(filmed){resetKitPose();return filmed}',
        '  if(filmed){gl.uniform1f(mesh.u.kitPilotStudio,0);resetKitPose();return filmed}')
replace('  film(c,pilot?drawSubject:null,.15,21);',
        '  film(c,pilot?drawSubject:null,.15,21);\n  gl.uniform1f(mesh.u.kitPilotStudio,0);')
replace('  drawSubject();\n  film(c,pilot?drawSubject:null,.15,21);',
        '  gl.uniform1f(mesh.u.kitPilotStudio,pilot?1:0);\n  drawSubject();\n  film(c,pilot?drawSubject:null,.15,21);')
replace('  vec3 lit=albedo*(light+.224);', """  // A broad local reflection ties the preview models to the pink tray.
  light+=kitPilotStudio*(.064*keyLambert*vec3(1.,.95,.90)
                        +.026*bounceLambert*vec3(1.,.61,.72));
  vec3 lit=albedo*(light+.224);""")
replace('shine*mix(.10,.012,kitRoughness)', 'shine*(mix(.10,.012,kitRoughness)+kitPilotStudio*.057*pow(1.-kitRoughness,2.))')

replace("poseKitPart(v,n==='JarSuit'?'jar':k);",
        "poseKitPart(v,n==='JarSuit'?'jar':k);if(pilot&&k==='shoe')gl.uniform4f(mesh.u.kitPose,-10*radians,0,0,0);")

replace('uniform vec2 kitReceiver;','uniform vec2 kitReceiver;uniform float kitArmRest;')
replace('if(kitPose.z!=0.){', """if(kitArmRest>.5){
  float side=sign(q.x);
  float arm=smoothstep(.18,.31,abs(q.x))
    *smoothstep(.52,.60,q.y)*(1.-smoothstep(.88,.99,q.y));
  bend(q,nn,vec3(side*.18,.94,.16),0.,-side*.16*arm);
}
if(kitPose.z!=0.){""")
replace("draw(plain[0]);};","gl.uniform1f(mesh.u.kitArmRest,pilot?1:0);draw(plain[0]);gl.uniform1f(mesh.u.kitArmRest,0);};")

# Four matched renders of the pilot doll. The other parts use their existing studio.
replace('uniform float kitRoughness,kitPilotStudio;',
        'uniform float kitRoughness,kitPilotStudio;uniform vec2 kitDollStudy;')
replace("const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N,pilot);",
        """const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N,pilot);
  const study=pilot?new URLSearchParams(location.search).get('kitDollStudy'):null;
  const softFinish=study==='finish';
  const studyLight=study==='light'||study==='both'||softFinish;
  const studySatin=study==='satin'||study==='both'||softFinish;""")
replace("setKitMaterial('hair');draw(hair);setKitMaterial('pajamas');draw(plain[1]);setKitMaterial('skin');",
        """setKitMaterial('hair');gl.uniform2f(mesh.u.kitDollStudy,studyLight?1:0,studySatin?1:0);draw(hair);
  setKitMaterial('pajamas');gl.uniform2f(mesh.u.kitDollStudy,studyLight?1:0,0);draw(plain[1]);
  setKitMaterial('skin');gl.uniform2f(mesh.u.kitDollStudy,studyLight?1:0,studySatin?1:0);""")
replace('draw(plain[0]);gl.uniform1f(mesh.u.kitArmRest,0);};',
        'draw(plain[0]);gl.uniform1f(mesh.u.kitArmRest,0);gl.uniform2f(mesh.u.kitDollStudy,0,0);};')
replace('  vec3 lit=albedo*(light+.224);', """  // Reduce the flat lift and use a wider warm key for the doll study.
  vec3 broadKey=normalize(vec3(-.57,.65,.70));
  float broadLambert=smoothstep(-.29,.89,dot(n,broadKey));
  light+=kitDollStudy.x*(.185*broadLambert*vec3(1.,.96,.91)
    +.015*bounceLambert*vec3(1.,.61,.72)-vec3(.052));
  vec3 lit=albedo*(light+.224);""")
replace('  float luminance=dot(photo,vec3(.2126,.7152,.0722));', """  // A wide, view-dependent lobe gives the tinted PVC a satin finish.
  vec3 satinLight=kitDollStudy.x>.5?broadKey:key;
  float satin=pow(max(0.,dot(n,normalize(satinLight+V))),me>.5?18.:13.);
  photo+=kitDollStudy.y*max(vec3(0.),1.-photo)*vec3(1.,.94,.90)*satin*(me>.5?.085:.135);
  float luminance=dot(photo,vec3(.2126,.7152,.0722));""")

replace('let plain=null,paint=null;', """// The test model shares positions, UVs and indices with the game mesh.
const smoothKitMeshes=new Map();
function kitSmoothedMesh(name,blend,bakedColor=0){
  if(smoothKitMeshes.has(name))return smoothKitMeshes.get(name);
  const source=MODELS[name];
  const positions=new Float32Array(bytes(source.p)),normals=new Int8Array(bytes(source.n));
  const colors=new Uint8Array(bytes(source.c)),indices=new Uint16Array(bytes(source.i));
  const count=positions.length/3;
  const adjacent=Array.from({length:count},()=>new Set());
  const welds=new Map();
  for(let v=0;v<count;v++){
    const j=v*3,key=positions.slice(j,j+3).map(value=>Math.round(value*4000)).join('/');
    const first=welds.get(key);
    if(first===undefined)welds.set(key,v);
    else{adjacent[first].add(v);adjacent[v].add(first)}
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    adjacent[a].add(b).add(c);adjacent[b].add(a).add(c);adjacent[c].add(a).add(b);
  }
  let smoothed=normals;
  let toned=colors;
  for(let pass=0;pass<2;pass++){
    const next=smoothed.slice(),nextColor=toned.slice();
    for(let v=0;v<count;v++){
      const n=v*4,p=v*3;
      let nx=0,ny=0,nz=0,red=0,green=0,blue=0,weight=0,colorWeight=0;
      for(const neighbor of adjacent[v]){
        const q=neighbor*3,m=neighbor*4;
        if(normals[n+3]!==normals[m+3]||colors[n+3]!==colors[m+3])continue;
        const distance=Math.hypot(positions[p]-positions[q],positions[p+1]-positions[q+1],positions[p+2]-positions[q+2]);
        if(distance>.075)continue;
        const dot=(normals[n]*normals[m]+normals[n+1]*normals[m+1]+normals[n+2]*normals[m+2])/16129;
        if(dot<.76)continue;
        const t=dot/(1+distance*20);
        nx+=smoothed[m]*t;ny+=smoothed[m+1]*t;nz+=smoothed[m+2]*t;weight+=t;
        if(bakedColor&&Math.max(Math.abs(colors[n]-colors[m]),Math.abs(colors[n+1]-colors[m+1]),Math.abs(colors[n+2]-colors[m+2]))<35){
          red+=toned[m]*t;green+=toned[m+1]*t;blue+=toned[m+2]*t;colorWeight+=t;
        }
      }
      if(weight){
        nx=smoothed[n]*(1-blend)+nx/weight*blend;
        ny=smoothed[n+1]*(1-blend)+ny/weight*blend;
        nz=smoothed[n+2]*(1-blend)+nz/weight*blend;
        const length=Math.hypot(nx,ny,nz)||1;
        next[n]=Math.round(127*nx/length);next[n+1]=Math.round(127*ny/length);next[n+2]=Math.round(127*nz/length);
      }
      if(colorWeight){
        nextColor[n]=Math.round(toned[n]*(1-bakedColor)+red/colorWeight*bakedColor);
        nextColor[n+1]=Math.round(toned[n+1]*(1-bakedColor)+green/colorWeight*bakedColor);
        nextColor[n+2]=Math.round(toned[n+2]*(1-bakedColor)+blue/colorWeight*bakedColor);
      }
    }
    smoothed=next;toned=nextColor;
  }
  const meshPart=model(positions.buffer,smoothed.buffer,toned.buffer,indices.buffer,1,source.u?bytes(source.u):null);
  smoothKitMeshes.set(name,meshPart);
  return meshPart;
}
let plain=null,paint=null;""")
replace("hair=[chLong,chHair,chBraid][l.hair],all=[hair,...plain],o=", """hair=softFinish?kitSmoothedMesh('ChHair3',.66,.32):[chLong,chHair,chBraid][l.hair],
  skin=softFinish?kitSmoothedMesh('BaseSkin',.58):plain[0],
  suit=softFinish?kitSmoothedMesh('BaseWear',.66):plain[1],
  all=[hair,skin,suit],o=""")
replace('draw(plain[1]);','draw(suit);')
replace('draw(plain[0]);gl.uniform1f(mesh.u.kitArmRest,0);','draw(skin);gl.uniform1f(mesh.u.kitArmRest,0);')
replace('  film(c,pilot?drawSubject:null,.15,21);','  film(c,pilot?drawSubject:null,.15,21);\n  c.kitSoftFinish=softFinish;')

file.write_text(html)
