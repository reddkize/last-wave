# the MakeHuman base body (CC0), shaped, in metres, feet on y=0, facing -z (the game's way round), right hand side +x
import gzip,json,numpy as np,re
R='/home/claude/hg/mpfb2/src/mpfb/data/'
def load():
    V=[];VT=[];F=[];FT=[];G=[];g=''
    for l in open(R+'3dobjs/base.obj'):
        if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '):VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '):g=l[2:].strip()
        elif l.startswith('f '):
            a=[x.split('/') for x in l.split()[1:]];F.append([int(x[0])-1 for x in a]);FT.append([int(x[1])-1 for x in a]);G.append(g)
    return np.array(V),np.array(VT),F,FT,G
def target(V,name,w):
    for l in gzip.open(R+'targets/'+name+'.target.gz','rt'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
def body(shape):
    V,VT,F,FT,G=load()
    for n,w in shape.items():
        if '{}' in n:
            for s in 'lr':target(V,n.format(s),w)
        else:target(V,n,w)
    return V,VT,F,FT,G
MACRO={'macrodetails/caucasian-male-young':1,
 'macrodetails/universal-male-young-averagemuscle-averageweight':.5,'macrodetails/universal-male-young-averagemuscle-minweight':.25,'macrodetails/universal-male-young-maxmuscle-averageweight':.25,
 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.5}
# Sky Shred: early twenties, lean skater, strong straight brows, narrow eyes, soft square jaw
SKY={**MACRO,'torso/measure-hips-circ-decr':.6,'hip/hip-scale-horiz-decr':.5,'torso/measure-waist-circ-decr':.4,'torso/torso-vshape-incr':.5,'torso/measure-hips-circ-decr':.5,'hip/hip-scale-horiz-decr':.5,'torso/torso-vshape-incr':.3,'legs/upperlegs-height-incr':.6,'legs/lowerlegs-height-incr':.6,'head/head-round':.35,'head/head-age-decr':.35,'head/head-fat-incr':.12,'chin/chin-width-incr':.2,'chin/chin-bones-incr':.2,'chin/chin-prominent-incr':.15,'chin/chin-height-decr':.25,'cheek/{}-cheek-bones-incr':.3,
 'nose/nose-scale-horiz-decr':.15,'nose/nose-scale-depth-decr':.3,'nose/nose-scale-vert-decr':.3,'nose/nose-point-up':.25,'nose/nose-hump-decr':.2,'eyes/{}-eye-scale-incr':.9,'eyes/{}-eye-height2-decr':.1,'eyes/{}-eye-eyefold-down':.5,'eyes/{}-eye-trans-out':.1,'eyebrows/eyebrows-trans-down':.35,'eyebrows/eyebrows-angle-down':.5,'eyebrows/eyebrows-trans-forward':.2,
 'mouth/mouth-lowerlip-volume-incr':.4,'mouth/mouth-upperlip-volume-incr':.35,'mouth/mouth-scale-horiz-incr':.1,'mouth/mouth-angles-up':.15,'neck/neck-scale-horiz-decr':.15,'ears/{}-ear-wing-decr':.3,'ears/{}-ear-scale-decr':.2}
def make(shape=SKY,height=2.035):
    V,VT,F,FT,G=body(shape);ids=sorted({i for f,g in zip(F,G) if g=='body' for i in f});lo=V[ids,1].min();hi=V[ids,1].max();s=height/(hi-lo)
    W=V.copy();W[:,1]-=lo;W*=s;W[:,0]*=-1;W[:,2]*=-1 # turned to face -z
    return W,VT,F,FT,G,s
def joints(W,F,G):
    J={}
    for f,g in zip(F,G):
        if g.startswith('joint-'):J.setdefault(g,set()).update(f)
    return {k:W[sorted(v)].mean(0) for k,v in J.items()}
if __name__=='__main__':
    W,VT,F,FT,G,s=make();from collections import Counter
    print(len(W),Counter(G).most_common(12));J=joints(W,F,G);print({k:J[k].round(2).tolist() for k in ['joint-head','joint-neck','joint-r-shoulder','joint-r-elbow','joint-r-hand','joint-r-knee','joint-r-ankle','joint-pelvis','joint-ground'] if k in J})
