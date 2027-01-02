# patterns cut flat, sewn round the body and draped by Blender's cloth solver
import numpy as np,sys,json,time
from scipy.spatial import Delaunay
from shapely.geometry import Polygon,Point
from shapely import contains_xy
import bpy
from mh import *
def resample(P,h):
    # polygon corners -> points every h along it; returns points and, for each, (edge, t)
    out=[];tag=[]
    for i in range(len(P)):
        a=np.array(P[i]);b=np.array(P[(i+1)%len(P)]);n=max(1,int(round(np.linalg.norm(b-a)/h)))
        for k in range(n):out.append(a+(b-a)*k/n);tag.append((i,k/n))
    return np.array(out),tag
def panel(P,h):
    B,tag=resample(P,h);poly=Polygon(B);x0,y0,x1,y1=poly.bounds;pts=[];j=0;y=y0
    inner=poly.buffer(-h*.62)
    while y<y1:
        x=x0+(j%2)*h/2
        while x<x1:
            if inner.contains(Point(x,y)):pts.append((x,y))
            x+=h
        y+=h*.866;j+=1
    A=np.vstack([B,np.array(pts)]);T=Delaunay(A).simplices;c=A[T].mean(1);ok=contains_xy(poly.buffer(1e-6),c[:,0],c[:,1]);T=T[ok]
    a=A[T];u=a[:,1]-a[:,0];v=a[:,2]-a[:,0];area=u[:,0]*v[:,1]-u[:,1]*v[:,0];T[area<0]=T[area<0][:,[0,2,1]];T=T[np.abs(area)>1e-9]
    return A,T,tag,len(B)
tob=lambda p:np.stack([p[:,0],-p[:,2],p[:,1]],1) # game -> blender
tog=lambda p:np.stack([p[:,0],p[:,2],-p[:,1]],1)
def obj(name,V,F,E=()):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(map(float,v)) for v in V],[tuple(map(int,e)) for e in E],[tuple(map(int,f)) for f in F]);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def collider(name,V,F,thick=.004,fr=8):
    o=obj(name,tob(V),F);bpy.context.view_layer.objects.active=o;o.modifiers.new('c','COLLISION');c=o.collision;c.thickness_outer=thick;c.thickness_inner=.05;c.cloth_friction=fr;c.damping=.3;return o
def sew(name,A,T,nb,seamedge,zf,zb,frames,colliders,cfg,pin=None,Ab=None,start3=None):
    """front and back panels (same mesh unless Ab), joined along the boundary points where seamedge(edge,t) is true"""
    n=len(A);Z=np.zeros(n)
    f=np.stack([A[:,0],A[:,1],zf(A)],1);b=np.stack([A[:,0],A[:,1],zb(A)],1)
    V=np.vstack([f,b]);Ff=T[:,[0,2,1]];Fb=T+n;F=np.vstack([Ff,Fb]);E=[(i,i+n) for i in seamedge]
    o=obj(name,tob(V),F,E);bpy.context.view_layer.objects.active=o;o.select_set(True)
    if pin is not None:
        g=o.vertex_groups.new(name='pin')
        for i,w in pin.items():g.add([i],w,'REPLACE')
    m=o.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=cfg.get('q',8);s.mass=cfg.get('mass',.2);s.tension_stiffness=s.compression_stiffness=cfg.get('ten',25);s.shear_stiffness=cfg.get('shear',12);s.bending_model='ANGULAR';s.bending_stiffness=cfg.get('bend',.3);s.tension_damping=s.compression_damping=10;s.shear_damping=8;s.bending_damping=.5;s.air_damping=1.5
    s.use_sewing_springs=True;s.sewing_force_max=cfg.get('sew',8)
    s.shrink_min=cfg.get('shrink',0)
    if pin is not None:s.vertex_group_mass='pin';s.pin_stiffness=1
    c=m.collision_settings;c.use_collision=True;c.distance_min=cfg.get('dist',.004);c.collision_quality=cfg.get('cq',4);c.use_self_collision=True;c.self_distance_min=cfg.get('self',.003);c.self_friction=4
    m.point_cache.frame_start=1;m.point_cache.frame_end=frames
    sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=frames;t0=time.time()
    for k in range(1,frames+1):
        sc.frame_set(k)
        if cfg.get('ramp') and k==cfg['ramp'][0]:pass
    dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();R=np.array([v.co[:] for v in me.vertices]);print(name,len(V),'verts',frames,'frames',round(time.time()-t0),'s',flush=True)
    R=tog(R);gap=np.linalg.norm(R[[i for i in seamedge]]-R[[i+n for i in seamedge]],axis=1);print('  seam gap max',gap.max().round(4),'mean',gap.mean().round(4))
    # close the seams
    for i in seamedge:
        m_=(R[i]+R[i+n])/2;R[i]=R[i+n]=m_
    bpy.data.objects.remove(o);return R,F,n
