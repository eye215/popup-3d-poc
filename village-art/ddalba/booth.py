"""Add outfit persistence and a render-only entry point to the assembled map."""
from pathlib import Path
import sys

page = Path(sys.argv[1])
html = page.read_text()
def patch(old, new):
    global html
    assert html.count(old) == 1, old
    html = html.replace(old, new)

patch("cv=$('gl'),gl=", "cv=$('gl'),studio=parent!==window&&location.hash==='#studio',gl=")
patch('alpha:false,antialias:true','alpha:studio,antialias:true')
patch('uniform float me,cut;', 'uniform vec3 faceTurn;uniform vec4 reach;uniform float me,cut;')
patch('W=(m*vec4(q,1)).xyz;', '''// Studio pose in the same local coordinates as the walk animation.
if(any(notEqual(faceTurn,vec3(0))) && (p.y>1.02 || (c.a>.1 && c.a<.4))){
 float a=faceTurn.x,cs=cos(a),sn=sin(a);
 mat3 yaw=mat3(cs,0,-sn,0,1,0,sn,0,cs);
 vec3 pivot=vec3(0,1.08,.13);
 q=pivot+yaw*(q-pivot);nn=yaw*nn;
 bend(q,nn,pivot,faceTurn.y,faceTurn.z);
}
W=(m*vec4(q,1)).xyz;''')
# Reuse the village's articulated arm and open-hand animation, even at rest.
patch('if(am+gv>0.){','if(am+gv>0.||max(reach.x,reach.y)>.001){')
patch('float up=wave+cheer,','''float lift=dn?reach.y:reach.x;
if(lift>.001)wave=lift;
float up=wave+cheer,''')
patch('U=normalize(U);vec3 d1=', '''if(lift>.001)az=lift*(.23+(dn?reach.w:reach.z));
U=normalize(U);vec3 d1=''')
patch('<button class="ib" id="st"', '''<button class="ib" id="photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/></svg>사진</button><button class="ib" id="st"''')
patch('uniform float doll,me,kit;', 'uniform sampler2D expressionMap;uniform float mood;uniform float doll,me,kit;')
# Same face projection as scripts/expressions/build.py, in village model units.
patch('vec3 tx=texture(tex,T).rgb;', '''vec3 tx=texture(tex,T).rgb;
if(mood>0. && me>.5 && T.x>=0. && T.x<.5 && B.z>.2){
 vec2 uv=(vec2(465.,122.)+(B.xy*.47582-vec2(.02,.63))*vec2(3200.,-3200.))/vec2(800.,500.);
 vec2 edge=min(uv,1.-uv);
 float mask=smoothstep(.0,.08,min(edge.x,edge.y))*(1.-smoothstep(.21,.245,abs(B.x)));
 tx=mix(tx,texture(expressionMap,uv).rgb,mask);
}''')
patch('const WE=window.setupTogether','WE=window.setupTogether')
patch('const GF=window.setupGift','GF=window.setupGift')
patch('const FP=window.setupSteps', '''let FP,WE,GF;
if(studio){
  const textures=new Map();
  gl.uniform1i(mesh.u.expressionMap,3);
  const bindFace=image=>{
    gl.activeTexture(gl.TEXTURE3);
    if(image&&!textures.has(image)){
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(gl.TEXTURE_2D);
      textures.set(image,texture);
    }
    gl.bindTexture(gl.TEXTURE_2D,textures.get(image)||chTex);
    gl.uniform1f(mesh.u.mood,image?1:0);
    gl.activeTexture(gl.TEXTURE0);
  };
  const models=[...folk,...wears,myArm,myNeck,myLeg,...jarArm];
  window.photoRenderer=(code,actors)=>{
    const outfit=DR.lookOf(code||'');
    if(outfit)Object.assign(DR.L,outfit);
    gl.viewport(0,0,cv.width,cv.height);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);
    for(const {vp,eye,turn,arms,expression} of actors){
      models.forEach(m=>m.k=0);
      const l=DR.L,y=foot(l),hair=[chLong,chHair,chBraid][l.hair];
      put(chMe,0,y,0,0,1,0,[.99,.92,.86]);limbs(chMe,S,0);
      put(hair,0,y,0,0,1,0,DR.hue());limbs(hair,S,0);
      wear({x:0,z:0},l,chMe,hair,y,0,0,0,false);
      for(const m of models)if(m.k)upload(m);
      use(mesh,vp,eye,0);
      bindFace(expression);
      gl.uniform3fv(mesh.u.faceTurn,turn);gl.uniform4fv(mesh.u.reach,arms);
      gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);
      draw(hair);wears.forEach(draw);
      gl.uniform1f(mesh.u.me,1);wearIt(DR.paint());draw(chMe);draw(myArm);draw(myNeck);
      gl.uniform4f(mesh.u.mHide,0,0,0,0);draw(myLeg);drawArms();
    }
    return cv;
  };
}else{
const remember=()=>{try{localStorage.setItem('ddalba.outfit',DR.codeOf(DR.L))}catch{}};
$('dr').addEventListener('click',e=>{if(e.target.closest('.ok')&&!DR.on)remember()});
document.addEventListener('click',e=>{if(e.target.closest('#parcel .wear'))remember()});
$('photo').onclick=()=>{
  remember();
  window.open('../jjim/photobooth/index.html#'+DR.codeOf(DR.L),'_blank','noopener');
};
FP=window.setupSteps''')
patch('else start(hot?.data);','else start(hot?.data);\n}')
page.write_text(html)
