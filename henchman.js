// ---------- the henchman ----------
// From wave 7 in every mode with raiders and on every difficulty, one henchman walks in with the boss. He sits halfway between a raider and that boss in health, pace and shooting,
// and has four moves: a ground slam, a shoulder charge, a grab, and that boss's own trick at half strength. He uses one at a time and picks whatever helps the boss most.
// Raider numbers stop growing on wave 7; from then on raiders and henchman get 1.5% better each wave instead.
// The rules that keep it fair: moves hurt and warn the same on every difficulty, he never starts one during a boss special, and the boss waits for him to finish.
const HEN={wave:7,grow:1.015,cap:1.2,every:3.7,
 slam:{wind:1,time:.42,r:5,dmg:25,rest:.5,high:.35},charge:{wind:1,reach:12,speed:18,dmg:25,wide:.9,rest:.45},grab:{wind:.6,run:1.3,hold:1,touch:1.7},mini:.6};
const henWaves=()=>!evoMode&&!duelOn()&&!ffaOn(),hup=()=>henWaves()?Math.pow(HEN.grow,Math.max(0,wave-HEN.wave)):1;
const cw=()=>henWaves()?Math.min(wave,HEN.wave):wave; // the wave raider numbers, pace and fire are read from
const henCap=()=>Math.min(HEN.cap,hup()),henDmg=n=>n*henCap(),henHalf=f=>f&&f.hench?HEN.mini*henCap():1; // slam and charge: 25, never more than 30 (a boss trick tops out at 30)
// anim codes, shared with guests: 20 slam wind-up, 21 shockwave, 22 charge wind-up, 23 charge, 24 rush wind-up, 25 rush, 26 holding you, 27 mini wind-up, 28 mini release. +10 on 24..26: the rush is the boss's trick (Doug, Phylis)
const henchHP=()=>Math.round((100*raid('n')+(bossHP(HEN.wave)+bossShield(HEN.wave))*EVO[evoTier][1])/2*hup()*1.025); // his own numbers: the tougher bosses and squad size do not change him
let henchLeft=0,henKind=0;
function makeHench(id,p,kind){const f=HENCH.make(kind);
 Object.assign(f,{id,p:p.clone(),to:p.clone(),face:0,boss:false,hench:true,kind,evolved:false,hp:henchHP(),shield:0,smax:0,lastShield:0,anim:0,prog:0,act:0,actT:0,dir:0,cool:1.5,burst:0,flash:0,side:Math.random()<.5?1:-1,skillT:1.7,last:'',weave:0,dodge:0,stuck:0,elite:{},jacked:false,jackT:0,healed:false,flank:Math.random()<.5?1:-1,quiet:0,moves:[]});HENCH.card(kind);HENCH.sting();buzz('hzBoss');
 f.max=f.hp;f.g.position.copy(p);
 const S=(c,w,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({color:c,depthWrite:false}));s.scale.set(w,h,1);s.position.y=2.42;f.g.add(s);return s};
 f.bar=[S(0x14110f,.8,.1),S(0xd8892e,.76,.06)];f.bar[1].renderOrder=2;f.bar[0].renderOrder=1;foes.push(f);return f}
function spawnHench(targets){flow(targets);const n=spawnPoint(targets,14,30);makeHench(++foeId,V().set(n.x,n.y,n.z),henKind)}
// ----- who may act -----
const bossBusy=b=>!!b&&(!!b.act||!!b.charging||rains.some(r=>r.boss===b.id)||lassos.some(l=>l.boss===b.id)||!!(P.caught&&P.caught.boss===b.id)||!!(P.tased&&P.tased.boss===b.id));
let henGap=0; // after a grab the boss holds his special back for a moment
const henBusy=()=>henGap>0||foes.some(f=>f.hench&&(f.act||f.charging||rains.some(r=>r.boss===f.id)||lassos.some(l=>l.boss===f.id)));
// what would help the boss most right now
function henPick(f,tp,dist,sees,b){const s={},hurt_=b?(b.hp+b.shield)/(b.max+b.smax):0,bd=b?Math.hypot(b.p.x-tp.x,b.p.z-tp.z):99,flat=Math.abs(tp.y-f.p.y)<1.6;
 const bsees=b&&rayWorld(V().set(b.p.x,b.p.y+1.7,b.p.z),V().set(tp.x-b.p.x,tp.y+1.2-b.p.y-1.7,tp.z-b.p.z).normalize(),bd)>=bd-.3;
 if(sees&&flat&&dist<4.6)s.slam=3+(bd<7?1:0);                                            // you are close: clear the space
 if(sees&&flat&&dist>2.5&&dist<10&&b&&bsees&&bd<28)s.grab=3+(bd>5&&bd<20?1:0)+(hurt_<.4?.8:0); // the boss has a clear shot: hold you there for him
 if(sees&&flat&&dist>4&&dist<HEN.charge.reach&&runClear(f,tp,dist))s.charge=2.4+(b&&!bsees?1.8:0)+(bd<6?1.8:0)+(b&&b.healing>0?1:0); // you hide from the boss, or crowd him: knock you out of there
 const k=f.kind,m=k===SHAMAN?(f.hp<f.max*.55&&!f.healed?5:0):k===BANDIT?(f.hp<f.max*.5&&!f.jacked?4:0):k===8?(!sees||dist>16?3.6:0):!sees?0:k===0||k===EXPELL?(dist>5&&dist<=20?3:0):k===3?(dist>5&&dist<=24&&flat&&runClear(f,tp,dist)?3:0):k===4?(dist<=YO.reach&&flat&&clearTo(f.p,tp)?3:0):(dist>3&&dist<16&&flat?3:0);
 if(m)s.mini=m;
 let best='',v=0;for(const q in s){const x=s[q]-(q===f.last?1.8:0)+Math.random()*1.4;if(x>v){v=x;best=q}}return best}
function henStart(f,q,tp){f.last=q;f.moves.push(q);f.dodge=0;const k=f.kind;
 if(q==='slam'){f.act=20;f.actT=HEN.slam.wind}else if(q==='charge'){f.act=22;f.actT=HEN.charge.wind}else if(q==='grab'){f.act=24;f.actT=HEN.grab.wind}
 else if(k===1||k===2){f.act=34;f.actT=k===1?DOUG.wind:GRANNY.wind}
 else{f.act=27;f.actT=f.len=k===3?TACKLE.wind:k===4?YO.wind:k===0||k===EXPELL?LASSO.wind:k===8?CHIEF.call:.8}}
function henAct(f,dt,tp,dist,dx,dz){f.actT-=dt;const a=f.act,done=f.actT<=0,end=r=>{f.act=0;f.cool=Math.max(f.cool,r);f.skillT=HEN.every/hup()},rush=a===25||a===35;
 if(!(a===23||a===21||a===28))f.face=Math.atan2(-dx,-dz);
 if(rush){const l=dist||1,sp=11*MOVE;if(dist>HEN.grab.touch)move(f,dx/l*sp*dt,dz/l*sp*dt,.4,2.1);
  if(dist<=HEN.grab.touch+.15||done){if(dist<2.2){f.act=a+1;f.actT=a===35&&f.kind===1?1.25:a===35?.35:HEN.grab.hold}else end(.6)}}
 else if(a===26||a===36){if(done){if(a===26)henGap=1.2;end(.8)}}
 else if(done){
  if(a===20){f.act=21;f.actT=HEN.slam.time+HEN.slam.rest}
  else if(a===22||a===27&&f.kind===3){const C=a===22?HEN.charge:TACKLE,lead=Math.min(C.reach,dist)/C.speed*.5,dir=V().set(tp.x+(tp.vx||0)*lead-f.p.x,0,tp.z+(tp.vz||0)*lead-f.p.z).normalize();
   addLasso(++shotId,f.p.clone(),dir,a===22?9:0,f.id);f.act=23;f.actT=charges[charges.length-1].len/C.speed+C.rest}
  else if(a===24||a===34){f.act=a+1;f.actT=a===24?HEN.grab.run:1.5}
  else if(a===27){const k=f.kind;f.act=28;f.actT=k===4?YO.throw:k===0||k===EXPELL?LASSO.throw:.3;
   if(k===EXPELL)makeItRain(f,tp);else if(k===0){const from=V().set(f.p.x,f.p.y+1.9,f.p.z),L=LASSO.flight*.6;addLasso(++shotId,from,V().set(tp.x+(tp.vx||0)*L,tp.y+(tp.low?.7:1.1),tp.z+(tp.vz||0)*L).sub(from).normalize(),Math.random()*6.28,f.id)}
   else if(k===SHAMAN){f.healed=true;f.hp=Math.round(f.hp+(f.max-f.hp)*HEN.mini)}else if(k===BANDIT){f.jacked=true;f.jackT=4}else if(k===8)chiefBlink(f,tp)}
  else end(a===23?.5:.8)}
 const D={20:HEN.slam.wind,22:HEN.charge.wind,24:HEN.grab.wind,34:f.kind===1?DOUG.wind:GRANNY.wind,27:f.len,21:HEN.slam.time+HEN.slam.rest,28:f.kind===4?YO.throw:f.kind===0||f.kind===EXPELL?LASSO.throw:.3,36:f.kind===1?1.25:.35}[f.act]||1;f.anim=f.act;f.prog=f.act?Math.max(0,Math.min(1,1-f.actT/D)):0}
function stepHench(f,dt,targets){const b=foes.filter(o=>o.boss).sort((p,q)=>f.p.distanceToSquared(p.p)-f.p.distanceToSquared(q.p))[0],near=o=>targets.reduce((m,t)=>o.distanceToSquared(t)<o.distanceToSquared(m)?t:m);
 let tp=near(f.p);if(b){const t=near(b.p);if(f.p.distanceTo(t)<26&&!f.act)tp=t} // he goes for whoever the boss is fighting
 const dx=tp.x-f.p.x,dz=tp.z-f.p.z,dist=Math.hypot(dx,dz)||1,nx=dx/dist,nz=dz/dist,g=hup();
 const eye=V().set(f.p.x,f.p.y+1.7*f.hy,f.p.z),to=V().set(tp.x,tp.y+(tp.low?.8:1.4),tp.z).sub(eye),len=to.length();to.normalize();const sees=rayWorld(eye,to,len)>=len-.01;
 if(f.jackT>0){f.jackT-=dt;if(f.jackT<=0)f.jacked=false}
 if(!f.charging)f.p.y=Math.max(floorAt(f.p,.4),f.p.y-8*dt);
 if(f.act){henAct(f,dt,tp,dist,dx,dz);return}f.anim=0;f.prog=0;
 f.quiet=foes.some(o=>o.boss&&bossBusy(o))?.8:Math.max(0,f.quiet-dt);f.skillT-=dt;
 if(f.skillT<=0&&!f.quiet){const q=henPick(f,tp,dist,sees,b);if(q){henStart(f,q,tp);return}f.skillT=.35}
 // where to stand: across from the boss so you are caught between them; in front of the boss when he is badly hurt
 let mx,mz;f.weave-=dt;if(f.weave<=0){f.weave=(1.6+Math.random()*1.6)/g;f.side*=-1;if(sees&&dist<26)f.dodge=.3}
 if(sees&&dist<22&&Math.abs(tp.y-f.p.y)<1.2){let a=Math.atan2(-nz,-nx),r=8;
  if(b){const ba=Math.atan2(b.p.z-tp.z,b.p.x-tp.x),guard=(b.hp+b.shield)<(b.max+b.smax)*.35;const want=guard?ba:ba+f.flank*2;let d=Math.atan2(Math.sin(want-a),Math.cos(want-a));a+=Math.max(-.7,Math.min(.7,d));r=guard?5:8}
  const sx=tp.x+Math.cos(a)*r-f.p.x,sz=tp.z+Math.sin(a)*r-f.p.z,l=Math.hypot(sx,sz);if(l>1){mx=sx/l;mz=sz/l}else{mx=-nz*f.side*.5;mz=nx*f.side*.5}}
 else{const n=nextStep(f);if(n){const ax=n.x-f.p.x,az=n.z-f.p.z,l=Math.hypot(ax,az)||1;mx=ax/l;mz=az/l}else{mx=nx;mz=nz}}
 const w7=dw(HEN.wave),sk=(w7-1)/9;let sp=((3.3+w7*.2)*raid('m')+(4.56+4*sk)*TIER_MOVE[evoTier])/2*g*MOVE;if(f.dodge>0){f.dodge-=dt;mx=-nz*f.side;mz=nx*f.side;sp*=2}
 const ox=f.p.x,oz=f.p.z;if(move(f,mx*sp*dt,mz*sp*dt,.4,2.1)&&Math.random()<dt*2){f.side*=-1;f.flank*=-1}
 f.stuck=Math.hypot(f.p.x-ox,f.p.z-oz)<sp*dt*.3?f.stuck+dt:0;if(f.stuck>.6){f.stuck=0;f.side*=-1;f.flank*=-1;move(f,-mz*f.side*.5,mx*f.side*.5,.4,2.1)}
 f.face=Math.atan2(-dx,-dz);
 // shooting: an SMG, four-round bursts, 50% faster than before (like Amethyst's pace); each bullet lighter, so he pesters rather than punishes
 f.cool-=dt;if(sees&&dist<42&&f.cool<=0){if(f.burst<=0)f.burst=4;f.burst--;f.cool=f.burst>0?.1:(.9+Math.random()*.4)/raid('f')*RAID/g;
  const v=SHOT_SPEED*(raid('v')+shotBoost())/2,fl=len/v*.45,sc=.07/g,A=V().set(tp.x+(tp.vx||0)*fl,tp.y+(tp.low?.8:1.3),tp.z+(tp.vz||0)*fl).sub(eye).normalize();A.x+=(Math.random()-.5)*sc;A.y+=(Math.random()-.5)*sc*.6;A.z+=(Math.random()-.5)*sc;A.normalize();
  addShot(++shotId,eye.clone().addScaledVector(A,.8),A.multiplyScalar(v),(12*raid('d')+BOSS_DMG*dmgBoost())/2*henCap()*.38,f.id)}}
// ----- what you see, and whether it gets you: the same code on every screen, each player judging his own hits -----
const HF=(()=>{const mat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}),flat=g=>g.rotateX(-Math.PI/2);
 const zone=new THREE.Mesh(flat(new THREE.RingGeometry(.94,1,48)),mat(0xe08a2a,.8)),fill=new THREE.Mesh(flat(new THREE.CircleGeometry(1,48)),mat(0xb5521c,.25)),wave_=new THREE.Mesh(new THREE.CylinderGeometry(1,1.04,.42,40,1,true),mat(0xd8c4a0,.7)),yo=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:0xd63a2e})),st=new THREE.Mesh(new THREE.BoxGeometry(.015,.015,1),new THREE.MeshBasicMaterial({color:0xf0ece0})),lane=new THREE.Mesh(flat(new THREE.PlaneGeometry(1,1).translate(0,.5,0)),mat(0xb5521c,.3));
 const all={zone,fill,wave:wave_,yo,st,lane};for(const k in all){all[k].visible=false;all[k].frustumCulled=false;scene.add(all[k])}return all})();
function henHide(){for(const k in HF)HF[k].visible=false}
function henReset(){henHide();HENCH.hush();henchLeft=0;henGap=0;P.held=null}
function henDown(f){henHide();HENCH.drop(f);if(P.held&&P.held.id===f.id)P.held=null;for(const s of f.bar)s.visible=false;fleshSound()}
const henNear=(f,r)=>P.alive&&!P.kn&&Math.abs(f.p.y-P.p.y)<1.6&&Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z)<r&&clearTo(f.p,P.p);
function henLook(f,dt){const a=f.anim,p=f.prog,fresh=a!==f.seen;f.seen=a;let tilt=0;henHide();
 const k=Math.max(.001,Math.min(1,f.hp/f.max));f.bar[1].scale.x=.76*k;f.bar[1].center.x=.5/k;
 f.bar[1].material.color.setHex(a===20||a===22||a===24||a===34||a===27?(Math.sin(T*22)>0?0xff3a22:0xffd9a0):0xd8892e); // his bar flashes red all through a warning
 if(fresh&&(a===20||a===22||a===24||a===34||a===27)){f.done=false;beep(a===20?150:a===22?95:210,.45,'sawtooth',.12*near_(f),a===20?320:a===22?190:420)}
 if(a===20){tilt=.16*p;const y=f.p.y+.06;HF.zone.visible=HF.fill.visible=true;HF.zone.position.set(f.p.x,y,f.p.z);HF.fill.position.set(f.p.x,y,f.p.z);HF.zone.scale.set(HEN.slam.r,1,HEN.slam.r);const q=Math.max(.05,HEN.slam.r*p);HF.fill.scale.set(q,1,q)}
 else if(a===21){if(fresh){f.wv=0;f.done=false;beep(55,.4,'square',.2*near_(f),30);beep(1187,.5,'triangle',.12*near_(f),1180);beep(1913,.35,'sine',.08*near_(f),1900);if(henNear(f,12))punch=.5}f.wv+=dt;const r=HEN.slam.r*Math.min(1,f.wv/HEN.slam.time);tilt=-.4;
  if(f.wv<HEN.slam.time){HF.wave.visible=true;HF.wave.position.set(f.p.x,f.p.y+.21,f.p.z);HF.wave.scale.set(r+.05,1,r+.05);HF.wave.material.opacity=.75*(1-f.wv/HEN.slam.time*.6)}
  const d=Math.hypot(P.p.x-f.p.x,P.p.z-f.p.z);if(!f.done&&r>=d&&d<=HEN.slam.r){f.done=true;if(henNear(f,HEN.slam.r+.01)&&P.p.y-f.p.y<HEN.slam.high){damage(henDmg(HEN.slam.dmg),f.p);hurt=1;punch=1.2}}}
 else if(a===22||a===27&&f.kind===3){tilt=-.42*Math.min(1,p*2)+Math.sin(T*34)*.02;const L=a===22?HEN.charge.reach:TACKLE.reach;HF.lane.visible=true;HF.lane.position.set(f.p.x,f.p.y+.06,f.p.z);HF.lane.rotation.y=f.face;HF.lane.scale.set(1.3,1,L*Math.min(1,p*1.3))}
 else if(a===23){tilt=-.62}
 else if(a===24||a===34){tilt=-.2-.1*p}
 else if(a===25||a===26||a===35||a===36){tilt=-.32;
  if(!f.done&&(a%10===5||p<.3)&&henNear(f,2.3)&&!P.down){f.done=true;if(P.roll>.08);else
   if(a<30){P.held={id:f.id,t:HEN.grab.hold};grabbed()}else if(f.kind===1){if(!P.tased){tase(f);P.tased.t=1.25;P.tased.n=5;P.tased.total*=henCap()}}else{damage(henDmg(specDmg(GRANNY.dmg)*HEN.mini),f.p);punch=.9;batonSound()}}}
 else if(a===27){if(f.kind===8&&fresh)chiefRing(f)}
 else if(a===28){if(fresh){f.done=false;if(f.kind===4)yoyoSound();if(f.kind===8)glitchFx(f.p);if(f.kind===SHAMAN)healFx(f);if(f.kind===BANDIT)jackedSound()}
  if(f.kind===4){const s=Math.sin(Math.min(1,p)*Math.PI),h=V().set(f.p.x,f.p.y+1.4,f.p.z),t=V().set(P.p.x,P.p.y+1.1,P.p.z).sub(h),l=Math.min(YO.reach,t.length());t.setLength(l*s).add(h);HF.yo.visible=HF.st.visible=true;HF.yo.position.copy(t);HF.st.position.lerpVectors(h,t,.5);HF.st.scale.z=Math.max(.05,h.distanceTo(t));HF.st.lookAt(t);
   if(!f.done){f.done=true;if(P.roll<=.08&&henNear(f,YO.reach)){damage(henDmg(specDmg(P.hp/2)*HEN.mini),f.p);punch=.8;batonSound()}}}}
 const pose_=a===20?'up':a===21?'down':a===22||a===23||a===27&&f.kind===3?'ram':a>=24&&a<=26||a>=34?(a===36?'up':'reach'):a===27||a===28?'wind':'rest';
 f.tilt=tilt;f.actNow=HENCH.arms(f,pose_,dt,a===20?p:a===21?1:a===22||a===23?.6:0)}
function grabbed(){stopReload();P.reload=0;P.slide=P.roll=0;P.crouch=false;P.press=null;P.tapped=false;P.vel.set(0,0);buzz('hzHurt');beep(120,.25,'square',.14,60);floatNote('HELD! KEEP SHOOTING')}
function floatNote(t,ms=900){chiefNote=t;setTimeout(()=>{if(chiefNote===t)chiefNote=''},ms)}
// held: your feet are stuck, your gun is not
function heldStep(dt){const h=P.held,f=foes.find(f=>f.id===h.id);h.t-=dt;if(!P.alive||!f||h.t<=0){P.held=null;return false}
 P.vel.set(0,0);P.anim=0;P.tapped=false;P.mantle=null;P.vy-=22*dt;P.p.y+=P.vy*dt;const fl=floorAt({x:P.p.x,z:P.p.z,y:P.p.y-P.vy*dt},.4);if(P.p.y<=fl){P.p.y=fl;P.vy=0;P.ground=true}return true}
// the shoulder: 20 health and a shove, but you stay on your feet
function shoved(dir){P.slide=P.roll=0;P.crouch=false;P.held=null;P.chain=0;P.vel.set(dir.x*13,dir.z*13);P.vy=4;P.ground=false;P.landed=-9;damage(henDmg(HEN.charge.dmg),{x:P.p.x-dir.x*10,z:P.p.z-dir.z*10});hurt=1;punch=1;beep(70,.3,'square',.18,35)}
