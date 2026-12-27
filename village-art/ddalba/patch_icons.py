# every line icon is drawn with one line, 1.8 px on the screen, whatever size the icon is (--ds-icon-stroke in design-system/tokens.css). Runs last
d='w/make';s=open(d+'/index.html').read();a='</head>'
assert s.count(a)==1
s=s.replace(a,'''<style>svg:is([viewBox="0 0 24 24"],[viewBox="0 0 18 18"]):not(#lead *) :is(path,circle,rect,line,polyline,polygon,ellipse){vector-effect:non-scaling-stroke;stroke-width:1.8px}</style>
'''+a)
open(d+'/index.html','w').write(s)
