# one colour mood for all clothes. The first ones are clear strawberry, banana, sky and milk; the ones made from pictures later (hanbok, shearling, boots, hats, bags)
# were beige, rust, dark green and brown. Beige turns to milk, rust to strawberry peach, dark green to mint, brown to milk chocolate; pink, lavender, white and navy stay.
# wear/tone.py does the same to the small pattern pictures: keep the two the same. Runs after patch30
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("vec3 locks(vec3 n,vec3 V){","""vec3 mood1(vec3 c){float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),d=hi-lo,sa=d/max(hi,.01);
if(c.r>=c.g&&c.g>=c.b&&d>.004){float h=(c.g-c.b)/d,dk=1.-smoothstep(.50,.72,hi),up=1.05*pow(hi,.52),o=1.-smoothstep(.48,.64,h),k=sa*.84;
vec3 rose=up*vec3(1.,1.-k*(1.-h*mix(.35,.55,dk)),1.-k*mix(.86,1.04,dk)),milk=1.05*pow(hi,.45)*mix(c/hi,vec3(1.,.965,.935),.55),butter=up*mix(vec3(1),c/hi,.62);
c=mix(c,mix(butter,rose,o),smoothstep(.16,.32,sa));c=mix(c,milk,(1.-smoothstep(.14,.30,sa))*smoothstep(.02,.07,sa));}
else if(c.g>=c.r&&c.g>c.b*.98)c=mix(c,vec3(.64,.90,.81)*pow(hi,.26),.9*smoothstep(.12,.35,sa)*(1.-.5*smoothstep(.6,.9,hi)));
return c;}
vec3 locks(vec3 n,vec3 V){""")
r("hU.z>.5?texture(strand,hU.xy).rgb*(","hU.z>.5?mood1(texture(strand,hU.xy).rgb)*(")
open(d+'/index.html','w').write(s)
