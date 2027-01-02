# composes Pot's assemble.py: the shared parts of Sky Shred's, with his own clothes, hair, face and shoes
L=open('base_assemble.py').read().split('\n')
def I(t):
    r=[i for i,l in enumerate(L) if l.startswith(t)];assert len(r)==1,(t,r);return r[0]
S=lambda a,b:'\n'.join(L[a:b])+'\n'
head=S(0,I('def near(V')-3) if False else S(0,I('# ---------- cloth'))
head=head.replace('HEADS,HANDS=1.19,1.13','HEADS,HANDS=1.145,1.10')
cloth=open('cloth_pot.py').read()
skin=S(I('# ---------- skin: only'),I('# eyes'))
a=skin.index('vis=np.zeros');b=skin.index('# knuckles')
skin=skin[:a]+"""q=W;TM=tank_cut(W);vis=((TM<.034)|(q[:,1]>1.80))&((q[:,1]>1.28)|(np.abs(q[:,0])>.40))
T=bt[vis[bt].all(1)];u=np.unique(T);ix=np.zeros(len(W),int);ix[u]=range(len(u))
SK=hexc(0xe2ab84);col=np.tile(SK,(len(u),1));P=W[u]
# skin under the tank is drawn in, so it can never come through it
P=P-nrm(W,bt)[u]*(np.clip((TM[u]+.004)/.02,0,1)*.016)[:,None]
"""+skin[b:]
skin=skin.replace('isf=(P[:,1]>1.53)','isf=(P[:,1]>1.74)&(P[:,2]<.000)&(S[u][:,[bid("head"),bid("neck_01")]].sum(1)>.6)').replace('FX,FY0,FY1=.17,1.60,2.16','FX,FY0,FY1=.17,1.64,2.20')
skin=skin.replace("part('skin',P,ix[T],UV,col,S[u],BN[u])",'''T3=ix[T];fa=isf[T3].all(1);need=np.unique(T3[~fa]);need=need[isf[need]];dup=np.arange(len(u));dup[need]=len(u)+np.arange(len(need));T3=T3.copy();T3[~fa]=dup[T3[~fa]];P2=np.vstack([P,P[need]]);UV2=np.vstack([UV,reg('skin',np.full(len(need),.5),np.full(len(need),.5))])
part('skin',P2,T3,UV2,np.vstack([col,col[need]]),np.vstack([S[u],S[u][need]]),np.vstack([BN[u],BN[u][need]]))''')
skin=skin.replace("T3=ix[T];fa=","exec(open('stubble.py').read());T3=ix[T];fa=")
eyes=S(I('# eyes'),I('# ---------- hair: tapered'))
eyes=eyes.replace("rimel=lambda az:-.022+.02*(math.cos(az)-1)*0+.02*math.cos(az)-.17*(1-math.cos(az))/2","rimel=lambda az:.080+.03*math.cos(az)-.13*(1-math.cos(az))/2-.07*max(0,-math.cos(az))").replace('hexc(0x2b2566)','hexc(0x17161a)')
hair=S(I('# ---------- hair: tapered'),I('# ---------- beard: full'))
a=hair.index('HAIR=hexc');b=hair.index('V=np.vstack(HV_)')
hair=hair[:a]+"""HAIR=hexc(0x33221a)
def row(a0,a1,n,lf,lift,wd,flick,bd=.014):
    for k in range(n):
        az=a0+(a1-a0)*(k+.5+rng.uniform(-.25,.25))/n;lock(az%(2*math.pi),lf(az)*rng.uniform(.82,1.14),wd*rng.uniform(.85,1.2),lift,rng.uniform(-bd,bd),HAIR*rng.uniform(.88,1.15),flick*rng.uniform(.3,1.5))
# choppy fringe, a little longer at the temples; short over the ears; a soft, uneven nape
row(-.95,.95,15,lambda a:.030+.012*abs(a),.005,.030,.004,.012);row(-.85,.85,11,lambda a:.022+.010*abs(a),.013,.032,.006,.014)
for s in(1,-1):
    row(s*.98,s*1.28,4,lambda a:.055,.004,.026,.003,.005)
    row(s*1.36,s*1.85,6,lambda a:.017,.006,.030,.004,.006)
row(1.95,2*math.pi-1.95,16,lambda a:.066+.020*(1-math.cos(a))/2,.004,.040,.005);row(2.0,2*math.pi-2.0,13,lambda a:.050+.016*(1-math.cos(a))/2,.013,.042,.010)
"""+hair[b:]
brows=S(I('# ---------- eyebrows'),I('# ---------- socks')).replace('hexc(0x2e1d13)','hexc(0x2a1c15)').replace('ec[1]+.0300+.0060','ec[1]+.0262+.0045').replace('wd=.0180','wd=.0150')
socks=S(I('# ---------- socks'),I('# ---------- slip-ons')).replace('(.39-.02)*t','(.26-.02)*t')
shoes=open('shoes_pot.py').read()
pat=S(I('# ---------- cargo pocket'),I('# chain'));pat=pat[:pat.index('patch(-2.05')].replace("ax=np.array([-.140,0,-.02])","ax=np.array([-.195,0,-.02])")+"patch(-2.00,-1.02,.470,.690,.022,10,10,'cargo',.010);patch(-2.06,-.96,.655,.722,.033,10,4,'flap',.004)\n"
bake=S(I('# ---------- bake contact'),len(L))
bake=bake.replace("jersey=(.22,.42,.2),shorts=(.35,.45,.6),skin=(.62,.41,.33)","tank=(.45,.42,.5),pants=(.42,.30,.24),skin=(.66,.45,.38)").replace("p['name'][:4]=='sole'","p['name'][:4] in('sole','kick','lace')")
bake=bake.replace("hy=1.24;jl=[p for p in PARTS if p['name']=='jersey'][0]['V'];low=jl[(jl[:,1]<.98)","hy=1.20;jl=[p for p in PARTS if p['name']=='tank'][0]['V'];low=jl[(jl[:,1]<jl[:,1].min()+.03)")
bake=bake.replace("sv=[p for p in PARTS if p['name']=='shorts'][0]['V']","sv=[p for p in PARTS if p['name']=='pants'][0]['V']").replace("lo_=q[q[:,1]<sv[:,1].min()+.05];md=q[np.abs(q[:,1]-.84)<.03]","lo_=q[np.abs(q[:,1]-.20)<.02];md=q[np.abs(q[:,1]-.56)<.03]").replace("addb(f'jort_{s}{i}','thigh_'+s","addb(f'jort_{s}{i}','calf_'+s")
a=bake.index("for i in range(8):addb(f'chn_");b=bake.index('\n',a);bake=bake[:a]+bake[b+1:]
a=bake.index("for s,x in(('l',-1),('r',1)):addb('pit_'");b=bake.index('\n',a);bake=bake[:a]+bake[b+1:]
a=bake.index("    if nm in('jersey','jin'):");b=bake.index("    elif nm in('shorts'")
bake=bake[:a]+"""    if nm in('tank','hemband'):
        k=sm_((hy-V[:,1])/.22)*.5;r=ring_w(np.arctan2(V[:,0],-(V[:,2]+.02)),HA);w[R]*=(1-k)[:,None]
        for i in range(6):w[R,names.index(f'hem_{i}')]+=k*r[:,i]
"""+bake[b:]
bake=bake.replace("elif nm in('shorts','sin','sedge','cargo','flap')","elif nm in('pants','cargo','flap')").replace("k=sm_((.84-V[:,1])/.20)*.62*(V[:,0]*x>0);k=k*(1-HF[0]*sm_((HF[1]-V[:,1])/HF[2]))","k=sm_((.60-V[:,1])/.25)*sm_((V[:,1]-.125)/.08)*.5*(V[:,0]*x>0)")
bake=bake.replace("k=sm_((ht-.15)/.85)*.85","k=sm_((ht-.15)/.85)*.35")
a=bake.index("    elif nm=='chain':");b=bake.index("ix=np.argsort(-w");bake=bake[:a]+bake[b:]
bake=bake.replace("if p['name'] in('jin','sin','rim','tread_l','tread_r'):k[:]=0","if p['name'] in('rim','tread_l','tread_r','tattoo'):k[:]=0").replace("if p['name']=='collar':k[:]=.3","if p['name']=='lace':k[:]=.35")
a=bake.index("tk=np.concatenate(");b=bake.index('\n',a);bake=bake[:a]+"tk=np.concatenate([.11*np.clip((p['V'][:,1]-.93)/.05,0,1) if p['name']=='pants' else np.zeros(len(p['V'])) for p in PARTS])"+bake[b:]
bake=bake.replace("k[(q[:,1]>1.50)&(q[:,1]<1.80)&(np.abs(q[:,0])<.2)]=.012","").replace("f=(q[:,1]>1.81)&(q[:,2]<-.12)","f=(q[:,1]>1.84)&(q[:,2]<-.11)")
bake=bake.replace("[0][lv>.5]","[0][:len(lv)][lv>.5]")
bake=bake.replace('json.dump(dict(mouth=','json.dump(dict(gy=.16,mouth=')
skin=skin.replace("reg('face',.5-P[:,0]/(2*FX)","reg('face',.5-np.sign(P[:,0])*(np.abs(P[:,0])+np.maximum(0,P[:,2]+.10)*1.05)/(2*FX)")
bake=bake.replace("    if p['name'][:5]=='tread':a=np.ones_like(a)","    if p['name'][:5]=='tread':a=np.ones_like(a)\n    if p['name']=='tank':a=.5+.5*a\n    if p['name']=='skin':a=np.where(p['V'][:,1]>1.82,.42+.58*a,a)")
assert 'P[:,2]+.10' in skin
open('assemble.py','w').write(head+cloth+skin+eyes+hair+brows+socks+shoes+pat+bake)
