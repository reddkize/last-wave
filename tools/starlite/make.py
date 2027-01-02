import base64,re
S=open('/home/claude/last-wave/southwood.js').read().split('\n')
L=lambda a,b=None:'\n'.join(S[a-1:(b or a)])
head='''// ---------- Starlite Plaza: our fifth map. A strip mall at dusk: cinema, arcade, toys, sweets, liquor and a food court round a plaza, two courts and two lanes ----------
// Mostly indoors. Two roof terraces, joined by a zip line made of party lights (zip.js). Built in code the first time it is picked, in the same inked cartoon style as Canal and SouthWood.
// The tools at the start are SouthWood's own.
const MALL=(()=>{
'''
def line(start):
    r=[i for i,l in enumerate(S) if l.startswith(start)]
    assert len(r)==1,(start,r);return S[r[0]]
p1=L(5,54)
p1=p1.replace('NIGHT=18.6','NIGHT=19.1,LIFTED=1').replace(",artQ=[];",",artQ=[];let LIFT=0;")
a="for(const s of[-1,1])k.poly([at(u0,v0,s),at(u1,v0,s),at(u1,v1,s),at(u0,v1,s)],s===(dado&&dado.in||9)?dado.ic:hex,e);"
assert p1.count(a)==1
p1=p1.replace(a,"for(const s of[-1,1]){const q=wall.in&&wall.in.s===s;(q?wall.in.k:k).poly([at(u0,v0,s),at(u1,v0,s),at(u1,v1,s),at(u0,v1,s)],q?wall.in.c:hex,e)}")
p2='\n'.join([line(' const G='),line(' const mat4='),line(' const seg='),line(' const body='),line(' const at='),line(' const SBO='),line(' const noTop=')])
assert 'M=mat4(x,y,z,q*Math.PI/2)' in p2
p2=p2.replace('M=mat4(x,y,z,q*Math.PI/2)','M=mat4(x,y+LIFT,z,q*Math.PI/2)')
i=[k for k,l in enumerate(S) if l.startswith(' function sky()')][0]
sky='\n'.join(S[i:i+5])
assert sky.count("source-over';g.beginPath();g.arc(1500")==1
sky=sky.replace("source-over';g.beginPath();g.arc(1500","lighter';g.beginPath();g.arc(1500") # the moon goes behind the clouds
src=''.join(open(f'src{i}.js').read() for i in range(1,7))
fonts=[('Monoton LW','monoton'),('Press LW','press-start-2p'),('Lucky LW','luckiest-guy'),('Chango LW','chango'),('Bungee LW','bungee'),('Pacifico LW','pacifico')]
f=''' // sign lettering, packed in so it never has to be fetched: Monoton, Press Start 2P, Chango, Bungee and Pacifico (SIL Open Font License 1.1), Luckiest Guy (Apache 2.0), trimmed to the letters used
 const font=()=>Promise.all(['''+','.join("['%s','%s']"%(n,base64.b64encode(open(q+'.woff2','rb').read()).decode()) for n,q in fonts)+'''].map(([n,d])=>new FontFace(n,'url(data:font/woff2;base64,'+d+')').load().then(f=>document.fonts.add(f)).catch(()=>{})));'''
import os
src=src.replace('@PVS@',open('pvs.txt').read().strip() if os.path.exists('pvs.txt') else '').replace(' //SKY',sky).replace(' //FONT',f)
open('/home/claude/last-wave/mall.js','w').write(head+p1+'\n'+p2+'\n'+src)
