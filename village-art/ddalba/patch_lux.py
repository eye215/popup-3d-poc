# finer materials on everything that has a picture: the picture's alpha says what it is made of (wear/meshy.py): cloth 1, satin .9, patent leather .78, metal .68, glass .56. Pictures without alpha are cloth. And the drink in the hand is always the strawberry banana smoothie. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
import re
s=re.sub(r"'(red|mint)/(coat|plaid|cherry|bow|cape|skirt|bag)\.webp'",r"'\1/\2-2.webp'",s)
r("['ShoePink','boot',240,110,130]","['ShoePink','boot-2',240,110,130]")
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 fine(vec3 c,float al,vec3 n,vec3 V){vec3 m=faceforward(n,-V,n),L=normalize(vec3(-.5,.68,.54)),R=reflect(-V,m);float d=dot(m,L)*.5+.5,nv=max(dot(m,V),0.),f=1.-nv,g=smoothstep(1.,.79,al),me=smoothstep(.75,.69,al),gl=smoothstep(.65,.58,al);
vec3 deep=pow(max(c,vec3(.01)),vec3(1.22,1.30,1.26))*vec3(.86,.80,.84);
vec3 cl=mix(deep,c*1.05,smoothstep(.18,.86,d));cl+=(c*.30+.035)*f*f*f*smoothstep(.25,.9,d);
float box=smoothstep(.80,.93,dot(R,L)),strip=smoothstep(.90,1.,dot(R,normalize(vec3(.80,.30,.52))));
vec3 en=mix(deep*.92,c*1.08,smoothstep(.12,.80,d))+vec3(1.,.95,.92)*(.46*box+.12*strip+.30*f*f*f*smoothstep(-.3,.6,R.y));
vec3 go=mix(c*.62,c*1.12,smoothstep(-.5,.55,R.y))+vec3(1.,.93,.76)*(.60*box+.22*strip);
vec3 ir=.5+.5*cos(6.283*(f*.9+m.y*.25)+vec3(0.,2.1,4.2)),gs=mix(c*1.04,vec3(1.,.985,1.),.62*smoothstep(.25,.95,f))+(ir-.5)*.10*smoothstep(.05,.6,f)+vec3(1.)*(.55*box+.20*strip);
return mix(mix(mix(cl,en,g),go,me),gs,gl);}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("if(H>0.){float q=H*64.,","if(hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);\nif(H>0.){float q=H*64.,")
r("shoe:'heart'}[k],v)","shoe:'patent'}[k],v)")
# the drink
r("if(own)wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held&&!both(S))}","if(own){const mine=!SM.held&&DR.L.hand===1&&!both(S)&&SM.room();wear(o,DR.L,bd,h,y,yaw,l,wk,mine||!!SM.held&&!both(S));if(mine)SM.give(bd)}}")
open(d+'/index.html','w').write(s)
