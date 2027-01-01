// ---------- fossils in a match ----------
// Every third boss drops one stone for each player. A short shot of it, then the world stands still (no enemies, no shots, no damage, no clock) until everybody standing has picked one up.
// The server decides which fossil you get, from your own row of drops; the stones on the ground are all alike, so nobody has to race for the best one.
// Solo, the count carries over from your last match. In a lobby it is the squad's third, sixth, ninth boss; whatever is left over is added up by the server at the end.
const FOSSIL=(()=>{
 const F={on:false,cine:false,t:0},LEN=2.7,BACK=.5,AUTO=15,REACH=1.55,EVERY=3;
 let n=0,downs=0,paid=0,left=EVERY,got=0,D=null,spots=[],mine=-1,done=0,items=[],hp=100,sh=0,sawOut=false,bar=null,box=null,tip=null,rocks=[],seenN=0,cam0=null,warmed=false;
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z),ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},me_=()=>myself()?.peer;
 const fits=()=>typeof ACCT!=='undefined'&&ACCT.enabled()&&!RANGE.on&&!PARK.on()&&!['duel','ffa','parkour'].includes(net.mode);
 // ----- things on screen -----
 let beamTex=null,ringTex=null,beamMat,ringMat;
 function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new THREE.CanvasTexture(c)}
 function mk(){if(!beamTex){beamTex=tex(4,128,g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(255,214,140,1)');g.fillStyle=q;g.fillRect(0,0,4,128)});ringTex=tex(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'#ffdf9a');q.addColorStop(.35,'#7a5420');q.addColorStop(.8,'#201408');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,128,128)});
   beamMat=new THREE.MeshBasicMaterial({map:beamTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.55});ringMat=new THREE.MeshBasicMaterial({map:ringTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.9})}
  const g=new THREE.Group(),s=FOSM.stone();s.scale.setScalar(.66);const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.24,7,18,1,true),beamMat),r=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),ringMat);b.position.y=3.5;r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(s,b,r);return{g,s,b,r}}
 // everything is built and its shaders compiled at the start of a match, so nothing stutters when a boss falls
 function warm(){if(warmed||!fits())return;warmed=true;setTimeout(()=>{try{const a=mk();a.g.position.set(0,-60,0);scene.add(a.g);R.compile(scene,cam);scene.remove(a.g);pool.push(a);dirt()}catch(e){console.warn('fossil',e)}},600)}
 const pool=[];
 function dirt(){if(rocks.length)return;const m=new THREE.MeshPhongMaterial({color:0x7a5f45,flatShading:true}),q=new THREE.DodecahedronGeometry(.11,0);for(let i=0;i<22;i++){const r=new THREE.Mesh(q,m);r.visible=false;scene.add(r);rocks.push({m:r,v:V3(),t:0})}}
 function el(){if(bar)return;bar=document.createElement('div');bar.id='fosbar';bar.className='lbx';bar.innerHTML='<i></i><i></i><b></b>';document.body.appendChild(bar);
  tip=document.createElement('div');tip.id='fostip';document.getElementById('hud').appendChild(tip);box=document.createElement('div');box.id='fosgot';document.getElementById('hud').appendChild(box)}
 // ----- where the stones land: real floor round the boss, apart from each other -----
 function places(at,count){const out=[],ok=nodes.filter(q=>Math.hypot(q.x-at.x,q.z-at.z)<7&&Math.abs(q.y-at.y)<2.6&&q.reach!==false&&!hits(q.x,q.y+.05,q.z,.45,1.4).length).sort((a,b)=>Math.abs(Math.hypot(a.x-at.x,a.z-at.z)-2)-Math.abs(Math.hypot(b.x-at.x,b.z-at.z)-2));
  for(const gap of[1.9,1.2,.6])for(const q of ok){if(out.length>=count)break;if(out.every(o=>Math.hypot(o[0]-q.x,o[2]-q.z)>gap))out.push([r2(q.x),r2(q.y),r2(q.z)])}
  while(out.length<count){const p=P.p;out.push([r2(p.x+out.length*.7),r2(p.y),r2(p.z)])}return out}
 // ----- a boss went down -----
 function down(f){if(net.role==='client'||!fits())return;downs++;left--;if(left>0||F.on)return;left=EVERY;if(!net.match&&!ACCT.signed){if(sawOut)return;sawOut=true}
  const count=net.match?1+[...net.mates.values()].filter(m=>!m.gone).length:1;begin(n+1,[r2(f.p.x),r2(floorAt(f.p,.3)),r2(f.p.z)],places(f.p,count))}
 function begin(k,at,sp){el();dirt();n=seenN=k;D=V3(...at);spots=sp;mine=-1;done=0;hp=P.hp;sh=P.shield;Object.assign(F,{on:true,cine:true,t:0,rel:0});
  for(const s of shots.splice(0))scene.remove(s.m);clearAbilities();whirl(null,false);sirenStop();P.caught=P.tased=P.held=null;P.tapped=false;P.strike=null;scoped=false;
  items=spots.map((p,i)=>{const a=pool.pop()||mk();a.g.visible=false;a.s.visible=a.b.visible=a.r.visible=true;a.g.scale.setScalar(1);a.to=V3(...p);a.taken=null;a.i=i;a.k=0;a.s.rotation.set(0,i,0);scene.add(a.g);return a});
  cam0=null;bar.className='lbx on';bar.lastChild.textContent='';$('hud').classList.add('cine');tip.textContent='';
  if(kit()){const t=ac.currentTime;spotlight(2.2);tone(prioIn,70,t+.3,.9,'sine',.9,28);burst_(prioIn,t+.3,.7,.5,'lowpass',900,90);for(let i=0;i<5;i++)tone(prioIn,[196,262,330,392,523][i],t+.55+i*.13,1.1,'triangle',.16,[196,262,330,392,523][i])}buzz('hzKill')}
 function dust(){rocks.forEach((r,i)=>{const a=i*2.4,s=1.5+Math.random()*3;r.m.visible=true;r.m.position.copy(D).add(V3(0,.15,0));r.m.scale.setScalar(.5+Math.random());r.v.set(Math.cos(a)*s,3.5+Math.random()*4,Math.sin(a)*s);r.t=1.3})}
 const hold=()=>{P.vel.set(0,0);P.tapped=false;lastYaw=yaw};
 // ----- the shot: in on him from your side, the ground breaks, the stones fly out and land -----
 const clear=(from,to)=>{const d=to.clone().sub(from),l=d.length();d.divideScalar(l||1);const f=rayWorld(from,d,l+.3)-.3;return f<l?from.clone().addScaledVector(d,Math.max(.9,f)):to};
 function shot(){const ef=cam.fov,ep=cam.position.clone(),eq=cam.quaternion.clone();let az=Math.atan2(P.p.x-D.x,P.p.z-D.z);const k=Math.min(1,F.t/LEN),a=az-.5+.75*ease(k),look=D.clone().add(V3(0,.75,0)),dist=5.6-1.1*ease(k),at=clear(look,look.clone().add(V3(Math.sin(a)*dist,1.75-.35*k,Math.cos(a)*dist)));
  if(F.t>.35&&F.t<.75)at.add(V3((Math.random()-.5)*.07,(Math.random()-.5)*.07,0));cam.position.copy(at);cam.up.set(0,1,0);cam.lookAt(look);cam.fov=46;
  const b=ease((F.t-(LEN-BACK))/BACK);if(b>0){if(ep.distanceTo(at)<26){cam.position.lerp(ep,b);cam.quaternion.slerp(eq,b);cam.fov=46+(ef-46)*b}else if(b>.5){cam.position.copy(ep);cam.quaternion.copy(eq);cam.fov=ef}}
  cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 // ----- picking one up -----
 const kindNow=()=>{const u=ACCT.user;return u&&u.nx?u.nx[got]:null};
 function take(i){if(mine>=0)return;mine=i;const k=kindNow(),bn=downs-paid;paid=downs;let idx=got++;
  if(items[i]){items[i].taken=P.p}
  if(k){box.style.setProperty('--c',FOSM.css(k));box.innerHTML=`<img src="fossil-${k}.webp" alt=""><div><i>${FOSM.word(k)} fossil</i><b>${FOSM.name(k)}</b><small>Crack it open in the Store</small></div>`}
  else{box.style.setProperty('--c','#ffd27a');box.innerHTML='<div><i>Fossil</i><b>NOT SAVED</b><small>Sign in with Discord in the Store to keep the next one</small></div>'}
  box.className='';void box.offsetWidth;box.className='go';buzz('hzKill');
  if(kit()){const t=ac.currentTime,r=k?'curm'.indexOf(FOSM.kind(k)):0,L=[[523,784],[523,659,880],[523,659,880,1175],[523,659,784,1047,1319,1568,2093]][r];burst_(prioIn,t,.12,.4,'bandpass',900,300);L.forEach((f,j)=>tone(prioIn,f,t+.06+j*.085,.5,'triangle',.24,f))}
  // kept at once: closing the page later loses nothing
  if(ACCT.signed)ACCT.fossil(bn,matchTime,1+net.mates.size).then(ok=>{if(ok)got=Math.max(0,got-1);else{paid-=bn}})}
 const claims=()=>{const o={};if(mine>=0)o[mine]=P.p;for(const[id,m]of net.mates){const c=peers().find(p=>p.peer===id)?.presence?.FC;if(c&&c[0]===net.match&&c[1]===n)o[c[2]]=m.p}return o};
 const waiting=()=>{let w=P.alive&&mine<0?1:0;for(const[id,m]of net.mates){if(m.gone||!m.alive)continue;const c=peers().find(p=>p.peer===id)?.presence?.FC;if(!(c&&c[0]===net.match&&c[1]===n))w++}return w};
 function finish(){if(mine<0)take(Math.max(0,items.findIndex(a=>!a.taken)));end();P.grace=Math.max(P.grace||0,T+1.5);P.hp=Math.max(P.hp,P.alive?hp:0)}
 function end(){F.on=F.cine=false;for(const a of items){scene.remove(a.g);if(pool.length<4)pool.push(a)}items=[];if(bar)bar.className='lbx off';if(tip)tip.className='';$('hud').classList.toggle('cine',CINE.on);P.tapped=false;for(const r of rocks)r.m.visible=false}
 function step(dt){for(const r of rocks)if(r.t>0){r.t-=dt;r.v.y-=16*dt;r.m.position.addScaledVector(r.v,dt);r.m.rotation.x+=dt*7;r.m.rotation.z+=dt*5;if(r.m.position.y<D.y+.06){r.m.position.y=D.y+.06;r.v.multiplyScalar(.4);r.v.y=Math.abs(r.v.y)}if(r.t<=0)r.m.visible=false}
  if(!F.on)return;const t0=F.t;F.t+=dt;if(t0<.35&&F.t>=.35)dust();
  const C=claims();
  for(const a of items){const u=Math.max(0,Math.min(1,(F.t-.4-a.i*.12)/.8));a.g.visible=u>0;if(C[a.i]&&!a.taken)a.taken=C[a.i];
   a.g.position.lerpVectors(D,a.to,u);a.s.position.y=.82+Math.sin(u*Math.PI)*.85+(u>=1?.07*Math.sin(F.t*2.4+a.i):0);a.s.rotation.y+=dt*(u<1?9:1.3);a.s.rotation.x=u<1?u*6.283*2:.12;a.s.seam.material.opacity=.65+.35*Math.sin(F.t*5+a.i);a.b.visible=a.r.visible=u>=1&&!a.taken;
   if(u>=1&&!a.land){a.land=1;if(kit()){tone(fxBus,130,ac.currentTime,.14,'sine',.5,60)}}if(u<1)a.land=0;
   if(a.taken){a.k=Math.min(1,a.k+dt/.32);a.g.position.lerp(V3().copy(a.taken),a.k);a.s.position.y+=.35*a.k;a.g.scale.setScalar(Math.max(.01,1-a.k));if(a.k>=1)a.g.visible=false}}
  if(F.cine){shot();if(F.t>=1.3&&!bar.lastChild.textContent)bar.lastChild.textContent=items.length>1?items.length+' FOSSILS · ONE EACH':'FOSSIL FOUND';if(F.t>=LEN){F.cine=false;bar.className='lbx off';$('hud').classList.remove('cine');P.tapped=false}return}
  if(P.alive){P.hp=Math.min(P.hp,hp);if(BB.on)P.shield=Math.min(P.shield,sh)}
  if(P.alive&&mine<0){let b=-1,bd=REACH;for(const a of items)if(!a.taken){const d=Math.hypot(a.to.x-P.p.x,a.to.z-P.p.z);if(d<bd&&Math.abs(a.to.y-P.p.y)<2){bd=d;b=a.i}}
   if(b<0&&F.t>LEN+AUTO)b=Math.max(0,items.findIndex(a=>!a.taken));if(b>=0)take(b)} // nobody can hold the match up: after 15 seconds the last ones come to you
  const w=waiting();tip.className='on';const s=mine<0&&P.alive?`<b>TIME STANDS STILL</b><span>Pick up ${items.length>1?'one fossil':'the fossil'} · ${Math.max(0,Math.ceil(LEN+AUTO-F.t))}</span>`:w?`<b>TIME STANDS STILL</b><span>Waiting for ${w} player${w>1?'s':''}</span>`:'<b>GET READY</b><span>The fight goes on</span>';if(tip.dataset.h!==s){tip.dataset.h=s;tip.innerHTML=s}
  if(net.role!=='client'){if(!w||F.t>LEN+AUTO+3)F.rel+=dt;if(F.rel>1)finish()}}
 // ----- lobbies: the host publishes the drop, everyone publishes which stone he took -----
 const pub=()=>net.role==='host'?{FO:n?[net.match,n,F.on?1:0,D?[r2(D.x),r2(D.y),r2(D.z)]:0,spots,downs]:null,FC:mine>=0?[net.match,n,mine]:null}:{FC:mine>=0?[net.match,n,mine]:null,FO:null};
 function follow(s){const o=s.FO;if(!Array.isArray(o)||o[0]!==net.match)return;downs=Math.max(downs,+o[5]||0);if(o[2]&&o[1]>seenN&&Array.isArray(o[3])&&Array.isArray(o[4])&&o[4].length&&fits())begin(+o[1],o[3].map(Number),o[4].slice(0,8).map(p=>p.map(Number)));else if(!o[2]&&F.on&&o[1]===n)finish()}
 function reset(){if(F.on)end();n=seenN=downs=paid=got=0;mine=-1;spots=[];D=null;const u=typeof ACCT!=='undefined'&&ACCT.user;left=EVERY-(!net.match&&u?(u.bc||0)%EVERY:0);warm()}
 // bosses not yet counted by the server: sent with the result of the match, or when you quit
 const rest=()=>{const r=Math.max(0,downs-paid);paid=downs;return r};
 function quit(){const r=Math.max(0,downs-paid);if(r&&typeof ACCT!=='undefined'&&ACCT.signed&&state!=='dead'){paid=downs;ACCT.fossil(r,matchTime,1+net.mates.size)}}
 return Object.assign(F,{down,step,hold,pub,follow,reset,rest,quit,begin,info:()=>({n,downs,paid,left,mine,got,items:items.length,spots})})})();
