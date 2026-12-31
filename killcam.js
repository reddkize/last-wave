// ---------- elimination camera (Duel, Free For All, Team Deathmatch) ----------
// Every machine keeps the last few seconds of everybody's published moves. When you go down it plays them back through the eyes of whoever got you:
// the clock runs KC.LAG behind, so the shot that dropped you lands KC.LEAD seconds before the respawn timer ends. Nothing extra is sent but where people look (`vw`).
const KC=(()=>{const LEAD=.2,KEEP=4.6,buf=new Map(),api={on:false,scope:false,LEAD};
 let ghost=null,gslot=0,left=0,t0=0,from=0,killer=null,gunOf=0,headOf=0,done=false,zoom=1,eye=1.84,hid=null,sight=new Map(),mark=0;const last=new Map();
 const A=V(),B=V(),D=V(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),R_=V(),U_=V(),F_=V(),me_=()=>myself()?.peer,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 // ----- the recorder: about 20 looks a second for each player
 function rec(id,s,m){if(!Array.isArray(s.p)||!Array.isArray(s.a))return;let b=buf.get(id);if(!b)buf.set(id,b=[]);const n=b[b.length-1];if(n&&T-n.t<.04)return;
  b.push({t:T,p:s.p,a:s.a.slice(),al:s.al?1:0,pr:s.pr?1:0,vw:s.vw,ml:s.ml,tr:s.tr});while(b.length&&b[0].t<T-KEEP)b.shift()}
 function at(id,t){const b=buf.get(id);if(!b||!b.length)return null;let i=b.length-1;while(i>0&&b[i].t>t)i--;const a=b[i],n=b[i+1];let k=n&&n.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(n.t-a.t))):0;
  if(n&&(!n.al||!a.al||Math.hypot(n.p[0]-a.p[0],n.p[2]-a.p[2])>4))k=0;const q=n||a,dy=Math.atan2(Math.sin(q.p[3]-a.p[3]),Math.cos(q.p[3]-a.p[3])),va=a.vw||[0,0],vb=q.vw||va;
  return{p:A.set(a.p[0]+(q.p[0]-a.p[0])*k,a.p[1]+(q.p[1]-a.p[1])*k,a.p[2]+(q.p[2]-a.p[2])*k),yaw:a.p[3]+dy*k,pitch:va[0]+(vb[0]-va[0])*k,ads:va[1],a:a.a,al:a.al,ml:a.ml,tr:a.tr,sp:n&&k!==undefined?Math.hypot(q.p[0]-a.p[0],q.p[2]-a.p[2])/Math.max(.03,q.t-a.t):0}}
 // your own stand-in: you as the others saw you. Made while the match loads, never during play
 function ready(slot){gslot=slot;buf.clear();ghost=mateModel(slot,cfg.character);setSmgSkin(ghost,cfg.smgSkin||'');setRifleSkin(ghost,cfg.rifleSkin||'');ghost.g.visible=false}
 function reset(){stop();buf.clear();arms.clear();if(ghost){scene.remove(ghost.g);if(BODY.free)BODY.free(ghost);ghost=null}}
 const now=()=>t0-(left-LEAD),model=()=>killer===me_()?ghost:net.mates.get(killer)?.o;
 function start(by){const mine=me_();killer=by&&by!=='_'&&net.mates.has(by)&&buf.has(by)?by:mine;if(!ghost||!buf.has(killer))return;
  if(fpOn0)fpMesh(false);if(ghost.char!==cfg.character){scene.remove(ghost.g);ready_(gslot)}
  const lh=by==='_'?[ROCKET,0]:net.lhSeen&&net.lhSeen[by]&&net.lhSeen[by][mine];gunOf=lh?lh[0]:0;headOf=lh?lh[1]:0;t0=T;left=FFA_RESPAWN;done=false;zoom=1;mark=0;last.clear();
  // never back past the moment the killer himself came back to life
  const b=buf.get(killer);from=b[0].t;for(let i=b.length-1;i>=0;i--)if(!b[i].al){from=b[Math.min(b.length-1,i+1)].t;break}
  api.on=true;while(typeof clouds!=='undefined'&&clouds.length)endCloud(clouds.shift());$('hud').classList.add('kcam');card(true)}
 function ready_(s){const k=[...buf];ready(s);for(const[a,b]of k)buf.set(a,b)}
 function step(dt){if(!api.on)return;left-=dt;const e=$('kct');if(e){const s=Math.max(0,left).toFixed(1);if(e.textContent!==s)e.textContent=s}if(left<=0||P.alive||!model())return stop();draw(ghost,me_(),dt)}
 function stop(){if(hid){bare(false)}if(ghost)ghost.g.visible=false;if(!api.on)return;api.on=api.scope=false;$('hud').classList.remove('kcam');card(false)}
 // ----- the eyes of the killer
 function cam_(dt){const t=Math.max(from,now()),s=at(killer,t);if(!s)return;const st=s.a[0],want=st===3||st===9||st===10||st===7?1:st===1||st===2||st===18?1.4:st===4?1.5:1.84;eye+=(want-eye)*(1-Math.exp(-14*dt));
  let y=s.yaw,p=s.pitch;const px=s.p.x,py=s.p.y+eye,pz=s.p.z,v=killer!==me_()&&at(me_(),Math.min(t,t0-.02)); // his own view comes from over his shoulder, so in the last second it settles onto where the shot went
  if(v){const k=sm((t-(t0-1))/.75),dx=v.p.x-px,dz=v.p.z-pz,dy=v.p.y+(headOf?(lowS(v.a[0])?.85:1.85):lowS(v.a[0])?.55:1.25)-py,ty=Math.atan2(-dx,-dz),tp=Math.atan2(dy,Math.hypot(dx,dz));y+=Math.atan2(Math.sin(ty-y),Math.cos(ty-y))*k;p+=(tp-p)*k}
  const gun=s.a[5]||0;api.scope=gun===SNIPER&&!!s.ads&&!st;zoom+=((s.ads?.65:1)-zoom)*(1-Math.exp(-14*dt));const tn=api.scope?Math.tan(14*Math.PI/180):Math.tan(cfg.fov*Math.PI/360)*zoom;
  cam.fov=2*Math.atan(tn*9/16)*180/Math.PI;cam.updateProjectionMatrix();cam.rotation.set(p,y,0);const fw=Math.min(.17,Math.max(0,rayWorld(B.set(px,py,pz),D.set(-Math.sin(y),0,-Math.cos(y)),.45)-.25));cam.position.set(px-Math.sin(y)*fw,py,pz-Math.cos(y)*fw);cam.updateMatrixWorld();ART.tick()}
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
  const d=.98,tv=Math.tan(cam.fov*Math.PI/360),ads=s.ads&&!api.scope,x=ads?0:.27,y=ads?.3:.42;R_.set(1,0,0).applyQuaternion(cam.quaternion);U_.set(0,1,0).applyQuaternion(cam.quaternion);F_.set(0,0,-1).applyQuaternion(cam.quaternion);
  B.copy(cam.position).addScaledVector(F_,d*1.05).addScaledVector(R_,x*tv*cam.aspect*d).addScaledVector(U_,-y*tv*d).sub(o.gun.localToWorld(D.copy(c)));o.g.position.add(B);o.g.updateMatrixWorld(true);lend(o,()=>fpArmPlace())}
 // ----- everybody else, and him, posed as they were
 function draw(o,id,dt){const t=now(),his=id===killer,s=at(id,his?Math.max(from,t):t),mine=id===me_();if(!s){o.g.visible=false;return}
  const gone=mine&&!his&&t>=t0-.001,shown=!!s.al&&!gone&&!(his&&api.scope);o.g.position.copy(s.p);const X=s.p.x,Y=s.p.y,Z=s.p.z;o.g.rotation.set(0,s.yaw,0);
  const a=s.a,gun=WEAPONS[a[5]]?a[5]:0,q=last.get(id)||{n:a[4],stab:0};last.set(id,q);
  const kill=his&&!done&&t>=t0;let shots=0;if(a[4]>q.n){if(gun===KNIFE)q.stab=MELEE.time;else if(!his||Math.abs(t-t0)>.12)shots=Math.min(3,a[4]-q.n)}q.n=a[4];q.stab=Math.max(0,q.stab-dt);
  o.knife=gun===KNIFE&&a[0]!==7;o.strike=o.knife&&q.stab>0?Math.max(.01,1-q.stab/MELEE.time):0;o.lip=a[0]===12&&Array.isArray(s.ml)?[+s.ml[0]||0,+s.ml[1]||0]:null;
  showWeapon(o,gun);animate(o,a[0],a[1],Math.min(12,s.sp),a[2],a[3],dt);if(o.extend>.03&&!o.rig)RIG.setup(o);if(o.rig)RIG.step(o,dt,gun);
  if(his){if(!hid||hid.o!==o){if(hid)bare(false);BODY.setLod(o,0);bare(true)}}else detail(o,o.g.position.distanceTo(cam.position));
  BODY.pose(o,dt,a[0],{hands:BODY.hands(o,gun),pitch:his?0:s.pitch});o.g.visible=shown;if(his&&shown)hold(o,s);
  if(shots&&(shown||his))for(let i=0;i<shots;i++){gunSound(gun,his?.8:.25);TRC.theirs({o,a,yaw:s.yaw},s,a[4]-shots+1+i)}
  if(kill){done=true;const v=at(me_(),t0-.05);if(v){B.set(v.p.x,v.p.y+(headOf?1.85:1.2),v.p.z);if(gunOf===ROCKET)nukeCloud(B.clone());else{if(gunOf!==KNIFE){gunSound(gunOf,1);const m=api.scope?V().copy(cam.position).addScaledVector(F_.set(0,0,-1).applyQuaternion(cam.quaternion),.7).add(D.set(0,-.14,0)):TRC.muzzle(o,gunOf).clone();TRC.shot(m,B,gunOf,headOf?2:1,o.char,true)}
     else beep(150,.12,'sawtooth',.12,60);for(let i=0;i<4;i++)burst(V().set(v.p.x+(Math.random()-.5),v.p.y+.6+i*.4,v.p.z+(Math.random()-.5)))}hitT=.18}}}
 // ----- what it says on screen
 let el=null;function card(on){if(!el){el=document.createElement('div');el.id='kc';el.innerHTML='<span class="px dim">ELIMINATED BY</span><span class="g" id="kcn" data-t=""></span><span class="px" id="kcw"></span><span class="px kcr">RESPAWN IN <b id="kct"></b></span>';$('hud').appendChild(el)}
  el.classList.toggle('on',on);if(!on)return;const self=killer===me_(),n=self?'Your own rocket':pname(killer);const k=$('kcn');k.textContent=k.dataset.t=n;$('kcw').innerHTML=(WEAPONS[gunOf]?WEAPONS[gunOf].name:'')+(headOf?' '+HSM+' HEADSHOT':'');el.style.setProperty('--id',dot(Math.max(0,(net.party||[]).indexOf(killer))));el.classList.toggle('du',!ffaOn())}
 return Object.assign(api,{rec,ready,reset,start,stop,step,cam:cam_,draw,at,info:()=>({killer,left,t0,t:now(),done,gun:gunOf,from})})})();
