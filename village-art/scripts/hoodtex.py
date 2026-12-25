# colour map of the hoodie traced on its real seams (front half | back half), 4096x2048
from PIL import Image,ImageDraw,ImageFilter
import os
O=os.path.dirname(os.path.abspath(__file__));N=2048;k=N/1000
LAV,RAS,BALL,STR,RIM,PRL='#DCB0E8','#CC3A70','#F0709F','#CF92DC','#F6B9DC','#F3F1FC'
def mask(polys,rnd=5):
    m=Image.new('L',(N,N),0);d=ImageDraw.Draw(m)
    for p in polys:d.polygon([(x*k,y*k) for x,y in p],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(rnd*k/2)).point(lambda v:max(0,min(255,(v-128)*5+128)));return m.filter(ImageFilter.GaussianBlur(1))
mir=lambda p:[(1000-x,y) for x,y in p]
F=Image.new('RGB',(N,N),LAV);B=Image.new('RGB',(N,N),LAV)
low=[(302,560),(268,625),(238,690),(200,765),(200,1000),(-10,1000),(-10,250)]
sf=[(406,366),(375,408),(347,452),(327,492),(315,522)]+low+[(270,300),(300,318),(345,328),(390,346)]
sb=[(402,424),(372,462),(342,499),(318,527)]+low+[(290,340),(335,374)]
F.paste(RAS,(0,0),mask([sf,mir(sf)]));B.paste(RAS,(0,0),mask([sb,mir(sb)]))
hem=[(150,790),(850,790),(850,1000),(150,1000)];F.paste(RAS,(0,0),mask([hem]));B.paste(RAS,(0,0),mask([hem]))
lin=[(500,366),(430,312),(378,256),(352,212),(350,186),(400,165),(500,157)];lin=lin+[(1000-x,y) for x,y in lin[::-1]];F.paste(RAS,(0,0),mask([lin]))
def star(g):
    c=(500,634);T=[(500,527),(604,604),(567,729),(433,729),(396,604)];I=[(530,588),(561,660),(500,697),(439,660),(470,588)];p=[q for a in zip(T,I) for q in a];return [(c[0]+(x-c[0])*g,c[1]+(y-c[1])*g) for x,y in p]
F.paste(RIM,(0,0),mask([star(1.0)],12));F.paste(PRL,(0,0),mask([star(.80)],12))
A=Image.new('RGB',(2*N,N));A.paste(F,(0,0));A.paste(B,(N,0));d=ImageDraw.Draw(A)
for i,h in enumerate((LAV,RAS,BALL,STR)):d.rectangle((i*60,0,i*60+59,59),fill=h) # plain patches in the empty corner
A.save(O+'/hoodtex.png')
