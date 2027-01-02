# cut, loop and centre the motion capture -> out/clips.json (local turn of every bone, 30 a second)
from moc import *
import sys
from scipy.spatial.transform import Rotation as Ro
bpyB=json.load(open('out/sky.json'))['bones'];NM=[b['n'] for b in bpyB];PA=[b['p'] for b in bpyB]
W,VT,F,FT,G,n0,B,S=bind();OUT={}
def local(c):
    T=len(c['hip']);I=np.repeat(np.eye(3)[None],T,0);w=[c['R'].get(n) for n in NM]
    for i,n in enumerate(NM):
        if w[i] is None:w[i]=w[PA[i]] if PA[i]>=0 else I
    return np.stack([w[i] if PA[i]<0 else np.einsum('tji,tjk->tik',w[PA[i]],w[i]) for i in range(len(NM))],1)
def face(c,a): # turn the whole take to face -z
    Y_=aa([0,1,0],a);c['hip']=c['hip']@Y_.T;c['R']={k:Y_@v for k,v in c['R'].items()};c['foot']={k:v@Y_.T for k,v in c['foot'].items()};return c
def qs(L):q=Ro.from_matrix(L.reshape(-1,3,3)).as_quat().reshape(len(L),-1,4);return q
def cyc(f,lo,hi,name,step=2,rng=(20,60),travel=True):
    c=retarget(f,B,step);h=c['hip'];d=h[min(hi,len(h)-1)]-h[lo]
    if travel:c=face(c,np.arctan2(d[0],-d[2]))if 1 else c
    if travel:
        d=c['hip'][min(hi,len(h)-1)]-c['hip'][lo]
        if d[2]>0:c=face(c,np.pi)
    else: # standing still: turn him so his hips face forward on average
        f=c['R']['pelvis'][lo:hi]@np.array([0,0,-1.]);f=f.mean(0);c=face(c,-np.arctan2(-f[0],-f[2]))
        f=(c['R']['pelvis'][lo:hi]@np.array([0,0,-1.])).mean(0);print('idle faces',f.round(2))
    L=local(c);q=qs(L);K=[NM.index(x) for x in('pelvis','spine_02','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r')];best=(9,0,0)
    dist=lambda i,j:np.sum([2*np.arccos(np.clip(abs((q[i,k]*q[j,k]).sum()),0,1)) for k in K])/len(K)
    for i in range(lo,hi-rng[0]):
        for T in range(rng[0],min(rng[1],hi-i-1)):
            e=dist(i,i+T)+dist(i+1,i+T+1)
            if e<best[0]:best=(e,i,T)
    e,i,T=best;v=-(c['hip'][i+T,2]-c['hip'][i,2])/T*c['fps'];print(name,f,'loop',i,T,'err deg',round(np.degrees(e/2),1),'speed',round(v,2),'period',round(T/c['fps'],2))
    from copy import deepcopy
    # spread the small mismatch evenly over the cycle
    Q=q[i:i+T].copy()
    for b in range(Q.shape[1]):
        a0=Ro.from_quat(q[i,b]);a1=Ro.from_quat(q[i+T,b]);dl=(a1.inv()*a0).as_rotvec()
        for t in range(T):Q[t,b]=(Ro.from_quat(q[i+t,b])*Ro.from_rotvec(dl*t/T)).as_quat()
    P=c['hip'][i:i+T].copy();dz=c['hip'][i+T]-c['hip'][i];P-=np.outer(np.arange(T)/T,dz);P[:,0]-=P[:,0].mean();P[:,2]-=P[:,2].mean()
    OUT[name]=dict(fps=c['fps'],loop=1,speed=v,p=P.round(4).tolist(),q=Q.round(4).reshape(T,-1).tolist())
def one(f,lo,hi,name,step=2):
    c=retarget(f,B,step);d=c['hip'][-1]-c['hip'][0];c=face(c,np.arctan2(d[0],-d[2]))
    if (c['hip'][-1]-c['hip'][0])[2]>0:c=face(c,np.pi)
    q=qs(local(c))[lo:hi];P=c['hip'][lo:hi].copy();P[:,[0,2]]-=P[0,[0,2]];print(name,f,hi-lo,'hip',P[:,1].min().round(2),P[:,1].max().round(2),'travel',P[-1,2].round(2));OUT[name]=dict(fps=c['fps'],loop=0,p=P.round(4).tolist(),q=q.round(4).reshape(len(q),-1).tolist())
if __name__=='__main__':
    cyc('16_45',4,66,'run');cyc('16_55',30,91,'sprint',rng=(18,50));cyc('09_01',4,72,'run9');cyc('35_22',20,84,'jog')
    cyc('40_10',600,1000,'idle',4,(90,180),False) if len(sys.argv)<2 else None
    c=retarget('16_05',B,2);print('jump hip',c['hip'][::6,1].round(2).tolist())
    one('16_05',0,len(c['hip']),'jump');json.dump(OUT,open('out/clips.json','w'))
