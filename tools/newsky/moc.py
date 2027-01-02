import subprocess,numpy as np,json
from rigb import *
Y=np.diag([-1.,1,-1])
def bvh(f):
    t=subprocess.run(['git','-C','cmu','show',f'HEAD:data/{int(f[:2]):03d}/{f}.bvh'],capture_output=True,text=True).stdout.split('\n');J=[];st=[];i=0;cur=None
    while 'MOTION' not in t[i]:
        w=t[i].split()
        if w and w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=st[-1] if st else -1));cur=len(J)-1
        elif w and w[0]=='End':cur=-9
        elif w and w[0]=='{':st.append(cur)
        elif w and w[0]=='}':st.pop()
        elif w and w[0]=='OFFSET' and st[-1]>=0:J[st[-1]]['o']=np.array([float(x) for x in w[1:4]])
        elif w and w[0]=='OFFSET':J[st[-2]]['e']=np.array([float(x) for x in w[1:4]])
        i+=1
    D=np.array([[float(x) for x in l.split()] for l in t[i+3:] if l.strip()]);D=D[1:] # first frame is a T pose
    return J,D
def eul(a):
    a=np.radians(a);z,y,x=a[:,0],a[:,1],a[:,2];c,s=np.cos,np.sin;o=np.zeros(len(a));i=o+1
    M=lambda *r:np.stack(r,1).reshape(-1,3,3)
    return M(c(z),-s(z),o,s(z),c(z),o,o,o,i)@M(c(y),o,s(y),o,i,o,-s(y),o,c(y))@M(i,o,o,o,c(x),-s(x),o,s(x),c(x))
MAP=dict(pelvis='Hips',spine_01='LowerBack',spine_02='Spine',spine_03='Spine1',neck_01='Neck1',head='Head')
for s,S_ in(('l','Left'),('r','Right')):MAP.update({f'clavicle_{s}':S_+'Shoulder',f'upperarm_{s}':S_+'Arm',f'lowerarm_{s}':S_+'ForeArm',f'hand_{s}':S_+'Hand',f'thigh_{s}':S_+'UpLeg',f'calf_{s}':S_+'Leg',f'foot_{s}':S_+'Foot',f'ball_{s}':S_+'ToeBase'})
def q_(M):
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_matrix(M).as_quat()
def retarget(f,B,step=4):
    J,D=bvh(f);N={j['n']:i for i,j in enumerate(J)};G=[];P=[];k=3
    for i,j in enumerate(J):
        L=eul(D[:,k:k+3]);k+=3
        if j['p']<0:G.append(L);P.append(D[:,:3].copy())
        else:G.append(G[j['p']]@L);P.append(P[j['p']]+np.einsum('tij,j->ti',G[j['p']],j['o']))
    leg=np.linalg.norm(J[N['LeftLeg']]['o'])+np.linalg.norm(J[N['LeftFoot']]['o']);my=np.linalg.norm(B['calf_l']['h']-B['thigh_l']['h'])+np.linalg.norm(B['foot_l']['h']-B['calf_l']['h']);sc=my/leg
    child=dict(upperarm='lowerarm',lowerarm='hand',thigh='calf',calf='foot')
    R={}
    for b,c in MAP.items():
        g=np.einsum('ij,tjk,kl->til',Y,G[N[c]],Y);A=np.eye(3);h=b[:-2]
        if h in child:
            kid=MAP[child[h]+b[-2:]];d=Y@J[N[kid]]['o'];m=B[child[h]+b[-2:]]['h']-B[b]['h'];A=rot(m,d)
        elif h=='hand':
            d=Y@J[N[MAP['hand'+b[-2:]]]]['o'];m=B[b]['h']-B['lowerarm'+b[-2:]]['h'];A=rot(m,d)
        R[b]=g@A
    hip=(P[N['Hips']]@Y)*sc
    # ground: lowest toe over the clip
    toe=np.minimum(P[N['LeftToeBase']][:,1],P[N['RightToeBase']][:,1])*sc
    foot={s:(P[N[S_+'ToeBase']]@Y)*sc for s,S_ in(('l','Left'),('r','Right'))}
    return dict(R={b:v[::step] for b,v in R.items()},hip=hip[::step],toe=toe[::step],foot={k:v[::step] for k,v in foot.items()},fps=120/step)
if __name__=='__main__':
    import sys
    W,VT,F,FT,G,n,B,S=bind()
    for f in sys.argv[1:]:
        c=retarget(f,B);h=c['hip'];v=np.linalg.norm(np.diff(h[:,[0,2]],axis=0),axis=1)*c['fps'];a=np.degrees(np.arctan2(*(h[-1]-h[0])[[0,2]]));print(f,len(h),'speed',v[2:].mean().round(2),v.min().round(1),v.max().round(1),'yhip',h[:,1].min().round(2),h[:,1].max().round(2),'toe',c['toe'].min().round(3),'dir',a.round())
