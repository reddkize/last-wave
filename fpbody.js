// ---------- your own body in first person: legs, hips and torso when you look down, and coming into the bottom of the view in slides, flips, vaults and climbs ----------
// The same skeleton, pose and outfit as in third person, drawn a second time without head and arms and hung under the camera like a real body under a head.
// Looks only: hit boxes, aim and movement never read any of this. Three rules keep it out of your aim:
//  1. in a move no part of a leg may rise closer than CLEAR degrees under the crosshair: the whole body is tipped down until it fits
//  2. in a move, anything closer to your eyes than an arm's length of cloth dissolves, so the torso can never fill the view
//  3. anything that would still come near the crosshair (looking straight down at your feet) breaks up into halftone dots round it
const FPB=(()=>{const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),D2R=Math.PI/180,CLEAR=19,G=new THREE.Group();G.matrixAutoUpdate=false;G.visible=false;
 const U={uCut:{value:V3(0,0,1)},uNear:{value:0}}; // middle of the screen and the radius of the clear spot, in pixels
 let own=null,src=null,parts=[],off=V3(),tip=0,aw=0;
 const dots=m=>{const c=m.clone(),f=c.onBeforeCompile,k=c.customProgramCacheKey;c.onBeforeCompile=s=>{f&&f.call(c,s);s.uniforms.uCut=U.uCut;s.uniforms.uNear=U.uNear;s.fragmentShader='uniform vec3 uCut;uniform float uNear;\n'+s.fragmentShader.replace('void main() {','void main() {\n if(uNear>.01){float r=(1.0/gl_FragCoord.w-.2)/(.12*uNear);if(r<0.0)discard;if(r<1.0){vec2 c=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/(uCut.z*.062);if(length(fract(c)-.5)>r*.74)discard;}}\n {float r=length(gl_FragCoord.xy-uCut.xy)/uCut.z;if(r<1.0){if(r<.55)discard;vec2 c=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/(uCut.z*.062);if(length(fract(c)-.5)>(r-.55)*1.65)discard;}}')};c.customProgramCacheKey=()=>'fpb'+(k?k.call(m):'');c.needsUpdate=true;return c};
 // what stays: hips, belly, chest front, legs and shoes. Head, neck, shoulders, arms, sleeves and hair go
 function trim(g){const ID=BODY.ID,N=Object.keys(ID).length,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,p=g.attributes.position,n=p.count,ok=new Uint8Array(n),gone=new Set(['head','neck','clavR','clavL','uarmR','uarmL','farmR','farmL','handR','handL'].map(k=>ID[k]));
  for(let v=0;v<n;v++){let b=0,bw=-1;for(let k=0;k<4;k++)if(sw[v*4+k]>bw){bw=sw[v*4+k];b=si[v*4+k]}const x=Math.abs(p.getX(v)),y=p.getY(v);ok[v]=gone.has(b)||y>1.5||y>1&&x>.3||y>1.36&&x>.235?0:1}
  const ng=new THREE.BufferGeometry();for(const k in g.attributes)ng.setAttribute(k,g.attributes[k]);const out=[],ix=g.index?g.index.array:null,L=ix?ix.length:n;for(let i=0;i<L;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;if(ok[a]&&ok[b]&&ok[c])out.push(a,b,c)}
  if(!out.length)return null;ng.setIndex(new THREE.BufferAttribute(new(n>65535?Uint32Array:Uint16Array)(out),1));return ng}
 function drop(){for(const m of parts){G.remove(m);if(m.isSkinnedMesh&&!(typeof NEWSKY!=='undefined'&&NEWSKY.legs&&own&&m.geometry===NEWSKY.legs(own)))m.geometry.dispose();m.material.dispose()}parts=[];own=src=null}
 const now=o=>typeof NEWSKY!=='undefined'&&NEWSKY.legs&&NEWSKY.legs(o)||o.body.mesh.userData.fpOrig||o.body.mesh.geometry;
 function make(o){drop();own=o;const b=o.body;src=now(o);if(!G.parent)scene.add(G);const nl=typeof NEWSKY!=='undefined'&&NEWSKY.legs&&NEWSKY.legs(o);if(nl){const q=NEWSKY.legsMesh(o,dots);G.add(q);parts.push(q);return}
  for(const k of['mesh','line','decal','print','patch']){const m=b[k];if(!m||k==='line'&&!m.visible)continue;const g=trim(m.userData.fpOrig||m.geometry);if(!g)continue;const q=new THREE.SkinnedMesh(g,dots(m.material));q.bindMode='detached';q.bind(b.rig,new THREE.Matrix4());q.frustumCulled=false;q.renderOrder=m.renderOrder;G.add(q);parts.push(q)}
  if(b.chain)for(const m of b.chain.children){const q=new THREE.InstancedMesh(m.geometry,dots(m.material),m.count);q.instanceMatrix=m.instanceMatrix;q.frustumCulled=false;G.add(q);parts.push(q)}}
 function hide(){if(G.visible)G.visible=false;if(own&&own.body.chain)own.body.chain.live=false}
 // where the neck hangs, seen from the eyes: [behind, below] in metres; how much of "below" counts (0: feet stay on the real floor); and how far the legs are brought up in front, in degrees
 // and how far the legs are turned toward where you look (side slide)
 const HANG={0:[.27,.2,0,0,0],6:[.27,.2,0,0,0],4:[.24,.2,0,0,0],5:[.3,-.02,1,30,0],3:[.12,.18,1,13,.3],9:[.16,.24,1,17,1.0],10:[.3,.2,1,0,0],1:[.36,-.04,1,13,0],2:[.36,-.04,1,8,0],18:[.34,.12,1,10,0],12:[.32,.02,1,21,0],7:[.1,.2,1,10,0]};
 const H=[.27,.2,0,0,0],q=new THREE.Quaternion(),qi=new THREE.Quaternion(),e=new THREE.Euler(),M=new THREE.Matrix4(),M1=new THREE.Matrix4(),n=V3(),a=V3(),f=V3(),r=V3(),c=V3(),Q=new THREE.Quaternion(),yq=new THREE.Quaternion(),UP=V3(0,1,0),B=new THREE.Matrix4(),rp=V3(),rs=V3(),lp=V3(),fp0=V3(),rq=new THREE.Quaternion(),lq=new THREE.Quaternion(),fq0=new THREE.Quaternion(),EASE=.13;let was=-1,since=9;
 // the flips as you see them from inside. The real body turns right round; here it stays under you, swings a little the way you go, and the legs do the work:
 // they come up from below, sweep through the bottom of the view and drop back down. Nobody else sees this: other players are sent the move, not the pose
 const bell=(p,a,b,c,d)=>{const s=x=>x<=0?0:x>=1?1:x*x*(3-2*x);return s((p-a)/(b-a))*(1-s((p-c)/(d-c)))};
 function legs(o,st,dt){
  // in the air the leg away from the gun reaches forward a little, so its shoe just comes into view
  aw+=((st===5?1:0)-aw)*(1-Math.exp(-(st===5?9:18)*dt));if(st===5&&aw>.01){const i=shoulder<0?1:0,k=o.a?Math.max(.55,Math.min(1,.8+o.a.vy/20)):1,w=aw;o.legs[i].rotation.x+=(1.42*k-o.legs[i].rotation.x)*w;o.knees[i].rotation.x+=(-.72-o.knees[i].rotation.x)*w}
  if(st!==1&&st!==2&&st!==18&&st!==12)return;const p=Math.max(0,Math.min(1,o.mp||0)),L=o.legs,K=o.knees;if(st!==12)o.oh=0;
  const set=(i,h,k,z,w)=>{L[i].rotation.set(L[i].rotation.x*(1-w)+h*w,L[i].rotation.y*(1-w),L[i].rotation.z*(1-w)+z*w);K[i].rotation.x+=(k-K[i].rotation.x)*w};
  if(st===12){const q=(p-.3)/.7,low=!!o.vlt,w=bell(p,0,.1,.93,1),first=low&&o.vlt>0?0:1; // a vault: one leg swings over, then the other. A climb: the toes work up the wall, one knee comes over the edge, then you stand
   for(let i=0;i<2;i++){const l=i===first?0:.14,u=low?bell(q,.0+l,.24+l,.5+l,.86):i===first?bell(q,.26,.48,.7,.96):bell(q,.44,.62,.76,.98)*.7,s=low?0:bell(p,0,.06,.24,.32)*Math.max(0,Math.sin(p/.1*Math.PI/2+i*Math.PI));set(i,.25+(low?1.3:1.22)*u+.7*s,-.9+(low?.5:-.1)*u-.5*s,(i?1:-1)*(.08+.1*u),w)}}
  else if(st===18){const w=bell(p,0,.12,.84,1);for(let i=0;i<2;i++){const e=i?1:-1,u=bell(p,.06+.05*i,.4+.05*i,.52+.04*i,.86);set(i,.2+1.22*u,-1.2+.72*u,e*.12,w)}}
  else if(st===2){const w=bell(p,0,.12,.86,1),d=P.flip||1,first=d>0?0:1;for(let i=0;i<2;i++){const l=i===first?0:.13,u=bell(p,.05+l,.3+l,.5+l,.84);set(i,.25+1.38*u,-1.1+.72*u,(i?1:-1)*(.08+.12*u),w)}}
  else{const w=bell(p,0,.14,.84,1),u=bell(p,.04,.3,.6,.95);for(let i=0;i<2;i++)set(i,1.3+.55*u,-1.9+(i?.18:0)+.75*u,(i?1:-1)*.12,w)}}
 function turn(st,p,dir){const s=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,p))),.8),c=Math.cos(Math.PI*p);
  if(st===2)return e.set(.12*s,dir*.62*c*s,dir*.3*c*s,'YXZ');
  return e.set(.12*s,0,0,'YXZ')}
 // after the pose and the camera are set, before anything about the drawn arms moves `me.g`
 function place(o,dt,st){if(cfg.fpBody===0)return hide();const b=o.body,rig=b.rig;if(own!==o||src!==now(o))make(o);
  const fresh=!G.visible;G.visible=true;if(b.chain)b.chain.live=true;const T_=HANG[st]||HANG[0],ease=k=>fresh?1:1-Math.exp(-k*dt);for(let i=0;i<5;i++)H[i]+=(T_[i]-H[i])*ease(16);
  // the body's own frame. In a flip the real turn is taken out about the middle of the body and the small one put in
  const I=BODY.ID,sc=o.b.scale.x;const sd=st===9?P.slideSide:st===3?shoulder:0;if(sd)own.sd=sd;yq.setFromAxisAngle(UP,o.g.rotation.y+H[4]*(own.sd||0)); // slide: the front shoe clears the arm on the gun
  M.compose(o.g.position,yq,a.setScalar(sc));
  if((st===1||st===2||st===18)&&o.spin){Q.setFromEuler(turn(st,o.mp||0,P.flip||0)).multiply(qi.copy(o.spin).invert());M.multiply(M1.makeTranslation(o.spinAt.x,o.spinAt.y,o.spinAt.z)).multiply(M1.makeRotationFromQuaternion(Q)).multiply(M1.makeTranslation(-o.spinAt.x,-o.spinAt.y,-o.spinAt.z))}
  else if(st===12){const B_=o.b.position;Q.copy(o.b.quaternion).invert();M.multiply(M1.makeTranslation(B_.x,B_.y,B_.z)).multiply(M1.makeRotationFromQuaternion(Q)).multiply(M1.makeTranslation(-B_.x,-B_.y,-B_.z))} // upright under you, whatever the climb does with your back
  // hang it from the eyes
  n.copy(rig.pos[I.neck]).applyMatrix4(M);f.set(-Math.sin(yaw),0,-Math.cos(yaw));// a runner's neck is well ahead of his hips: the hips come forward by that much, so you still see your legs when you look down
  const ahead=st===0||st===6||st===5?Math.max(0,-rig.pos[I.neck].z+rig.pos[I.hips].z-(st===6?.25:.1)):0;a.copy(cam.position).addScaledVector(f,ahead-H[0]);a.y-=H[1];a.sub(n);a.y=Math.min(0,a.y)*Math.max(H[2],.0)+Math.max(0,a.y)*H[2];
  if(fresh)off.copy(a);else off.lerp(a,1-Math.exp(-30*dt));M.premultiply(M1.makeTranslation(off.x,off.y,off.z));
  // rule 1. The same picture at every field of view: a narrow view brings the legs up a little more
  r.set(Math.cos(yaw),0,-Math.sin(yaw));const half=cam.fov/2,room=Math.max(-6,Math.min(12,44-half))*Math.min(1,H[3]/10);let up=(H[3]+room)*D2R,over=-9;
  for(const[k,rad]of LEGS){c.copy(rig.pos[I[k]]).applyMatrix4(M).sub(cam.position);const z=c.dot(f),d=c.length();if(z<.05||d<.12)continue;over=Math.max(over,Math.atan2(c.y,z)+Math.asin(Math.min(.9,rad/d)))}
  const mv=Math.min(1,H[2]*2);U.uNear.value=mv;over+=up-Math.max(-.75,Math.min(0,pitch))+CLEAR*D2R; // measured from where you look, so aiming down in a slide pushes the legs down too
  if(over>0)up-=over*(H[3]||H[2]?1:0)*mv;
  tip=fresh?up:tip+(up-tip)*(1-Math.exp(-28*dt));if(Math.abs(tip)>1e-4)M.premultiply(M1.makeTranslation(-cam.position.x,-cam.position.y,-cam.position.z)).premultiply(M1.makeRotationAxis(r,tip)).premultiply(M1.makeTranslation(cam.position.x,cam.position.y,cam.position.z));
  // from one move into the next: what you see eases over instead of snapping, measured from the eyes so it never lags behind your run
  B.makeRotationY(yaw).setPosition(cam.position);M1.copy(B).invert().multiply(M).decompose(rp,rq,rs);if(st!==was){was=st;if(!fresh){fp0.copy(lp);fq0.copy(lq);since=0}}since=fresh?9:since+dt;
  if(since<EASE){const k=since/EASE,u=k*k*(3-2*k);rp.lerpVectors(fp0,rp,u);rq.copy(yq.copy(fq0).slerp(rq,u));M.copy(B).multiply(M1.compose(rp,rq,rs))}lp.copy(rp);lq.copy(rq);
  G.matrix.copy(M);G.matrixWorldNeedsUpdate=true;
  const s=R.getDrawingBufferSize(B2);U.uCut.value.set(s.x/2,s.y/2,s.y*.17)}
 const B2=new THREE.Vector2(),LEGS=[['shinR',.13],['shinL',.13],['footR',.13],['footL',.13]];
 return{place,hide,legs,G,HANG,get parts(){return parts}}})();
