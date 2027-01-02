// ---------- Boss Battle: pick your bosses, best of 5 ----------
// Solo picks one boss, a duo two, a trio three (one pick each), all fought at once. First side to 3 rounds wins. No raiders, no henchman.
// Every round is the same fight: wave 1 bosses at the chosen difficulty. You get Duel's two shield bars (250) on top of 100 health, and every boss gets the same 250 on top of his own, so he has four bars.
// Inside a match it runs as co-op (net.mode 'coop'), so knocking, reviving and the teammate display are the co-op ones. A new round puts everybody back on their feet with full health, shield and ammo.
const BB_SHIELD=250,BB_TO=3;
const BB=(()=>{
 const S={on:false,picks:[],r:0,w:0,l:0,ph:'',t:0,over:null,downs:0,lost:false};let todo=[],solo_=false;
 const kinds=()=>BOSSES.map((b,k)=>k).filter(k=>k<8||hasChief('amethyst')),short=k=>['Johnny','Doug','Phylis','Niner','Eugene','Expell','Shaman','DeBandit','Amethyst'][k];
 const bars=(sh,max,n)=>sh<=0?0:Math.min(n,Math.ceil(sh/(max/n)-1e-6));
 const boss=()=>net.role!=='client';
 // ----- starting -----
 function reset(picks){Object.assign(S,{on:true,picks,r:0,w:0,l:0,ph:'cine',t:CINE.len+CINE.foes+.1,over:null,downs:0,lost:false,pw:0});todo=[];picks.forEach(k=>BM.warm(k,true))}
 async function solo1(){if(busy||!await pickMap(cfg.map))return;leaveLobby();party=1;net.role=null;net.match=0;net.mode='coop';net.evo=net.sub=net.msub='';clearMates();evoMode=false;evoTier=EVO[cfg.bbTier]?cfg.bbTier:'normal';bandana=Math.random()<.5?0x2f7bff:0xff2a3a;
  let k=cfg.bbPick;if(!kinds().includes(k)){const l=kinds();k=l[Math.random()*l.length|0]}resetMatch();solo_=true;reset([k]);fresh();CINE.start([k]);play()}
 function off(){S.on=false;S.ph='';solo_=false;card('')}
 // one boss each, never the same one twice: whoever comes later in the list, or picked nothing, gets a random free one
 function resolve(ids){const used=[],at=id=>peers().find(p=>p.peer===id)?.presence.bp;const out=ids.map(id=>{const k=at(id);if(Number.isInteger(k)&&BOSSES[k]&&!used.includes(k)){used.push(k);return k}return-1});
  return out.map(k=>{if(k>=0)return k;const l=[0,1,2,3,4,5,6,7].filter(q=>!used.includes(q)),q=l[Math.random()*l.length|0];used.push(q);return q})}
 // ----- rounds: run by the host (or by you, solo); guests follow what the host publishes -----
 function clear(){for(const f of foes.splice(0)){if(f.hench)henDown(f);scene.remove(f.g);BODY.free(f)}for(const s of shots.splice(0))scene.remove(s.m);clearAbilities();clearCorpses();whirl(null,false);sirenStop()}
 function fresh(){const i=net.match?Math.max(0,(net.party||[]).indexOf(myself()?.peer)):0;P.p.copy(startAt((i-(party-1)/2)*3));P.vel.set(0,0);Object.assign(P,freshP(),{hp:100,shield:BB_SHIELD});P.mantle=null;stopReload();showWeapon(me,P.weapon);
  yaw=pitch=lastYaw=0;shoulder=shoulderPos=1;clearInput();scoped=false;hurt=0;me.g.visible=true;P.grace=T+2.6}
 function round(n){clear();S.r=wave=n;S.ph='card';S.t=1.7;S.lost=false;fresh();card('r'+n);roundTheme(n)}
 const standing=()=>P.alive||[...net.mates.values()].some(m=>!m.gone&&m.alive);
 function end(won){S.ph='break';S.t=3.1;S.lost=!won;if(won)S.w++;else S.l++;for(const s of shots.splice(0))scene.remove(s.m);result_(won)}
 function result_(won){card(won?'won':'lost');roundEnd(won,S.w===BB_TO||S.l===BB_TO)}
 function run(dt,targets){if(!S.on||S.over)return;bossDone=true;S.t-=dt;
  if(S.ph==='cine'){if(S.t<=0)round(1)}
  else if(S.ph==='card'){if(S.t<=0&&targets.length){S.ph='fight';S.t=0;todo=S.picks.map((k,i)=>i)}}
  else if(S.ph==='fight'){
   if(todo.length&&S.t<=0&&targets.length){spawnBoss(targets,todo.shift());S.t=.3}
   if(!standing())end(false);else if(!todo.length&&!foes.length)end(true)}
  else if(S.ph==='break'&&S.t<=0){if(S.w===BB_TO||S.l===BB_TO){S.over={win:S.w===BB_TO};if(!net.match)finishBB([{name:'You',k:kills,t:matchTime,acc:accuracy()}],S.over)}else round(S.r+1)}}
 const pub=()=>S.on?[S.r,S.ph,S.w,S.l]:null;
 function follow(a){if(!S.on||!Array.isArray(a))return;const[r,ph,w,l]=a;const was=S.ph,wr=S.r;S.w=+w||0;S.l=+l||0;
  if(r!==wr&&r>0){S.lost=false;clear();S.r=wave=r;S.ph=ph;fresh();card('r'+r);roundTheme(r)}
  else if(ph==='break'&&was!=='break'){S.ph=ph;S.lost=!P.alive&&![...net.mates.values()].some(m=>!m.gone&&m.alive)&&foes.some(f=>f.boss);const won=S.w+S.l>0&&S.w>(S.pw||0);S.lost=!won;for(const s of shots.splice(0))scene.remove(s.m);result_(won)}
  S.ph=ph;S.pw=S.w}
 // ----- my shield -----
 function hurtMe(n,src){if(!P.alive||T<(P.grace||0)||S.ph!=='fight'||!(n>0))return;markHit(src&&src.x,src&&src.z);
  const b0=bars(P.shield,BB_SHIELD,2),s=Math.min(P.shield,n);P.shield-=s;P.hp-=n-s;P.hurtAt=0;hurt=.8;const b1=bars(P.shield,BB_SHIELD,2);
  if(b1<b0){const last=!b1;shieldBreak(last);breakFx({p:P.p,sc:cfg.shieldCol},last);myBreak(last?'YOUR SHIELD BROKE':'OUTER SHIELD BROKE')}else if(s>0){shieldSound();buzz('hzShield')}else{buzz('hzHurt');beep(90,.2,'sawtooth',.1)}
  if(P.hp<=0){P.hp=0;P.alive=false;voiceKill();knockMe()}}
 // who speaks as the bosses arrive: one voice a round, taking turns
 const speaks=f=>{const v=S.picks.filter(k=>VOICE[k]);return v.length&&v[(Math.max(1,S.r)-1)%v.length]===f.kind};
 // ----- the round card -----
 const el=document.createElement('div');el.id='rcard';el.innerHTML='<small></small><b></b><i></i>';document.getElementById('hud').appendChild(el);let ct=0;
 function card(c){clearTimeout(ct);el.className='';if(!c)return;const rd=c[0]==='r'&&c.length===2,[sm,b,i]=el.children,n=S.r;
  sm.textContent=rd?(n===5?'FINAL ROUND':S.w+S.l?`YOU ${S.w}  ·  BOSSES ${S.l}`:'BEST OF 5'):'';
  b.textContent=rd?'Round '+n:S.w===BB_TO?'You Win':S.l===BB_TO?'Bosses Win':c==='won'?'Round Won':'Round Lost';
  i.textContent=rd?'VS '+S.picks.map(k=>short(k).toUpperCase()).join('  +  '):`YOU ${S.w}  ·  BOSSES ${S.l}`;
  el.className=c;fitTitle(el);if(!rd||n<3)el.style.fontSize=parseFloat(el.style.fontSize)*(rd?.82+.06*n:.8)+'px';void el.offsetWidth;el.className=c+' on';ct=setTimeout(()=>{el.className=''},rd?2900:3000)}
 // ----- round music: one war theme that sinks further down the semitones every round and picks up something nastier each time -----
 let bus=null;const hush=()=>{if(bus){bus.disconnect();bus=null}};
 const DOWN=[0,2,5,8,12];let shape=null;
 function roundTheme(n){if(!kit())return;hush();stopTheme();const B=bus=ac.createGain();B.gain.value=cfg.bossMusic*.62;B.connect(mOut());const t0=ac.currentTime+.05,root=45-DOWN[n-1],s=.25+.022*n,f=k=>440*Math.pow(2,(k-69)/12);
  const D=ac.createWaveShaper(),L=ac.createBiquadFilter();if(!shape){shape=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;shape[i]=Math.tanh(x*3.5)*.6}}D.curve=shape;L.type='lowpass';L.frequency.setValueAtTime(1500-190*n,t0);L.frequency.linearRampToValueAtTime(700-70*n,t0+3.4);D.connect(L);L.connect(B);
  const drum=(b,v)=>{tone(B,130-9*n,t0+b*s,.32+.05*n,'sine',v,32);burst_(B,t0+b*s,.12,v*.35,'lowpass',700,120)},horn=(k,b,d,v=.2)=>{for(const o of[0,.12,-.13])tone(D,f(k+o),t0+b*s,d,'sawtooth',v,f(k+o)*.985)};
  [0,.5,3,4,4.5,7,8].forEach((b,i)=>drum(b,i%3?.6:.95));
  [[0,0,.5],[3,1,.3],[4,0,.5],[7,-1,.25],[8,n<3?0:-1,1.5]].forEach(([b,k,d])=>{horn(root+k,b,d+.06*n);horn(root+7-(n>3?1:0)+k,b,d+.04*n,.11)}); // fifths turn into tritones from round 4
  tone(B,f(root-12),t0,3.4,'sine',.32,f(root-13)); // the floor
  if(n>1)for(let i=0;i<n;i++)tone(D,f(root+12+i),t0+8*s,1.5,'sawtooth',.05,f(root+12+i)*.94); // a cluster, one semitone wider each round
  if(n>2)for(const b of[1.5,1.9,5.5,5.9])tone(B,58,t0+b*s,.2,'sine',.7,36); // a heartbeat
  if(n>3)burst_(B,t0+5*s,3*s,.5,'bandpass',260,2600,2.5); // something breathing in
  if(n>4){for(const[r,v]of[[1,.24],[2.02,.13],[2.76,.1],[5.4,.05]])for(const b of[0,8])tone(B,f(33)*r,t0+b*s,2.2,'sine',v,f(33)*r*.99);for(let i=0;i<6;i++)tone(B,f(57+i*1.02),t0+4*s,2.6,'triangle',.035,f(45+i))}} // a bell tolls, and voices fall
 function roundEnd(won,last){if(!kit())return;hush();const B=bus=ac.createGain();B.gain.value=cfg.bossMusic*.6;B.connect(mOut());const t=ac.currentTime+.04,f=k=>440*Math.pow(2,(k-69)/12);
  (won?[57,60,64,69].concat(last?[72,76]:[]):[52,51,48,45].concat(last?[42,39]:[])).forEach((k,i)=>{tone(B,f(k),t+i*.13,.55,'sawtooth',.13,f(k)*.99);tone(B,f(k-12),t+i*.13,.6,'triangle',.22,f(k-12)*.99)});tone(B,won?120:80,t,.4,'sine',.7,34)}
 // ----- the bosses' bars: one plate each, four shield pips over the health bar -----
 const top=document.createElement('div');top.id='bbtop';document.getElementById('hud').appendChild(top);let key='',plates=[];
 function plate(){const on=S.on&&state==='play'&&S.ph!=='cine'&&S.r>0&&!CINE.on;top.style.display=on?'flex':'none';if(!on)return;const k=S.picks.join();
  if(k!==key){key=k;top.innerHTML=S.picks.map(q=>`<div class="bbp"><b>${short(q)}</b><span class="sh"><i></i><i></i><i></i><i></i></span><span class="hp"><i></i></span></div>`).join('');plates=[...top.children].map(e=>({e,s:[...e.querySelectorAll('.sh i')],h:e.querySelector('.hp i'),c:''}))}
  plates.forEach((p,i)=>{const f=foes.find(f=>f.boss&&f.kind===S.picks[i]),wait=S.ph==='card'||todo.includes(i)&&S.ph==='fight',hp=f?f.hp/f.max:wait?1:0,sh=f?f.shield/f.smax*4:wait?4:0,c=hp.toFixed(3)+sh.toFixed(2);if(c===p.c)return;p.c=c;
   p.s.forEach((e,j)=>e.style.transform=`scaleX(${Math.max(0,Math.min(1,sh-j)).toFixed(3)})`);p.h.style.transform=`scaleX(${Math.max(0,hp).toFixed(3)})`;p.e.classList.toggle('out',hp<=0)});
  }
 // ----- the end -----
 function finishBB(rows,res){state='dead';overlay=false;clearInput();if(document.pointerLockElement)document.exitPointerLock();const win=!!(res&&res.win),mp=rows.length>1||!!net.lobby,m=rows.find(r=>r.me)||rows.find(r=>/you/i.test(r.name))||rows[0],names=S.picks.map(k=>BOSSES[k].name).join(' + '),tbl=(rows.length===1&&(rows[0].me=true),postTable([['Bosses',r=>`<b>${r.k}</b>`],['Time',secs],['Accuracy',pct],...(mp?[['Revives',r=>r.rz||0],['Revived',r=>r.rb||0]]:[])],[...rows].sort((a,b)=>b.k-a.k)));
  const title=res===null?'MATCH OVER':win?'VICTORY':'DEFEAT';
  // solo, Hardcore, beaten: the boss becomes a skin of yours, for every mode
  const got=!mp&&win&&evoTier==='hardcore'?S.picks.map(k=>BOSS_SKINS[k]).filter(id=>id&&!hasBossSkin(id)):[];if(got.length){cfg.bossSkins=Object.assign({},cfg.bossSkins);for(const id of got)cfg.bossSkins[id]=1;saveCfg()}
  const prize=got.map(id=>`<div class="unl"><img src="face-${id}.webp" alt=""><div><b>NEW SKIN UNLOCKED</b><span>${SKINS.names[id]}</span><button data-ros="${id}">WEAR IT</button></div></div>`).join('');
  result=`<h1>${title}</h1>${win?`<div class="vsub">${names.toUpperCase()} DEFEATED</div><div class="vstats"><div><b>${S.w}–${S.l}</b><i>ROUNDS</i></div><div><b>${fmt(m.t||0)}</b><i>SECONDS</i></div><div><b>${Math.round(m.acc||0)}%</b><i>ACCURACY</i></div></div><div class="vstamp"><b>★</b><i>SURVIVOR</i></div>`:`<div class="note">Rounds</div><div class="code" style="letter-spacing:2px">${S.w} – ${S.l}</div>`}${prize}
   <p class="note">Boss Battle · ${EVO[evoTier][0]} · ${names}${res===null&&net.error?' · '+net.error:''}</p>${tbl}<div id="coinbox"></div>
   <p>${mp?(net.lobby&&res!==null?btn('tolobby','BACK TO LOBBY'):''):btn('bbstart','PLAY AGAIN')+btn('battle','CHANGE BOSS',1)}${lbBtn()}${btn('quit','MAIN MENU',1)}</p>`;
  const d=S.downs;LB.played('battle',false,evoTier,title,`<div class="note">${names} · rounds ${S.w} – ${S.l}</div>`+tbl);show('dead');if(res!==null&&typeof ACCT!=='undefined')ACCT.afterRun(mp?'coop':'solo',false,evoTier,false,{hk:hkills,rv:m.rz||0,c1:m.c1||0,c2:m.c2||0,gk:0,k:m.k||0,t:m.t||0,bosses:Math.min(d,(m.k||0)+2),players:rows.length,win});
  if(net.lobby)net.mode='battle';S.on=false;S.ph='';card('');}
 // ----- menus -----
 const tile=(k,cls,sub,dis)=>`<button data-bbp="${k}" class="${cls}"${dis?' disabled':''}>${k<0?'<span class="rnd">?</span>':`<span class="pic"><img src="face-${k===8?'amethyst':BOSS_SKINS[k]}.webp" alt=""></span>`}<b>${k<0?'Random':short(k)}</b><small>${sub||'&nbsp;'}</small></button>`;
 const tiers=(sel,attr)=>['easy','normal','hard','hardcore'].map(t=>`<button data-${attr}="${attr==='tier'&&t==='normal'?'':t}" class="${sel===t?'on':'alt'}">${EVO[t][0]}</button>`).join('');
 function html(){const p=kinds().includes(cfg.bbPick)?cfg.bbPick:-1,t=EVO[cfg.bbTier]?cfg.bbTier:'normal';return`<h1>BOSS BATTLE</h1><p class="note">One boss, best of 5. First to win 3 rounds. You both get an extra 250 shield: two bars for you, two more for the boss. Win on Hardcore to unlock that boss as a skin.</p><h2>Pick your boss</h2><div class="bbgrid">${[-1,...kinds()].map(k=>tile(k,k===p?'on':'alt')).join('')}</div><h2>Difficulty</h2><p>${tiers(t,'bbt')}</p><p class="note">${FOSODDS.line(FOSODDS.lv(t,false))}</p><p>${btn('bbstart','FIGHT')}${btn('maps',`MAP · ${MAPS[cfg.map]?.name||MAPS.carpark.name}`,1)}${btn('main','BACK',1)}</p><p class="note">${busy||net.error}</p>`}
 function lobby(list,mine){const by={};list.forEach((p,i)=>{const k=p.presence.bp;if(Number.isInteger(k)&&k>=0&&by[k]===undefined)by[k]=p});const my=Number.isInteger(net.bp)?net.bp:-1;
  return`<h2>Your boss</h2><div class="bbgrid">${[-1,...kinds()].map(k=>{const o=k>=0?by[k]:null,other=o&&o.peer!==mine;return tile(k,k===my&&!other?'on':'alt',other?nameOf(o.peer,list.findIndex(q=>q.peer===o.peer),false):k===my?'Your pick':'',other)}).join('')}</div>
  <div class="note">You face ${Math.max(2,list.length)} bosses at once: ${list.map((p,i)=>{const k=p.presence.bp;return nameOf(p.peer,i,false)+' picked '+(Number.isInteger(k)&&k>=0&&by[k]===p?short(k):'Random')}).join(', ')}.</div>`}
 function click(d){if(d.bbt!==undefined){cfg.bbTier=d.bbt;saveCfg();show('battle');return true}if(d.bbp===undefined)return false;const k=+d.bbp;voicePick(k);
  if(net.lobby){net.bp=k;send({bp:k});show('lobby')}else{cfg.bbPick=k;saveCfg();show('battle')}return true}
 return Object.assign(S,{reset,solo1,off,resolve,run,pub,follow,hurtMe,speaks,plate,finish:finishBB,html,lobby,click,tiers,bars,roundTheme,card,fresh,round,get todo(){return todo}})})();

// ---------- the opening shot: three seconds, every squad match; Boss Battle puts a pan across the bosses in front of it (4.5 seconds in all) ----------
// Across the squad from the front, left to right, then out and round behind your own player until it is exactly your gameplay camera
const CINE=(()=>{const C={on:false,len:3,foes:1.5,t:0};let y0=0,line=[],bar=null,cast_=[],lead=0;const PAN=1.55,A=V(),B_=V(),M=new THREE.Matrix4(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),UP_=V().set(0,1,0),sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*k*(k*(6*k-15)+10)};
 const clear=(from,to)=>{const d=V().subVectors(to,from),l=d.length();d.divideScalar(l||1);const free=rayWorld(from,d,l+.3)-.3;return free<l?from.clone().addScaledVector(d,Math.max(.8,free)):to};
 const strike=()=>{for(const o of cast_.splice(0)){scene.remove(o.g);BODY.free(o)}};
 function start(picks){strike();lead=0;C.on=true;C.t=0;y0=yaw;pitch=0;const n=Math.max(1,party),i=net.match?Math.max(0,(net.party||[]).indexOf(myself()?.peer)):0,R=V().set(Math.cos(y0),0,-Math.sin(y0));line=[];for(let k=0;k<n;k++)line.push(P.p.clone().addScaledVector(R,(k-i)*3));
  if(!bar){bar=document.createElement('div');bar.id='lbox';bar.innerHTML='<i></i><i></i><b></b>';document.body.appendChild(bar)}bar.className='';void bar.offsetWidth;bar.className='on';$('hud').classList.add('cine');bar.lastChild.textContent='';
  if(picks&&picks.length){lead=C.foes;const mid=line[0].clone().add(line[n-1]).multiplyScalar(.5);picks.forEach((k,j)=>{const o=BM.model(k,k===8);o.k=k;o.at=mid.clone().addScaledVector(R,(j-(picks.length-1)/2)*2.3);o.g.position.copy(o.at);o.g.rotation.y=y0+Math.PI;cast_.push(o)})}}
 function stop(){strike();if(!C.on)return;C.on=false;if(bar)bar.className='off';$('hud').classList.remove('cine')}
 const hold=()=>{yaw=y0;pitch=0;lastYaw=y0;P.vel.set(0,0);P.anim=0;P.tapped=false};
 function step(dt){if(!C.on)return;C.t+=dt;if(state!=='play'||!P.alive||C.t>=C.len+lead){stop();return}
  if(C.t<lead)return foesShot(dt);if(cast_.length){strike();bar.lastChild.textContent=''}const ct=C.t-lead;
  const F=A.set(-Math.sin(y0),0,-Math.cos(y0)).clone(),R=V().set(Math.cos(y0),0,-Math.sin(y0)),mid=line[0].clone().add(line[line.length-1]).multiplyScalar(.5),half=(line.length-1)*1.5+(line.length>1?.7:1.15);
  const u=Math.min(1,ct/PAN),side=half*(1-2*(u*.75+sm(u)*.25)),look=mid.clone().addScaledVector(R,line.length>1?side*.93:side*.12);look.y+=1.32;
  const want=mid.clone().addScaledVector(F,3.15).addScaledVector(R,side);want.y+=1.42-.12*u;const p0=clear(look,want);M.lookAt(p0,look,UP_);q0.setFromRotationMatrix(M);
  const end=cam.position.clone(),ef=cam.fov;q1.copy(cam.quaternion);
  if(cfg.fp){end.copy(P.p).addScaledVector(F,.15);end.y+=1.84}
  if(ct<PAN){cam.position.copy(p0);cam.quaternion.copy(q0);cam.fov=40}
  else{const k=sm((ct-PAN)/(C.len-PAN)),piv=P.p.clone();piv.y+=1.35;const cyl=v=>{const x=v.x-piv.x,z=v.z-piv.z;let a=Math.atan2(x,z)-y0;a=Math.atan2(Math.sin(a),Math.cos(a));return[a,Math.hypot(x,z),v.y-piv.y]};
   let[a0,r0,h0]=cyl(p0),[a1,r1,h1]=cyl(end);if(a0>0)a0-=6.2832;if(cfg.fp)a1=0; // keep going the way the pan was going, round to behind you
   const a=a0+(a1-a0)*k+y0,b=Math.sin(Math.PI*k),r=r0+(r1-r0)*k+b*2.3,h=h0+(h1-h0)*k+b*.75;const at=clear(piv,B_.set(piv.x+Math.sin(a)*r,piv.y+h,piv.z+Math.cos(a)*r).clone());
   M.lookAt(at,piv,UP_);const qf=new THREE.Quaternion().setFromRotationMatrix(M);if(k<.35)qf.slerp(q0,1-sm(k/.35));qf.slerp(q1,sm((k-.45)/.55));cam.position.copy(at).lerp(end,sm((k-.8)/.2));cam.quaternion.copy(qf);cam.fov=40+(ef-40)*k}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();me.g.visible=cam.position.distanceTo(V().set(P.p.x,P.p.y+1.4,P.p.z))>1.1}
 // the bosses, shoulder to shoulder with their backs to the city: across them left to right, each one named as he passes. Your squad is out of the picture until the cut
 function foesShot(dt){me.g.visible=false;for(const m of net.mates.values()){m.o.g.visible=false;if(m.tag)m.tag.sp.visible=false}
  for(const o of cast_)BODY.pose(o,dt,0,{hands:o.grip,dual:o.dual});const F=V().set(Math.sin(y0),0,Math.cos(y0)),R=V().set(Math.cos(y0),0,-Math.sin(y0)),n=cast_.length,mid=cast_[0].at.clone().add(cast_[n-1].at).multiplyScalar(.5),half=(n-1)*1.15+(n>1?.55:.8),u=C.t/lead,side=half*(2*(u*.7+sm(u)*.3)-1);
  const look=mid.clone().addScaledVector(R,n>1?side*.94:side*.1);look.y+=1.4;const at=mid.clone().addScaledVector(F,2.9).addScaledVector(R,side);at.y+=1.05+.25*u;cam.position.copy(clear(look,at));cam.up.copy(UP_);cam.lookAt(look);cam.fov=42;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  let b=null,bd=9;cast_.forEach((o,j)=>{const d=Math.abs((j-(n-1)/2)*2.3-side);if(d<bd){bd=d;b=o}});const nm=BOSSES[b.k].name.replace(/"/g,'').toUpperCase();if(bar.lastChild.textContent!==nm)bar.lastChild.textContent=nm}
 return Object.assign(C,{start,stop,hold,step})})();
