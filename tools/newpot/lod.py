# near, middle and far versions of the finished character, and small files for the game
import bpy,bmesh,numpy as np,json
from scipy.spatial import cKDTree
bpy.ops.wm.read_factory_settings(use_empty=True)
d=np.load('out/sky.npz');J=json.load(open('out/sky.json'));V,N,UV,C,I,W,T=[d[k] for k in('V','N','UV','C','I','W','T')];INK,TK=d['ink'],d['tuck'];nb=len(J['bones'])
R=[dict(pants=.55,tank=.42,skin=.52,hair=.85,beanie=.7,sock_l=.3,sock_r=.3,eye_l=.6,eye_r=.6,bandn=.8,bandal=.8,bandar=.8,hemband=.6),
 dict(pants=.17,tank=.12,skin=.15,hair=.34,beanie=.28,sock_l=.12,sock_r=.12,eye_l=.2,eye_r=.2,lash=.5,bandn=.35,bandal=.35,bandar=.35,hemband=.25,kick_l=.4,kick_r=.4,lace_l=.3,lace_r=.3,sole_l=.3,sole_r=.3,tread_l=.3,tread_r=.3,cargo=.4,flap=.5,brow=.6),
 dict(pants=.06,tank=.045,skin=.05,hair=.13,beanie=.12,sock_l=0,sock_r=0,eye_l=.1,eye_r=.1,lash=0,bandn=.12,bandal=.12,bandar=.12,hemband=.1,kick_l=.18,kick_r=.18,lace_l=0,lace_r=0,sole_l=.12,sole_r=.12,tread_l=.1,tread_r=.1,cargo=.2,flap=.3,rim=.4,brow=.35)]
def one(nm,r):
    a,n=J['parts'][nm];t=T[a//3:(a+n)//3];u=np.unique(t);ix=np.zeros(len(V),int);ix[u]=range(len(u));t=ix[t]
    if r==0:return None
    if r>=.999:return V[u],N[u],UV[u],C[u],I[u],W[u],INK[u],TK[u],t
    key=np.round(V[u],5);q,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();tw=inv[t];ok=(tw[:,0]!=tw[:,1])&(tw[:,1]!=tw[:,2])&(tw[:,0]!=tw[:,2]);tw=tw[ok];t=t[ok]
    m=bpy.data.meshes.new(nm);m.from_pydata([tuple(v) for v in q],[],[tuple(map(int,f)) for f in tw]);
    if len(m.polygons)!=len(tw):print('faces lost',nm)
    uvl=m.uv_layers.new(name='uv');uvl.data.foreach_set('uv',UV[u][t.ravel()].astype('f').ravel());o=bpy.data.objects.new(nm,m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    k=o.modifiers.new('d','DECIMATE');k.ratio=r;k.use_collapse_triangulate=True;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();P=np.array([v.co[:] for v in e.vertices]);L=np.zeros(len(e.loops)*2,'f');e.uv_layers[0].data.foreach_get('uv',L);L=L.reshape(-1,2);F=np.array([p.vertices[:] for p in e.polygons]);lp=np.array([p.loop_start for p in e.polygons])
    cr=F.ravel();lu=L[(lp[:,None]+np.arange(3)).ravel()];k2=np.c_[cr,np.round(lu*8192)];qq,first,iv=np.unique(k2,axis=0,return_index=True,return_inverse=True);tt=iv.ravel().reshape(-1,3);pv=P[cr[first]];uu=lu[first]
    dd,j=cKDTree(V[u]).query(pv,3);w=1/(dd+1e-5);w/=w.sum(1,keepdims=True);s=u[j];nn=(N[s]*w[...,None]).sum(1);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);cc=(C[s]*w[...,None]).sum(1);full=np.zeros((len(pv),nb))
    for a_ in range(3):
        for b in range(4):np.add.at(full,(np.arange(len(pv)),I[s[:,a_],b]),W[s[:,a_],b]*w[:,a_])
    ii=np.argsort(-full,1)[:,:4];ww=np.take_along_axis(full,ii,1);ww/=ww.sum(1,keepdims=True);bpy.data.objects.remove(o);return pv,nn,uu,cc,ii,ww,(INK[s]*w).sum(1),(TK[s]*w).sum(1),tt
for L in range(3):
    acc=[[] for _ in range(9)];o=0;PR_={}
    for nm in J['parts']:
        x=one(nm,R[L].get(nm,1))
        if x is None:continue
        for k in range(8):acc[k].append(x[k])
        acc[8].append(x[8]+o);PR_[nm]=[o,len(x[0]),sum(len(q) for q in acc[8][:-1]),len(x[8])];o+=len(x[0])
    v,n,u,c,i,w,ik,tk=[np.concatenate(a) for a in acc[:8]];t=np.vstack(acc[8]);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(1);assert len(v)<65536
    b=b''.join([v.astype('<f4').tobytes(),np.round(u*65535).clip(0,65535).astype('<u2').tobytes(),np.c_[np.round(n*127),np.zeros(len(n))].astype('i1').tobytes(),np.c_[np.round(c.clip(0,1)*255),np.round(ik.clip(0,1)*255)].astype('u1').tobytes(),wq.astype('u1').tobytes(),i.astype('u1').tobytes(),np.c_[np.round(tk*1000).clip(0,255),np.zeros((len(v),3))].astype('u1').tobytes(),t.astype('<u2').tobytes()])
    json.dump(PR_,open(f'out/parts{L}.json','w'));open(f'out/sky{L}.bin','wb').write(b);J.setdefault('lod',[]).append([len(v),len(t)]);print('lod',L,len(v),'v',len(t),'t',len(b)//1024,'KB')
json.dump(J,open('out/skyl.json','w'))
