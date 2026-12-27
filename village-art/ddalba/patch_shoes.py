# shoes: the white heart boots from their full model (wear/shoes.py). After patch_icons
import os;d='w/make' if os.path.isdir('w/make') else 'w/tree'
s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a);s=s.replace(a,b)
r('<script src="rig-5.js"></script>','<script src="rig-5.js"></script><script src="shoes-1.js"></script>')
# the skirt's waist came through the hoodie's knitted band at the back: drawn in earlier and further
r("length(a/vec2(.200,.157));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.49,.56,q.y))","length(a/vec2(.186,.134));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.45,.535,q.y))")
open(d+'/index.html','w').write(s)
