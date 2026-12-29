# Local colour correction for the smoothie shop, not the village-wide palette.
from pathlib import Path

p = Path('w/make/index.html')
s = p.read_text()

def replace(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:100])
    s = s.replace(old, new)

# Keep the distant cup readable without the lavender veil; retain normal night fog.
replace('if(mapAvatar>.5&&doll>.5)mist*=smoothstep(10.,20.,d);',
        '''if(mapAvatar>.5&&doll>.5)mist*=smoothstep(10.,20.,d);
if(doll<.5&&(mode==10||(mode==4&&upal<-.5)||(upal>6.5&&upal<7.5&&B.y>4.82))){
  vec3 tint=mix(vec3(.98,.89,.85),vec3(.846,.794,.927),deep);
  return mix(c,tint,fog*mist*mix(.58,1.,deep));
}''')
# Use the same milk-ribbon recipe as the playable drink, remove the baked pink-grey multiplier.
replace('if(mode==6){vec3 berries=mix', 'if(mode==6||mode==10){vec3 berries=mix')
replace('c=mode>=9?mm*c:mix(vec3(1.,.96,.93),mm,',
        'c=mode==10?mm*mix(c,vec3(1.),.84):mode>=9?mm*c:mix(vec3(1.,.96,.93),mm,')
replace('mode==9?vec3(.95,.90,.94):mode<8?',
        'mode==10?vec3(.99,.92,.86):mode==9?vec3(.95,.90,.94):mode<8?')
# Warm, clearer plastic on the shop's drink cups and mixers only.
replace('g=lampAt(W).b;o=vec4(mix(haze(c,W),vec3(1.,.88,.68),g*.8)',
        '''g=lampAt(W).b;if(upal<-.5){vec3 clear=mix(vec3(1.,.94,.88),vec3(1.,.99,.96),f);o=vec4(mix(haze(clear,W),vec3(1.,.88,.68),g*.65),mix(mix(.045+.17*f,.24,hi),.29,g));return;}o=vec4(mix(haze(c,W),vec3(1.,.88,.68),g*.8)''')
# The rooftop topping is part of Store's mesh: affect only its pale cream,
# not strawberry sprinkles, fruit, straw stripes, roof snow or the awning.
replace('c=palette(c);float d=max(dot(n,S),0.);',
        '''c=palette(c);float cream=0.;if(upal>6.5&&upal<7.5){cream=smoothstep(4.78,4.94,B.y)*smoothstep(.66,.86,min(c.r,min(c.g,c.b)));c=mix(c,vec3(1.,.945,.875),cream*.65);}float d=max(dot(n,S),0.);''')
replace('if(doll<.5&&upal>-.5)k=foot(grooves(vinyl(c,n,V,k),n,V),n);o=vec4(haze(k,W),1);',
        '''if(doll<.5&&upal>-.5)k=foot(grooves(vinyl(c,n,V,k),n,V),n);
if(cream>0.){vec3 warm=c*mix(vec3(.98,.86,.82),vec3(1.035,1.01,.99),smoothstep(-.35,.85,dot(n,S)));warm+=vec3(1.,.95,.88)*(.055*sp);k=mix(k,warm,cream*.72);}
o=vec4(haze(k,W),1);''')
p.write_text(s)
