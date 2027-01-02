// ---------- one skeleton for everybody: smooth bodies on 19 bones, driven by the game's own movement ----------
// A character is one skinned mesh plus a thin outline. Looks only: rules, speeds and hit boxes for raiders never read any of this.
const BODY=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
// ---------- shapes, as distances to a surface ----------
const mid=(u,v,k)=>[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k,u[2]+(v[2]-u[2])*k];
function cone(a,b,ra,rb){const ax=a[0],ay=a[1],az=a[2],bx=b[0]-ax,by=b[1]-ay,bz=b[2]-az,l2=bx*bx+by*by+bz*bz||1e-9,dr=rb-ra;return(x,y,z)=>{const px=x-ax,py=y-ay,pz=z-az,t=clamp((px*bx+py*by+pz*bz)/l2,0,1);return len(px-bx*t,py-by*t,pz-bz*t)-(ra+dr*t)}}
function oval(c,r){const[cx,cy,cz]=c,[rx,ry,rz]=r;return(x,y,z)=>{const px=(x-cx)/rx,py=(y-cy)/ry,pz=(z-cz)/rz,k0=len(px,py,pz),k1=len(px/rx,py/ry,pz/rz);return k0*(k0-1)/(k1||1e-9)}}
function block(c,h,r){return(x,y,z)=>{const qx=Math.abs(x-c[0])-h[0]+r,qy=Math.abs(y-c[1])-h[1]+r,qz=Math.abs(z-c[2])-h[2]+r;return len(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r}}
const join=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++){const e=f[i](x,y,z),h=clamp(.5+.5*(e-d)/k,0,1);d=e+(d-e)*h-k*h*(1-h)}return d};
const cut=(f,g)=>(x,y,z)=>Math.max(f(x,y,z),-g(x,y,z)),carve=(k,f,g)=>(x,y,z)=>{const a=f(x,y,z),b=-g(x,y,z),h=clamp(.5-.5*(a-b)/k,0,1);return a+(b-a)*h+k*h*(1-h)};
// a body turned from a list of [height, radius], flattened front to back, cut flat at both ends
function turned(prof,sq,cx=0,cz=0){const n=prof.length;return(x,y,z)=>{let i=1;while(i<n-1&&y>prof[i][0])i++;const a=prof[i-1],b=prof[i],t=smooth((y-a[0])/(b[0]-a[0])),r=a[1]+(b[1]-a[1])*t,q=len(x-cx,0,(z-cz)/sq);
  const d=(q-r)*(sq+(1-sq)*Math.abs(x-cx)/(q||1)),e=Math.max(prof[0][0]-y,y-prof[n-1][0]);return Math.max(d,e)}}
const wrinkle=(f,amp,g)=>(x,y,z)=>{const d=f(x,y,z);return d>.05||d<-.05?d:d-amp*g(x,y,z)};
// ---------- smooth surface from a shape (surface nets, skipping space the surface cannot reach) ----------
const C8=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],vv=new Float32Array(8);
function* mesh(f,lo,hi,s){const nx=Math.ceil((hi[0]-lo[0])/s)+2,ny=Math.ceil((hi[1]-lo[1])/s)+2,nz=Math.ceil((hi[2]-lo[2])/s)+2,val=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k),B=4,R=s*B*.87*1.25+.03;
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B){yield;for(let i=0;i<nx;i+=B){const c=f(lo[0]+(i+1.5)*s,lo[1]+(j+1.5)*s,lo[2]+(k+1.5)*s),far=Math.abs(c)>R;
  for(let c2=k;c2<Math.min(nz,k+B);c2++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)val[id(a,b,c2)]=far?c:f(lo[0]+a*s,lo[1]+b*s,lo[2]+c2*s)}}
 const at=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],ao=[],idx=[],E=s*.45;
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++){if(!(j&3))yield;for(let i=0;i<nx-1;i++){const o=id(i,j,k);let m=0;for(let c=0;c<8;c++){vv[c]=val[o+C8[c][0]+nx*(C8[c][1]+ny*C8[c][2])];if(vv[c]<0)m|=1<<c}
  if(!m||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of ED){if((vv[a]<0)===(vv[b]<0))continue;const t=vv[a]/(vv[a]-vv[b]),p=C8[a],q=C8[b];x+=p[0]+(q[0]-p[0])*t;y+=p[1]+(q[1]-p[1])*t;z+=p[2]+(q[2]-p[2])*t;n++}
  x=lo[0]+(i+x/n)*s;y=lo[1]+(j+y/n)*s;z=lo[2]+(k+z/n)*s;
  let gx=f(x+E,y,z)-f(x-E,y,z),gy=f(x,y+E,z)-f(x,y-E,z),gz=f(x,y,z+E)-f(x,y,z-E),l=len(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
  // settle the point onto the true surface, so a coarse grid still gives the right silhouette
  const d=clamp(f(x,y,z),-s*.4,s*.4);x-=gx*d;y-=gy*d;z-=gz*d;
  at[o]=pos.length/3;pos.push(x,y,z);nor.push(gx,gy,gz);ao.push(clamp(.42+.58*f(x+gx*.07,y+gy*.07,z+gz*.07)/.07,.42,1))}}
 const tri=(a,b,c)=>{a*=3;b*=3;c*=3;const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],wx=pos[c]-pos[a],wy=pos[c+1]-pos[a+1],wz=pos[c+2]-pos[a+2];
  const s_=(uy*wz-uz*wy)*(nor[a]+nor[b]+nor[c])+(uz*wx-ux*wz)*(nor[a+1]+nor[b+1]+nor[c+1])+(ux*wy-uy*wx)*(nor[a+2]+nor[b+2]+nor[c+2]);if(s_<0)idx.push(a/3,c/3,b/3);else idx.push(a/3,b/3,c/3)};
 const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;tri(a,b,c);tri(a,c,d)};
 for(let k=1;k<nz-1;k++){yield;for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k),a=val[o]<0,Y=nx,Z=nx*ny;
  if(a!==(val[o+1]<0))quad(at[o-Y-Z],at[o-Z],at[o],at[o-Y]);if(a!==(val[o+Y]<0))quad(at[o-1-Z],at[o-Z],at[o],at[o-1]);if(a!==(val[o+Z]<0))quad(at[o-1-Y],at[o-Y],at[o],at[o-1])}}
 return{pos,nor,ao,idx}}
// ---------- skeleton, bind pose: feet at 0, front is -z, arms held out and down ----------
const J={hips:[0,1.07,0],spine:[0,1.23,0],chest:[0,1.42,0],neck:[0,1.69,0],head:[0,1.79,0],top:[0,2.07,0]},ARM=[.62,-.785,0],UPPER=.35,FORE=.32,THIGH=.52,SHIN=.47;
for(const[s,sx]of[['R',1],['L',-1]]){J['clav'+s]=[sx*.07,1.6,0];J['uarm'+s]=[sx*.245,1.61,0];const e=[sx*(.245+ARM[0]*UPPER),1.61+ARM[1]*UPPER,0],w=[e[0]+sx*ARM[0]*FORE,e[1]+ARM[1]*FORE,0];J['farm'+s]=e;J['hand'+s]=w;J['tip'+s]=[w[0]+sx*ARM[0]*.11,w[1]+ARM[1]*.11,0];
 J['thigh'+s]=[sx*.13,1.07,0];J['shin'+s]=[sx*.135,.55,0];J['foot'+s]=[sx*.14,.08,0];J['toe'+s]=[sx*.14,.05,-.18]}
const TREE={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',clavR:'chest',uarmR:'clavR',farmR:'uarmR',handR:'farmR',clavL:'chest',uarmL:'clavL',farmL:'uarmL',handL:'farmL',thighR:'hips',shinR:'thighR',footR:'shinR',thighL:'hips',shinL:'thighL',footL:'shinL'};
const NAMES=Object.keys(TREE),N=NAMES.length,ID=Object.fromEntries(NAMES.map((n,i)=>[n,i])),PAR=NAMES.map(n=>TREE[n]?ID[TREE[n]]:-1),END={hips:'spine',spine:'chest',chest:'neck',neck:'head',head:'top'};
for(const s of'RL')Object.assign(END,{['clav'+s]:'uarm'+s,['uarm'+s]:'farm'+s,['farm'+s]:'hand'+s,['hand'+s]:'tip'+s,['thigh'+s]:'shin'+s,['shin'+s]:'foot'+s,['foot'+s]:'toe'+s});
const REST=NAMES.map(n=>V3(...J[n])),OFF=NAMES.map((n,i)=>PAR[i]<0?REST[i].clone():REST[i].clone().sub(REST[PAR[i]]));
// ---------- collecting a character into one mesh ----------
const segs=Object.fromEntries(NAMES.map(n=>{const a=J[n],b=J[END[n]];return[n,cone(a,b,0,0)]}));
class Bag{constructor(){this.p=[];this.n=[];this.c=[];this.x=[];this.si=[];this.sw=[];this.idx=[];this.line=[]}
 get count(){return this.p.length/3}
 vert(x,y,z,nx,ny,nz,col,shade,glow,pid,w){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(col.r,col.g,col.b);this.x.push(shade,glow,pid);for(let k=0;k<4;k++){this.si.push(w[k]?w[k][0]:0);this.sw.push(w[k]?w[k][1]:0)}}
 tris(list,base,line){for(const i of list){this.idx.push(i+base);if(line)this.line.push(i+base)}}}
const near=(x,y,z,bones,soft,even)=>{const d=bones.map(b=>segs[b](x,y,z)),m=Math.min(...d),w=d.map((v,k)=>[ID[bones[k]],Math.exp(-(v-m)/soft)]).filter(a=>a[1]>(even?0:.01)).sort((a,b)=>b[1]-a[1]).map((a,i,l)=>even&&l[4]?[a[0],a[1]-l[4][1]]:a).slice(0,4),t=w.reduce((a,b)=>a+b[1],0);w.forEach(a=>a[1]/=t);return w};
// bones for a point of a smooth piece. Trousers hand over to the hips below the belt, so a waistband stays level whatever the legs do
const hold=(q,x,y,z)=>{const w=near(x,y,z,q.bones,q.soft||.04);if(q.pid!==6&&q.pid!==12)return w;const t=smooth((y-.97)/.1);if(t<=0)return w;const o=[[ID.hips,t]];for(const[b,k]of w)if(b===ID.hips)o[0][1]+=k*(1-t);else if(k*(1-t)>.004)o.push([b,k*(1-t)]);return o.slice(0,4)};
const K=new THREE.Color();
// a smooth piece: f, bounds, cell size, bones, colour, and options {soft, pid, line, glow}
function* skinPiece(bag,q,res){const s=q.s*res,f=res>3?(x,y,z)=>q.f(x,y,z)-.006:q.f,g=q.made?q.made(res):yield* mesh(f,q.lo.map(v=>v-s),q.hi.map(v=>v+s),s),base=bag.count;K.setHex(q.c);const col={r:K.r,g:K.g,b:K.b},h=q.dy||0;
 // open cloth: whatever lies past a cut is drawn back onto it and the end is left off, so hems and cuffs are clean open edges
 if(q.trim){const past=new Uint8Array(g.pos.length/3);for(let i=0;i<past.length;i++)for(const t of q.trim){const p=g.pos,j=i*3,o=t(p[j],p[j+1],p[j+2]);if(!o)continue;past[i]=1;p[j]-=o[0];p[j+1]-=o[1];p[j+2]-=o[2]}
  const keep=[];for(let i=0;i<g.idx.length;i+=3)if(!(past[g.idx[i]]&&past[g.idx[i+1]]&&past[g.idx[i+2]]))keep.push(g.idx[i],g.idx[i+1],g.idx[i+2]);g.idx=keep}
 // two legs that stand close together: no cloth may join one to the other, however coarse the grid
 if(q.split){const k=[],p=g.pos,I=g.idx;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,A=p[a]>0;if(Math.min(p[a+1],p[b+1],p[c+1])<q.split&&(A!==p[b]>0||A!==p[c]>0))continue;k.push(I[i],I[i+1],I[i+2])}g.idx=k}
 const wt=q.w?(x,y,z)=>{for(const d of q.nets||[]){const w=swayW(d,x,y,z);if(w)return w}return q.w(x,y,z)}:q.bones.length>1?(x,y,z)=>hold(q,x,y,z):()=>[[ID[q.bones[0]],1]];
 for(let i=0;i<g.pos.length;i+=3){if(i%192===0)yield;const x=g.pos[i],y=g.pos[i+1],z=g.pos[i+2];bag.vert(x,y+h,z,g.nor[i],g.nor[i+1],g.nor[i+2],col,g.ao[i/3],q.glow||0,q.pid||0,wt(x,y,z))}
 if(q.plain&&q.line!==false){const p=g.pos,I=g.idx,a=[],b=[];for(let i=0;i<I.length;i+=3){const k=I[i]*3;(q.plain(p[k],p[k+1],p[k+2])?a:b).push(I[i],I[i+1],I[i+2])}bag.tris(a,base,false);bag.tris(b,base,true)} // plain: where a piece gets no ink, such as the rim of an opening
 else bag.tris(g.idx,base,q.line!==false)}
// rounded box: face normals carried across the bevel, so it shades like a soft edge
function softBox(w,h,d){const m=Math.min(w,h,d),r=Math.min(.03,m*.36),H=[w/2,h/2,d/2],pos=[],nor=[],idx=[],at={};
 for(let a=0;a<3;a++)for(const s of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const b=(a+1)%3,c=(a+2)%3,p=[0,0,0],n=[0,0,0];p[a]=s*H[a];p[b]=u*(H[b]-r);p[c]=v*(H[c]-r);n[a]=s;const k=[0,0,0];k[a]=s;k[b]=u;k[c]=v;at[a+':'+k]=pos.length/3;pos.push(...p);nor.push(...n)}
 const T=(a,b,c)=>{const g=i=>V3(pos[i*3],pos[i*3+1],pos[i*3+2]),A=g(a),n=g(b).sub(A).cross(g(c).sub(A));if(n.dot(g(a).add(g(b)).add(g(c)))<0)idx.push(a,c,b);else idx.push(a,b,c)},Qd=(a,b,c,e)=>{T(a,b,c);T(a,c,e)};
 const key=(a,k)=>at[a+':'+k],S=[-1,1];
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,k=(s,u,v)=>{const q=[0,0,0];q[a]=s;q[b]=u;q[c]=v;return q};for(const s of S)Qd(key(a,k(s,-1,-1)),key(a,k(s,1,-1)),key(a,k(s,1,1)),key(a,k(s,-1,1)));
  for(const s of S)for(const u of S)Qd(key(a,k(s,u,-1)),key(a,k(s,u,1)),key(b,k(s,u,1)),key(b,k(s,u,-1)))}
 for(const x of S)for(const y of S)for(const z of S)T(key(0,[x,y,z]),key(1,[x,y,z]),key(2,[x,y,z]));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
const M=new THREE.Matrix4(),NM=new THREE.Matrix3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),A=V3(),B=V3(),S_=V3();
// a hard piece from the part kit. `where` picks the bones: body, legs or arms
// ---------- fitting clothes: everything worn is laid onto the real surface under it and bends with the same bones ----------
// what a character has on: the smooth pieces themselves, plus belts and plates already laid on top
function wearing(L){const all=L.filter(q=>[1,2,3,6,7,8].includes(q.pid)||q.worn),of={body:all.filter(q=>q.pid===1||q.pid===6||q.worn==='body'),thigh:all.filter(q=>q.pid>=6&&!q.worn),shin:all.filter(q=>q.pid>=6&&!q.worn),arm:all.filter(q=>q.pid<4),head:L.filter(q=>q.pid===5&&q.dy)},top=[];
 const pick=(set,x,y,z)=>{let d=9,at=null;for(const q of set){if(x<q.lo[0]-.1||x>q.hi[0]+.1||y<q.lo[1]-.1||y>q.hi[1]+.1)continue;const e=q.f(x,y,z);if(e<d){d=e;at=q}}return[d,at]};
 const W={top,d:(k,x,y,z)=>pick(of[k],x,k==='head'?y-HEAD_DROP:y,z)[0],lift:(k,x,y,z)=>{let u=0;if(k==='body')for(const t of top)u=Math.max(u,t(x,y,z));return u},
  w:(k,x,y,z)=>{if(k==='head')return[[ID.head,1]];const q=pick(of[k],x,y,z)[1]||of[k][0];return hold(q,x,y,z)},
  // from a point inside, along a direction, to where the surface is
  out:(k,x,y,z,dx,dy,dz,max=.46)=>{const f=t=>W.d(k,x+dx*t,y+dy*t,z+dz*t);let a=0,b=0;for(;b<max;b+=.022)if(f(b)>0)break;if(b>=max)return max;if(!b)return 0;a=b-.022;for(let i=0;i<7;i++){const m=(a+b)/2;if(f(m)>0)b=m;else a=m}return b},
  z:(x,y,sg,k='body')=>{const c=k==='body'||k==='head'?0:legX(y)*Math.sign(x);for(let i=0;i<14&&W.d(k,x,y,0)>0;i++)x=c+(x-c)*.94;return sg*W.out(k,x,y,0,0,0,sg)}};
 return W}
// a point of a flat design, on the body: [x,height] seen from the front (sg -1) or back (1), or [angle,height] going round (sg 0)
const legX=y=>.098+clamp((1.03-y)/.47,0,1)*.037,AT={body:1.14,head:1.14,thigh:1.06,shin:.55};
function lay(W,sg,u,v,up,k='body',o=0){const y=v+AT[k],X=o*(sg?.13:legX(y));if(sg)return[u+X,y,W.z(u+X,y,sg,k)+sg*up];const a=Math.sin(u),b=-Math.cos(u),r=W.out(k,X,y,0,a,0,b,k==='body'?.46:.2)+up;return[X+a*r,y,b*r]}
const walk=(pts,step,shut)=>{const o=[];for(let i=0;i<pts.length-(shut?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length],n=Math.max(1,Math.ceil(Math.hypot((b[0]-a[0])*(step.k||1),b[1]-a[1])/step.s));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}if(!shut)o.push(pts[pts.length-1]);return o};
// a panel of leather, cloth or armour cut to an outline. `mid` is a point that can see every edge
function sheet(c,pts,o={}){const sg=o.back?1:o.round?0:-1,up=o.up||.012;return{c,size:o.size||.2,line:o.line,wrap:function*(W,lod,on,side){const step={s:lod?lod>1?.16:.09:.045,k:sg?1:.18},P=walk(pts,step,true),n=P.length,m=o.mid||[pts.reduce((a,p)=>a+p[0],0)/pts.length,pts.reduce((a,p)=>a+p[1],0)/pts.length];
   const span=Math.max(...P.map(p=>Math.hypot((p[0]-m[0])*step.k,p[1]-m[1]))),rings=Math.max(1,Math.min(5,Math.round(span/(step.s*1.25)))),v=[],idx=[];
   const base=(u,h)=>{const p=lay(W,sg,u,h,0,on,side);return W.lift(on,...p)+up};
   for(const q of P){v.push(lay(W,sg,q[0],q[1],-.004,on,side));if(v.length%4===0)yield} // tucked edge
   for(let r=rings;r>0;r--)for(const q of P){const k=r/rings,u=m[0]+(q[0]-m[0])*k,h=m[1]+(q[1]-m[1])*k;v.push(lay(W,sg,u,h,base(u,h),on,side));if(v.length%3===0)yield}
   v.push(lay(W,sg,m[0],m[1],base(...m),on,side));
   for(let r=0;r<rings;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;idx.push(a,b,b+n,a,b+n,a+n)}
   for(let i=0;i<n;i++)idx.push(rings*n+i,rings*n+(i+1)%n,v.length-1);
   const far=Math.max(...pts.map(q=>q[0])),tot=base(...m);if(!o.flat&&on==='body')W.top.push((x,y,z)=>{let u=sg?x:Math.atan2(x,-z);const h=y-1.14;if(!sg&&far>3.2&&u<0)u+=6.2832;if(sg&&z*sg<0)return 0;let q=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>h)!==(b[1]>h)&&u<(b[0]-a[0])*(h-a[1])/(b[1]-a[1])+a[0])q=!q}return q?tot:0});
   return{v,idx}}}}
// a strap, stripe, cord or piece of edging along a line
function strap(c,pts,w,o={}){const sg=o.back?1:o.round?0:-1,up=o.up||.01;return{c,size:o.size||Math.max(w*1.5,.06),line:o.line||false,wrap:function*(W,lod,on,side){const k=sg?1:on==='body'?.18:.09,P=walk(pts,{s:lod?lod>1?.16:.1:.05,k},o.shut),v=[],idx=[],n=P.length;
   for(let i=0;i<n;i++){const p=P[i],a=P[o.shut?(i+n-1)%n:Math.max(0,i-1)],b=P[o.shut?(i+1)%n:Math.min(n-1,i+1)];let tx=(b[0]-a[0])*k,ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const q=lay(W,sg,p[0],p[1],0,on,side),t=o.under?0:W.lift(on,...q);
    for(const[e,h]of[[-.5,-.003],[-.4,up],[.4,up],[.5,-.003]])v.push(lay(W,sg,p[0]-ty*w*e/k,p[1]+tx*w*e,t+h,on,side));yield}
   for(let i=0;i<n-(o.shut?0:1);i++)for(let e=0;e<3;e++){const a=i*4+e,b=(i+1)%n*4+e;idx.push(a,a+1,b+1,a,b+1,b)}
   return{v,idx}}}}
// cloth hanging from the body: rows of [height, least distance from the middle, how flat], between two angles. It always clears what is under it
function drape(c,rows,a0,a1,o={}){return{c,size:1,line:o.line,wrap:function*(W,lod){const n=Math.round((o.cols||22)*(lod?lod>1?.45:.62:1)),full=a1-a0>6.2,v=[],idx=[],H=lod>1?rows.filter((r,i)=>!(i&1)||i===rows.length-1):rows;
   for(let j=0;j<H.length;j++){const[y,r,sq=.72]=H[j];for(let i=0;i<=n;i++){if(i%5===0)yield;const a=a0+(a1-a0)*i/n,s=Math.sin(a),k=-Math.cos(a),e=r?1/Math.hypot(s/r,k/(r*sq)):0,on=y+1.14>(o.free||1.0)?W.out('body',0,y+1.14,0,s,0,k,.34)+(o.gap||.016):0,R=Math.max(e,on)+(o.fold?Math.sin(a*o.fold+y*1.5)*.014*clamp(((o.skirt?-.05:.5)-y)/(o.skirt?.4:.8),0,1):0);v.push([s*R,y+1.14+(o.torn&&j===H.length-1?(i*7%5-2)*o.torn:0),k*R])}}
   if(o.skirt)W.top.push((x,y,z)=>{const h=y-1.14;if(h>rows[0][0]||!rows[0])return 0;let j=1;while(j<rows.length-1&&h<rows[j][0])j++;const p=rows[j-1],q=rows[j],t=clamp((p[0]-h)/(p[0]-q[0]),0,1),r=p[1]+(q[1]-p[1])*t,sq=q[2]||.72,l=Math.hypot(x,z)||1,s=x/l,k=z/l;return Math.max(o.gap||.016,(r?1/Math.hypot(s/r,k/(r*sq)):0)-(y>.98?W.out('body',0,y,0,s,0,k):Math.max(0,l)))});
   for(let j=0;j<H.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
   return{v,idx,hang:o.skirt?'skirt':'cloak',open:true}},panel:o.net&&{a0,a1:o.skirt?a0+6.28319:a1,rows,skirt:o.skirt,cols:o.net[0],ys:o.net[1].map(y=>y+1.14),...(o.heavy||{})},sway:o.on}}
// ready-made: an open vest, a flat disc, spectacles with arms that reach the ears, and paint on a face
const vest=(c,o={})=>[...[-1,1].map(s=>sheet(c,[[.32,-.0],[.42,.28],[.62,.5],[.92,.52],[1.08,.42],[1.62,.33],[1.62,-.0]].map(([a,y])=>[s*(a+(y<.4?o.gape||0:0)),y+(y<.01?o.hem||0:0)]),{round:true,mid:[s*1.0,.27],up:.014,...o})),sheet(c,[[1.56,o.hem||0],[1.56,.33],[2.05,.42],[2.3,.53],[3.98,.53],[4.23,.42],[4.72,.33],[4.72,o.hem||0]],{round:true,mid:[3.14,.27],up:.014,...o})];
const disc=(c,r,x,y,o)=>sheet(c,Array.from({length:14},(_,i)=>[x+Math.cos(i*.4488)*r,y+Math.sin(i*.4488)*r]),{line:false,...o});
const glasses=(c,r,square)=>{const L=(a,b,t=.0065)=>({c,at:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],size:.06,far:true,on:'head',line:false,quat:new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()),geo:()=>new THREE.CylinderGeometry(t,t,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])+t,5)}),y=.838,out=[];
 for(const s of[-1,1]){const x=s*.06,z=-.166,q=(i,j)=>[x+i*r*1.12,y+j*r,z+(i*s>0?.012:0)];if(square)out.push(L(q(-1,1),q(1,1)),L(q(-1,-1),q(1,-1)),L(q(-1,-1),q(-1,1)),L(q(1,-1),q(1,1)));else out.push({c,at:[x,y,z],rot:[0,-s*.12,0],size:.06,far:true,on:'head',line:false,geo:n=>new THREE.TorusGeometry(r,.0065,5,14)});
  out.push(L([x+s*r*1.12,y+.012,z+.012],[s*.147,y+.022,-.07],.005),L([s*.147,y+.022,-.07],[s*.152,y+.012,.02],.005))}
 out.push(L([-.06+r,y+.01,-.168],[.06-r,y+.01,-.168]));return out};
const paint=(c,pts,w)=>({...strap(c,pts,w,{up:.0025}),face:true,size:.07});
// how loose cloth rides the body when nothing moves it: capes from the shoulders, skirts from the hips with some follow from the legs
const capeW=(x,y)=>{if(y>1.5){const k=smooth((Math.abs(x)-.14)/.14)*.6;return[[ID.chest,1-k],[ID[x>0?'clavR':'clavL'],k]]}const t=smooth((1.5-y)/.35),h=smooth((1.0-y)/.6)*.35;return[[ID.chest,1-t],[ID.spine,t*.6*(1-h)],[ID.hips,t*(.4+.6*h)]]};
const skirtW=(x,y)=>{const t=smooth((1.04-y)/.36)*.86,r=clamp(.5+x/.2,0,1);return[[ID.hips,1-t],[ID.thighR,t*r],[ID.thighL,t*(1-r)]]};
// ---------- moving cloth: a small net of points per cape, robe, skirt or hanging strip. Each point is one more bone, so drawing it costs nothing extra ----------
// nl, nr: each column's neighbours when a ring is slit into flaps (a column at a slit names itself), slack: how far it may bunch up (.9 of its length as usual), give: how far it may stretch (1), stir: how much it flutters by itself, air: how much the wind of running drags it (1 = as usual), own: 0 or 1, a trouser leg that feels only its own leg (right, left)
// {a0,a1,cols,ys,rows,skirt} going round the body, {strip:[x,z],ys,wide}, or {uv,at,cols,ys} for a cut-out shape
function panelsOf(S){if(S.panels!==undefined)return S.panels;const out=[],lk_={};let start=N;
 const add=d=>{const cols=d.cols||1,R=d.ys.length,n=cols*R,rest=new Float32Array(n*3),base=[];d.start=start;d.n=n;d.cols=cols;d.R=R;start+=n;
  const rad=y=>{const q=d.rows,h=y-1.14;let j=1;while(j<q.length-1&&h<q[j][0])j++;const a=q[j-1],b=q[j],t=clamp((a[0]-h)/(a[0]-b[0]),0,1),ra=a[1]||.19,rb=b[1]||.19;return[ra+(rb-ra)*t,b[2]||.72]};
  for(let r=0;r<R;r++)for(let c=0;c<cols;c++){const y=d.ys[r],i=r*cols+c;let q;if(d.pts)q=d.pts[i];else if(d.path)q=d.path(y);else if(d.strip)q=[d.strip[0],y,d.strip[1]];else if(d.ring)q=d.ring(c/cols,r);else if(d.at)q=d.at(cols>1?c/(cols-1):.5,y);else{const a=d.a0+(d.a1-d.a0)*c/(d.skirt?cols:cols-1),[w,sq]=rad(y),s=Math.sin(a),k=-Math.cos(a),e=1/Math.hypot(s/w,k/(w*sq));q=[s*e,y,k*e]}
   rest.set(q,i*3);base.push(d.w?d.w(...q):d.strip?[[d.lock?ID.head:ID.hips,1]]:d.skirt?skirtW(q[0],y):capeW(q[0],y))}
  d.rest=rest;d.base=base;if(d.pts&&!d.down)d.down=(x,y,z)=>along(d.pts,x,y,z);d.back=d.strip&&!d.lock?Math.sign(d.strip[1]):0;out.push(d);return out.length-1};
 const seen=new Map(),once=d=>{if(!seen.has(d))seen.set(d,add(d));return seen.get(d)};
 for(const p of S.body||[])if(p.panel)p.sway=add(p.panel);else if(p.net)p.sway=once(p.net);else if(p.flap){const h=p.geo(5).parameters.height*.5,y=p.at[1]+1.14;p.sway=add({strip:[p.at[0],p.at[2]],ys:[y+h*.9,y,y-h],wide:p.geo(5).parameters.width})}
  else if(p.lg){const k=p.lg.id;if(lk_[k]===undefined)lk_[k]=add({strip:p.lg.at,ys:p.lg.ys,wide:.05,lock:p.lg});p.sway=lk_[k]}
 for(const q of S.skin||[])for(const d of q.nets||[])once(d);
 if(S.cape)add(S.cape);S.bones=start;if(start>255)throw Error('too many cloth points');return S.panels=out.length?out:null}
// how far along a string of points a place is: 0 at the first, 1 at the second, and so on. Works for strings that hang, stand up or fold over
function along(P,x,y,z){let best=9,at=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],raw=((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/(u*u+v*v+w*w),t=clamp(raw,0,1),D=len(x-a[0]-u*t,y-a[1]-v*t,z-a[2]-w*t);if(D<best-1e-6){best=D;at=i+(i?t:Math.max(0,t))}}return at}
// the four nearest points of the net, or null above its fixed edge
function swayW(d,x,y,z){const ys=d.ys;let r=1,v;if(d.ring){const q=Math.min(d.down(x,y,z),ys.length-1.0001);if(q<=0)return null;r=(q|0)+1;v=q-r+1}else{if(y>=ys[0])return null;while(r<ys.length-1&&y<ys[r])r++;v=clamp((ys[r-1]-y)/(ys[r-1]-ys[r]),0,1)}let c0=0,c1=0,u=0;
 if(d.cols>1){let a;if(d.ring)a=d.round(x,y,z)*d.cols;else if(d.uv)a=clamp(d.uv(x,y,z),0,1)*(d.cols-1);else{a=Math.atan2(x,-z);if(a<0)a+=6.28319;a=(a-d.a0)/(d.a1-d.a0)*(d.skirt?d.cols:d.cols-1);if(!d.skirt)a=clamp(a,0,d.cols-1)}
  c0=Math.floor(a);u=a-c0;c0%=d.cols;c1=d.skirt?(c0+1)%d.cols:Math.min(c0+1,d.cols-1)}
 const o=d.start,k=d.cols;return[[o+(r-1)*k+c0,(1-u)*(1-v)],[o+(r-1)*k+c1,u*(1-v)],[o+r*k+c0,(1-u)*v],[o+r*k+c1,u*v]].filter(q=>q[1]>.002)}
function* wrapped(bag,p,W,lod,crowd,on,side){const min=lod===2?(crowd?.15:.12):lod===1?(crowd?.05:.04):0;if(p.size<min)return;const{v,idx,hang,open}=yield* p.wrap(W,lod,on,side),nor=v.map(()=>[0,0,0]),base=bag.count,col=K.setHex(p.c),c={r:col.r,g:col.g,b:col.b};let y0=9,y1=-9;for(const q of v){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
 const mx=on==='body'?0:side*.12;let s=0;for(let i=0;i<idx.length;i+=3){const a=v[idx[i]],b=v[idx[i+1]],d=v[idx[i+2]],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2],n=[uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx];s+=n[0]*(a[0]-mx)+n[2]*a[2];for(let k=0;k<3;k++)for(let e=0;e<3;e++)nor[idx[i+k]][e]+=n[e]}
 const f=s<0?-1:1;
 for(let i=0;i<v.length;i++){if(i%16===15)yield;const q=v[i],n=nor[i],l=(len(...n)||1)*f,x=q[0],y=q[1],z=q[2];let w;
  const net=p.sway>=0&&W.panels&&W.panels[p.sway];if(net&&(w=swayW(net,x,y,z)));
  else if(hang==='skirt')w=y>1.035?W.w('body',x,y,z):skirtW(x,y);
  else if(hang)w=capeW(x,y);
  else w=W.w(on,x,y,z);
  bag.vert(x,y,z,n[0]/l,n[1]/l,n[2]/l,c,.84+.16*(y1-y0>.03?(y-y0)/(y1-y0):1),p.glow||0,p.pid||0,w)}
 if(f<0)for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}
 bag.tris(idx,base,p.line!==false&&!open&&p.size>=(crowd?.2:.07))}
function* hardPiece(bag,p,where,o,lod,W,crowd){
 if(p.wrap)return W&&(yield* wrapped(bag,p,W,lod,crowd,p.face?'head':where,where==='body'?0:o));
 const big=Math.max(p.size||0,.001)*1,min=lod===2?(crowd?.17:.13):lod===1?(crowd?.07:.055):0;if(big<min&&!p.far||(lod===2&&p.far===false&&big<.2))return;
 let g=p.geo(lod===2?(where==='body'&&big>.1&&p.at[1]>.7?8:5):lod===1?(crowd?6:7):big<.035?6:big<.09?(crowd?6:8):crowd?9:12);const box=g.type==='BoxGeometry'&&g.parameters,open=g.parameters&&g.parameters.openEnded||p.open;
 const side=o<0?'L':'R',ox=where==='thigh'||where==='shin'?J['thigh'+side][0]:0,oy=where==='body'?1.14:where==='thigh'?1.06:where==='shin'?(p.at[1]<-.44?.605:.55):0;
 // is it worn on the smooth body? (not on the head, not marked free, not riding another part)
 const cx=p.at[0]+ox,cy_=p.at[1]+oy,cz=p.at[2],worn=W&&!W.hard&&!p.free&&!p.on&&!p.drop&&!p.quat&&!p.glow&&(where!=='body'||(cy_<1.73&&cy_>.96))&&!(where==='shin'&&p.at[1]<-.42);
 const ringed=worn&&g.type==='TorusGeometry'&&W.d(where,cx,cy_,cz)<-.028,slab=worn&&!ringed&&where==='body'&&box&&box.depth<.08&&Math.max(box.width,box.height)>.13&&Math.abs(cz)>.09&&!(p.rot&&(p.rot[0]||p.rot[1]));
 if(slab)g=new THREE.BoxGeometry(box.width,box.height,box.depth,Math.max(1,Math.ceil(box.width/(lod?.12:.05))),Math.max(1,Math.ceil(box.height/(lod?.14:.05))),1);
 else if(box&&Math.min(box.width,box.height,box.depth)>=.012&&lod<2)g=softBox(box.width,box.height,box.depth);
 if(p.quat)Q.copy(p.quat);else Q.setFromEuler(E.set(...(p.rot||[0,0,0])));M.compose(A.set(...p.at),Q,S_.set(...(p.scale||[1,1,1])));NM.getNormalMatrix(M);let rideAt=null;
 if(p.drop&&W){let y=1.86;while(y>1.3&&W.d('body',cx,y,cz)>0)y-=.006;M.elements[13]=y-1.14+p.drop;rideAt=W.w('body',cx,y,cz)}
 if(ringed){ // belts, cuffs and wraps: each bit of the ring sits on the cloth in its own direction
  const a=g.attributes.position,R=g.parameters.radius,T=g.parameters.tube,I=new THREE.Matrix4().copy(M).invert(),far=Math.max(R*1.5,R+.05),n=24,rad=[];let u;
  for(let i=0;i<n;i++){A.set(Math.cos(i/n*6.28319),Math.sin(i/n*6.28319),0).transformDirection(M);rad.push(Math.min(far,W.out(where,cx,cy_,cz,A.x,A.y,A.z,far)));if(i%6===5){const x=M.clone();yield;M.copy(x);NM.getNormalMatrix(M)}}
  for(let k=0;k<2;k++){const q=rad.slice();for(let i=0;i<n;i++)rad[i]=Math.max(rad[i],(q[(i+1)%n]+q[(i+n-1)%n])/2)}
  for(let i=0;i<a.count;i++){const lx=a.getX(i),ly=a.getY(i),lz=a.getZ(i),r=Math.hypot(lx,ly)||1e-6;A.set(lx/r,ly/r,0).transformDirection(M);const q=((Math.atan2(ly,lx)/6.28319+1)%1)*n,k=Math.floor(q),h=q-k;
   u=rad[k%n]*(1-h)+rad[(k+1)%n]*h+T*.42+(r-R);B.set(0,0,lz).applyMatrix4(M).sub(S_.set(...p.at));B.x+=p.at[0]+A.x*u;B.y+=p.at[1]+A.y*u;B.z+=p.at[2]+A.z*u;B.applyMatrix4(I);a.setXYZ(i,B.x,B.y,B.z)}
  g.computeVertexNormals();if(where==='body'&&Math.abs(cx)<.01)W.top.push((x,y)=>Math.abs(y-cy_)<T?T*1.36:0)}
 else if(slab){const sg=Math.sign(cz),a=g.attributes.position,I=new THREE.Matrix4().copy(M).invert(),lift=new Float32Array(a.count);let up=0;for(let i=0;i<a.count;i++){A.fromBufferAttribute(a,i).applyMatrix4(M);up=Math.max(up,W.lift('body',A.x,A.y+1.14,sg))}
  for(let i=0;i<a.count;i++){if(i%8===7){const x=M.clone();yield;M.copy(x);NM.getNormalMatrix(M)}A.fromBufferAttribute(a,i).applyMatrix4(M);const d=(A.z-cz)*sg;A.z=W.z(A.x,clamp(A.y+1.14,1.0,1.72),sg)+sg*(d<0?-.006:Math.min(box.depth*.8,.03)+up);A.applyMatrix4(I);a.setXYZ(i,A.x,A.y,A.z)}
  g.computeVertexNormals();if(box.width*box.height>.02)W.top.push((x,y,z)=>z*sg>0&&Math.abs(x-cx)<box.width/2&&Math.abs(y-cy_)<box.height/2?Math.min(box.depth*.8,.03):0)}
 else if(worn&&big<.24&&g.type!=='TorusGeometry'){ // buttons, buckles, pouches, plates: half seated, never floating and never buried
  const d=W.d(where,cx,cy_,cz);if(d>-.1&&d<.085){const e=.006,n=S_.set(W.d(where,cx+e,cy_,cz)-W.d(where,cx-e,cy_,cz),W.d(where,cx,cy_+e,cz)-W.d(where,cx,cy_-e,cz),W.d(where,cx,cy_,cz+e)-W.d(where,cx,cy_,cz-e)).normalize();let h=0;const a=g.attributes.position;for(let i=0;i<a.count;i++){B.fromBufferAttribute(a,i).applyMatrix4(M);h=Math.max(h,Math.abs((B.x-p.at[0])*n.x+(B.y-p.at[1])*n.y+(B.z-p.at[2])*n.z))}
   const u=W.lift(where,cx,cy_,cz),lo=h*(h>.05?.35:.45)+u,hi=h*.9+u+.004,s=d<lo?lo-d:d>hi?hi-d:0;M.elements[12]+=n.x*s;M.elements[13]+=n.y*s;M.elements[14]+=n.z*s;if(big<.13)rideAt=W.w(where,cx,cy_,cz)}}
 const at=g.attributes;if(!at.normal)g.computeVertexNormals();const base=bag.count,n=at.position.count;K.setHex(p.c);const col={r:K.r,g:K.g,b:K.b};
 let y0=9,y1=-9;for(let i=0;i<n;i++){B.fromBufferAttribute(at.position,i).applyMatrix4(M);y0=Math.min(y0,B.y);y1=Math.max(y1,B.y)}
 // which bones carry it. Small pieces ride one bone whole; wide ones bend with the body
 const net=p.sway>=0&&W&&W.panels&&W.panels[p.sway],stuck=net&&!p.flap&&!p.net?swayW(net,p.at[0],p.at[1]+1.14,p.at[2])||(p.lg?[[ID.head,1]]:capeW(p.at[0],p.at[1]+1.14)):null,cy=p.at[1],head=where==='body'&&(p.on?p.on==='head':(y0+y1)/2>.7&&y1>.72),rigid=stuck?stuck:p.on&&p.on!=='head'?[[ID[p.on],1]]:head?[[ID.head,1]]:where==='shin'?[[ID[(cy<-.44?'foot':'shin')+side],1]]:rideAt||(where==='body'&&big<.075?weightBody(p.at[0],cy,p.at[2]):null);
 const flip=M.determinant()<0;
 for(let i=0;i<n;i++){if((ringed||slab)&&i%16===15){const x=M.clone();yield;M.copy(x);NM.getNormalMatrix(M)}B.fromBufferAttribute(at.position,i).applyMatrix4(M);A.fromBufferAttribute(at.normal,i).applyMatrix3(NM).normalize();const x=B.x+ox,y=B.y+oy,z=B.z;
  const w=p.net?(p.whole?swayW(net,p.at[0]+ox,p.at[1]+oy+(head?HEAD_DROP:0),p.at[2]):swayW(net,x,y+(head?HEAD_DROP:0),z))||net.base[0]:rigid||(net?swayW(net,x,y,z)||[[ID.hips,1]]:ringed||slab?W.w(where,x,y,z):where==='body'?weightBody(B.x,B.y,B.z):where==='thigh'?near(x,y,z,['hips','thigh'+side,'shin'+side],.04):near(x,y,z,['clav'+side,'uarm'+side,'farm'+side,'hand'+side],.02));
  const k=y1-y0>.03?(B.y-y0)/(y1-y0):.7;bag.vert(x,y+(head?HEAD_DROP:0),z,A.x,A.y,A.z,col,.8+.2*k,p.glow||0,p.pid||0,w)}
 const list=[];if(g.index)for(let i=0;i<g.index.count;i++)list.push(g.index.getX(i));else for(let i=0;i<n;i++)list.push(i);
 if(flip)for(let i=0;i<list.length;i+=3){const t=list[i];list[i]=list[i+1];list[i+1]=t}
 bag.tris(list,base,!open&&!p.glow&&big>=(crowd?.2:.07)&&p.line!==false)}
const HEAD_DROP=-.055;
// torso pieces: hips, spine, chest by height; shoulder pieces follow the shoulder; skirts and coats follow the legs
function weightBody(x,y,z){if(Math.abs(x)>.25&&y>.4){const k=smooth((Math.abs(x)-.24)/.1)*.75;return[[ID[x>0?'clavR':'clavL'],k*.55],[ID[x>0?'uarmR':'uarmL'],k*.45],[ID.chest,1-k]]}
 if(y<-.16){const t=smooth((-.14-y)/.45)*.8,r=clamp(.5+x/.24,0,1);return[[ID.hips,1-t],[ID.thighR,t*r],[ID.thighL,t*(1-r)]]}
 if(y>.3)return[[ID.chest,1]];const u=clamp((y+.05)/.35,0,1);return u<.5?[[ID.hips,1-smooth(u*2)],[ID.spine,smooth(u*2)]]:[[ID.spine,1-smooth(u*2-1)],[ID.chest,smooth(u*2-1)]]}
// ---------- the clothes and skin everybody is built from ----------
const TORSO=[[-.17,.118],[-.1,.146],[-.03,.166],[.08,.166],[.2,.186],[.32,.218],[.44,.243],[.53,.236],[.6,.165],[.66,.095]];
function human(d){const L=[],arm=d.arm||1,leg=d.leg||1,w=d.wide||1,belly=d.belly||1,waist=d.waist||1,sq=d.deep||.68,loose=d.loose||0,cloth=d.folds===undefined?.0045:d.folds;
 const add=(f,lo,hi,s,bones,c,o={})=>L.push({f,lo,hi,s,bones,c,...o});
 // --- torso ---
 const prof=(d.torso||TORSO).map(([y,r])=>[y+1.14,(r+loose*.5)*(y>.36?w:y>.02?belly+(w-belly)*smooth((y-.18)/.2):waist*(.4+.6*belly)/(.4+.6*1))]);if(d.hem)prof.unshift([1.14+d.hem,prof[0][1]*(d.flare||1.08)]);
 let trunk=turned(prof,sq*(belly>1.1?1+(belly-1)*.5:1));const chestK=d.chest===undefined?1:d.chest;
 trunk=join(.06,trunk,oval([.085,1.54,-.075],[.115*w,.085,.085*chestK]),oval([-.085,1.54,-.075],[.115*w,.085,.085*chestK]),oval([0,1.6,.03],[.22*w,.075,.09]));
 if(belly>1.1)trunk=join(.09,trunk,oval([0,1.3,-.05],[.19*belly,.17,.15*belly]));
 const bottom=prof[0][0];trunk=cut(trunk,block([0,bottom-.5,0],[2,.5,2],.001));
 const cr=(x,y,z)=>Math.sin(y*46+x*9+Math.sin(x*21)*1.2)*(y<1.36?1:.35)+Math.sin(y*30-x*26+z*12)*.55;
 // --- arms ---
 const armOf=(s,ra,fat)=>{const a=J['uarm'+s],e=J['farm'+s],h=J['hand'+s];return join(.035,oval([a[0]*(s==='R'?1:1),a[1]-.012,0],[.088*ra+fat,.086*ra+fat,.082*ra+fat]),...(d.armLin?[cone(a,e,.07*ra+fat,.056*ra+fat),cone(e,h,.056*ra+fat,.036*ra+fat)]:[cone(a,mid(a,e,.5),.07*ra+fat,.071*ra+fat),cone(mid(a,e,.42),e,.071*ra+fat,.052*ra+fat),cone(e,mid(e,h,.33),.054*ra+fat,.062*ra+fat),cone(mid(e,h,.3),h,.062*ra+fat,.039*ra+fat)]))};
 const span=(s,k0,k1)=>{const a=J['uarm'+s],e=J['farm'+s],h=J['hand'+s],pts=[a,e,h],P=k=>k<=1?mid(a,e,k):mid(e,h,k-1),p=P(k0),q=P(k1),dir=[(s==='R'?1:-1)*ARM[0],ARM[1],0],dl=len(...dir);
  return(x,y,z)=>{const u=((x-p[0])*dir[0]+(y-p[1])*dir[1])/dl,v=((x-q[0])*dir[0]+(y-q[1])*dir[1])/dl;return Math.max(-u,v)}};
 const slice=(f,g)=>(x,y,z)=>Math.max(f(x,y,z),g(x,y,z)),armBox=s=>{const a=J['uarm'+s],t=J['tip'+s];return[[Math.min(a[0],t[0])-.13,t[1]-.08,-.13],[Math.max(a[0],t[0])+.13,a[1]+.13,.13]]};
 const sl=d.sleeve===undefined?1.86:d.sleeve,wr=(x,y,z)=>Math.sin((x*x>0?Math.abs(x):0)*70-y*60)*.8+Math.sin(z*50+y*40)*.4;
 const armB=['clavR','uarmR','farmR','handR','clavL','uarmL','farmL','handL'];
 // sleeves in the shirt's own colour are one piece with it, so shoulders never split
 const one=sl>0&&(d.sleeveC===undefined||d.sleeveC===d.top);
 const sleeves='RL'.split('').map(s=>slice(armOf(s,arm,.008+loose*.5),span(s,-.6,sl)));
 if(d.top!==null){if(one)add(wrinkle(join(.05,trunk,...sleeves),cloth,(x,y,z)=>Math.abs(x)>.3?wr(x,y,z):cr(x,y,z)),[-.74,Math.min(bottom,1.02),-.3*Math.max(1,belly)],[.74,1.82,.27],.024,['hips','spine','chest',...armB.filter(b=>b[0]!=='h')],d.top,{soft:.045,pid:1});
  else add(wrinkle(trunk,cloth,cr),[-.36*Math.max(w,belly),bottom,-.3*Math.max(1,belly)],[.36*Math.max(w,belly),1.82,.27],.024,['hips','spine','chest','clavR','clavL'],d.top,{soft:.06,pid:1})}
 for(const s of['R','L']){const b=['clav'+s,'uarm'+s,'farm'+s,'hand'+s],[lo,hi]=armBox(s),h=J['hand'+s],t=J['tip'+s],sx=s==='R'?1:-1;
  if(sl>0&&!one)add(wrinkle(sleeves[s==='R'?0:1],cloth,wr),lo,hi,.022,b,d.sleeveC,{soft:.028,pid:2});
  const from=sl>0?sl-.12:-.6,bare=d.fore!==undefined&&d.fore!==null;
  if(sl<1.8){if(bare&&from<1)add(slice(armOf(s,arm,0),span(s,from,1.05)),lo,hi,.021,b,d.skin,{soft:.028,pid:3});add(slice(armOf(s,arm,bare?.003:0),span(s,bare?Math.max(from,1):from,2.05)),lo,hi,.021,b,bare?d.fore:d.skin,{soft:.028,pid:3})}
  // hand: palm, curled fingers, thumb
  const g=d.glove===undefined||d.glove===null?d.skin:d.glove,hk=d.hand||1,fat=d.glove?.006:0;
  const fist=join(.018,cone(mid(J['farm'+s],h,.93),mid(h,t,.35),.036*hk+fat,.046*hk+fat),oval(mid(h,t,.62),[.043*hk+fat,.052*hk+fat,.05*hk+fat]),cone(mid(h,t,.7),[t[0]-sx*.035,t[1]+.012,-.045*hk],.036*hk+fat,.03*hk+fat),cone(mid(h,t,.2),[h[0]+sx*.03,h[1]-.055,-.062*hk],.026*hk+fat,.022*hk+fat));
  add(fist,[Math.min(h[0],t[0])-.09,t[1]-.09,-.13],[Math.max(h[0],t[0])+.09,h[1]+.08,.09],.018,['hand'+s],g,{pid:4})}
 // --- neck and head ---
 if(d.head!==false){const jw=d.jaw||1,nk=d.neck||1,no=d.nose||1,hs=[];
  let H=join(.04,oval([0,1.985,.004],[.138,.142,.148]),oval([0,1.905,-.03],[.108*jw,.085,.108]),oval([0,1.862,-.075],[.062*jw,.044,.056]));
  H=join(.02,H,oval([0,2.008,-.118],[.1,.022,.036]),oval([.062,1.925,-.098],[.045,.034,.036]),oval([-.062,1.925,-.098],[.045,.034,.036]));
  H=carve(.018,H,oval([.054,1.972,-.158],[.036,.021,.026]));H=carve(.018,H,oval([-.054,1.972,-.158],[.036,.021,.026]));
  H=join(.014,H,cone([0,1.978,-.146],[0,1.944,-.162-.012*no],.009,.0135*no),oval([0,1.938,-.154],[.022*no,.014*no,.02]),oval([.014*no,1.934,-.15],[.012*no,.011*no,.014]),oval([-.014*no,1.934,-.15],[.012*no,.011*no,.014]),oval([.138,1.955,.012],[.02,.038,.027]),oval([-.138,1.955,.012],[.02,.038,.027]));
  add(H,[-.18,1.8,-.22],[.18,2.15,.18],.0165,['head'],d.skin,{pid:5,dy:HEAD_DROP});
  add(join(.05,cone([0,1.66,.022],[0,1.87,.018],.078*nk,.07*nk),cone([0,1.74,.02],[0,1.6,.03],.074*nk,.12*nk)),[-.2,1.5,-.15],[.2,1.9,.17],.022,['chest','neck','head'],d.skin,{soft:.03,pid:5})}
 // --- trousers ---
 const pl=d.pants_len===undefined?1:d.pants_len,bag_=d.baggy||0,lr=(r)=>r*leg+bag_;
 const legOf=(sx,fat)=>{const h=[sx*.098,1.03,0],k=[sx*.135,.56,-.004],a=[sx*.14,.14,0];return d.legLin?join(.03,cone(h,k,.118*leg+fat,.074*leg+fat),cone(k,a,.07*leg+fat,.046*leg+fat)):join(.03,cone(h,mid(h,k,.55),.118*leg+fat,.1*leg+fat),cone(mid(h,k,.5),k,.1*leg+fat,.077*leg+fat),cone(k,mid(k,a,.32),.074*leg+fat,.076*leg+fat),cone(mid(k,a,.3),a,.076*leg+fat,.052*leg+fat))};
 if(d.pants!==null){const end=pl>=1?.13:1.03-.9*pl;let f=join(.05,cone([-.055,1.04,0],[.055,1.04,0],.13*waist+bag_*.6,.13*waist+bag_*.6),legOf(1,bag_+.004),legOf(-1,bag_+.004));
  const tp=d.pants_top||1.18;f=cut(f,block([0,tp+.42,0],[1,.42,1],.001));f=cut(f,block([0,end-.6,0],[1,.6,1],.001));
  const kn=(x,y,z)=>{const k=Math.exp(-((y-.55)*(y-.55))/.012)+Math.exp(-((y-.95)*(y-.95))/.006)+.8*Math.exp(-((y-.2)*(y-.2))/.01);return Math.sin(y*75+x*14*Math.sign(x)+z*18)*k+Math.sin(y*22+z*30)*.35};
  add(wrinkle(f,cloth*1.25,kn),[-.27-bag_-.05*leg,end,-.18-bag_-.04*leg],[.27+bag_+.05*leg,1.19,.18+bag_+.04*leg],.024,['hips','thighR','thighL','shinR','shinL'],d.pants,{soft:.045,pid:6})}
 for(const[s,sx]of[['R',1],['L',-1]]){const X=sx*.14,sk=d.shoeK||1,sl=d.shoeL||sk,bh=d.boot===undefined?.34:d.boot,F=(y)=>y;
  if(pl<1&&d.shinC!==null)add(slice(legOf(sx,0),(x,y,z)=>y-(1.03-.9*pl+.14)),[X-.13,.1,-.13],[X+.13,.7,.13],.022,['thigh'+s,'shin'+s],d.shinC===undefined?d.skin:d.shinC,{soft:.03,pid:7});
  const up=join(.04,oval([X,.085*sk,-.075*sl],[.09*sk,.066*sk,.148*sl]),oval([X,.1,.012],[.084*sk,.085*sk,.092*sk]),cone([X,.12,.004],[X,Math.max(.17,bh-.05),.004],.074*Math.min(sk,1.1),(bh>.24?.082:.066)*Math.min(sk,1)));
  let shoe=cut(up,block([X,-.02,0],[.4,.055,.6],.002));shoe=cut(shoe,block([X,Math.max(.21,bh)+.3,0],[.4,.3,.6],.001));
  add(shoe,[X-.15*sk,.03,-.25*sl-.02],[X+.15*sk,Math.max(.22,bh)+.01,.14*sk],.0195,bh>.24?['foot'+s,'shin'+s]:['foot'+s],d.shoe,{soft:.02,pid:8});
  if(d.plat)add((x,y,z)=>{let v=Math.max(up(x,.088*sk,z)-.024,Math.abs(y-.04)-.042);if(y<.02)v+=.0035*Math.max(0,Math.sin(z*115));return v},[X-.18*sk,-.03,-.3*sl],[X+.18*sk,.1,.17*sk],.0185,['foot'+s],d.sole||0x1b181a,{pid:9});else add((x,y,z)=>Math.max(up(x,.088*sk,z)-.004,Math.abs(y-.024)-.024),[X-.14*sk,-.01,-.24*sl],[X+.14*sk,.06,.13*sk],.0185,['foot'+s],d.sole||0x1b181a,{pid:9})}
 return L}
// ----- a face: eyes set into the sockets, brows and a mouth. Angry by default; this is the end of the world -----
function face(d){const o=(c,rx,ry,rz,x,y,z,rot,far,glow)=>({c,at:[x,y,z],rot,size:far?.2:Math.max(rx,ry,rz),far:far||undefined,on:'head',glow,line:false,scale:[rx,ry,rz],geo:n=>new THREE.SphereGeometry(1,Math.max(8,n),6)}),t=d.scowl===undefined?.2:d.scowl,out=[];
 if(d.eyes!==false)for(const s of[-1,1]){out.push(o(0xf3eee6,.0265,.0165,.013,s*.054,.832,-.141,[0,0,0],1),o(d.iris||0x2c1c14,.0125,.0135,.007,s*.0515,.831,-.151,[0,0,0],1),o(0xffffff,.0034,.0034,.003,s*.0515+.005,.837,-.1575),o(d.lid||d.skin,.031,.0085,.016,s*.0545,.847,-.1435,[0,0,s*t*.6],1));
  if(d.brow!==null)out.push(o(d.brow||0x241811,.041,.0105,.014,s*.057,.873-Math.abs(t)*.012,-.146,[0,s*-.25,s*t],1))}
 if(d.mouth!==null)out.push(o(d.mouth||0x7d3f36,.034,.0062,.012,0,.759,-.131),o(d.lip||d.skin,.03,.0085,.013,0,.747,-.1285));return out}
// ---------- the one material: flat bold colour, soft shadow in the creases, a warm rim ----------
const UT={value:0};
// `tuck`: how many metres a point is worn under what hangs over it (GLSL, from `position` and `pid`). It is drawn in the same place but counts as that much further away, so a loose hem always lies over it. Not on the first-person sleeves (no skeleton), which wear the same material
const under=(v,tuck)=>tuck?v.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_SKINNING\n {float pid=floor(aux.z*32.0+.5),tk='+tuck+';if(tk>0.0){vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.0+tk/max(.3,length(mvPosition.xyz))),1.0);gl_Position.z=q.z/q.w*gl_Position.w;}}\n#endif'):v;
function finish(m,paint,tuck){const whole=paint;let top='';if(paint)paint=paint.replace(/\/\*TOP\*\/([\s\S]*?)\/\*END\*\//,(_,t)=>{top=t;return''}); /* a paint may bring its own functions, between TOP and END */
 m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.vertexShader='attribute vec3 aux;varying vec3 vAux;varying vec3 vBind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBind=position;vAux=aux;');s.vertexShader=under(s.vertexShader,tuck);
  s.fragmentShader='uniform float uT;varying vec3 vAux;varying vec3 vBind;\n'+(paint&&paint.indexOf('//FX')>=0?s.fragmentShader.replace('void main() {',FXGLSL+top+'void main() {'):s.fragmentShader).replace('#include <color_fragment>','#include <color_fragment>\n'+(paint?'float pid=floor(vAux.z*32.0+.5);\n'+paint:'')+'\ndiffuseColor.rgb*=mix(.5,1.06,vAux.x);')
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n'+(paint&&paint.indexOf('//GLOSS')>=0?'specularStrength*=((pid>.5&&pid<2.5)||(pid>3.5&&pid<4.5)||(pid>5.5&&pid<6.5))?'+(paint.indexOf('//METAL')>=0?'.3':'1.0')+':.03;':''))
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(.13+vAux.y*1.6);'+(paint&&paint.indexOf('//GLOSS')>=0?'\n if((pid>.5&&pid<2.5)||(pid>3.5&&pid<4.5)||(pid>5.5&&pid<6.5)){vec3 rf=reflect(-normalize(vViewPosition),normal);float sk=smoothstep(.18,.5,rf.y)*(1.0-smoothstep(.62,.9,rf.y)),sd=smoothstep(.55,.72,abs(rf.x))*(1.0-smoothstep(.82,.95,abs(rf.x)))*smoothstep(-.6,.2,rf.y);totalEmissiveRadiance+=vec3(.30,.27,.36)*(sk*.36+sd*.3)'+(paint.indexOf('//METAL')>=0?'*.55':'')+';}':''))
   .replace('#include <fog_fragment>','float rim=pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.0,1.0),3.0);gl_FragColor.rgb+=vec3(1.0,.64,.42)*rim*.3*(.35+gl_FragColor.rgb);\n#include <fog_fragment>')};
 m.customProgramCacheKey=()=>'body'+(paint||'')+(tuck||'');m.clone=function(){return finish(new THREE.MeshPhongMaterial().copy(this),whole,tuck)};return m}
const mats={};const material=(paint,tuck)=>mats[(paint||'')+(tuck||'')]||(mats[(paint||'')+(tuck||'')]=finish(new THREE.MeshPhongMaterial({vertexColors:true,specular:paint&&paint.indexOf('//GLOSS')>=0?0x55555f:0x1c1614,shininess:paint&&paint.indexOf('//GLOSS')>=0?110:14,skinning:true,side:THREE.DoubleSide}),paint,tuck));
function inkFinish(m,tuck){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*.0085;');if(tuck)s.vertexShader='attribute vec3 aux;\n'+under(s.vertexShader,tuck)};m.customProgramCacheKey=()=>'ink'+(tuck||'');m.clone=function(){return inkFinish(new THREE.MeshBasicMaterial().copy(this),tuck)};return m}
const ink=inkFinish(new THREE.MeshBasicMaterial({color:0x1b100e,side:THREE.BackSide,skinning:true})),inks={},inkOf=t=>t?inks[t]||(inks[t]=inkFinish(ink.clone(),t)):ink;
// ---------- geometry for one look at one level of detail (0 close up, 1 middle, 2 far) ----------
// Built a sliver at a time (it is a generator), so a new look can be prepared during play without costing a frame
const shapes={},jobs=new Map(),RES=[1.4,2.1,3.2],nameOf=(key,lod,tag)=>key+'/'+lod+'/'+(tag||0);
function geometry(key,spec,lod,tag){const id=nameOf(key,lod,tag);if(shapes[id])return shapes[id];const g=jobs.get(id)||shape(id,spec,lod,tag);while(!g.next().done);jobs.delete(id);return shapes[id]}
// ask for a look ahead of time: all three levels of detail. `now` puts it at the front of the line
function prepare(key,spec,tag,now){const add=[];for(const lod of[1,2,0]){const id=nameOf(key,lod,tag);if(shapes[id])continue;add.push([id,jobs.get(id)||shape(id,spec,lod,tag)]);if(now)jobs.delete(id)}
 if(now){const rest=[...jobs];jobs.clear();for(const[a,b]of[...add,...rest])jobs.set(a,b)}else for(const[a,b]of add)jobs.set(a,b)}
function work(ms){if(!jobs.size)return;const end=performance.now()+ms;for(const[id,g]of jobs){for(;;){if(g.next().done){jobs.delete(id);break}if(performance.now()>=end)return}if(performance.now()>=end)return}}
function* shape(id,spec,lod,tag){const S=spec(),bag=new Bag(),nets=panelsOf(S),W=S.wear?wearing(S.wear):null,hard=W&&(W.hard=S.hard,W.panels=panelsOf(S)),dye=p=>tag&&p.c===S.tag?{...p,c:tag}:p,res=lod?RES[lod]*(S.crowd?lod===1?1.22:1.1:1):S.res||RES[0];
 for(const q of S.skin||[])yield* skinPiece(bag,dye(q),res);
 const softN=bag.idx.length/3;for(const o of[-1,1]){const s=o<0?'L':'R',lists=[['thigh',S.thigh],['shin',S.shin],['arm',S.arm&&(o=>S.arm(J['uarm'+s],J['farm'+s],J['hand'+s],o))]];
  for(const[where,f]of lists)if(f)for(const p of f(o)){yield* hardPiece(bag,dye(p),where,o,lod,W,S.crowd);yield}}
 for(const p of S.body||[]){yield* hardPiece(bag,dye(p),'body',0,lod,W,S.crowd);yield}
 const g=new THREE.BufferGeometry(),n=bag.count,u8=(a,k)=>{const v=new Uint8Array(a.length);for(let i=0;i<a.length;i++)v[i]=clamp(Math.round(a[i]*255),0,255);return new THREE.BufferAttribute(v,k,true)};
 g.setAttribute('position',new THREE.Float32BufferAttribute(bag.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(bag.n,3));g.setAttribute('color',u8(bag.c,3));
 for(let i=2;i<bag.x.length;i+=3)bag.x[i]/=32;g.setAttribute('aux',new THREE.Float32BufferAttribute(bag.x,3));
 g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(bag.si),4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(bag.sw,4));
 shapes[id+'#']={soft:softN,all:bag.idx.length/3,line:bag.line.length/3};const I=n>65535?Uint32Array:Uint16Array;g.setIndex(new THREE.BufferAttribute(new I(bag.idx),1));g.boundingSphere=new THREE.Sphere(V3(0,1,0),1.7);
 let line=null;if(lod===0){line=new THREE.BufferGeometry();for(const k of['position','normal','skinIndex','skinWeight',...(S.tuck?['aux']:[])])line.setAttribute(k,g.attributes[k]);line.setIndex(new THREE.BufferAttribute(new I(bag.line),1));line.boundingSphere=g.boundingSphere}
 shapes[id]={g,line,tris:(bag.idx.length+(line?bag.line.length:0))/3}}
// ---------- pose data handed to the graphics card: one small texture of bone matrices per character ----------
class Rig{constructor(size=16){this.boneMatrices=new Float32Array(size*size*4);this.boneTextureSize=size;this.boneTexture=new THREE.DataTexture(this.boneMatrices,size,size,THREE.RGBAFormat,THREE.FloatType);this.bones=NAMES;this.frame=-1;this.dirty=true;this.sc=new Float32Array(N).fill(1);this.tall=0;this.long=null;this.pos=REST.map(v=>v.clone());this.q=NAMES.map(()=>new THREE.Quaternion())}
 // `h`: how much taller than everyone else, all of it in the legs. Looks only
 stretch(h){this.tall=h;if(h){const k=1+h/(THIGH+SHIN);this.long=new Float32Array(N);for(const n of['thighR','thighL','shinR','shinL'])this.long[ID[n]]=k}return this}
 update(){if(this.dirty){this.boneTexture.needsUpdate=true;this.dirty=false}}
 computeBoneTexture(){return this}
 bake(){const m=this.boneMatrices;for(let i=0;i<N;i++){const q=this.q[i],p=this.pos[i],r=REST[i],o=i*16,x2=q.x+q.x,y2=q.y+q.y,z2=q.z+q.z,xx=q.x*x2,xy=q.x*y2,xz=q.x*z2,yy=q.y*y2,yz=q.y*z2,zz=q.z*z2,wx=q.w*x2,wy=q.w*y2,wz=q.w*z2;
   let a=1-yy-zz,b=xy+wz,c=xz-wy,d=xy-wz,e=1-xx-zz,f=yz+wx,g=xz+wy,h=yz-wx,k=1-xx-yy;
   const sc=this.sc[i];if(sc!==1){ // thinner across the bone (first person arms only): scale the rest pose across the bone's own axis before turning it
    const u=AX[i],t=1-sc,ux=u.x,uy=u.y,uz=u.z,rx_=a*ux+d*uy+g*uz,ry_=b*ux+e*uy+h*uz,rz_=c*ux+f*uy+k*uz;
    a=sc*a+t*ux*rx_;b=sc*b+t*ux*ry_;c=sc*c+t*ux*rz_;d=sc*d+t*uy*rx_;e=sc*e+t*uy*ry_;f=sc*f+t*uy*rz_;g=sc*g+t*uz*rx_;h=sc*h+t*uz*ry_;k=sc*k+t*uz*rz_}
   const lg=this.long&&this.long[i];if(lg){ // a taller character: the leg bones are longer, not thicker
    const u=AX[i],t=lg-1,ux=u.x,uy=u.y,uz=u.z,rx_=a*ux+d*uy+g*uz,ry_=b*ux+e*uy+h*uz,rz_=c*ux+f*uy+k*uz;
    a+=t*ux*rx_;b+=t*ux*ry_;c+=t*ux*rz_;d+=t*uy*rx_;e+=t*uy*ry_;f+=t*uy*rz_;g+=t*uz*rx_;h+=t*uz*ry_;k+=t*uz*rz_}
   m[o]=a;m[o+1]=b;m[o+2]=c;m[o+3]=0;m[o+4]=d;m[o+5]=e;m[o+6]=f;m[o+7]=0;m[o+8]=g;m[o+9]=h;m[o+10]=k;m[o+11]=0;
   m[o+12]=p.x-a*r.x-d*r.y-g*r.z;m[o+13]=p.y-b*r.x-e*r.y-h*r.z;m[o+14]=p.z-c*r.x-f*r.y-k*r.z;m[o+15]=1}
  this.dirty=true}
 dispose(){this.boneTexture.dispose()}}
// every body part of a character: groups the game already moves (g, b, legs, knees, gun, models) plus the smooth body
let made=0;
function build(o,key,spec,tag){const S=spec(),rig=new Rig((panelsOf(S),S.bones>144?32:S.bones>64?24:16)).stretch(S.tall||0),L=[0,1,2].map(i=>null),top=geometry(key,spec,S.crowd?1:0,tag),m=new THREE.SkinnedMesh(top.g,material(S.paint,S.tuck)),l=new THREE.SkinnedMesh(top.line||top.g,inkOf(S.inkTuck||S.tuck));
 for(const q of[m,l]){q.bindMode='detached';q.bind(rig,new THREE.Matrix4());q.frustumCulled=true;o.g.add(q)}m.castShadow=true;l.visible=!!top.line;
 o.body={cloth:hangCloth(S),rig,mesh:m,line:l,key,spec,tag,lod:S.crowd?1:0,crowd:!!S.crowd,tris:top.tris,phase:Math.random(),run:0,gait:1,vx:0,vz:0,ax:0,az:0,px:null,pz:0,py:0,dir:[0,-1],hand:[V3(),V3()],fresh:true,flinch:0,seed:(made++*2.399)%6.283,style:S.gait||{}};
 // cloth and other loose things hang from the chest
 const hook=o.body.hook=new THREE.Group();hook.matrixAutoUpdate=false;o.g.add(hook);
 for(const[k,make,mat]of[['decal',S.decal,S.decalMat],['print',S.print,S.printMat],['patch',S.patch,S.patchMat]])if(make){const d=new THREE.SkinnedMesh(make(top.g),mat());d.bindMode='detached';d.bind(rig,new THREE.Matrix4());d.frustumCulled=true;d.geometry.boundingSphere=top.g.boundingSphere;o.g.add(d);o.body[k]=d}
 if(S.chain)CHAIN.add(o);if(S.neck)NECK.add(o);pose(o,.016,0);return o}
function setLod(o,lod){const b=o.body;if(b.lod===lod&&b.set)return;b.set=true;b.lod=lod;const q=geometry(b.key,b.spec,lod,b.tag);b.mesh.geometry=q.g;b.line.visible=!!q.line;if(q.line)b.line.geometry=q.line;
 if(b.crowd)o.models[0].children[1].geometry=lod?CHARS.kit.scrap:CHARS.kit.liteGeo(0)}
// ---------- posing ----------
const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),qi=new THREE.Quaternion(),e0=new THREE.Euler(),UP=V3(0,1,0),X_=V3(1,0,0);
const va=V3(),vb=V3(),vc=V3(),vd=V3(),ve=V3(),vf=V3(),vg=V3(),vh=V3(),vk=V3(),vm=V3(),bx=V3(),by=V3(),bz=V3(),m0=new THREE.Matrix4(),m1=new THREE.Matrix4();
// each bone's resting frame, so aiming it is one multiplication
function frame(dir,ref,out){by.copy(dir).normalize();bx.copy(by).cross(ref).normalize();bz.copy(bx).cross(by);return out.makeBasis(bx,by,bz)}
const BIND=NAMES.map(n=>{const a=J[n],c=J[END[n]],arm=/arm|hand/.test(n),foot=/foot/.test(n);return frame(V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),arm?V3(0,0,1):foot?V3(0,1,0):V3(0,0,-1),new THREE.Matrix4()).transpose()});
const AX=NAMES.map(n=>{const a=J[n],c=J[END[n]];return V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()});
const aim=(r,i,dir,ref)=>{frame(dir,ref,m0).multiply(BIND[i]);r.q[i].setFromRotationMatrix(m0)};
const place=(r,i)=>{const p=PAR[i];r.pos[i].copy(OFF[i]).applyQuaternion(r.q[p]).add(r.pos[p])};
const FIST=.068,kneeOut=V3(),endOut=V3(),sideOut=V3(),dirT=V3();
function ik(a,t,pole,l1,l2){dirT.copy(t).sub(a);let L=dirT.length()||1e-4;dirT.divideScalar(L);L=clamp(L,Math.abs(l1-l2)+.02,(l1+l2)*.9985);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
 sideOut.copy(pole).addScaledVector(dirT,-pole.dot(dirT));if(sideOut.lengthSq()<1e-6)sideOut.set(0,0,-1);sideOut.normalize();kneeOut.copy(a).addScaledVector(dirT,x).addScaledVector(sideOut,h);endOut.copy(a).addScaledVector(dirT,L)}
const rot=(x,y,z)=>q0.setFromEuler(e0.set(x,y,z,'YXZ'));
const FREE={};
// st is the same movement state the old animation used; x carries aiming, pitch, speeds and so on
// one overhead strike, as key moments: ready, wound up over the shoulder, blade at the top, landing, driven through, ready again
const SWING={reverse:false,t:[0,.13,.27,.4,.58,1],square:[.45,1.0,.7,-.62,-.55,.45],
 knife:[[.31,.34,-.36],[.36,1.02,.14],[.24,1.09,-.3],[.05,.42,-.8],[-.1,.1,-.66],[.31,.34,-.36]],free:[[-.13,.4,-.46],[-.12,.56,-.56],[-.14,.5,-.55],[-.4,.24,-.02],[-.42,.2,.04],[-.13,.4,-.46]],
 blade:[.7,-.25,.05,1.2,1.32,.7]}; // blade: how far the point leans from straight up out of the fist to straight along the arm
function strikeAt(list,q,out){if(!q)return out?out.set(...list[0]):list[0];let i=1;while(i<5&&q>SWING.t[i])i++;let k=clamp((q-SWING.t[i-1])/(SWING.t[i]-SWING.t[i-1]),0,1);k=i===3?k*k:i===5?smooth(k):k*(2-k);const a=list[i-1],b=list[i];return out?out.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k):a+(b-a)*k}
const KX=V3(),KY=V3(),KZ=V3(),KD=V3(),KN_=V3(),bladeAxis=ID_=>{const a=J[ID_],b=J['tip'+ID_.slice(-1)];return V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()},FD={R:bladeAxis('handR'),L:bladeAxis('handL')};
// the knife sits in the closed fist: pommel at the heel of the hand, blade out past the thumb
function wield(o,S){const w=o.models[2]&&o.models[2].children[1];if(!w)return;const r=o.body.rig,i=ID['hand'+S],s=CHARS.kit.HOLD[2].size,a=strikeAt(SWING.blade,o.strike),up=S==='R'?1:-1;
 KD.copy(FD[S]).applyQuaternion(r.q[i]);KN_.set(0,0,1).applyQuaternion(r.q[i]);KN_.crossVectors(KD,KN_).multiplyScalar(up).normalize(); // out of the thumb side
 KZ.copy(KN_).multiplyScalar(-Math.cos(a)).addScaledVector(KD,-Math.sin(a));KY.copy(KD).multiplyScalar(-Math.cos(a)).addScaledVector(KN_,Math.sin(a));if(SWING.reverse){KZ.copy(KN_).multiplyScalar(Math.cos(a*.45)).addScaledVector(KD,-Math.sin(a*.45));KY.copy(KD).multiplyScalar(-Math.cos(a*.45)).addScaledVector(KN_,-Math.sin(a*.45))} // the other hold: point down past the little finger
 KX.crossVectors(KY,KZ);
 m0.makeBasis(KX,KY,KZ);KN_.copy(r.pos[i]).addScaledVector(KD,FIST).addScaledVector(KZ,-.068*s);m0.scale(KX.set(s,s,s)).setPosition(KN_);
 o.blade=(o.blade||new THREE.Matrix4()).copy(m0); // seen from the feet, for the trail
 o.b.updateMatrix();o.gun.updateMatrix();m1.multiplyMatrices(o.b.matrix,o.gun.matrix);w.matrixAutoUpdate=false;w.matrix.copy(m1.invert().multiply(m0));w.matrixWorldNeedsUpdate=true}
const GF={x:0,y:0,z:0};
function pose(o,dt,st,x=FREE){if(o.knife&&o.strike>0&&o.strike<.7&&(st===0||st===5||st===6))st=12;const p=o.body,r=p.rig,g=o.g,b=o.b,I=ID;dt=clamp(dt,1e-4,.1);const ease=k=>1-Math.exp(-k*dt);
 // speed as the body actually moved, seen from the way it faces
 const gp=g.position;if(p.px===null||Math.abs(gp.x-p.px)+Math.abs(gp.z-p.pz)>4){p.px=gp.x;p.pz=gp.z}
 const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),wx=clamp((gp.x-p.px)/dt,-30,30),wz=clamp((gp.z-p.pz)/dt,-30,30);p.px=gp.x;p.pz=gp.z;
 const rx=c*wx-s*wz,rz=s*wx+c*wz,k0=ease(18),ox=p.vx,oz=p.vz;p.vx+=(rx-p.vx)*k0;p.vz+=(rz-p.vz)*k0;
 const vx=p.vx,vz=p.vz,speed=Math.hypot(vx,vz);p.ax+=(clamp((vx-ox)/dt,-40,40)-p.ax)*ease(7);p.az+=(clamp((vz-oz)/dt,-40,40)-p.az)*ease(7);
 p.t=(p.t||p.seed)+dt;const G=p.style,dead=x.dead||0,onFoot=!dead&&(st===0||st===6||st===4),moving=onFoot&&speed>.45,low=st===4;
 p.gait+=((onFoot?1:0)-p.gait)*ease(onFoot?14:22);p.run+=((moving?Math.min(1,speed/2.6):0)-p.run)*ease(10);
 const sprint=clamp((speed-7.5)/5,0,1),sh=o.a&&!x.crowd&&!low?1-.06*sprint:1,half=(low?.3:Math.min(.56,.3+.045*speed)+.05*sprint)*sh,duty=(low?.6:(speed<4?.6-.24*clamp((speed-1)/3,0,1):.36+.02*(1-sprint)-.06*sprint))*sh,stride=2*half/duty;
 if(moving){p.phase=(p.phase+speed*dt/stride)%1;const d=ease(20);p.dir[0]+=(vx/speed-p.dir[0])*d;p.dir[1]+=(vz/speed-p.dir[1])*d}
 const w=p.gait,run=p.run,ph=p.phase*6.2832,RN=o.a&&!x.crowd&&!low?run*w:0,SP=RN*sprint; // RN, SP: a survivor running, and flat out
 if(x.crowd){ // raiders have no animation of their own: a hunched, loping scavenger
  const h=G.hunch===undefined?.1:G.hunch;b.rotation.set(-(h+.05*run)+(x.tilt||0),0,Math.sin(ph)*.035*run);b.position.set(0,1.12-.02*run,0);o.gun.rotation.set(h+.05*run-.06*run*Math.sin(ph*2),.05*Math.sin(ph)*run,0);o.gun.position.set(0,.012*Math.sin(ph*2+.6)*run,0)}
 if(onFoot&&!low){const want=(x.crowd?1.125-.025*run:1.11-.05*run)-.03*sprint+.015*SP+Math.sin(ph*2+1)*(.034+.012*SP)*run+(1-run)*Math.sin(p.t*1.9)*.005;b.position.y+=(want-b.position.y)*w}
 if(onFoot&&o.a&&o.a.dip&&!x.crowd&&!x.snap)b.position.y-=(.43-.19*run)*o.a.dip*w; // landing: the knees give, then straighten
 b.position.z-=.05*RN+.15*SP; // hips well ahead of the feet: at the end of each stride the back leg and the back make one straight line
 if(b.scale.x>1.01&&p.was<=1.01)p.flinch=1;p.was=b.scale.x;p.flinch*=Math.exp(-9*dt);const fl=p.flinch,fs=Math.sin(p.seed*7);
 const bq=b.quaternion,bp=b.position;
 // --- hips and spine: lean into speed changes, shoulders counter the hips, chest hinges up in the belly slide ---
 r.pos[0].set(0,-.1,0).applyQuaternion(bq).add(bp);r.pos[0].x+=Math.sin(ph)*.016*run*w;const lk=1+r.tall/(THIGH+SHIN);if(r.tall)r.pos[0].add(va.set(0,r.tall,0).applyQuaternion(bq));
 const side=o.gun.scale.x<0?-1:1,lift=(o.bent||0)*.75,lean=clamp(-p.az*.009,-.22,.22)*w,bank=clamp(-p.ax*.008,-.2,.2)*w,twist=Math.sin(ph)*.16*run*w*(1-.4*sprint),breath=Math.sin(p.t*1.9)*.014*(1-run),tumble=st===1||st===2||st===7||st===18||dead>0,square=x.dual?0:-side*(1-.6*((o.tac||0)))*(o.knife&&!tumble?strikeAt(SWING.square,o.strike):tumble?.12:x.square===undefined?.4:x.square)*(1-dead);
 r.q[0].copy(bq).multiply(rot(0,twist*.8,-Math.sin(ph)*.045*run));place(r,1);
 r.q[1].copy(bq).multiply(rot(lift*.4+lean*.5+fl*.05,square*.4,bank*.5));place(r,2);
 r.q[2].copy(bq).multiply(rot(lift+lean+breath+fl*.11,square-twist*.7+fl*fs*.16,bank+fl*fs*.05));place(r,3);
 // the head stays level and on the target
 q1.copy(r.q[2]);if(!tumble){q2.setFromEuler(e0.set((x.pitch||0)*.7-.06*RN-.14*SP+(x.crowd?.02*Math.sin(p.t*2.3):0)-fl*.1,x.look||0,(x.crowd?.05*Math.sin(p.t*1.3):0),'YXZ'));q1.slerp(q2,.86)}else if(st===18)q1.multiply(rot(.6*(o.arch||0),0,0));else if(dead)q1.multiply(rot(.35*dead,0,.25*dead*fs));
 r.q[3].copy(r.q[2]).slerp(q1,.5);place(r,4);r.q[4].copy(q1);
 // on sloping ground (SouthWood's banks) each foot finds its own height, and the hips of everybody but you sink a little so the lower foot can reach
 const gf=p.gf||(p.gf=[0,0,0]),hilly=HILL!==null&&onFoot&&g.parent===scene;if(!hilly)gf[0]=gf[1]=gf[2]=0;let rise=0;
 if(hilly){const h=hillAt(gp.x,gp.z);if(h!==null&&Math.abs(h-gp.y)<.4){const a=hillAt(gp.x-s*.25,gp.z-c*.25),z=hillAt(gp.x+s*.25,gp.z+c*.25);if(a!==null&&z!==null)rise=clamp((a-z)*2,-.9,.9)*.8}} // rise: how steep it is the way he faces; the soles tip with it
 if(hilly&&(typeof me==='undefined'||o!==me)){const want=-Math.min(.24,Math.max(0,-Math.min(gf[0],gf[1]))*.6);gf[2]+=(want-gf[2])*ease(12);r.pos[0].y+=gf[2]}
 // --- legs ---
 for(let i=0;i<2;i++){const S=i?'R':'L',sx=i?1:-1,T=I['thigh'+S],K=I['shin'+S],F=I['foot'+S],hip=o.legs[i],knee=o.knees[i];
  r.q[T].copy(r.q[0]);r.pos[T].copy(OFF[T]).applyQuaternion(r.q[0]).add(r.pos[0]);const root=r.pos[T];
  q1.copy(bq).multiply(hip.quaternion);va.copy(hip.position).applyQuaternion(bq).add(bp);vb.set(0,-.52,0).applyQuaternion(q1).add(va);q1.multiply(knee.quaternion);vc.set(0,-.47,0).applyQuaternion(q1).add(vb); // the old rig's knee and ankle
  const u=(p.phase+i*.5)%1;let along,up=0,toe=0; // planted while it travels back under you, lifted on the way forward
  if(u<duty){along=half*(1-2*u/duty);toe=u/duty>.72?-(u/duty-.72)*2.1:u/duty<.14?(1-u/duty/.14)*.22*run:0}
  else{const k=(u-duty)/(1-duty);along=half*(2*smooth(k)-1);up=Math.sin(Math.PI*Math.min(1,k*1.15))*(low?.13:(.1+.05*Math.min(speed,4.5))+.15*sprint);toe=-Math.sin(Math.PI*k)*.85}
  // a runner's ankle: flat under him, the heel peels up until he pushes off his toes, the foot trails pointed behind him, then it is pulled up again before it lands
  let peel=0,trail=0,reach=0;const AN=RN*clamp(-p.dir[1]*1.7-.4,0,1);if(AN>.01){const k=(u-duty)/(1-duty),s=u/duty;if(u<duty){peel=smooth((s-.42)/.58);up+=.17*AN*Math.sin(1.15*peel)}else{peel=1-smooth(k/.16);trail=1-smooth((k-.3)/.36);reach=smooth((k-.8)/.2);up+=.155*AN*(1-smooth(k/.4))}}
  const wide=sx*(.14-.04*run-.022*RN-.013*SP)*(G.wide||1),drive=.1*RN;
  if(u>=duty)up+=.1*SP*Math.sin(Math.PI*Math.min(1,(u-duty)/(1-duty)*1.5))+.17*SP*smooth(((u-duty)/(1-duty)-.3)/.25)*(1-smooth(((u-duty)/(1-duty)-.78)/.22)); // the heel snaps up behind before the knee comes through, and the knee stays high until he reaches for the ground
  vd.set(wide+p.dir[0]*(along-drive)*run,.08+up*run,p.dir[1]*(along-drive)*run+(1-run)*sx*(low?.22:.1)+(low?.06:0));vd.lerp(vc,1-w); // where the ankle goes
  if(hilly){const X=gp.x+c*vd.x+s*vd.z,Z=gp.z-s*vd.x+c*vd.z;GF.x=X;GF.z=Z;GF.y=gp.y+.3;let d=floorAt(GF,.04)-gp.y;if(!(d>-.75&&d<.75))d=0;gf[i]+=(d-gf[i])*ease(40);vd.y+=gf[i]*w}
  ve.copy(root).lerp(vc,.5).negate().add(vb);if(ve.lengthSq()<.004)ve.set(0,0,-1);ve.normalize();vf.set(sx*(.12-.1*RN),.05,-1).normalize();ve.lerp(vf,w).normalize();
  ik(root,vd,ve,THIGH*lk,SHIN*lk);vf.copy(sideOut);vg.copy(kneeOut);vh.copy(endOut);
  aim(r,T,va.copy(vg).sub(root),vf);r.pos[K].copy(vg);vk.copy(vh).sub(vg);aim(r,K,vk,vf);r.pos[F].copy(vh);
  // feet lie flat while planted and follow the shin otherwise
  if(AN>.01){let A_=Math.atan2(vk.y,-vk.z);if(A_>1.6)A_-=6.2832; // the way the shin points, 0 straight ahead, a quarter turn down when he stands
   const air=A_+1.5708-1.2*trail,on=u<duty?1:peel>0?peel:reach,flat=u<duty?(u/duty<.14?(1-u/duty/.14)*.2:-1.15*peel):peel>0?-1.15:.2,t=air+(flat-air)*on;toe+=(t-toe)*AN}
  va.set(0,-.12,-1).applyQuaternion(r.q[K]);vb.set(sx*(.08-.06*RN),0,-1).normalize().applyAxisAngle(X_,toe*run);if(rise)vb.y+=rise;va.lerp(vb,w).normalize();vc.copy(vk).negate().normalize();vb.copy(UP);if(AN>.01)vb.applyAxisAngle(X_,toe*run*AN);if(rise)vb.z+=rise;vc.lerp(vb,w).normalize();aim(r,F,va,vc)}
 climb(o,p,dt,st,bq,bp);
 // --- arms: the middle of each fist goes exactly where it holds the gun. With the gun on the other shoulder the arms trade jobs ---
 const gun=o.gun,H=x.hands||GRIP[0],act=x.act,swap=!act&&!x.dual&&gun.scale.x<0;
 // one hand on the gun (tactical sprint, pistol outside aim): the other arm hangs and pumps with the stride
 const own=GRIP.includes(H)&&!dead&&!x.crowd,tacK=own?o.tac||0:0,freeK=own?Math.max(tacK,o.oh||0):0,pump=run*w*(tacK?1:.35+.65*sprint),cs=Math.cos(ph);
 for(let k=0;k<2;k++){const S=k?'L':'R',sx=k?-1:1,C=I['clav'+S],U=I['uarm'+S],F=I['farm'+S],D=I['hand'+S],job=swap?1-k:k,h=H[job];
  r.q[C].copy(r.q[2]);place(r,C);place(r,U);
  va.copy(h);if(job===1&&o.wi===4&&o.pumpK)va.z+=o.pumpK*PUMP_TRAVEL*CHARS.kit.HOLD[4].size;if(act)va.applyQuaternion(act.quaternion).add(act.position);else{va.x*=gun.scale.x;va.applyQuaternion(gun.quaternion).add(gun.position)}va.applyQuaternion(bq).add(bp); // goal, seen from the feet
  if(p.climb>.002&&!(p.vlt&&p.vlt===sx))va.lerp(vb.set(sx*CL.w,CL.y,CL.z).addScaledVector(sideFx(k),1),p.climb);
  if(freeK>.002&&job===1&&!(p.climb>.5)){const f=sx*cs*pump;vb.set(sx*(.1+.07*(1-pump)-(.08+.07*Math.max(0,f))*RN),-.4+.2*Math.max(0,f)*pump-.04*pump+RN*((.1+.17*SP)*Math.max(0,f)+.12*Math.max(0,-f)),-.03-(.3+(f<0?.16:.02)*SP)*f-.05*RN).applyQuaternion(r.q[2]).add(r.pos[U]);
   // flat out: the front fist comes up to the chin, the back arm is thrown long behind
   if(SP>.01){const F_=Math.max(0,sx*cs),R_=Math.max(0,-sx*cs);vb.lerp(vd.set(sx*(.03-.17*F_+.04*R_),-.34+.6*F_-.23*R_,-.09-.17*F_+.29*R_).applyQuaternion(r.q[2]).add(r.pos[U]),SP*tacK)}
   if(st===18)vb.set(sx*(.3+.16*(o.arch||0)),.05+.2*(o.arch||0),-.3+.45*(o.arch||0)).applyQuaternion(r.q[2]).add(r.pos[U]); // the free arm is flung wide
   va.lerp(vb,freeK)}
  vm.set(0,0,-1);if(!act)vm.applyQuaternion(gun.quaternion);if(x.palm&&!k)vm.copy(x.palm);vm.applyQuaternion(bq);
  if(dead){vb.set(sx*(.55+.12*fs*sx),.25,.12*sx*fs).applyQuaternion(r.q[2]).add(r.pos[2]);va.lerp(vb,smooth(dead*1.4))}
  va.sub(r.pos[0]);if(p.fresh)p.hand[k].copy(va);else p.hand[k].lerp(va,x.snap&&tumble?1:ease(tumble?60:swap!==p.swap?20:70));
  // the elbow: out to the side for the arm behind a stock, down for the arm under the barrel
  if(H.long&&!act&&!dead){const in_=1-.55*RN*(1-(o.a?o.a.c.ads:0));job?vc.set(sx*.42*in_,-1,.1):vc.set(sx*(H.wing||1)*in_,-.42-.3*(1-in_),.12+.4*(1-in_))}else vc.set(sx*(x.crowd||x.act?.2:.45),-.8,.35);
  if(p.climb>.002&&!(p.vlt&&p.vlt===sx))vc.lerp(vd.set(sx*(.3+.5*CL.up),-1+.5*CL.up,.15+.75*CL.up),p.climb);
  if(x.elbow&&!k)vc.copy(x.elbow);
  if(freeK>.002){if(job===1){const F_=SP*tacK*clamp(.5+sx*cs*.8,0,1);vd.set(sx*(.5-.38*RN),-.3-.7*F_,.9-1.25*F_)}else vd.set(sx*(.55-.33*RN),-.8,.3+.25*RN);vc.lerp(vd,freeK)}vc.applyQuaternion(r.q[2]);
  if(o.knife&&!job&&o.strike){const k=clamp(1-Math.abs(o.strike-.2)/.2,0,1);vc.lerp(vd.set(sx*1.1,.35,-.5).applyQuaternion(r.q[2]),k)}
  vk.copy(vm);for(let n=0;n<(x.crowd?2:3);n++){vb.copy(p.hand[k]).add(r.pos[0]).addScaledVector(vk,-FIST*(1-dead));
   if(!n){const far=vb.distanceTo(r.pos[U])-.665;if(far>0){vd.copy(vb).sub(r.pos[U]).setLength(Math.min(far,.11));vh.copy(r.pos[U]).sub(r.pos[C]);vd.add(vh);q1.setFromUnitVectors(vh.normalize(),vd.normalize());r.q[C].premultiply(q1);place(r,U)}}
   ik(r.pos[U],vb,vc,UPPER,FORE);vk.copy(endOut).sub(kneeOut).normalize().lerp(vm,(o.knife&&!job?.12:.45)*(1-dead)).normalize()}
  vd.copy(sideOut);ve.copy(kneeOut);vf.copy(endOut);
  aim(r,U,va.copy(ve).sub(r.pos[U]),vd);r.pos[F].copy(ve);vg.copy(vf).sub(ve);aim(r,F,vg,vd);r.pos[D].copy(vf);
  if(freeK>.002&&job===1){vm.set(0,0,-1).applyQuaternion(r.q[2]);vk.lerp(vm,freeK).normalize()}aim(r,D,vk,va.set(-sx,.2,0))}
 p.swap=swap;if(o.knife)wield(o,swap?'L':'R');
 const fresh=p.fresh;p.fresh=false;r.bake();if(p.chain)CHAIN.step(o,dt);if(p.neck)NECK.step(o,dt);if(p.cloth){if(fresh)for(const c of p.cloth)c.on=false;drapeStep(o,dt,st)}const sc=b.scale.x;p.mesh.scale.setScalar(sc);p.line.scale.setScalar(sc);if(p.decal)p.decal.scale.setScalar(sc);if(p.print)p.print.scale.setScalar(sc);if(p.patch)p.patch.scale.setScalar(sc)
 if(p.hook.children.length){m0.makeRotationFromQuaternion(r.q[2]).setPosition(r.pos[2]);p.hook.matrix.copy(m0).multiply(m1.makeTranslation(0,1.14-J.chest[1],0));p.hook.matrixWorldNeedsUpdate=true}}
// ---------- hands on a ledge ----------
// During a mantle both hands leave the gun (it goes on the back) and hold the real edge: o.lip = [height of the edge in the world, distance to it]. CL is where, seen from the feet
const CL={w:.23,y:0,z:0,up:0,rl:0,rr:0},BACKQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,.95,'ZYX')),SFX=new THREE.Vector3();
const sideFx=k=>SFX.set(0,k?CL.rl:CL.rr,0); // during the steps the hands take turns reaching
function climb(o,p,dt,st,bq,bp){if(st===19&&o.lip){p.vlt=o.vlt||1;p.climb=(p.climb||0)+(1-(p.climb||0))*(1-Math.exp(-20*dt));CL.y=o.lip[0]-o.g.position.y;CL.z=0;CL.w=.05;CL.up=.3;CL.rl=CL.rr=0;return}const on=st===12&&!!o.lip,k=on?o.mp||0:1;if(on)p.vlt=o.vlt||0;const want=on?p.vlt?(k>.3?1-smooth(clamp((k-.64)/.14,0,1)):smooth(clamp(k/.12,0,1))):(k>.3?1-smooth(clamp((k-.84)/.14,0,1)):smooth(clamp(k/.1,0,1))):0;p.climb=(p.climb||0)+(want-(p.climb||0))*(1-Math.exp(-(on?34:16)*dt));if(p.climb<.003){p.climb=0;return}
 if(on){const R=o.lip[0]-o.g.position.y,far=o.lip[1],q=clamp((k-.3)/.7,0,1),run=k<.295?k/.3:1,over=smooth(clamp((q-.28)/.28,0,1));
  CL.y=R+.05+.02*over;CL.z=-(far+.07+.26*over);CL.w=.24-.03*over;CL.up=over*(1-smooth(clamp((q-.72)/.2,0,1)));
  if(run<1){const s=run*3,i=Math.min(2,s|0),f=Math.sin((s-i)*Math.PI);const low=Math.min(R+.05,1.45+.75*run);CL.y=low;CL.z=-(far-.06);CL.rl=i%2?f*.22:-.18*(1-run);CL.rr=i%2?-.18*(1-run):f*.22}else CL.rl=CL.rr=0;
  if(p.vlt){CL.y=R+.05;CL.z=-(far+.13);CL.w=.36;CL.up=0;CL.rl=CL.rr=0}}
 if(p.vlt)return; // a vault keeps the gun in the other hand
 // the gun on the back, muzzle up
 const h=CHARS.kit.HOLD[o.wi||0].at,g=o.gun;v_climb.set(h[0],h[1],h[2]).applyQuaternion(BACKQ);g.quaternion.slerp(BACKQ,p.climb);g.position.lerp(v_climb.set(-.12-v_climb.x,.3-v_climb.y,.3-v_climb.z),p.climb)}
const v_climb=new THREE.Vector3();
// ---------- cloth in motion ----------
// The points live in the world, so running, turning, jumping and stopping all pull on them. Worked out in the body's own frame, against the torso, legs and floor
const CAPS=[['hips','chest',.15,.165],['thighR','shinR',.115,.08],['thighL','shinL',.115,.08],['shinR','footR',.08,.07],['shinL','footL',.08,.07]].map(([a,b,r,q])=>[ID[a],ID[b],r,q]);
function drapeStep(o,dt,st){const p=o.body,r=p.rig,m=r.boneMatrices,C=p.cloth,g=o.g,P=g.position,sx=g.scale.x,sy=g.scale.y,cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y),live=p.lod<2;
 const air=st===5||st===1||st===2||st===7||st===18||st===19;p.wind=(p.wind||p.seed*3)+dt;const t=p.wind,steps=live?Math.min(4,Math.max(1,Math.ceil(dt/.009))):0,h=steps?dt/steps:0;
 for(const c of C){const d=c.d,n=d.n,K=d.cols,R=d.R,X=c.x,V=c.v,T=c.t,rest=d.rest;
  // where each point would be if the cloth were stiff
  for(let i=0;i<n;i++){const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2];let u=0,v=0,w=0;for(const[b,k]of d.base[i]){const q=b*16;u+=k*(m[q]*x+m[q+4]*y+m[q+8]*z+m[q+12]);v+=k*(m[q+1]*x+m[q+5]*y+m[q+9]*z+m[q+13]);w+=k*(m[q+2]*x+m[q+6]*y+m[q+10]*z+m[q+14])}T[i*3]=u;T[i*3+1]=v;T[i*3+2]=w}
  let jump=!live||!c.on;
  if(!jump){const a=T[0]*sx,b=T[2]*sx,wx=P.x+cs*a+sn*b-c.w[0],wy=P.y+T[1]*sy-c.w[1],wz=P.z-sn*a+cs*b-c.w[2],D=wx*wx+wy*wy+wz*wz;if(D>2.2)jump=true;c.av[0]=wx/dt;c.av[1]=wy/dt;c.av[2]=wz/dt}
  c.w[0]=P.x+cs*T[0]*sx+sn*T[2]*sx;c.w[1]=P.y+T[1]*sy;c.w[2]=P.z-sn*T[0]*sx+cs*T[2]*sx;
  if(jump){X.set(T);V.fill(0);c.on=live;c.sp=0}
  else{ // the world into this frame of the body
   const ax=(cs*c.av[0]-sn*c.av[2])/sx,ay=c.av[1]/sy,az=(sn*c.av[0]+cs*c.av[2])/sx,sp=Math.hypot(ax,az);c.sp+=(Math.min(14,sp)-c.sp)*(1-Math.exp(-6*dt));
   for(let i=0;i<n;i++){const j=i*3,wx=c.g[j]-P.x,wy=c.g[j+1]-P.y,wz=c.g[j+2]-P.z,a=V[j],b=V[j+2];X[j]=(cs*wx-sn*wz)/sx+ax*dt;X[j+1]=wy/sy+ay*dt;X[j+2]=(sn*wx+cs*wz)/sx+az*dt;V[j]=cs*a-sn*b;V[j+2]=sn*a+cs*b}
   const skirt=d.skirt,strip=!!d.strip,cape=!skirt&&!strip,lk=d.lock,G=strip?(lk?lk.g:12):11,drag=(cape?.85:skirt?.9:.8)*(st===10?.35:1)*(d.air===undefined?1:d.air),q0_=r.q[0],hx=r.pos[0].x,hy=r.pos[0].y,hz=r.pos[0].z;
   // the pelvis' own backward direction, so a cape never swings through to the front
   const bx_=2*(q0_.x*q0_.z+q0_.w*q0_.y),by_=2*(q0_.y*q0_.z-q0_.w*q0_.x),bz_=1-2*(q0_.x*q0_.x+q0_.y*q0_.y),maxZ=o.slung&&o.slung.visible?.42:9,lo_=d.slack||.9,hi_=d.give||1;
   for(let e=0;e<steps;e++){const tt=t-dt+h*(e+1),gust=(.5+.5*Math.sin(tt*.9+p.seed))*.9;
    for(let i=K;i<n;i++){const j=i*3,row=(i/K|0),col=i%K,f=row/(R-1),x=X[j],y=X[j+1],z=X[j+2],k=cape?7-3*f:d.soft?d.soft[0]+(d.soft[1]-d.soft[0])*f:d.k?d.k:skirt?190-120*f:lk?lk.k:60,damp=cape?1.9:skirt?d.damp||6:lk?lk.damp:5;c.o[j]=x;c.o[j+1]=y;c.o[j+2]=z;
     // air, a travelling ripple that grows with speed, gravity, and a little memory of its shape
     const wave=lk?(.22+.3*(.5+.5*Math.sin(tt*lk.gf+lk.ph*2+p.seed*.37))+c.sp*lk.a*.35)*f*Math.sin(tt*(lk.fr+c.sp*.3)-row*1.9+lk.ph):(.7+gust+c.sp*(cape?1.25:skirt?.8:.9))*f*Math.sin(tt*(6+c.sp*.55)-row*1.15+col*.7+p.seed)*(d.stir===undefined?1:d.stir),lift=(d.stir===undefined?1:d.stir)*(cape?.22:.12)*c.sp*f*Math.sin(tt*(3.6+c.sp*.35)+p.seed-row*.7);
     let ux=V[j],uy=V[j+1],uz=V[j+2];const nx=T[j],nz=T[j+2],l=Math.hypot(nx,nz)||1;
     ux+=h*(-drag*ux+k*(T[j]-x)-damp*(ux-ax)+wave*nx/l+lift);uy+=h*(-drag*(skirt?clamp(uy,-2.5,2.5):clamp(uy,-6,6))-(skirt?G*(d.fall||.3):G)+k*(T[j+1]-y)*(cape?.3:1)-damp*(uy-ay));uz+=h*(-drag*uz+k*(T[j+2]-z)-damp*(uz-az)+wave*nz/l+(cape?gust*.8:0));
     const s2=ux*ux+uy*uy+uz*uz;if(s2>900){const q=30/Math.sqrt(s2);ux*=q;uy*=q;uz*=q}
     X[j]=x+(ux-ax)*h;X[j+1]=y+(uy-ay)*h;X[j+2]=z+(uz-az)*h} // steps are taken alongside the moving body, so the result is the same at any frame rate
    for(let i=0;i<K*3;i++)X[i]=T[i];
    for(let it=0;it<2;it++){
     if(cape)for(let row=1;row<R;row++)for(let gap=2;gap<K;gap+=2)for(let col=0;col+gap<K;col++){const i=(row*K+col)*3,j=i+gap*3;let L=0;for(let q=0;q<gap;q++)L+=c.lx[row*K+col+q];L*=.86;const u=X[j]-X[i],v=X[j+1]-X[i+1],w=X[j+2]-X[i+2],D=Math.sqrt(u*u+v*v+w*w)||1e-5;if(D<L){const q=.5*(D-L)/D;X[i]+=u*q;X[i+1]+=v*q;X[i+2]+=w*q;X[j]-=u*q;X[j+1]-=v*q;X[j+2]-=w*q}}
     if(K>1)for(let row=1;row<R;row++)for(let col=0;col<(skirt?K:K-1);col++){if(d.nr&&d.nr[col]===col)continue;const i=(row*K+col)*3,j=(row*K+(col+1)%K)*3,L=c.lx[row*K+col],u=X[j]-X[i],v=X[j+1]-X[i+1],w=X[j+2]-X[i+2],D=Math.sqrt(u*u+v*v+w*w)||1e-5,lo=skirt?.86:.9,want=D>L*1.05?L*1.05:D<L*lo?L*lo:0;if(want){const q=.5*(D-want)/D;X[i]+=u*q;X[i+1]+=v*q;X[i+2]+=w*q;X[j]-=u*q;X[j+1]-=v*q;X[j+2]-=w*q}}
     // a robe keeps its bell shape: the hem may swing only so far
     if(!cape)for(let i=K;i<n;i++){const j=i*3,f=(i/K|0)/(R-1),u=X[j]-T[j],v=X[j+1]-T[j+1],w=X[j+2]-T[j+2],D=Math.sqrt(u*u+v*v+w*w),M_=c.reach*(.25+.75*f);if(D>M_){const q=M_/D;X[j]=T[j]+u*q;X[j+1]=T[j+1]+v*q;X[j+2]=T[j+2]+w*q}}
     // solid things under it
     for(let i=K;i<n;i++){const j=i*3,f=(i/K|0)/(R-1);let x=X[j],y=X[j+1],z=X[j+2];
      if(!d.free)for(let k=0;k<CAPS.length;k++){if(!k&&skirt||d.own!==undefined&&(k-1)%2!==d.own)continue;const Q=CAPS[k],a=r.pos[Q[0]],b=r.pos[Q[1]],ex=b.x-a.x,ey=b.y-a.y,ez=b.z-a.z;let s=((x-a.x)*ex+(y-a.y)*ey+(z-a.z)*ez)/(ex*ex+ey*ey+ez*ez);s=s<0?0:s>1?1:s;const rx=x-a.x-ex*s,ry=y-a.y-ey*s,rz=z-a.z-ez*s,D=Math.sqrt(rx*rx+ry*ry+rz*rz)||1e-5,rad=(Q[2]+(Q[3]-Q[2])*s)*c.fat+(d.pad||(strip?.022:skirt?.05:.035));if(D<rad){const q=rad/D-1;x+=rx*q;y+=ry*q;z+=rz*q}}
      if(cape){const D=(x-hx)*bx_+(y-hy)*by_+(z-hz)*bz_,min=Math.min(.13-.1*f,rest[j+2]*.85);if(D<min){const q=min-D;x+=bx_*q;y+=by_*q;z+=bz_*q}else if(D>maxZ){const q=maxZ-D;x+=bx_*q;y+=by_*q;z+=bz_*q}const top=X[(i%K)*3+1]-.1*(i/K|0);if(y>top&&!air)y=top;else if(y>top+.25)y=top+.25}
      else if(strip){const D=((x-hx)*bx_+(y-hy)*by_+(z-hz)*bz_)*d.back;if(D<.09){const q=(.09-D)*d.back;x+=bx_*q;y+=by_*q;z+=bz_*q}}
      // a ring of cloth that lies on something solid may lift off it, never sink into it
      if(d.shell){const q=i-i%K,n_=K*3;let a=0,b=0,e=0;for(let w_=q*3;w_<q*3+n_;w_+=3){a+=T[w_];b+=T[w_+1];e+=T[w_+2]}a=T[j]-a/K;b=T[j+1]-b/K;e=T[j+2]-e/K;const l_=Math.sqrt(a*a+b*b+e*e)||1,D=((x-T[j])*a+(y-T[j+1])*b+(z-T[j+2])*e)/l_+(d.shell===true?0:d.shell);if(D<0){x-=a/l_*D;y-=b/l_*D;z-=e/l_*D}} /* shell may also be a number: how many metres it may sink */
      // a lock of hair rests against the head and never goes into it: an egg round the skull, in the head's own frame
      if(lk&&lk.skull){const q=ID.head*16,E=lk.skull,u=x-m[q+12],v=y-m[q+13],w=z-m[q+14],a=m[q]*u+m[q+1]*v+m[q+2]*w-E[0],b=m[q+4]*u+m[q+5]*v+m[q+6]*w-E[1],e=m[q+8]*u+m[q+9]*v+m[q+10]*w-E[2],D=Math.sqrt(a*a/(E[3]*E[3])+b*b/(E[4]*E[4])+e*e/(E[5]*E[5]))||1e-5;
       if(D<1){const n_=1/D-1,A_=a*n_,B_=b*n_,C_=e*n_;x+=m[q]*A_+m[q+4]*B_+m[q+8]*C_;y+=m[q+1]*A_+m[q+5]*B_+m[q+9]*C_;z+=m[q+2]*A_+m[q+6]*B_+m[q+10]*C_}}
      // hanging in front of something: it may swing out and sideways, never back through it
      if(lk&&lk.face){const q=d.base[i][0][0]*16,F_=lk.face,a=m[q]*F_[0]+m[q+4]*F_[1]+m[q+8]*F_[2],b=m[q+1]*F_[0]+m[q+5]*F_[1]+m[q+9]*F_[2],e=m[q+2]*F_[0]+m[q+6]*F_[1]+m[q+10]*F_[2],D=(x-T[j])*a+(y-T[j+1])*b+(z-T[j+2])*e+F_[3];if(D<0){x-=a*D;y-=b*D;z-=e*D}}
      if(!air&&y<.025){y=.025;const q=1-Math.min(1,6*h);const gx=c.o[j]-ax*h,gz=c.o[j+2]-az*h;x=gx+(x-gx)*q;z=gz+(z-gz)*q}
      X[j]=x;X[j+1]=y;X[j+2]=z}
     // it does not stretch: each point hangs from the one above
     for(let i=K;i<n;i++){const j=i*3,a=j-K*3,L=c.ly[i],u=X[j]-X[a],v=X[j+1]-X[a+1],w=X[j+2]-X[a+2],D=Math.sqrt(u*u+v*v+w*w)||1e-5;if(D>L*hi_||D<L*lo_){const q=(L*(D>L?hi_:lo_)-D)/D,s=i<2*K?1:.6,e_=1-s;X[j]+=u*q*s;X[j+1]+=v*q*s;X[j+2]+=w*q*s;if(e_){X[a]-=u*q*e_;X[a+1]-=v*q*e_;X[a+2]-=w*q*e_}}}}
    for(let i=K;i<n;i++){const j=i*3;V[j]=(X[j]-c.o[j])/h+ax;V[j+1]=(X[j+1]-c.o[j+1])/h+ay;V[j+2]=(X[j+2]-c.o[j+2])/h+az}
    // take up the last of the slack without turning it into speed, or the hem would whip about on its own
    for(let i=K;i<n;i++){const j=i*3,a=j-K*3,L=c.ly[i],u=X[j]-X[a],v=X[j+1]-X[a+1],w=X[j+2]-X[a+2],D=Math.sqrt(u*u+v*v+w*w)||1e-5;if(D>L*hi_){const q=L*hi_/D;X[j]=X[a]+u*q;X[j+1]=X[a+1]+v*q;X[j+2]=X[a+2]+w*q}}
    // a sleeve: along the arm it may slide a little, but across the arm it stays round it, whatever the swing
    if(d.round_)for(let i=K;i<n;i++){const j=i*3;let u=X[j]-T[j],v=X[j+1]-T[j+1],w=X[j+2]-T[j+2];const D=Math.sqrt(u*u+v*v+w*w),M=d.round_;if(D>M){const q=M/D;X[j]=T[j]+u*q;X[j+1]=T[j+1]+v*q;X[j+2]=T[j+2]+w*q}}}
   }
  // points and velocities back into the world for the next frame
  if(live)for(let i=0;i<n;i++){const j=i*3,a=X[j]*sx,b=X[j+2]*sx,u=V[j],w=V[j+2];c.g[j]=P.x+cs*a+sn*b;c.g[j+1]=P.y+X[j+1]*sy;c.g[j+2]=P.z-sn*a+cs*b;V[j]=cs*u+sn*w;V[j+2]=-sn*u+cs*w}
  // each point as a bone: it turns with the cloth around it, so folds catch the light
  for(let i=0;i<n;i++){const j=i*3,O=(d.start+i)*16,row=i/K|0,col=i%K;
   if(!row||jump){for(let q=0;q<16;q++)m[O+q]=0;for(const[b,k]of d.base[i])for(let q=0;q<16;q++)m[O+q]+=k*m[b*16+q];continue}
   const up=(i-K)*3,dn=row<R-1?(i+K)*3:j;let dx=X[dn]-X[up],dy=X[dn+1]-X[up+1],dz=X[dn+2]-X[up+2],l=1/(Math.sqrt(dx*dx+dy*dy+dz*dz)||1);dx*=l;dy*=l;dz*=l;let u,v,w;
   if(K>1){const A_=(row*K+(d.nl?d.nl[col]:d.skirt?(col+K-1)%K:Math.max(0,col-1)))*3,B_=(row*K+(d.nr?d.nr[col]:d.skirt?(col+1)%K:Math.min(K-1,col+1)))*3;u=X[B_]-X[A_];v=X[B_+1]-X[A_+1];w=X[B_+2]-X[A_+2]}else{const q=d.base[i][0][0]*16;u=m[q];v=m[q+1];w=m[q+2]}
   const k=u*dx+v*dy+w*dz;u-=dx*k;v-=dy*k;w-=dz*k;l=1/(Math.sqrt(u*u+v*v+w*w)||1);u*=l;v*=l;w*=l;const nx=v*dz-w*dy,ny=w*dx-u*dz,nz=u*dy-v*dx,F=c.f,f=i*9;
   // now-frame times rest-frame, turned over
   for(let q=0;q<3;q++){const a=F[f+q],b=F[f+3+q],e=F[f+6+q];m[O+q*4]=u*a+dx*b+nx*e;m[O+q*4+1]=v*a+dy*b+ny*e;m[O+q*4+2]=w*a+dz*b+nz*e;m[O+q*4+3]=0}
   const X0=rest[j],Y0=rest[j+1],Z0=rest[j+2];m[O+12]=X[j]-m[O]*X0-m[O+4]*Y0-m[O+8]*Z0;m[O+13]=X[j+1]-m[O+1]*X0-m[O+5]*Y0-m[O+9]*Z0;m[O+14]=X[j+2]-m[O+2]*X0-m[O+6]*Y0-m[O+10]*Z0;m[O+15]=1}}}
// a character's own copy of its cloth
function hangCloth(S){const D=panelsOf(S);if(!D)return null;return D.map(d=>{const n=d.n,K=d.cols,R=d.R,q=d.rest,F=new Float32Array(n*9),lx=new Float32Array(n),ly=new Float32Array(n),dist=(a,b)=>Math.hypot(q[a*3]-q[b*3],q[a*3+1]-q[b*3+1],q[a*3+2]-q[b*3+2]);
 for(let i=0;i<n;i++){const row=i/K|0,col=i%K,up=row?i-K:i,dn=row<R-1?i+K:i,a=d.nl?row*K+d.nl[col]:d.skirt?row*K+(col+K-1)%K:row*K+Math.max(0,col-1),b=d.nr?row*K+d.nr[col]:d.skirt?row*K+(col+1)%K:row*K+Math.min(K-1,col+1),D_=V3(q[dn*3]-q[up*3],q[dn*3+1]-q[up*3+1],q[dn*3+2]-q[up*3+2]).normalize(),A_=K>1?V3(q[b*3]-q[a*3],q[b*3+1]-q[a*3+1],q[b*3+2]-q[a*3+2]):V3(1,0,0);
  A_.addScaledVector(D_,-A_.dot(D_)).normalize();const N_=A_.clone().cross(D_);F.set([A_.x,A_.y,A_.z,D_.x,D_.y,D_.z,N_.x,N_.y,N_.z],i*9);lx[i]=dist(i,row*K+(d.skirt?(col+1)%K:Math.min(K-1,col+1)));ly[i]=row?dist(i,i-K):0}
 const z=()=>new Float32Array(n*3);return{d,x:z(),v:z(),t:z(),o:z(),g:z(),f:F,lx,ly,w:[0,0,0],av:[0,0,0],on:false,sp:0,fat:S.fat||1,reach:d.reach?d.reach:d.skirt?.1+.2*(d.ys[0]-d.ys[R-1]):d.lock?.09:.15}})}
// ---------- the drawn body as triangles, for shots that pass close while you slide ----------
const cp=[];
function skinned(o){const p=o.body,g=geometry(p.key,p.spec,1,p.tag).g,a=g.attributes,n=a.position.count,P=a.position.array,W=a.skinWeight.array,X=a.skinIndex.array,m=p.rig.boneMatrices,out=p.cpu&&p.cpu.length===n*3?p.cpu:(p.cpu=new Float32Array(n*3));
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let u=0,v=0,w=0;for(let k=0;k<4;k++){const s=W[i*4+k];if(!s)continue;const q=X[i*4+k]*16;u+=s*(m[q]*x+m[q+4]*y+m[q+8]*z+m[q+12]);v+=s*(m[q+1]*x+m[q+5]*y+m[q+9]*z+m[q+13]);w+=s*(m[q+2]*x+m[q+6]*y+m[q+10]*z+m[q+14])}out[i*3]=u;out[i*3+1]=v;out[i*3+2]=w}
 if(!g.solid){let q=g.index.array;const cl=i=>X[i*4]>=N&&W[i*4]>0;if(p.spec().slim)q=q.filter((_,i)=>{const t=q[i-i%3]*3;return P[t+1]<2.12&&Math.abs(P[t+2])<.27}); // a boss's tall hat, big hair and backpack are not part of the target
  g.solid=p.cloth?q.filter((_,i)=>{const t=i-i%3;return!cl(q[t])||!cl(q[t+1])||!cl(q[t+2])}):q}
 return{pos:out,idx:g.solid}}
// distance along a ray (world space) to the drawn body, or Infinity
function ray(o,from,dir,max){const g=o.g,p=o.body;if(p.cpuDirty!==false){p.tri=skinned(o);p.cpuDirty=false}
 const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),lx=from.x-g.position.x,ly=from.y-g.position.y,lz=from.z-g.position.z,ox=c*lx-s*lz,oy=ly,oz=s*lx+c*lz,dx=c*dir.x-s*dir.z,dy=dir.y,dz=s*dir.x+c*dir.z,{pos:P,idx:X}=p.tri;let best=max;
 for(let i=0;i<X.length;i+=3){const a=X[i]*3,b=X[i+1]*3,d=X[i+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],ux=P[b]-ax,uy=P[b+1]-ay,uz=P[b+2]-az,wx=P[d]-ax,wy=P[d+1]-ay,wz=P[d+2]-az;
  const hx=dy*wz-dz*wy,hy=dz*wx-dx*wz,hz=dx*wy-dy*wx,det=ux*hx+uy*hy+uz*hz;if(det>-1e-9&&det<1e-9)continue;const f=1/det,sx=ox-ax,sy=oy-ay,sz=oz-az,u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;
  const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)continue;const t=f*(wx*qx+wy*qy+wz*qz);if(t>=0&&t<best)best=t}
 return best<max?best:Infinity}
// a joint's place in the world
const point=(o,name,out,dy=0)=>out.set(0,dy,0).applyQuaternion(o.body.rig.q[ID[name]]).add(o.body.rig.pos[ID[name]]).applyMatrix4(o.g.matrixWorld);
// ---------- a whole character: the groups the game moves, a weapon per slot, and the smooth body ----------
const EMPTY=new THREE.BufferGeometry();EMPTY.setAttribute('position',new THREE.Float32BufferAttribute([],3));EMPTY.boundingSphere=new THREE.Sphere();
function actor(key,spec,tag,guns,at,crowd){const g=new THREE.Group(),b=new THREE.Group(),{gunMat,HOLD}=CHARS.kit,gunGeo=crowd?CHARS.kit.liteGeo:CHARS.kit.gunGeo;b.position.y=1.14;g.add(b);const legs=[],knees=[];
 for(const x of[-.14,.14]){const hip=new THREE.Group(),knee=new THREE.Group();hip.position.set(x,-.1,0);knee.position.y=-.52;hip.add(knee);b.add(hip);legs.push(hip);knees.push(knee)}
 const gun=new THREE.Group(),models=guns.map((w,i)=>{const m=new THREE.Group();m.visible=!i;m.add(new THREE.Mesh(EMPTY,gunMat));for(const p of at||[HOLD[w].at]){const q=new THREE.Mesh(gunGeo(w),gunMatFor(w));q.position.set(...p);q.scale.setScalar(HOLD[w].size);q.castShadow=true;m.add(q);if(w===4&&!crowd&&!m.pump){const pm=new THREE.Mesh(pumpGeo(),gunMat);pm.castShadow=true;q.add(pm);m.pump=pm}if(w===7&&!m.lever){const lv=new THREE.Mesh(leverGeoOnce(),gunMatFor(7));lv.position.set(0,LEVER.y,-LEVER.u);q.add(lv);m.lever=lv}}gun.add(m);return m});b.add(gun);
 const o={g,b,legs,knees,gun,models,lods:[],far:0,phase:0};build(o,key,spec,tag);scene.add(g);return o}
// where the middle of each fist sits on each weapon, in the weapon's own measurements: forward, up, across. [grip hand, other hand]
const HOLDS=[[[-.062,-.095],[.33,-.012]],[[-.075,-.08],[-.06,-.115,-.052]],[[-.07,0],null],[[-.055,-.055],[.2,-.04]],[[-.115,-.022],[.36,-.008]],[[-.1,-.062],[.34,.002]],[[-.12,-.03],[.34,-.02]],[[-.15,-.012],[.34,-.006]],[[-.075,-.08],[-.06,-.115,-.052]]];
const gripAt=(i,at,k=0)=>{const q=HOLDS[i][k],s=CHARS.kit.HOLD[i].size;return q?V3(at[0]+(q[2]||0)*s,at[1]+q[1]*s,at[2]-q[0]*s):V3(-.34,.28,-.3)};
const gripsAt=(i,at)=>{const g=[gripAt(i,at),gripAt(i,at,1)];g.long=i!==1&&i!==2&&i!==8;return g},GRIP=CHARS.kit.HOLD.map((h,i)=>gripsAt(i,h.at)),KN=[V3(),V3()];
// players: hands follow the reload, the brace and the knife
function hands(o,w,cool){const r=o.rig&&o.rig[w];if(r&&r.live.visible){KN[0].copy(r.handR.position);KN[1].copy(r.handL.position);KN.long=false;return KN}
 if(w===2){strikeAt(SWING.knife,o.strike,KN[0]);strikeAt(SWING.free,o.strike,KN[1]);KN.long=false;
  // between strikes the arms pump with the run
  const p=o.body,k=o.strike?0:p.run*p.gait,a=Math.sin(p.phase*6.2832)*k,sp=clamp((Math.hypot(p.vx,p.vz)-4)/8,0,1);KN[0].z-=a*(.1+.14*sp);KN[0].y+=a*(.05+.09*sp)-.05*k*sp;KN[1].z+=a*(.1+.16*sp);KN[1].y-=a*(.05+.09*sp)+.05*k*sp;KN[1].x-=.1*k*sp;return KN}
 return GRIP[w]}
// the same soft edges for hand-held props
const soften=list=>list.map(p=>({...p,geo:n=>{const g=p.geo(12);return g.type==='BoxGeometry'?softBox(g.parameters.width,g.parameters.height,g.parameters.depth):g}}));
return{UT,SWING,strikeAt,panelsOf,swayW,capeW,smooth,clamp,mesh,HOLDS,gripAt,gripsAt,sheet,strap,drape,vest,disc,glasses,paint,prepare,work,jobs,human,face,build,actor,soften,hands,GRIP,pose,setLod,geometry,ray,skinned,point,J,ID,NAMES,sdf:{cone,oval,block,join,cut,carve,turned,wrinkle,mid},HEAD_DROP,materials:mats,ink,shapes,near,free:o=>{if(o.body)o.body.rig.dispose()}}})();
