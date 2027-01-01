// ---------- neck chain (DeBandit): the same links, weight and swing as the wallet chain in chain.js, in gold, in a closed loop round the neck with a heavy medallion ----------
// It is held only at the nape. From there it lies over the shoulders and down the chest on his real shape (a small distance map of his torso, made once), so it slides, lags, bounces and slaps by itself. Looks only.
const NECK=(()=>{const N=27,PITCH=.66/17,G=24,DRAG=2.2,MID=(N-1)/2,Q=N,DROP=.081,PAD=.0135,PADQ=.017,V3=(x,y,z)=>new THREE.Vector3(x,y,z),A=[.0194,1.7,.13],B=[-.0194,1.7,.13];
 const W=new Float32Array(N+1).fill(1);W[0]=W[N-1]=0;W[MID]=.45;W[Q]=.16; // how easily each point is pushed: the medallion is the heavy one
 let gl=null,gi=null,ml=null,mi=null,mg=null,mk=null,mm=null,rest=null;
 // ----- the distance map: metres from the surface of neck, shirt and head, in the resting body, right half only (he is the same on both sides)
 const H=.03,X0=0,Y0=1.26,Z0=-.36,NX=12,NY=29,NZ=21;let map=null;
 function bake(list){const use=list.filter(q=>q.f&&(q.pid===1||q.pid===5));map=new Float32Array(NX*NY*NZ);let i=0;for(let z=0;z<NZ;z++)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){let d=9;const px=X0+x*H,py=Y0+y*H,pz=Z0+z*H;for(const q of use)d=Math.min(d,q.f(px,py-(q.dy||0),pz));map[i++]=d}}
 const cl=(v,n)=>v<0?0:v>n?n:v;
 function dist(x,y,z){x=cl((Math.abs(x)-X0)/H,NX-1.001);y=cl((y-Y0)/H,NY-1.001);z=cl((z-Z0)/H,NZ-1.001);const a=x|0,b=y|0,c=z|0,u=x-a,v=y-b,w=z-c,i=(c*NY+b)*NX+a,j=i+NX,k=i+NX*NY,l=k+NX,m=map;
  return((m[i]*(1-u)+m[i+1]*u)*(1-v)+(m[j]*(1-u)+m[j+1]*u)*v)*(1-w)+((m[k]*(1-u)+m[k+1]*u)*(1-v)+(m[l]*(1-u)+m[l+1]*u)*v)*w}
 const g3=new Float32Array(3);function grad(x,y,z){const e=.012,a=dist(x+e,y,z)-dist(x-e,y,z),b=dist(x,y+e,z)-dist(x,y-e,z),c=dist(x,y,z+e)-dist(x,y,z-e),l=Math.hypot(a,b,c)||1;g3[0]=a/l;g3[1]=b/l;g3[2]=c/l}
 // ----- shapes
 const merge=L=>{const o={position:[],normal:[],color:[]},c=new THREE.Color();for(const[g0,col]of L){const g=g0.index?g0.toNonIndexed():g0;c.setHex(col);o.position.push(...g.attributes.position.array);o.normal.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)o.color.push(c.r,c.g,c.b)}const g=new THREE.BufferGeometry();for(const k in o)g.setAttribute(k,new THREE.Float32BufferAttribute(o[k],3));return g};
 function medal(){const AU=0xe0a52e,HI=0xf6cf62,DK=0x472604,RU=0xc01a22,L=[],add=(g,c)=>L.push([g,c]),turn=(p,c,n=36)=>{const g=new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(r,z)),n);g.rotateX(-Math.PI/2);add(g,c)}; // front is -z
  turn([[.0001,.008],[.057,.008],[.0635,.004],[.065,0],[.0635,-.005],[.0605,-.0085],[.0505,-.0085],[.0475,-.0035]].map(([r,z])=>[r,-z]),AU);turn([[.0475,.0035],[.0001,.0035]],DK);
  {const g=new THREE.TorusGeometry(.046,.0018,5,36);g.translate(0,0,-.0042);add(g,HI)}
  for(let i=0;i<28;i++){if(i%7===0)continue;const a=i/28*Math.PI*2,g=new THREE.SphereGeometry(.0042,6,4);g.translate(Math.sin(a)*.0555,Math.cos(a)*.0555,-.0092);add(g,HI)}
  for(let i=0;i<4;i++){const a=i*Math.PI/2,g=new THREE.SphereGeometry(.0068,8,5);g.scale(1,1,.8);g.translate(Math.sin(a)*.0555,Math.cos(a)*.0555,-.0098);add(g,RU)}
  // the S with a bar through it, standing proud of the face
  {const P=[[.0165,.0155],[.0095,.0235],[-.005,.0245],[-.0165,.0165],[-.0125,.0055],[0,0],[.0125,-.0055],[.0165,-.0165],[.005,-.0245],[-.0095,-.0235],[-.0165,-.0155]].map(([x,y])=>V3(-x,y,0)),g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),30,.0056,6,false);g.scale(1,1,.85);g.translate(0,0,-.0058);add(g,HI);
   for(const q of[P[0],P[P.length-1]]){const e=new THREE.SphereGeometry(.0056,6,5);e.scale(1,1,.85);e.translate(q.x,q.y,-.0058);add(e,HI)}for(const s of[-1,1]){const b=new THREE.BoxGeometry(.0068,.0125,.0075);b.translate(0,s*.0325,-.0058);add(b,HI)}}
  {const g=new THREE.TorusGeometry(.0115,.0042,6,12);g.rotateY(Math.PI/2);g.translate(0,.0725,0);add(g,AU)}return merge(L)}
 function kit(){const t=.0068,link=(r,R)=>{const g=new THREE.TorusGeometry(R,r,5,9);g.scale(1,(PITCH/2+t*.9)/R*.92,1);return g};gl=link(t,.0165);gi=link(t+.0042,.0165);
  ml=new THREE.MeshPhongMaterial({color:0xd99a22,emissive:0x3a2004,specular:0xfff0b8,shininess:75});mi=new THREE.MeshBasicMaterial({color:0x17111a,side:THREE.BackSide});mm=new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x241402,specular:0x33260e,shininess:30});
  mg=medal();const c=new THREE.CylinderGeometry(.0695,.0695,.0245,30),b=new THREE.TorusGeometry(.0115,.0082,6,12);c.rotateX(Math.PI/2);c.translate(0,0,-.0015);b.rotateY(Math.PI/2);b.translate(0,.0725,0);mk=merge([[c,0],[b,0]])}
 const T=new Float32Array(3),apply=(m,b,x,y,z)=>{const q=b*16;T[0]=m[q]*x+m[q+4]*y+m[q+8]*z+m[q+12];T[1]=m[q+1]*x+m[q+5]*y+m[q+9]*z+m[q+13];T[2]=m[q+2]*x+m[q+6]*y+m[q+10]*z+m[q+14]},turnv=(m,b,x,y,z)=>{const q=b*16;T[0]=m[q]*x+m[q+4]*y+m[q+8]*z;T[1]=m[q+1]*x+m[q+5]*y+m[q+9]*z;T[2]=m[q+2]*x+m[q+6]*y+m[q+10]*z};
 const undo=(m,b,x,y,z)=>{const q=b*16;x-=m[q+12];y-=m[q+13];z-=m[q+14];T[0]=m[q]*x+m[q+1]*y+m[q+2]*z;T[1]=m[q+4]*x+m[q+5]*y+m[q+6]*z;T[2]=m[q+8]*x+m[q+9]*y+m[q+10]*z};
 const fresh=()=>({x:new Float32Array(N*3+3),v:new Float32Array(N*3+3),o:new Float32Array(N*3+3),d:new Float32Array(N*3+3),a:new Float32Array(3),b:new Float32Array(3),on:false});
 // pull two points to `L` apart (shorter is allowed down to `lo`)
 const tie=(x,i,k,L,lo)=>{const j=i*3,n=k*3,p=x[n]-x[j],q=x[n+1]-x[j+1],w=x[n+2]-x[j+2],l=Math.sqrt(p*p+q*q+w*w)||1e-6;if(l<=L&&l>=lo)return;const s=W[i]+W[k];if(!s)return;const z=(l-(l>L?L:lo))/l/s,a=z*W[i],b=z*W[k];x[j]+=p*a;x[j+1]+=q*a;x[j+2]+=w*a;x[n]-=p*b;x[n+1]-=q*b;x[n+2]-=w*b};
 // one frame of swinging. F: where he stands {x,y,z,cos,sin,width,height}, m: his bones, c: the chest
 function swing(S,F,m,c,dt){const x=S.x,v=S.v,old=S.o,world=(q,j)=>{const a=T[0]*F.k,d=T[2]*F.k;q[j]=F.x+F.c*a+F.s*d;q[j+1]=F.y+T[1]*F.h;q[j+2]=F.z-F.s*a+F.c*d},home=(a,b,d)=>{a-=F.x;d-=F.z;T[0]=(F.c*a-F.s*d)/F.k;T[1]=(b-F.y)/F.h;T[2]=(F.s*a+F.c*d)/F.k};
  const a0=S.a.slice(),b0=S.b.slice();apply(m,c,...A);world(S.a,0);apply(m,c,...B);world(S.b,0);const far=Math.hypot(S.a[0]-a0[0],S.a[1]-a0[1],S.a[2]-a0[2]);
  if(!S.on||far>1.6){for(let i=0;i<=N;i++){apply(m,c,rest[i*3],rest[i*3+1],rest[i*3+2]);world(x,i*3)}v.fill(0);S.on=S.fresh=true;a0.set(S.a);b0.set(S.b)}
  dt=Math.max(dt,1e-4);const n=Math.min(6,Math.max(1,Math.ceil(dt/.0085))),h=Math.min(dt,.05)/n,ax=(S.a[0]-a0[0])/dt,ay=(S.a[1]-a0[1])/dt,az=(S.a[2]-a0[2])/dt,L=PITCH*F.k,LQ=DROP*F.k,keep=Math.exp(-DRAG*h),E=(N-1)*3;S.ax=ax;S.az=az;
  for(let e=1;e<=n;e++){const f=e/n;old.set(x);
   for(let i=1;i<=N;i++){if(i===N-1)continue;const j=i*3;v[j]=ax+(v[j]-ax)*keep;v[j+1]=ay+(v[j+1]-ay)*keep-G*h;v[j+2]=az+(v[j+2]-az)*keep;const s=Math.hypot(v[j],v[j+1],v[j+2]);if(s>26){const q=26/s;v[j]*=q;v[j+1]*=q;v[j+2]*=q}x[j]+=v[j]*h;x[j+1]+=v[j+1]*h;x[j+2]+=v[j+2]*h}
   for(let d=0;d<3;d++){x[d]=a0[d]+(S.a[d]-a0[d])*f;x[E+d]=b0[d]+(S.b[d]-b0[d])*f}
   for(let it=0;it<12;it++){
    for(let s=0;s<N-1;s++){const i=it&1?N-2-s:s;tie(x,i,i+1,L,L*.8)}tie(x,MID,Q,LQ,LQ);
    if(it%3!==2)continue;
    for(let i=1;i<=N;i++){if(i===N-1)continue;const j=i*3;home(x[j],x[j+1],x[j+2]);undo(m,c,T[0],T[1],T[2]);let X=T[0],Y=T[1],Z=T[2],hit=false,moved=false;
     // it can fly up in a flip, but never further than this from where it rests: it stays round his neck
     {const k=i===Q?MID:i,u=Math.sin(k/(N-1)*Math.PI),R=.05+.14*u,r=i*3,p=X-rest[r],q=Math.min(Y-rest[r+1],.03+.07*u),w=Z-rest[r+2],l=Math.sqrt(p*p+q*q+w*w);if(l>R||q<Y-rest[r+1]){const s=l>R?R/l:1;X=rest[r]+p*s;Y=rest[r+1]+q*s;Z=rest[r+2]+w*s;moved=true}}
     const pad=i===Q?PADQ:PAD,d=dist(X,Y,Z);if(d<pad){grad(X,Y,Z);const s=Math.min(.05,pad-d);X+=g3[0]*s;Y+=g3[1]*s;Z+=g3[2]*s;hit=true}
     if(hit||moved){apply(m,c,X,Y,Z);world(x,j);const z=hit?.05:0;old[j]+=(x[j]-old[j]-(S.a[0]-a0[0])/n)*z;old[j+1]+=(x[j+1]-old[j+1])*z;old[j+2]+=(x[j+2]-old[j+2]-(S.a[2]-a0[2])/n)*z}}}
   if(h>1e-5)for(let i=3;i<N*3+3;i++)v[i]=(x[i]-old[i])/h}
  return home}
 // how it lies when he stands still: let it fall onto the resting body once
 function settle(){const S=fresh(),I=new Float32Array(16);I[0]=I[5]=I[10]=I[15]=1;rest=new Float32Array(N*3+3);for(let i=0;i<N;i++){const a=i/(N-1)*Math.PI*2;rest[i*3]=Math.sin(a)*.17;rest[i*3+1]=1.72-.12*(1-Math.cos(a))/2;rest[i*3+2]=.13*Math.cos(a)-.11*(1-Math.cos(a))/2}rest[Q*3+1]=rest[MID*3+1]-.06;rest[Q*3+2]=-.27;
  const F={x:0,y:0,z:0,c:1,s:0,k:1,h:1};for(let i=0;i<150;i++){swing(S,F,I,0,.033);if(i%5===4)rest.set(S.x)}for(let i=0;i<N;i++){const j=i*3,k=(N-1-i)*3;S.d[j]=(S.x[j]-S.x[k])/2;S.d[j+1]=(S.x[j+1]+S.x[k+1])/2;S.d[j+2]=(S.x[j+2]+S.x[k+2])/2}S.d.set([0,S.x[Q*3+1],S.x[Q*3+2]],Q*3);rest.set(S.d)}
 function add(o){if(!gl)kit();if(!map){bake(o.body.spec().skin);settle()}const m=new THREE.InstancedMesh(gl,ml,N),k=new THREE.InstancedMesh(gi,mi,N),p=new THREE.Mesh(mg,mm),e=new THREE.Mesh(mk,mi),grp=new THREE.Group();k.instanceMatrix=m.instanceMatrix;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);p.matrixAutoUpdate=e.matrixAutoUpdate=false;e.matrix=p.matrix;
  for(const q of[m,k,p,e]){q.frustumCulled=false;grp.add(q)}o.g.add(grp);o.body.neck=grp;grp.sim=Object.assign(fresh(),{m,p,e})}
 const D=V3(),O=V3(),X_=V3(),Z_=V3(),vb=V3(),M=new THREE.Matrix4(),F={};
 function step(o,dt){const S=o.body.neck.sim,m=o.body.rig.boneMatrices,g=o.g,c=BODY.ID.chest,d=S.d,ry=g.rotation.y;F.x=g.position.x;F.y=g.position.y;F.z=g.position.z;F.c=Math.cos(ry);F.s=Math.sin(ry);F.k=g.scale.x||1;F.h=g.scale.y||1;
  if(o.body.lod>1||!o.body.neck.visible){S.on=false;for(let i=0;i<=N;i++){apply(m,c,rest[i*3],rest[i*3+1],rest[i*3+2]);d.set(T,i*3)}} // far away it just sits on him
  else{const home=swing(S,F,m,c,dt),x=S.x,v=S.v;let fast=Math.hypot(S.ax,S.az);for(let i=3;i<N*3+3;i+=3)fast=Math.max(fast,Math.hypot(v[i]-S.ax,v[i+2]-S.az));const e=S.fresh?1:1-Math.exp(-dt*(9+260*Math.max(0,fast-.3)));S.fresh=false;
   for(let i=0;i<=N;i++){const j=i*3;home(x[j],x[j+1],x[j+2]);for(let q=0;q<3;q++)d[j+q]+=(T[q]-d[j+q])*e}}
  // the links: every other one turned a quarter, the rest lying flat on him; the last one closes the loop at the nape
  for(let i=0;i<N;i++){const j=i*3,n=(i+1)%N*3,x=(d[j]+d[n])/2,y=(d[j+1]+d[n+1])/2,z=(d[j+2]+d[n+2])/2;D.set(d[n]-d[j],d[n+1]-d[j+1],d[n+2]-d[j+2]).normalize();undo(m,c,x,y,z);grad(T[0],T[1],T[2]);turnv(m,c,g3[0],g3[1],g3[2]);O.set(T[0],T[1],T[2]);
   Z_.copy(O).addScaledVector(D,-O.dot(D));if(Z_.lengthSq()<.01)Z_.set(-D.y,D.x,0);Z_.normalize();X_.crossVectors(D,Z_);if(i&1)M.makeBasis(X_,D,Z_);else{X_.negate();M.makeBasis(Z_,D,X_)}M.setPosition(x,y,z);S.m.setMatrixAt(i,M)}
  S.m.instanceMatrix.needsUpdate=true;
  // the medallion hangs from the lowest link and faces the way the chain does there
  {const q=Q*3,a=(MID-2)*3,b=(MID+2)*3,t=MID*3;D.set(d[t]-d[q],d[t+1]-d[q+1],d[t+2]-d[q+2]).normalize();X_.set(d[a]-d[b],d[a+1]-d[b+1],d[a+2]-d[b+2]);X_.addScaledVector(D,-X_.dot(D));if(X_.lengthSq()<1e-6)X_.set(1,0,0);X_.normalize();Z_.crossVectors(X_,D);S.p.matrix.makeBasis(X_,D,Z_).setPosition(d[q],d[q+1],d[q+2]);S.p.matrixWorldNeedsUpdate=S.e.matrixWorldNeedsUpdate=true;if(S.e2)for(const q_ of S.e2)q_.matrixWorldNeedsUpdate=true}}
 // Jacked Ya: a soft golden light on every link and on the medallion
 function glow(o){const n=o.body.neck,gm=new THREE.MeshBasicMaterial({color:0xffb800,transparent:true,opacity:0,depthWrite:false}),cm=new THREE.MeshBasicMaterial({color:0xffa418,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}),grp=new THREE.Group(),ball=(r,mat)=>{const q=new THREE.InstancedMesh(new THREE.SphereGeometry(r,8,6),mat,N);q.instanceMatrix=n.sim.m.instanceMatrix;q.frustumCulled=false;grp.add(q);const p=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),mat);p.geometry.scale(.066+r,.066+r,.012+r*.6);p.matrixAutoUpdate=false;p.matrix=n.sim.p.matrix;p.frustumCulled=false;grp.add(p);n.sim.e2=(n.sim.e2||[]).concat(p);return q};
  grp.halo=ball(.042,gm);ball(.024,cm);grp.visible=false;n.add(grp);return grp}
 return{add,step,glow}})();
