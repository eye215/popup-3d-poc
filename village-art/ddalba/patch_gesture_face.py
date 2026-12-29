# my own face follows the gesture: wave, cheer, bow, V and the two hearts each have eyelids, mouth and brows. Runs last
import io
p='w/make/index.html';s=io.open(p,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r(r'''    if(!blink&&!grin&&!SM.sip)return;''',
r'''    // Reuse the existing happy/closed-eye face maps. Gesture blend gk also eases the face in/out.
    // [left lid, right lid, mouth, left brow, right brow]: wave, cheer, bow, V, finger heart, two-hand heart.
    const faces={1:[.08,.08,.12,.05,.05],2:[.55,.55,.38,.10,.10],3:[.22,.22,.06,0,0],4:[.84,.84,.23,.04,.04],5:[.95,.05,.06,.02,.08],6:[.28,.28,.13,.02,.02]};
    const f=faces[S.g],k=f?clamp(S.gk||0,0,1):0,a=k*k*(3-2*k);
    gl.uniform3f(mesh.u.lips,0,0,0);
    if(!blink&&!grin&&!SM.sip&&!a)return;''')
r(r'''    gl.uniform4f(mesh.u.eyes,shut,shut,0,0);gl.uniform1f(mesh.u.mood,max(grin,min(1,shut*3)))};''',
r'''    const left=max(shut,(f?.[0]||0)*a),right=max(shut,(f?.[1]||0)*a);
    gl.uniform4f(mesh.u.eyes,left,right,0,0);gl.uniform3f(mesh.u.lips,(f?.[2]||0)*a,(f?.[3]||0)*a,(f?.[4]||0)*a);
    gl.uniform1f(mesh.u.mood,max(grin,min(1,shut*3),a))};''')
r(r'''mesh.u.mood,0);gl.uniform1f(mesh.u.sip,0);draw(myA''',
r'''mesh.u.mood,0);gl.uniform3f(mesh.u.lips,0,0,0);gl.uniform1f(mesh.u.sip,0);draw(myA''')
io.open(p,'w',encoding='utf8',newline='').write(s)
