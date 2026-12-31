// ---------- Parkour: a place to practice moving ----------
// Any map, no enemies, nobody can be hurt, no clock and no end. Solo, or an open lobby of up to 8 that people drop in and out of while it runs.
// Practice help: a checkpoint you set and go back to, a run timer that starts when you leave it, your speed, and the name of each move as you do it.
// Online it is a match that never ends: the host's `pk` says one is running (equal to `m`), anyone who enters the lobby starts at once, and the host keeps the list of who has which colour in `party`.
const PARK=(()=>{
 const on=()=>net.mode==='parkour'&&!RANGE.on&&(state==='play'||state==='pause');
 const el=document.createElement('div');el.id='pk';el.innerHTML='<b></b><i></i>';$('hud').append(el);const word=el.firstChild,hint=el.lastChild;
 const ring=new THREE.Mesh(new THREE.RingGeometry(.62,.8,40),new THREE.MeshBasicMaterial({color:0xffc23a,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
 let mark=null,home=null,run=0,running=false,top=0,was={},note='',noteT=0,showing='';
 const tell=s=>{note=s;noteT=T+1.8};
 const move=s=>{if(!on())return;word.textContent=s;el.classList.remove('go');void el.offsetWidth;el.classList.add('go')};
 function reset(at){mark={p:at.clone(),yaw,pitch:0};home=mark;run=0;running=false;top=0;was={};word.textContent='';el.classList.remove('go')}
 // stand on a spot, still and rested, with the gun you were holding
 function put(m){const w=P.weapon;Object.assign(P,freshP());P.weapon=w;P.mantle=null;P.low=false;P.autoCr=false;P.p.copy(m.p);P.fy=m.p.y;P.vel.set(0,0);yaw=lastYaw=m.yaw;pitch=m.pitch;scoped=false;run=0;running=false;was={}}
 function set(){if(!P.ground||P.mantle)return tell('LAND FIRST');mark={p:P.p.clone(),yaw,pitch};run=0;running=false;tell('CHECKPOINT SET');beep(620,.12,'triangle',.06,930)}
 function back(){if(!mark)return;put(mark);beep(420,.1,'triangle',.05,300)}
 const use={run:set};
 function begin(at){evoMode=false;evoTier='normal';bandana=0x2f7bff;resetMatch(at);waveWait=1e9;reset(P.p);play();tell('PRACTICE FREELY · NOBODY CAN BE HURT')}
 async function solo(){if(busy)return;BB.off();leaveLobby();if(!await pickMap(cfg.map))return;party=1;net.mode='parkour';net.evo=net.sub=net.msub='';net.feed=[];yaw=lastYaw=0;pitch=0;begin()}

 // ---- online
 const spot=i=>startAt((i%5-2)*1.3);
 function join(m,ids){BB.off();if(RANGE.on){RANGE.stop();RANGE.bell()}clearMates();Object.assign(net,{msub:'',match:m,mode:'parkour',party:ids,feed:[],rx:null,rvx:rvNew(),over:null,damage:{},pvp:{},leech:{},applied:{},credit:{},hcredit:{},kfOut:[],kfSeen:0,lastSeen:m});duelT.length=0;party=1;
  const i=ids.indexOf(myself()?.peer);net.ready=false;yaw=lastYaw=0;pitch=0;begin(spot(i<0?ids.length:i));send({ok:0,rq:0,mm:m,p:[r1(P.p.x),r1(P.p.y),r1(P.p.z),0],al:1,kn:0,tm:0,D:{}})}
 async function host(){if(busy||net.match||net.role!=='host')return;if(!await pickMap(cfg.map)||net.match||net.role!=='host')return;const m=Date.now(),ids=members().filter(p=>!p.bot).slice(0,cap('parkour')).map(p=>p.peer);
  send({m,pk:m,col:0,party:ids,mode:'parkour',map:mapId,evo:'',sub:'',tier:'',bb:null,bbs:null,over:null,F:[],B:[],K:{},w:0,rd:null,rq:0});join(m,ids)}
 function toLobby(){net.match=0;clearMates();clearInput();state='menu';overlay=false;ring.visible=false;if(document.pointerLockElement)document.exitPointerLock();show('lobby')}
 function end(){if(net.role!=='host')return;send({m:0,pk:0});toLobby()}
 // the lobby is running and I am not in it yet: walk straight in
 const open=s=>!!s&&s.mode==='parkour'&&!!s.pk&&s.pk===s.m;
 function drop(id){const m=net.mates.get(id);if(!m)return;scene.remove(m.o.g);if(m.tag){scene.remove(m.tag.sp);m.tag.tex.dispose()}net.mates.delete(id)}
 // once a frame before the usual sync. False: this session is over for me
 function sync(){const all=peers(),me_=myself()?.peer,here=id=>all.some(p=>p.peer===id);
  if(net.role==='client'){const s=hostPeer()?.presence;
   if(!s){net.match=0;clearMates();leaveLobby();tell('THE HOST LEFT · YOU CAN KEEP PRACTICING');return false}
   if(s.pk!==net.match){toLobby();return false}
   if(Array.isArray(s.party))net.party=s.party}
  else{let ids=net.party,ch=false;for(const p of members()){if(p.bot||ids.includes(p.peer))continue;if(!ch){ids=ids.slice();ch=true}const k=ids.findIndex(id=>!here(id));k<0?ids.push(p.peer):ids[k]=p.peer}if(ch){net.party=ids;send({party:ids})}}
  for(const[id,m]of[...net.mates])if(!here(id)||net.party[m.slot]!==id)drop(id);
  net.party.forEach((id,i)=>{if(id===me_||net.mates.has(id))return;const s=all.find(p=>p.peer===id)?.presence;if(!s||s.mm!==net.match||!Array.isArray(s.p))return;const j=i%SCARF.length;
   net.mates.set(id,{slot:i,o:mateModel(j,SKINS.names[s.c]?s.c:'potsticker'),p:V().set(+s.p[0]||0,+s.p[1]||0,+s.p[2]||0),to:V(),name:'Player '+(i+1),alive:true,time:0,a:[0,0,0,0,1],yaw:0,fresh:true,id,duel:false,foe:false,hy:1})});
  return true}

 // ---- each frame while playing: watches your own movement and names it
 function step(dt){const live=on()&&state==='play';ring.visible=live&&!!mark;if(!live)return;
  P.hp=100;P.prot=0;P.mag=P.mag.map((n,i)=>msize(i));
  ring.position.set(mark.p.x,mark.p.y+.05,mark.p.z);ring.material.opacity=.55+.25*Math.sin(T*4);
  const v=P.vel.length(),far=Math.hypot(P.p.x-mark.p.x,P.p.z-mark.p.z)>.8||Math.abs(P.p.y-mark.p.y)>.8;top=Math.max(top,v);if(!running&&far)running=true;if(running)run+=dt;
  const n={s:P.slide>0,r:P.roll>0,m:!!P.mantle};
  if(n.s&&!was.s)move(P.slideSide?'SIDE SLIDE':P.slideBack?'BACK SLIDE':'SLIDE');
  if(n.r&&!was.r)move(P.flip?'FLIP':P.back?'BACKFLIP':'ROLL');
  if(n.m&&!was.m)move(P.mantle.small||P.mantle.vault?'VAULT':'MANTLE');
  was=n}
 // timing moves are named where they happen, the mistimed hop too: that is the one you want to know about
 {const h=hop,w=wallJump,d=deadJump;hop=function(){h();move(P.chain>1?'BUNNY HOP ×'+P.chain:'BUNNY HOP')};wallJump=function(){w();move('WALL JUMP')};deadJump=function(){d();move('HOP TOO LATE')}}
 function hud(){const live=on()&&state==='play'&&!overlay;el.style.display=live?'block':'none';if(!live)return;const u=USE.shared()&&cfg.useMode==='use',d=USE.dev(),nm=k=>(usingPad()?padName(d[k]).split(' / ')[0]:keyName(d[k])).toUpperCase();
  const t=USE.shared()?(u?'TAP ':'HOLD ')+nm('revive')+' SET CHECKPOINT · '+(u?'HOLD ':'TAP ')+nm('reload')+' GO BACK':nm('revive')+' SET CHECKPOINT · '+nm('reload')+' GO BACK';if(t!==showing)hint.textContent=showing=t}
 const pauseHTML=()=>`<h1>PARKOUR</h1><p class="note">${MAPS[mapId].name}. No enemies, and nobody can be hurt.${net.match?' '+(1+net.mates.size)+' of '+cap('parkour')+' here. Code '+net.code+'.':''}</p><div class="stack">${btn('resume','KEEP PRACTICING')}${btn('pkstart','BACK TO THE START',1)}${btn('gear','LOADOUT',1)}${btn('settings','SETTINGS',1)}${net.match&&net.role==='host'?btn('pkend','EVERYONE BACK TO THE LOBBY<small>to change the map or mode</small>',1):''}${btn('quit','QUIT TO MENU',1)}</div>`;
 return{on,use,back,solo,host,join,end,open,sync,step,hud,pauseHTML,restart(){mark=home;put(home)},msg:()=>T<noteT?note:'',speed:()=>P.vel.length(),get top(){return top},get run(){return run},get mark(){return mark}}})();
