# shoes: the white heart boots from their full model (wear/shoes.py). After patch_icons
import os;d='w/make' if os.path.isdir('w/make') else 'w/tree'
s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a);s=s.replace(a,b)
r('<script src="rig-5.js"></script>','<script src="rig-5.js"></script><script src="shoes-1.js"></script>')
open(d+'/index.html','w').write(s)
