// ---------- lobby bots (Free For All) ----------
// The host adds up to 7. Each bot lives on the host's machine and is published as one more player: the host's presence carries a full
// presence record for every bot (BOTS), and peers() adds them to the list, so everyone's existing code sees a normal opponent.
// Humans hit a bot like any player: the damage they report in X[botId] is applied here. The bot hits humans by adding to its own X[humanId],
// which each victim already reads. A bot lands 34% of its shots (was 40%).
const BOT_MAX=7,BOT_ACC=.34;
// The difficulty slider (0 to 100%, 50% is the bots as they were): how often it hits, how long between bursts, how quickly it reacts to someone new, how fast it moves.
// Each bot keeps the setting it was added with
const botSkill=d=>{const v=Math.max(0,Math.min(1,d)),L=(a,b,c)=>v<.5?a+(b-a)*v*2:b+(c-b)*(v*2-1);return{acc:L(.1,BOT_ACC,.62),wait:L(2.2,1,.5),react:L(.9,.12,0),pace:L(.82,1,1.12),head:L(.04,.12,.22)}};
net.bots=[];
function botPeers(){const L=net.lobby?net.lobby.peers():[];
 if(net.role==='host')return net.bots.map(b=>({peer:b.id,sameTab:false,bot:true,presence:b.pres}));
 const h=L.find(p=>p.presence&&p.presence.h),B=h&&h.presence.BOTS;
 return Array.isArray(B)?B.filter(b=>b&&typeof b.id==='string'&&b.id.startsWith('bot:')).slice(0,BOT_MAX).map(b=>({peer:b.id,sameTab:false,bot:true,presence:b})):[]}
const botRoom=()=>net.role==='host'&&pvpBots(hostPeer()?.presence.mode||net.mode)&&!net.match;
function botCharacters(){const k=['potsticker','robo','nomad','redskies','pj','pjB','pjC','skyshred','skyshredB','skyshredH','tallboy'].filter(c=>SKINS.names[c]);return k}
// where a bot's round ends up, so everyone draws the same line: on you when it lands, past you into the wall when it does not
function botTrace(b,t,lands,head){const o=botEye(b.p).clone(),e=new THREE.Vector3(t.p.x,t.p.y+(head?1.85:1.2),t.p.z);if(!lands){e.x+=(Math.random()<.5?-1:1)*(.55+Math.random()*.6);e.y+=(Math.random()-.4)*.9;const d=e.sub(o).normalize();e.copy(o).addScaledVector(d,rayWorld(o,d,90))}return[[b.shots,0,lands?head?2:1:0,...e.toArray().map(v=>Math.round(v*100)/100)]]}
function botNew(team){const used=new Set(net.bots.map(b=>b.id));let n=1;while(used.has('bot:'+n))n++;const id='bot:'+n,cs=botCharacters(),df=Math.max(0,Math.min(1,cfg.botDiff===undefined?.5:+cfg.botDiff)),b={id,n,df,sk:botSkill(df),p:V(),yaw:0,vy:0,alive:true,hp:duelHP(),sh:duelSH(),prot:0,respawn:0,cool:0,burst:0,side:1,turnT:0,shots:0,applied:{},tm:0,pace:.92+Math.random()*.2,range:7+Math.random()*6,stuck:0,
  pres:{id,df:Math.round(df*100),...(team===undefined?{}:{tq:team}),vw:[0,0],t:Date.now()+n,dn:'Bot '+n,c:cs[Math.random()*cs.length|0],sk:'',rk:'',mm:0,p:[0,0,0,0],a:[0,0,0,1,0,0],al:1,kn:0,tm:0,ac:50,H:duelHP(),sc:'cyan',hp:duelHP(),sh:duelSH(),lv:1,rn:1,pr:0,hh:2.1,X:{},KB:{},KW:{},LH:{}}};return b}
function botEdit(what){if(!botRoom())return;
 const mode=net.mode;if(what==='add'||what==='add0'||what==='add1'){const real=members().filter(p=>!p.bot).length;if(net.bots.length>=BOT_MAX||real+net.bots.length>=cap(mode)){net.error='The lobby is full.';return show('lobby')}const tm=what==='add'?undefined:+what[3];if(tm!==undefined&&Object.values(teamsOf(members())).filter(q=>q===tm).length>=TEAM_MAX){net.error='That team is full.';return show('lobby')}net.bots.push(botNew(tm))}
 else if(what.startsWith('x:')){const i=net.bots.findIndex(b=>b.id===what.slice(2));if(i>=0)net.bots.splice(i,1)}
 else if(what==='del')net.bots.pop();else if(what==='clear')net.bots.length=0;
 net.error='';botPublish();show('lobby')}
function botPublish(){if(net.role==='host')send({BOTS:net.bots.map(b=>b.pres)})}
// a real player arrived (or the mode changed): bots make room, newest first
function botTrim(){if(net.role!=='host'||net.match)return;const mode=hostPeer()?.presence.mode||net.mode,real=members().filter(p=>!p.bot).length;let ch=false;
 if(!pvpBots(mode)&&net.bots.length){net.bots.length=0;ch=true}
 while(net.bots.length&&real+net.bots.length>cap(mode)){net.bots.pop();ch=true}
 if(ch){botPublish();if(screen_==='lobby')show('lobby')}}
const botHere=()=>peers().some(p=>p.bot);
// ----- match -----
function botsBegin(m,ids,spots){if(net.role!=='host')return;for(const b of net.bots){b.ammo=1;const i=ids.indexOf(b.id),at=spots&&spots[Math.max(0,i)];if(at)b.p.set(at.x,at.y,at.z);b.vx=b.vz=0;b.dy=undefined;b.eyeOn=null;b.keep=0;b.roam=undefined;Object.assign(b,{alive:true,hp:duelHP(),sh:duelSH(),prot:3,respawn:0,see:0,cool:1,burst:0,vy:0,shots:0,applied:{},tm:0});
  Object.assign(b.pres,{mm:m,X:{},KB:{},KW:{},LH:{},a:[0,0,0,1,0,botGun(b)],al:1,hp:duelHP(),sh:duelSH(),H:duelHP(),pr:1})}}
// what a bot carries follows the game style, like everyone else: the sniper in Snipers Only, the revolver in One in the Chamber (the knife once its one bullet is spent), its own step of the ladder in Gun Game, otherwise the rifle
const botGun=b=>{const s=ffaSub();return s==='sniper'?SNIPER:s==='chamber'?b.ammo?1:KNIFE:s==='gun'?LADDER[Math.min(LADDER.length-1,net.gg&&net.gg[b.id]||0)]:0};
// how it uses each gun: distance it likes, furthest shot, rounds per burst (at least, plus up to)
const BOT_USE={0:[0,60,4,5],1:[2,45,1,0],2:[-99,2.3,1,0],3:[-3,32,6,8],4:[-4,22,1,0],5:[14,60,1,0]};
const botEye=(p,h=1.7)=>V().set(p.x,p.y+h,p.z);
function botTargets(me_){const L=[],ok=id=>!net.teams||net.teams[id]!==net.teams[me_.id];
 if(P.alive&&P.prot<=0&&ok(myself()?.peer))L.push({id:myself()?.peer,p:P.p,human:true});
 for(const[id,m]of net.mates)if(!String(id).startsWith('bot:')&&m.alive&&!m.prot&&!m.gone&&ok(id))L.push({id,p:m.p,human:true});
 for(const b of net.bots)if(b!==me_&&b.alive&&b.prot<=0&&ok(b.id))L.push({id:b.id,p:b.p,bot:b});
 return L}
function botHurt(b,n,by,head,w){if(!b.alive||b.prot>0||!(n>0))return;const s=Math.min(b.sh,n);b.sh-=s;b.hp-=n-s;
 if(b.hp<=0){b.hp=0;b.sh=0;b.alive=false;b.respawn=FFA_RESPAWN;b.pres.al=0;if(by){const h=w!==undefined?[w,head?1:0]:(by===myself()?.peer?net.lh:peers().find(p=>p.peer===by)?.presence?.LH)?.[b.id];if(h)b.pres.KW[by]=h;b.pres.KB[by]=(b.pres.KB[by]||0)+1}}}
// everyone standing on one team, players and bots
const everyoneOf=t=>{const L=[];if(P.alive&&myTeam()===t)L.push(P.p);for(const[id,m]of net.mates)if(!String(id).startsWith('bot:')&&m.alive&&!m.gone&&net.teams[id]===t)L.push(m.p);for(const b of net.bots)if(b.alive&&net.teams[b.id]===t)L.push(b.p);return L.map(p=>({x:p.x,y:p.y,z:p.z}))};
// the tile it stands on. In a corner too tight to have a tile of its own, nodeAt can answer with one behind the wall, and the bot leaned on that wall for seconds:
// take the nearest one it can walk to in a straight line
function botNode(p){const own=nodeAt(p);if(own&&own.i===Math.floor(p.x+NAVX)&&own.j===Math.floor(p.z+NAVZ))return own;
 const i=Math.floor(p.x+NAVX),j=Math.floor(p.z+NAVZ),L=[];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(const n of cellAt(i+a,j+c))if(n.y<=p.y+(n.hill?1:.5)&&n.y>p.y-1.2&&p.y<n.top)L.push([Math.hypot(n.x-p.x,n.z-p.z),n]);
 L.sort((a,b)=>a[0]-b[0]);for(const[,n]of L.slice(0,5))if(canWalk(p,n))return n;return own}
// tries the walk with the same rules bodies move by: straight there, up steps and slopes, not through anything
const cwP={p:V()};function canWalk(p,n){const f=cwP;f.p.copy(p);for(let k=0;k<16;k++){const x=n.x-f.p.x,z=n.z-f.p.z,l=Math.hypot(x,z);if(l<.16)return Math.abs(f.p.y-n.y)<.6;const s=Math.min(.2,l);if(move(f,x/l*s,z/l*s,.4,2.1)&&k>8)return false;f.p.y=Math.max(floorAt(f.p,.4),f.p.y-.2)}return false}
// the next tile on the way. Off the tiles, or caught on something: first to the middle of the tile it belongs to (always clear), and if that keeps failing, to any neighbour of it
function botWay(b,D,dt){const n=b.via>0?null:nodeAt(b.p);if(!(b.via>0)&&!(n&&n.i===Math.floor(b.p.x+NAVX)&&n.j===Math.floor(b.p.z+NAVZ))){b.via=.6;b.at=null}
 if(b.via>0){b.via-=dt;if(!b.at){const n=botNode(b.p);b.at=n;if(n&&b.tries>1){const L=[];for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])for(const m of cellAt(n.i+x,n.j+z))if(walkable(n,m)&&canWalk(b.p,m))L.push(m);if(L.length)b.at=L[Math.random()*L.length|0];if(b.tries>3)b.tries=0}}
  if(b.at&&Math.hypot(b.at.x-b.p.x,b.at.z-b.p.z)>.15)return b.at;b.via=0}
 b.at=null;b.tries=Math.max(0,(b.tries||0)-dt*.4);return nextStep({p:b.p},D)}
function botsStep(dt){if(net.role!=='host'||net.mode!=='ffa'||!net.match||!net.bots.length)return;
 const humans=[];if(P.alive)humans.push(P.p);for(const[id,m]of net.mates)if(!String(id).startsWith('bot:')&&m.alive&&!m.gone)humans.push(m.p);
 net.botFlow=(net.botFlow||0)-dt;if(net.botFlow<=0){net.botFlow=.35;if(net.teams)for(const t of[0,1]){const L=everyoneOf(1-t);if(L.length)flow(L,'d'+t)}else if(humans.length)flow(humans.map(p=>({x:p.x,y:p.y,z:p.z})));else{
   // every human is down: head for a place picked at random, a new one every 5 s. (They used to walk straight on and run on the spot against the first wall, in full view of whoever was waiting to respawn)
   if(!net.botGoal||(net.botGoalT=(net.botGoalT||0)-.35)<=0){net.botGoalT=5;net.botGoal=spawnNodes[Math.random()*spawnNodes.length|0]}flow([net.botGoal])}}
 // damage the humans report against each bot
 const real=peers().filter(p=>!p.bot&&p.presence&&p.presence.mm===net.match);
 for(const b of net.bots){const take=(who,tot)=>{const k=who+'>'+b.id,add=(+tot||0)-(b.applied[k]||0);if(add>0){b.applied[k]=+tot;if(!net.teams||net.teams[who]!==net.teams[b.id])botHurt(b,add,who)}};
  take(myself()?.peer,net.pvp[b.id]);for(const p of real)if(!p.sameTab)take(p.peer,p.presence.X&&p.presence.X[b.id])}
 for(const b of net.bots){const pr=b.pres;b.tm+=dt;
  if(!b.alive){b.respawn-=dt;if(b.respawn<=0){const everyone=net.teams?everyoneOf(1-net.teams[b.id]):[...humans,...net.bots.filter(o=>o!==b&&o.alive).map(o=>o.p)];const n=nicheFrom(everyone)||spawnPoint(everyone,30,65);b.p.set(n.x,n.y,n.z);b.vx=b.vz=b.vy=0;b.dy=n.y;b.eyeOn=null;b.keep=0;Object.assign(b,{alive:true,hp:duelHP(),sh:duelSH(),prot:2.5,cool:.8,burst:0,ammo:1});pr.al=1}
   else{pr.al=0}}
  else{b.prot=Math.max(0,b.prot-dt);b.cool-=dt;
   const T_=botTargets(b);let tgt=null,td=1e9,tsee=false;
   for(const t of T_){let d=b.p.distanceTo(t.p);if(d>70)continue;if(t.id===b.eyeOn)d*=.7; // stays on the one it is fighting unless someone else is clearly closer
    const eye=botEye(b.p),to=V().set(t.p.x,t.p.y+1.3,t.p.z).sub(eye),len=to.length();to.normalize();const see=rayWorld(eye,to,len)>=len-.01;
    if(see&&(!tsee||d<td)){tgt=t;td=d;tsee=true}else if(!tsee&&d<td){tgt=t;td=d}}
   // a fence post or a railing hides someone for a frame or two: that is not losing sight of them
   if(tsee){b.eyeOn=tgt.id;b.keep=.45}else if((b.keep=(b.keep||0)-dt)>0){const t=T_.find(t=>t.id===b.eyeOn);if(t)tgt=t}else b.eyeOn=null;
   const clear=tsee;if(!tsee&&b.eyeOn&&tgt&&tgt.id===b.eyeOn)tsee=true;if(tgt)td=b.p.distanceTo(tgt.p);let face=b.yaw;
   let mx=0,mz=0,sp=6.3*b.pace*.9*b.sk.pace;pr.vw=[0,0];
   b.turnT-=dt;if(b.turnT<=0){b.turnT=(.8+Math.random()*1.6)/1.1;if(Math.random()<.6)b.side*=-1}
   if(tgt&&tsee){const dx=tgt.p.x-b.p.x,dz=tgt.p.z-b.p.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,G=botGun(b),U=BOT_USE[G],want=Math.max(1.2,b.range+U[0]);if(pr.a[5]!==G||b.gun!==G){b.gun=pr.a[5]=G;b.mag=msize(G);b.burst=0;b.cool=Math.max(b.cool,.45)}if(b.saw!==tgt.id){b.saw=tgt.id;b.cool=Math.max(b.cool,G===SNIPER?(.7+Math.random()*.5)*(.5+b.sk.wait*.5):b.sk.react)} // a sniper needs a moment on every new target
    // aggressive: close in to about its own range, strafing the whole time
    const push=Math.max(-.6,Math.min(.9,(td-want)*.3));mx=nx*push-nz*b.side*.99;mz=nz*push+nx*b.side*.99;const m=Math.hypot(mx,mz)||1;mx/=m;mz/=m;sp*=1+.5*Math.max(0,Math.min(1,(td-22)/6));
    // up against something: walk the way round for a moment, still facing him
    if((b.round=(b.round||0)-dt)>0){const n=botWay(b,net.teams?'d'+net.teams[b.id]:'d',dt);if(n){const ax=n.x-b.p.x,az=n.z-b.p.z,l=Math.hypot(ax,az)||1;mx=ax/l;mz=az/l}}
   
    face=Math.atan2(-nx,-nz);pr.vw=[Math.round(Math.atan2(tgt.p.y-.5-b.p.y,td)*100)/100,G===SNIPER||td>18?1:0];
    if(G===KNIFE&&td>2)sp*=1.3;
    if(b.cool<=0&&td<U[1]&&clear&&Math.abs(Math.atan2(Math.sin(face-b.yaw),Math.cos(face-b.yaw)))<.6){ // the rifle fires bursts of 4 to 8 rounds at its own rate; every other gun keeps its own rate, magazine and reload
     const W=WEAPONS[G];if(b.burst<=0)b.burst=U[2]+(Math.random()*U[3]|0);b.burst--;
     if(G===SNIPER)b.cool=(W.rate+Math.random()*.7*b.sk.wait)/.9;
     else{b.cool=W.rate/.9;if(b.burst<=0)b.cool=G&&U[2]===1?b.cool+Math.random()*.25:(.3+Math.random()*.45)*b.sk.wait/.9;if(G===1&&ffaSub()==='chamber')b.ammo=0;else if(G&&W.size&&--b.mag<=0){b.mag=msize(G);b.cool=Math.max(b.cool,(W.each?W.reload*msize(G):W.reload)/.9)}}
     b.shots++;pr.a[4]=b.shots;
     const lands=Math.random()<(G===KNIFE?Math.min(.95,b.sk.acc*2):b.sk.acc),hd=Math.random()<b.sk.head;if(G!==KNIFE)pr.tr=botTrace(b,tgt,lands,hd);if(lands){const head=hd,dmg=G===KNIFE?KNIFE_PVP*(head?2:1):power(W,td,head,false)*(W.pellets?W.pellets*(.5+Math.random()*.4):1);pr.LH[tgt.id]=[G,head?1:0];
      if(tgt.human)pr.X[tgt.id]=(pr.X[tgt.id]||0)+dmg;else botHurt(tgt.bot,dmg,b.id,head,G)}}}
   else{b.saw=null;const D=net.teams?'d'+net.teams[b.id]:'d',n=botWay(b,D,dt);if(n){const ax=n.x-b.p.x,az=n.z-b.p.z,l=Math.hypot(ax,az)||1;mx=ax/l;mz=az/l;sp*=1.45;
     // it looks where the way leads a few tiles on, not at every tile in turn
     let q=b.via>0?null:n;for(let i=0;q&&i<3;i++){const e=nextStep({p:q},D);if(!e)break;q=e}const fx=q?q.x-b.p.x:0,fz=q?q.z-b.p.z:0;if(fx*fx+fz*fz>.6)face=Math.atan2(-fx,-fz)}
    else{face=b.roam===undefined?b.roam=b.yaw:b.roam;mx=-Math.sin(face);mz=-Math.cos(face)}}
   // it leans into a change of direction and turns its body at a human pace
   {const e=1-Math.exp(-11*dt);b.vx=(b.vx||0)+(mx*sp-(b.vx||0))*e;b.vz=(b.vz||0)+(mz*sp-(b.vz||0))*e;const w=Math.atan2(Math.sin(face-b.yaw),Math.cos(face-b.yaw));b.yaw+=Math.max(-9*dt,Math.min(9*dt,w*(1-Math.exp(-14*dt))));b.yaw=Math.atan2(Math.sin(b.yaw),Math.cos(b.yaw))}
   const ox=b.p.x,oz=b.p.z;if(move(b,b.vx*dt,b.vz*dt,.4,2.1)&&Math.random()<dt*3)b.side*=-1;
   b.stuck=(mx||mz)&&Math.hypot(b.p.x-ox,b.p.z-oz)<sp*dt*.3?b.stuck+dt:0;if(tsee&&b.stuck>.1){b.stuck=0;if(b.round>0){b.via=.45;b.at=null;b.tries=(b.tries||0)+1}b.vx*=.3;b.vz*=.3;b.side*=-1;b.turnT=.7+Math.random();if((b.bumps=(b.bumps||0)+1)>1){b.bumps=0;b.round=1.1}}else if(tsee&&!b.stuck&&b.bumps)b.bumps=Math.max(0,b.bumps-dt*.7);if(!tsee&&b.stuck>.2){b.stuck=0;b.via=.45;b.tries=(b.tries||0)+1;b.at=null}if(b.stuck>.5){b.stuck=0;b.side*=-1;b.turnT=0;if(!tsee)b.roam=b.yaw+Math.PI*(Math.random()-.5)}
   const fl=floorAt(b.p,.4);b.vy=b.p.y>fl+.02?Math.min(16,(b.vy||0)+24*dt):0;b.p.y=Math.max(fl,b.p.y-Math.max(b.vy,b.p.y-fl<.45?7:0)*dt);if(unstick(b))b.dy=b.p.y;
   // steps and slopes: the body follows the ground softly. In the air only for a real drop. Run and sprint each last a moment
   const hl=hillAt(b.p.x,b.p.z);b.dy=b.dy===undefined||Math.abs(b.dy-b.p.y)>1.2?b.p.y:b.dy+(b.p.y-b.dy)*(1-Math.exp(-(hl!==null&&Math.abs(hl-b.p.y)<.1?70:16)*dt)); /* a slope is smooth already: trailing behind it sank them into the bank */b.air=b.p.y-fl>.5?(b.air||0)+dt:0;
   const run=Math.hypot(b.vx,b.vz),w=b.air>.06?5:run>(b.anim===6?7.2:8.4)?6:0;b.hold=(b.hold||0)-dt;if(w!==b.anim&&(b.hold<=0||w===5||b.anim===5)){b.anim=w;b.hold=.35}}
  pr.p=[r2(b.p.x),r2(b.alive&&b.dy!==undefined?b.dy:b.p.y),r2(b.p.z),Math.round(b.yaw*100)/100];pr.a[0]=b.alive?(b.anim||0):0;pr.a[1]=0;pr.a[2]=0;pr.tm=r1(b.tm);pr.mm=net.match;pr.hp=Math.ceil(b.hp);pr.sh=Math.ceil(b.sh);pr.H=Math.ceil(b.hp);pr.pr=b.prot>0?1:0}}
