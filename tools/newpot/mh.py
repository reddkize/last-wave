# the MakeHuman base body (CC0), shaped, in metres, feet on y=0, facing -z (the game's way round), right hand side +x
import gzip,json,numpy as np,re
R='/home/claude/hp/mpfb2/src/mpfb/data/'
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
# Pot: lean and long like a ballplayer. Long oval face, lean cheeks, long straight nose, calm light eyes under strong straight brows, closed mouth with a full lower lip
SKY={**{k:v for k,v in MACRO.items() if 'muscle' not in k or 'proportions' in k},'macrodetails/universal-male-young-averagemuscle-averageweight':.40,'macrodetails/universal-male-young-averagemuscle-minweight':.35,'macrodetails/universal-male-young-maxmuscle-averageweight':.25,
 'torso/measure-hips-circ-decr':.9,'hip/hip-scale-horiz-decr':.8,'torso/measure-waist-circ-decr':.3,'torso/torso-vshape-incr':.6,'legs/upperlegs-height-incr':.85,'legs/lowerlegs-height-incr':.85,
 'arms/{}-upperarm-shoulder-muscle-incr':.35,'arms/{}-upperarm-muscle-incr':.25,'arms/{}-lowerarm-muscle-incr':.2,
 'head/head-oval':.45,'head/head-rectangular':.15,'head/head-fat-decr':.25,'head/head-scale-vert-incr':.12,'chin/chin-width-incr':.10,'chin/chin-bones-incr':.35,'chin/chin-prominent-incr':.30,'chin/chin-height-incr':.30,'cheek/{}-cheek-bones-incr':.40,'cheek/{}-cheek-volume-decr':.35,
 'nose/nose-scale-horiz-decr':.10,'nose/nose-scale-depth-incr':.45,'nose/nose-scale-vert-incr':.45,'nose/nose-hump-incr':.15,'nose/nose-point-width-incr':.10,
 'eyes/{}-eye-scale-incr':.35,'eyes/{}-eye-height2-decr':.25,'eyes/{}-eye-eyefold-down':.35,'eyes/{}-eye-bag-decr':.8,'eyes/{}-eye-bag-in':.4,'eyebrows/eyebrows-trans-down':.45,'eyebrows/eyebrows-angle-down':.1,'eyebrows/eyebrows-trans-forward':.3,
 'mouth/mouth-lowerlip-volume-incr':.6,'mouth/mouth-upperlip-volume-incr':.35,'mouth/mouth-scale-horiz-incr':.10,'mouth/mouth-cupidsbow-incr':.3,
 'neck/measure-neck-height-incr':.5,'neck/neck-scale-horiz-decr':.10,'ears/{}-ear-wing-incr':.20}
def make(shape=SKY,height=2.085):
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
