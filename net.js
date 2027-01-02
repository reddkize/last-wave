// Lobbies run on the page's live room. Everything travels as "presence": absolute state, safe if a message drops.
// The host simulates the raiders; each player owns their own movement, health and hits.
const net={tier:'',headLast:{},hcredit:{},role:null,code:'',lobby:null,match:0,mode:'coop',evo:'',mates:new Map(),damage:{},applied:{},credit:{},leech:{},error:'',
 report(id,n,head){this.damage[id]=(this.damage[id]||0)+n;this.headLast[id]=head?1:0;(this.wLast||(this.wLast={}))[id]=P.weapon}};
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',MODES={coop:'Cooperative',survival:'Survival',battle:'Boss Battle',duel:'Duel',tdm:'Team Deathmatch',ffa:'Free For All',parkour:'Parkour'},pvpBots=m=>m==='ffa'||m==='tdm',cap=mode=>mode==='duel'?2:pvpBots(mode)||mode==='parkour'?8:3;
const r1=v=>Math.round(v*10)/10;const r2=v=>Math.round(v*100)/100;
let roomApi;
async function getRoom(){if(roomApi===undefined){try{roomApi=window.claude?.use?await window.claude.use('room'):window.P2P||null}catch(e){roomApi=null}}return roomApi}
const send=patch=>{if(net.lobby)net.lobby.presence(patch).catch(()=>{})};
const peers=()=>net.lobby?net.lobby.peers().concat(botPeers()):[];
const myself=()=>peers().find(p=>p.sameTab);
const members=()=>peers().filter(p=>p.presence&&p.presence.t).sort((a,b)=>(b.presence.h?1:0)-(a.presence.h?1:0)||a.presence.t-b.presence.t);
const hostPeer=()=>peers().find(p=>p.presence&&p.presence.h);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function enter(code,host){const room=await getRoom();if(!room)throw new Error('Lobbies need this page opened in Claude, signed in, by someone it has been shared with.');
 await leaveLobby();let lobby;
 try{lobby=await room.join('lw-'+code.toLowerCase(),{host})}catch(e){if(host&&e.code==='taken')return createLobby();if(room===window.P2P)throw new Error(e.message);throw e}net.lobby=lobby;net.code=code;
 await wait(1200);
 if(host){if(hostPeer())return enter([...Array(4)].map(()=>ABC[Math.random()*ABC.length|0]).join(''),true);net.role='host';if(lobby.setPublic)lobby.setPublic(net.pub!==false);send({h:1,t:Date.now(),mode:net.mode,map:cfg.map,m:0})}
 else{if(!hostPeer()){await leaveLobby();throw new Error(`No lobby found for ${code}. Check the code, and that your friend's game is open.`)}
  if(members().filter(p=>!p.bot).length>=cap(hostPeer().presence.mode)){await leaveLobby();throw new Error(`That lobby is full (${cap(hostPeer().presence.mode)} players).`)}
  net.role='client';net.ready=false;send({t:Date.now(),ok:0})}
 lobby.onPeers(()=>lobbyChanged(),()=>{net.error='The connection to the lobby was lost.';leaveLobby().then(()=>show('main'))})}
const createLobby=()=>enter([...Array(4)].map(()=>ABC[Math.random()*ABC.length|0]).join(''),true);
async function leaveLobby(){RANGE.closed();const l=net.lobby;net.bots.length=0;net.lobby=null;net.role=null;net.match=0;net.teams=null;net.lastSeen=0;clearMates();if(l)try{await l.leave()}catch(e){}}
function clearMates(){KC.reset();for(const m of net.mates.values()){scene.remove(m.o.g);if(m.tag){scene.remove(m.tag.sp);m.tag.tex.dispose()}}net.mates.clear()}
function lobbyChanged(){botTrim();if(net.role==='client'&&hostPeer()?.presence.map==='ciao')fetchCiao().catch(()=>{});if(state!=='play'&&screen_==='lobby'){if(lobbySig(lobbyHTML())!==menuSig)show('lobby')}else if(RANGE.on&&overlay&&screen_==='pause'&&lobbySig(RANGE.pauseHTML())!==menuSig)show('pause')}
// players on the range send updates 20 times a second: the menu is only rebuilt when something it shows has changed, or its buttons could never be clicked
let menuSig='';const lobbySig=h=>h.replace(/<label class="bd">.*?<\/label>/,'')+members().map(p=>p.peer+p.presence.c).join()
function setPublic(on){net.pub=on;if(net.lobby&&net.lobby.setPublic)net.lobby.setPublic(on);show('lobby')}
function setEvo(e){if(net.role!=='host')return;net.evo=EVO[e]?e:'';send({evo:net.evo});show('lobby')}
function setTier(t){if(net.role!=='host')return;net.tier=t&&t!=='normal'&&EVO[t]?t:'';send({tier:net.tier});show('lobby')}
function setSub(s){if(net.role!=='host')return;net.sub=s&&SUBS[s]?s:'';send({sub:net.sub});show('lobby')}
function setMode(m){if(m!=='ffa'&&net.sub){net.sub='';send({sub:''})}if(m!=='coop'&&net.evo){net.evo='';send({evo:''})}if(m!=='coop'&&m!=='survival'&&m!=='battle'&&net.tier){net.tier='';send({tier:''})}if(pvpBots(m)&&!(window.P2P&&P2P.server&&P2P.server())){net.error=MODES[m]+' needs the online server.';return show('lobby')}if(members().filter(p=>!p.bot).length>cap(m)){net.error=MODES[m]+' holds '+cap(m)+' players at most; '+members().length+' are in the lobby.';return show('lobby')}net.error='';net.mode=m;send({mode:m});if(!pvpBots(m)&&net.bots.length){net.bots.length=0;botPublish()}show('lobby')}
// the host's map: guests fetch it while still in the lobby, so the match starts at once
async function hostMap(id){cfg.map=id;saveCfg();send({map:id});await pickMap(id)}
// ready up: everyone but the host says so before a match can start (`ok` in presence). Bots are always ready, and it clears when a match begins
const isReady=p=>!!(p.bot||hostPeer()?.presence.mode==='parkour'||p.presence.h||p.presence.ok===1),notReady=()=>members().slice(0,cap(hostPeer()?.presence.mode||net.mode)).filter(p=>!isReady(p));
function toggleReady(){if(net.role!=='client'||!net.lobby)return;net.ready=!net.ready;send({ok:net.ready?1:0});if(RANGE.on){if(screen_==='pause')show('pause');return}if(net.ready)return void RANGE.enter().then(()=>{if(screen_==='lobby')show('lobby')});if(screen_==='lobby')show('lobby')}
async function startNet(agreed){if(net.mode==='parkour')return PARK.host();let list=members().slice(0,cap(net.mode));if(list.length<2||busy)return;if(!agreed&&notReady().length)return show('lobby');if(net.mode==='duel'&&members().length!==2){net.error='A duel is exactly two players.';return show('lobby')}if(!await pickMap(cfg.map))return;list=members().slice(0,cap(net.mode));if(list.length<2||net.match)return;if(!agreed&&notReady().length)return show('lobby');
 const m=Date.now(),col=Math.random()<.5?0:1,ids=list.map(p=>p.peer),teams=net.mode==='tdm'?teamsOf(list):null;if(teams&&!teamsReady(teams)){net.error='Each team needs at least one player.';return show('lobby')}
 const tier=net.mode==='coop'||net.mode==='survival'||net.mode==='battle'?net.tier||'':'',bb=net.mode==='battle'?BB.resolve(ids):null;const sub=net.mode==='ffa'?net.sub||'':'';send({m,col,party:ids,mode:net.mode,sub,teams,evo:net.mode==='coop'?net.evo||'':'',tier,map:mapId,bb,bbs:null,over:null,F:[],B:[],K:{},w:0,rd:null,rq:0});beginMatch(m,col,ids,net.mode,net.mode==='coop'?net.evo||'':'',tier,sub,bb,teams)}
// Team Deathmatch runs on Free For All's rules with net.teams set: {player id: 0 or 1}. Everyone keeps the team he asked for in the lobby (`tq`) while there is room; the rest even the sides out
const TEAM_MAX=4;
function teamsOf(list){const t={},n=[0,0];for(const p of list){const q=p.presence.tq;if((q===0||q===1)&&n[q]<TEAM_MAX){t[p.peer]=q;n[q]++}}for(const p of list)if(t[p.peer]===undefined){const q=n[0]<=n[1]?0:1;t[p.peer]=q;n[q]++}return t}
const teamsReady=t=>{const v=Object.values(t);return v.includes(0)&&v.includes(1)},teamOn=()=>ffaOn()&&!!net.teams,myTeam=()=>net.teams?net.teams[myself()?.peer]:-1;
function switchTeam(){if(!net.lobby||net.match)return;const t=teamsOf(members().slice(0,cap('tdm'))),me_=myself()?.peer,to=1-(t[me_]||0);if(members().filter(p=>p.peer!==me_&&!p.bot&&p.presence.tq===to).length>=TEAM_MAX){net.error='That team is full.';return show('lobby')}net.error='';send({tq:to});botTrim();show('lobby')}
function beginMatch(m,col,ids,mode,evo,tier,sub,bb,teams){const battle=mode==='battle';if(battle)mode='coop';const tdm=mode==='tdm';if(tdm)mode='ffa';BB.off();if(RANGE.on){RANGE.stop();RANGE.bell()}evoMode=mode==='coop'&&!!EVO[evo];evoTier=evoMode?evo:(mode==='coop'||mode==='survival')&&EVO[tier]?tier:'normal';net.waveSeen=0;clearMates();Object.assign(net,{teams:tdm&&teams||null,K:null,msub:mode==='ffa'&&sub&&SUBS[sub]?sub:'',gg:{},ggWin:null,kfOut:[],kfSeq:0,kfSeen:0,lh:{},lhSeen:{},wLast:{},match:m,mode,party:ids,rvx:rvNew(),rx:null,upSeen:0,clutch:0,evoWin:false,damage:{},headLast:{},hcredit:{},applied:{},credit:{},leech:{},pvp:{},lassoSeen:0,over:null});
 party=ids.length;duelT.length=0;bandana=col?0x2f7bff:0xff2a3a;const slot=Math.max(0,ids.indexOf(myself()?.peer));
 const pvp=mode==='duel'||mode==='ffa';if(!pvp&&!battle)for(let i=7;i>=-1;i--)RAIDERS.warm(i,bandana,i<0);const duelAt=mode==='duel'?duelSpots(m):tdm?teamSpots(m,ids,net.teams):mode==='ffa'?ffaSpots(m,ids.length):null,at=i=>duelAt?V().set(duelAt[i].x,duelAt[i].y,duelAt[i].z):startAt((i-(party-1)/2)*3),p0=at(slot);resetMatch(p0);
 if(duelAt){Object.assign(P,{hp:duelHP(),shield:duelSH(),lives:DUEL_LIVES,prot:3,respawn:0});net.slot=slot;net.rn=1;net.rd={n:1,ph:'fight',w:[0,0],res:-2};net.roundAt=T;net.rq=false;net.ended=false;const o=at(tdm?Math.max(0,ids.findIndex(id=>net.teams[id]!==net.teams[ids[slot]])):mode==='ffa'?(slot+1)%ids.length:1-slot);yaw=Math.atan2(-(o.x-p0.x),-(o.z-p0.z));lastYaw=yaw;Object.assign(net,{kbOut:{},kwOut:{},kbSeen:{},feed:[],el0:0,elAt:performance.now(),killer:null});net.kbSeen[myself()?.peer]=net.kbOut}ids.forEach((id,i)=>{if(i!==slot)net.mates.set(id,{slot:i,o:mateModel(i,(c=>SKINS.names[c]?c:'potsticker')(peers().find(p=>p.peer===id)?.presence.c)),p:at(i),to:V(),name:'Player '+(i+1),alive:true,time:0,a:[0,0,0,0,1],yaw:0,fresh:true,id,duel:pvp,foe:pvp&&!(tdm&&net.teams[id]===net.teams[ids[slot]]),boss:mode==='duel',hp:duelHP(),max:duelHP(),shield:duelSH(),smax:duelSH(),lv:DUEL_LIVES,rn:1,hy:1,lastBars:2})});
 if(mode==='ffa'&&net.role==='host')botsBegin(m,ids,duelAt);net.botMatch=botHere();if(pvp)KC.ready(slot);
 foeId=shotId=pending=0;net.ready=false;send({ok:0,rq:0,mm:m,p:[r1(p0.x),r1(p0.y),r1(p0.z),0],al:1,tm:0,D:{}});if(battle){BB.reset(Array.isArray(bb)&&bb.length&&bb.every(k=>BOSSES[k])?bb:[0,1,2].slice(0,party));BB.fresh()}if(!pvp){if(!battle)waveWait=CINE.len+1.6;CINE.start(battle?BB.picks:null)}play()}
// two tiles about 45 m apart, the same on both machines (chosen from the match number)
function duelSpots(m){const k=spawnNodes.length,a=spawnNodes[(m%k+k)%k];let b=a,bd=1e9;for(const q of spawnNodes){const d=Math.abs(Math.hypot(q.x-a.x,q.z-a.z)-45);if(d<bd){bd=d;b=q}}return[a,b]}
net.hitMate=(m,n,head,w)=>{if(m.foe===false)return;net.pvp[m.id]=(net.pvp[m.id]||0)+n;m.myHitT=performance.now();(net.lh||(net.lh={}))[m.id]=[w===undefined?P.weapon:w,head?1:0]};
// a shield pop only makes sound and rumble when I am in the fight: I hit them lately, or they are close to me
// a shield pop in a fight you are not in (over 15 m away, not yours) makes no sound, rumble or flash
const awayPop=m=>!(m.duel&&net.mode==='duel')&&!(performance.now()-(m.myHitT||0)<4000)&&m.p.distanceTo(P.p)>15;
const SCARF=[0x22e6ff,0xff2bd6,0xb6ff3b,0xffa21f,0xff3b3b,0x3b6bff,0xf5e63b,0xffffff],mateModel=(i,who)=>soldier([0x5f8799,0x7a5f99,0x5f9970,0x997a5f,0x99605f,0x5f6b99,0x8f9959,0x8a8a8a][i],0xffb340,SCARF[i],undefined,who);

let sendT=0;
function syncNet(dt){if(!net.lobby||!net.match||state!=='play')return;if(net.mode==='parkour'&&!PARK.sync())return;stepDuel(dt);botsStep(dt);if(net.role==='host'&&net.mode==='coop')hostRevive(dt);
 if(net.mode==='coop'&&!BB.on&&wave>(net.waveSeen||0)){net.waveSeen=wave;if(!P.alive)reviveMe();else refreshAll()}
 const all=peers();
 for(const[id,m]of net.mates){const q=all.find(p=>p.peer===id),s=q?.presence;
  if(!q){m.alive=false;m.gone=true;m.o.g.visible=false;if(m.tag)m.tag.sp.visible=false;continue}
  if(s.mm!==net.match)continue;
  if(Array.isArray(s.p)){m.to.set(+s.p[0]||0,+s.p[1]||0,+s.p[2]||0);m.yaw=+s.p[3]||0;if(m.fresh){m.p.copy(m.to);m.fresh=false}}
  const who=SKINS.names[s.c]?s.c:'potsticker';if(who!==m.o.char){scene.remove(m.o.g);m.o=mateModel(m.slot,who)}if((s.sk||'')!==(m.o.sk||''))setSmgSkin(m.o,s.sk||'');if((s.rk||'')!==(m.o.rk||''))setRifleSkin(m.o,s.rk||'');if((s.gs||'')!==(m.gsk||'')||m.gso!==m.o){m.gsk=s.gs||'';m.gso=m.o;GUNSKIN.wear(m.o,m.gsk)}
  const was=m.alive;m.alive=!!s.al;m.kn=!!s.kn;m.H=s.H===undefined?100:+s.H;m.SH=+s.SH||0;m.time=+s.tm||0;if(!was&&m.alive&&net.mode==='ffa')m.p.copy(m.to);
  if(m.duel){m.sc=s.sc||'cyan';m.hp=+s.hp||0;m.rn=+s.rn||0;m.shield=+s.sh||0;m.lv=s.lv===undefined?DUEL_LIVES:+s.lv;m.prot=!!s.pr;m.hy=Math.max(.4,((+s.hh||2.1)+.1)/2.2);
   const nb=shieldBarsOf(m.shield,m.smax);if(m.alive&&nb<m.lastBars)for(let i=0,k=m.lastBars-nb;i<k;i++){const last=nb===0&&i===k-1;{const aw=awayPop(m);if(!aw)setTimeout(()=>{shieldBreak(last,false);breakFx(m,last)},210*i)}}m.lastBars=nb;
   if(was&&!m.alive&&net.mode==='duel'&&net.lh&&net.lh[id]&&net.lh[id][0]===KNIFE)ANN.knife();
   if(s.LH)net.lhSeen[id]=s.LH; // before the damage below: what he hit us with has to be known when it kills us
   if(was&&!m.alive)for(let i=0;i<4;i++)burst(V().set(m.p.x+(Math.random()-.5),m.p.y+.6+i*.4,m.p.z+(Math.random()-.5)));
   const dealt=+(s.X&&s.X[myself()?.peer])||0,add=dealt-(net.applied['x'+id]||0);KC.rec(id,s,m);if(add>0){net.applied['x'+id]=dealt;if(m.foe!==false)duelDamage(add,id)}
   if(net.mode==='duel')kills=net.rd?.w?net.rd.w[net.slot]||0:0;if(net.mode==='ffa')ffaRead(id,s)}if(s.LH)net.lhSeen[id]=s.LH;if(s.PG)PING.read(id,m,s.PG);if(s.RK)rkRead(id,s.RK);if(s.GC)gcRead(id,s.GC);if(s.KF&&net.role==='client')kfRead(s.KF);m.acc=Math.max(0,Math.min(100,+s.ac||0));if(Array.isArray(s.a))m.a=s.a;m.vw=Array.isArray(s.vw)?s.vw:null;
  const moved=m.p.distanceTo(m.to);m.p.lerp(m.to,1-Math.exp(-16*dt));if(m.seen!==undefined&&m.a[4]>m.seen&&m.a[5]!==KNIFE)PING.shot(m,m.a[5]||0);if(KC.on){m.seen=m.shots0=m.a[4];m.name=dnOf(id)||'Player '+(m.slot+1);if(m.tag)m.tag.sp.visible=false;KC.draw(m.o,id,dt);continue}m.o.g.position.copy(m.p);{const h=hillAt(m.p.x,m.p.z);if(h!==null&&h>m.p.y&&h-m.p.y<.7)m.o.g.position.y=h}m.o.g.rotation.set(0,m.yaw,0); /* all three: the kill cam tips the killer's model to fit his aim, and he used to walk on like that, half in the ground */m.o.g.visible=(m.alive||m.kn)&&!(m.prot&&Math.floor(T*10)%2);tagStep(m,id);if(KC.busy&&m.tag&&KC.who()===id)m.tag.sp.visible=false;m.name=dnOf(id)||'Player '+(m.slot+1);
  m.o.knife=(m.o.swp?m.o.swp.show:m.a[5])===KNIFE&&m.a[0]!==7;m.o.strike=m.o.knife&&m.stab>0?Math.max(.01,1-m.stab/MELEE.time):0;
  m.o.lip=(m.a[0]===12||m.a[0]===19)&&Array.isArray(s.ml)?[+s.ml[0]||0,+s.ml[1]||0]:null;if(!m.alive)m.o.swp=null;const wv=SWAP.see(m.o,m.a[5]||0,+s.yy||0,dt);showWeapon(m.o,wv);animate(m.o,m.a[0],m.a[1],moved>.05?Math.min(12,moved*12):0,m.a[2],m.a[3],dt);if(m.o.extend>.03&&!m.o.rig)RIG.setup(m.o);if(m.o.rig)RIG.step(m.o,dt,wv);
  if(m.shots0!==m.a[4]){if(m.shots0!==undefined&&m.a[5]===KNIFE)m.stab=MELEE.time;m.shots0=m.a[4]}m.stab=Math.max(0,(m.stab||0)-dt);detail(m.o,m.p.distanceTo(cam.position));BODY.pose(m.o,dt,m.a[0],{hands:BODY.hands(m.o,wv)});
  if(m.a[4])for(let t=m.a[4];m.seen!==undefined&&m.seen<t;m.seen++)if(m.a[5]!==KNIFE)gunSound(m.a[5]||0,.25),TRC.theirs(m,s,m.seen+1);m.seen=m.a[4];
  if(net.role==='host'&&s.J)for(const k in s.J){const key=id+':j'+k,add=(+s.J[k]||0)-(net.applied[key]||0);if(add>0){net.applied[key]=+s.J[k];leech(+k,add)}}
  if(net.role==='host'&&s.D)for(const k in s.D){const key=id+':'+k,add=(+s.D[k]||0)-(net.applied[key]||0);if(add>0){net.applied[key]=+s.D[k];const f=foes.find(f=>f.id==k);if(f){soak(f,add);f.flash=.06;if(f.hp<=0){const w=s.Hw?+s.Hw[k]:-1,hd=s.Hh&&s.Hh[k]?1:0;f.kb=id;removeFoe(f);net.credit[id]=(net.credit[id]||0)+1;if(hd)net.hcredit[id]=(net.hcredit[id]||0)+1;feedKill(pname(id),f,w,hd,false,id)}}}}}
 if(net.role==='client'){const h=hostPeer();
  if(!h){if(net.mode==='ffa')return endMatch(ffaFinal());net.error='The host left the match.';return endMatch(null)}
  const s=h.presence;if(s.m===net.match&&net.mode!=='parkour')applyHost(s)}
 if(net.mode==='duel'||net.mode==='ffa'){duelT.length=0;for(const m of net.mates.values())if(m.alive&&!m.prot&&m.foe!==false)duelT.push(m)}
 if(net.mode==='ffa')kills=ffaScores().find(r=>r.me)?.k||0;
 sendT-=dt;if(sendT<=0){sendT=.05;
  const mine={p:[r2(P.p.x),r2(P.p.y),r2(P.p.z),Math.round((P.mantle?Math.atan2(-P.mantle.ix,-P.mantle.iz):P.roll&&P.wallFlip!==null?P.wallFlip:yaw)*100)/100],PG:PING.out,vw:[Math.round(pitch*100)/100,playing()&&held('aim')?1:0],...(me.lip?{ml:me.lip.map(v=>Math.round(v*100)/100)}:{ml:null}),a:[P.anim,P.mantle?Math.round(mantleProg(P.mantle)*100)/100:P.down?r1(1-P.down/TACKLE.down):P.roll?Math.round((1-P.roll/P.rollLen)*100)/100:P.slide?r1(1-P.slide/.75):0,poseSide(),shoulder,shotsFired,P.weapon],al:P.alive?1:0,kn:P.kn?1:0,RV:P.rev||0,tm:r1(matchTime),mm:net.match,c:cfg.character,sk:cfg.smgSkin||'',rk:cfg.rifleSkin||'',gs:cfg.gunSkins||'',yy:yyN,ac:Math.round(accuracy()),H:Math.ceil(P.hp),SH:BB.on?Math.ceil(P.shield):0,dn:myDn(),tr:TRC.out,...FOSSIL.pub()};
  if(net.role==='host'&&net.mode==='coop'||net.role==='host'&&net.mode==='survival')mine.KF=net.kfOut;if(net.mode==='duel'||net.mode==='ffa')mine.LH=net.lh;if(net.mode==='ffa'){mine.KB={...net.kbOut};mine.KW={...net.kwOut};if(net.rkOut)mine.RK=net.rkOut;if(net.gcOut)mine.GC=net.gcOut;if(net.role==='host')mine.el=r1((Date.now()-net.match)/1000)}if(net.mode==='duel'||net.mode==='ffa')Object.assign(mine,{sc:cfg.shieldCol,hp:Math.ceil(P.hp),sh:Math.ceil(P.shield),lv:P.lives,rn:net.rn,pr:P.prot>0?1:0,hh:r1(P.roll&&P.back?1.75:height()),X:{...net.pvp}});if(net.role==='host'&&net.rd)Object.assign(mine,{rd:net.rd});if(net.role==='host'&&net.bots.length)mine.BOTS=net.bots.map(b=>b.pres);if(net.mode==='ffa'||net.mode==='duel')KC.rec(myself()?.peer,mine,null);
  if(net.role==='client'){const live=new Set(foes.map(f=>f.id));for(const k in net.damage)if(!live.has(+k))delete net.damage[k];mine.D={...net.damage};mine.Hh={...net.headLast};mine.Hw={...net.wLast};for(const k in net.leech)if(!live.has(+k))delete net.leech[k];mine.J={...net.leech}}
  else Object.assign(mine,{bbs:BB.pub(),w:wave,rs:raiderStyle,F:foes.map(f=>f.boss?[f.id,r1(f.p.x),r1(f.p.y),r1(f.p.z),r1(f.face),1,f.anim,r1(f.prog),Math.ceil(f.hp),f.kind,f.evolved?1:0,Math.ceil(f.shield)]:f.hench?[f.id,r1(f.p.x),r1(f.p.y),r1(f.p.z),r1(f.face),2,f.anim,r1(f.prog),Math.ceil(f.hp),f.kind]:[f.id,r1(f.p.x),r1(f.p.y),r1(f.p.z),r1(f.face)]),bd:bossDone?1:0,B:shots.slice(-40).map(s=>[s.id,r1(s.m.position.x),r1(s.m.position.y),r1(s.m.position.z),r1(s.v.x),r1(s.v.y),r1(s.v.z),r1(s.dmg),s.own]),RX:net.rvx,CL:net.clutch||0,K:{...net.credit,[myself()?.peer]:kills},HK:{...net.hcredit,[myself()?.peer]:hkills},L:lassoLog.map(l=>[l.id,r1(l.from.x),r1(l.from.y),r1(l.from.z),Math.round(l.dir.x*1000)/1000,Math.round(l.dir.y*1000)/1000,Math.round(l.dir.z*1000)/1000,r1(l.turn),l.boss])});
  send(mine)}
if(net.role==='host'&&net.mode==='duel'){const o=[...net.mates].find(([,m])=>m),rdd=net.rd;
  if(o&&rdd){const[oid,m]=o,mine_=myself()?.peer,end=(w)=>{const K={[mine_]:rdd.w[0],[oid]:rdd.w[1]},win=w<0?null:w?oid:mine_;send({over:{win},K});endMatch({win,K})};
   if(m.gone)return end(0);
   if(rdd.ph==='fight'&&m.rn===rdd.n&&T-net.roundAt>1){const out=P.lives<=0,theirs=m.lv<=0;
    if(out||theirs){const w=out&&theirs?-1:out?1:0;if(w>=0)rdd.w[w]++;rdd.res=w;
     if(w>=0&&rdd.w[w]>=DUEL_WINS)return end(w);
     rdd.ph='break';net.breakAt=T+3.5;send({rd:rdd});duelSync(rdd)}}
   else if(rdd.ph==='break'&&T>net.breakAt){rdd.n++;rdd.ph='fight';net.roundAt=T;send({rd:rdd});duelSync(rdd)}}return}
 if(net.mode==='ffa'){if(net.role==='host'){const left=[...net.mates.values()].filter(m=>!m.gone),here=net.teams?left.some(m=>m.foe)?2:0:1+left.length;
   if(net.ggWin||(Date.now()-net.match)/1000>=FFA_TIME||here<2){const r=ffaFinal();send({over:{win:r.win,D:r.D,W:r.W},K:r.K});endMatch(r)}}return}
 if(net.role==='host'&&net.mode!=='parkour'){const alive=(P.alive?1:0)+[...net.mates.values()].filter(m=>m.alive).length;
  if(BB.on?BB.over:net.mode==='coop'?(alive===0||net.evoWin):alive<=1){const win=BB.on?BB.over.win:net.evoWin?true:net.mode==='survival'&&alive===1?(P.alive?myself()?.peer:[...net.mates].find(([,m])=>m.alive)[0]):null;
   const K={...net.credit,[myself()?.peer]:kills};send({over:{win},K,RX:net.rvx});endMatch({win,K,R:net.rvx})}}}
// round state comes from the host: a new round number resets everyone to fresh tiles; the break after a round protects whoever is left standing
function duelSync(rd){if(!rd||!Array.isArray(rd.w))return;if(rd.n!==net.rn){net.rn=rd.n;const sp=duelSpots(net.match+net.rn*7919),a=sp[net.slot],b=sp[1-net.slot];duelRound(a,b);for(const m of net.mates.values()){m.p.set(b.x,b.y,b.z);m.to.copy(m.p);m.alive=true;m.lastBars=2;m.lv=DUEL_LIVES;m.shield=duelSH();m.hp=duelHP()}}
 net.rd=rd;if(rd.ph==='break'&&P.alive)P.prot=Math.max(P.prot,9)}
function applyHost(s){if(net.mode==='ffa'&&s.el!==undefined){net.el0=+s.el||0;net.elAt=performance.now()}if(net.mode==='duel'&&s.rd)duelSync(s.rd);if(BB.on)BB.follow(s.bbs);wave=+s.w||0;raiderStyle=BOSSES[s.rs]?+s.rs:-1;const F=Array.isArray(s.F)?s.F:[],ids=new Set(F.map(a=>a[0]));
 for(const f of[...foes])if(!ids.has(f.id)){removeFoe(f);net.dead?.add(f.id)}
 bossDone=!!s.bd;for(const[id,x,y,z,face,boss,anim,prog,hp,kind,evolved,shield]of F){let f=foes.find(f=>f.id===id);if(!f)f=boss===2?makeHench(id,V().set(x,y,z),BOSSES[kind]?kind:0):makeFoe(id,V().set(x,y,z),boss,BOSSES[kind]?kind:0,!!evolved);f.to.set(x,y,z);f.face=face;if(boss){f.anim=anim;f.prog=prog;f.hp=hp;f.shield=+shield||0;if(f.kind===BANDIT){if(hp<f.max*.4)f.jacked=true;else if(hp>=f.max*.75)f.jacked=false}}}
 for(const[id,x,y,z,vx,vy,vz,dmg,own]of Array.isArray(s.B)?s.B:[])if(id>shotId){shotId=id;addShot(id,V().set(x,y,z),V().set(vx,vy,vz),dmg,own)}
 for(const[id,x,y,z,dx,dy,dz,turn,boss]of Array.isArray(s.L)?s.L:[])if(!(net.lassoSeen>=id)){net.lassoSeen=id;addLasso(id,V().set(x,y,z),V().set(dx,dy,dz),turn,boss)}
 const mine=myself()?.peer;if(s.K)net.K=s.K;if(s.K&&s.K[mine]!==undefined)kills=+s.K[mine];if(s.HK&&s.HK[mine]!==undefined)hkills=+s.HK[mine];if(s.CL)showClutch(s.CL);FOSSIL.follow(s);if(s.RX){net.rx=s.RX;if(s.RX.up)rezDone(s.RX.up);const u=+(s.RX.u&&s.RX.u[mine])||0;if(u>net.upSeen){net.upSeen=u;if(P.kn)getUp(null)}}
 if(s.over)endMatch({win:s.over.win,K:s.K,D:s.over.D,W:s.over.W,R:s.RX})}
function endMatch(result){if(state!=='play')return;KC.stop();
 if(net.mode==='ffa'){const rows=(net.party||[]).map((id,i)=>{const sc=ffaScores().find(r=>r.id===id)||{k:0,d:0},mine=id===myself()?.peer,m=net.mates.get(id);
   return{id,slot:i,me:mine,team:net.teams?net.teams[id]:undefined,name:nameOf(id,i,mine),k:result?.K?.[id]??sc.k,d:result?.D?.[id]??sc.d,acc:mine?accuracy():m?.acc||0,s:0,t:0,win:result?.W?result.W.includes(id):result?.win===id,gone:!!m?.gone}});
  const gg=net.msub==='gun'&&!net.teams;if(gg)rows.forEach(r=>r.lv=Math.min(LADDER.length,(net.gg&&net.gg[r.id]||0)+1));rows.sort((a,b)=>(gg?(b.win?1:0)-(a.win?1:0)||b.lv-a.lv:0)||b.k-a.k||a.d-b.d);rows.forEach((r,i)=>r.rank=i+1);net.match=0;const tdm=!!net.teams;finish(rows,tdm?'tdm':'ffa',result);if(tdm){net.teams=null;if(net.lobby)net.mode='tdm'}return}const me_=myself()?.peer,K=result?.K||{};
 const rows=(net.party||[]).map((id,i)=>{const m=net.mates.get(id),mine=id===me_,k=mine?(K[id]??kills):(+K[id]||0),t=mine?matchTime:m?.time||0;return{slot:i,me:mine,name:nameOf(id,i,mine),k,t,acc:mine?accuracy():m?.acc||0,s:score(k,t),win:result?.win===id||result?.win===true,rz:+result?.R?.z?.[id]||0,c1:+result?.R?.c1?.[id]||0,c2:+result?.R?.c2?.[id]||0,rb:+result?.R?.b?.[id]||0}});
 net.match=0;if(BB.on)return BB.finish(rows,result);finish(rows,net.mode,result)}
let shotsFired=0;

// the end screen of a duel: both press REMATCH and the host starts a fresh match
function rematchTick(){if(state!=='dead'||!net.lobby||net.mode!=='duel'||!net.ended)return;const e=$('rmstat');
 const them=peers().find(p=>!p.sameTab&&p.presence&&p.presence.t),theirs=!!them&&them.presence.rq===1;
 if(net.role==='host'&&net.rq&&theirs&&!busy&&!net.starting){net.starting=true;startNet(true).finally(()=>{net.starting=false})}
 if(e)e.textContent=!them?'The other player left the lobby.':net.rq&&!theirs?'Waiting for the other player to accept…':!net.rq&&theirs?'The other player wants a rematch.':net.rq?'Starting…':''}
function askRematch(){if(net.rq)return;net.rq=true;send({rq:1})}

// ---------- free for all ----------
// spread the start tiles: each next tile is the one farthest from those already taken (same result on every machine)
function ffaSpots(m,count){const spawnNodes=niches()||allSpots(),k=spawnNodes.length,out=[spawnNodes[(m%k+k)%k]],step=Math.max(1,k/500|0);
 while(out.length<count){let b=null,bd=-1;for(let j=0;j<k;j+=step){const q=spawnNodes[j];let d=1e9;for(const o of out)d=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z));if(d>bd){bd=d;b=q}}out.push(b)}return out}
// Team Deathmatch: two bases far apart, each side bunched round its own (the same on every machine)
function teamSpots(m,ids,teams){const k=spawnNodes.length;let A=null,B=null,bd=-1;for(let j=0;j<16&&bd<62;j++){const a=spawnNodes[((m+j*7919)%k+k)%k];for(const q of spawnNodes){const d=Math.hypot(q.x-a.x,q.z-a.z),v=d>75?150-d:d;if(v>bd){bd=v;A=a;B=q}}} // a start in the middle of a small map would put the bases close: try others
 const near=[A,B].map(c=>spawnNodes.map(q=>[Math.hypot(q.x-c.x,q.z-c.z)+Math.abs(q.y-c.y)*8,q]).sort((a,b)=>a[0]-b[0]).slice(0,120).map(e=>e[1])),used=[[],[]];
 return ids.map(id=>{const t=teams[id]?1:0,u=used[t];let b=near[t][0],s=-1;if(u.length)for(const q of near[t]){let d=1e9;for(const o of u)d=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z));d=Math.min(d,3.2);if(d>s+.01){s=d;b=q}}u.push(b);return b})}
// every player publishes KB (how many times he was eliminated by each other player); eliminations and deaths of everyone are sums of those, so each machine reaches the same table
function ffaRead(id,s){if(!s.KB)return;const c=net.kbSeen[id]||(net.kbSeen[id]={});for(const k in s.KB){const v=+s.KB[k]||0,old=c[k]||0;if(v>old){c[k]=v;for(let i=old;i<v;i++)ffaFeed(k,id,s.KW&&Array.isArray(s.KW[k])?[+s.KW[k][0]||0,s.KW[k][1]?1:0]:null)}}} // KW: what each of them killed him with, told by the one who died, so every screen agrees
// display names: the signed-in player's chosen name, else Player N. Names come from other players' presence, so they are cut down to plain letters, digits and a few marks before anything shows them.
const cleanDn=s=>String(s||'').replace(/[^A-Za-z0-9 _.\-]/g,'').trim().slice(0,16);
const myDn=()=>{try{const u=typeof ACCT!=='undefined'&&ACCT.user;return u?cleanDn(u.dn):cleanDn(cfg.guestName)}catch(e){return''}};
const dnOf=id=>id===myself()?.peer?myDn():cleanDn(peers().find(p=>p.peer===id)?.presence?.dn);
const nameOf=(id,i,you)=>(dnOf(id)||'Player '+(i+1))+(you&&id===myself()?.peer?' (you)':'');
const pname=id=>id===myself()?.peer?'You':id==='_'?'Own rocket':dnOf(id)||'Player '+((net.party||[]).indexOf(id)+1);
// name tag over a head, always on: white for teammates (seen through walls), red for enemies (whenever nothing solid is in between, at any distance). TAG_WALLS=true shows enemies through walls too
const TAG_WALLS=false;
function tagStep(m,id){let t=m.tag;const nm=dnOf(id)||'Player '+(Math.max(0,(net.party||[]).indexOf(id))+1);
 if(!t){const cv=document.createElement('canvas');cv.width=256;cv.height=56;const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));sp.renderOrder=20;scene.add(sp);t=m.tag={sp,cv,tex,nm:''}}
 if(t.nm!==nm+!!m.foe){t.nm=nm+!!m.foe;const g=t.cv.getContext('2d');g.clearRect(0,0,256,56);g.font='700 30px "Black Ops One",Anton,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='rgba(12,8,5,.9)';g.strokeText(nm,128,29);g.fillStyle=m.foe?'#ff4438':'#ffffff';g.fillText(nm,128,29);t.tex.needsUpdate=true}
 let vis=!m.gone&&m.o.g.visible&&state==='play';const tm=!m.foe||TAG_WALLS;t.sp.material.depthTest=!tm;
 if(vis&&!tm){const hx=m.p.x,hy=m.p.y+(m.kn?.9:1.9),hz=m.p.z,dx=hx-cam.position.x,dy=hy-cam.position.y,dz=hz-cam.position.z,L=Math.hypot(dx,dy,dz)||1;t._d=t._d||V();t._d.set(dx/L,dy/L,dz/L);vis=rayWorld(cam.position,t._d,L)>=L-.5}
 t.sp.visible=vis;if(!vis)return;
 const d=cam.position.distanceTo(m.p),s=Math.min(5.5,Math.max(.5,d*.045));t.sp.position.set(m.p.x,m.p.y+(m.kn?1.15:2.4),m.p.z);t.sp.scale.set(s*.5*256/56,s*.5,1)}
// kill feed: who, with what, headshot or not. Duel/Free For All kills read the killer's last hit on that victim; co-op kills come from the host.
function ggFeed(k,v,lh){if(ffaSub()!=='gun'||k==='_'||k===v)return;const g=net.gg||(net.gg={}),fin=LADDER.length-1,knife=!!lh&&lh[0]===KNIFE,me_=myself()?.peer;
 if((g[k]||0)>=fin){if(knife&&!net.ggWin)net.ggWin=k}else{g[k]=(g[k]||0)+1;if(k===me_)ggApply()}
 if(knife&&(g[v]||0)>0){g[v]--}}
function ffaFeed(killer,victim,kw){const me_=myself()?.peer;let lh=(killer===me_?net.lh:net.lhSeen&&net.lhSeen[killer])?.[victim];if(kw)lh=kw;if(killer==='_')lh=[ROCKET,0];ggFeed(killer,victim,lh);ANN.kill(killer,victim,killer===me_);
 if(victim===me_)streakReset();else if(killer===me_){if(!(lh&&lh[0]===ROCKET))streakUp();chamberKill()}else if(net.role==='host'){const b=net.bots.find(b=>b.id===killer);if(b)b.ammo=1}feedAdd(pname(killer),pname(victim),lh?lh[0]:-1,lh&&lh[1],killer===me_,victim===me_)}
function kfPush(k,label,w,h){(net.kfOut||(net.kfOut=[])).push([++net.kfSeq,k,label,w,h?1:0]);if(net.kfOut.length>8)net.kfOut.shift()}
function kfRead(list){const me_=myself()?.peer;for(const e of list){if(e[0]<=net.kfSeen)continue;net.kfSeen=e[0];feedAdd(e[1]===me_?'You':pname(e[1]),e[2],e[3],e[4],e[1]===me_,false)}}
function ffaScores(){const me_=myself()?.peer,rows=(net.party||[]).map((id,i)=>{let k=0,d=0;for(const v in net.kbSeen||{}){const c=net.kbSeen[v];if(c&&c[id])k+=c[id]}for(const q in(net.kbSeen||{})[id]||{})d+=net.kbSeen[id][q];const m=net.mates.get(id);
  return{id,slot:i,name:dnOf(id)||'Player '+(i+1),k,d,me:id===me_,alive:id===me_?P.alive:!!m?.alive,gone:!!m?.gone}});
 return rows.sort((a,b)=>b.k-a.k||a.d-b.d||a.slot-b.slot)}
const teamScore=(t,rows)=>(rows||ffaScores()).reduce((a,r)=>a+(net.teams&&net.teams[r.id]===t?r.k:0),0);
function ffaFinal(){const rows=ffaScores(),K={},D={};rows.forEach(r=>{K[r.id]=r.k;D[r.id]=r.d});
 if(net.teams){const a=teamScore(0,rows),b=teamScore(1,rows),w=a===b?-1:a>b?0:1;return{win:null,W:w<0?[]:rows.filter(r=>net.teams[r.id]===w).map(r=>r.id),K,D}}
 if(ffaSub()==='gun'){const L=id=>net.gg&&net.gg[id]||0,o=[...rows].sort((a,b)=>L(b.id)-L(a.id)||b.k-a.k||a.d-b.d),t=o[0],tie=o[1]&&L(o[1].id)===L(t.id)&&o[1].k===t.k&&o[1].d===t.d,w=net.ggWin||(t&&!tie?t.id:null);return{win:w,W:w?[w]:[],K,D}}const top=rows[0],W=top?rows.filter(r=>r.k===top.k&&r.d===top.d).map(r=>r.id):[];return{win:W.length===1?W[0]:null,W,K,D}}
