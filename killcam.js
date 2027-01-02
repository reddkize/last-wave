// ---------- elimination camera (Duel, Free For All, Team Deathmatch) ----------
// Every machine keeps the last few seconds of everybody's published moves. When you go down, three pictures follow, each fading into the next:
//   1. FALL s: your body falls, seen from behind, the camera drawing back a little
//   2. the kill through the eyes of whoever got you, at RATE speed. The view points where the shot went and never turns; FOV_KILL wide, gun drawn at GUN size
//   3. what he is doing now: his own third-person view at FOV_NOW, steady and clear of walls, until you press to respawn. Your mouse and sticks move none of them
// The respawn timer (FFA_RESPAWN) covers 1 and 2; the shot lands LEAD seconds before it ends. Nothing extra is sent but where people look (`vw`).
const KC=(()=>{const FALL=.9,RATE=.65,LEAD=.8,FOV_KILL=120,FOV_NOW=105,GUN=1.15,FADE=.45,KEEP=4.6,buf=new Map(),api={on:false,busy:false,scope:false,LEAD,RATE,FALL}; // on: the replay is running, everybody is drawn as they were. busy: any of the three
 let ghost=null,gslot=0,left=0,t0=0,from=0,killer=null,gunOf=0,headOf=0,done=false,eye=1.84,phase=0,rt=0,replay=false,aim=0,ly=0,lp=0,want=0,go=false,hid=null,sight=new Map(),mark=0;const last=new Map();
 const A=V(),B=V(),D=V(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),R_=V(),U_=V(),F_=V(),me_=()=>myself()?.peer,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 // ----- the recorder: about 20 looks a second for each player
 function rec(id,s,m){if(!Array.isArray(s.p)||!Array.isArray(s.a))return;let b=buf.get(id);if(!b)buf.set(id,b=[]);const n=b[b.length-1];if(n&&T-n.t<.04)return;
  b.push({t:T,p:s.p,a:s.a.slice(),al:s.al?1:0,pr:s.pr?1:0,vw:s.vw,ml:s.ml,tr:s.tr,y:+s.yy||0});while(b.length&&b[0].t<T-KEEP)b.shift()}
 function at(id,t){const b=buf.get(id);if(!b||!b.length)return null;let i=b.length-1;while(i>0&&b[i].t>t)i--;const a=b[i],n=b[i+1];let k=n&&n.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(n.t-a.t))):0;
  if(n&&(!n.al||!a.al||Math.hypot(n.p[0]-a.p[0],n.p[2]-a.p[2])>4))k=0;const q=n||a,dy=Math.atan2(Math.sin(q.p[3]-a.p[3]),Math.cos(q.p[3]-a.p[3])),va=a.vw||[0,0],vb=q.vw||va;
  return{p:A.set(a.p[0]+(q.p[0]-a.p[0])*k,a.p[1]+(q.p[1]-a.p[1])*k,a.p[2]+(q.p[2]-a.p[2])*k),yaw:a.p[3]+dy*k,pitch:va[0]+(vb[0]-va[0])*k,ads:va[1],a:a.a,al:a.al,ml:a.ml,tr:a.tr,y:a.y,sp:n&&k!==undefined?Math.hypot(q.p[0]-a.p[0],q.p[2]-a.p[2])/Math.max(.03,q.t-a.t):0}}
 // your own stand-in: you as the others saw you. Made while the match loads, never during play
 function ready(slot){gslot=slot;buf.clear();ghost=mateModel(slot,cfg.character);setSmgSkin(ghost,cfg.smgSkin||'');setRifleSkin(ghost,cfg.rifleSkin||'');GUNSKIN.wear(ghost,cfg.gunSkins);ghost.g.visible=false}
 function reset(){stop();buf.clear();arms.clear();if(ghost){scene.remove(ghost.g);if(BODY.free)BODY.free(ghost);ghost=null}}
 const HIT=()=>FFA_RESPAWN-FALL-LEAD,now=()=>t0-(HIT()-rt)*RATE,model=()=>killer===me_()?ghost:net.mates.get(killer)?.o;
 function start(by){const mine=me_();killer=by&&by!=='_'&&net.mates.has(by)&&buf.has(by)?by:mine;if(!ghost)return;
  if(fpOn0)fpMesh(false);if(ghost.char!==cfg.character){scene.remove(ghost.g);ready_(gslot)}
  const lh=by==='_'?[ROCKET,0]:net.lhSeen&&net.lhSeen[by]&&net.lhSeen[by][mine];gunOf=lh?lh[0]:0;headOf=lh?lh[1]:0;t0=T;left=FFA_RESPAWN;rt=0;done=false;want=0;go=false;aim=0;last.clear();
  // never back past the moment the killer himself came back to life
  const b=buf.get(killer);replay=!!b&&b.length>1;if(replay){from=b[0].t;for(let i=b.length-1;i>=0;i--)if(!b[i].al){from=b[Math.min(b.length-1,i+1)].t;break}}
  phase=1;api.busy=true;C0.copy(cam.position);c0y=yaw;c0p=Math.max(-1,Math.min(1,pitch));c0t=Math.tan(cam.fov*Math.PI/360);
  const k=net.mates.get(killer);showWeapon(ghost,WEAPONS[P.weapon]?P.weapon:0);dropAt(ghost,P.p,me.g.rotation.y,k&&k.p);ghost.g.visible=true;
  while(typeof clouds!=='undefined'&&clouds.length)endCloud(clouds.shift());$('hud').classList.add('kcam');card(true)}
 // ----- a survivor goes down: knees give, he tips over away from the shot and lies there
 function dropAt(o,p,yaw_,src){const bx=Math.sin(yaw_),bz=Math.cos(yaw_);let way=src?((p.x-src.x)*bx+(p.z-src.z)*bz>=0?1:-1):1;const room=w=>rayWorld(V().set(p.x,p.y+1,p.z),V().set(bx*w,0,bz*w),2.4)>2;if(!room(way)&&room(-way))way=-way;
  o.drop={t:0,way,twist:(gslot%2?-1:1)*.28,p:p.clone(),v:0};o.g.rotation.order='YXZ';o.g.rotation.set(0,yaw_,0);o.g.position.copy(p);o.knife=false;o.strike=0;o.b.position.set(0,1.14,0);o.b.rotation.set(0,0,0);if(o.body)o.body.fresh=true}
 function dropStep(o,dt){const d=o.drop;d.t+=dt;const k=Math.min(1,d.t/.72),e=k*k*(1.6-.6*k),knee=Math.sin(Math.min(1,d.t/.55)*Math.PI),rock=d.t>.72?Math.exp(-(d.t-.72)*9)*Math.sin((d.t-.72)*22)*.05:0,f=floorAt(d.p,.3);
  d.v=Math.min(14,d.v+22*dt);d.p.y=Math.max(f,d.p.y-d.v*dt);if(d.p.y<=f)d.v=0;o.g.position.set(d.p.x,d.p.y+.2*e,d.p.z);o.g.rotation.x=d.way*(1.52*e-rock);o.g.rotation.z=d.twist*e;
  legPose(o,.55*knee+.1*e,-1.3*knee-.15*e,-.2*knee,-.7*knee-.3*e);o.gun.rotation.x=-1.1*e*d.way;BODY.setLod(o,0);BODY.pose(o,dt,7,{hands:BODY.hands(o,o.wi||0),dead:Math.max(.001,k)})}
 function ready_(s){const k=[...buf];ready(s);for(const[a,b]of k)buf.set(a,b)}
 // ----- one picture fades into the next: the last frame is kept on a canvas of its own and fades out over the new view
 let veil=null;function after(){if(want!==1)return;want=2;if(!veil){veil=document.createElement('canvas');veil.id='kcx';R.domElement.after(veil)}const c=R.domElement,k=Math.min(1,1280/c.width),w=Math.max(2,c.width*k|0),h=Math.max(2,c.height*k|0);if(veil.width!==w||veil.height!==h){veil.width=w;veil.height=h}
  try{veil.getContext('2d').drawImage(c,0,0,w,h);veil.style.transition='none';veil.style.opacity=1}catch(e){}go=true}
 const lift=s=>{if(!veil)return;void veil.offsetWidth;veil.style.transition='opacity '+s+'s ease-in-out';veil.style.opacity=0};
 // asks for the last picture, waits for it (a frame), then says go
 function cut(){if(go){go=false;want=0;lift(FADE);return true}if(!want)want=1;else if(want===1&&++waits>3){waits=0;want=0;return true}return false}let waits=0;
 function step(dt){if(!api.busy)return;if(P.alive)return stop();left-=dt;const e=$('kct');if(e){const s=Math.max(0,left).toFixed(1);if(e.textContent!==s)e.textContent=s}
  if(phase===1){dropStep(ghost,dt);if(FFA_RESPAWN-left>=FALL&&cut()){ghost.g.visible=false;ghost.drop=null;if(replay&&model())begin();else watch()}}
  else if(phase===2){rt+=dt;if(!model())return watch();if(left<=0&&cut())return watch();draw(ghost,me_(),dt)}}
 function begin(){phase=2;api.on=true;rt=Math.max(0,FFA_RESPAWN-left-FALL);last.clear();ghost.g.rotation.order='XYZ';if(ghost.body)ghost.body.fresh=true;
  // the way the view points, for the whole replay: from his eyes to where you were hit
  const s=soft(killer,Math.max(from,t0)),x=s.x,y=s.y+eyeOf(s.a[0]),z=s.z;eye=eyeOf((at(killer,Math.max(from,now()))||s).a[0]);
  if(killer===me_()){ly=s.yaw;lp=s.pitch}else{const v=soft(me_(),t0-.02);if(v){const dx=v.x-x,dz=v.z-z,l=Math.hypot(dx,dz);ly=l>.3?Math.atan2(-dx,-dz):s.yaw;lp=Math.max(-1.2,Math.min(1.2,Math.atan2(v.y+(headOf?(lowS(v.a[0])?.85:1.85):lowS(v.a[0])?.55:1.25)-y,Math.max(.3,l))))}else{ly=s.yaw;lp=s.pitch}}}
 function watch(){if(hid)bare(false);if(ghost){ghost.g.visible=false;ghost.drop=null}phase=3;api.on=false;w0=true;if(el)el.classList.add('w')}
 function stop(){if(hid)bare(false);if(ghost){ghost.g.visible=false;ghost.drop=null}if(!api.busy)return;api.on=api.busy=false;phase=0;want=0;go=false;lift(.12);$('hud').classList.remove('kcam');card(false)}
 // ----- the three cameras
 const C0=V(),C1=V(),W=V();let c0y=0,c0p=0,c0t=1,w0=true,wy=0,wp=0,wr=0,we=2.2,wd=3,ws=1;const C2=V();
 const eyeOf=st=>st===3||st===9||st===10||st===7?1:st===1||st===2||st===18?1.4:st===4?1.5:1.84,wide=h=>{const t=typeof h==='number'?Math.tan(h*Math.PI/360)*9/16:h.t;cam.fov=2*Math.atan(t)*180/Math.PI;cam.updateProjectionMatrix()};
 // where somebody was, with the network's little steps ironed out: the middle of the samples round that moment
 function soft(id,t){const c=at(id,t);if(!c)return null;const o={x:c.p.x,y:c.p.y,z:c.p.z,yaw:c.yaw,pitch:c.pitch,ads:c.ads,a:c.a,al:c.al,ml:c.ml,tr:c.tr,y:c.y,sp:c.sp};let n=3,x=o.x*3,y=o.y*3,z=o.z*3,w=0,p=o.pitch*3;
  for(const[d,k]of[[-.09,1],[-.045,2],[.045,2],[.09,1]]){const q=at(id,t+d);if(!q||!q.al!==!o.al||Math.hypot(q.p.x-o.x,q.p.z-o.z)>1.6)continue;n+=k;x+=q.p.x*k;y+=q.p.y*k;z+=q.p.z*k;p+=q.pitch*k;w+=Math.atan2(Math.sin(q.yaw-o.yaw),Math.cos(q.yaw-o.yaw))*k}
  o.x=x/n;o.y=y/n;o.z=z/n;o.yaw+=w/n;o.pitch=p/n;return o}
 function fallCam(){const d=ghost.drop;if(!d)return;const u=sm((FFA_RESPAWN-left)/.7),p=c0p+(-.34-c0p)*u;D.set(0,0,-1).applyEuler(cam.rotation.set(-.34,c0y,0));B.set(d.p.x,d.p.y+1,d.p.z);const l=Math.max(.6,Math.min(4.2,rayWorld(B,F_.copy(D).negate(),4.5)-.3));C1.copy(B).addScaledVector(D,-l);
  cam.position.lerpVectors(C0,C1,u);cam.rotation.set(p,c0y,0);wide({t:c0t+(Math.tan(FOV_NOW*Math.PI/360)*9/16-c0t)*u});ghost.g.visible=cam.position.distanceTo(B)>1.75;cam.updateMatrixWorld();ART.tick()}
 function killCam(dt){const s=soft(killer,Math.max(from,now()));if(!s)return;eye+=(eyeOf(s.a[0])-eye)*(1-Math.exp(-12*dt*RATE));aim+=((s.ads?1:0)-aim)*(1-Math.exp(-14*dt*RATE));
  wide(FOV_KILL);cam.rotation.set(lp,ly,0);const px=s.x,py=s.y+eye,pz=s.z,fw=Math.min(.17,Math.max(0,rayWorld(B.set(px,py,pz),D.set(-Math.sin(ly),0,-Math.cos(ly)),.45)-.25));cam.position.set(px-Math.sin(ly)*fw,py,pz-Math.cos(ly)*fw);cam.updateMatrixWorld();ART.tick()}
 // his own third-person view: close behind his back, over his shoulder, and nothing else. It turns with him, but at most TURN a second, so a bot that spins round does not spin the picture.
 // Round the camera there is always BUBBLE of free space: five rays go back, one through the middle and one for each corner of the picture. It comes in at once when something is in the way and goes back out slowly
 const TURN=3.4,BUBBLE=.34,BACK=3.1,CORNER=[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]],E_=V(),G_=V();
 function clearWay(from,to,r,posts){E_.copy(to).sub(from);const len=E_.length();if(len<.02)return 0;E_.divideScalar(len);U_.set(0,1,0).addScaledVector(E_,-E_.y);if(U_.lengthSq()<.01)U_.set(1,0,0);U_.normalize();R_.crossVectors(E_,U_);let best=len,thin=len,nthin=0;
  for(const[a,b]of CORNER){G_.copy(from);const d=Math.hypot(a,b)*r;if(d){F_.copy(R_).multiplyScalar(a).addScaledVector(U_,b).normalize();const room=Math.max(0,Math.min(d,rayWorld(from,F_,d+.06)-.06));G_.addScaledVector(F_,room)}const t=rayWorld(G_,E_,len+r);
   // a post or a rail that only crosses part of the picture is let through, as long as the camera itself stands clear of it
   if(posts&&t<len){G_.addScaledVector(E_,len);const back=rayWorld(G_,F_.copy(E_).negate(),len);if(back>r+.15&&len-t-back<.45){nthin++;thin=Math.min(thin,t-r);continue}}
   best=Math.min(best,t-r)}return Math.max(0,nthin>2?Math.min(best,thin):best)}
 function nowCam(dt){const m=killer===me_()?null:net.mates.get(killer),s=m&&!m.gone&&m.alive?at(killer,T):null;wide(FOV_NOW);
  if(!s){if(w0){cam.rotation.set(-.34,c0y,0);cam.position.copy(C1)}cam.updateMatrixWorld();ART.tick();return} // nobody to follow: back over where you fell, or stay where he went down
  const st=s.a[0],ee=st===3||st===9||st===10||st===7?1.45:st===4?1.75:2.2,sh=s.a[3]<0?-1:1,pt=Math.max(-.5,Math.min(.35,s.pitch));let snap=false;
  if(w0||W.distanceTo(m.p)>4){w0=false;snap=true;W.copy(m.p);wy=m.yaw;wp=pt;we=ee;ws=sh;wr=0}
  W.x+=(m.p.x-W.x)*(1-Math.exp(-20*dt));W.z+=(m.p.z-W.z)*(1-Math.exp(-20*dt));W.y+=(m.p.y-W.y)*(1-Math.exp(-12*dt));
  // the turn starts and stops softly: first its speed changes, then the view
  const off=Math.atan2(Math.sin(m.yaw-wy),Math.cos(m.yaw-wy));wr+=(Math.max(-TURN,Math.min(TURN,off*6))-wr)*(1-Math.exp(-14*dt));wy+=wr*dt;wp+=(pt-wp)*(1-Math.exp(-4*dt));we+=(ee-we)*(1-Math.exp(-9*dt));ws+=(sh-ws)*(1-Math.exp(-6*dt));
  cam.rotation.set(wp,wy,0);D.set(0,0,-1).applyEuler(cam.rotation);
  // up from his chest to over his head, out to the shoulder, then straight back: each leg only as far as there is room
  A.set(W.x,W.y+1.2,W.z);B.set(W.x,W.y+we,W.z);let l=clearWay(A,B,.2);B.copy(A).y+=Math.min(we-1.2,l);
  const side=Math.min(1.05,.235*BACK*Math.tan(FOV_NOW*Math.PI/360))*ws;C2.set(B.x+Math.cos(wy)*side,B.y,B.z-Math.sin(wy)*side);l=clearWay(B,C2,.2);const sl=C2.distanceTo(B);if(sl>.02)B.lerp(C2,Math.min(1,l/sl));
  C2.copy(B).addScaledVector(D,-BACK);l=Math.min(BACK,clearWay(B,C2,BUBBLE,true));wd=snap||l<wd?l:wd+(l-wd)*(1-Math.exp(-3*dt));
  cam.position.copy(B).addScaledVector(D,-wd);if(m.o&&wd<1)m.o.g.visible=false;cam.updateMatrixWorld();ART.tick()}
 const cam_=dt=>phase===1?fallCam():phase===2?killCam(dt):nowCam(dt);
 const lowS=a=>a===3||a===9||a===10||a===4||a===1||a===2||a===18;
 // his arms and gun: the first-person view you play with (game.js fpMesh, fpArms), lent to his model for a few seconds. Sleeves already made for him are kept for next time
 const arms=new Map(),lend=(o,f)=>{const m0=me,a0=fpA,o0=fpOn0;me=o;fpA=arms.get(o)||null;try{f()}finally{if(fpA)arms.set(o,fpA);me=m0;fpA=a0;fpOn0=o0}};
 function bare(on){if(!on){const o=hid.o;for(const h of hid)h.c.visible=h.v;hid=null;lend(o,()=>fpMesh(false));return}
  const o=model();hid=[];hid.o=o;for(const c of o.g.children)if(c.isSkinnedMesh&&(!c.geometry.index||!c.geometry.attributes.skinIndex)){hid.push({c,v:c.visible});c.visible=false}lend(o,()=>fpMesh(true,0))}
 // the middle of the gun as drawn, in the gun's own space
 function middle(o,i){const k=o.char+i+(o.sk||'')+(o.rk||'');let c=sight.get(k);if(c)return c;let g=null;o.gun.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position||m.material.blending===THREE.AdditiveBlending)return;for(let q=m;q&&q!==o.gun.parent;q=q.parent)if(!q.visible)return;if(!g||m.geometry.attributes.position.count>g.geometry.attributes.position.count)g=m});
  if(!g)return U_.set(0,0,-.2);if(!g.geometry.boundingBox)g.geometry.computeBoundingBox();c=g.geometry.boundingBox.getCenter(V()).applyMatrix4(Q0.copy(o.gun.matrixWorld).invert().multiply(g.matrixWorld));sight.set(k,c);return c}
 const Q0=new THREE.Matrix4();
 function hold(o,s){o.g.updateMatrixWorld(true);const knife=s.a[5]===KNIFE,c=middle(o,s.a[5]||0);if(knife){ // a blade keeps his real arm swing: only hung from the eyes
   o.g.position.copy(cam.position).addScaledVector(D.set(0,1,0),-1.9).addScaledVector(F_.set(-Math.sin(cam.rotation.y),0,-Math.cos(cam.rotation.y)),.12);o.g.rotation.set(0,cam.rotation.y,0);o.g.updateMatrixWorld(true);lend(o,()=>{fpArmPlace();if(fpA)for(const m of[...fpA.tubes[1],...fpA.cuffs[1],fpA.art])if(m)m.visible=false});return}
  lend(o,()=>{if(fpA)for(const m of fpA.m)m.visible=true});
  Q2.copy(o.b.quaternion).multiply(o.gun.quaternion).invert();o.g.quaternion.copy(cam.quaternion).multiply(Q2);o.g.updateMatrixWorld(true);
  const tv=Math.tan(cam.fov*Math.PI/360),d=.98*Math.max(.62,Math.tan(52.5*Math.PI/180)/(tv*cam.aspect)/GUN),x=.27*(1-aim),y=.42-.12*aim;R_.set(1,0,0).applyQuaternion(cam.quaternion);U_.set(0,1,0).applyQuaternion(cam.quaternion);F_.set(0,0,-1).applyQuaternion(cam.quaternion);
  B.copy(cam.position).addScaledVector(F_,d*1.05).addScaledVector(R_,x*tv*cam.aspect*d).addScaledVector(U_,-y*tv*d).sub(o.gun.localToWorld(D.copy(c)));o.g.position.add(B);o.g.updateMatrixWorld(true);lend(o,()=>fpArmPlace())}
 // ----- everybody else, and him, posed as they were
 function draw(o,id,dt){const t=now(),his=id===killer,s=soft(id,his?Math.max(from,t):t),mine=id===me_();dt*=RATE;if(!s){o.g.visible=false;return}
  if(mine&&!his&&t>=t0-.001){if(!o.drop){const v=soft(id,t0-.03)||s,k=soft(killer,Math.max(from,t0));dropAt(o,D.set(v.x,v.y,v.z),v.yaw,k);if(o.body)o.body.fresh=false}o.g.visible=true;dropStep(o,dt);return}
  const shown=!!s.al;o.g.position.set(s.x,s.y,s.z);o.g.rotation.set(0,s.yaw,0);
  const a=s.a,gun=WEAPONS[a[5]]?a[5]:0,q=last.get(id)||{n:a[4],stab:0};last.set(id,q);
  const kill=his&&!done&&t>=t0;let shots=0;if(a[4]>q.n){if(gun===KNIFE)q.stab=MELEE.time;else if(!his||Math.abs(t-t0)>.12)shots=Math.min(3,a[4]-q.n)}q.n=a[4];q.stab=Math.max(0,q.stab-dt);
  o.knife=gun===KNIFE&&a[0]!==7;o.strike=o.knife&&q.stab>0?Math.max(.01,1-q.stab/MELEE.time):0;o.lip=(a[0]===12||a[0]===19)&&Array.isArray(s.ml)?[+s.ml[0]||0,+s.ml[1]||0]:null;
  // the swap and the YY, replayed with their own clock; the live one is put back afterwards
  const live=o.swp;o.swp=q.swp;o.swFP=his;const wv=SWAP.see(o,gun,s.y,dt);q.swp=o.swp;showWeapon(o,wv);animate(o,a[0],a[1],Math.min(12,s.sp),a[2],a[3],dt);if(o.extend>.03&&!o.rig)RIG.setup(o);if(o.rig)RIG.step(o,dt,wv);
  if(his){if(!hid||hid.o!==o){if(hid)bare(false);BODY.setLod(o,0);bare(true)}}else detail(o,o.g.position.distanceTo(cam.position));
  BODY.pose(o,dt,a[0],{hands:BODY.hands(o,wv),pitch:his?0:s.pitch});o.g.visible=shown;if(his&&shown){hold(o,s);SWAP.view(o,1);OPTIC.show(o,wv)}o.swp=live;o.swFP=false;
  if(shots&&(shown||his))for(let i=0;i<shots;i++){gunSound(gun,his?.8:.25);TRC.theirs({o,a,yaw:s.yaw},s,a[4]-shots+1+i)}
  if(kill){done=true;const v=at(me_(),t0-.05);if(v){B.set(v.p.x,v.p.y+(headOf?1.85:1.2),v.p.z);if(gunOf===ROCKET)nukeCloud(B.clone());else{if(gunOf!==KNIFE){gunSound(gunOf,1);const m=TRC.muzzle(o,gunOf).clone();TRC.shot(m,B,gunOf,headOf?2:1,o.char,true)}
     else beep(150,.12,'sawtooth',.12,60);for(let i=0;i<4;i++)burst(V().set(v.p.x+(Math.random()-.5),v.p.y+.6+i*.4,v.p.z+(Math.random()-.5)))}hitT=.18}}}
 // ----- what it says on screen
 let el=null;function card(on){if(!el){el=document.createElement('div');el.id='kc';el.innerHTML='<span class="px dim">ELIMINATED BY</span><span class="g" id="kcn" data-t=""></span><span class="px" id="kcw"></span><span class="px kcr">RESPAWN IN <b id="kct"></b></span>';$('hud').appendChild(el)}
  el.classList.toggle('on',on);el.classList.remove('w');if(!on)return;const self=killer===me_(),n=self?'Your own rocket':pname(killer);const k=$('kcn');k.textContent=k.dataset.t=n;$('kcw').innerHTML=(WEAPONS[gunOf]?WEAPONS[gunOf].name:'')+(headOf?' '+HSM+' HEADSHOT':'');el.style.setProperty('--id',dot(Math.max(0,(net.party||[]).indexOf(killer))));el.classList.toggle('du',!ffaOn())}
 return Object.assign(api,{rec,ready,reset,start,stop,step,after,who:()=>killer,cam:cam_,draw,at,info:()=>({phase,killer,left,t0,t:now(),done,gun:gunOf,from})})})();
