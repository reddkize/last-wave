// ---------- bullet tracers ----------
// One pool, one draw call, nothing created while shooting. Hits are decided the instant you fire, so the line is exact from the first frame: it runs from the drawn
// muzzle to the very point that was hit. A bright slug then races down it so your eye reads the direction, and a star marks what it hit (small wall spark, body pop, gold head star).
// Opponents' shots use the same picture and their real impact point, a little wider and longer lived, so you can read where you are being shot from.
const TRC=(()=>{const N=160,V3=THREE.Vector3,g=new THREE.BufferGeometry(),F=(n,k)=>new THREE.BufferAttribute(new Float32Array(n*4*k),k).setUsage(THREE.DynamicDrawUsage);
 const A={aA:F(N,3),aB:F(N,3),aC:F(N,3),aD:F(N,3),aI:F(N,4)},Q=new Float32Array(N*8),ix=[];for(let i=0;i<N;i++){Q.set([0,-1,1,-1,1,1,0,1],i*8);const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*12),3));g.setAttribute('aQ',new THREE.BufferAttribute(Q,2));for(const k in A)g.setAttribute(k,A[k]);g.setIndex(ix);A.aI.array.fill(-99);
 const U={uT:{value:0},uPx:{value:.001}},mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec3 aA,aB,aC,aD;attribute vec4 aI;attribute vec2 aQ;uniform float uT,uPx;varying vec3 vC,vD;varying vec2 vQ;varying vec4 vS;
  void main(){float age=uT-aI.x,life=aI.y;vC=aC;vD=aD;if(age<0.||age>life){gl_Position=vec4(2.,2.,2.,1.);vQ=vec2(0.);vS=vec4(0.);return;}
   vec3 p;if(aI.w<9.5){vec3 d=aB-aA;float L=max(length(d),.01);d/=L;p=mix(aA,aB,aQ.x);vec3 c=cameraPosition-p;float w=max(aI.z,length(c)*uPx*1.7);vec3 s=cross(d,c);s/=max(length(s),1e-4);p+=s*aQ.y*w;vQ=vec2(aQ.x*L,aQ.y);vS=vec4(age,age/life,L,aI.w);}
   else{vec2 q=vec2(aQ.x*2.-1.,aQ.y);float z=length(cameraPosition-aB),r=max(aI.z,z*uPx*9.);vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p=aB+(rt*q.x+up*q.y)*r+(cameraPosition-aB)/max(z,.01)*.12;vQ=q;vS=vec4(age,age/life,r,aI.w);}
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;varying vec3 vC,vD;varying vec2 vQ;varying vec4 vS;
  void main(){float t=vS.y,k=vS.w;vec3 col;float a;
   if(k<9.5){float x=vQ.x,L=vS.z,go=clamp(L/520.,.016,.05),head=min(L,vS.x/go*L),s=head-x;if(s<0.)discard;
    bool foe=k>4.5;float kk=foe?k-5.:k,v=abs(vQ.y);
    float body=pow(1.-t,kk>1.5&&kk<2.5?1.15:1.35)*(kk>1.5&&kk<2.5?1.:.8),slug=exp(-s/min(L*.3+.4,5.5)*2.2)*exp(-max(0.,vS.x-go)/.028);
    float I=max(body,slug)*(foe?1.:.12+.88*smoothstep(.2,2.2,x));
    float glow=smoothstep(1.,.45,v),core=smoothstep(.36,.16,v);
    if(kk>1.5&&kk<2.5){v=abs(vQ.y)*2.6;glow=smoothstep(1.,.4,v);core=smoothstep(.36,.14,v);float h=sin(x*2.4)*(.28+.62*t),d=abs(vQ.y-h),d2=abs(vQ.y+h);float coil=max(smoothstep(.15,.0,d),.6*smoothstep(.12,.0,d2))*(1.-t)*smoothstep(0.,.12,t);glow=max(glow,coil*.85);}
    col=mix(mix(vC*.55,vC,smoothstep(.2,.9,glow)),mix(vD,vec3(1.),.35+.65*slug),core);a=min(1.,I*(glow*.85+core*.6));
    gl_FragColor=vec4(col*a*(1.+.4*slug),a*.86);return;}
   // the mark: a solid comic star with an ink edge that snaps open and shrinks away, plus a ring on bodies and heads
   float r=length(vQ),an=atan(vQ.y,vQ.x)+k*.7,pts=k>11.5?4.:k>10.5?3.5:2.5,big=(t<.18?t/.18:1.-pow((t-.18)/.82,1.6))*.82;
   float edge=big*mix(.34,1.,pow(abs(cos(an*pts)),2.6)),fill=smoothstep(edge+.02,edge-.05,r),inkE=smoothstep(edge+.15,edge+.05,r)*step(.02,big),ring=k>10.5?smoothstep(.07,.02,abs(r-(.25+.7*sqrt(t))))*(1.-t):0.;
   vec3 hot=k>11.5?vec3(1.,.74,.1):vC;col=mix(vec3(.06,.02,.03),mix(hot,vec3(1.),smoothstep(edge*.75,edge*.2,r)),fill);a=max(fill,inkE*.85);col=mix(col,mix(hot,vec3(1.),.3),ring*(1.-a));a=max(a,ring);if(r>1.)a=0.;gl_FragColor=vec4(col*a,a);}`});
 const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=4;scene.add(mesh);
 // two colours for each survivor: shots alternate between them, so a burst reads as separate rounds
 const COL={potsticker:[0x6dff3a,0xc8ff4a],potstickerG:[0xffb81f,0xffe680],robo:[0xff8a1f,0xffc24a],nomad:[0x1fe0c8,0x7dffe0],nomadW:[0x2f8cff,0x36e0ff],amethyst:[0xb04cff,0xff4fd8],ninja:[0xff2a2a,0xff7a5a],redskies:[0xff1f35,0xff5a48],pj:[0xffc21f,0xa060ff],pjB:[0xa060ff,0xffc21f],pjC:[0xffc21f,0xffe9a8],skyshred:[0xff5a14,0xffb31f],skyshredB:[0xff5a14,0xff2f2f],skyshredH:[0x46d23a,0xffc21f],tallboy:[0x49c8ff,0xb8f2ff],johnny:[0xffa02e,0xff5a2a],doug:[0x3f7bff,0xff3a3a],phylis:[0xff6ad0,0xc48aff],niner:[0xff3a22,0xffb01f],eugene:[0x46e07a,0xffe04a],expell:[0xa86bff,0xffd23a],shaman:[0xff4fa0,0x2fe0c8],bandit:[0xffc21f,0xfff0a0]};
 // by gun: kind in the shader, seconds on screen, half width in metres, size of the mark
 const GUN={0:[0,.14,.07,.34],1:[1,.22,.1,.46],3:[0,.11,.055,.28],4:[3,.13,.04,.2],5:[2,.65,.3,.62],6:[1,.2,.07,.4],7:[1,.26,.085,.46],8:[0,.1,.05,.3]};
 let at=0,now=0,lo=1e9,hi=-1;const c0=new THREE.Color(),c1=new THREE.Color(),seq={};
 function put(kind,life,w,a,b){const i=at++%N;for(let k=0;k<4;k++){const o=i*4+k;A.aA.setXYZ(o,a.x,a.y,a.z);A.aB.setXYZ(o,b.x,b.y,b.z);A.aC.setXYZ(o,c0.r,c0.g,c0.b);A.aD.setXYZ(o,c1.r,c1.g,c1.b);A.aI.setXYZW(o,now,life,w,kind)}lo=Math.min(lo,i);hi=Math.max(hi,i)}
 // hit: 0 a wall, 1 a body, 2 a head, -1 nothing (open sky)
 function shot(a,b,gun,hit,char,foe=false,quiet=false){const K=cfg.trSize;if(!(K>0))return;const G=GUN[gun]||GUN[0],P=COL[char]||COL.potsticker,n=seq[char]=((seq[char]||0)+(quiet?0:1));c0.setHex(P[n&1]);c1.setHex(P[1-(n&1)]);
  put(G[0]+(foe?5:0),G[1]*(foe?1.5:1),G[2]*(foe?1.35:1)*K,a,b);if(hit>=0)put(10+hit,hit===2?.34:hit===1?.24:.16,G[3]*(hit===2?1.9:hit===1?1.5:1)*K,a,b)}
 function step(){now=performance.now()/1000%3600;U.uT.value=now;U.uPx.value=Math.tan(cam.fov*Math.PI/360)*2/Math.max(1,R.domElement.height)*Math.max(.05,cfg.trSize);
  if(hi>=0){for(const k in A){const q=A[k];q.updateRange.offset=lo*4*q.itemSize;q.updateRange.count=(hi-lo+1)*4*q.itemSize;q.needsUpdate=true}lo=1e9;hi=-1}}
 // where the barrel of a drawn gun really is
 const tip=new V3();
 function muzzleOf(o,i){const t=TIPS[i]||TIPS[0];tip.set(t[0],t[1],t[2]);if(o.extend>.03&&o.rig&&o.rig[i])tip.add(RIG.aimHold(i).sub(o.rig[i].home).multiplyScalar(o.extend));o.gun.updateWorldMatrix(true,false);return o.gun.localToWorld(tip)}
 function myMuzzle(){if(scoped){cam.getWorldDirection(tip);tip.multiplyScalar(.7).add(cam.position);tip.y-=.14;return tip}return muzzleOf(me,P.weapon)}
 // ---- what goes over the wire: my last few shots, [number, gun, hit, x, y, z]
 let out=[];const r2=v=>Math.round(v*100)/100;
 function mine(r,gun,hit){out.push([shotsFired,gun,hit,r2(r.x),r2(r.y),r2(r.z)]);if(out.length>4)out.shift()}
 const a_=new V3(),b_=new V3(),d_=new V3(),h_=new V3();
 // someone else's shot number t. Their real impact point if they sent it, else straight ahead to the first wall
 function theirs(m,s,t){const gun=WEAPONS[m.a[5]]?m.a[5]:0,e=Array.isArray(s.tr)&&s.tr.find(q=>Array.isArray(q)&&q[0]===t),pvp=net.mode==='ffa'||net.mode==='duel';a_.copy(muzzleOf(m.o,gun));let hit=0;
  if(e){b_.set(+e[3]||0,+e[4]||0,+e[5]||0);hit=e[2]===1||e[2]===2||e[2]===-1?e[2]:0;if(b_.distanceTo(a_)>260)return}
  else{const pt=+s.rp||0;d_.set(-Math.sin(m.yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(m.yaw)*Math.cos(pt));b_.copy(a_).addScaledVector(d_,rayWorld(a_,d_,60))}
  if(gun===SHOTGUN){d_.copy(b_).sub(a_).normalize();pellets(d_,.04,t).forEach((d,i)=>{const L=i?rayWorld(a_,d,49):0;api.shot(a_,i?h_.copy(a_).addScaledVector(d,L):b_,4,i?L<48.5?0:-1:hit,m.o.char,pvp,i>0)})}
  else api.shot(a_,b_,gun,hit,m.o.char,pvp);
  // a round that passes close to your head cracks
  if(pvp&&P.alive){d_.copy(b_).sub(a_);const L=d_.length()||1;d_.divideScalar(L);h_.set(P.p.x,P.p.y+1.6,P.p.z).sub(a_);const k=h_.dot(d_);if(k>1.5&&k<L){const off=h_.addScaledVector(d_,-k).length();if(off<2.2)beep(2600,.06,'triangle',.05*(1-off/2.6),620)}}}
 const api={shot,muzzle:muzzleOf,step,mine,theirs,myMuzzle,mesh,COL,get out(){return out}};return api})();
