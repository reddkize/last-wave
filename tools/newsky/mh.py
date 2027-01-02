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
# Sky Shred: lean skater. Long face, square jaw, strong straight nose, calm eyes under straight brows, easy smile, ears a little out
SKY={**MACRO,'torso/measure-hips-circ-decr':.6,'hip/hip-scale-horiz-decr':.5,'torso/measure-waist-circ-decr':.4,'torso/torso-vshape-incr':.5,'torso/measure-hips-circ-decr':.5,'hip/hip-scale-horiz-decr':.5,'torso/torso-vshape-incr':.3,'legs/upperlegs-height-incr':.6,'legs/lowerlegs-height-incr':.6,'head/head-oval':.25,'head/head-rectangular':.25,'head/head-fat-incr':.08,'chin/chin-width-incr':.35,'chin/chin-bones-incr':.45,'chin/chin-prominent-incr':.25,'chin/chin-height-incr':.15,'cheek/{}-cheek-bones-incr':.35,'cheek/{}-cheek-volume-incr':.25,
 'nose/nose-scale-horiz-incr':.15,'nose/nose-scale-depth-incr':.35,'nose/nose-scale-vert-incr':.20,'nose/nose-hump-incr':.15,'nose/nose-point-width-incr':.25,'eyes/{}-eye-scale-incr':.55,'eyes/{}-eye-height2-decr':.1,'eyes/{}-eye-eyefold-down':.2,'eyes/{}-eye-trans-out':.1,'eyebrows/eyebrows-trans-down':.35,'eyebrows/eyebrows-angle-down':.25,'eyebrows/eyebrows-trans-forward':.2,
 'mouth/mouth-lowerlip-volume-incr':.4,'mouth/mouth-upperlip-volume-incr':.35,'mouth/mouth-scale-horiz-incr':.45,'mouth/mouth-angles-up':1.0,'mouth/mouth-laugh-lines-out':.25,'neck/neck-scale-horiz-decr':.15,'ears/{}-ear-wing-incr':.15}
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
