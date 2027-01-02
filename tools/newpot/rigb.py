# skeleton + skinning for the new body; straightens the arms into the pose the clothes are cut for
from mh import *
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def aa(ax,t):
    ax=np.array(ax)/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def rig(W,F,G):
    r=json.load(open(R+'rigs/standard/rig.game_engine.json'));r=r.get('bones',r);J=joints(W,F,G);w=json.load(open(R+'rigs/standard/weights.game_engine.json'))['weights'];B={}
    def at(e):
        if e.get('strategy')=='CUBE':return J[e['cube_name']]
        if e.get('strategy')=='MEAN':return W[e['vertex_indices']].mean(0)
        if e.get('strategy')=='VERTEX':return W[e['vertex_index']]
        raise Exception(e)
    for k,b in r.items():B[k]=dict(h=at(b['head']),t=at(b['tail']),p=b['parent'])
    names=[];
    def go(p):
        for k in B:
            if (B[k]['p'] or '')==p and k not in names:names.append(k);go(k)
    go('')
    S=np.zeros((len(W),len(names)))
    for k,l in w.items():
        if k in B:
            for i,v in l:S[i,names.index(k)]=v
    S/=np.maximum(S.sum(1,keepdims=True),1e-9);return names,B,S
def pose(W,names,B,S,Rl):
    # Rl: world-space extra rotation per bone, applied about its head, inherited by children
    M={}
    for k in names:
        p=B[k]['p'];PM=M[p] if p else np.eye(4);T=np.eye(4)
        if k in Rl:T[:3,:3]=Rl[k];T[:3,3]=B[k]['h']-Rl[k]@B[k]['h']
        M[k]=PM@T
    A=np.stack([M[k] for k in names]);H=np.c_[W,np.ones(len(W))];P=np.einsum('bij,vj->bvi',A,H)[:,:,:3];V=np.einsum('vb,bvi->vi',S,P)
    nb={k:dict(h=(M[k]@np.r_[B[k]['h'],1])[:3],t=(M[k]@np.r_[B[k]['t'],1])[:3],p=B[k]['p']) for k in names};return V,nb
def bind():
    W,VT,F,FT,G,s=make();names,B,S=rig(W,F,G);Rl={}
    for sd,x in(('r',1),('l',-1)):
        D=np.array([x*.70,-.714,0]);u=B['upperarm_'+sd];f=B['lowerarm_'+sd];hnd=B['hand_'+sd]
        Ru=rot(u['t']-u['h'],D);d2=Ru@(f['t']-f['h']);Rf=rot(d2,D);Rl['upperarm_'+sd]=Ru
        Rl['lowerarm_'+sd]=Ru.T@Rf@Ru
    W2,B2=pose(W,names,B,S,Rl);return W2,VT,F,FT,G,names,B2,S
if __name__=='__main__':
    W,VT,F,FT,G,n,B,S=bind();print(len(n),n);print({k:(B[k]['h'].round(3).tolist(),B[k]['t'].round(3).tolist()) for k in n if k.endswith('_r') and '0' not in k or k in('head','neck_01','spine_01','spine_02','spine_03','pelvis')})
    b=sorted({i for f,g in zip(F,G) if g=='body' for i in f});print('unweighted',(S[b].sum(1)<.9).sum())
