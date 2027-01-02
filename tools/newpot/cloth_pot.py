# ---------- cloth
import scipy.sparse as sp_
sm1=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1))
def cut(V,T,Wt,M):
    """keep the part of a mesh where M>0, cut along the exact line"""
    V=[*V];Wq=[*Wt];M=list(M);c_={};out=[]
    def cp(a,b):
        k=(min(a,b),max(a,b))
        if k not in c_:
            q=M[a]/(M[a]-M[b]);c_[k]=len(V);V.append(V[a]+(V[b]-V[a])*q);Wq.append(Wq[a]+(Wq[b]-Wq[a])*q);M.append(0.)
        return c_[k]
    for q in T:
        q=tuple(int(i) for i in q);f=[M[i]>0 for i in q];n=sum(f)
        if n==3:out.append(q)
        elif n:
            while not(f[0] and (n==1 or f[1])):q=q[1:]+q[:1];f=f[1:]+f[:1]
            a,b,c=q
            if n==1:out.append((a,cp(a,b),cp(a,c)))
            else:bc,ac=cp(b,c),cp(a,c);out+=[(a,b,bc),(a,bc,ac)]
    V=np.array(V);Wq=np.array(Wq);T2=np.array(out);u=np.unique(T2);ix=np.zeros(len(V),int);ix[u]=range(len(u));return V[u],ix[T2],Wq[u]
def adj(T,n):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A=sp_.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();A.data[:]=1;return sp_.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def loops(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);s=np.sort(e,1);u,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True);b=e[c[inv.ravel()]==1];nx={int(a):int(q) for a,q in b};out=[]
    while nx:
        a=next(iter(nx));l=[]
        while a in nx:l.append(a);a=nx.pop(a)
        out.append(l)
    return sorted(out,key=len,reverse=True)
SHY=B['upperarm_r']['h'][1];NKY=B['neck_01']['h'][1];ZM=-.030
# where the wife beater is: deep scoop in front, higher behind, narrow straps, big arm openings. Positive inside it, in metres
def tank_cut(V):
    x=np.abs(V[:,0]);y=V[:,1];fr=sm1((ZM+.012-V[:,2])/.045)
    nf=NKY-.190+.215*np.clip(x/.094,0,1.35)**2.5;nb=NKY-.070+.075*np.clip(x/.094,0,1.35)**2.2;nk=(nf*fr+nb*(1-fr)-y)
    nk=np.minimum(nk*.75,.12);top=x-.090;nk=np.where(y>NKY-.03,np.maximum(nk,np.minimum(top,.03)),nk)
    af=np.interp(y,[SHY-.205,SHY-.175,SHY-.13,SHY-.07,SHY,SHY+.06,SHY+.12],[.245,.200,.172,.156,.148,.143,.140]);ab=np.interp(y,[SHY-.205,SHY-.175,SHY-.13,SHY-.07,SHY,SHY+.06,SHY+.12],[.245,.196,.160,.141,.134,.137,.140])
    ar=(af*fr+ab*(1-fr)-x)*.85;ar=np.where(y<SHY-.205,np.minimum(.245-x,.06),ar);return np.minimum(nk,ar)
tv=(W[:,1]>1.02)&(np.abs(W[:,0])<.30);T_=bt[tv[bt].all(1)]
# one finer pass, so the openings are smooth
def finer(V,T,Wt):
    V=[*V];Wq=[*Wt];mid={};o=[]
    def mp(a,b):
        k=(min(a,b),max(a,b))
        if k not in mid:mid[k]=len(V);V.append((V[a]+V[b])/2);Wq.append((Wq[a]+Wq[b])/2)
        return mid[k]
    for a,b,c in T:
        a,b,c=int(a),int(b),int(c);d,e,f=mp(a,b),mp(b,c),mp(c,a);o+=[(a,d,f),(d,b,e),(f,e,c),(d,e,f)]
    return np.array(V),np.array(o),np.array(Wq)
u_=np.unique(T_);ix=np.zeros(len(W),int);ix[u_]=range(len(u_));TV,TT,TW_=finer(W[u_],ix[T_],S[u_])
A_=adj(TT,len(TV))
for _ in range(10):TV=TV+(A_@TV-TV)*.5*(np.abs(TV[:,0])<.2)[:,None] # taut over the chest instead of following every muscle
N_=nrm(TV,TT)
if (N_[:,2]*TV[:,2]).mean()<0:N_=-N_
TV=TV+N_*.0085;M=np.minimum(tank_cut(TV-N_*.0085),TV[:,1]-1.125);TV,TT,TW_=cut(TV,TT,TW_,M)
# keep only the one big piece
import scipy.sparse.csgraph as cg
e=np.vstack([TT[:,[0,1]],TT[:,[1,2]]]);nc,lb=cg.connected_components(sp_.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(TV),)*2),directed=False);big=np.bincount(lb).argmax();TT=TT[lb[TT[:,0]]==big];u_=np.unique(TT);ix=np.zeros(len(TV),int);ix[u_]=range(len(u_));TV,TT,TW_=TV[u_],ix[TT],TW_[u_]
LP=loops(TT);print('tank openings',[(len(l),TV[l].mean(0).round(2).tolist()) for l in LP])
# even the edges along their own length
for l in LP:
    for _ in range(14):q=TV[l];TV[l]=q+.5*((np.roll(q,1,0)+np.roll(q,-1,0))/2-q)
# ---------- corduroys, very baggy: each leg is a tube that becomes half of the seat above the crotch
def leg_ring(y,M,sd):
    I=np.interp;Y=[.108,.140,.158,.190,.24,.33,.46,.62,.78,.90,.962,1.02,1.10,1.18,1.24];ank=B['foot_r']['h'][0]
    xo=I(y,Y,[ank+.053,ank+.053,ank+.061,ank+.076,.338,.366,.380,.364,.320,.262,.232,.206,.176,.165,.16]);xi=I(y,Y,[ank-.053,ank-.053,ank-.061,ank-.074,.146,.108,.072,.046,.030,.016,0,0,0,0,0]);b=I(y,Y,[.056,.056,.064,.084,.108,.128,.140,.142,.134,.122,.116,.114,.106,.10,.10]);cz=I(y,Y,[-.016,-.016,-.015,-.010,-.008,-.012,-.018,-.026,-.026,-.024,-.022,-.020,-.018,-.018,-.018])
    th=np.linspace(0,2*np.pi,M+1);cx=(xo+xi)/2;a=(xo-xi)/2;k=sm1((y-.852)/.11);X=cx+a*np.cos(th);Z=cz+b*np.sin(th)*-1
    t=np.clip((th-np.pi/2)/np.pi,0,1);inn=(th>np.pi/2)&(th<1.5*np.pi)
    Xd=np.where(t<.25,cx*(1-t/.25),np.where(t>.75,cx*(t-.75)/.25,0));Zd=cz+np.where(t<.25,-b,np.where(t>.75,b,-b+2*b*(t-.25)/.5))
    X=np.where(inn,X*(1-k)+Xd*k,X);Z=np.where(inn,Z*(1-k)+Zd*k,Z)
    # cloth piled up above the cuff and behind the knee: soft rolls with a sharp valley between them
    A=I(y,[.146,.175,.24,.34,.46,.60,.74,.86],[0,.016,.024,.021,.019,.016,.006,0]);ph=sd*1.9
    Yw=y+.034*np.sin(th+ph+.4)+.016*np.sin(2*th+1.1+ph*2)+.007*np.sin(3*th+ph);f=.5-.5*np.cos(2*np.pi*(np.interp(Yw,[.08,.15,.35,.6,.9],[0,.75,2.75,4.55,6.1])+sd*.43));f=f**.8;amp=A*(.50+.50*np.sin(th+1.3+ph+y*7)**2)
    d=amp*(f-.55)+.006*np.sin(2*th+ph+y*5)*sm1((y-.15)/.1)*sm1((.95-y)/.15)
    cr=np.exp(-((th-np.pi/2)/.16)**2)+np.exp(-((th-1.5*np.pi)/.16)**2);d=d+.008*cr*sm1((y-.42)/.25) # the pressed crease, front and back
    nx,nz=np.cos(th),-np.sin(th);X=X+nx*d*(1-k);Z=Z+nz*d
    return np.maximum(X,0) if y>.955 else np.maximum(X,.006),Z
YS=np.r_[np.linspace(.108,.140,4),np.linspace(.148,.52,40),np.linspace(.535,.94,24),np.linspace(.962,1.07,6)];MC=44;PV=[];PU=[];PT=[];PW=[]
for sd,sx,s in((0,1,'r'),(1,-1,'l')):
    b0=len(PV)
    for y in YS:
        X,Z=leg_ring(y,MC,sd)
        for i in range(MC+1):PV.append((sx*X[i],y,Z[i]));PU.append((i/MC,y))
    for r in range(len(YS)-1):
        for i in range(MC):q=b0+r*(MC+1)+i;PT+=[[q,q+1,q+MC+1],[q+1,q+MC+2,q+MC+1]]
PV=np.array(PV,float);PU=np.array(PU);PT=np.array(PT);PT=PT[~(np.abs(PV[PT][:,:,0]).max(1)<1e-6)]
# wound outward
c=PV[PT].mean(1);ax_=np.c_[np.sign(c[:,0])*np.interp(c[:,1],[.08,.3,.62,.9,1.2],[.241,.232,.195,.14,.06]),c[:,1],np.full(len(c),-.018)];n_f=np.cross(PV[PT[:,1]]-PV[PT[:,0]],PV[PT[:,2]]-PV[PT[:,0]]);fl=np.einsum('ij,ij->i',n_f,c-ax_)<0
half=len(PT)//2
for a,b in((0,half),(half,len(PT))):
    if fl[a:b].mean()>.5:PT[a:b]=PT[a:b][:,[0,2,1]]
wk,inv_=np.unique(np.round(PV,5),axis=0,return_inverse=True);inv_=inv_.ravel()
y=PV[:,1];ax=np.abs(PV[:,0]);PWt=np.zeros((len(PV),n_));pel=sm1((y-.90)/.24);calf=sm1((B['calf_r']['h'][1]+.085-y)/.17);side=.5+.5*sm1(ax/.075)
for s,sx in(('r',1),('l',-1)):
    sh=np.where(PV[:,0]*sx>0,side,1-side);sh=np.where(ax<1e-6,.5,sh);PWt[:,bid('thigh_'+s)]+=(1-pel)*(1-calf)*sh;PWt[:,bid('calf_'+s)]+=(1-pel)*calf*np.where(PV[:,0]*sx>0,1,0)
PWt[:,bid('pelvis')]+=pel;PWt/=PWt.sum(1,keepdims=True)
Ct=4096;part('pants',PV,PT,reg('cord',PU[:,0]*.988+.006,(1.25-PU[:,1])/1.18),(1,1,1),PWt,None,inv_);SV,SF,SW=PV,PT,PWt
# ---------- the tank hangs from the ribs down over the waistband
bl=min(LP,key=lambda l:TV[l][:,1].mean());bl=bl[::1];C0=np.array([0,0,-.022]);rp=np.hypot(PV[:,0],PV[:,2]-C0[2]);ap=np.arctan2(PV[:,0],-(PV[:,2]-C0[2]))
def out_r(an,y):
    k=(np.abs(PV[:,1]-y)<.03)&(np.abs((ap-an+np.pi)%(2*np.pi)-np.pi)<.16);return rp[k].max() if k.any() else 0
HEMY=.945;RW=11;base=TV[bl].copy();an=np.arctan2(base[:,0],-(base[:,2]-C0[2]));r0=np.hypot(base[:,0],base[:,2]-C0[2]);prev=list(bl);Vn=[*TV];Wn=[*TW_];Tn=[*TT.tolist()];rl=r0.copy();R_=[]
for r in range(1,RW+1):
    t=r/RW;yy=base[:,1].mean()+(HEMY-base[:,1].mean())*t;ro=np.array([out_r(a,yy) for a in an])+.008;k=sm1(t/.45);tgt=np.maximum(r0+.010*t,ro*k+(r0)*(1-k));R_.append(tgt)
R_=np.array(R_)
for _ in range(10):R_=.5*R_+.25*(np.roll(R_,1,1)+np.roll(R_,-1,1))
for r in range(1,RW+1):
    t=r/RW;cur=[];yy=base[:,1]+(HEMY+.006*np.cos(an)-base[:,1])*t;rr=R_[r-1]+.0035*np.sin(an*5+1)*t
    pk=sm1(t*1.3);
    for j in range(len(bl)):
        cur.append(len(Vn));p=np.array([math.sin(an[j])*rr[j],yy[j],C0[2]-math.cos(an[j])*rr[j]]);Vn.append(p);w0=TW_[bl[j]]*(1-pk);w0=w0.copy();s='r' if p[0]>0 else 'l';sd_=.5+.5*float(sm1(abs(p[0])/.10));w0[bid('pelvis')]+=pk*.74;w0[bid('thigh_'+s)]+=pk*.26*sd_;w0[bid('thigh_'+('l' if s=='r' else 'r'))]+=pk*.26*(1-sd_);Wn.append(w0)
    for j in range(len(bl)):
        j2=(j+1)%len(bl);a,b,c,d=prev[j],prev[j2],cur[j],cur[j2];Tn+=[[b,a,c],[b,c,d]]
    prev=cur
TV=np.array(Vn);TT=np.array(Tn)
aV=np.arctan2(TV[:,0],-(TV[:,2]-C0[2]));rV=np.hypot(TV[:,0],TV[:,2]-C0[2]);hv=TV[prev];ah=np.arctan2(hv[:,0],-(hv[:,2]-C0[2]));rh=np.hypot(hv[:,0],hv[:,2]-C0[2]);o_=np.argsort(ah);rH=np.interp(aV,ah[o_],rh[o_],period=2*np.pi)
Yt=1.40;ch=np.abs(TV[:,1]-Yt)<.02;oc=np.argsort(aV[ch]);rC=np.interp(aV,aV[ch][oc],rV[ch][oc],period=2*np.pi);t_=np.clip((Yt-TV[:,1])/(Yt-HEMY),0,1);want=rC+(rH-rC)*t_;gr=np.maximum(0,want-rV)*.88*(TV[:,1]<Yt);rN=rV+gr;TV[:,0]=np.sin(aV)*rN;TV[:,2]=C0[2]-np.cos(aV)*rN;TW_=np.array(Wn);TW_/=TW_.sum(1,keepdims=True);A_=adj(TT,len(TV));kz=(np.clip(1-np.abs(TV[:,1]-1.125)/.07,0,1))[:,None]
for _ in range(16):TV=TV+(A_@TV-TV)*.5*kz
for _ in range(20):TW_=TW_+(A_@TW_-TW_)*.5
NT=nrm(TV,TT)
if (NT[:,2]*(TV[:,2]+.03)).mean()<0:TT=TT[:,[0,2,1]];NT=-NT
# ribbing runs straight down all the way round: unrolled from the middle of the back
_A=adj(TT,len(TV))
for _ in range(4):NT=NT+(_A@NT-NT)*.5
NT/=np.linalg.norm(NT,axis=1,keepdims=True)
# the two halves mirror each other. Cut exactly down the middle, front and back, so the ribs meet there without a seam
xs=np.where(np.abs(TV[:,0])<1e-4,1e-4,TV[:,0]);Vr,Tr,Wr=cut(TV,TT,np.c_[TW_,NT],xs);Vl,Tl,Wl=cut(TV,TT,np.c_[TW_,NT],-xs);V2=np.vstack([Vr,Vl]);T2=np.vstack([Tr,Tl+len(Vr)]);W2=np.vstack([Wr,Wl]);N2=W2[:,-3:];N2=N2/np.linalg.norm(N2,axis=1,keepdims=True);W2=W2[:,:-3]
uu=np.abs(np.arctan2(V2[:,0],-(V2[:,2]+.03)))/np.pi
part('tank',V2,T2,reg('tank',uu*.985+.0075,(1.84-V2[:,1])/.92),(1,1,1),W2,N2)
# a doubled rib band round the neck, the arms and the hem
def band(l,wd,hh,nm,into):
    L_=TV[l];WL=TW_[l];n=len(L_);cs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([L_,L_[:1]]),axis=0),axis=1))];m=max(24,int(cs[-1]/.014));q=np.linspace(0,cs[-1],m,endpoint=False);P_=np.stack([np.interp(q,cs,np.r_[L_[:,i],L_[0,i]]) for i in range(3)],1);Wp=np.stack([np.interp(q,cs,np.r_[WL[:,i],WL[0,i]]) for i in range(n_)],1)
    for _ in range(6):P_=P_+.5*((np.roll(P_,1,0)+np.roll(P_,-1,0))/2-P_)
    KT=cKDTree(TV);V=[];U=[];Wb=[];pr=[(-.003,-.004),(-.003,.0022),(.002,hh),(wd*.5,hh*1.1),(wd-.001,hh*.8),(wd+.001,-.002)]
    Nn=np.array([NT[KT.query(p,5)[1]].mean(0) for p in P_])
    for i in range(m+1):
        p=P_[i%m];t=P_[(i+1)%m]-P_[i%m-1];t/=np.linalg.norm(t);o=Nn[i%m]/np.linalg.norm(Nn[i%m]);sd=np.cross(t,o);sd/=np.linalg.norm(sd)
        if into(p)@sd<0:sd=-sd
        for a,(s,h) in enumerate(pr):
            g=p+sd*s;j=KT.query(g,4)[1];nn=NT[j].mean(0);nn/=np.linalg.norm(nn);g=g-nn*((g-TV[j].mean(0))@nn)*min(1,max(0,s/.006))+nn*h;V.append(g);U.append((i/m,a/(len(pr)-1)));Wb.append(Wp[i%m])
    K=len(pr);V=np.array(V);T=np.array([x for i in range(m) for a in range(K-1) for x in([i*K+a,i*K+a+K,i*K+a+1],[i*K+a+1,i*K+a+K,i*K+a+K+1])]);N=nrm(V,T)
    if np.mean([N[i*K+3]@Nn[i%m] for i in range(m)])<0:T=T[:,[0,2,1]]
    wl=np.arange(len(V));wl[-K:]=range(K);U=np.array(U);part(nm,V,T,reg('rib',U[:,0],U[:,1]),(1,1,1),np.array(Wb),None,wl)
bt2=TV[prev].mean(0)
LP=loops(TT);rest=[l for l in LP if TV[l][:,1].mean()>1.2];nl=max(rest,key=lambda l:-abs(TV[l][:,0].mean())*10+TV[l][:,1].mean());al=[l for l in rest if l is not nl]
cN=TV[nl].mean(0);band(nl,.015,.0042,'bandn',lambda p:(p-cN)*[1,1,.3])
for l in al[:2]:
    c=TV[l].mean(0);band(l,.014,.0042,'banda'+('r' if c[0]>0 else 'l'),lambda p,c=c:(p-c)*[.3,1,1])
hl=min(LP,key=lambda l:TV[l][:,1].mean());band(hl,.018,.0036,'hemband',lambda p:np.array([0,1,0]))
