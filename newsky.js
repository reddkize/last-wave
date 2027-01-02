// Sky Shred's new body (a test, off unless asked for). The body shape is built from the MakeHuman base mesh (CC0). Running, jumping and standing come from motion capture:
// the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
// the test character: one skinned mesh, one atlas, 61 bones, real recorded running, the game's own aim
const HERO=(()=>{const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),I=Q(),clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
 function make(J,bin,L=0){const[nv,nt]=J.lod[L];let o=0;const A=(T,k,n=1,norm=false)=>{const a=new T(bin,o,nv*k);o+=nv*k*T.BYTES_PER_ELEMENT;return new THREE.BufferAttribute(a,k,norm)},g=new THREE.BufferGeometry();g.setAttribute('position',A(Float32Array,3));g.setAttribute('uv',A(Uint16Array,2,1,true));const n4=A(Int8Array,4,1,true);
  const split=(src,k,T,norm,f)=>{const a=new T(nv*k);for(let i=0;i<nv;i++)for(let j=0;j<k;j++)a[i*k+j]=src.array[i*4+j]*(f||1);return new THREE.BufferAttribute(a,k,norm)},one=(src,j,f)=>{const a=new Float32Array(nv);for(let i=0;i<nv;i++)a[i]=src.array[i*4+j]*f;return new THREE.BufferAttribute(a,1)};
  g.setAttribute('normal',split(n4,3,Float32Array,false,1/127));const c4=A(Uint8Array,4,1,true);g.setAttribute('color',split(c4,3,Uint8Array,true));g.setAttribute('ink',one(c4,3,1/255));g.setAttribute('skinWeight',A(Uint8Array,4,1,true));g.setAttribute('skinIndex',A(Uint8Array,4));const t4=A(Uint8Array,4);g.setAttribute('tuck',one(t4,0,.001));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin,o,nt*3),1));return g}
 function person(J,g,mat,line){const B=J.bones.map(b=>{const k=new THREE.Bone();k.name=b.n;return k}),ix={};J.bones.forEach((b,i)=>{ix[b.n]=i;const p=b.p>=0?J.bones[b.p].h:[0,0,0];B[i].position.set(b.h[0]-p[0],b.h[1]-p[1],b.h[2]-p[2]);if(b.p>=0)B[b.p].add(B[i])});
  const G=new THREE.Group(),m=new THREE.SkinnedMesh(g,mat);G.add(B[0]);B[0].updateMatrixWorld(true);const sk=new THREE.Skeleton(B);m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;G.add(m);let ol=null;if(line){ol=new THREE.SkinnedMesh(g,line);ol.bind(sk,new THREE.Matrix4());ol.frustumCulled=false;G.add(ol)}
  const n=B.length;return{g:G,B,ix,m,ol,sk,J,pa:J.bones.map(b=>b.p),off:B.map(b=>b.position.clone()),w:B.map(Q),l:B.map(Q),pos:B.map(()=>V()),ph:0,run:0,spr:0,air:0,fol:0,at:0,t:0,hip:V(),lift:0,hq:[Q(),Q()],L:{tr:len(J,'thigh_r','calf_r'),cr:len(J,'calf_r','foot_r'),ua:len(J,'upperarm_r','lowerarm_r'),fa:len(J,'lowerarm_r','hand_r')}}}
 const len=(J,a,b)=>{const h=k=>J.bones.find(x=>x.n===k).h,p=h(a),q=h(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
 // clips: flat arrays of local turns
 function clips(C){for(const k in C){const c=C[k];c.n=c.p.length;c.qf=new Float32Array(c.q.flat());c.q=null}return C}
 const qa=Q(),qb=Q(),qc=Q(),qd=Q(),va=V(),vb=V(),vc=V(),vd=V(),ve=V(),m0=new THREE.Matrix4();
 function sample(c,f,b,out){const n=c.n,N=c.qf.length/n/4,a=Math.floor(f),k=f-a,i=c.loop?((a%n)+n)%n:clamp(a,0,n-1),j=c.loop?(i+1)%n:Math.min(n-1,i+1);qa.fromArray(c.qf,(i*N+b)*4);qb.fromArray(c.qf,(j*N+b)*4);return out.copy(qa).slerp(qb,k)}
 const hipAt=(c,f,out)=>{const n=c.n,a=Math.floor(f),k=f-a,i=c.loop?((a%n)+n)%n:clamp(a,0,n-1),j=c.loop?(i+1)%n:Math.min(n-1,i+1);return out.set(c.p[i][0]+(c.p[j][0]-c.p[i][0])*k,c.p[i][1]+(c.p[j][1]-c.p[i][1])*k,c.p[i][2]+(c.p[j][2]-c.p[i][2])*k)};
 const pow=(q,k)=>{const s=q.w<0?-1:1,w=clamp(q.w*s,-1,1),a=Math.acos(w),d=Math.sin(a);if(d<1e-5)return q;const r=Math.sin(a*k)/d*s;q.set(q.x*r,q.y*r,q.z*r,Math.cos(a*k));return q};
 // two-bone reach: a from, t to, pole hint; returns the joint in vd and the end in ve
 function ik(a,t,pole,l1,l2){ve.copy(t).sub(a);let d=ve.length();const mx=(l1+l2)*.998;if(d>mx){ve.multiplyScalar(mx/d);d=mx}const u=vc.copy(ve).normalize(),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));vd.copy(pole).addScaledVector(u,-pole.dot(u)).normalize().multiplyScalar(h).addScaledVector(u,x).add(a);ve.add(a)}
 const S=Math.SQRT1_2,DIR={r:V(.70,-.714,0).normalize(),l:V(-.70,-.714,0).normalize()};
 // a turn that takes a bind direction and a bind side to new ones
 const frame=(f,p,out)=>{const x=va.copy(f).normalize(),y=vb.copy(p).addScaledVector(x,-p.dot(x)).normalize(),z=vc.crossVectors(x,y);return out.setFromRotationMatrix(m0.makeBasis(x,y,z))};
 const PALM={r:V(-.714,-.70,0),l:V(.714,-.70,0)},BF={r:frame(DIR.r,PALM.r,Q()).invert().clone(),l:frame(DIR.l,PALM.l,Q()).invert().clone()};
 function fingers(p,side,c,jt=[.95,1.15,.7]){for(const[f,k]of[['index',c[0]],['middle',c[1]],['ring',c[2]],['pinky',c[3]]]){const ax=va.crossVectors(DIR[side],PALM[side]).normalize();jt.forEach((a,i)=>p.l[p.ix[f+'_0'+(i+1)+'_'+side]].setFromAxisAngle(ax,a*k))}
  const ax=vb.copy(DIR[side]).multiplyScalar(side==='r'?1:-1);p.l[p.ix['thumb_01_'+side]].setFromAxisAngle(ax,c[4]*.5);const a2=va.crossVectors(DIR[side],PALM[side]).normalize();p.l[p.ix['thumb_02_'+side]].setFromAxisAngle(a2,c[4]*.5);p.l[p.ix['thumb_03_'+side]].setFromAxisAngle(a2,c[4]*.7)}
 function pose(p,o,st,speed,dt,C,opt={}){const bdv=opt.flat?{vx:0,vz:-1}:o.body,gf=opt.flat||!o.body.gf?[0,0,0]:o.body.gf;const{ix,w,l,pos,off,pa}=p,r=o.body.rig,ID=BODY.ID,e=k=>1-Math.exp(-k*dt);p.t+=dt;const ground=st===0||st===6,air=st===5;
  p.run+=((ground&&speed>.5?Math.min(1,speed/3):0)-p.run)*e(9);p.spr+=(clamp((speed-7.9)/3,0,1)-p.spr)*e(7);p.fol+=((ground||air?0:1)-p.fol)*e(14);p.sl=(p.sl||0)+((st===3?1:0)-(p.sl||0))*e(14);if(st===3)p.lead=r.pos[ID.footL].z<r.pos[ID.footR].z?'l':'r';if(air&&p.air<.05)p.at=0;if(air)p.at+=dt;p.air+=((air?1:0)-p.air)*e(air?16:11);
  const mvA=Math.atan2(bdv.vx,-bdv.vz),rev=speed>.5&&Math.cos(mvA)<-.25;{let t=speed>.5&&ground?mvA-(rev?Math.sign(mvA)*Math.PI:0):0;t=clamp(t,-1.15,1.15)*.85;p.hy=(p.hy||0)+(t-(p.hy||0))*e(11)}
  const R=C.run,F=C.run9,sR=1.25,sF=1.45,dist=R.speed*sR*(R.n/R.fps)*(1-p.spr)+F.speed*sF*(F.n/F.fps)*p.spr;if(ground)p.ph=(p.ph+(rev?-1:1)*speed*dt/dist+1)%1;
  const fi=p.t*C.idle.fps,fr=p.ph*R.n,ff=((p.ph+(opt.shift||0))%1)*F.n,fj=clamp(62+p.at*52,62,88);
  // ---- the recorded body
  for(let i=0;i<w.length;i++){if(i>=opt.nb)break;sample(C.idle,fi,i,l[i]);if(p.run>.001){sample(R,fr,i,qc);if(p.spr>.001)qc.slerp(sample(F,ff,i,qd),p.spr);l[i].slerp(qc,p.run)}if(p.air>.001)l[i].slerp(sample(C.jump,fj,i,qc),p.air*.9)}
  for(const s of['l','r']){const k=1+((sR-1)*(1-p.spr)+(sF-1)*p.spr)*p.run*(1-p.air);pow(l[ix['thigh_'+s]],k);pow(l[ix['clavicle_'+s]],.6);qd.setFromAxisAngle(va.set(0,0,1),(s==='r'?1:-1)*.045*(1-p.run)*(1-p.air));l[ix['thigh_'+s]].premultiply(qd);qd.invert();l[ix['foot_'+s]].multiply(qd)}
  hipAt(C.idle,fi,p.hip);hipAt(R,fr,va);hipAt(F,ff,vb);va.lerp(vb,p.spr);p.hip.lerp(va,p.run);p.hip.y-=.12;p.hip.x*=.8;
  const fk=(i)=>{const a=pa[i];if(a<0){w[i].copy(l[i]);pos[i].copy(off[i])}else{w[i].copy(w[a]).multiply(l[i]);pos[i].copy(off[i]).applyQuaternion(w[a]).add(pos[a])}};
  const pel=ix.pelvis;l[0].identity();fk(0);
  // hips face where he aims more than the recording does, and lean into the run
  const lean=-.05*p.run-.16*p.spr;qd.setFromAxisAngle(va.set(1,0,0),lean);l[pel].premultiply(qd);if(Math.abs(p.hy)>.002)l[pel].premultiply(qd.setFromAxisAngle(va.set(0,1,0),-p.hy));
  // the people recorded stood and ran with their hips tipped further forward than he should: set him upright from the hips, legs left where they are
  {va.set(0,1,0).applyQuaternion(l[pel]);const c=(Math.atan2(-va.z,va.y)-LEAN.idle)*.85*(1-p.run)+p.run*(LEAN.run*(1-p.spr)+LEAN.sprint*p.spr);qa.copy(l[pel]);l[pel].premultiply(qb.setFromAxisAngle(va.set(1,0,0),c*(1-p.air)));qc.copy(l[pel]).invert().multiply(qa);l[ix.thigh_l].premultiply(qc);l[ix.thigh_r].premultiply(qc)}
  const fo=p.fol;if(fo>.001)l[pel].slerp(r.q[0],fo);
  fk(pel);pos[pel].copy(p.hip);pos[pel].y+=gf[2];if(fo>.001)pos[pel].lerp(va.copy(r.pos[0]).add(vb.set(0,.03,0)).setY((r.pos[0].y+.03)*(1-p.sl)+.235*p.sl),fo);
  // ---- legs first, to know how high the hips ride
  let lo=9;for(const s of['l','r']){for(const b of['thigh_','calf_','foot_','ball_'])fk(ix[b+s]);va.copy(p.heel||(p.heel=V(0,-.084,.06))).applyQuaternion(w[ix['foot_'+s]]).add(pos[ix['foot_'+s]]);vb.set(0,-.012,-.07).applyQuaternion(w[ix['ball_'+s]]).add(pos[ix['ball_'+s]]);const gy=gf[s==='l'?0:1];lo=Math.min(lo,va.y-gy,vb.y-gy,pos[ix['ball_'+s]].y-.012-gy)}
  const up=p.air>.5?0:lo<0?-lo:(1-p.run)*-lo;p.lift+=(up-p.lift)*(lo<-.01?e(60):e(16));pos[pel].y+=p.lift*(1-fo)*(1-p.air);if(p.air>.01)pos[pel].y+=p.air*(.02);
  // ---- back, chest, head
  const s1=ix.spine_01,s2=ix.spine_02,s3=ix.spine_03,nk=ix.neck_01,hd=ix.head;fk(s1);fk(s2);fk(s3);qa.copy(w[s3]);
  const sd=o.gun.scale.x<0?-1:1;qb.setFromEuler(new THREE.Euler((opt.pitch||0)*.5-.05-.10*p.run-.12*p.spr,-sd*.42*(1-.55*p.spr),0,'YXZ'));if(fo>.001)qb.slerp(r.q[2],fo);qa.slerp(qb,(.72-.30*p.spr)*(1-fo)+fo);
  w[s1].copy(w[pel]).slerp(qa,.3);w[s2].copy(w[pel]).slerp(qa,.65);w[s3].copy(qa);for(const i of[s1,s2,s3])pos[i].copy(off[i]).applyQuaternion(w[pa[i]]).add(pos[pa[i]]);
  l[nk].identity();fk(nk);fk(hd);qb.setFromEuler(new THREE.Euler((opt.pitch||0)*.8-.02,opt.look||0,0,'YXZ'));qa.copy(w[hd]).slerp(qb,.82);if(fo>.001)qa.slerp(r.q[4],fo*.8);w[nk].copy(w[s3]).slerp(qa,.5);pos[hd].copy(off[hd]).applyQuaternion(w[nk]).add(pos[nk]);w[hd].copy(qa);
  // ---- borrowed moves (slide, flips, ledges): the same feet and knees as the game's own body
  if(fo>.001)for(const[s,T]of[['l','L'],['r','R']]){const th=ix['thigh_'+s],ca=ix['calf_'+s],ft=ix['foot_'+s],bl=ix['ball_'+s];pos[th].copy(off[th]).applyQuaternion(w[pel]).add(pos[pel]);va.copy(r.pos[ID['foot'+T]]);{const lr=(p.L.tr+p.L.cr)/(r.pos[ID['shin'+T]].distanceTo(r.pos[ID['thigh'+T]])+r.pos[ID['foot'+T]].distanceTo(r.pos[ID['shin'+T]])),oy=va.y;va.sub(r.pos[ID['thigh'+T]]).multiplyScalar(lr).add(pos[th]);if(oy>.05)va.y=Math.max(va.y,Math.min(oy,.09))}if(p.sl>.001){const sx=s==='r'?1:-1,ld=p.lead===s;vc.copy(pos[th]);if(ld)vc.set(vc.x*.7,.115,vc.z-(p.L.tr+p.L.cr)*.975);else vc.set(-sx*.10,.075,vc.z-.30);va.lerp(vc,p.sl)}vb.copy(r.pos[ID['shin'+T]]).sub(r.pos[ID['thigh'+T]]).addScaledVector(vc.copy(va).sub(r.pos[ID['thigh'+T]]),-.5);if(p.sl>.001)vb.lerp(p.lead===s?vc.set(0,1,-.1):vc.set(s==='r'?1:-1,-.12,-.35),p.sl);ik(pos[th],va.clone(),vb.clone(),p.L.tr,p.L.cr);const kn=vd.clone(),an=ve.clone();
   const sw=(i,to,base)=>{va.copy(base).applyQuaternion(w[pel]).normalize();vb.copy(to).normalize();qa.setFromUnitVectors(va,vb).multiply(w[pel]);w[i].slerp(qa,fo)};const hb=k=>V(...p.J.bones[k].h);sw(th,kn.clone().sub(pos[th]),hb(ca).sub(hb(th)));pos[ca].copy(off[ca]).applyQuaternion(w[th]).add(pos[th]);sw(ca,an.clone().sub(pos[ca]),hb(ft).sub(hb(ca)));pos[ft].copy(off[ft]).applyQuaternion(w[ca]).add(pos[ca]);qa.copy(w[ca]).slerp(r.q[0],.25);w[ft].slerp(qa,fo);pos[bl].copy(off[bl]).applyQuaternion(w[ft]).add(pos[ft]);w[bl].slerp(w[ft],fo)}
  else for(const s of['l','r']){for(const b of['thigh_','calf_','foot_','ball_'])fk(ix[b+s]);
   const th=ix['thigh_'+s],ca=ix['calf_'+s],ft=ix['foot_'+s],bl=ix['ball_'+s],still=(1-p.run)*(1-p.air);
   // flat: the way he points the foot, with the sole level. Standing still it is all of that; running, only the sideways tip is taken out, and only near the ground
   va.set(0,0,-1).applyQuaternion(w[ft]);const pitch=va.y;va.y=0;va.normalize();qb.setFromAxisAngle(vb.set(0,1,0),Math.atan2(-va.x,-va.z));qc.copy(qb).multiply(qa.setFromAxisAngle(vb.set(1,0,0),Math.asin(clamp(pitch,-1,1))*(1-still)));
   const near=1-sm((Math.min(pos[ft].y-.084,pos[bl].y-.012)-.02)/.10),k=Math.max(still,near*p.run*(1-p.air));if(k<.001)continue;
   w[ft].slerp(qc,k);if(still>.001){const an=p.ank||(p.ank=V(...p.J.bones[ft].h));va.copy(pos[ft]);va.y+=(an.y+gf[s==='l'?0:1]-va.y)*still;const tg=va.clone();vb.set(0,0,-1).applyQuaternion(w[ca]).add(vc.set(0,0,-.3));ik(pos[th],tg,vb.clone(),p.L.tr,p.L.cr);const kn=vd.clone(),en=ve.clone(),hb=i=>V(...p.J.bones[i].h);
    const turn=(i,a,b,to)=>{va.copy(hb(b)).sub(hb(a)).applyQuaternion(w[i]).normalize();vb.copy(to).sub(pos[a]).normalize();w[i].premultiply(qa.setFromUnitVectors(va,vb))};turn(th,th,ca,kn);pos[ca].copy(off[ca]).applyQuaternion(w[th]).add(pos[th]);turn(ca,ca,ft,en);pos[ft].copy(off[ft]).applyQuaternion(w[ca]).add(pos[ca])}
   pos[bl].copy(off[bl]).applyQuaternion(w[ft]).add(pos[ft]);if(still>.001)w[bl].slerp(w[ft],still)}
  // nothing of either foot ever goes through the ground, whatever two moves are being mixed
  for(const s of['l','r']){const th=ix['thigh_'+s],ca=ix['calf_'+s],ft=ix['foot_'+s],bl=ix['ball_'+s],hb=i=>V(...p.J.bones[i].h);
   for(let n=0;n<2;n++){va.copy(p.heel).applyQuaternion(w[ft]).add(pos[ft]);vb.set(0,-.012,-.07).applyQuaternion(w[bl]).add(pos[bl]);const low=Math.min(va.y,vb.y,pos[bl].y-.012)-(ground?gf[s==='l'?0:1]:0);if(low>-.004)break;
    const tg=pos[ft].clone();tg.y-=low;vb.copy(hb(ca)).sub(hb(th)).applyQuaternion(w[th]).add(vc.set(0,0,-.25).applyQuaternion(w[th]));ik(pos[th],tg,vb.clone(),p.L.tr,p.L.cr);const kn=vd.clone(),en=ve.clone(),keep=w[ft].clone();
    const turn=(i,b,to)=>{va.copy(hb(b)).sub(hb(i)).applyQuaternion(w[i]).normalize();vb.copy(to).sub(pos[i]).normalize();w[i].premultiply(qa.setFromUnitVectors(va,vb))};turn(th,ca,kn);pos[ca].copy(off[ca]).applyQuaternion(w[th]).add(pos[th]);turn(ca,ft,en);pos[ft].copy(off[ft]).applyQuaternion(w[ca]).add(pos[ca]);w[ft].copy(keep);pos[bl].copy(off[bl]).applyQuaternion(w[ft]).add(pos[ft])}}
  // ---- arms: the gun hangs from this chest exactly as it hangs from the game's own, and both hands go to it
  o.b.updateMatrix();o.gun.updateMatrix();const M=p.gm||(p.gm=new THREE.Matrix4());M.multiplyMatrices(o.b.matrix,o.gun.matrix);const dx=va.copy(pos[s3]).sub(vb.copy(r.pos[2]).add(ve.set(0,1.34-1.30,0).applyQuaternion(r.q[2])));const E=M.elements;p.dg=(p.dg||V()).lerp(dx,p.fol>.01?1:e(40));E[12]+=p.dg.x;E[13]+=p.dg.y+(opt.gy||0);E[14]+=p.dg.z+(opt.gz||0);if(p.gun){p.gun.matrixAutoUpdate=false;p.gun.matrix.copy(M);p.gun.matrixWorldNeedsUpdate=true}
  const H=opt.hands||BODY.GRIP[0],tac=opt.tac||0;qd.setFromRotationMatrix(m0.extractRotation(M));if(sd<0)qd.copy(o.b.quaternion).multiply(o.gun.quaternion);
  // which hand does which job: with the gun on the other shoulder they trade. kept: moves where the game's own body says where each hand is (knife, ledges, flips)
  const bd=o.body,own=o.knife||bd.climb>.01||opt.dead||st===1||st===2||st===18||st===19||opt.act,pist=opt.wi===1||opt.wi===8,swap=sd<0,G0=p.g0||(p.g0=[V(),V()]);p.own=(p.own||0)+((own?1:0)-(p.own||0))*e(18);
  for(const[s,k]of[['r',0],['l',1]]){const cl=ix['clavicle_'+s],ua=ix['upperarm_'+s],fa=ix['lowerarm_'+s],hn=ix['hand_'+s],sx=s==='r'?1:-1,job=swap?1-k:k,free=job?tac*(1-p.own):0,mx=(s==='r'?1:-1);
   // where the recording had this arm
   fk(cl);fk(ua);fk(fa);fk(hn);const rec=[w[ua].clone(),w[fa].clone(),w[hn].clone()];
   const T=va.copy(H[job]).applyMatrix4(M).clone();if(p.own>.001)T.lerp(vb.copy(bd.hand[k]).add(r.pos[0]).add(p.dg),p.own);
   // hand: fist round the grip; the palm under a long barrel; cupped round the other fist on a pistol; a plain fist when it holds nothing
   let hf,hp,of=.085,op=.030;if(!job){hf=V(-.10*mx,-.42,-.90);hp=V(-1*mx,-.05,.10)}else if(pist){hf=V(-.34*mx,-.30,-.89);hp=V(-.92*mx,.10,.37);op=.052;of=.075;T.lerp(va.copy(H[0]).applyMatrix4(M),.75)}else{hf=V(-.91*mx,.03,-.42);hp=V(.06*mx,1,0);of=.068;op=.043}hf.applyQuaternion(qd);hp.applyQuaternion(qd);
   const bare=p.own*(job||!o.knife?1:0);if(bare>.01&&(o.knife||st===1||st===2||st===18||bd.climb>.01)&&(job||bd.climb>.01)){va.copy(T).sub(pos[cl]).normalize();hf.lerp(va,bare);hp.lerp(vb.set(-mx,-.1,0).applyQuaternion(w[s3]),bare)}
   if(!job&&o.knife&&o.blade){const B_=o.blade.elements;vb.set(-B_[8],-B_[9],-B_[10]).normalize();va.copy(T).sub(pos[cl]).normalize();hf.copy(va).addScaledVector(vb,-va.dot(vb)).normalize();hp.crossVectors(vb,hf).multiplyScalar(mx)}
   frame(hf,hp,qc);qc.multiply(BF[s]);const wr=T.clone().addScaledVector(hf.normalize(),-of).addScaledVector(hp.normalize(),-op);G0[k].copy(T);
   // the shoulder reaches a little before the arm does
   w[cl].copy(w[s3]);pos[cl].copy(off[cl]).applyQuaternion(w[s3]).add(pos[s3]);pos[ua].copy(off[ua]).applyQuaternion(w[cl]).add(pos[cl]);const far=clamp(wr.distanceTo(pos[ua])/(p.L.ua+p.L.fa)-.72,0,.3);vb.copy(pos[ua]).sub(pos[cl]);vc.copy(wr).sub(pos[cl]).normalize().multiplyScalar(vb.length());qa.setFromUnitVectors(vb.normalize(),vc.normalize());w[cl].premultiply(qb.copy(I).slerp(qa,far*1.1));pos[ua].copy(off[ua]).applyQuaternion(w[cl]).add(pos[cl]);
   const pole=(job&&!pist?V(sx*.55,-1,.05):V(sx*.62,-.85,.35)).applyQuaternion(w[s3]);ik(pos[ua],wr,pole,p.L.ua,p.L.fa);const el=vd.clone(),en=ve.clone();
   va.copy(DIR[s]).applyQuaternion(w[cl]);qa.setFromUnitVectors(va,vb.copy(el).sub(pos[ua]).normalize());w[ua].copy(w[cl]).premultiply(qa);va.copy(DIR[s]).applyQuaternion(w[ua]);qa.setFromUnitVectors(va,vb.copy(en).sub(el).normalize());w[fa].copy(w[ua]).premultiply(qa);w[hn].copy(qc);
   if(free>.001){w[ua].slerp(rec[0],free);w[fa].slerp(rec[1],free);w[hn].slerp(rec[2],free)}
   pos[fa].copy(off[fa]).applyQuaternion(w[ua]).add(pos[ua]);pos[hn].copy(off[hn]).applyQuaternion(w[fa]).add(pos[fa]);
   if(!job&&o.knife&&o.blade){const m=p.blade||(p.blade=new THREE.Matrix4());m.copy(o.blade);va.copy(pos[hn]).addScaledVector(hf,of).addScaledVector(hp,op).sub(vb.copy(bd.hand[k]).add(r.pos[0]));m.elements[12]+=va.x;m.elements[13]+=va.y;m.elements[14]+=va.z}
   // half the hand's roll is taken up along the forearm
   qa.copy(w[fa]).invert().multiply(w[hn]);const dt_=qa.x*DIR[s].x+qa.y*DIR[s].y+qa.z*DIR[s].z;qb.set(DIR[s].x*dt_,DIR[s].y*dt_,DIR[s].z*dt_,qa.w);if(qb.lengthSq()<1e-6)qb.identity();else qb.normalize();l[ix['lowerarm_tw_'+s]].copy(I).slerp(qb,.55);
   if(!job)fingers(p,s,o.knife?[1,1,1,1,.9]:[.55,.98,1.0,1.02,.9]);else if(p.own>.5)fingers(p,s,bd.climb>.3?[.7,.7,.7,.7,.2]:[1,1.02,1.04,1.06,.9]);else if(pist)fingers(p,s,[1,1,1,1,.35],[.95,1.0,.6]);else fingers(p,s,[1,1,1,1,.35],[1.32-.55*free,.42+.4*free,.30])}
  if(p.real){const q=o.gun;q.matrixAutoUpdate=false;q.matrix.copy(o.b.matrix).invert().multiply(M);q.matrixWorldNeedsUpdate=true;if(o.knife&&p.blade){const k=o.models&&o.models[2];if(k)k.traverse(n=>{if(!n.matrixAutoUpdate&&n!==q){n.matrix.copy(M).invert().multiply(p.blade);n.matrixWorldNeedsUpdate=true}})}}
  // the knife goes where his fist is, not where the old one was
  if(p.gun&&o.knife&&p.blade)p.gun.traverse(n=>{if(n.userData.blade){n.matrixAutoUpdate=false;n.matrix.copy(M).invert().multiply(p.blade);n.matrixWorldNeedsUpdate=true}});
  swing(p,dt,opt);
  // ---- hand over to the mesh
  for(let i=0;i<w.length;i++){const b=p.B[i],a=pa[i],n=p.J.bones[i].n;if(p.sw.own[i]){b.quaternion.copy(w[a]).invert().multiply(w[i]);if(a===0){b.position.copy(pos[i])}continue}if(i===pel){b.position.copy(pos[i]).sub(pos[0]);b.quaternion.copy(w[i]);continue}if(p.fk[i])b.quaternion.copy(w[a]).invert().multiply(w[i]);else b.quaternion.copy(l[i])}}
 // ---- cloth, hair and chain: a few heavy points that live in the world and lag behind him
 const KIND={hem:{k:95,d:7,g:3.2,air:1.5,sq:.72},jort:{k:150,d:8,g:3,air:1.5,sq:.6},hair:{k:170,d:8,g:3.4,air:2.0,sq:.55}},H3=new THREE.Vector3(),Yax=new THREE.Vector3(0,1,0);
 function springs(p){const own={},L=[],C=[];p.J.bones.forEach((b,i)=>{const t=b.n.split('_')[0];if(t==='chn'){own[i]=1;C.push(i);return}if(!KIND[t])return;own[i]=1;const h=V(...b.h),e=V(...b.t),q=p.J.bones[b.p];L.push({i,K:KIND[t],t,par:b.p,dir:e.clone().sub(h),len:e.distanceTo(h),x:V(),v:V(),hq:V(...b.h).sub(V(...q.h)),ang:Math.atan2(h.x,-h.z),on:false})});
  const pts=C.map(i=>V(...p.J.bones[i].h));if(C.length)pts.push(V(...p.J.bones[C[C.length-1]].t));return{own,L,C,rest:pts,x:pts.map(()=>V()),v:pts.map(()=>V()),seg:pts.slice(1).map((q,i)=>q.distanceTo(pts[i])),on:false}}
 // keep a point outside a limb
 const cap=(x,a,b,r)=>{va.copy(b).sub(a);vb.copy(x).sub(a);const u=clamp(vb.dot(va)/va.lengthSq(),0,1);va.multiplyScalar(u).add(a);vb.copy(x).sub(va);const d=vb.length();if(d<r&&d>1e-5)x.copy(va).addScaledVector(vb,r/d)};
 function swing(p,dt,opt){const S=p.sw,{w,pos,ix}=p,g=p.host||p.g;if(opt.still){for(const s of S.L){w[s.i].copy(w[s.par]);pos[s.i].copy(s.hq).applyQuaternion(w[s.par]).add(pos[s.par]);s.on=false}for(let j=0;j<S.C.length;j++){const pel=ix.pelvis;w[S.C[j]].copy(w[pel]);pos[S.C[j]].copy(S.rest[j]).sub(H3.set(...p.J.bones[pel].h)).applyQuaternion(w[pel]).add(pos[pel])}S.on=false;return}
  const yaw=g.rotation.y,O=g.position,cs=Math.cos(yaw),sn=Math.sin(yaw),toW=v=>{const x=v.x,z=v.z;return v.set(O.x+cs*x+sn*z,O.y+v.y,O.z-sn*x+cs*z)},toL=v=>{const x=v.x-O.x,z=v.z-O.z;return v.set(cs*x-sn*z,v.y-O.y,sn*x+cs*z)};dt=clamp(dt,1e-3,.05);
  const pv=S.pv||(S.pv=V().copy(O)),jump=pv.distanceTo(O)>2.5;pv.copy(O);
  // limbs, in the world once a frame
  const P=n=>toW(pos[ix[n]].clone()),leg={};for(const s of['l','r'])leg[s]=[P('thigh_'+s),P('calf_'+s),P('foot_'+s)];
  for(const s of S.L){const K=s.K,q=w[s.par],hd=toW(H3.copy(s.hq).applyQuaternion(q).add(pos[s.par])).clone(),rd=s.dir.clone().applyQuaternion(q);{const x=rd.x,z=rd.z;rd.x=cs*x+sn*z;rd.z=-sn*x+cs*z}const rt=rd.clone().add(hd);
   if(!s.on||jump){s.x.copy(rt);s.v.set(0,0,0);s.pr=rt.clone();s.on=true}
   const n=Math.max(1,Math.ceil(dt/.0125)),h=dt/n,rv=rt.clone().sub(s.pr).multiplyScalar(1/dt);if(rv.length()>40)rv.set(0,0,0);
   for(let e=1;e<=n;e++){const t=s.pr.clone().lerp(rt,e/n);
    // pulled back to where it hangs, damped against the body, dragged by the air
    vc.copy(t).sub(s.x).multiplyScalar(K.k);vd.copy(rv).sub(s.v).multiplyScalar(K.d);vc.add(vd).addScaledVector(s.v,-K.air);vc.y-=K.g;s.v.addScaledVector(vc,h);s.x.addScaledVector(s.v,h);
    vd.copy(s.x).sub(t);const m=s.len*K.sq;if(vd.length()>m){vd.setLength(m);s.x.copy(t).add(vd)}}
   if(s.t==='hem'){for(const q_ of['l','r'])cap(s.x,leg[q_][0],leg[q_][1],.128)}else if(s.t==='jort'){const a=leg[p.J.bones[s.par].n.slice(-1)];cap(s.x,a[1],a[2],.088);cap(s.x,a[0],a[1],.105)}
   s.x.y=Math.max(s.x.y,O.y+.03);vd.copy(s.x).sub(hd).setLength(s.len);s.x.copy(hd).add(vd);s.pr.copy(rt);
   qa.setFromUnitVectors(va.copy(rd).normalize(),vb.copy(vd).normalize());qb.setFromAxisAngle(Yax,yaw);w[s.i].copy(qb).invert().multiply(qa).multiply(qb).multiply(q);pos[s.i].copy(s.hq).applyQuaternion(q).add(pos[s.par])}
  // the chain: a rope of eight pieces between two belt loops
  const C=S.C;if(!C.length)return;const pel=ix.pelvis,ph=V(...p.J.bones[pel].h),at=j=>toW(S.rest[j].clone().sub(ph).applyQuaternion(w[pel]).add(pos[pel])),N=S.x.length;if(!S.on||jump){for(let j=0;j<N;j++){S.x[j].copy(at(j));S.v[j].set(0,0,0)}S.a=at(0);S.b=at(N-1);S.on=true}
  const A=at(0),Bb=at(N-1),n=Math.max(1,Math.ceil(dt/.01)),h=dt/n,bv=A.clone().sub(S.a).multiplyScalar(1/dt);for(let e=1;e<=n;e++){const old=S.x.map(x=>x.clone());for(let j=1;j<N-1;j++){const v=S.v[j];v.lerp(bv,1-Math.exp(-2.6*h));v.y-=18*h;S.x[j].addScaledVector(v,h)}S.x[0].copy(S.a).lerp(A,e/n);S.x[N-1].copy(S.b).lerp(Bb,e/n);
   for(let it=0;it<7;it++){for(let j=0;j<N-1;j++){va.copy(S.x[j+1]).sub(S.x[j]);const d=va.length()||1e-6,k=(d-S.seg[j])/d,a=j===0?0:j===N-2?1:.5;S.x[j].addScaledVector(va,k*a);S.x[j+1].addScaledVector(va,-k*(1-a))}if(it>3)for(let j=1;j<N-1;j++){cap(S.x[j],leg.r[0],leg.r[1],.135);if(S.x[j].y<O.y+.02)S.x[j].y=O.y+.02}}
   for(let j=1;j<N-1;j++)S.v[j].copy(S.x[j]).sub(old[j]).multiplyScalar(1/h).clampLength(0,28)}S.a.copy(A);S.b.copy(Bb);
  const pl=S.x.map(x=>toL(x.clone()));for(let j=0;j<C.length;j++){const r0=va.copy(S.rest[j+1]).sub(S.rest[j]).applyQuaternion(w[pel]).normalize(),r1=vb.copy(pl[j+1]).sub(pl[j]).normalize();w[C[j]].setFromUnitVectors(r0,r1).multiply(w[pel]);pos[C[j]].copy(pl[j])}}
 // bold flat colour in three soft steps, a little of its own light and a warm rim, like everyone else in the game
 const UNDER='\n {vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.0+tuck/max(.3,length(mvPosition.xyz))),1.0);gl_Position.z=q.z/q.w*gl_Position.w;}',under=v=>'attribute float tuck;\n'+v.replace('#include <project_vertex>','#include <project_vertex>'+UNDER);
 const inkLine=()=>{const m=new THREE.MeshBasicMaterial({color:0x1b100e,side:THREE.BackSide,skinning:true});m.onBeforeCompile=s=>{s.vertexShader='attribute float ink;\n'+under(s.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*.0085*ink;')};return m};
 function look(map,normalMap){const n=64,d=new Uint8Array(n*3),st=(a,b,x)=>sm((x-a)/(b-a));for(let i=0;i<n;i++){const x=i/(n-1),v=.26+.38*st(.50,.58,x)+.20*st(.80,.90,x);d[i*3]=d[i*3+1]=d[i*3+2]=v*255}const gr=new THREE.DataTexture(d,n,1,THREE.RGBFormat);gr.minFilter=gr.magFilter=THREE.LinearFilter;gr.needsUpdate=true;
  const m=new THREE.MeshToonMaterial({map,normalMap,normalScale:new THREE.Vector2(.45,.45),gradientMap:gr,vertexColors:true,skinning:true});m.onBeforeCompile=s=>{s.vertexShader=under(s.vertexShader);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.10;').replace('#include <fog_fragment>','float lit=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))/max(.02,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));gl_FragColor.rgb*=min(1.0,(1.06+.12*max(0.0,1.0-1.06/max(lit,.01)))/max(lit,.01));float rim=pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.0,1.0),3.0);gl_FragColor.rgb+=vec3(1.0,.64,.42)*rim*.3*(.35+gl_FragColor.rgb);\n#include <fog_fragment>')};return m}
 const LEAN={idle:.04,run:.12,sprint:.06};
 const DRIVEN=/^(pelvis|spine|neck|head|clavicle|upperarm_[lr]|lowerarm_[lr]|hand|thigh_[lr]|calf|foot|ball)/;
 const ready=p=>{p.fk=p.J.bones.map(b=>DRIVEN.test(b.n)&&!/_tw_/.test(b.n));p.sw=springs(p);return p};
 return{look,inkLine,make,person:(...a)=>ready(person(...a)),b64,clips,pose}})();

// ---- in the game: Sky Shred's hockey outfit on the new body. A test: open the game once with ?newsky to switch it on, ?newsky=0 to switch it off
const NEWSKY=(()=>{const q=new URLSearchParams(location.search);try{if(q.has('newsky'))localStorage.setItem('lastwave-newsky',q.get('newsky')==='0'?'0':'1')}catch(e){}let on=false;try{on=localStorage.getItem('lastwave-newsky')==='1'}catch(e){}if(q.has('newsky'))on=q.get('newsky')!=='0';
 const api={on,ready:false,all:new Set()};if(!on)return api;const v=window.LW_BUILD?'?v='+LW_BUILD:'',get=(u,k)=>fetch(u+v).then(r=>{if(!r.ok)throw Error(u);return r[k]()});let K=null;
 const tex=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const t=new THREE.Texture(i);t.anisotropy=8;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=u+v});
 Promise.all([get('newsky.json','json'),get('newsky0.bin','arrayBuffer'),get('newsky1.bin','arrayBuffer'),get('newsky2.bin','arrayBuffer'),tex('newsky-color.webp'),tex('newsky-bump.webp')]).then(([J,a,b,c,col,nor])=>{K={J,g:[a,b,c].map((x,i)=>HERO.make(J,x,i)),mat:HERO.look(col,nor),far:HERO.look(col,null),line:HERO.inkLine(),C:HERO.clips(J.clips)};api.ready=true}).catch(e=>console.warn('newsky',e));
 // only his old skin is put away, on a layer no camera looks at. It is still posed, so what a bullet can hit, and how he moves, do not change
 const GONE=31,hide=(o,p,off)=>{o.g.traverse(m=>{if(!(m.isMesh||m.isLine))return;let q=m;while(q&&q!==o.g){if(q===o.gun||q===o.slung||q===p.g)return;q=q.parent}if(off)m.layers.set(GONE);else m.layers.set(0)})};
 const pose0=BODY.pose;BODY.pose=(o,dt,st,x={})=>{pose0(o,dt,st,x);if(!api.ready||o.char!=='skyshredH'&&!o.hero||!o.body)return;let p=o.hero;if(!p){p=o.hero=HERO.person(K.J,K.g[0],K.mat,K.line);p.host=o.g;p.real=true;p.m.castShadow=true;p.m.receiveShadow=true;o.g.add(p.g);api.all.add(o)}
  const fp=typeof me!=='undefined'&&o===me&&cfg.fp&&!CINE.on&&!(typeof FOSSIL!=='undefined'&&FOSSIL.cine),want=!fp,L=Math.min(2,o.body.lod||0);
  if(want!==p.shown||p.n!==o.g.children.length){p.shown=want;p.n=o.g.children.length;p.g.visible=want;hide(o,p,want);if(!want)o.gun.matrixAutoUpdate=true}
  if(!want)return;if(p.lod!==L){p.lod=L;p.m.geometry=p.ol.geometry=K.g[L];p.m.material=L<2?K.mat:K.far}p.ol.visible=o.body.line.visible;
  const s=o.body.mesh.scale.x;p.g.scale.setScalar(s);HERO.pose(p,o,st,Math.hypot(o.body.vx,o.body.vz),Math.min(.1,Math.max(1e-3,dt)),K.C,{nb:59,hands:x.hands||BODY.GRIP[0],wi:o.wi||0,tac:o.tac||0,pitch:x.pitch||0,look:x.look||0,dead:x.dead||0,act:x.act,still:L>1})};
 const free0=BODY.free;BODY.free=o=>{if(o.hero){o.hero.sk.dispose();api.all.delete(o);o.hero=null}free0(o)};return api})();
