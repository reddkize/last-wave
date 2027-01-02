import os
# puts the whole character together: one mesh, one atlas, 59 bones -> out/sky.bin + sky.json
import math,os
from cloth import *
from rigb import bind
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
bpy.ops.wm.read_factory_settings(use_empty=True)
W,VT,F,FT,G,names,B,S=bind();HEADS,HANDS=1.19,1.13
# a touch of the game's proportions: head and hands slightly larger than life
def scale_about(b,group,k):
    w=S[:,[names.index(x) for x in group]].sum(1)[:,None];c=B[b]['h'];global W;W=W+(W-c)*(k-1)*w
    for x in group:
        for e in 'ht':B[x][e]=c+(B[x][e]-c)*k if not(x==b and e=='h') else B[x][e]
scale_about('head',['head'],HEADS)
for s in 'lr':scale_about('hand_'+s,[n for n in names if n=='hand_'+s or (n.endswith('_'+s) and n[:-5] in('index','middle','ring','pinky','thumb'))],HANDS)
import scipy.sparse as sp0
_bf=[f for f,g in zip(F,G) if g=='body'];_e=np.array([(f[i],f[(i+1)%len(f)]) for f in _bf for i in range(len(f))]);_A=sp0.coo_matrix((np.ones(len(_e)*2),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(len(W),)*2).tocsr();_A.data[:]=1;_A=sp0.diags(1/np.maximum(np.asarray(_A.sum(1)).ravel(),1))@_A
EC={s:(lambda e:(e.min(0)+e.max(0))/2)(W[sorted({i for f,g in zip(F,G) if g==f'helper-{s}-eye' for i in f})]) for s in 'lr'};ER=np.ptp(W[sorted({i for f,g in zip(F,G) if g=='helper-l-eye' for i in f})][:,0])/2
_on=np.zeros(len(W),bool);_on[np.unique(_e)]=True
def _sm(x):x=np.clip(x,0,1);return x*x*(3-2*x)
# fewer small forms: smooth the face and hands, leaving the lids and lips their edges
ed=np.minimum(*[np.linalg.norm((W-EC[s])*[1,1.2,.6],axis=1) for s in 'lr']);_hw=S[:,names.index('head')];lipc=np.array([0,EC['l'][1]-.088,EC['l'][2]-.03]);ld=np.linalg.norm((W-lipc)*[.8,1.4,.6],axis=1)
_k=_hw*_sm((ed-.022)/.02)*(.35+.75*_sm((ld-.018)/.02));_hd=S[:,[i for i,n in enumerate(names) if n[:4]=='hand' or n[:-5] in('index','middle','ring','pinky','thumb')]].sum(1);_k=np.maximum(_k,_hd*.5)*_on
for _ in range(14):W=W+(_A@W-W)*(.5*_k)[:,None]
# bigger eyes, set a touch wider
for s in 'lr':
    d=W-EC[s];r=np.hypot(d[:,0],d[:,1]);k=(1-_sm((r-.021)/.030))*(W[:,2]<-.06)*(_hw>.3);hel=np.array([False]*len(W))
    for f,g in zip(F,G):
        if g in(f'helper-{s}-eye',f'helper-{s}-eyelashes-1',f'helper-{s}-eyelashes-2'):hel[f]=True
    k=np.where(hel,1,k);o_=.004*(1 if EC[s][0]>0 else -1);W[:,0]+=d[:,0]*.31*k+o_*k;W[:,1]+=d[:,1]*.36*k
# twist bones: half the roll of the hand, the upper arm and the thigh
TW=[]
for s in 'lr':
    for par,kid,nm in(('lowerarm_','hand_','lowerarm_tw_'),('upperarm_','lowerarm_','upperarm_tw_'),('thigh_','calf_','thigh_tw_')):
        a,b=B[par+s]['h'],B[kid+s]['h'];i=names.index(par+s);d=b-a;t=np.clip((W-a)@d/(d@d),0,1);names.append(nm+s);B[nm+s]=dict(h=a+(b-a)*.5,t=b,p=par+s)
        r=np.clip((t-.15)/.7,0,1) if par[0]=='l' else 1-np.clip((t-.1)/.6,0,1)
        S=np.c_[S,S[:,i]*r];S[:,i]*=1-r
n_=len(names);bid=names.index;PARTS=[]
def nrm(V,T):
    N=np.zeros_like(V);c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],c)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def part(name,V,T,UV,C,WT,N=None,weld=None):
    V=np.asarray(V,float);T=np.asarray(T,int);N=nrm(V,T) if N is None else N
    if weld is not None: # same normal across a texture seam
        M=np.zeros((weld.max()+1,3));np.add.at(M,weld,N);N=M[weld];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    C=np.broadcast_to(np.asarray(C,float),(len(V),3)).copy();PARTS.append(dict(name=name,V=V,T=T,UV=np.asarray(UV,float),C=C,W=WT,N=N));print(name,len(V),'v',len(T),'t')
hexc=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255])/255
tri=lambda fs:np.array([t for f in fs for t in ([f[:3]] if len(f)==3 else [[f[0],f[1],f[2]],[f[0],f[2],f[3]]])])
# atlas regions in pixels of 4096 (x,y from the top left, w,h)
ATL=json.load(open('atlas.json'));A4=4096
def reg(k,u,v):x,y,w,h=ATL[k];return np.stack([(x+np.clip(u,0,1)*w)/A4,1-(y+np.clip(v,0,1)*h)/A4],-1)
body=[f for f,g in zip(F,G) if g=='body'];bt=tri(body);bidx=np.unique(bt);BN=nrm(W,bt);TREE=BVHTree.FromPolygons([tuple(v) for v in W],[tuple(map(int,t)) for t in bt])
KD=cKDTree(W[bidx])
def near(V,k=10,soft=.02,ban=()):
    ok=bidx[S[bidx][:,[bid(b) for b in ban]].sum(1)<.05] if len(ban) else bidx # only ever copy from skin this cloth belongs to
    d,i=cKDTree(W[ok]).query(V,k);w=1/(d+soft)**2;w/=w.sum(1,keepdims=True);R=np.einsum('vk,vkb->vb',w,S[ok[i]])
    for b in ban:R[:,bid(b)]=0
    return R/R.sum(1,keepdims=True)
def smoothw(Wt,T,it):
    n=len(Wt);import scipy.sparse as sp
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();A.data[:]=1;D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(it):Wt=.5*Wt+.5*(D@Wt)
    return Wt
# ---------- cloth
PITR,PITX,PITY,PITA,PITB,PITS=eval(os.environ.get('PIT','(.145,.048,.020,.012,.05,10)'))
fing=[n for n in names if n[:-5] in('index','middle','ring','pinky','thumb')]+['hand_l','hand_r']
j=np.load('jersey.npz');JV=j['V'];JF=j['F'];w=near(JV,12,.03,fing+['head']+['calf_l','calf_r']);w=smoothw(w,JF,45)
# iron out the smallest crumples along the hem, which would pinch when a knee comes up
import scipy.sparse as sp_
e_=np.vstack([JF[:,[0,1]],JF[:,[1,2]],JF[:,[2,0]]]);A_=sp_.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(JV),)*2).tocsr();A_.data[:]=1;A_=sp_.diags(1/np.asarray(A_.sum(1)).ravel())@A_
kh=(np.clip((1.12-JV[:,1])/.12,0,1)*(np.abs(JV[:,0])<.45))[:,None]
for _ in range(40):
    d_=A_@JV-JV;d_[:,1]*=.15;JV=JV+d_*.5*kh
# between the legs the hem hangs straight across instead of being tucked in
for sg in(-1,1):
    m_=(JV[:,1]<1.10)&(np.abs(JV[:,0])<.095)&(JV[:,2]*sg>0);r_=np.where((JV[:,1]<1.14)&(np.abs(JV[:,0])>.08)&(np.abs(JV[:,0])<.12)&(JV[:,2]*sg>0))[0]
    for i in np.where(m_)[0]:
        k_=r_[np.argsort(np.abs(JV[r_,1]-JV[i,1]))[:8]];z_=JV[k_,2].mean();f_=np.clip((1.10-JV[i,1])/.06,0,1);JV[i,2]+=f_*((max(JV[i,2]*sg,z_*sg+.004)*sg)-JV[i,2])
for _ in range(12):
    d_=A_@JV-JV;d_[:,1]*=.15;JV=JV+d_*.4*kh
# the edge itself is ironed along its own length, so it never pinches
_ed=np.sort(np.vstack([JF[:,[0,1]],JF[:,[1,2]],JF[:,[2,0]]]),1);_uq,_ct=np.unique(_ed,axis=0,return_counts=True);_be=_uq[_ct==1];_isb=np.zeros(len(JV),bool);_isb[_be.ravel()]=True
Ah=A_.tolil()
_nb={}
for a_,b_ in _be:_nb.setdefault(a_,[]).append(b_);_nb.setdefault(b_,[]).append(a_)
for i,nb_ in _nb.items():
    Ah.rows[i]=sorted(nb_);Ah.data[i]=[1/len(nb_)]*len(nb_)
Ah=Ah.tocsr();kf=(np.clip((1.10-JV[:,1])/.06,0,1)*(np.abs(JV[:,0])<.17))[:,None]
for _ in range(160):JV=JV+(Ah@JV-JV)*.5*kf
# and the pleat down the middle of the back, so the name and number lie flat
kb=(np.clip((.17-np.abs(JV[:,0]))/.06,0,1)*(JV[:,2]>.02)*np.clip((JV[:,1]-1.1)/.1,0,1)*np.clip((1.74-JV[:,1])/.05,0,1))[:,None]
for _ in range(90):
    d_=A_@JV-JV;d_[:,1]*=.1;JV=JV+d_*.5*kb
# and the strap of cloth under each arm, which would stand up when he aims
ka=np.clip(1-np.linalg.norm(np.c_[np.abs(JV[:,0])-.275,(JV[:,1]-1.36)*.7],axis=1)/.13,0,1)[:,None];ka=ka*ka*(3-2*ka)
for _ in range(110):
    d_=A_@JV-JV;JV=JV+d_*np.array([.5,.3,.5])*ka;w=w+(A_@w-w)*.5*ka
for _ in range(7):JV=JV+(A_@JV-JV)*.5*(np.abs(JV[:,0])<2)[:,None]
# under the arm. The sewing pattern says which cloth is body and which is sleeve (da: how far past the armhole, in metres). The corner where they meet is taken in, both sides
# of the seam together, and the body goes with the chest, the sleeve with the arm: shared half and half, that cloth caved in below the shoulder when the arm came down
_pu=np.zeros((len(JV),2));_pu[j['remap']]=j['uv'];_pp=np.c_[np.abs(_pu[:,0]),_pu[:,1]];_da=(_pp-np.array([.28,1.393]))@np.array([.971,.24]);_dp=np.linalg.norm((_pp-np.array([.28,1.393]))*[1,.75],axis=1)
_f=np.clip(1-_dp/PITR,0,1);_f=_f*_f*(3-2*_f);JV[:,0]-=np.sign(_pu[:,0])*PITX*_f;JV[:,1]+=PITY*_f
_kz=np.clip(1-_dp/.13,0,1)[:,None]
for _ in range(20):JV=JV+(A_@JV-JV)*.5*_kz
_kt=np.clip((PITA-_da)/PITB,0,1);_kt=_kt*_kt*(3-2*_kt)*np.clip((1.54-_pp[:,1])/.12,0,1)*np.clip((JV[:,1]-.98)/.10,0,1)
for s_a in 'lr':
    for b in('clavicle_','upperarm_','upperarm_tw_','lowerarm_','lowerarm_tw_'):
        q=w[:,bid(b+s_a)]*_kt;w[:,bid(b+s_a)]-=q;h_=np.clip((JV[:,1]-1.10)/.2,0,1);w[:,bid('spine_03')]+=q*h_;w[:,bid('spine_02')]+=q*(1-h_)
for _ in range(PITS):w=w+(A_@w-w)*.5*_kz
# the skirt of the jersey hangs from the hips more than it follows either leg
for s in 'lr':
    for b in('thigh_'+s,'thigh_tw_'+s):
        q=w[:,bid(b)]*np.where(JV[:,2]<-.02,.12,.35);w[:,bid(b)]-=q;w[:,bid('pelvis')]+=q
JW=w;rm=j['remap'];uv=j['uv']-np.array([0,.037]);n=int(j['n']);UF=j['UF'];fr=np.arange(len(uv))<n
def cloth(nm,V,rm,uv,fr,UF,Wt,col,k0,k1,X,Y0,Y1):
    u=np.where(fr,.5-uv[:,0]/(2*X),.5+uv[:,0]/(2*X));v=(Y1-uv[:,1])/(Y1-Y0);U=np.where(fr[:,None],reg(k0,u,v),reg(k1,u,v));N=nrm(V,np.asarray(rm)[UF]);part(nm,V[rm],UF,U,col,Wt[rm],N[rm])
# inside face of hem and cuffs so you never see through an open sleeve
s_=np.load('shorts.npz');SV=s_['V'];SF=s_['F'];w=near(SV,12,.03,fing);w=smoothw(w,SF,10);_k=np.clip((.74-SV[:,1])/.10,0,1)[:,None];w=w*(1-_k)+smoothw(w,SF,60)*_k;SW=w;srm=s_['remap'];suv=s_['uv']-np.array([0,.075]);hm=suv[:,1].min();kk=np.clip((.75-suv[:,1])/(.75-hm),0,1);suv[:,1]+=(.55-hm)*kk;sn=int(s_['n']);sfr=np.arange(len(suv))<sn
kj=cKDTree(JV);dd,ij=kj.query(SV,6);wj=(1/(dd+.01));wj/=wj.sum(1,keepdims=True);WJ=np.einsum('vk,vkb->vb',wj,JW[ij]);k=np.clip((SV[:,1]-.875)/.09,0,1);k=(k*k*(3-2*k))[:,None];SW=SW*(1-k)+WJ*k
SN=nrm(SV,SF);SV=SV-SN*(k*.014)
k=np.clip((1.10-JV[:,1])/.12,0,1)*(np.abs(JV[:,0])<.45);JV=JV+nrm(JV,JF)*(k*.010)[:,None]
# the jersey always lies outside the denim
for _ in range(3):
    dd,ij=cKDTree(SV).query(JV);g_=np.einsum('ij,ij->i',JV-SV[ij],SN[ij]);b_=(dd<.05)&(JV[:,1]<1.12)&(g_<.014);p_=np.where(b_,.014-g_,0)[:,None]
    for _ in range(3):p_=np.maximum(p_,(A_@p_)*.9)
    JV=JV+SN[ij]*p_*(JV[:,1]<1.14)[:,None]
uf_=s_['UF'];uf_=uf_[(SV[srm][uf_][:,:,1]<1.02).any(1)]
cloth('jersey',JV,rm,uv,fr,UF,JW,(1,1,1),'jf','jb',.72,.86,1.80)
cloth('shorts',SV,srm,suv,sfr,uf_,SW,(1,1,1),'sf','sb',.36,.52,1.18)
def lining(nm,V,T,Wt,inv,col,th=.006): # darker inside, only near the openings
    k=np.where(inv(V)[T].all(1))[0];t=T[k][:,[0,2,1]];u=np.unique(t);ix=np.zeros(len(V),int);ix[u]=range(len(u));N=nrm(V,T)[u];part(nm,V[u]-N*th,ix[t],reg('white',np.full(len(u),.5),np.full(len(u),.5)),col,Wt[u],-N)
arm=lambda V:np.abs(V[:,0])
lining('jin',JV,JF,JW,lambda V:(V[:,1]<1.06)|((arm(V)>.55)),hexc(0x1b5a17)*.8);lining('sin',SV,SF,SW,lambda V:V[:,1]<SV[:,1].min()+.16,hexc(0x5d7d9c)*.7,.011)
# the cut edge itself: heavy denim is thick enough to see
_e=np.sort(np.vstack([SF[:,[0,1]],SF[:,[1,2]],SF[:,[2,0]]]),1);_u,_c=np.unique(_e,axis=0,return_counts=True);_de={(int(a),int(b)) for a,b in _u[_c==1]};_N=nrm(SV,SF);_V=[];_T=[];_U=[];_W=[];_Nn=[]
for t in SF:
    for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
        if (min(a,b),max(a,b)) in _de and SV[a,1]<SV[:,1].min()+.10 and SV[b,1]<SV[:,1].min()+.10:
            q=len(_V);_V+=[SV[a],SV[b],SV[b]-_N[b]*.011,SV[a]-_N[a]*.011];_T+=[[q,q+2,q+1],[q,q+3,q+2]];_U+=[[.5,.5]]*4;_W+=[SW[a],SW[b],SW[b],SW[a]];_Nn+=[[0,-1,0]]*4
_V=np.array(_V);part('sedge',_V,np.array(_T),reg('white',np.array(_U)[:,0],np.array(_U)[:,1]),hexc(0xc9d8e6),np.array(_W),np.array(_Nn,float));print('denim edge',len(_T))
# ribbed V collar: a band lying on the chest and neck along the cut edge
nk=j['neck'];nf=j['front'];nu=j['nuv'];fo=[i for i in range(len(nk)) if nf[i]];bo=[i for i in range(len(nk)) if not nf[i]]
fo.sort(key=lambda i:nu[i][0]);bo.sort(key=lambda i:-nu[i][0]);loop=[]
for i in fo+bo:
    if int(nk[i]) not in loop:loop.append(int(nk[i]))
L=JV[loop]
# one clean line round the neck: evened out, with only the point of the V kept as a corner
_t=int(np.argmin(L[:,1]+10*(L[:,2]>0)));L=np.roll(L,-_t,0);loop=loop[_t:]+loop[:_t];L[0,0]=0;_o=L.copy();L=np.vstack([L,L[:1]])
def _even(Q,n):c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];q=np.linspace(0,c[-1],n);return np.stack([np.interp(q,c,Q[:,i]) for i in range(3)],1)
L=_even(L,97)
for _ in range(60):L[1:-1]+=.5*((L[:-2]+L[2:])/2-L[1:-1])
L[:]=.5*(L+L[::-1]*[-1,1,1]) # the same on both sides
L=_even(L,73)[:-1];loop=[loop[i] for i in cKDTree(_o).query(L)[1]];m=len(L);V=[];U=[];Wt=[];CS=[];PR=[(-.017,.005),(-.008,.011),(.008,.014),(.020,.012),(.029,.004),(.027,-.006)]
cs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([L,L[:1]]),axis=0),axis=1))]
for i in range(m+1):
    p=L[i%m];t=L[(i+1)%m]-L[i-1 if i%m else m-1];t/=np.linalg.norm(t);_,nn,_,_=TREE.find_nearest(Vector(p));o_=np.array(nn);side=np.cross(t,o_);side/=np.linalg.norm(side);c=np.array([0,1.757,-.03])
    if (c+np.array([0,.05,0])-p)@side<0:side=-side
    CS.append((p,side))
    for a,(s,h) in enumerate(PR):
        q=p+side*s+o_*0
        if p[2]<0 and abs(p[0])<.06:q[0]=0 if i%m==0 else np.sign(p[0])*max(abs(q[0]),.0006)
        hit=TREE.find_nearest(Vector(q));q=np.array(hit[0])+np.array(hit[1])*(h+.004);V.append(q);U.append((cs[i]/cs[-1],a/(len(PR)-1)));Wt.append(JW[loop[i%m]])
K=len(PR);T=[]
for i in range(m):
    for a in range(K-1):q=i*K+a;T+=[[q,q+K,q+1],[q+1,q+K,q+K+1]]
V=np.array(V);T=np.array(T);N=nrm(V,T)
if np.mean([N[i*K+2]@(V[i*K+2]-np.array([0,1.717,-.03])) for i in range(m)])<0:T=T[:,[0,2,1]]
U=np.array(U);part('collar',V,T,reg('rib',U[:,0],U[:,1]),(1,1,1),np.array(Wt))
# ---------- skin: only what shows
vis=np.zeros(len(W),bool);cuff=lambda V:((V[:,0].__abs__()-.226)*.70-(V[:,1]-1.655)*.714)
q=W;sh=(q[:,1]<.70)&(q[:,1]>.20);neck=(q[:,1]>1.53)&(np.abs(q[:,0])<.14)&((q[:,2]<-.03)|(q[:,1]>1.735));vis=sh|neck|((cuff(q)>.44)&(np.abs(q[:,0])>.42))
T=bt[vis[bt].all(1)];u=np.unique(T);ix=np.zeros(len(W),int);ix[u]=range(len(u))
SK=hexc(0xd79c70);col=np.tile(SK,(len(u),1));P=W[u]
# skin that lies under the jersey, outside the collar, is drawn in so it can never show past the edge
_cp=np.array([a for a,_ in CS]);_cs=np.array([b for _,b in CS]);_i=cKDTree(_cp).query(P)[1];_o=-np.einsum('ij,ij->i',P-_cp[_i],_cs[_i]);_g=(P[:,1]>1.50)&(np.abs(P[:,0])<.2);P=P-nrm(W,bt)[u]*(np.clip((_o+.012)/.02,0,1)*_g*.022)[:,None]
# knuckles, knees, ears and neck a little pinker
FX,FY0,FY1=.17,1.60,2.16;isf=(P[:,1]>1.53)&(np.abs(P[:,0])<.165);UV=np.where(isf[:,None],reg('face',.5-P[:,0]/(2*FX),(FY1-P[:,1])/(FY1-FY0)),reg('skin',np.full(len(u),.5),np.full(len(u),.5)))
col[isf]=1;backf=BN[u][:,2]>.1;col[~isf]=1
import gzip
lf=json.load(gzip.open('mpfb2/src/mpfb/data/uv_layers/lips_solid.json.gz'));lv=np.zeros(len(W))
cnt=np.zeros(len(W))
for i,f in enumerate(F):
    for v in f:cnt[v]+=1;lv[v]+=str(i) in lf
lv=np.where(cnt>0,lv/np.maximum(cnt,1),0)[u];print('lips',(lv>0).sum(),P[lv>.5].mean(0).round(3) if (lv>.5).any() else '')
col=col*(1-lv[:,None]*.22)+lv[:,None]*.22*np.array([.86,.60,.60])
part('skin',P,ix[T],UV,col,S[u],BN[u]);SK_=(P.copy(),ix[T].copy(),S[u].copy(),lv.copy())
# eyes
for s in 'lr':
    ids=sorted({i for f,g in zip(F,G) if g==f'helper-{s}-eye' for i in f});e=W[ids];c=(e.min(0)+e.max(0))/2;r=(e.max(0)-e.min(0))[0]/2;V=[];U=[];T=[];M,Nn=14,18
    for a in range(M+1):
        th=a/M*math.pi*.62
        for b in range(Nn+1):
            ph=b/Nn*2*math.pi;d=np.array([math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),-math.cos(th)]);V.append(c+d*np.array([r,r*1.02,ER]));U.append((.5-d[0]*.5,.5-d[1]*.5))
    for a in range(M):
        for b in range(Nn):q=a*(Nn+1)+b;T+=[[q,q+1,q+Nn+1],[q+1,q+Nn+2,q+Nn+1]]
    V=np.array(V);U=np.array(U);T=np.array(T);N=(V-c)/r;N/=np.linalg.norm(N,axis=1,keepdims=True)
    if np.mean(np.einsum('ij,ij->i',nrm(V,T),N))<0:T=T[:,[0,2,1]]
    w=np.zeros((len(V),n_));w[:,bid('head')]=1;part('eye_'+s,V,T,reg('eye',U[:,0],U[:,1]),(1,1,1),w,N);print('  eye',c.round(3),round(r,4));B['eye_'+s]=dict(h=c,t=c+np.array([0,0,-r]),p='head')
# lashes
LF=[f for f,g in zip(F,G) if 'eyelashes' in g];LF=[f for f in LF if W[f][:,1].mean()>B['eye_l']['h'][1]+.001]
for f in {i for f in LF for i in f}: # shorter, and close to the lid
    e=B['eye_r' if W[f,0]>0 else 'eye_l'];d=W[f]-e['h'];r=np.linalg.norm(d);R_=abs(e['t'][2]-e['h'][2]);W[f]=e['h']+d/r*(R_+(r-R_)*.8)
T=tri(LF);u=np.unique(T);ix=np.zeros(len(W),int);ix[u]=range(len(u));w=np.zeros((len(u),n_));w[:,bid('head')]=1
T=np.vstack([ix[T]]);part('lash',W[u],T,reg('white',np.full(len(u),.5),np.full(len(u),.5)),hexc(0x1c1310),w)
# ---------- beanie, shaped on his own skull
hv=W[bidx][S[bidx,bid('head')]>.5];top=hv[:,1].max();eyeY=B['eye_l']['h'][1];c0=np.array([0,eyeY+.050,(hv[hv[:,1]>eyeY+.05][:,2].min()+hv[hv[:,1]>eyeY+.05][:,2].max())/2]);print('top',top,'eye',eyeY,'centre',c0)
HN=72;HR=24
def hat(az,el,up):
    d=np.array([math.sin(az)*math.cos(el),math.sin(el),-math.cos(az)*math.cos(el)]);h=TREE.ray_cast(Vector(c0+d*.5),Vector(-d),.6);r=.5-h[3] if h[0] else .1
    return c0+d*(r+up),d
rimel=lambda az:-.022+.02*(math.cos(az)-1)*0+.02*math.cos(az)-.17*(1-math.cos(az))/2 # lower at the back
V=[];U=[]
for a in range(HR+1):
    e=a/HR
    for b in range(HN+1):
        az=b/HN*2*math.pi;el=rimel(az)+(math.pi/2-rimel(az))*e;bk=(1-math.cos(az))/2
        sm=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x)));up=.019+.030*sm(e/.75)+.018*bk*math.sin(math.pi*min(1,e*.9+.05))
        up+=.0022*math.sin(az*5+1.3)*math.sin(e*9)*math.sin(math.pi*e)+.0018*math.sin(az*9+e*14)*math.sin(math.pi*e) # slack knit
        up-=.006*math.exp(-((e-0)/.02)**2);p,d=hat(az,el,up);r=np.linalg.norm(p-c0);ell=1/math.sqrt((d[0]/.118)**2+(d[1]/.158)**2+((d[2]-.0)/.142)**2);r=.5*(r+ell+math.sqrt((r-ell)**2+.0002))-.0035;p=c0+d*(r-(.004 if e<.03 else 0));V.append(p);U.append((1+34.5/172-b/HN,.006+.988*(1-e)))
V=np.array(V)
# even out the ear bumps the rays picked up
X=V.reshape(HR+1,HN+1,3)
for _ in range(4):
    Y_=X.copy();Y_[:, :-1]=(X[:, :-1]*2+np.roll(X[:, :-1],1,1)+np.roll(X[:, :-1],-1,1))/4;Y_[:,-1]=Y_[:,0];X=Y_
V=X.reshape(-1,3);T=[]
for a in range(HR):
    for b in range(HN):q=a*(HN+1)+b;T+=[[q,q+1,q+HN+1],[q+1,q+HN+2,q+HN+1]]
T=np.array(T);N=nrm(V,T)
if np.mean(np.einsum('ij,ij->i',N,V-c0))<0:T=T[:,[0,2,1]];N=-N
wl=np.arange(len(V));wl=wl.reshape(HR+1,HN+1);wl[:,-1]=wl[:,0];M=np.zeros_like(V);np.add.at(M,wl.ravel(),N);N=M[wl.ravel()];N[-(HN+1):]=[0,1,0];N/=np.linalg.norm(N,axis=1,keepdims=True)
U=np.array(U);uu=U[:,0]/2 # the region holds two turns so the seam never wraps
w=np.zeros((len(V),n_));w[:,bid('head')]=1;part('beanie',V,T,reg('knit',uu,U[:,1]*.985+.0075),(1,1,1),w,N);HV=V.reshape(HR+1,HN+1,3)
# turned-under edge
V=[];T=[]
for b in range(HN+1):
    p=HV[0,b];d=p-c0;d[1]=0;d/=np.linalg.norm(d);V+=[p,p-d*.013+np.array([0,.006,0])]
for b in range(HN):q=b*2;T+=[[q,q+1,q+2],[q+2,q+1,q+3]]
V=np.array(V);T=np.array(T);N=nrm(V,T)
if N[:,1].mean()>0:T=T[:,[0,2,1]]
w=np.zeros((len(V),n_));w[:,bid('head')]=1;part('rim',V,T,reg('white',np.full(len(V),.5),np.full(len(V),.5)),hexc(0x2b2566),w)
# ---------- hair: tapered locks from under the hat
rng=np.random.default_rng(5);HV_=[];HT_=[];HU=[];HC=[];HW=[];HNn=[]
def lock(az,length,width,lift,bend,tone,flick):
    b=(az/(2*math.pi)*HN)%HN;i=int(b);f=b-i;p0=HV[1,i]*(1-f)+HV[1,(i+1)%HN]*f;d=p0-c0;d[1]=0;d/=np.linalg.norm(d);p=p0-d*.017;st=8;tang=np.array([-d[2],0,d[0]]);pts=[]
    for k in range(st+1):
        t=k/st;q=p+np.array([0,-length*t,0])+tang*bend*t*t
        # lie on the head, ear or neck, never in it
        h=TREE.find_nearest(Vector(q));g=np.array(h[0]);nn=np.array(h[1]);ds=(q-g)@nn;want=.006+lift*min(1,t/.35)+flick*t**3
        if ds<want or t>.25:q=q+nn*(want-ds)*(1 if ds<want else .55)
        pts.append(q)
    pts=np.array(pts)
    for _ in range(2):pts[1:-1]=(pts[:-2]+2*pts[1:-1]+pts[2:])/4
    base=sum(len(x) for x in HV_);M=6;V=[];U=[];
    for k in range(st+1):
        t=k/st;a=pts[min(k+1,st)]-pts[max(k-1,0)];a/=np.linalg.norm(a);o=np.array(TREE.find_nearest(Vector(pts[k]))[1]);o-=a*(o@a);o/=np.linalg.norm(o);s=np.cross(a,o);wd=width*(.85+.35*math.sin(math.pi*min(1,t*1.2)))*(1-.0*t)*(1-t**3.2*.93);th=wd*.34
        for m in range(M+1):
            an=m/M*2*math.pi;V.append(pts[k]+s*math.cos(an)*wd/2+o*math.sin(an)*th*(1.15 if math.sin(an)>0 else .5));U.append((m/M,t))
    T=[]
    for k in range(st):
        for m in range(M):q=base+k*(M+1)+m;T+=[[q,q+M+1,q+1],[q+1,q+M+1,q+M+2]]
    HV_.append(np.array(V));HT_.extend(T);HU.extend(U);sh=np.array([.62+.5*(u[1]) for u in U]);HC.append(tone*np.clip(sh,0,1.05)[:,None])
    w=np.zeros((len(V),n_));
    for r,(x,_) in enumerate(zip(V,U)):
        t=U[r][1];hd=np.clip(1-max(0,(B['head']['h'][1]-.01-x[1]))/.10,.35,1);w[r,bid('head')]=hd;w[r,bid('neck_01')]=1-hd
    HW.append(w)
HAIR=hexc(0x4a2d1b)
def row(a0,a1,n,lf,lift,wd,flick):
    for k in range(n):
        az=a0+(a1-a0)*(k+.5+rng.uniform(-.25,.25))/n;lock(az,lf(az)*rng.uniform(.88,1.1),wd*rng.uniform(.85,1.2),lift,rng.uniform(-.014,.014),HAIR*rng.uniform(.92,1.1),flick*rng.uniform(.3,1.5))
bk=lambda az:(1-math.cos(az))/2;ln=lambda az:.055+.115*min(1,max(0,bk(az)-.38)/.22)
row(1.28,2*math.pi-1.28,20,ln,.004,.046,.005);row(1.34,2*math.pi-1.34,17,lambda a:ln(a)*.86,.013,.048,.012);row(1.5,2*math.pi-1.5,13,lambda a:ln(a)*.66,.022,.046,.016)
# sideburns in front of the ears
for s in(1,-1):
    for k,(az,l,wd) in enumerate([(1.14,.070,.030),(1.30,.092,.038)]):lock((s*az)%(2*math.pi),l,wd,.003+.003*(k%2),s*.004,HAIR*(1+.08*k),.003)
V=np.vstack(HV_);T=np.array(HT_);N=nrm(V,T);k=len(V)//(9*7);N_=N.reshape(-1,9,7,3);a=N_[:,:,0]+N_[:,:,6];N_[:,:,0]=N_[:,:,6]=a;N=N_.reshape(-1,3);N/=np.linalg.norm(N,axis=1,keepdims=True)
cen=V.reshape(-1,9,7,3)[:,:,:6].mean(2,keepdims=True);out=np.einsum('abci,abci->',N.reshape(-1,9,7,3),V.reshape(-1,9,7,3)-cen)
if out<0:T=T[:,[0,2,1]];N=-N
HU=np.array(HU);part('hair',V,T,reg('hair',HU[:,0]*.25+np.repeat(rng.integers(0,4,len(V)//63)*.25,63),HU[:,1]),np.vstack(HC),np.vstack(HW),N)
# ---------- beard: full and short, sideburns to chin, joined to a moustache, bare beside the tuft under the lip. A shell over the skin, thickest at the chin
def beard():
    P,T,Wt,lv=SK_;ey=EC['l'][1];LP=P[lv>.5];my=LP[:,1].mean();mw=np.ptp(LP[:,0])/2;U_=ey-my;hd=Wt[:,bid('head')]>.35
    zc=-.035;ph=lambda V:np.degrees(np.arctan2(np.abs(V[:,0]),-(V[:,2]-zc)));fr=P[hd&(np.abs(P[:,0])<.02)&(P[:,2]<-.10)&(P[:,1]<my)];cy=fr[:,1].min();print('beard: eye',ey.round(3),'mouth',my.round(3),mw.round(3),'chin',cy.round(3),'U',U_.round(3))
    def m(V):
        x=np.abs(V[:,0]);y=V[:,1];f=ph(V);I=np.interp
        up=I(f,[0,7,16,26,34,48,62,72,78,84],[my+.235*U_,my+.265*U_,my+.275*U_,my+.19*U_,my+.08*U_,my+.06*U_,my+.20*U_,my+.50*U_,ey-.008,ey+.03])-y
        lo=y-I(f,[0,30,60,85],[cy-.016,cy-.010,my-.72*U_,my-.28*U_])
        bk=np.radians(I(y,[my,my+.35*U_,ey],[93,86,83])-f)*.09
        e=(np.hypot(x/(mw*1.03),(y-my+.0015)/(.155*U_))-1)*.155*U_
        b=(np.hypot((x-.235*U_)/(.125*U_+.0),(y-(my-.255*U_))/(.13*U_))-1)*.125*U_
        return np.minimum.reduce([up,lo,bk,e,b])
    near_=hd[T].any(1)&(P[T][:,:,1].max(1)<ey+.05)&(P[T][:,:,1].min(1)>cy-.05);V=[*P];Wq=[*Wt];t=[tuple(q) for q in T[near_]]
    for _ in range(0): # no finer than the face itself: the edge is cut clean anyway
        mid={};n2=[]
        def mp(a,b):
            k=(min(a,b),max(a,b))
            if k not in mid:mid[k]=len(V);V.append((V[a]+V[b])/2);Wq.append((Wq[a]+Wq[b])/2)
            return mid[k]
        for a,b,c in t:
            d,e,f=mp(a,b),mp(b,c),mp(c,a);n2+=[(a,d,f),(d,b,e),(f,e,c),(d,e,f)]
        t=n2
    M=list(m(np.array(V)));cut={};out=[]
    def cp(a,b):
        k=(min(a,b),max(a,b))
        if k not in cut:
            q=M[a]/(M[a]-M[b]);cut[k]=len(V);V.append(V[a]+(V[b]-V[a])*q);Wq.append(Wq[a]+(Wq[b]-Wq[a])*q);M.append(0.)
        return cut[k]
    for q in t:
        I_=[M[i]>0 for i in q];c_=sum(I_)
        if c_==3:out.append(q)
        elif c_:
            while not(I_[0] and (c_==1 or I_[1])):q=q[1:]+q[:1];I_=I_[1:]+I_[:1]
            a,b,c=q
            if c_==1:out.append((a,cp(a,b),cp(a,c)))
            else:bc,ac=cp(b,c),cp(a,c);out+=[(a,b,bc),(a,bc,ac)]
    V=np.array(V);Wq=np.array(Wq);M=np.array(M);T2=np.array(out);u_=np.unique(T2);ixx=np.zeros(len(V),int);ixx[u_]=range(len(u_));V=V[u_];Wq=Wq[u_];M=M[u_];T2=ixx[T2];N=nrm(V,T2)
    import scipy.sparse as sp
    e_=np.vstack([T2[:,[0,1]],T2[:,[1,2]],T2[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(V),)*2).tocsr();A.data[:]=1;A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    f=ph(V);k=np.clip(M/.013,0,1);k=k*k*(3-2*k);ch=np.clip(1-np.hypot(V[:,0]/.050,(V[:,1]-cy-.006)/.034),0,1);th=.0050+.0100*ch**.8+.0012*np.sin(f*1.9+V[:,1]*90)*np.clip(f/20,0,1);V2=V+N*(.0009+th*k)[:,None]
    for _ in range(6):V2=V2+(A@V2-V2)*(.5*np.clip(M/.006,0,1))[:,None]
    N2=nrm(V2,T2);uu=.12+np.clip(f/108,0,1)*.52;vv=np.clip((ey+.04-V[:,1])/.22,0,1);sh=.86+.26*np.clip(1-k,0,1)+.10*np.clip((V[:,1]-my)/U_,0,1)
    part('beard',V2,T2,reg('hair',uu,vv),hexc(0x6a4630)*sh[:,None],Wq,N2);return dict(ey=float(ey),my=float(my),cy=float(cy),U=float(U_))
BEARD=beard()
# ---------- eyebrows: one bold solid shape each
V=[];T=[]
for s in(1,-1):
    ec=B['eye_r' if s>0 else 'eye_l']['h'];n=14;b0=len(V)
    for i in range(n+1):
        t=i/n;x=ec[0]+s*(-.029+.071*t);y=ec[1]+.0300+.0060*math.sin(math.pi*min(1,t*.95)*.72)-.0080*t**3-.003*(1-t)**2;wd=.0180*(min(1,(t+.12)/.20)**.6)*(1-.72*max(0,(t-.45)/.55)**1.5)
        for q,(u,h) in enumerate([(-.5,-.003),(-.36,.0045),(0,.0062),(.36,.0045),(.5,-.003)]):
            hit=TREE.ray_cast(Vector((x,y+u*wd,-.6)),Vector((0,0,1)),1);V.append(np.array(hit[0])+np.array(hit[1])*h)
    for i in range(n):
        for q in range(4):a_=b0+i*5+q;T+=[[a_,a_+5,a_+1],[a_+1,a_+5,a_+6]]
V=np.array(V);T=np.array(T);c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);fl=c[:,2]>0;T[fl]=T[fl][:,[0,2,1]];w=np.zeros((len(V),n_));w[:,bid('head')]=1
part('brow',V,T,reg('white',np.full(len(V),.5),np.full(len(V),.5)),hexc(0x2e1d13),w)
# ---------- socks
for s in 'lr':
    an=B['foot_'+s]['h'];kn=B['calf_'+s]['h'];V=[];U=[];R_=18;M=24
    for a in range(R_+1):
        t=a/R_;y=.02+(.39-.02)*t;k=(y-an[1])/(kn[1]-an[1]);c=an+(kn-an)*k;c[1]=y
        for b in range(M+1):
            az=b/M*2*math.pi;d=np.array([math.sin(az),0,-math.cos(az)]);h=TREE.ray_cast(Vector(c),Vector(d),.25);r=min(h[3],.10) if h[0] else .05
            if y<.10:r=min(r,.055)
            V.append(c+d*(r+.0075+.0035*math.exp(-((t-.97)/.03)**2)+.0012*math.sin(t*34+math.sin(az*2)*1.5)*(1-t)));U.append((b/M,1-t))
    T=[]
    for a in range(R_):
        for b in range(M):q=a*(M+1)+b;T+=[[q,q+1,q+M+1],[q+1,q+M+2,q+M+1]]
    V=np.array(V);T=np.array(T);N=nrm(V,T)
    if np.mean(N[:,0]*(V[:,0]-an[0])+N[:,2]*(V[:,2]-an[2]))<0:T=T[:,[0,2,1]]
    wl=np.arange(len(V)).reshape(R_+1,M+1);wl[:,-1]=wl[:,0];U=np.array(U);part('sock_'+s,V,T,reg('sock',U[:,0],U[:,1]),(1,1,1),near(V,6,.01),None,wl.ravel())
# ---------- slip-ons: lofted round the foot
for s,x in(('r',1),('l',-1)):
    fv=W[bidx][(W[bidx][:,1]<.06)&(W[bidx][:,0]*x>0)];z0,z1=fv[:,2].min()-.012,fv[:,2].max()+.012;L=z1-z0;ST=26;M=22
    def sec(z):
        q=fv[np.abs(fv[:,2]-z)<.014]
        return (q[:,0].min(),q[:,0].max()) if len(q)>3 else None
    zs=z1-(1-np.cos(np.linspace(0,math.pi,ST+1)))/2*L;cx=[];hw=[]
    for z in zs:
        r=sec(np.clip(z,z0+.03,z1-.02));cx.append((r[0]+r[1])/2);hw.append((r[1]-r[0])/2+.008)
    k=np.ones(7)/7;cx=np.convolve(np.pad(cx,3,'edge'),k,'valid');hw=np.convolve(np.pad(hw,3,'edge'),k,'valid');u=(z1-zs)/L
    rnd=np.sqrt(np.clip(1-np.clip(1-u/.16,0,1)**2,0,1))*np.sqrt(np.clip(1-np.clip(1-(1-u)/.24,0,1)**2.2,0,1));hw=np.maximum(hw,.046)*rnd
    SOLE=.032;top=np.interp(u,[0,.05,.16,.30,.40,.50,.62,.80,.92,1],[.100,.112,.112,.098,.112,.118,.098,.072,.058,.040])
    # upper
    V=[];U=[]
    for i in range(ST+1):
        for b in range(M+1):
            a=b/M*math.pi;cs_,sn_=math.cos(a),math.sin(a);e=.72;X_=cx[i]+hw[i]*np.sign(cs_)*abs(cs_)**e;h_=max(top[i],SOLE)
            Y_=SOLE-.004+(h_-SOLE)*abs(sn_)**(.9);V.append((X_,Y_,zs[i]));U.append((b/M,u[i]))
    V=np.array(V);T=[]
    op=lambda i,b:.06<(u[i]+u[i+1])/2<.44 and .24*M<b+.5<.76*M # the foot goes in here
    for i in range(ST):
        for b in range(M):
            if op(i,b):continue
            q=i*(M+1)+b;T+=[[q,q+1,q+M+1],[q+1,q+M+2,q+M+1]]
    T=np.array(T);N=nrm(V,T);cc=np.stack([np.repeat(cx,M+1),np.full(len(V),.03),V[:,2]],1)
    if np.mean(np.einsum('ij,ij->i',N,V-cc))<0:T=T[:,[0,2,1]]
    ft=lambda V:(lambda b:np.stack([np.where(np.arange(n_)==bid('ball_'+s),t,np.where(np.arange(n_)==bid('foot_'+s),1-t,0)) for t in b]))(np.clip(((B['ball_'+s]['h'][2]+.02)-V[:,2])/.05,0,1))
    U=np.array(U);part('shoe_'+s,V,T,reg('check',U[:,0],U[:,1]),(1,1,1),ft(V))
    # rubber sole with a rounded edge and a stripe
    PR=[(-.010,.0),(.004,.0),(.0085,.006),(.0085,.017),(.0075,.0185),(.0085,.020),(.0075,.030),(.001,.036),(-.006,.036)];out=[(cx[i]+hw[i],zs[i]) for i in range(ST+1)]+[(cx[i]-hw[i],zs[i]) for i in range(ST-1,0,-1)];O=np.array(out);m=len(O);V=[];U=[]
    for i in range(m+1):
        p=O[i%m];t=O[(i+1)%m]-O[(i-1)%m];nn=np.array([t[1],-t[0]]);ln_=np.linalg.norm(nn);nn=nn/max(ln_,1e-9)
        if nn@(p-O.mean(0))<0:nn=-nn
        for a,(o,y) in enumerate(PR):V.append((p[0]+nn[0]*o,y,p[1]+nn[1]*o));U.append((i/m,a/(len(PR)-1)))
    K=len(PR);T=[]
    for i in range(m):
        for a in range(K-1):q=i*K+a;T+=[[q,q+K,q+1],[q+1,q+K,q+K+1]]
    V=np.array(V);b0=len(V);V=np.vstack([V,[[O[:,0].mean(),.0,O[:,1].mean()]]]);U.append((.5,0))
    T=np.array(T);N=nrm(V,T);c=np.array([O[:,0].mean(),.018,O[:,1].mean()])
    if np.mean(np.einsum('ij,ij->i',N[:b0],V[:b0]-c))<0:T=T[:,[0,2,1]]
    fan=np.array([[b0,i*K,(i+1)*K] for i in range(m)]);
    U=np.array(U);cl=np.where((np.abs(U[:,1]-.5)<.07)[:,None],hexc(0x1a1a1c),hexc(0xefece4));part('sole_'+s,V,T,reg('white',np.full(len(V),.5),np.full(len(V),.5)),cl,ft(V))
    # the tread under it: every shoe gets a real outsole, a grid so it bends with the ball of the foot
    C_=5;zm=(z0+z1)/2;V=[];U=[];xm=cx.mean()
    for i in range(ST+1):
        for b in range(C_+1):X_=cx[i]+(b/C_*2-1)*max(hw[i]-.0035,.0);V.append((X_,-.0012,zm+(zs[i]-zm)*(1-.007/L)));U.append(((X_-xm)*x/.145+.5,u[i]))
    V=np.array(V);T=[]
    for i in range(ST):
        for b in range(C_):q=i*(C_+1)+b;T+=[[q,q+1,q+C_+1],[q+1,q+C_+2,q+C_+1]]
    T=np.array(T);T=T if nrm(V,T)[(C_+1)*13+2,1]<0 else T[:,[0,2,1]];U=np.array(U);part('tread_'+s,V,T,reg('tread',U[:,0],U[:,1]),(1,1,1),ft(V),np.tile([0,-1.,0],(len(V),1)))
# ---------- cargo pocket on the outer left leg, and the wallet chain on the right hip
SB=BVHTree.FromPolygons([tuple(v) for v in SV],[tuple(map(int,t)) for t in SF]);ax=np.array([-.140,0,-.02])
def patch(a0,a1,y0,y1,h,nu,nv,key,round_):
    V=[];U=[];Wt=[];kd=cKDTree(SV)
    for j_ in range(nv+1):
        for i in range(nu+1):
            s,t=i/nu,j_/nv;a=a0+(a1-a0)*s;y=y0+(y1-y0)*t;d=np.array([math.sin(a),0,-math.cos(a)]);o=ax+np.array([0,y,0]);hit=SB.ray_cast(Vector(o+d*.5),Vector(-d),.5);p=np.array(hit[0]);e=min(s,1-s)*nu,min(t,1-t)*nv;edge=min(e[0],e[1],1);V.append(p+d*(-.004+(h+.004+round_*math.sin(math.pi*s)*math.sin(math.pi*t))*edge));U.append((s,1-t));Wt.append(SW[kd.query(p)[1]])
    T=[]
    for j_ in range(nv):
        for i in range(nu):q=j_*(nu+1)+i;T+=[[q,q+1,q+nu+1],[q+1,q+nu+2,q+nu+1]]
    V=np.array(V);T=np.array(T)
    if np.mean(nrm(V,T)[:,0])>0:T=T[:,[0,2,1]]
    U=np.array(U);part(key,V,T,reg(key,U[:,0],U[:,1]),(1,1,1),np.array(Wt))
patch(-2.05,-1.0,.690,.868,.024,10,9,'cargo',.010);patch(-2.10,-.95,.838,.893,.034,10,4,'flap',.004)
# chain
p0,p1=np.array([.12,1.02,-.17]),np.array([.15,1.02,.12]);LN=28;V=[];T=[];C=[];Wt=[];cu=[]
for k in range(200):
    t=k/199;p=p0+(p1-p0)*t;p=p+np.array([(.125)*math.sin(math.pi*t),-.235*(1-(2*t-1)**2)*1,0]);a=p-np.array([.135,p[1],-.02]);d=a/np.linalg.norm(a);h=SB.ray_cast(Vector(np.array([.135,p[1],-.02])+d*.5),Vector(-d),.5);r=.5-h[3] if h[0] else .13;p=np.array([.135,p[1],-.02])+d*(r+.014-.05*(1-math.sin(math.pi*t))**4);cu.append(p)
cu=np.array(cu)
for _ in range(20):cu[1:-1]=(cu[:-2]+2*cu[1:-1]+cu[2:])/4
ds=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cu,axis=0),axis=1))];CHP=np.stack([np.interp(np.linspace(0,ds[-1],9),ds,cu[:,i]) for i in range(3)],1)
for l in range(LN):
    s=(l+.5)/LN*ds[-1];p=np.array([np.interp(s,ds,cu[:,i]) for i in range(3)]);q=np.array([np.interp(s+.004,ds,cu[:,i]) for i in range(3)]);a=q-p;a/=np.linalg.norm(a);o=p-np.array([.135,p[1],-.02]);o-=a*(o@a);o/=np.linalg.norm(o);b_=np.cross(a,o)
    if l%2:o,b_=b_,o
    b0=len(V);NU,NV=10,5;hl=ds[-1]/LN*.74
    for i in range(NU):
        an=i/NU*2*math.pi;c=p+a*math.cos(an)*hl+b_*math.sin(an)*hl*.62;rd=a*math.cos(an)+b_*math.sin(an)
        for m in range(NV):
            bb=m/NV*2*math.pi;V.append(c+(rd*math.cos(bb)+o*math.sin(bb))*.0036)
    for i in range(NU):
        for m in range(NV):x0,x1=b0+i*NV+m,b0+i*NV+(m+1)%NV;y0,y1=b0+((i+1)%NU)*NV+m,b0+((i+1)%NU)*NV+(m+1)%NV;T+=[[x0,x1,y0],[x1,y1,y0]]
    w=np.zeros(n_);f=math.sin(math.pi*(l+.5)/LN);w[bid('pelvis')]=1-.55*f;w[bid('thigh_r')]=.55*f;Wt+=[w]*(NU*NV)
V=np.array(V);T=np.array(T);part('chain',V,T,reg('steel',np.full(len(V),.5),np.full(len(V),.5)),(1,1,1),np.array(Wt))
# ---------- bake contact shadows into the vertex colours
off=0;VA=[];TA=[]
for p in PARTS:VA.append(p['V']);TA.append(p['T']+off);off+=len(p['V'])
VA=np.vstack(VA);TA=np.vstack(TA);NA=np.vstack([p['N'] for p in PARTS]);nc_=TA[:len(TA)-len(PARTS[-1]['T'])] if PARTS[-1]['name']=='chain' else TA;AT=BVHTree.FromPolygons([tuple(v) for v in VA],[tuple(map(int,t)) for t in nc_]);rs=np.random.default_rng(1);H=rs.normal(size=(40,3));H/=np.linalg.norm(H,axis=1,keepdims=True);ao=np.zeros(len(VA))
uq,inv=np.unique(np.round(np.c_[VA,NA*.5],4),axis=0,return_inverse=True);inv=inv.ravel();first=np.zeros(len(uq),int);first[inv]=np.arange(len(VA));aq=np.zeros(len(uq))
for i,f in enumerate(first):
    n=NA[f];p=Vector(VA[f]+n*.004);hit=0;tot=0
    for h in H:
        c=h@n
        if c<0:h=-h;c=-c
        if c<.15:continue
        r=AT.ray_cast(p,Vector(h),.16);tot+=c
        if r[0] is not None:hit+=c*(1-r[3]/.16*.6)
    aq[i]=1-hit/max(tot,1e-6)
ao=aq[inv];print('ao',ao.min().round(2),ao.mean().round(2))
o=0;TI=dict(jersey=(.22,.42,.2),shorts=(.35,.45,.6),skin=(.62,.41,.33))
for p in PARTS:
    a=ao[o:o+len(p['V'])];o+=len(a);a=np.clip((a-.15)/.8,0,1)
    if p['name'][:4] in('eye_','lash','brow'):a=.55+.45*a
    if p['name'][:4]=='sole':a=.7+.3*a
    if p['name'][:5]=='tread':a=np.ones_like(a)
    t=np.array(TI.get(p['name'],(.3,.28,.3)));p['C']=p['C']*(a[:,None]+(1-a[:,None])*t)
os.makedirs('out',exist_ok=True);names+= ['eye_l','eye_r'];n2=len(names)
w=np.vstack([p['W'] for p in PARTS]);w=np.c_[w,np.zeros((len(w),2))];o=0
for p in PARTS:
    if p['name'][:4]=='eye_':w[o:o+len(p['V'])]=0;w[o:o+len(p['V']),names.index(p['name'])]=1
    o+=len(p['V'])
# ---------- helper bones that swing: hem, jorts, hair, chain
SW_=[];HF=eval(os.environ.get('HF','(1,.74,.16)')) # the last hand's width of the denim goes with whatever skin is under it, so a bending knee carries the hem along
def addb(nm,par,h,t):names.append(nm);B[nm]=dict(h=np.array(h,float),t=np.array(t,float),p=par);SW_.append(nm)
hy=1.24;jl=[p for p in PARTS if p['name']=='jersey'][0]['V'];low=jl[(jl[:,1]<.98)&(np.abs(jl[:,0])<.45)];mid_=jl[(np.abs(jl[:,1]-hy)<.03)&(np.abs(jl[:,0])<.36)];hc=np.array([0,0,-.02])
def rim_(P,an,c):
    a=np.arctan2(P[:,0]-c[0],-(P[:,2]-c[2]));d=np.abs((a-an+np.pi)%(2*np.pi)-np.pi);k=np.argsort(d)[:14];return P[k].mean(0)
HA=[i*np.pi/3+np.pi/6 for i in range(6)]
for i,an in enumerate(HA):addb(f'hem_{i}','pelvis',rim_(mid_,an,hc),rim_(low,an,hc))
sv=[p for p in PARTS if p['name']=='shorts'][0]['V'];JA=[0,np.pi/2,np.pi,-np.pi/2]
for s,x in(('l',-1),('r',1)):
    q=sv[(sv[:,0]*x>.02)];lo_=q[q[:,1]<sv[:,1].min()+.05];md=q[np.abs(q[:,1]-.84)<.03];c=np.array([lo_[:,0].mean(),0,lo_[:,2].mean()])
    for i,an in enumerate(JA):addb(f'jort_{s}{i}','thigh_'+s,rim_(md,an,np.array([md[:,0].mean(),0,md[:,2].mean()])),rim_(lo_,an,c))
hv_=[p for p in PARTS if p['name']=='hair'][0]['V'];tl=hv_[hv_[:,1]<hv_[:,1].min()+.05]
for i,an in enumerate([np.pi,np.pi*.55,-np.pi*.55]):
    t=rim_(hv_[hv_[:,1]<hv_[:,1].min()+.10],an,np.array([0,0,-.05]));addb(f'hair_{i}','head',t+np.array([0,.15,0]),t)
for s,x in(('l',-1),('r',1)):addb('pit_'+s,'spine_03',[x*.235,1.395,.01],[x*.20,1.45,.01]) # the cloth under each arm: hero.js tucks it in as the arm comes down
for i in range(8):addb(f'chn_{i}','Root',CHP[i],CHP[i+1])
n2=len(names);w=np.c_[w,np.zeros((len(w),n2-w.shape[1]))];o=0;sm_=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1))
def ring_w(an,A):
    d=np.stack([np.abs((an-a+np.pi)%(2*np.pi)-np.pi) for a in A],1);r=np.clip(1-d/(2*np.pi/len(A)),0,1);return r/r.sum(1,keepdims=True)
for p in PARTS:
    V=p['V'];m=len(V);R=slice(o,o+m);nm=p['name'];o+=m
    if nm in('jersey','jin'):
        k=sm_((hy-V[:,1])/.24)*.55*(np.abs(V[:,0])<.42);r=ring_w(np.arctan2(V[:,0],-(V[:,2]+.02)),HA);w[R]*=(1-k)[:,None]
        for i in range(6):w[R,names.index(f'hem_{i}')]+=k*r[:,i]
        if m==len(rm):
            q=(_pp-np.array([.28,1.393]))/np.where((_pp-np.array([.28,1.393]))>0,np.array([.11,.15]),np.array([.13,.19]));k=sm_(1-np.linalg.norm(q,axis=1))
            for _ in range(24):k=k+(A_@k-k)*.5
            k=k[rm];a_=names.index('spine_03') # taken only from what already follows the chest, so with the arm up nothing changes at all
            for s_a,x in(('l',-1),('r',1)):q=np.minimum(k,w[R,a_])*(_pu[rm,0]*x>0);w[R,a_]-=q;w[R,names.index('pit_'+s_a)]+=q
            print('pit',(k>.05).sum(),k.max().round(2))
    elif nm in('shorts','sin','sedge','cargo','flap'):
        for s,x in(('l',-1),('r',1)):
            k=sm_((.84-V[:,1])/.20)*.62*(V[:,0]*x>0);k=k*(1-HF[0]*sm_((HF[1]-V[:,1])/HF[2]));c=[B[f'jort_{s}{i}']['t'] for i in range(4)];c=np.mean(c,0);r=ring_w(np.arctan2(V[:,0]-c[0],-(V[:,2]-c[2])),JA);w[R]*=(1-k)[:,None]
            for i in range(4):w[R,names.index(f'jort_{s}{i}')]+=k*r[:,i]
    elif nm=='hair':
        ht=np.tile(np.repeat(np.arange(9)/8,7),m//63);k=sm_((ht-.15)/.85)*.85;r=ring_w(np.arctan2(V[:,0],-(V[:,2]+.05)),[np.pi,np.pi*.55,-np.pi*.55]);w[R]*=(1-k)[:,None]
        for i in range(3):w[R,names.index(f'hair_{i}')]+=k*r[:,i]
    elif nm=='chain':
        w[R]=0;l=np.repeat(np.arange(LN),m//LN);w[np.arange(o-m,o),[names.index(f'chn_{min(7,int((q+.5)/LN*8))}') for q in l]]=1
ix=np.argsort(-w,axis=1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True)
ink=[]
for p in PARTS:
    k=np.ones(len(p['V']))
    if p['name'][:4] in('eye_','lash','brow'):k[:]=0
    if p['name']=='skin':
        q=p['V'];f=(q[:,1]>1.81)&(q[:,2]<-.12)&(np.abs(q[:,0])<.085);k[f]=.008;k[(q[:,1]>1.50)&(q[:,1]<1.80)&(np.abs(q[:,0])<.2)]=.012
    if p['name'] in('jin','sin','rim','tread_l','tread_r'):k[:]=0
    if p['name']=='chain':k[:]=.5
    if p['name']=='collar':k[:]=.3
    if p['name']=='hair':k[:]=.6
    ink.append(k)
ink=np.concatenate(ink)
tk=np.concatenate([.11*np.clip((p['V'][:,1]-.845)/.05,0,1) if p['name']=='shorts' else .04*np.clip((p['V'][:,1]-.47)/.04,0,1)*(p["V"][:,1]<.80) if p['name']=='skin' else np.zeros(len(p['V'])) for p in PARTS])
np.savez('out/sky.npz',V=VA,N=NA,UV=np.vstack([p['UV'] for p in PARTS]),C=np.vstack([p['C'] for p in PARTS]),I=ix,W=ww,T=TA,ink=ink,tuck=tk)
buf=b''.join([ink.astype('<f4').tobytes(),tk.astype('<f4').tobytes(),VA.astype('<f4').tobytes(),NA.astype('<f4').tobytes(),np.vstack([p['UV'] for p in PARTS]).astype('<f4').tobytes(),np.vstack([p['C'] for p in PARTS]).astype('<f4').tobytes(),ww.astype('<f4').tobytes(),ix.astype('u1').tobytes(),TA.astype('<u4').tobytes()]);open('out/sky.bin','wb').write(buf)
st=0;rg={}
for p in PARTS:rg[p['name']]=[st,len(p['T'])*3];st+=len(p['T'])*3
LY=[P_['V'] for P_ in PARTS if P_['name']=='skin'][0][lv>.5];json.dump(dict(mouth=[float(LY[:,1].mean()),float(np.ptp(LY[:,0])/2)],nv=len(VA),nt=len(TA),bones=[dict(n=k,p=(names.index(B[k]['p']) if B[k]['p'] else -1),h=[round(float(x),5) for x in B[k]['h']],t=[round(float(x),5) for x in B[k]['t']]) for k in names],parts=rg),open('out/sky.json','w'));print('TOTAL',len(VA),'v',len(TA),'t',n2,'bones')
