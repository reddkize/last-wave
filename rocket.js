// Giggle Stick (the Big Top Bazooka): the Free For All killstreak weapon. Five eliminations in a row (a death resets the count) hand you a one-shot
// rocket launcher as a third weapon. The rocket flies 10% faster than a Hardcore boss's rifle bullet; wherever it lands, everyone
// inside 15 m is eliminated (you too, if you stand inside it), and a cartoon smoke mushroom cloud rises over the spot.
// Hits are judged by the shooter (like every other Free For All hit): damage goes out through net.pvp, the explosion and launch go out as RK events.
const ROCKET_STREAK=5,ROCKET_RADIUS=11.5,ROCKET_KILL=5000,ROCKET_SPEED=SHOT_SPEED*1.1*1.3*1.1;
const rockets=[],clouds=[];
const rkMe=()=>myself()?.peer;
// ---------- the streak ----------
function streakUp(){if(!ffaOn()||!P.alive||ffaSub())return;P.streak=(P.streak||0)+1;if(P.rocket)return;
 if(P.streak>=ROCKET_STREAK)grantRocket();else streakBanner('STREAK '+P.streak+' / '+ROCKET_STREAK,'ELIMINATIONS IN A ROW');}
function streakReset(){P.streak=0;P.rocket=0;if(P.weapon===ROCKET)pickWeapon(loadout()[0])}
function grantRocket(){P.rocket=1;P.mag[ROCKET]=1;P.gAds=0;gigShine=T+6;streakBanner('GIGGLE STICK','ONE ROCKET · 11.5 METRE BLAST · KEY 3');rocketFanfare();buzz('hzKill')}
let gigShine=0,giggleKills=0,gigMatch=0; // the ammo readout shimmers gold for a few seconds after you earn it
const gigShining=()=>!!P.rocket&&T<gigShine
let streakTimer=0;
function streakBanner(big,small){const e=$('streak');if(!e)return;e.querySelector('b').textContent=big;e.querySelector('i').textContent=small;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
// ---------- firing ----------
function fireRocket(){const r=trace(false),d=r.dir.clone(),o=r.m.clone().addScaledVector(d,.9);
 P.mag[ROCKET]=0;P.rocket=0;P.streak=0;tally.shots++;buzz('hzFire');punch=Math.max(punch,2.2);
 rocketLaunch(rkMe(),o,d,true);rkPush([0,o.x,o.y,o.z,d.x,d.y,d.z]);rocketLaunchSound(1);giggleOut(2);
 const g=loadout()[0];pickWeapon(g);P.lastGun=g;P.cool=Math.max(P.cool,.5)}
function rkPush(e){const q=net.rkOut||(net.rkOut=[]);q.push([net.rkSeq=(net.rkSeq||0)+1,...e.map(v=>Math.round(v*100)/100)]);if(q.length>6)q.shift()}
// events from the other players: a launch (type 0) or an explosion (type 1)
function rkRead(id,list){const seen=net.rkSeen||(net.rkSeen={}),pos=V();
 for(const e of list){if(e[0]<=(seen[id]||0))continue;seen[id]=e[0];
  if(e[1]===0){rocketLaunch(id,V().set(e[2],e[3],e[4]),V().set(e[5],e[6],e[7]),false);rocketLaunchSound(Math.max(.15,1-cam.position.distanceTo(pos.set(e[2],e[3],e[4]))/160))}
  else{for(let i=rockets.length-1;i>=0;i--)if(rockets[i].owner===id&&!rockets[i].mine)dropRocket(i);nukeCloud(V().set(e[2],e[3],e[4]))}}}
// ---------- the rocket in flight ----------
let rkModel=null;
function rocketModel(){if(!rkModel){const g=new THREE.Group(),cv=document.createElement('canvas');cv.width=64;cv.height=64;const x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#e3d3ae':'#a8322a';x.fillRect(0,i*8,64,8)}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,1.1,14),new THREE.MeshLambertMaterial({map:tx}));body.rotation.x=Math.PI/2;g.add(body);
  const add=(geo,col,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);g.add(m);return m};
  add(new THREE.SphereGeometry(.31,14,10),0xe3d3ae,0,0,.72);add(new THREE.SphereGeometry(.09,10,8),0xc4281f,0,-.02,1.0);
  add(new THREE.SphereGeometry(.12,8,6),0xc8691f,-.27,.08,.66);add(new THREE.SphereGeometry(.12,8,6),0xc8691f,.27,.08,.66);
  const hat=add(new THREE.ConeGeometry(.17,.34,10),0x2f4d6b,0,.34,.68);hat.rotation.x=.25;
  const fl=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));fl.position.z=-.7;g.add(fl);
  rkModel=g}
 return rkModel.clone()}
// soft smoke sprites: a few cauliflower lobes painted once, lit lighter on top, with edges that fade to nothing (no hard silhouettes)
const smokeTex=[...Array(4)].map((_,v)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');let sd=v*7919+13;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<34;i++){const a=rn()*6.28,d=Math.pow(rn(),.7)*34,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d*.9,r=10+rn()*20,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.2)');gr.addColorStop(.55,'rgba(255,255,255,.09)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 g.globalCompositeOperation='source-atop';const sh=g.createLinearGradient(0,10,0,118);sh.addColorStop(0,'#fff');sh.addColorStop(1,'#8a8580');g.fillStyle=sh;g.fillRect(0,0,128,128);
 g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(64,64,0,64,64,64);m.addColorStop(0,'#fff');m.addColorStop(.5,'rgba(255,255,255,.85)');m.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=m;g.fillRect(0,0,128,128);
 const t=new THREE.CanvasTexture(c);return t}),
 fireTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),
 puffMat=new THREE.SpriteMaterial({map:smokeTex[0],color:0x9a9086,transparent:true,opacity:.5,depthWrite:false});
const trail=[...Array(48)].map((_,i)=>{const m=new THREE.Sprite(puffMat);m.visible=false;scene.add(m);return{m,t:0}});let trailAt=0;
function rocketLaunch(owner,o,d,mine){const m=rocketModel();m.position.copy(o);m.lookAt(o.clone().add(d));scene.add(m);rockets.push({owner,p:o.clone(),d:d.clone(),m,t:0,mine,trail:0,stuck:0})}
function dropRocket(i){const r=rockets[i];scene.remove(r.m);rockets.splice(i,1)}
const rkBox=p=>({x0:p.x-.5,x1:p.x+.5,y0:p.y,y1:p.y+2.25,z0:p.z-.5,z1:p.z+.5});
function stepRockets(dt){if(gigMatch!==net.match){gigMatch=net.match;giggleKills=0;net.rkOut=[];net.gcOut=null;if(ffaOn()&&!ffaSub())for(const n of[1,2])gigClip(n,'me').load()} // clips fetched up front, so nobody hears one late
 if(P.weapon===ROCKET&&P.rocket&&!P.gAds&&held('aim')){P.gAds=1;giggleOut(1)}

 for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=dt;
  if(r.stuck){r.stuck+=dt;if(r.stuck>2)dropRocket(i);continue}
  const s=ROCKET_SPEED*dt;let hd=s,hit=0;const tw=rayWorld(r.p,r.d,s);if(tw<hd){hd=tw;hit=1}
  if(r.mine&&r.t>.03)for(const m of net.mates.values()){if(!m.alive||m.prot||m.foe===false)continue;const t=rayBox(r.p,r.d,rkBox(m.p),hd);if(t<hd){hd=t;hit=1}}
  r.p.addScaledVector(r.d,hit?Math.max(0,hd-.05):s);r.m.position.copy(r.p);
  r.trail-=dt;if(r.trail<=0){r.trail=.025;const b=trail[trailAt++%trail.length];b.m.position.copy(r.p).addScaledVector(r.d,-.9);b.t=.9;b.m.visible=true}
  if(hit){if(r.mine){const at=r.p.clone();dropRocket(i);explodeMine(at)}else r.stuck=.001}
  else if(r.t>10)dropRocket(i)}
 for(const b of trail)if(b.m.visible){b.t-=dt;const k=Math.max(0,b.t/.9);b.m.scale.setScalar(.2+(1-k)*.8);if(b.t<=0)b.m.visible=false}
 stepClouds(dt)}
// the shooter works out who is inside the blast; the damage goes out the same way every other Free For All hit does
function explodeMine(at){let hit=0;
 for(const m of net.mates.values()){if(!m.alive||m.prot||m.foe===false)continue;if(V().set(m.p.x,m.p.y+1,m.p.z).distanceTo(at)<=ROCKET_RADIUS){net.pvp[m.id]=(net.pvp[m.id]||0)+ROCKET_KILL;(net.lh||(net.lh={}))[m.id]=[ROCKET,0];hit++}}
 if(hit){tally.hits++;giggleKills+=hit}
 rkPush([1,at.x,at.y,at.z]);nukeCloud(at);
 if(P.alive&&P.prot<=0&&V().set(P.p.x,P.p.y+1,P.p.z).distanceTo(at)<=ROCKET_RADIUS)duelDamage(ROCKET_KILL,'_')}
// ---------- the cloud: a cartoon smoke mushroom cloud, fire under the cap ----------
const SMOKE=[0x5a5048,0x6e645a,0x857a6c,0x453d36],ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
function nukeCloud(at){const dd=cam.position.distanceTo(at);
 if(clouds.length>=2)endCloud(clouds.shift());
 const G=new THREE.Group();G.position.copy(at);scene.add(G);
 const mats=[],fireM=new THREE.SpriteMaterial({map:fireTex,color:0xf0a030,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}),puffs=[];
 const add=(kind,r,t0,life,from,to,mi,a)=>{let mt=fireM;if(!kind){mt=new THREE.SpriteMaterial({map:smokeTex[mi%4],color:SMOKE[(mi*3+(Math.random()*2|0))%4],transparent:true,opacity:0,depthWrite:false,rotation:Math.random()*6.28});mats.push(mt)}const m=new THREE.Sprite(mt);m.scale.setScalar(.01);G.add(m);puffs.push({m,kind,r,t0,life,from,to,wob:Math.random()*6.28,a:a||.5,mt,spin:(Math.random()-.5)*.25});return m};
 const rnd=(a,b)=>a+Math.random()*(b-a),P3=(x,y,z)=>V().set(x,y,z);
 for(let i=0;i<24;i++){const a=Math.random()*6.28,R=rnd(5,16);add(0,rnd(3,6),rnd(0,.7),9,P3(0,1,0),P3(Math.cos(a)*R,rnd(.8,3),Math.sin(a)*R),i,.575)}
 for(let L=0;L<14;L++){const tt=L/13,y=2+tt*26,rad=3.2+Math.pow(1-tt,2.4)*5.5;for(let j=0;j<6;j++){const a=j/6*6.28+L*.9;add(0,rad*.95,.15+tt*2,9,P3(0,1.5,0),P3(Math.cos(a)*rad*.5,y,Math.sin(a)*rad*.5),L+j,(.42+tt*.3)*1.15)}}
 for(const [n,R,y,r,b] of [[26,13,33,6.2,1.5],[18,7,38,6,1.8],[11,3,42.5,5.4,2.1]])for(let i=0;i<n;i++){const a=i/n*6.28,RR=R+Math.sin(i*2.1)*1.4;add(0,r*1.25*(.85+.3*Math.sin(i*1.7)),b+i*.012,9,P3(0,26,0),P3(Math.cos(a)*RR,y+Math.sin(i*1.3)*1.4,Math.sin(a)*RR),i,.98)}
 for(let i=0;i<18;i++){const a=i/18*6.28,R=3+(i%3)*3.6;add(1,5.2,1.3+i*.012,5.5,P3(0,24,0),P3(Math.cos(a)*R,27.5+(i%3),Math.sin(a)*R),0)}
 for(let i=0;i<10;i++)add(1,3.4,.2+i*.07,3.6,P3(0,1,0),P3(Math.cos(i)*2.4,3+i*1.5,Math.sin(i)*2.4),0);
 const flash=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));G.add(flash);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,64),new THREE.MeshBasicMaterial({color:0xe3c070,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.1;G.add(ring);
 clouds.push({G,mats,fireM,puffs,flash,ring,t:0});
 // what it does to the person standing near it: a flash, a shake and a boom that fades with distance
 const k=Math.max(0,Math.min(1,1.25-dd/70)),e=$('nuke');if(e){e.style.setProperty('--nk',k.toFixed(2));e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
 punch=Math.max(punch,Math.max(0,3.2*(1-dd/140)));rocketBoomSound(Math.max(.18,Math.min(1,1.2-dd/180)))}
function endCloud(c){scene.remove(c.G);c.mats.forEach(m=>m.dispose());c.fireM.dispose();c.flash.geometry.dispose();c.flash.material.dispose();c.ring.geometry.dispose();c.ring.material.dispose()}
function stepClouds(dt){for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];c.t+=dt;const t=c.t;
  if(t>11){endCloud(c);clouds.splice(i,1);continue}
  const fade=t<7?1:Math.max(0,1-(t-7)/3.8);  c.fireM.color.setRGB(1-.7*ease((t-1)/5),.62-.4*ease((t-1)/5),.2-.03*ease((t-1)/5));c.fireM.opacity=.5*fade;
  c.flash.visible=t<.8;if(c.flash.visible){c.flash.scale.setScalar(Math.max(.1,ROCKET_RADIUS*Math.pow(Math.min(1,t/.35),.6)));c.flash.material.opacity=Math.max(0,1-t/.8)}
  c.ring.visible=t<1.4;if(c.ring.visible){c.ring.scale.setScalar(Math.max(.1,ROCKET_RADIUS*Math.min(1,t/.5)));c.ring.material.opacity=Math.max(0,.9*(1-t/1.4))}
  for(const p of c.puffs){const k=(t-p.t0)/p.life;if(t<p.t0){p.m.visible=false;continue}p.m.visible=true;
   const grow=ease((t-p.t0)/.9),mv=ease((t-p.t0)/1.4);let sc=p.r*grow*(1+.05*Math.sin(t*1.7+p.wob));if(p.kind&&t>p.t0+p.life*.55)sc*=Math.max(0,1-(t-p.t0-p.life*.55)/(p.life*.45));
   p.m.scale.setScalar(Math.max(.01,sc*(p.kind?2:3.1)));if(!p.kind){p.mt.opacity=p.a*fade*ease((t-p.t0)/.6);p.mt.rotation+=p.spin*.016}p.m.position.lerpVectors(p.from,p.to,mv);p.m.position.y+=Math.min(1.5,Math.max(0,(t-p.t0)*.35));p.m.position.x+=Math.sin(t*.6+p.wob)*.25*mv}}}
// ---------- sounds: a slide whistle and a honk on the way out, a big boom and a sad trombone on arrival ----------
function rocketLaunchSound(v){if(!kit())return;const t=ac.currentTime;tone(sfxGain,420,t,.6,'sine',.16*v,2400);tone(sfxGain,160,t,.5,'sawtooth',.07*v,120);burst_(sfxGain,t,.5,.3*v,'bandpass',1800,500)}
function rocketBoomSound(v){if(!kit())return;const t=ac.currentTime;tone(sfxGain,90,t,2.2,'sine',.7*v,24);burst_(sfxGain,t,.5,.8*v,'lowpass',2400,200);burst_(sfxGain,t+.08,2.8,.55*v,'lowpass',500,70);
 [[392,.0],[370,.5],[349,1],[311,1.55]].forEach(([f,d],i)=>tone(sfxGain,f,t+1.1+d,i===3?1:.45,'sawtooth',.05*v,i===3?f*.7:f*.97))}
function rocketFanfare(){if(!kit())return;const t=ac.currentTime;[523,659,784,1047].forEach((f,i)=>tone(sfxGain,f,t+i*.11,.22,'square',.07,f));tone(sfxGain,1047,t+.5,.5,'square',.07,1046)}

// The two Giggle Stick voice cues: the first time you aim it, and when you fire it (once per stick earned). Everyone in the match hears them at the same volume, wherever they stand. Files are cut from the supplied clip.
// The holder's game announces a cue as GC [match, number, clip]; each player's clips are kept apart so two holders never cut each other off
const gigAud={},gigClip=(n,who)=>gigAud[who+n]||(gigAud[who+n]=new Audio('giggle'+n+'.mp3'));
function giggleOut(n){giggleCue(n);net.gcOut=[net.match,net.gcSeq=(net.gcSeq||0)+1,n]}
function gcRead(id,e){if(!Array.isArray(e)||e[0]!==net.match||e[2]!==1&&e[2]!==2)return;const k=id+':'+e[0],seen=net.gcSeen||(net.gcSeen={});if(e[1]<=(seen[k]||0))return;seen[k]=e[1];giggleCue(e[2],id)}
function giggleCue(n,who='me'){try{const a=gigClip(n,who);a.volume=Math.max(0,Math.min(1,(cfg.sfx===undefined?1:cfg.sfx)*.9));a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
