# ---------- white low-tops: a padded collar, a tongue, laces, on a thick cup sole
for s,x in(('r',1),('l',-1)):
    fv=W[bidx][(W[bidx][:,1]<.06)&(W[bidx][:,0]*x>0)];z0,z1=fv[:,2].min()-.022,fv[:,2].max()+.018;L=z1-z0;ST=30;M=24
    def sec(z):
        q=fv[np.abs(fv[:,2]-z)<.014]
        return (q[:,0].min(),q[:,0].max()) if len(q)>3 else None
    zs=z1-(1-np.cos(np.linspace(0,math.pi,ST+1)))/2*L;cx=[];hw=[]
    for z in zs:
        r=sec(np.clip(z,z0+.045,z1-.03));cx.append((r[0]+r[1])/2);hw.append((r[1]-r[0])/2+.012)
    k=np.ones(7)/7;cx=np.convolve(np.pad(cx,3,'edge'),k,'valid');hw=np.convolve(np.pad(hw,3,'edge'),k,'valid');u=(z1-zs)/L
    rnd=np.sqrt(np.clip(1-np.clip(1-u/.17,0,1)**2,0,1))*np.sqrt(np.clip(1-np.clip(1-(1-u)/.27,0,1)**2.3,0,1));hw=np.maximum(hw,.050)*rnd
    SOLE=.040;top=np.interp(u,[0,.04,.14,.26,.36,.44,.54,.66,.80,.92,1],[.112,.130,.134,.116,.118,.136,.124,.106,.088,.070,.045]);top=np.convolve(np.pad(top,2,'edge'),np.ones(5)/5,'valid')
    V=[];U=[]
    for i in range(ST+1):
        for b in range(M+1):
            a=b/M*math.pi;cs_,sn_=math.cos(a),math.sin(a);e=.62;h_=max(top[i],SOLE);X_=cx[i]+hw[i]*np.sign(cs_)*abs(cs_)**e*(1-.10*sm1((h_-.07)/.06)*abs(sn_)**2);Y_=SOLE-.004+(h_-SOLE)*abs(sn_)**.80
            V.append((X_,Y_,zs[i]));U.append((b/M,u[i]))
    V=np.array(V);T=[];op=lambda i,b:.07<(u[i]+u[i+1])/2<.40 and .26*M<b+.5<.74*M
    for i in range(ST):
        for b in range(M):
            if op(i,b):continue
            q=i*(M+1)+b;T+=[[q,q+1,q+M+1],[q+1,q+M+2,q+M+1]]
    T=np.array(T);N=nrm(V,T);cc=np.stack([np.repeat(cx,M+1),np.full(len(V),.03),V[:,2]],1)
    if np.mean(np.einsum('ij,ij->i',N,V-cc))<0:T=T[:,[0,2,1]]
    ft=lambda V:(lambda b:np.stack([np.where(np.arange(n_)==bid('ball_'+s),t,np.where(np.arange(n_)==bid('foot_'+s),1-t,0)) for t in b]))(np.clip(((B['ball_'+s]['h'][2]+.02)-V[:,2])/.05,0,1))
    U=np.array(U);part('kick_'+s,V,T,reg('kick',U[:,0] if x>0 else 1-U[:,0],U[:,1]),(1,1,1),ft(V))
    # laces: flat bars across the throat
    V2=[];T2=[];G=V.reshape(ST+1,M+1,3)
    for uq in(.445,.495,.545,.595):
        i=int(np.argmin(np.abs(u-uq)));f=(uq-u[i])/(u[i+1]-u[i]) if uq>u[i] else 0;row=G[i]*(1-f)+G[min(ST,i+1)]*f;b0=len(V2);bs=np.linspace(.33*M,.67*M,9)
        for bb in bs:
            j=int(bb);g=bb-j;p=row[j]*(1-g)+row[min(M,j+1)]*g;o=p-np.array([cx[i],.045,p[2]]);o/=np.linalg.norm(o);lift=.005 if bs[0]<bb<bs[-1] else -.002
            for dz,h in((-.0055,-.003),(-.0045,lift),(.0045,lift),(.0055,-.003)):V2.append(p+o*(h+.001)+np.array([0,0,dz]))
        for q in range(8):
            for a in range(3):w_=b0+q*4+a;T2+=[[w_,w_+1,w_+4],[w_+1,w_+5,w_+4]]
    V2=np.array(V2);T2=np.array(T2);N=nrm(V2,T2)
    if N[:,1].mean()<0:T2=T2[:,[0,2,1]]
    part('lace_'+s,V2,T2,reg('white',np.full(len(V2),.5),np.full(len(V2),.5)),hexc(0xf7f7f5),ft(V2))
    # cup sole
    PR=[(-.010,.0),(.004,.0),(.0105,.006),(.0115,.018),(.0100,.0205),(.0112,.023),(.0100,.038),(.002,.045),(-.006,.045)];out=[(cx[i]+hw[i],zs[i]) for i in range(ST+1)]+[(cx[i]-hw[i],zs[i]) for i in range(ST-1,0,-1)];O=np.array(out);m=len(O);V=[];U=[]
    for i in range(m+1):
        p=O[i%m];t=O[(i+1)%m]-O[(i-1)%m];nn=np.array([t[1],-t[0]]);nn=nn/max(np.linalg.norm(nn),1e-9)
        if nn@(p-O.mean(0))<0:nn=-nn
        for a,(o,y) in enumerate(PR):V.append((p[0]+nn[0]*o,y,p[1]+nn[1]*o));U.append((i/m,a/(len(PR)-1)))
    K=len(PR);T=[]
    for i in range(m):
        for a in range(K-1):q=i*K+a;T+=[[q,q+K,q+1],[q+1,q+K,q+K+1]]
    V=np.array(V);T=np.array(T);N=nrm(V,T);c=np.array([O[:,0].mean(),.02,O[:,1].mean()])
    if np.mean(np.einsum('ij,ij->i',N,V-c))<0:T=T[:,[0,2,1]]
    U=np.array(U);cl=np.where((np.abs(U[:,1]-.5)<.07)[:,None],hexc(0x9a9ba0),hexc(0xf4f4f2));part('sole_'+s,V,T,reg('white',np.full(len(V),.5),np.full(len(V),.5)),cl,ft(V))
    C_=6;zm=(z0+z1)/2;V=[];U=[];xm=cx.mean()
    for i in range(ST+1):
        for b in range(C_+1):X_=cx[i]+(b/C_*2-1)*max(hw[i]-.001,.0);V.append((X_,-.0012,zm+(zs[i]-zm)*(1-.004/L)));U.append(((X_-xm)*x/.155+.5,u[i]))
    V=np.array(V);T=[]
    for i in range(ST):
        for b in range(C_):q=i*(C_+1)+b;T+=[[q,q+1,q+C_+1],[q+1,q+C_+2,q+C_+1]]
    T=np.array(T);T=T if nrm(V,T)[(C_+1)*14+2,1]<0 else T[:,[0,2,1]];U=np.array(U);part('tread_'+s,V,T,reg('tread',U[:,0],U[:,1]),(1,1,1),ft(V),np.tile([0,-1.,0],(len(V),1)))
# ---------- the bowling tattoo on his left forearm: the same skin again, a hair above it, carrying the picture
e0,h0=B['lowerarm_l']['h'],B['hand_l']['h'];d0=(h0-e0)/np.linalg.norm(h0-e0);o0=np.array([-.714,.70,-.55]);o0-=d0*(o0@d0);o0/=np.linalg.norm(o0);q0=np.cross(d0,o0);al=(W-e0)@d0;rr=W-e0-al[:,None]*d0;an=np.arctan2(rr@q0,rr@o0);hl_=np.linalg.norm(h0-e0);ok=(al>.03)&(al<hl_-.005)&(np.abs(an)<1.45)&(W[:,0]<-.3)
T=bt[ok[bt].all(1)];u_=np.unique(T);ix=np.zeros(len(W),int);ix[u_]=range(len(u_));part('tattoo',W[u_]+BN[u_]*.0007,ix[T],reg('ink',.5+(al[u_]-hl_*.53)/.25,.5-an[u_]*.040/.125),(1,1,1),S[u_],BN[u_])
