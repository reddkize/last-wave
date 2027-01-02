import sys;what=sys.argv[1];h=float(sys.argv[2]);frames=int(sys.argv[3])
from cloth import *
from rigb import bind
bpy.ops.wm.read_factory_settings(use_empty=True)
W,VT,F,FT,G,names,B,S=bind();body=[f for f,g in zip(F,G) if g=='body']
def mirror(P,lab):
    """right half outline (x>=0, from centre top clockwise round to centre bottom) -> full outline with edge labels"""
    n=len(P);L=[(-x,y) for x,y in P[::-1]];full=P+[q for q in L if abs(q[0])>1e-9];lb=lab+[None]
    # edges of left half: reversed
    out=list(lab);out+=['-'+l if l else None for l in lab[::-1]]
    return full,out
sm=lambda a,b,n:[tuple(np.array(a)+(np.array(b)-np.array(a))*t) for t in np.linspace(0,1,n,endpoint=False)]
if what=='shorts':
    HEM=float(__import__('os').environ.get('HEM','.5986'));half=[(0,1.2),(.180,1.2),(.214,1.07),(.246,.90),(.246+(.90-HEM)*.22,HEM),(.042,HEM),(.022,.925),(0,.972)]
    lab=[None,'out1','out2','out3',None,'in1','in2']
    Pf,Lf=mirror(half,lab);Pb=[(x,y+(.03 if y>1.17 else 0)) for x,y in Pf];Lb=Lf;zf=lambda A:np.full(len(A),-.185);zb=lambda A:np.full(len(A),.14)
    cfg=dict(q=14,mass=.85,ten=90,shear=70,bend=7,grow=.07,grav=.9,sew=10,dist=.007,self=.006) # heavy denim: it hangs straight and folds in few, broad places
else:
    D=np.array([.70,-.714]);N=np.array([.714,.70]);sh=np.array([.226,1.655]);a=lambda t,n:tuple(sh+D*t+N*n)
    half=lambda nk:nk+[(.115,1.789),(.19,1.757),a(.045,.090),a(.20,.092),a(.40,.088),a(.56,.078),a(.60,.060),a(.60,-.060),a(.56,-.078),a(.40,-.106),a(.225,-.145),(.246,1.29),(.270,1.13),(.290,.965),(0,.965)]
    seam=['s1','s2','s3','s4','s5','s6',None,'u0','u1','u2','u3','d1','d2',None]
    Pf,Lf=mirror(half([(0,1.582)]),[None]+seam);Pb,Lb=mirror(half([(0,1.759),(.07,1.769)]),[None,None]+seam)
    zf=lambda A:np.full(len(A),-.19);zb=lambda A:np.full(len(A),.14)
    cfg=dict(q=10,mass=.22,ten=25,shear=8,bend=.1,grow=.028,grav=.9,sew=6,dist=.005,self=.004)
Af,Tf,gf,nf=panel(Pf,h);Ab,Tb,gb,nb=panel(Pb,h);n=len(Af)
def key(P,L,tag):
    d={}
    for i,(e,t) in enumerate(tag):
        if L[e]:d[(L[e],round(t,4))]=i
        else:
            p=L[e-1]
            if p and t==0:d[('end',p)]=i
    return d
kf,kb=key(Pf,Lf,gf),key(Pb,Lb,gb);pairs=[(kf[k],kb[k]+n) for k in kf if k in kb];print(what,n,len(Ab),'pairs',len(pairs),len(kf),len(kb))
from shapely.geometry import LineString
from shapely import distance,points
from shapely.ops import unary_union
def seamline(P,L):return unary_union([LineString([P[i],P[(i+1)%len(P)]]) for i in range(len(P)) if L[i]])
from shapely import shortest_line,get_coordinates
def lift(A,P,L):
    sl=seamline(P,L);d=distance(points(A),sl)
    if what=='jersey':
        q=np.c_[np.abs(A[:,0]),A[:,1]]-sh;t=q@D;k=np.clip((t-.06)/.2,0,1);k=k*k*(3-2*k);R=(.152-.062*np.clip((1.36-A[:,1])/.2,0,1))*(1-k)+.080*k;zc=-.035*(1-k)-.025*k;bb=np.where(k<1,.158*(1-k)+.082*k,.082)
    else:
        R=np.full(len(A),.115);zc=-.021;k=np.clip((A[:,1]-1.065)/.13,0,1);bb=.128-.012*k
    e=np.clip(d/R,0,1);ph=e*np.pi/2;near_=get_coordinates(shortest_line(points(A),sl)).reshape(-1,2,2)[:,1];di=A-near_;di/=np.maximum(np.linalg.norm(di,axis=1,keepdims=True),1e-9)
    # round the seams evenly: the cloth near a seam turns the corner instead of being stretched into it
    sm_=(.55 if what=='shorts' else .5);A2=A-di*((d-R*(1-np.cos(ph)))*np.where(d<R,1,0)*sm_)[:,None]
    return A2,zc,bb*((1-sm_)*np.sqrt(1-(1-e)**2)+sm_*np.sin(ph))
A2,zc,zz=lift(Af,Pf,Lf);VF=np.c_[A2,zc-zz];A2,zc,zz=lift(Ab,Pb,Lb);VB=np.c_[A2,zc+zz]
V=np.vstack([VF,VB]);NECK=[]
if what=='jersey':
    from scipy.spatial import cKDTree
    bv=np.array(sorted({i for f in body for i in f}));nr=np.zeros_like(W)
    for f in body:
        c=np.cross(W[f[2]]-W[f[0]],W[f[-1]]-W[f[1]])
        for i in f:nr[i]+=c
    nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9);KD=cKDTree(W[bv])
    ne=[i for i,(e,t) in enumerate(gf) if Lf[e] is None and Af[i][1]>1.4]+[i+n for i,(e,t) in enumerate(gb) if Lb[e] is None and Ab[i][1]>1.4]
    # the two shoulder ends of the neckline belong to it too
    ne+=[i for i in range(n) if abs(abs(Af[i][0])-.115)<1e-6 and abs(Af[i][1]-1.789)<1e-6]+[i+n for i in range(len(Ab)) if abs(abs(Ab[i][0])-.115)<1e-6 and abs(Ab[i][1]-1.789)<1e-6]
    tg={}
    for i in ne:
        u=np.vstack([Af,Ab])[i];sg=np.sign(u[0]);ax=abs(u[0])/.115
        if i<n:q=np.array([sg*.112*ax,1.592+.175*ax**1.15,-.20+.185*ax**1.6])
        else:
            th=np.arcsin(min(1,ax));q=np.array([sg*.112*np.sin(th),1.772,-.015+.115*np.cos(th)])
        for _ in range(3):
            dd,j=KD.query(q,6);c=W[bv[j]].mean(0);m=nr[bv[j]].mean(0);m/=np.linalg.norm(m);q=q-m*((q-c)@m-.013)
        tg[i]=q
    side=lambda i:0 if i<n else 1
    UV_=np.vstack([Af,Ab]);nn=np.array(ne);Vn=V.copy()
    for i in range(len(V)):
        m=nn[(nn<n)==(i<n)];dd=np.linalg.norm(UV_[m]-UV_[i],axis=1);j=dd.argmin();k=max(0,1-dd[j]/.11);k=k*k*(3-2*k);Vn[i]=V[i]+(tg[m[j]]-V[m[j]])*k
    V=Vn;NECK=ne
FA=np.vstack([Tf[:,[0,2,1]],Tb+n]);remap=np.arange(len(V))
for i,j in pairs:V[i]=V[j]=(V[i]+V[j])/2;remap[j]=i
used=np.unique(remap[FA]);ix=-np.ones(len(V),int);ix[used]=np.arange(len(used));FW=ix[remap[FA]];VW=V[used]
col=collider('body',W,body,.004,2)
if what=='jersey':
    d=np.load('shorts.npz');collider('sh',d['V'],d['F'],.005,0)
o=obj('g',tob(VW),FW);bpy.context.view_layer.objects.active=o
m=o.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=cfg['q'];s.mass=cfg['mass'];s.tension_stiffness=s.compression_stiffness=cfg['ten'];s.shear_stiffness=cfg['shear'];s.bending_model='ANGULAR';s.bending_stiffness=cfg['bend'];s.tension_damping=s.compression_damping=10;s.shear_damping=8;s.bending_damping=.5;s.air_damping=2
c=m.collision_settings;c.distance_min=cfg['dist'];c.collision_quality=4;c.use_self_collision=True;c.self_distance_min=cfg['self'];c.self_friction=4;
s.shrink_min=-cfg['grow'];s.effector_weights.gravity=cfg['grav']
pin=[i for i,v in enumerate(VW) if what=='shorts' and v[1]>1.19]
if what=='jersey':pin=[ix[remap[i]] for i in range(len(V)) if (np.r_[Af,Ab][i][1]<1.36) and abs(np.r_[Af,Ab][i][0])>.5 and ((np.array([abs(np.r_[Af,Ab][i][0]),np.r_[Af,Ab][i][1]])-sh)@D)>.585]
pin=sorted({int(i) for i in pin}|{int(ix[remap[i]]) for i in NECK})
if pin:
    vg=o.vertex_groups.new(name='pin');vg.add(pin,1,'REPLACE');s.vertex_group_mass='pin'

m.point_cache.frame_start=1;m.point_cache.frame_end=frames;sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=frames
t0=time.time()
for k in range(1,frames+1):
    sc.frame_set(k)
    if k%20==0 or k==frames:
        dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();Q=np.array([v.co[:] for v in me.vertices]);Q=tog(Q);print(k,round(time.time()-t0),'s','y',Q[:,1].min().round(3),Q[:,1].max().round(3),flush=True)
np.savez(what+'.npz',V=Q,F=FW,UF=FA,uv=np.vstack([Af,Ab]),n=n,neck=np.array([ix[remap[i]] for i in NECK]),front=np.array([i<n for i in NECK]),nuv=np.array([np.vstack([Af,Ab])[i] for i in NECK]),remap=ix[remap],V0=VW)
