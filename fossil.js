// ---------- fossils in a match ----------
// Every third boss leaves fossils behind, one for each signed-in player. Smoke wells up out of him and piles higher while the stones are "rolled" (the same tune as opening one in the store),
// then a beam in the colour of each fossil's rarity bursts through it. The world stands still (no enemies, no shots, no damage, no clock) until everybody standing holds one.
// Whoever fired the last bullet chooses first, then the others; you hold Use at the one you want, and you can only take one.
// Every player puts the next fossil of his own row into the drop and takes one out; the server sees to it that no stone goes to two people and nobody goes without.
// Solo, the boss count carries over from your last match. In a lobby it is the squad's third, sixth, ninth boss; whatever is left over is added up by the server at the end.
// how hard the bosses are, as far as fossils go: 0 Easy and Normal, 1 Hard, 2 Hardcore, 3 Hardcore one step up. Co-op, Survival and Evolved bosses are a level tougher, so they count one step higher; Boss Battle goes by its own difficulty.
// The dice and the real numbers are on the server (FOS_UP in server/worker.js); R is what the store and the lobby show
const FOSODDS={R:[[57,26,13,4],[50,28,16,6],[42,29,20,9],[34,29,25,12]],N:['Normal','Hard','Hardcore','Hardcore +'],
 lv:(tier,up)=>Math.max(0,({easy:-1,hard:1,hardcore:2}[tier]||0)+(up?1:0)),now:()=>FOSODDS.lv(evoTier,!BB.on&&(!!net.match||evoMode)),
 line(l){const r=this.R[l];return`Fossil odds: ${r[2]}% Rare, ${r[3]}% Mystical${l?` <b class="fosup">${'▲'.repeat(l)}</b>`:''}`}};
const FOSSIL=(()=>{
 // LAG: the beat between the killing shot and the camera leaving you. You keep control, nothing can hurt you and no wave, round or boss starts (F.lag in ui.js and game.js)
 const F={on:false,cine:false,t:0,target:null,lag:0},LAG=.4,BUILD=2.5,LATE=4.6,AFTER=2,BACK=.55,FIRST=8,AUTO=20,REACH=2,HOLD=.5,EVERY=3;
 let lv=0,next=null,n=0,downs=0,paid=0,left=EVERY,D=null,id='',killer=null,list=null,mine=null,got=false,busy=false,held_=0,denied=0,rt=0,seenN=0,items=[],hp=100,sh=0,sawOut=false,bar=null,box=null,tip=null,rocks=[],warmed=false;
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z),ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},me_=()=>myself()?.peer||'me';
 const fits=()=>typeof ACCT!=='undefined'&&ACCT.enabled()&&!RANGE.on&&!PARK.on()&&!['duel','ffa','parkour'].includes(net.mode);
 const pres=p=>peers().find(q=>q.peer===p)?.presence,tagged=(p,k)=>{const c=pres(p)?.[k];return c&&c[0]===net.match&&c[1]===n?c:null};
 // ----- a stone, its beam and the light on the ground: the colours belong to each one, so they can differ -----
 let beamTex=null,ringTex=null;
 function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new THREE.CanvasTexture(c)}
 function mk(){if(!beamTex){beamTex=tex(4,128,g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#000');q.addColorStop(.5,'#777');q.addColorStop(1,'#fff');g.fillStyle=q;g.fillRect(0,0,4,128)});ringTex=tex(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'#fff');q.addColorStop(.35,'#777');q.addColorStop(.8,'#1a1a1a');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,128,128)})}
  const add=(map,o)=>new THREE.MeshBasicMaterial({map,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:o}),g=new THREE.Group(),s=FOSM.stone();s.scale.setScalar(.66);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.3,12,18,1,true),add(beamTex,.75)),c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.1,12,10,1,true),add(beamTex,.9)),r=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),add(ringTex,.9));b.position.y=c.position.y=6;b.renderOrder=c.renderOrder=6;r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(s,b,c,r);return{g,s,b,c,r}}
 // ----- the smoke: the Giggle Stick's smoke, thicker: rounder puffs with a lit side, packed close and piling up from the ground to twice a man's height -----
 const TONE=[0xd8c8b0,0xb3a390,0xe6d8c2,0x978877];
 const billow=()=>[...Array(4)].map((_,v)=>tex(256,256,g=>{let sd=v*6151+77;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,L=[];for(let i=0;i<30;i++){const a=rn()*6.283,d=Math.pow(rn(),.6)*74;L.push([128+Math.cos(a)*d,128+Math.sin(a)*d*.9,24+rn()*26*(1-d/150)+8])}L.sort((a,b)=>(b[0]-128)**2+(b[1]-128)**2-(a[0]-128)**2-(a[1]-128)**2);
  for(const[x,y,r]of L){const q=g.createRadialGradient(x-r*.3,y-r*.42,r*.1,x,y,r);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(205,200,196,1)');q.addColorStop(.84,'rgba(132,124,120,.95)');q.addColorStop(1,'rgba(104,96,92,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.globalCompositeOperation='source-atop';const s=g.createLinearGradient(0,30,0,230);s.addColorStop(0,'rgba(255,255,255,.18)');s.addColorStop(.5,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(30,16,12,.42)');g.fillStyle=s;g.fillRect(0,0,256,256)}));
 let puffs=null,glow=null,wave_=null;
 function smoke(){if(puffs)return;puffs=[];const BT=billow();for(let i=0;i<48;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:BT[i%4],color:TONE[i*3%4],transparent:true,opacity:0,depthWrite:false,rotation:(i%7-3)*.22}));m.visible=false;m.renderOrder=3;scene.add(m);
    const u=i/47,a=i*2.4,lay=Math.pow(u,.8),R=(1.75-1.05*lay)*(.35+.65*((i*7)%10)/9);puffs.push({m,x:Math.cos(a)*R,z:Math.sin(a)*R,y:.25+lay*2.3,r:.95+.6*((i*3)%7)/6,t0:.1+u*1.75,w:i*1.3,sp:(i%2?1:-1)*(.1+.09*((i*5)%4))})}
  glow=new THREE.Sprite(new THREE.SpriteMaterial({map:fireTex,color:0xffb050,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,opacity:0}));glow.visible=false;glow.renderOrder=4;scene.add(glow);
  wave_=new THREE.Mesh(new THREE.RingGeometry(.86,1,56),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));wave_.rotation.x=-Math.PI/2;wave_.visible=false;scene.add(wave_)}
 function stepSmoke(dt){const t=F.t,x=rt?t-rt:-1;for(const p of puffs){const q=t-p.t0;if(q<=0||x>2.2||!F.on){p.m.visible=false;continue}p.m.visible=true;
   // it swells in place and keeps rolling; when the beams come it is thrown outwards and thins
   const g=ease(q/.95),roll=.16*Math.sin(t*1.9+p.w),out=x>0?1+2.1*(1-Math.exp(-x*2.6)):1,rise=g*(.25+.75*Math.min(1,q/1.1));
   p.m.position.set(D.x+(p.x*(.35+.65*g)+roll)*out,D.y+Math.max(p.y*rise,p.r*.62*g)+roll*.5+(x>0?x*.55:0),D.z+(p.z*(.35+.65*g)-roll)*out);p.m.scale.setScalar(Math.max(.01,p.r*2*g*(1+.06*Math.sin(t*2.3+p.w))*(x>0?1+x*.75:1)));p.m.material.rotation+=p.sp*dt;p.m.material.opacity=.97*ease(q/.4)*(x>0?Math.max(0,1-ease(x/1.7)):1)}
  // a light trying to get out, quicker and quicker
  const b=Math.min(1,t/BUILD);glow.visible=F.on&&x<1;if(x<0){glow.position.set(D.x,D.y+.7+.5*b,D.z);glow.scale.setScalar(1.2+2.6*b);glow.material.opacity=b*(.22+.7*Math.pow(.5+.5*Math.sin(t*t*5),2))}else{glow.scale.setScalar(3+6*Math.min(1,x*3));glow.material.opacity=Math.max(0,1-x*1.5)}
  wave_.visible=F.on&&x>0&&x<.9;if(wave_.visible){wave_.position.set(D.x,D.y+.08,D.z);wave_.scale.setScalar(.5+8*Math.pow(x/.9,.55));wave_.material.opacity=.9*(1-x/.9)}}
 // everything is built and its shaders compiled at the start of a match, so nothing stutters when a boss falls
 const pool=[];
 function warm(){if(warmed||!fits())return;warmed=true;setTimeout(()=>{try{smoke();dirt();const a=mk();a.g.position.set(0,-60,0);scene.add(a.g);const L=[...puffs.map(p=>p.m),glow,wave_];L.forEach(m=>{m.visible=true;m.position.set(0,-60,0)});R.compile(scene,cam);L.forEach(m=>m.visible=false);scene.remove(a.g);pool.push(a)}catch(e){console.warn('fossil',e)}},600)}
 function dirt(){if(rocks.length)return;const m=new THREE.MeshPhongMaterial({color:0x7a5f45,flatShading:true}),q=new THREE.DodecahedronGeometry(.11,0);for(let i=0;i<22;i++){const r=new THREE.Mesh(q,m);r.visible=false;scene.add(r);rocks.push({m:r,v:V3(),t:0})}}
 function el(){if(bar)return;bar=document.createElement('div');bar.id='fosbar';bar.className='lbx';bar.innerHTML='<i></i><i></i><b></b>';document.body.appendChild(bar);
  tip=document.createElement('div');tip.id='fostip';document.getElementById('hud').appendChild(tip);box=document.createElement('div');box.id='fosgot';document.getElementById('hud').appendChild(box)}
 // where the stones land: real floor round the boss, never behind a wall from him, apart from each other
 const open_=(a,q)=>{const f=V3(a.x,a.y+1,a.z),d=V3(q.x,q.y+1,q.z).sub(f),l=d.length();return l<.3||rayWorld(f,d.divideScalar(l),l+.5)>=l+.45};
 function places(at,count){const eye={x:at.x+Math.sin(side)*6,y:at.y+.5,z:at.z+Math.cos(side)*6},out=[], // best of all on the side the shot is taken from
  ok=nodes.filter(q=>Math.hypot(q.x-at.x,q.z-at.z)<8&&Math.abs(q.y-at.y)<2.6&&q.reach!==false&&!hits(q.x,q.y+.05,q.z,.45,1.4).length&&open_(at,q)).map(q=>({x:q.x,y:q.y,z:q.z,s:Math.abs(Math.hypot(q.x-at.x,q.z-at.z)-2)+(open_(eye,q)?0:6)})).sort((a,b)=>a.s-b.s);
  for(const gap of[2.6,1.9,1.2,.6])for(const q of ok){if(out.length>=count)break;if(out.every(o=>Math.hypot(o[0]-q.x,o[2]-q.z)>gap))out.push([r2(q.x),r2(q.y),r2(q.z)])}
  while(out.length<count)out.push([r2(at.x+out.length*.7),r2(at.y),r2(at.z)]);return out}
 // ----- a boss went down (f.kb: who fired the last bullet) -----
 function down(f){if(net.role==='client'||!fits())return;downs++;lv=FOSODDS.now();left--;if(left>0||F.on||F.lag)return;left=EVERY;if(!net.match&&!ACCT.signed){if(sawOut)return;sawOut=true}
  F.lag=LAG;next=[n+1,[r2(f.p.x),r2(floorAt(f.p,.3)),r2(f.p.z)],(net.match||Date.now().toString(36))+'.'+(n+1)+'.'+Math.random().toString(36).slice(2,10),net.match?f.kb||me_():me_()]}
 function begin(k,at,drop,kb){el();smoke();dirt();n=seenN=k;D=V3(...at);id=drop;killer=kb;list=null;mine=null;got=busy=false;held_=denied=rt=0;pickSide();hp=P.hp;sh=P.shield;Object.assign(F,{on:true,cine:true,t:0,rel:0,target:null});
  for(const s of shots.splice(0))scene.remove(s.m);clearAbilities();whirl(null,false);sirenStop();P.caught=P.tased=P.held=null;P.tapped=false;P.strike=null;scoped=false;items=[];
  bar.className='lbx on';bar.lastChild.textContent='';$('hud').classList.add('cine');tip.textContent='';tip.dataset.h='';glow.material.color.setHex(0xffb050);FOSSND.build(BUILD);buzz('hzMove');
  // my share of the drop. Signed out: nothing to put in, nothing to take (alone you still get to see one)
  if(ACCT.signed){const bn=downs-paid||EVERY,was=paid;paid=Math.max(downs,paid);lv=FOSODDS.now();ACCT.fossil(bn,matchTime,1+net.mates.size,id,lv).then(r=>{if(!r)paid=was;mine=r&&r.stone||{sid:0}})}
  else mine=net.match?{sid:0}:{sid:-1,k:FOSM.ORDER[Math.random()*3|0]}}
 // ----- the host (or you, alone): once everybody's fossil is known, or it has taken too long, out they come -----
 function gather(){if(net.role==='client'||list||F.t<BUILD)return;const L=[];let miss=!mine;if(mine&&mine.sid)L.push([mine.sid,mine.k]);
  for(const[p,m]of net.mates){if(m.gone)continue;const c=tagged(p,'FS');if(!c)miss=true;else if(c[2]&&FOSM.LIST[c[3]])L.push([+c[2],c[3]])}
  if(miss&&F.t<LATE)return;if(!L.length){reveal([]);return}const sp=places(D,L.length);reveal(L.map((e,i)=>[e[0],e[1],...sp[i]]))}
 function reveal(L){list=L;rt=F.t;if(!L.length){F.cine=false;end();return}
  items=L.map((e,i)=>{const a=pool.pop()||mk(),c=FOSM.hex(e[1]);a.sid=e[0];a.k=e[1];a.to=V3(e[2],e[3],e[4]);a.gone=null;a.q=0;a.i=i;a.land=0;a.g.scale.setScalar(1);a.g.visible=true;a.g.position.copy(D);a.s.visible=a.b.visible=a.c.visible=a.r.visible=true;a.s.rotation.set(0,i,0);a.b.material.color.setHex(c);a.r.material.color.setHex(c);a.c.material.color.setHex(c).lerp(new THREE.Color(0xffffff),.4);a.s.seam.material.color.setHex(c);scene.add(a.g);return a});
  const top=L.map(e=>'curm'.indexOf(FOSM.kind(e[1]))).reduce((a,b)=>Math.max(a,b),0),hx=FOSM.KIND['curm'[top]][2];glow.material.color.setHex(hx).lerp(new THREE.Color(0xffffff),.35);glow.position.y=D.y+1.1;wave_.material.color.setHex(hx);FOSSND.reveal(top);buzz('hzKill');dust()}
 function dust(){rocks.forEach((r,i)=>{const a=i*2.4,s=2+Math.random()*3.5;r.m.visible=true;r.m.position.copy(D).add(V3(0,.3,0));r.m.scale.setScalar(.5+Math.random());r.v.set(Math.cos(a)*s,3.5+Math.random()*4.5,Math.sin(a)*s);r.t=1.4})}
 const hold=()=>{P.vel.set(0,0);P.tapped=false;lastYaw=yaw};
 // ----- the shot: in on him from your side while the smoke piles up, back and up with the beams, then over to you -----
 // the side to film from: nearest to yours that has a clear view for the whole sweep. The distance is settled once, so the picture never jumps; a thin post may pass in front
 let side=0,room_=9;function pickSide(){const y=Math.atan2(P.p.x-D.x,P.p.z-D.z),from=D.clone().add(V3(0,1.2,0));let bs=-99;for(let i=0;i<16;i++){const o=(i+1>>1)*(i%2?1:-1)*.3927,L=[];for(let j=0;j<10;j++){const a=y+o-.57+j*.087,d=V3(Math.sin(a),.16,Math.cos(a)).normalize(),at=from.clone().addScaledVector(d,7.1);L.push(hits(at.x,at.y-.25,at.z,.3,.5).length?0:Math.min(7.2,rayWorld(from,d,7.5)))}
   const ok=L.filter(v=>v>=7.1).length,near=Math.max(3.2,Math.min(...L)-.35),thin=ok>=8&&!L.includes(0),s=(thin?7.2+ok*.25:near)-Math.abs(o)*.55;if(s>bs){bs=s;side=y+o;room_=thin?9:near}}}
 function shot(){const ef=cam.fov,ep=cam.position.clone(),eq=cam.quaternion.clone(),x=rt?F.t-rt:-1,az=side,u=ease(Math.min(1,F.t/BUILD)),o=x>0?ease(x/.7):0,a=az-.55+.5*u+.25*(x>0?x/AFTER:0),look=D.clone().add(V3(0,.8+.35*u+.7*o,0)),dist=Math.min(room_,5.9-.5*u+1.7*o),at=look.clone().add(V3(Math.sin(a)*dist,1.3-.5*u+.2*o,Math.cos(a)*dist));
  const sk=x>0&&x<.45?.13*(1-x/.45):x<0?.018*u:0;if(sk)at.add(V3((Math.random()-.5)*sk*2,(Math.random()-.5)*sk*2,0));cam.position.copy(at);cam.up.set(0,1,0);cam.lookAt(look);cam.fov=48;
  const b=x>0?ease((x-(AFTER-BACK))/BACK):0;if(b>0){if(ep.distanceTo(at)<26){cam.position.lerp(ep,b);cam.quaternion.slerp(eq,b);cam.fov=48+(ef-48)*b}else if(b>.5){cam.position.copy(ep);cam.quaternion.copy(eq);cam.fov=ef}}
  cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 // ----- who may choose now -----
 const since=()=>rt?F.t-rt-AFTER:-1,has=p=>p===me_()?got:!!tagged(p,'FC');
 // the one who landed the kill is still choosing (he has 8 seconds, and only while he is standing and signed in)
 const first=()=>{if(!net.match||killer===me_()||since()>FIRST||has(killer))return false;const m=net.mates.get(killer),c=tagged(killer,'FS');return!!(m&&m.alive&&!m.gone&&c&&c[2])};
 const inDrop=()=>!!(mine&&mine.sid&&list&&list.some(e=>e[0]===mine.sid));
 function card(k,saved){box.style.setProperty('--c',FOSM.css(k));box.innerHTML=`<img src="fossil-${k}.webp" alt=""><div><i>${FOSM.word(k)} fossil</i><b>${FOSM.name(k)}</b><small>${saved?'Crack it open in the Store'+(ACCT.user&&ACCT.user.ft<NINJA.NEED?` · ${ACCT.user.ft} of ${NINJA.NEED} for a new survivor`:''):'NOT SAVED · sign in with Discord in the Store to keep the next one'}</small></div>`;box.className='';void box.offsetWidth;box.className='go';buzz('hzKill');FOSSND.take('curm'.indexOf(FOSM.kind(k)));
  // the one that makes up the number brings a new survivor: the card turns over to show him
  const ft=saved&&ACCT.user?ACCT.user.ft||0:0;if(ft===NINJA.NEED)setTimeout(()=>{box.style.setProperty('--c','#ff3a3a');box.innerHTML='<img src="face-ninja.webp" alt=""><div><i>New survivor unlocked</i><b>Young Ninja</b><small>'+ft+' fossils collected · pick him in Select Character</small></div>';box.className='';void box.offsetWidth;box.className='go';buzz('hzKill');FOSSND.take(3)},2700)}
 // a: the stone I want, or nothing: whatever is left for me
 function take(a){if(got||busy)return;if(!ACCT.signed||!mine||mine.sid<=0){if(mine&&mine.sid===-1&&a){got=a.sid;a.gone=P.p;card(a.k,false)}return}
  busy=true;const at=n;ACCT.takeStone(id,a?a.sid:0).then(r=>{if(at!==n)return;busy=false;held_=0;if(r&&r.ok){const s=a||items.find(q=>!q.gone&&q.k===r.k);got=s?s.sid:1;if(s)s.gone=P.p;card(r.k,true)}else if(r&&r.err==='taken'){denied=F.t;if(a)a.lost=true}else got=1})}
 // stones already taken, and by whom (they fly to him)
 function gone(){for(const[p,m]of net.mates){const c=tagged(p,'FC');if(!c)continue;const a=items.find(q=>q.sid===+c[2]);if(a&&!a.gone)a.gone=m.p}}
 const waiting=()=>{let w=P.alive&&inDrop()&&!got?1:0;for(const[p,m]of net.mates){if(m.gone||!m.alive)continue;const c=tagged(p,'FS');if(c&&c[2]&&!has(p))w++}return w};
 function finish(){if(!got)take(null);end();P.grace=Math.max(P.grace||0,T+1.5);P.hp=Math.max(P.hp,P.alive?hp:0)}
 function end(){F.on=F.cine=false;F.target=null;for(const a of items){scene.remove(a.g);if(pool.length<4)pool.push(a)}items=[];if(puffs){for(const p of puffs)p.m.visible=false;glow.visible=wave_.visible=false}if(bar)bar.className='lbx off';if(tip)tip.className='';$('hud').classList.toggle('cine',CINE.on);P.tapped=false;for(const r of rocks)r.m.visible=false}
 const say_=(b,s,k)=>{const h=`<b>${b}</b><span>${s}</span>${k===undefined?'':`<u><i style="transform:scaleX(${k.toFixed(2)})"></i></u>`}`;if(tip.dataset.h!==h){tip.dataset.h=h;tip.innerHTML=h}};
 function step(dt){for(const r of rocks)if(r.t>0){r.t-=dt;r.v.y-=16*dt;r.m.position.addScaledVector(r.v,dt);r.m.rotation.x+=dt*7;r.m.rotation.z+=dt*5;if(D&&r.m.position.y<D.y+.06){r.m.position.y=D.y+.06;r.v.multiplyScalar(.4);r.v.y=Math.abs(r.v.y)}if(r.t<=0)r.m.visible=false}
  if(F.lag&&(F.lag-=dt)<=0){F.lag=0;begin(...next)}
  if(!F.on)return;F.t+=dt;gather();if(!F.on)return;stepSmoke(dt);gone();const x=rt?F.t-rt:-1;
  for(const a of items){const u=ease((x-.05-a.i*.09)/.6),p=Math.min(1,Math.max(0,x/.16));a.g.position.lerpVectors(D,a.to,u);a.s.position.y=.82+Math.sin(u*Math.PI)*1.5+(u>=1?.07*Math.sin(F.t*2.4+a.i):0);a.s.rotation.y+=dt*(u<1?10:1.3);a.s.rotation.x=u<1?u*12.566:.12;a.s.seam.material.opacity=.65+.35*Math.sin(F.t*5+a.i);
   // the beam shoots up at once, fat and bright, and settles
   const w=1+4.5*Math.exp(-Math.max(0,x)*5);a.b.scale.set(w,p,w);a.c.scale.set(w,p,w);a.b.position.y=a.c.position.y=6*p;a.b.material.opacity=Math.min(1,.55+.5*Math.exp(-x*3));a.c.material.opacity=.7;a.b.visible=a.c.visible=a.r.visible=!a.gone;
   if(a.gone){a.q=Math.min(1,a.q+dt/.32);a.g.position.lerp(V3().copy(a.gone),a.q);a.s.position.y+=.35*a.q;a.g.scale.setScalar(Math.max(.01,1-a.q));if(a.q>=1)a.g.visible=false}}
  if(F.cine){shot();if(x>.5&&!bar.lastChild.textContent){const l=!net.match&&mine&&mine.lv!==undefined?mine.lv:lv;bar.lastChild.textContent=(items.length>1?items.length+' FOSSILS · ONE EACH':FOSM.word(items[0].k).toUpperCase()+' FOSSIL')+(l&&ACCT.signed?' · '+FOSODDS.N[l].toUpperCase()+' ODDS':'')}if(x>=AFTER){F.cine=false;bar.className='lbx off';$('hud').classList.remove('cine');P.tapped=false}return}
  if(!rt)return;if(P.alive){P.hp=Math.min(P.hp,hp);if(BB.on)P.shield=Math.min(P.shield,sh)}
  F.target=null;const need=USE.shared()?.3:HOLD,can=P.alive&&!got&&(inDrop()||mine&&mine.sid===-1),w=waiting(),wait=first(),left_=Math.max(0,Math.ceil(AUTO-since()));tip.className='on';
  if(can){let b=null,bd=REACH;for(const a of items)if(!a.gone&&!a.lost){const d=Math.hypot(a.to.x-P.p.x,a.to.z-P.p.z);if(d<bd&&Math.abs(a.to.y-P.p.y)<2){bd=d;b=a}}
   if(since()>AUTO)take(null); // nobody can hold the match up: what is left comes to you
   else if(wait){held_=0;say_(pname(killer).toUpperCase()+' GOT THE KILL',`First choice for ${Math.max(1,Math.ceil(FIRST-since()))} more second${Math.ceil(FIRST-since())>1?'s':''}, then you pick`)}
   else if(b){F.target={hold:true,label:'TAKE'};held_=USE.on||busy?held_+dt:0;say_(USE.hint(F.target)+' TO TAKE',`<em style="color:${FOSM.css(b.k)}">${FOSM.word(b.k)} · ${FOSM.name(b.k)}</em>`,Math.min(1,held_/need));if(held_>=need&&!busy)take(b)}
   else{held_=0;say_(denied&&F.t-denied<2?'SOMEBODY TOOK THAT ONE':net.match&&killer===me_()&&items.length>1&&since()<FIRST?'YOUR KILL · YOU CHOOSE FIRST':'TIME STANDS STILL',`${items.length>1?'Choose one fossil':'Take the fossil'} · ${left_}`)}}
  else say_(w?'TIME STANDS STILL':'GET READY',w?(!got&&!ACCT.signed&&net.match?'Sign in with Discord in the Store to collect fossils':`Waiting for ${w} player${w>1?'s':''}`):'The fight goes on');
  if(net.role!=='client'){if(!w&&!(can&&!got)||since()>AUTO+3)F.rel+=dt;if(F.rel>1)finish()}}
 // ----- lobbies: the host publishes the drop, everyone what he put in (FS) and what he took (FC) -----
 const pub=()=>{const o={FO:null,FS:n&&mine?[net.match,n,mine.sid,mine.k||'']:null,FC:n&&got?[net.match,n,got]:null};if(net.role==='host'&&n)o.FO=[net.match,n,F.on?1:0,D?[r2(D.x),r2(D.y),r2(D.z)]:0,list||0,downs,killer,id];return o};
 function follow(s){const o=s.FO;if(!Array.isArray(o)||o[0]!==net.match)return;downs=Math.max(downs,+o[5]||0);lv=FOSODDS.now();if(o[2]&&o[1]>seenN&&Array.isArray(o[3])&&fits())begin(+o[1],o[3].map(Number),String(o[7]||''),o[6]);
  if(F.on&&o[1]===n){if(!list&&Array.isArray(o[4])&&o[4].length)reveal(o[4].slice(0,8).filter(e=>FOSM.LIST[e[1]]).map(e=>[+e[0],e[1],+e[2],+e[3],+e[4]]));else if(!o[2])finish()}}
 function reset(){F.lag=0;if(F.on)end();n=seenN=downs=paid=0;mine=list=null;got=false;D=null;const u=typeof ACCT!=='undefined'&&ACCT.user;left=EVERY-(!net.match&&u?(u.bc||0)%EVERY:0);warm()}
 // bosses not yet counted by the server: sent with the result of the match, or when you quit
 const rest=()=>{const r=Math.max(0,downs-paid);paid=downs;return r};
 function quit(){F.lag=0;if(typeof ACCT==='undefined'||!ACCT.signed)return;if(F.on&&!got)take(null);const r=Math.max(0,downs-paid);if(r&&state!=='dead'){paid=downs;ACCT.fossil(r,matchTime,1+net.mates.size,'',lv)}}
 return Object.assign(F,{level:()=>lv,down,step,hold,pub,follow,reset,rest,quit,begin,info:()=>({n,downs,paid,left,mine,got,killer,list,first:F.on&&first(),items:items.length,spots:items.map(a=>[a.to.x,a.to.y,a.to.z])})})})();
