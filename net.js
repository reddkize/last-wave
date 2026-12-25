// Lobbies run on the page's live room. Everything travels as "presence": absolute state, safe if a message drops.
// The host simulates the raiders; each player owns their own movement, health and hits.
const net={role:null,code:'',lobby:null,match:0,mode:'coop',mates:new Map(),damage:{},applied:{},credit:{},leech:{},error:'',
 report(id,n){this.damage[id]=(this.damage[id]||0)+n}};
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',MODES={coop:'Cooperative',survival:'Survival',duel:'Duel'},cap=mode=>mode==='duel'?2:3;
const r1=v=>Math.round(v*10)/10;
let roomApi;
async function getRoom(){if(roomApi===undefined){try{roomApi=window.claude?.use?await window.claude.use('room'):window.P2P||null}catch(e){roomApi=null}}return roomApi}
const send=patch=>{if(net.lobby)net.lobby.presence(patch).catch(()=>{})};
const peers=()=>net.lobby?net.lobby.peers():[];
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
  if(members().length>=cap(hostPeer().presence.mode)){await leaveLobby();throw new Error(`That lobby is full (${cap(hostPeer().presence.mode)} players).`)}
  net.role='client';send({t:Date.now()})}
 lobby.onPeers(()=>lobbyChanged(),()=>{net.error='The connection to the lobby was lost.';leaveLobby().then(()=>show('main'))})}
const createLobby=()=>enter([...Array(4)].map(()=>ABC[Math.random()*ABC.length|0]).join(''),true);
async function leaveLobby(){const l=net.lobby;net.lobby=null;net.role=null;net.match=0;clearMates();if(l)try{await l.leave()}catch(e){}}
function clearMates(){for(const m of net.mates.values())scene.remove(m.o.g);net.mates.clear()}
function lobbyChanged(){if(net.role==='client'&&hostPeer()?.presence.map==='ciao')fetchCiao().catch(()=>{});if(state!=='play'&&(screen_==='lobby'))show('lobby')}
function setPublic(on){net.pub=on;if(net.lobby&&net.lobby.setPublic)net.lobby.setPublic(on);show('lobby')}
function setMode(m){if(m==='duel'&&members().length>2){net.error='A duel is two players. Wait until only two are in the lobby.';return show('lobby')}net.error='';net.mode=m;send({mode:m});show('lobby')}
// the host's map: guests fetch it while still in the lobby, so the match starts at once
async function hostMap(id){cfg.map=id;saveCfg();send({map:id});await pickMap(id)}
async function startNet(){let list=members().slice(0,cap(net.mode));if(list.length<2||busy)return;if(net.mode==='duel'&&members().length!==2){net.error='A duel is exactly two players.';return show('lobby')}if(!await pickMap(cfg.map))return;list=members().slice(0,cap(net.mode));if(list.length<2||net.match)return;
 const m=Date.now(),col=Math.random()<.5?0:1,ids=list.map(p=>p.peer);
 send({m,col,party:ids,mode:net.mode,map:mapId,over:null,F:[],B:[],K:{},w:0,rd:null,rq:0});beginMatch(m,col,ids,net.mode)}
function beginMatch(m,col,ids,mode){evoMode=false;evoTier='normal';net.waveSeen=0;clearMates();Object.assign(net,{match:m,mode,party:ids,damage:{},applied:{},credit:{},leech:{},pvp:{},lassoSeen:0,over:null});
 party=ids.length;duelT.length=0;bandana=col?0x2f7bff:0xff2a3a;const slot=Math.max(0,ids.indexOf(myself()?.peer));
 if(mode!=='duel')for(let i=7;i>=-1;i--)RAIDERS.warm(i,bandana,i<0);const duelAt=mode==='duel'?duelSpots(m):null,at=i=>duelAt?V().set(duelAt[i].x,duelAt[i].y,duelAt[i].z):startAt((i-(party-1)/2)*3),p0=at(slot);resetMatch(p0);
 if(duelAt){Object.assign(P,{hp:DUEL_HP,shield:DUEL_SHIELD,lives:DUEL_LIVES,prot:3,respawn:0});net.slot=slot;net.rn=1;net.rd={n:1,ph:'fight',w:[0,0],res:-2};net.roundAt=T;net.rq=false;net.ended=false;const o=at(1-slot);yaw=Math.atan2(-(o.x-p0.x),-(o.z-p0.z));lastYaw=yaw}ids.forEach((id,i)=>{if(i!==slot)net.mates.set(id,{slot:i,o:mateModel(i,'potsticker'),p:at(i),to:V(),name:'Player '+(i+1),alive:true,time:0,a:[0,0,0,0,1],yaw:0,fresh:true,id,duel:mode==='duel',boss:mode==='duel',hp:DUEL_HP,max:DUEL_HP,shield:DUEL_SHIELD,smax:DUEL_SHIELD,lv:DUEL_LIVES,rn:1,hy:1,lastBars:2})});
 foeId=shotId=pending=0;send({rq:0,mm:m,p:[r1(p0.x),r1(p0.y),r1(p0.z),0],al:1,tm:0,D:{}});play()}
// two tiles about 45 m apart, the same on both machines (chosen from the match number)
function duelSpots(m){const k=spawnNodes.length,a=spawnNodes[(m%k+k)%k];let b=a,bd=1e9;for(const q of spawnNodes){const d=Math.abs(Math.hypot(q.x-a.x,q.z-a.z)-45);if(d<bd){bd=d;b=q}}return[a,b]}
net.hitMate=(m,n)=>{net.pvp[m.id]=(net.pvp[m.id]||0)+n};
const mateModel=(i,who)=>soldier([0x5f8799,0x7a5f99,0x5f9970][i],0xffb340,[0x22e6ff,0xff2bd6,0xb6ff3b][i],undefined,who);

let sendT=0;
function syncNet(dt){if(!net.lobby||!net.match||state!=='play')return;stepDuel(dt);
 if(net.mode==='coop'&&wave>(net.waveSeen||0)){net.waveSeen=wave;if(!P.alive)reviveMe()}
 const all=peers();
 for(const[id,m]of net.mates){const q=all.find(p=>p.peer===id),s=q?.presence;
  if(!q){m.alive=false;m.gone=true;m.o.g.visible=false;continue}
  if(s.mm!==net.match)continue;
  if(Array.isArray(s.p)){m.to.set(+s.p[0]||0,+s.p[1]||0,+s.p[2]||0);m.yaw=+s.p[3]||0;if(m.fresh){m.p.copy(m.to);m.fresh=false}}
  const who=SKINS.names[s.c]?s.c:'potsticker';if(who!==m.o.char){scene.remove(m.o.g);m.o=mateModel(m.slot,who)}
  const was=m.alive;m.alive=!!s.al;m.time=+s.tm||0;
  if(m.duel){m.hp=+s.hp||0;m.rn=+s.rn||0;m.shield=+s.sh||0;m.lv=s.lv===undefined?DUEL_LIVES:+s.lv;m.prot=!!s.pr;m.hy=Math.max(.4,((+s.hh||2.1)+.1)/2.2);
   const nb=shieldBarsOf(m.shield,m.smax);if(m.alive&&nb<m.lastBars)for(let i=0,k=m.lastBars-nb;i<k;i++){const last=nb===0&&i===k-1;setTimeout(()=>{shieldBreak(last);breakFx(m,last)},210*i)}m.lastBars=nb;
   if(was&&!m.alive)for(let i=0;i<4;i++)burst(V().set(m.p.x+(Math.random()-.5),m.p.y+.6+i*.4,m.p.z+(Math.random()-.5)));
   const dealt=+(s.X&&s.X[myself()?.peer])||0,add=dealt-(net.applied['x'+id]||0);if(add>0){net.applied['x'+id]=dealt;duelDamage(add,id)}
   kills=net.rd?.w?net.rd.w[net.slot]||0:0}m.acc=Math.max(0,Math.min(100,+s.ac||0));if(Array.isArray(s.a))m.a=s.a;
  const moved=m.p.distanceTo(m.to);m.p.lerp(m.to,1-Math.exp(-16*dt));m.o.g.position.copy(m.p);m.o.g.rotation.y=m.yaw;m.o.g.visible=m.alive&&!(m.prot&&Math.floor(T*10)%2);
  m.o.knife=m.a[5]===KNIFE&&m.a[0]!==7;m.o.strike=m.o.knife&&m.stab>0?Math.max(.01,1-m.stab/MELEE.time):0;
  showWeapon(m.o,m.a[5]||0);animate(m.o,m.a[0],m.a[1],moved>.05?Math.min(12,moved*12):0,m.a[2],m.a[3],dt);if(m.o.extend>.03&&!m.o.rig)RIG.setup(m.o);if(m.o.rig)RIG.step(m.o,dt,m.a[5]||0);
  if(m.shots0!==m.a[4]){if(m.shots0!==undefined&&m.a[5]===KNIFE)m.stab=MELEE.time;m.shots0=m.a[4]}m.stab=Math.max(0,(m.stab||0)-dt);detail(m.o,m.p.distanceTo(cam.position));BODY.pose(m.o,dt,m.a[0],{hands:BODY.hands(m.o,m.a[5]||0)});
  if(m.a[4])for(let t=m.a[4];m.seen!==undefined&&m.seen<t;m.seen++)if(m.a[5]!==KNIFE)gunSound(m.a[5]||0,.25),tracer(V().set(m.p.x,m.p.y+1.6,m.p.z),V().set(m.p.x-Math.sin(m.yaw)*30,m.p.y+1.6,m.p.z-Math.cos(m.yaw)*30));m.seen=m.a[4];
  if(net.role==='host'&&s.J)for(const k in s.J){const key=id+':j'+k,add=(+s.J[k]||0)-(net.applied[key]||0);if(add>0){net.applied[key]=+s.J[k];leech(+k,add)}}
  if(net.role==='host'&&s.D)for(const k in s.D){const key=id+':'+k,add=(+s.D[k]||0)-(net.applied[key]||0);if(add>0){net.applied[key]=+s.D[k];const f=foes.find(f=>f.id==k);if(f){soak(f,add);f.flash=.06;if(f.hp<=0){removeFoe(f);net.credit[id]=(net.credit[id]||0)+1}}}}}
 if(net.role==='client'){const h=hostPeer();
  if(!h){net.error='The host left the match.';return endMatch(null)}
  const s=h.presence;if(s.m===net.match)applyHost(s)}
 if(net.mode==='duel'){duelT.length=0;for(const m of net.mates.values())if(m.alive&&!m.prot)duelT.push(m)}
 sendT-=dt;if(sendT<=0){sendT=.05;
  const mine={p:[r1(P.p.x),r1(P.p.y),r1(P.p.z),Math.round(yaw*100)/100],a:[P.anim,P.down?r1(1-P.down/TACKLE.down):P.roll?r1(1-P.roll/P.rollLen):P.slide?r1(1-P.slide/.75):0,P.anim===9?P.slideSide:P.flip,shoulder,shotsFired,P.weapon],al:P.alive?1:0,tm:r1(matchTime),mm:net.match,c:cfg.character,ac:Math.round(accuracy())};
  if(net.mode==='duel')Object.assign(mine,{hp:Math.ceil(P.hp),sh:Math.ceil(P.shield),lv:P.lives,rn:net.rn,pr:P.prot>0?1:0,hh:r1(height()),X:{...net.pvp}});if(net.role==='host'&&net.rd)Object.assign(mine,{rd:net.rd});
  if(net.role==='client'){const live=new Set(foes.map(f=>f.id));for(const k in net.damage)if(!live.has(+k))delete net.damage[k];mine.D={...net.damage};for(const k in net.leech)if(!live.has(+k))delete net.leech[k];mine.J={...net.leech}}
  else Object.assign(mine,{w:wave,rs:raiderStyle,F:foes.map(f=>f.boss?[f.id,r1(f.p.x),r1(f.p.y),r1(f.p.z),r1(f.face),1,f.anim,r1(f.prog),Math.ceil(f.hp),f.kind,f.evolved?1:0,Math.ceil(f.shield)]:[f.id,r1(f.p.x),r1(f.p.y),r1(f.p.z),r1(f.face)]),bd:bossDone?1:0,B:shots.slice(-40).map(s=>[s.id,r1(s.m.position.x),r1(s.m.position.y),r1(s.m.position.z),r1(s.v.x),r1(s.v.y),r1(s.v.z),r1(s.dmg),s.own]),K:{...net.credit,[myself()?.peer]:kills},L:lassoLog.map(l=>[l.id,r1(l.from.x),r1(l.from.y),r1(l.from.z),Math.round(l.dir.x*1000)/1000,Math.round(l.dir.y*1000)/1000,Math.round(l.dir.z*1000)/1000,r1(l.turn),l.boss])});
  send(mine)}
if(net.role==='host'&&net.mode==='duel'){const o=[...net.mates].find(([,m])=>m),rdd=net.rd;
  if(o&&rdd){const[oid,m]=o,mine_=myself()?.peer,end=(w)=>{const K={[mine_]:rdd.w[0],[oid]:rdd.w[1]},win=w<0?null:w?oid:mine_;send({over:{win},K});endMatch({win,K})};
   if(m.gone)return end(0);
   if(rdd.ph==='fight'&&m.rn===rdd.n&&T-net.roundAt>1){const out=P.lives<=0,theirs=m.lv<=0;
    if(out||theirs){const w=out&&theirs?-1:out?1:0;if(w>=0)rdd.w[w]++;rdd.res=w;
     if(w>=0&&rdd.w[w]>=DUEL_WINS)return end(w);
     rdd.ph='break';net.breakAt=T+3.2;send({rd:rdd});duelSync(rdd)}}
   else if(rdd.ph==='break'&&T>net.breakAt){rdd.n++;rdd.ph='fight';net.roundAt=T;send({rd:rdd});duelSync(rdd)}}return}
 if(net.role==='host'){const alive=(P.alive?1:0)+[...net.mates.values()].filter(m=>m.alive).length;
  if(net.mode==='coop'?alive===0:alive<=1){const win=net.mode==='survival'&&alive===1?(P.alive?myself()?.peer:[...net.mates].find(([,m])=>m.alive)[0]):null;
   const K={...net.credit,[myself()?.peer]:kills};send({over:{win},K});endMatch({win,K})}}}
// round state comes from the host: a new round number resets everyone to fresh tiles; the break after a round protects whoever is left standing
function duelSync(rd){if(!rd||!Array.isArray(rd.w))return;if(rd.n!==net.rn){net.rn=rd.n;const sp=duelSpots(net.match+net.rn*7919),a=sp[net.slot],b=sp[1-net.slot];duelRound(a,b);for(const m of net.mates.values()){m.p.set(b.x,b.y,b.z);m.to.copy(m.p);m.alive=true;m.lastBars=2;m.lv=DUEL_LIVES;m.shield=DUEL_SHIELD;m.hp=DUEL_HP}}
 net.rd=rd;if(rd.ph==='break'&&P.alive)P.prot=Math.max(P.prot,9)}
function applyHost(s){if(net.mode==='duel'&&s.rd)duelSync(s.rd);wave=+s.w||0;raiderStyle=BOSSES[s.rs]?+s.rs:-1;const F=Array.isArray(s.F)?s.F:[],ids=new Set(F.map(a=>a[0]));
 for(const f of[...foes])if(!ids.has(f.id)){removeFoe(f);net.dead?.add(f.id)}
 bossDone=!!s.bd;for(const[id,x,y,z,face,boss,anim,prog,hp,kind,evolved,shield]of F){let f=foes.find(f=>f.id===id);if(!f)f=makeFoe(id,V().set(x,y,z),boss,BOSSES[kind]?kind:0,!!evolved);f.to.set(x,y,z);f.face=face;if(boss){f.anim=anim;f.prog=prog;f.hp=hp;f.shield=+shield||0;if(f.kind===BANDIT){if(hp<f.max*.4)f.jacked=true;else if(hp>=f.max*.75)f.jacked=false}}}
 for(const[id,x,y,z,vx,vy,vz,dmg,own]of Array.isArray(s.B)?s.B:[])if(id>shotId){shotId=id;addShot(id,V().set(x,y,z),V().set(vx,vy,vz),dmg,own)}
 for(const[id,x,y,z,dx,dy,dz,turn,boss]of Array.isArray(s.L)?s.L:[])if(!(net.lassoSeen>=id)){net.lassoSeen=id;addLasso(id,V().set(x,y,z),V().set(dx,dy,dz),turn,boss)}
 const mine=myself()?.peer;if(s.K&&s.K[mine]!==undefined)kills=+s.K[mine];
 if(s.over)endMatch({win:s.over.win,K:s.K})}
function endMatch(result){if(state!=='play')return;const me_=myself()?.peer,K=result?.K||{};
 const rows=(net.party||[]).map((id,i)=>{const m=net.mates.get(id),mine=id===me_,k=mine?(K[id]??kills):(+K[id]||0),t=mine?matchTime:m?.time||0;return{name:'Player '+(i+1)+(mine?' (you)':''),k,t,acc:mine?accuracy():m?.acc||0,s:score(k,t),win:result?.win===id}});
 net.match=0;finish(rows,net.mode,result)}
let shotsFired=0;

// the end screen of a duel: both press REMATCH and the host starts a fresh match
function rematchTick(){if(state!=='dead'||!net.lobby||net.mode!=='duel'||!net.ended)return;const e=$('rmstat');
 const them=peers().find(p=>!p.sameTab&&p.presence&&p.presence.t),theirs=!!them&&them.presence.rq===1;
 if(net.role==='host'&&net.rq&&theirs&&!busy&&!net.starting){net.starting=true;startNet().finally(()=>{net.starting=false})}
 if(e)e.textContent=!them?'The other player left the lobby.':net.rq&&!theirs?'Waiting for the other player to accept…':!net.rq&&theirs?'The other player wants a rematch.':net.rq?'Starting…':''}
function askRematch(){if(net.rq)return;net.rq=true;send({rq:1})}
