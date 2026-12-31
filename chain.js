// ---------- wallet chain (Sky Shred, Niner): steel links hanging from the right hip, belt loop to back pocket ----------
// A real little rope of heavy points that live in the world: it swings, lags and slaps against the leg by itself. Looks only.
// Two draw calls (links and their ink line), and nothing at all for characters far away
const CHAIN=(()=>{const N=18,LEN=.66,PITCH=LEN/(N-1),G=24,DRAG=2.2,A=[.138,.95,-.118],B=[.15,.925,.132]; // the ends, in the resting body
 // the shorts it lies on: height, half width, half depth (the same numbers as the jorts in skins.js), a little proud of the cloth
 const LEG_=[[.3,.152,.156],[.45,.158,.162],[.6,.152,.158],[.78,.13,.142],[.93,.106,.122],[1.02,.09,.1]],PAD=.02,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 let gl=null,gi=null,ml=null,mi=null;
 function kit(){const t=.0068,link=(r,R)=>{const g=new THREE.TorusGeometry(R,r,5,9);g.scale(1,(PITCH/2+t*.9)/R*.92,1);return g};gl=link(t,.0165);gi=link(t+.0042,.0165);
  ml=new THREE.MeshPhongMaterial({color:0x868d9b,emissive:0x14151a,specular:0xffffff,shininess:75});mi=new THREE.MeshBasicMaterial({color:0x17111a,side:THREE.BackSide})}
 function add(o){if(!gl)kit();const m=new THREE.InstancedMesh(gl,ml,N-1),k=new THREE.InstancedMesh(gi,mi,N-1),grp=new THREE.Group();k.instanceMatrix=m.instanceMatrix;for(const q of[m,k]){q.frustumCulled=false;grp.add(q)}m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.g.add(grp);
  o.body.chain=grp;const F=o.body.spec().chain;grp.sim={m,A:F.a||A,B:F.b||B,LEG:F.leg||LEG_,cx:F.cx||(y=>.176-.066*Math.max(0,Math.min(1,(y-.55)/.45))),x:new Float32Array(N*3),v:new Float32Array(N*3),o:new Float32Array(N*3),a:new Float32Array(3),b:new Float32Array(3),d:new Float32Array(N*3),on:false}}
 const T=new Float32Array(3),apply=(m,b,x,y,z)=>{const q=b*16;T[0]=m[q]*x+m[q+4]*y+m[q+8]*z+m[q+12];T[1]=m[q+1]*x+m[q+5]*y+m[q+9]*z+m[q+13];T[2]=m[q+2]*x+m[q+6]*y+m[q+10]*z+m[q+14]};
 // back into the resting body, where the leg is a plain upright shape
 const undo=(m,b,x,y,z)=>{const q=b*16;x-=m[q+12];y-=m[q+13];z-=m[q+14];T[0]=m[q]*x+m[q+1]*y+m[q+2]*z;T[1]=m[q+4]*x+m[q+5]*y+m[q+6]*z;T[2]=m[q+8]*x+m[q+9]*y+m[q+10]*z};
 const oval=(dx,dz,w,d)=>Math.pow(Math.pow(Math.abs(dx)/w,2.35)+Math.pow(Math.abs(dz)/d,2.35),1/2.35);
 const D=V3(),O=V3(),X_=V3(),M=new THREE.Matrix4();
 function step(o,dt){const c=o.body.chain,S=c.sim,A=S.A,B=S.B,LEG=S.LEG,r=o.body.rig,m=r.boneMatrices,g=o.g,P=g.position,k=g.scale.x||1,cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y),I=BODY.ID,HIP=I.hips,TH=I.thighR;
  if(o.body.lod>1||!c.visible&&!c.live){S.on=false;c.children[0].visible=c.children[1].visible=o.body.lod<2;if(o.body.lod>1)return}else c.children[0].visible=c.children[1].visible=true;
  const x=S.x,v=S.v,old=S.o,world=(q,j)=>{q[j]=P.x+(cs*T[0]+sn*T[2])*k;q[j+1]=P.y+T[1]*k;q[j+2]=P.z+(-sn*T[0]+cs*T[2])*k},home=(a,b,d)=>{a-=P.x;b-=P.y;d-=P.z;T[0]=(cs*a-sn*d)/k;T[1]=b/k;T[2]=(sn*a+cs*d)/k};
  const a0=S.a.slice(),b0=S.b.slice();apply(m,HIP,...A);world(S.a,0);apply(m,HIP,...B);world(S.b,0);const far=Math.hypot(S.a[0]-a0[0],S.a[1]-a0[1],S.a[2]-a0[2]);
  if(!S.on||far>1.6){for(let i=0;i<N;i++){const u=i/(N-1),s=Math.sin(u*Math.PI);apply(m,HIP,A[0]+(B[0]-A[0])*u+.15*s,A[1]+(B[1]-A[1])*u-.31*s,A[2]+(B[2]-A[2])*u);world(x,i*3)}v.fill(0);S.on=S.fresh=true;a0.set(S.a);b0.set(S.b)}
  dt=Math.max(dt,1e-4);const n=Math.min(6,Math.max(1,Math.ceil(dt/.0085))),h=Math.min(dt,.05)/n,ax=(S.a[0]-a0[0])/dt,ay=(S.a[1]-a0[1])/dt,az=(S.a[2]-a0[2])/dt,L=PITCH*k,keep=Math.exp(-DRAG*h),E=(N-1)*3;
  for(let e=1;e<=n;e++){const f=e/n;old.set(x);
   for(let i=1;i<N-1;i++){const j=i*3;v[j]=ax+(v[j]-ax)*keep;v[j+1]=ay+(v[j+1]-ay)*keep-G*h;v[j+2]=az+(v[j+2]-az)*keep;const s=Math.hypot(v[j],v[j+1],v[j+2]);if(s>26){const q=26/s;v[j]*=q;v[j+1]*=q;v[j+2]*=q}x[j]+=v[j]*h;x[j+1]+=v[j+1]*h;x[j+2]+=v[j+2]*h}
   for(let d=0;d<3;d++){x[d]=a0[d]+(S.a[d]-a0[d])*f;x[E+d]=b0[d]+(S.b[d]-b0[d])*f}
   for(let it=0;it<9;it++){
    for(let s=0;s<N-1;s++){const i=it&1?N-2-s:s,j=i*3,p=x[j+3]-x[j],q=x[j+4]-x[j+1],w=x[j+5]-x[j+2],l=Math.sqrt(p*p+q*q+w*w)||1e-6;if(l<=L&&l>L*.8)continue;const z=(l-(l>L?L:L*.8))/l,wa=i===0?0:i===N-2?1:.5,wb=1-wa;x[j]+=p*z*wa;x[j+1]+=q*z*wa;x[j+2]+=w*z*wa;x[j+3]-=p*z*wb;x[j+4]-=q*z*wb;x[j+5]-=w*z*wb}
    if(it%3!==2)continue;
    for(let i=1;i<N-1;i++){const j=i*3;home(x[j],x[j+1],x[j+2]);const lx=T[0],ly=T[1],lz=T[2];undo(m,TH,lx,ly,lz);let hit=false;const y=T[1];
     if(y>.4&&y<.9){let t=1;while(t<LEG.length-1&&y>LEG[t][0])t++;const p=LEG[t-1],q=LEG[t],u=Math.max(0,(y-p[0])/(q[0]-p[0])),w=p[1]+(q[1]-p[1])*u+PAD,d=p[2]+(q[2]-p[2])*u+PAD,cx=S.cx(y),dx=Math.max(-.03,T[0]-cx),dz=T[2],s=oval(dx,dz,w,d);
      if(s<1){const z=1/Math.max(s,.08);T[0]=cx+dx*z;T[2]=dz*z;const a=T[0],b=T[2];apply(m,TH,a,y,b);hit=true}}
     if(!hit&&i>1&&i<N-2){undo(m,HIP,lx,ly,lz);const Y=T[1];if(Y>.88&&Y<1.5){const s=oval(T[0],T[2],.262,.186);if(s<1&&Y>.965||s<.78){const z=(Y>.965?1:.78)/Math.max(s,.1),a=T[0]*z,b=T[2]*z;apply(m,HIP,a,Y,b);hit=true}}}
     if(hit){world(x,j);const z=.05;old[j]+=(x[j]-old[j]-(S.a[0]-a0[0])/n)*z;old[j+1]+=(x[j+1]-old[j+1])*z;old[j+2]+=(x[j+2]-old[j+2]-(S.a[2]-a0[2])/n)*z} // rubbing on the cloth
     if(x[j+1]<P.y+.012){x[j+1]=P.y+.012;old[j]+=(x[j]-old[j])*.1;old[j+2]+=(x[j+2]-old[j+2])*.1}}}
   // the links never part: hang the last of the slack from both ends, meeting in the middle
   for(let q=0;q<2;q++)for(let i=1;i<N-1;i++)for(const back of[0,1]){const c=back?N-1-i:i,p=back?c+1:c-1;if(back?c<N/2:c>=N/2)continue;const j=c*3,a=p*3,u=x[j]-x[a],t=x[j+1]-x[a+1],w=x[j+2]-x[a+2],l=Math.sqrt(u*u+t*t+w*w)||1e-6;if(l>L*1.02){const z=L*1.02/l;x[j]=x[a]+u*z;x[j+1]=x[a+1]+t*z;x[j+2]=x[a+2]+w*z}}
   {const j=(N/2-1)*3,p=x[j+3]-x[j],q=x[j+4]-x[j+1],w=x[j+5]-x[j+2],l=Math.sqrt(p*p+q*q+w*w)||1e-6;if(l>L){const z=(l-L)/l;for(let i=1;i<N-1;i++){const e_=i<N/2?i/(N/2-1)*.5:-(N-1-i)/(N/2-1)*.5,a=i*3;x[a]+=p*z*e_;x[a+1]+=q*z*e_;x[a+2]+=w*z*e_}}}
   if(h>1e-5)for(let i=3;i<E;i++)v[i]=(x[i]-old[i])/h}
  // the links: every other one turned a quarter
  apply(m,HIP,1,1,0);const ox=T[0],oy=T[1],oz=T[2];apply(m,HIP,0,1,0);O.set(ox-T[0],oy-T[1],oz-T[2]);
  // what is drawn follows the points at once when anything moves, and eases over tiny shifts of a link when he stands still
  let fast=Math.hypot(ax,ay,az);for(let i=3;i<E;i+=3)fast=Math.max(fast,Math.hypot(v[i]-ax,v[i+2]-az));const e_=S.fresh?1:1-Math.exp(-dt*(9+260*Math.max(0,fast-.3))),d=S.d;S.fresh=false;
  for(let i=0;i<N;i++){const j=i*3;home(x[j],x[j+1],x[j+2]);for(let q=0;q<3;q++)d[j+q]+=(T[q]-d[j+q])*e_}
  let px=d[0],py=d[1],pz=d[2];
  for(let i=0;i<N-1;i++){const j=i*3+3;T[0]=d[j];T[1]=d[j+1];T[2]=d[j+2];D.set(T[0]-px,T[1]-py,T[2]-pz).normalize();X_.copy(O).addScaledVector(D,-O.dot(D));if(X_.lengthSq()<.01)X_.set(-D.y,D.x,0);X_.normalize();const Z=va.crossVectors(X_,D),s=i===0||i===N-2?1.3:1;
   if(i&1)M.makeBasis(X_,D,Z);else{X_.negate();M.makeBasis(Z,D,X_)}M.scale(vb.set(s,1,s));M.setPosition((px+T[0])/2,(py+T[1])/2,(pz+T[2])/2);S.m.setMatrixAt(i,M);px=T[0];py=T[1];pz=T[2]}
  S.m.instanceMatrix.needsUpdate=true}
 const va=V3(),vb=V3();
 return{add,step}})();
