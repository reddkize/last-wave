const V=()=>new THREE.Vector3();
// ---------- characters ----------
function part(g,c,w,h,d,x,y,z){const m=new THREE.Mesh(cube,c);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
const showWeapon=(o,w)=>{o.wi=w;o.models.forEach((m,i)=>m.visible=i===w);if(o.slung)o.slung.visible=w!==0&&(o!==me||loadout().includes(0))};
function legPose(o,h0,k0,h1,k1){o.legs[0].rotation.x=h0;o.knees[0].rotation.x=k0;o.legs[1].rotation.x=h1;o.knees[1].rotation.x=k1}
// ---------- state ----------
const newMe=()=>soldier(0x5f8799,0xffb340,0x22e6ff,undefined,cfg.character);
let me=newMe(),scoped=false;
const P={p:V(),vel:new THREE.Vector2(),dir:new THREE.Vector2()};
let yaw=0,pitch=0,wave=0,waveWait=2,state='menu',overlay=false,party=1,matchTime=0,kills=0,shoulder=1,shoulderPos=1,bandana=0xff2a3a,foeId=0,shotId=0,flowT=0,flashSpread=0,raiderStyle=-1; // raiderStyle: whose look this wave's raiders copy (-1 = generic)
const foes=[],shots=[],corpses=[];
let heard=0,hkills=0,hheard=0,bossDone=true,bossWait=2,evoMode=false; // evoMode: solo, Evolved bosses only, from wave 1
// Evolved difficulty (boss health and shield), the finishing time of a completed run, and this match's accuracy
const EVO={easy:['Easy',.75],normal:['Normal',1],hard:['Hard',1.25],hardcore:['Hardcore',1.5]};let evoTier='normal',evoDone=0;const tally={shots:0,hits:0};
// Duel: rounds of one life each, first to 3 round wins; every round starts with 150 health (a boss's) plus the boss shield (250 as two bars of 125)
// Free For All and Team Deathmatch: 95 + 160 = 255 (15% less than the 112 + 188 they had)
let FFA_TIME=360;const DUEL_WINS=3,DUEL_HP=150,DUEL_LIVES=1,DUEL_SHIELD=250,duelHP=()=>net.mode==='ffa'?ffaSub()==='chamber'?1:95:DUEL_HP,duelSH=()=>net.mode==='ffa'?ffaSub()==='chamber'?1:160:DUEL_SHIELD,duelT=[],duelOn=()=>(net.mode==='duel'||net.mode==='ffa')&&!!net.match,ffaOn=()=>net.mode==='ffa'&&!!net.match,FFA_RESPAWN=3.5;
// Free For All styles: '' normal, 'gun' Gun Game (one gun, each kill moves you up a ladder), 'chamber' One in the Chamber (revolver and knife, one health and one shield, one bullet: a kill gives it back, a miss does not), 'sniper' Snipers Only (sniper and knife)
const ffaSub=()=>ffaOn()?net.msub||'':'',msize=i=>ffaSub()==='chamber'&&i===1?1:WEAPONS[i].size,SUBS={'':'Normal',gun:'Gun Game',chamber:'One in the Chamber',sniper:'Snipers Only'};
const accuracy=()=>tally.shots?tally.hits/tally.shots*100:0,BB_TIER={easy:{hp:.6,sk:0},normal:{hp:1,sk:.35},hard:{hp:1.35,sk:.55},hardcore:{hp:1.7,sk:.8}}, // Boss Battle: its own steps, on the whole bar (health and the shield you also have), and the skill the boss starts with
 tough=()=>BB.on?BB_TIER[evoTier].hp:HPX[bossTier()]*squadUp()*(henWaves()?BOSS_UP[bossTier()].hp:1);
// Original, Co-op and Survival bosses: extra health and shield, and the skill (aim, leading, dodging, burst length) they already have on wave 1. Evolved and Boss Battle are not touched
// Solo Original: bosses fight one step below the level's name (the old Easy boss is now Normal's; Easy gets a softer one of its own). Raiders, the henchman and every lobby mode keep their level
const HPX={novice:.6,easy:.75,normal:1,hard:1.25,hardcore:1.5},SOLO_STEP={easy:'novice',normal:'easy',hard:'normal',hardcore:'hard'},bossTier=()=>!net.match&&!evoMode&&!BB.on&&!RANGE.on?SOLO_STEP[evoTier]:evoTier;
const BOSS_UP={novice:{hp:1.15,sk:.08},easy:{hp:1.2,sk:.2},normal:{hp:1.25,sk:.42},hard:{hp:1.4,sk:.52},hardcore:{hp:1.5,sk:.6}},
 // each extra player: +50% boss health in Evolved, +75% in Co-op Original. Survival sends two bosses instead
 squadUp=()=>!net.match||BB.on||dbl()?1:1+(evoMode?.5:.75)*(party-1),
 bossSkillAt=()=>{const g=Math.min(1,(Math.max(1,dw(wave))-1)/9),k=BB.on?BB_TIER[evoTier].sk:henWaves()?BOSS_UP[bossTier()].sk:0;return k+(1-k)*g};
const score=(k,t)=>k*1.35*t;
const NUM=new Intl.NumberFormat('en-US',{maximumFractionDigits:1}),fmt=n=>NUM.format(n); // one formatter, not a new one every frame
const SHOT_SPEED=26.4;
// Evolved Hard: boss bullets 15% faster and 5% more damage; Hardcore 30% faster and 10% more damage. Normal and Evolved Normal unchanged.
const TIER_SPD={novice:.75,easy:.85,normal:1,hard:1.15,hardcore:1.3},TIER_DMG={novice:.9,easy:.95,normal:1,hard:1.05,hardcore:1.1},shotBoost=(t=evoTier)=>1.1*TIER_SPD[t],dmgBoost=(t=evoTier)=>1.075*TIER_DMG[t];
// boss special attacks are the same in every tier: damage, warning and the speed they rush at you. Learn them once. The tier only scales health, shooting, movement and tricks
const specDmg=n=>n*.75,TIER_MOVE={novice:.84,easy:.9,normal:1,hard:1.05,hardcore:1.1}; // how fast bosses run, weave, slide and roll, how often they try a trick and how quickly they shoot again
// raiders: 5% easier across the board in every tier (how many, health, running, how often they fire, aim, bullet speed and damage), then scaled by tier:
// n how many and how much health, f how often they fire, aim and sharp shooters, m running, v bullet speed, d bullet damage. Hard and Hardcore use the bosses' own steps
const RAID=.95,RAID_TIER={easy:{n:.72,f:.72,m:1,v:.85,d:.92},normal:{n:1,f:1,m:1,v:1,d:1},hard:{n:1.25,f:1.05,m:1.05,v:1.15,d:1.05},hardcore:{n:1.5,f:1.1,m:1.1,v:1.3,d:1.1}},raid=k=>RAID*RAID_TIER[evoTier][k],RAID_HP=87.5,RAID_MAX=6.05,raidCount=()=>RAID_MAX*RAID_TIER[evoTier].n*Math.min(1,.45+.55*(Math.max(1,wave)-1)/(HEN.wave-2)); // raiders a player: from 45% on wave 1 to the full crowd on wave 6, the one before the henchman, and no more after that
 // boss bullets: +10% speed and +7.5% damage in every mode, on top of the tier multiplier
const shotMats=[0x4fd84a,0xffd23b,0xff3b2a,0x5cc8ff].map(c=>new THREE.MeshBasicMaterial({color:c})),shotGeo=new THREE.SphereGeometry(.085,8,6);

// everybody gets built in the background from the moment the page opens: the first raiders first
function warmAll(){RAIDERS.warm(-1,bandana);for(let i=0;i<8;i++)BM.warm(i);for(let i=0;i<8;i++)RAIDERS.warm(i,bandana)}
// every per-life field of the player in one place: a new match and a duel respawn both start from it
let lives_=0;const freshP=()=>({born:++lives_,swapT:0,relWait:false,twirlAt:0,weapon:loadout()[0],mag:WEAPONS.map((w,i)=>msize(i)),ready:[],tapped:false,queued:0,vy:0,hp:100,st:100,rest:9,hurtAt:9,reload:0,cool:0,slide:0,roll:0,rollLen:.5,flip:0,back:false,sprintRoll:false,airRolled:false,strike:null,lastGun:loadout()[0],rocket:0,streak:0,drawT:0,drawn:false,ground:true,tired:false,crouch:false,press:null,landed:-9,landSpeed:0,hopSpeed:0,chain:0,alive:true,kn:false,rv:0,wallFlip:null,anim:0,tased:null,down:0,caught:null,held:null,twirl:0,wall:null,wallUsed:null,wallPress:null,wallLock:0,zip:null,shield:0,lives:0,prot:0,respawn:0});
function resetMatch(spawnAt){setTimeout(()=>ANN.warm(),0);whirl(null,false);sirenStop();foes.splice(0).forEach(f=>{scene.remove(f.g);BODY.free(f)});shots.splice(0).forEach(s=>scene.remove(s.m));
 P.p.copy(spawnAt||startAt());P.vel.set(0,0);Object.assign(P,freshP());P.mantle=null;
 showWeapon(me,P.weapon);clearCorpses();heard=0;hkills=hheard=0;bossDone=true;bossWait=2;bossLeft=0;yaw=pitch=0;stopReload();stopTheme();clearProps();lastKind=-1;raiderStyle=-1;bag=[];bagFor=0;chiefSeen=false;clearAbilities();henReset();lastYaw=0;FOSSIL.reset();wave=0;waveWait=2;matchTime=0;kills=0;evoDone=0;tally.shots=tally.hits=0;shoulder=shoulderPos=1;flowT=0}

// ---------- movement ----------
// PACE scales everything a player does on foot. HOP is on top of that, for bunny hop strafing only. Bosses and raiders have their own speeds
const MOVE=.97,JUMPV=.985,PACE=.9507*.98*MOVE,HOP=PACE*.983,SPEED={walk:7.26*1.1*PACE,sprint:12.7*PACE,aim:3.85*PACE,crouch:3.3*PACE,roll:14.3*PACE,sprintRoll:21.2*PACE,slide:9.7*1.01*PACE,slideKick:10.9*1.01*PACE,wallKick:6.5*PACE,hopMin:8.5*HOP,hopGain:1.2*HOP,hopTurn:.9*HOP,hopMax:17.5*HOP};
const AIR=2*7.6*JUMPV/22,EARLY=.16*.9,LATE=.14*.9,DEAD_EARLY=.40,DEAD_LATE=.35;
let T=0,lastYaw=0;
function inputDir(){const{f,s}=axes(),v=new THREE.Vector2(-Math.sin(yaw)*f+Math.cos(yaw)*s,-Math.cos(yaw)*f-Math.sin(yaw)*s);return v.length()>1?v.normalize():v}
function intentDir(){const{f,s}=intentAxes(),v=new THREE.Vector2(-Math.sin(yaw)*f+Math.cos(yaw)*s,-Math.cos(yaw)*f-Math.sin(yaw)*s);return v.length()>1?v.normalize():v}
const height=()=>P.slide||P.roll||P.down||P.kn?1.1:P.mantle?1.7:P.crouch?(P.low?1.1:1.45):2.1;
const canStand=()=>!hits(P.p.x,P.p.y,P.p.z,.4,2.1).some(b=>b.y1>P.p.y+.4);
function stand(){if(P.crouch&&canStand())P.crouch=P.low=false;return!P.crouch}
// a roll or slide that ends under something low leaves you crouched there, free to move, and you stand up by yourself as soon as there is room
function lowRoof(){if(P.low){if(canStand()){P.low=false;P.crouch=false}}else if(!P.crouch&&!P.roll&&!P.slide&&!canStand()){P.crouch=P.low=true}else if(P.crouch&&!P.roll&&!P.slide&&hits(P.p.x,P.p.y,P.p.z,.4,1.45).some(b=>b.y1>P.p.y+.4))P.low=true}
const STAM=.98*.98*.75; // every move that costs stamina: 2% less, then another 25% less (sprint, slide, roll)
const SLR=.65; // dodge rolls and slides cost another 35% less (sprinting unchanged)
function spend(n){P.st=Math.max(0,P.st-n);P.rest=0;if(!P.st)P.tired=true}
function crouchPress(){if(P.zip)return ZIP.off(-1);if(P.down||P.held||P.tased||P.mantle)return;if(P.slide)return;
 // pressed in the air or mid-roll: remember it and slide the moment you can
 if(!P.ground||P.roll){if(wantsSprint()||P.vel.length()>8)P.queued=T;return}
 if(wantsSprint()){if(!P.tired)slide()}else if(cfg.crouchMode==='toggle'&&P.crouch)stand();else P.crouch=true}
function slide(){if(P.tased||P.held)return;if(P.st>=18*STAM*SLR){spend(18*STAM*SLR);P.crouch=false;P.slide=.75;P.queued=0;const id=usingPad()?intentDir():null,d=id&&id.length()>.3?id:P.vel.length()>1?P.vel:inputDir();P.dir.copy(d).normalize();
 // which way the slide goes compared with where you look: forward, backward or out to one side
 const ahead=-Math.sin(yaw)*P.dir.x-Math.cos(yaw)*P.dir.y,across=Math.cos(yaw)*P.dir.x-Math.sin(yaw)*P.dir.y;
 P.slideSide=Math.abs(across)>Math.abs(ahead)+.05?Math.sign(across):0;P.slideBack=!P.slideSide&&ahead<0;beep(120,.3,'sawtooth',.03);buzz('hzMove')}}
function leap(v){P.vy=v*JUMPV;P.ground=false;P.slide=0;P.press=null;P.landed=-9}
function jump(){if(P.zip)return ZIP.off(6.2);if(P.mantle){if(P.mantle.pace)return;mantleTap();return}P.jumpAt=T;if(P.down||P.held||P.tased)return;if(P.crouch&&P.ground&&!stand())return;
 if(!P.ground){if(startMantle())return;if(P.wall&&T-P.wall.at<=LATE*AIR)return wallJump();P.wallPress=T;if(P.vy<0&&(P.press===null||T-P.press>DEAD_EARLY*AIR))P.press=T;return}
 if(P.roll)return;if(autoWin())return;const since=T-P.landed;
 if(since<=LATE*AIR)hop();else if(since<=DEAD_LATE*AIR)deadJump();else{P.chain=0;leap(7.6);beep(160,.08,'sine',.06)}}
function hop(){P.chain++;const v=P.vel.length(),d=v>.5?P.vel.clone().normalize():inputDir();
 P.hopSpeed=Math.min(SPEED.hopMax,Math.max(P.landSpeed,v,SPEED.hopMin)+SPEED.hopGain);P.vel.copy(d).multiplyScalar(P.hopSpeed);leap(8);beep(500+P.chain*60,.1,'sine',.05,900)}
// ---------- wall jump: same timing window as the bunny hop, measured from the moment you touch the wall ----------
function wallTouch(){const r=.47,near=hits(P.p.x,P.p.y,P.p.z,r,height());if(near.some(b=>windowOf(b,b.y1)))return null; // under a window you can climb through there is no wall jump, only the climb
 for(const b of near){if(b.edge||b.y1<P.p.y+.5)continue;
  const nx=P.p.x-Math.max(b.x0,Math.min(b.x1,P.p.x)),nz=P.p.z-Math.max(b.z0,Math.min(b.z1,P.p.z)),d=Math.hypot(nx,nz);if(d<.05||d>r)continue;
  return{nx:nx/d,nz:nz/d,key:solids.indexOf(b)+':'+Math.round(nx/d)+':'+Math.round(nz/d)}}
 return null}
function wallJump(){const w=P.wall,into=P.vel.x*w.nx+P.vel.y*w.nz;P.wallUsed=w.key;P.wall=null;P.wallPress=null;P.press=null;P.chain=0;
 if(into<0){P.vel.x-=w.nx*into;P.vel.y-=w.nz*into}P.vel.x+=w.nx*SPEED.wallKick;P.vel.y+=w.nz*SPEED.wallKick;P.wallLock=.28;leap(8.4);beep(320,.12,'triangle',.08,760);buzz('hzMove')}
// a blocked step is refused whole, which used to leave you up to a step short of the wall, out of reach of the wall jump.
// This takes as much of that step as fits, so you end up against the wall at any speed and frame rate
function closeGap(k,d,h){for(let i=0;i<5&&Math.abs(d)>.002;i++){d/=2;P.p[k]+=d;if(hits(P.p.x,P.p.y,P.p.z,.4,h).length||hillAt(P.p.x,P.p.z)>P.p.y+.01&&hillAt(P.p.x,P.p.z)!==null)P.p[k]-=d}}
// ---------- mantle ----------
// Hold jump at a wall: one to three quick steps up it, both hands on the edge, and you hang there as long as you hold. Let go of jump and you pull yourself up
// (.3 s for a low ledge to 1.14 s for a full climb). The crosshair picks the ledge when there is more than one. Ledges up to 3 m above the floor you left are always in reach;
// up to 4.3 m needs a sprint and the crosshair on the ledge. Aim at one that is higher still and you run three steps up and come back down.
// A ledge below your own head, or any window you can climb through: a tap is enough and never turns into a wall jump, and the pull-up on a low one is 50% quicker.
// Falling past a ledge with jump held and the crosshair on it: you catch it and hang. Tap jump twice while climbing or hanging to push off backwards. A quick tap (under .1 s) at a taller wall is still a wall jump.
const MANTLE={cap:3,high:4.3,grab:2.35,low:.55,min:.455,max:1.136,span:2.7,auto:1.75,back:[.55,.4,.25],step:.05,hang:2.08,sag:.08,off:.36,tap:.1,head:2.1,quick:1.5,rush:1.3125,climb:1.38,through:1.55,lift:.5,twice:.35,near:.9,sill:5.3};
const sprinty=()=>wantsSprint()&&!P.tired||P.vel.length()>SPEED.walk*1.2;
// where the crosshair meets the wall in front of you: its height, and how far off to the side
function aimAtWall(ix,iz,px,pz){const d=V();cam.getWorldDirection(d);const o=cam.position,k=d.x*ix+d.z*iz;if(k<.12)return null;const t=((px-o.x)*ix+(pz-o.z)*iz)/k;if(t<0)return null;
 return{y:o.y+d.y*t,side:Math.abs((o.x+d.x*t-px)*-iz+(o.z+d.z*t-pz)*ix)}}
// what the crosshair has rested on during the last moments: you aim at a ledge from a distance, then run at it with your eyes still up
const eyed=[];let eyedT=0,eyeWin=null,eyeWinT=-9;
// windows: the last one the crosshair was in, and the one whose sill block b is. A window needs only the crosshair, no sprint, and can be up to 5.3 m up (the upstairs ones)
function noteWindow(){if(!WINS)return;if(T<eyeWinT)eyeWinT=-9;const d=V();cam.getWorldDirection(d);const o=cam.position;let bt=26;for(const w of WINS){const k=w.x?d.z:d.x;if(Math.abs(k)<.05)continue;const t=(w.c-(w.x?o.z:o.x))/k;if(t<0||t>bt)continue;const u=w.x?o.x+d.x*t:o.z+d.z*t,y=o.y+d.y*t;if(u<w.u0-.5||u>w.u1+.5||y<w.y0-.8||y>w.y1+.5||rayWorld(o,d,t)<t-.7)continue;bt=t;eyeWin=w;eyeWinT=T}}
function windowOf(b,top){if(!WINS)return null;for(const w of WINS)if(Math.abs(w.y0-top)<.03){const u=w.x?P.p.x:P.p.z,b0=w.x?b.z0:b.x0,b1=w.x?b.z1:b.x1;if(b0<w.c&&b1>w.c&&u>w.u0-.4&&u<w.u1+.4&&(w.x?b.x0<w.u1&&b.x1>w.u0:b.z0<w.u1&&b.z1>w.u0))return w}return null}
function noteAim(){if(T<eyedT)eyedT=0;if(T-eyedT<.08)return;eyedT=T;noteWindow();if(!sprinty()&&!held('jump'))return;const d=V();cam.getWorldDirection(d);const o=cam.position,k=rayWorld(o,d,26);while(eyed.length&&(T-eyed[0].t>1.3||T<eyed[0].t))eyed.shift();if(k<26)eyed.push({x:o.x+d.x*k,y:o.y+d.y*k,z:o.z+d.z*k,t:T})}
const eyedLedge=(b,top,lo,hi)=>eyed.some(e=>T-e.t<1.3&&e.y>top-lo&&e.y<top+hi&&e.x>b.x0-.3&&e.x<b.x1+.3&&e.z>b.z0-.3&&e.z<b.z1+.3&&Math.hypot(e.x-P.p.x,e.z-P.p.z)<3);
// is block b in the way between you and window w?
function between(w,b){const u=Math.max(w.u0+.45,Math.min(w.u1-.45,w.x?P.p.x:P.p.z)),x=w.x?u:w.c,z=w.x?w.c:u;for(let i=0;i<=4;i++){const k=i/5,X=P.p.x+(x-P.p.x)*k,Z=P.p.z+(z-P.p.z)*k;if(X>b.x0-.42&&X<b.x1+.42&&Z>b.z0-.42&&Z<b.z1+.42&&!(b.x0-.02<x&&b.x1+.02>x&&b.z0-.02<z&&b.z1+.02>z))return i>0||(X-b.x0+.42>.1&&b.x1+.42-X>.1&&Z-b.z0+.42>.1&&b.z1+.42-Z>.1)}return false}
function findLedge(reach){const fx=-Math.sin(yaw),fz=-Math.cos(yaw),sp=P.vel.length(),dx=sp>1.5?P.vel.x/sp:fx,dz=sp>1.5?P.vel.y/sp:fz,fall=P.vy<-6,run=sprinty(),fy=P.fy||0,R_=reach||(P.vy<4?1.25:.8); // in the air a ledge you aim at is caught from a little further out
 const aimW=eyeWin&&T-eyeWinT<.3&&Math.abs((eyeWin.x?P.p.z:P.p.x)-eyeWin.c)<2.2&&Math.abs((eyeWin.x?P.p.x:P.p.z)-(eyeWin.u0+eyeWin.u1)/2)<2&&eyeWin.y0-(P.fy||0)<=MANTLE.sill?eyeWin:null;let best=null,score=1e9,wall=null;
 for(const b of hits(P.p.x,P.p.y+.3,P.p.z,R_,(WINS?MANTLE.sill:MANTLE.high)+.5)){if(b.edge)continue;
  const w=windowOf(b,b.y1);if(reach&&!w)continue;let nx=P.p.x-Math.max(b.x0,Math.min(b.x1,P.p.x)),nz=P.p.z-Math.max(b.z0,Math.min(b.z1,P.p.z));if(w)w.x?nx=0:nz=0;const d=Math.hypot(nx,nz);if(d<.05||d>R_)continue; // through a window you go straight, even from beside it
  const ix=-nx/d,iz=-nz/d;if(ix*dx+iz*dz<.35&&ix*fx+iz*fz<.35&&!(w&&eyeWin===w&&T-eyeWinT<.5))continue; // moving or looking at the wall, or your crosshair in the window as you run past
  const aim=aimAtWall(ix,iz,P.p.x+ix*d,P.p.z+iz*d),top=b.y1,rise=top-P.p.y,on=w&&(eyeWin===w&&T-eyeWinT<2||pitch>.8&&top-fy>MANTLE.cap&&ix*fx+iz*fz>.5||!!aim&&aim.side<1.6&&aim.y>top-1&&aim.y<w.y1+.5)||!!aim&&aim.side<1.6&&Math.abs(aim.y-top)<MANTLE.near+(fall?.5:0);
  if(b.y0<P.p.y+.9&&(!wall||top>wall.top)&&d<.55)wall={top,ix,iz,d,on:!!aim&&aim.side<1.6&&aim.y>top-1.6||eyedLedge(b,top,1.3,.3)};
  if(!w&&aimW&&!between(aimW,b))continue; // you are going for the window, not for the counter or rail beside it
  const small=top-fy<=MANTLE.head;if(rise<(w?-.3:small&&d<.6&&(P.vy<=0||P.vy*P.vy/44<rise)?.38:MANTLE.low))continue; // jump at a low window and you are already level with the sill: straight through
  const high=top-fy>MANTLE.cap;if(high&&!(w&&on&&top-fy<=MANTLE.sill)&&!(run&&(on&&aim&&aim.y>top-.7||eyedLedge(b,top,1,.3))&&top-fy<=MANTLE.high))continue;
  if(fall&&!on&&!eyedLedge(b,top,1,.3))continue;
  // is there wall under the ledge to run up? If not (a balcony rail in the open), your hands have to reach it from where you are
  const foot=!fall&&hits(P.p.x,P.p.y+.15,P.p.z,.8,.9).some(q=>!q.edge&&(Math.max(q.x0,Math.min(q.x1,P.p.x))-P.p.x)*ix+(Math.max(q.z0,Math.min(q.z1,P.p.z))-P.p.z)*iz>.05);
  if(rise>MANTLE.grab&&!foot&&!(w&&on)||d>.8&&!reach&&!(on||eyedLedge(b,top,1,.3)))continue;
  const off=Math.min(d,MANTLE.off),s=w&&on?eyeWin===w?-1:0:(aim?Math.abs(aim.y-top):2)+(high?.2:0);if(s>=score)continue;
  // where along the wall: straight ahead, or for a window the spot nearest to you in the opening that has room (a counter may stand beside it)
  const c0=w&&(w.u0+w.u1)/2,u0=w&&Math.max(w.u0+.45,Math.min(w.u1-.45,w.x?P.p.x:P.p.z));let got=false;
  for(let q=0;q<(w?5:1)&&!got;q++){const u=w&&(q<3?u0+(c0-u0)*q/2:c0+(c0-u0)*(q-2)/2),hx=w&&w.x?u:P.p.x+ix*(d-off),hz=w&&!w.x?u:P.p.z+iz*(d-off);
   if(hits(hx,P.p.y+.12,hz,.3,rise+1.75).length)continue; // something over your head on the way up
   for(const k of MANTLE.back){const tx=w&&w.x?u:P.p.x+ix*(d+k),tz=w&&!w.x?u:P.p.z+iz*(d+k);
    let y=top,flat=!hits(tx,top+.05,tz,.4,w?1.2:2.1).length&&Math.abs(floorAt({x:tx,z:tz,y:top+.3},.4)-top)<.12;if(!flat&&!w){y=floorAt({x:tx,z:tz,y:top+.3},.4);flat=y>top-.02&&!hits(tx,y+.02,tz,.4,2.1).length} /* a gently sloping roof counts too: you land on the slope */
    if(flat){best={small,x:tx,z:tz,y,ix,iz,rise,gap:d,off,hx,hz,high,foot,fall,win:!!w};score=s;got=true;break}}}}
 if(best)return best;
 // the ledge you aim at is out of reach: run at it anyway
 if(wall&&wall.on&&run&&wall.top-fy>MANTLE.high&&P.vy>0&&P.p.y-fy<.8){const off=Math.min(wall.d,MANTLE.off);return{miss:true,x:P.p.x,z:P.p.z,y:P.p.y+3,ix:wall.ix,iz:wall.iz,rise:3,gap:wall.d,off,hx:P.p.x+wall.ix*(wall.d-off),hz:P.p.z+wall.iz*(wall.d-off),foot:true}}
 return null}
// tapped: the button may already be up again; that is enough for a low ledge or a window, nothing else
// jump near a low window you face or run at and you go through it: no aiming, no holding, from up to MANTLE.auto metres off the wall.
// Not while you run along the wall or away from it, and not if something stands in between
const autoWin=()=>startMantle(true,true);
function winAhead(){const l=WINS&&findLedge(MANTLE.auto);if(!l||!l.win||!l.small)return null;const sp=P.vel.length(),face=-Math.sin(yaw)*l.ix-Math.cos(yaw)*l.iz,go=sp>1.5?(P.vel.x*l.ix+P.vel.y*l.iz)/sp:face,d=inputDir(),want=d.lengthSq()?d.x*l.ix+d.y*l.iz:1;
 if(go<.5||want<.3||sp<=1.5&&face<.6)return null;for(let k=.2;k<1;k+=.2)if(hits(P.p.x+(l.hx-P.p.x)*k,P.p.y+.45,P.p.z+(l.hz-P.p.z)*k,.3,1.5).length)return null;return l}
function startMantle(tapped,auto){if(P.mantle||P.roll||P.slide||P.tased||P.caught||P.down||T<(P.noMantle||0)||!tapped&&!held('jump'))return false;
 const l=auto?winAhead():findLedge();if(!l||tapped&&(l.miss||!l.small&&!l.win))return false;
 P.strike=null;P.crouch=false;P.tapped=false;stopReload();P.reload=0;P.press=null;P.wall=null;P.wallPress=null;P.chain=0;scoped=false;
 // where you hang: hands on the edge, arms long, toes on the wall. A low ledge leaves you where you are, leaning on it. gap: from your middle to the wall
 const y0=P.p.y,floor=floorAt({x:l.hx,z:l.hz,y:y0},.3),hang=Math.max(floor+.02,l.y-MANTLE.hang); // hang: where your weight settles, arms straight
 const hy=l.miss?y0+1.15:Math.max(y0,Math.min(l.y-1.35,y0+Math.max(.95,l.y-2.03-y0))),climb=hy-y0,n=l.miss||l.high?3:Math.max(1,Math.min(3,Math.ceil(climb/.34))); // hy: the top of the steps
 const m=P.mantle={t:0,phase:0,steps:0,n,run:n*(l.miss?.1:MANTLE.step)*(l.y-y0>MANTLE.high?1.6:l.high?1.2:1)/(l.small?MANTLE.rush:MANTLE.climb),dur:(MANTLE.min+(MANTLE.max-MANTLE.min)*Math.max(0,Math.min(1,(l.rise-MANTLE.low)/(MANTLE.span-MANTLE.low))))/(l.small?MANTLE.quick*MANTLE.rush*(l.win?MANTLE.through:1):MANTLE.climb),x0:P.p.x,y0,z0:P.p.z,hy,low:Math.min(hy,hang),pace:auto?Math.max(9.5,P.vel.length()):0,...l};
 if((l.win||l.small)&&l.rise<MANTLE.low){m.phase=2;m.vault=true;m.dur=.24/MANTLE.rush;m.hx=P.p.x;m.hz=P.p.z;m.off=l.gap;m.low=P.p.y;beep(180,.1,'triangle',.05,260)}
 else if(l.fall||!l.foot&&!(l.win&&l.high)||climb<.04){m.low=hang<l.y-.5?hang:m.low;hangOn(m)}
 P.vel.set(0,0);P.vy=0;P.anim=12;P.ground=false;buzz('hzMove');return true}
// both hands on the edge: from wherever you are, your weight settles onto straight arms
function hangOn(m){m.phase=1;m.t=0;m.sx=P.p.x;m.sy=P.p.y;m.sz=P.p.z;m.sag=Math.max(MANTLE.sag,Math.hypot(m.hx-m.sx,m.low-m.sy,m.hz-m.sz)/(m.pace||18))/(m.small?MANTLE.rush:MANTLE.climb);beep(95,.09,'triangle',.12,55);buzz('hzMove')}
// 0 to .3: the steps, .3: hanging, .3 to 1: the pull-up. Teammates are sent this one number
const mantleProg=m=>m.phase===0?.1*(3-m.n+m.n*Math.min(1,m.t/m.run)):m.phase===1?.3:.3+.7*Math.min(1,m.t/m.dur);
// jump pressed again while on the wall: two quick taps push you off backwards
function mantleTap(){const m=P.mantle;if(m.phase===2&&m.t>m.dur*.7)return; // already over the edge
 if(m.miss){m.tapAt=undefined;return kickOff(m)}
 if(m.tapAt!==undefined&&T-m.tapAt<=MANTLE.twice){P.mantle=null;if(P.offM)offWall();P.ground=false;P.noMantle=T+.5;P.vel.set(-m.ix*SPEED.wallKick*1.1,-m.iz*SPEED.wallKick*1.1);P.wallLock=.28;P.wall=P.wallPress=null;P.wallUsed=null;leap(7.6);beep(320,.12,'triangle',.08,760);buzz('hzMove');return}
 m.tapAt=T}
function kickOff(m){P.mantle=null;if(P.offM)offWall();P.noMantle=T+.3;P.wall={nx:-m.ix,nz:-m.iz,key:'m'+m.x0.toFixed(1)+':'+m.z0.toFixed(1),at:T};P.wallUsed=null;wallJump()}
// leaving the wall early, for any reason: step back to where your body fits, or the wall would hold on to you
function offWall(){const m=P.offM;P.offM=null;const g=m.off+(m.hx-P.p.x)*m.ix+(m.hz-P.p.z)*m.iz;if(g<.42){P.p.x-=m.ix*(.42-g);P.p.z-=m.iz*(.42-g)}}
function stepMantle(dt){const m=P.offM=P.mantle,e=x=>x*x*(3-2*x),hold=held('jump');m.t+=dt;P.vy=0;P.anim=12;P.vel.set(0,0);P.ground=false;
 if(m.phase<2&&!hold&&!m.fall&&!m.small&&!m.win&&T-(P.jumpAt===undefined?-9:P.jumpAt)<MANTLE.tap){if(!m.miss)return kickOff(m);P.mantle=null;P.noMantle=T+.3;return} // a quick tap was a wall jump, not a climb
 if(m.phase===0){
  const k=Math.min(1,m.t/m.run),n=Math.min(m.n,1+(k*m.n|0)),q=Math.min(m.n-.001,k*m.n)%1,u=(n-1+e(q))/m.n; // each step is a push, not a glide
  if(n>m.steps){m.steps=n;beep(150-(3-m.n+n)*12,.05,'triangle',.07,70)}
  const out=.12;P.p.x=m.x0+(m.hx-m.ix*out-m.x0)*e(k);P.p.z=m.z0+(m.hz-m.iz*out-m.z0)*e(k);P.p.y=m.y0+(m.hy-m.y0)*(k>=1?1:u);
  if(k>=1){if(m.miss){P.mantle=null;P.noMantle=T+.7;P.vel.set(-m.ix*1.6,-m.iz*1.6);P.vy=.6;P.anim=5;beep(200,.12,'triangle',.05,90)}else hangOn(m)}return}
 if(m.phase===1&&m.win&&m.small){ // a low window: your run carries straight on, already rising, and never settles against the wall. MANTLE.lift: how much of the rise is done by the time you reach the sill
  const q=Math.min(1,m.t/m.sag);P.p.set(m.sx+(m.hx-m.sx)*q,m.sy+(m.low+(m.y-m.low)*MANTLE.lift-m.sy)*e(q),m.sz+(m.hz-m.sz)*q);if(q<1)return;m.phase=2;m.t=0;beep(180,.1,'triangle',.05,260)}
 else if(m.phase===1){const q=e(Math.min(1,m.t/m.sag));P.p.set(m.sx+(m.hx-m.sx)*q,m.sy+(m.low-m.sy)*q,m.sz+(m.hz-m.sz)*q);if(hold||m.t<m.sag)return;m.phase=2;m.t=0;beep(180,.1,'triangle',.05,260)}
 // the pull-up: chest to the edge, forearms over it, then the feet
 const k=Math.min(1,m.t/m.dur),R=m.y-m.low,seg=(a,b)=>e(Math.max(0,Math.min(1,(k-a)/(b-a)))),r1_=Math.min(R,1.28),r2=Math.min(r1_,.92),
  drop=R-(R-r1_)*seg(0,.4)-(r1_-r2)*seg(.34,.62)-r2*seg(.58,.94),fw=.2*seg(.36,.62)+.8*seg(.6,1);
 P.p.y=m.y-drop;P.p.x=m.hx+(m.x-m.hx)*fw;P.p.z=m.hz+(m.z-m.hz)*fw;
 if(m.small&&!m.vault){const f=m.win?1-Math.pow(1-k,1.35):seg(.14,1),u=m.win?MANTLE.lift+(1-MANTLE.lift)*Math.min(1,k/.42):seg(0,.5);P.p.x=m.hx+(m.x-m.hx)*f;P.p.z=m.hz+(m.z-m.hz)*f;P.p.y=m.low+R*u} // a low ledge is a vault: up and over in one swing, MANTLE.rush times as fast as the climb it came from
 if(m.vault){P.p.x=m.hx+(m.x-m.hx)*k;P.p.z=m.hz+(m.z-m.hz)*k;P.p.y=m.low+(m.y-m.low)*Math.min(1,k*2)} // no stop on the sill: one smooth move
 if(k>=1){P.p.set(m.x,m.y,m.z);P.mantle=P.offM=null;if(m.win&&!canStand())P.crouch=P.low=true;P.ground=true;P.fy=m.y;P.landed=-9;P.vel.set(m.ix*(m.vault?3.2:2.2),m.iz*(m.vault?3.2:2.2));beep(120,.08,'sine',.05)}}
function stepWall(){if(P.mantle)return;if(P.ground){P.wall=P.wallUsed=P.wallPress=null;P.wallLock=0;return}
 const c=wallTouch();if(!c){P.wall=null;return}
 if(c.key===P.wallUsed||(P.wall&&P.wall.key===c.key))return; // one kick per wall face until you land or touch another
 P.wall={...c,at:T};if(P.wallPress!==null&&T-P.wallPress<=EARLY*AIR&&!startMantle(true))wallJump()}
function deadJump(){P.chain=0;P.vel.multiplyScalar(.45);leap(4.5);beep(90,.12,'square',.04)}
function land(){P.landed=T;P.landSpeed=P.vel.length();P.airRolled=false;
 if(P.press===null||P.roll)return;const ago=T-P.press;P.press=null;
 if(ago<=EARLY*AIR)hop();else if(ago<=DEAD_EARLY*AIR)deadJump()}
// dodge while on a wall: let go, push off the toes and throw a stretched-out backflip. Any time but the last quarter of the climb
function mantleFlip(){const m=P.mantle;if(!m||m.miss||mantleProg(m)>=.75||P.st<27*STAM*SLR)return;spend(27*STAM*SLR);P.mantle=null;if(P.offM)offWall();
 P.wall=P.wallPress=P.wallUsed=null;P.wallLock=0;P.chain=0;P.crouch=P.low=false;P.slide=0;P.queued=0;P.noMantle=T+.7;P.airRolled=true;P.flip=0;P.back=true;P.sprintRoll=false;
 P.wallFlip=Math.atan2(-m.ix,-m.iz);P.dir.set(-m.ix,-m.iz);P.vel.copy(P.dir).multiplyScalar(SPEED.wallKick*1.2);P.roll=P.rollLen=.62;leap(7.4);beep(260,.2,'triangle',.08,760);buzz('hzMove')}
function roll(){if(P.zip){ZIP.off(3);if(P.zip)return}if(P.mantle)return mantleFlip();if(P.down||P.held||P.tased||P.mantle||P.roll||P.st<27*STAM*SLR||(!P.ground&&P.airRolled))return;
 const{f,s}=intentAxes(),sprinting=wantsSprint()&&!P.tired;spend(27*STAM*SLR);P.wallFlip=null;P.crouch=false;P.slide=0;P.queued=0;if(!P.ground){P.airRolled=true;P.vy=Math.max(P.vy,2)}
 P.flip=Math.abs(s)>Math.abs(f)+.05?Math.sign(s):0;P.sprintRoll=sprinting&&!P.flip;
 if(P.flip)P.dir.set(Math.cos(yaw)*P.flip,-Math.sin(yaw)*P.flip);
 else{const d=intentDir();if(!d.lengthSq())d.copy(inputDir());if(!d.lengthSq())d.set(-Math.sin(yaw),-Math.cos(yaw));P.dir.copy(d.normalize())}
 P.back=!P.flip&&-Math.sin(yaw)*P.dir.x-Math.cos(yaw)*P.dir.y<-.5; // going backwards is a backflip: you keep facing forward, and crouch on the way down lands you in the backward slide
 P.roll=P.rollLen=P.flip?.55:.5;beep(200,.2,'triangle',.06);buzz('hzMove')}
function toggleView(){cfg.fp=cfg.fp?0:1;saveCfg();beep(cfg.fp?1100:700,.05,'square',.04,500)}
function swapShoulder(){shoulder=-shoulder;beep(900,.04,'square',.04,500)}
// Revolver, shotgun and sniper load one round at a time: `reload` is the time per round (Long Rifle: twice the time between shots; revolver 1.25x quicker than that), so stopping early keeps what is already in.
// Every number that decides how good a gun is, in one place. dmg = body damage; head and legs multiply it;
// full damage to `near` metres, sliding to `min` times that at `far`. Shotgun: pellets, and how wide they spread aimed and from the hip
const WEAPONS=[{name:'RIFLE',size:30,rate:.12,reload:1.5,auto:true,dmg:26,head:2.5,near:30,far:65,min:.65},
 {name:'REVOLVER',size:6,rate:.66,reload:1.056,each:true,dmg:100,head:2,legs:.5,near:15,far:32,min:.5},{name:'KNIFE',size:0,rate:.4,dmg:50},
 {name:'SMG',size:35,rate:.075,reload:1.25,auto:true,dmg:21,head:1.9,near:9,far:21,min:.3},
 {name:'SHOTGUN',size:8,rate:.55,reload:.26125,each:true,dmg:13,head:1.5,near:17.5,far:43.5,min:.5,pellets:10,ads:.03,hip:.044},
 {name:'SNIPER',size:6,rate:1.265,reload:.99,each:true,dmg:1000,head:1,near:300,far:301,min:1,half:true},
 {name:'GIGGLE STICK',size:1,rate:.6,reload:0,dmg:0},
 {name:'LONG RIFLE',size:12,rate:.3,reload:.6,each:true,dmg:79,head:2,near:70,far:120,min:.8},
 {name:'P228',size:13,rate:.17,reload:1.2,dmg:47,head:2,near:16,far:36,min:.5}]; // half: half a boss's full health and shield per hit
const KNIFE=2,SMG=3,SHOTGUN=4,SNIPER=5,ROCKET=6,PICKABLE=[0,SMG,SHOTGUN,SNIPER,1,LONG,PISTOL];
// Gun Game ladder: weakest to strongest, back down, then the knife. A knife kill on the last step wins; a knife kill on a victim sends him down a step.
const LADDER=[1,SMG,0,SHOTGUN,SNIPER,SHOTGUN,0,SMG,1,KNIFE],ggLv=()=>Math.min(LADDER.length-1,net.gg&&net.gg[myself()?.peer]||0);
function ggApply(){if(!P.alive)return;const g=loadout()[0];P.mag=WEAPONS.map((w,i)=>msize(i));P.ready=[];stopReload();P.reload=0;P.tapped=false;if(P.weapon!==g)pickWeapon(g);P.lastGun=g;showWeapon(me,P.weapon);beep(520,.08,'square',.05,900)}
function loadout(){const s=ffaSub();if(s==='chamber')return[1];if(s==='sniper')return[SNIPER];if(s==='gun')return[LADDER[ggLv()]];const l=[...new Set(Array.isArray(cfg.loadout)?cfg.loadout:[])].filter(i=>PICKABLE.includes(i));for(const i of[0,1])if(l.length<2&&!l.includes(i))l.push(i);return typeof RANGE==='undefined'?l.slice(0,2):RANGE.guns(l.slice(0,2))}
const carried=()=>P.rocket?[...loadout(),ROCKET]:loadout(); // the knife is not in the rotation: it has its own draw
// full damage up to `near` metres, sliding down to `min` times that at `far`
const falloff=(d,near,far,min)=>d<=near?1:d>=far?min:1-(1-min)*(d-near)/(far-near);
const power=(w,d,head,legs)=>w.dmg*(head?w.head:legs?w.legs||1:1)*falloff(d,w.near,w.far,w.min);
// One in the Chamber: there is nothing to reload with. A kill of any kind puts the one bullet back, ready to fire at once
function chamberKill(){if(ffaSub()!=='chamber'||!P.alive)return;P.mag[1]=1;P.ready[1]=0;if(P.weapon===1)P.cool=0;reloadRound(1,true)}
function reload(){const w=WEAPONS[P.weapon];if(ffaSub()==='chamber'){if(!P.mag[1]&&P.weapon===1&&P.cool<=0){P.cool=.2;beep(1500,.025,'square',.05,900)}return}if(!P.down&&!P.mantle&&!P.rev&&!P.tased&&w.size&&!P.reload&&P.mag[P.weapon]<msize(P.weapon)){if(T<P.swapT){P.relWait=true;return}P.relWait=false;P.reload=w.reload;P.twirl=0;reloadStart(P.weapon)}}
function pickWeapon(i){if(i===P.weapon||i===undefined||i===ROCKET&&!P.rocket)return;SWAP.picked(P.weapon,i);if(P.weapon!==KNIFE)P.lastGun=P.weapon;P.strike=null;P.weapon=i;P.reload=0;P.tapped=false;const t_=SWAP.time(i);P.swapT=T+t_;P.relWait=false;P.twirlAt=0;P.cool=Math.max(t_,(P.ready[i]||0)-T);// weapon swap: see yy.js; swapping never skips a gun's delay
 stopReload();P.twirl=0;beep(700,.05,'triangle',.05,300);if(i===1)P.twirlAt=T+t_*.42;if(i!==KNIFE&&!P.mag[i])reload()}
function switchWeapon(step){const o=carried();if(P.weapon===KNIFE)return pickWeapon(o.includes(P.lastGun)?P.lastGun:o[0]);if(o.length<2&&o[0]===P.weapon)return SWAP.solo();pickWeapon(o[(o.indexOf(P.weapon)+step+o.length)%o.length])}
// automatic weapons fire while held; the others once per press
function useWeapon(){if(P.prot>0&&ffaOn()){P.tapped=false;return} // Free For All: no firing while you are spawn-protected
 if(P.mantle||P.caught||P.down||P.tased||P.rev){P.tapped=false;return}const w=WEAPONS[P.weapon],want=P.tapped||(w.auto&&held('fire'));
 if(want&&P.reload&&w.each&&P.mag[P.weapon]&&P.cool<=0){P.reload=0;stopReload()} // a half-loaded sniper can still fire
 if(!want||P.reload||(P.roll&&!P.flip)){if(P.cool<=0)P.tapped=false;return}
 if(P.cool>0)return;P.tapped=false;
 if(!w.size){shotsFired++;return stab()}if(!P.mag[P.weapon])return reload();shotsFired++;fire()}
// ---------- melee ----------
// Drawn by holding its own button. One strike is an overhead lunge: wind up, drive forward, land the blade, recover.
// hold: seconds to draw it. swift: how much faster you move with it out. leap: how far a strike can carry you. reach: from you to him when the blade lands
const MELEE={hold:{pad:.375,kb:.3},swift:1.025,time:.5,wind:.05,land:.2,again:.46,reach:2.9,leap:4.2,step:1.5,stop:1.15};
const swift=()=>P.weapon===KNIFE?MELEE.swift:1;
function drawMelee(dt){const pad_=usingPad(),down=pad_?held('weapon'):held('melee'),need=pad_?MELEE.hold.pad:MELEE.hold.kb;
 if(down&&!P.down&&!P.caught&&!P.tased){if(!P.drawn&&P.weapon!==KNIFE){P.drawT+=dt;if(P.drawT>=need){P.drawn=true;P.drawT=0;pickWeapon(KNIFE);drawSound();buzz('hzMove')}}else if(P.weapon===KNIFE&&!P.drawn)P.drawT+=1e-4}
 else{if(pad_&&!P.drawn&&P.drawT>0)switchWeapon(1);P.drawT=0;P.drawn=false}
 drawRing(!pad_||P.drawT>.165?(P.weapon===KNIFE?0:P.drawT/need):0)}
const openTo=f=>{const from=V().set(P.p.x,P.p.y+1.4,P.p.z),to=V().set(f.p.x,f.p.y+1.3,f.p.z).sub(from),len=to.length()||.01;return rayWorld(from,to.divideScalar(len),len)>=len-.01};
// the raider in front of you that a strike would go for
function meleeTarget(max){let best=null,bs=1e9;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 for(const f of duelT.length?[...foes,...duelT]:foes){const dx=f.p.x-P.p.x,dz=f.p.z-P.p.z,d=Math.hypot(dx,dz)||.01,c=(dx*fx+dz*fz)/d;
  if(d>max||Math.abs(f.p.y-P.p.y)>1.6||(d>.9&&c<(d<2.6?.5:.8)))continue;
  if(!openTo(f))continue;
  const s=d+(1-c)*6;if(s<bs){bs=s;best=f}}
 return best}
function stab(){P.cool=MELEE.again;knifeSound();buzz('hzMove');const f=meleeTarget(MELEE.reach+MELEE.leap-.6);
 const dx=f?f.p.x-P.p.x:-Math.sin(yaw),dz=f?f.p.z-P.p.z:-Math.cos(yaw),d=Math.hypot(dx,dz)||1,go=P.slide||P.roll?0:f?Math.max(0,Math.min(MELEE.leap,d-MELEE.stop)):MELEE.step;
 if(P.crouch&&P.ground)stand();
 P.strike={t:0,x:dx/d,z:dz/d,v:go/(MELEE.land-MELEE.wind),hit:false,f}}
// against players the knife takes 3 body stabs (or a head stab and a body stab) off 150 health + 250 shield; raiders and bosses still take 50
const KNIFE_PVP=134;
function knifeHead(f){try{const r=trace(false),p=f.p,hy=f.hy||1;return rayBox(r.m,r.dir,{x0:p.x-.4,x1:p.x+.4,y0:p.y+1.55*hy,y1:p.y+2.35*hy,z0:p.z-.4,z1:p.z+.4},9)<9}catch(e){return false}}
function stepStrike(dt){const s=P.strike;if(!s)return;const t0=s.t;s.t+=dt;
 s.go=s.v*Math.max(0,Math.min(s.t,MELEE.land)-Math.max(t0,MELEE.wind))/dt; // the same distance at any frame rate
 if(!s.hit&&s.t>=MELEE.land){s.hit=true;const f=s.f&&(foes.includes(s.f)||duelT.includes(s.f))&&Math.hypot(s.f.p.x-P.p.x,s.f.p.z-P.p.z)<=MELEE.reach&&Math.abs(s.f.p.y-P.p.y)<1.6&&openTo(s.f)?s.f:meleeTarget(MELEE.reach);
  if(f&&f.range===true){punch=1;RANGE.shot(f)}else if(f){hitT=.14;const hd=f.duel&&knifeHead(f);hitFeedback(f,hd);stabSound();buzz('hzFlesh');punch=1;f.flash=.09;hurtFoe(f,f.duel?(hd?KNIFE_PVP*2:KNIFE_PVP):WEAPONS[KNIFE].dmg,hd,KNIFE)}}
 if(s.t>=MELEE.time)P.strike=null}
let punch=0; // the camera takes the impact
const turn=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);v.set(v.x*c+v.y*s,-v.x*s+v.y*c)}; // same sense as yaw

function stepPlayer(dt){if(P.offM&&!P.mantle)offWall();
 if(T>=P.swapT&&P.relWait){P.relWait=false;reload()}if(P.twirlAt&&T>=P.twirlAt){P.twirlAt=0;if(P.weapon===1&&!P.reload)twirl()} // a reload asked for during a swap starts once the gun is up
 P.cool-=dt;P.rest+=dt;P.hurtAt+=dt;
 if(P.reload){P.reload-=dt;if(P.reload<=0){const w=WEAPONS[P.weapon];
  if(w.each){P.mag[P.weapon]++;reloadRound(P.weapon,P.mag[P.weapon]===msize(P.weapon));P.reload=P.mag[P.weapon]<msize(P.weapon)?w.reload+P.reload:0}
  else{P.reload=0;P.mag[P.weapon]=msize(P.weapon);reloadEnd(P.weapon)}}}
 if(P.caught&&dragged(dt))return;
 if(P.tased&&tasing(dt))return;
 if(P.held&&heldStep(dt))return;
 if(P.caught||P.tased||P.down){P.mantle=null;if(!ZIP.wet())P.zip=null} // over water you are carried on to dry land first

 if(P.down){knocked(dt);return}
 if(P.mantle){stepMantle(dt);return}
 if(P.zip){ZIP.step(dt);return}
 const want=inputDir(),{f,s}=axes(),dYaw=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw));lastYaw=yaw;
 if(wantsSprint()&&!P.tired&&P.crouch)stand();
 const slowAim=held('aim')&&cfg.adsMove!=='unaffected';
 const sprint=wantsSprint()&&!P.tired&&!held('fire')&&!slowAim&&!P.slide&&!P.roll&&!P.crouch;
 if(sprint&&P.ground)spend(15.12*STAM*dt);
 if(P.rest>.6)P.st=Math.min(100,P.st+40*dt);
 if(P.st>=22.5)P.tired=false;
 if(P.hurtAt>4)P.hp=Math.min(duelOn()?duelHP():100,P.hp+15*dt);
 if(P.roll){P.roll=Math.max(0,P.roll-dt);P.vel.copy(P.dir).multiplyScalar(P.wallFlip!==null?SPEED.wallKick*1.2:P.sprintRoll?SPEED.sprintRoll:SPEED.roll)}
 else if(P.slide){P.slide=Math.max(0,P.slide-dt);P.vel.copy(P.dir).multiplyScalar(SPEED.slide+SPEED.slideKick*P.slide)}
 else if(!P.ground&&P.wallLock>0)P.wallLock-=dt;
 else if(!P.ground){
  // air: momentum follows the camera while a direction is held, and turning never bleeds speed
  if(want.lengthSq()){turn(P.vel,dYaw);
   if(P.chain){if(s&&dYaw*s<0)P.hopSpeed=Math.min(SPEED.hopMax,P.hopSpeed+Math.abs(dYaw)*SPEED.hopTurn);
    if(f){const a=Math.atan2(P.vel.x*want.y-P.vel.y*want.x,P.vel.dot(want));turn(P.vel,-Math.sign(a)*Math.min(Math.abs(a),7*dt))}}
   else{const keep=Math.max(P.vel.length(),SPEED.walk);P.vel.lerp(want.clone().setLength(keep),1-Math.exp(-5*dt))}}
  if(P.chain)P.vel.setLength(P.hopSpeed)}
 else{const sp=sprint?SPEED.sprint:P.crouch?SPEED.crouch:slowAim?SPEED.aim:SPEED.walk;
  // sideways input: 15% slower, and the build-up to it 10% slower (a diagonal gets its share of both)
  const mg=Math.hypot(f,s)||1,sk=Math.hypot(f,s*.85)/mg,sa=Math.abs(s)/mg;
  if(!(P.chain&&T-P.landed<=LATE*AIR))P.vel.lerp(want.multiplyScalar(sp*sk),1-Math.exp(-(usingPad()?30:18)*(1-.1*sa)*dt))}
 if(P.ground&&T-P.landed>DEAD_LATE*AIR)P.chain=0;
 noteAim();lowRoof();const h=height(),was=P.ground;
 stepStrike(dt);
 // a strike carries you at its own speed; your running speed is kept for afterwards
 const dash=P.strike&&P.strike.go>0,mx_=dash?P.strike.x*P.strike.go:P.vel.x*swift(),mz_=dash?P.strike.z*P.strike.go:P.vel.y*swift();
 const x0=P.p.x,z0=P.p.z;if(move(P,mx_*dt,mz_*dt,.4,h)&&!dash){if(P.chain&&!was)P.hopSpeed=Math.max(SPEED.hopMin,P.hopSpeed-8*dt);
  if(P.p.x===x0)closeGap('x',mx_*dt,h);if(P.p.z===z0)closeGap('z',mz_*dt,h)}
 P.vy-=22*dt;const oy=P.p.y;P.p.y+=P.vy*dt;
 if(P.vy>0&&hits(P.p.x,P.p.y,P.p.z,.4,h).length){P.p.y=oy;P.vy=0}
 const floor=floorAt({x:P.p.x,z:P.p.z,y:Math.max(oy,P.p.y)},.4);
 if(P.p.y<=floor||(was&&P.vy<=0&&P.p.y-floor<.45)){P.p.y=floor;P.vy=0;P.ground=true;if(!was)land()}else P.ground=false;
 if(P.ground)P.fy=P.p.y;
 if(!P.ground&&(startMantle()||T-P.jumpAt<.6&&autoWin())){P.anim=12;return} // a jump from further out: caught as soon as the window is in reach
 stepWall();
 if(P.ground&&P.back&&P.queued&&P.roll&&P.roll<P.rollLen*.18&&T-P.queued<1.2&&!P.tired&&P.st>=18*STAM*SLR)P.roll=0; // a slide is waiting: go from the backflip straight down into it
 if(P.ground&&!P.roll&&P.queued){if(T-P.queued<1.2&&!P.tired)slide();P.queued=0}
 if(cfg.crouchMode==='hold'&&!P.autoCr){if(!held('crouch'))stand();else if(P.ground&&!P.roll&&!P.slide&&!wantsSprint())P.crouch=true}
 P.anim=P.roll?(P.flip?2:P.back?18:1):P.slide?(P.slideSide?9:P.slideBack?10:3):P.crouch?4:!P.ground?5:sprint?6:0;
}
const muzzleFlash=new THREE.Mesh(new THREE.OctahedronGeometry(.085),new THREE.MeshBasicMaterial({color:0xffc46a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
muzzleFlash.scale.set(1,1,2.3);muzzleFlash.visible=false;me.gun.add(muzzleFlash);
const TIPS=CHARS.kit.HOLD.map((h,i)=>{const[u,y]=[[.74,.05],[.38,.052],[0,0],[.36,.055],[.67,.058],[.92,.046],[1.08,.1],[1.05,.062],[.505,.062]][i];return[h.at[0],h.at[1]+y*h.size,h.at[2]-u*h.size]});
// SMG skins: swap the gun (and its reload magazine) on any soldier
function setSmgSkin(o,sk){sk=SMG_SKINS[sk]?sk:'';o.sk=sk;const m=o.models&&o.models[3];if(!m)return;const w=m.children[1],r=o.rig&&o.rig[3];if(r){w.geometry=WEAPON_GEO[3](true,sk||undefined);if(r.mag)r.mag.geometry=magGeoFor(3,sk)}else w.geometry=CHARS.kit.skinGeo(3,sk)}
// rifle skin from the store (cosmetic; the server decides who owns it): 'magma' or ''
function setRifleSkin(o,sk){sk=sk==='magma'?sk:'';o.rk=sk;const m=o.models&&o.models[0];if(!m)return;const w=m.children[1],r=o.rig&&o.rig[0],mat=sk?MAGMA.material():CHARS.kit.gunMat;
 if(r){w.geometry=sk?MAGMA.geo(true):WEAPON_GEO[0](true);if(r.mag){r.mag.geometry=sk?MAGMA.magGeo():magGeoFor(0,'');r.mag.material=mat}}else w.geometry=sk?MAGMA.geo(false):CHARS.kit.gunGeo(0);
 w.material=mat;if(sk&&o===me)MAGMA.addEmbers(w);else MAGMA.dropEmbers(w)}
function setCharacter(){scene.remove(me.g);me=newMe();RIG.setup(me);setSmgSkin(me,cfg.smgSkin);setRifleSkin(me,cfg.rifleSkin||'');GUNSKIN.wear(me,cfg.gunSkins);me.gun.add(muzzleFlash);showWeapon(me,P.weapon)}
// ---------- what can hit you ----------
// Standing and crouched use a plain box. Slides, rolls and flips fold the body into shapes no box fits, so they are tested against round shapes on the
// skeleton: head, torso, arms and legs. Every character has the same skeleton and the sizes are fixed, so who you play never changes what can be hit
const SLIDE_REACH=1.9,SLIDE_SHAPE=[['hips','chest',.185,0],['chest','neck',.17,0],['thighR','shinR',.125,1],['thighL','shinL',.125,1],['shinR','footR',.1,1],['shinL','footL',.1,1],['uarmR','farmR',.085,0],['uarmL','farmL',.085,0],['farmR','handR',.07,0],['farmL','handL',.07,0]].map(([a,b,r,l])=>[BODY.ID[a],BODY.ID[b],r,l]),SLH={t:Infinity,head:false,legs:false},SLA=V(),SLB=V(),SLO=V(),SLD=V();
const LEGS_=['R','L'].map(q=>[BODY.ID['thigh'+q],BODY.ID['thigh'+q],BODY.ID['shin'+q],BODY.ID['foot'+q]]),SLK=[V(),V(),V(),V()];
// along the ray to a rod with round ends, both seen from the same place
function rayRod(o,d,a,b,r){const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,ox=o.x-a.x,oy=o.y-a.y,oz=o.z-a.z,bb=bx*bx+by*by+bz*bz,bd=bx*d.x+by*d.y+bz*d.z,bo=bx*ox+by*oy+bz*oz,od=ox*d.x+oy*d.y+oz*d.z,oo=ox*ox+oy*oy+oz*oz,A=bb-bd*bd;
 if(A>1e-7){const B=bb*od-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;if(h<0)return Infinity;const t=(-B-Math.sqrt(h))/A,y=bo+t*bd;if(y>0&&y<bb)return t>=0?t:Infinity;
  const e=y<=0?0:1,px=ox-bx*e,py=oy-by*e,pz=oz-bz*e,m=px*d.x+py*d.y+pz*d.z,q=m*m-(px*px+py*py+pz*pz-r*r);if(q<0)return Infinity;const u=-m-Math.sqrt(q);return u>=0?u:Infinity}
 const q=od*od-(oo-r*r);if(q<0)return Infinity;const u=-od-Math.sqrt(q);return u>=0?u:Infinity}
// what a ray meets on a sliding, rolling or flipping body: how far, and whether it is the head or the legs
function slideHit(o,from,dir,len){SLH.t=Infinity;SLH.head=SLH.legs=false;const g=o.g.position,x=from.x-g.x,y=from.y-g.y,z=from.z-g.z,al=Math.max(0,Math.min(len,-(x*dir.x+(y-1)*dir.y+z*dir.z))),ex=x+dir.x*al,ey=y-1+dir.y*al,ez=z+dir.z*al;if(ex*ex+ey*ey+ez*ez>SLIDE_REACH*SLIDE_REACH)return SLH;
 const c=Math.cos(o.g.rotation.y),s=Math.sin(o.g.rotation.y),r=o.body.rig,h=BODY.ID.head;SLO.set(c*x-s*z,y,s*x+c*z);SLD.set(c*dir.x-s*dir.z,dir.y,s*dir.x+c*dir.z);
 SLA.set(0,.07,0).applyQuaternion(r.q[h]).add(r.pos[h]);SLB.set(0,.17,0).applyQuaternion(r.q[h]).add(r.pos[h]);let t=rayRod(SLO,SLD,SLA,SLB,.165);if(t<len){SLH.t=t;SLH.head=true}
 const k=r.long?1/r.long[LEGS_[0][0]]:1;if(k!==1)for(const[i,[,th,sh,ft]]of LEGS_.entries()){const A=SLK[i*2],B=SLK[i*2+1];A.copy(r.pos[sh]).sub(r.pos[th]).multiplyScalar(k).add(r.pos[th]);B.copy(r.pos[ft]).sub(r.pos[sh]).multiplyScalar(k).add(A)} // longer legs count as legs of the usual length
 const at=i=>{if(k!==1)for(let n=0;n<2;n++){if(i===LEGS_[n][2])return SLK[n*2];if(i===LEGS_[n][3])return SLK[n*2+1]}return r.pos[i]};
 for(const[a,b,w,l]of SLIDE_SHAPE){t=rayRod(SLO,SLD,at(a),at(b),w);if(t<len&&t<SLH.t){SLH.t=t;SLH.head=false;SLH.legs=!!l}}return SLH}
// another player in a slide, roll or flip, drawn by this game
const FOLDED=[,1,1,1,,,,,,1,1];FOLDED[18]=1;const sliding=f=>!!(f.duel&&f.o&&f.o.body&&f.a&&FOLDED[f.a[0]]);
const seated=()=>!P.down&&(P.roll>0||P.slide>0||(me.a&&(me.a.seat>.05||me.a.prone>.05))); // includes the moment of getting back up
// distance along the ray to you, or Infinity
function hitMe(o,d,len){
 if(!seated()){const h=P.slide||P.roll||P.down?1.1:P.crouch?1.55:2.15,t=rayBox(o,d,{x0:P.p.x-.45,x1:P.p.x+.45,y0:P.p.y,y1:P.p.y+h,z0:P.p.z-.45,z1:P.p.z+.45},len);return t<len?t:Infinity}
 return slideHit(me,o,d,len).t}
// which way the pose leans: a side slide, a side flip, or the side your legs swing over a low ledge (away from the hand on it)
const poseSide=()=>P.zip?shoulder:P.anim===9?P.slideSide:P.mantle?P.mantle.small||P.mantle.vault?shoulder*(P.mantle.win?2:1):0:P.roll&&P.wallFlip!==null?2:P.flip; // 2 in a backflip: stretched out, off a wall
function poseMe(dt){me.moved=true;const off_=P.roll>0&&P.wallFlip!==null,turned=off_?2:(P.roll&&!P.flip&&!P.back)||(P.slide&&!P.slideSide&&!P.slideBack),face=off_?P.wallFlip:P.mantle?Math.atan2(-P.mantle.ix,-P.mantle.iz):turned?Math.atan2(-P.dir.x,-P.dir.y):yaw;me.g.position.copy(P.p);
 // the body swings into a slide or roll over a few frames; looking around stays instant
 me.swing=(me.swing===undefined?0:me.swing)*Math.exp(-18*dt);if(P.mantle)me.swing=0;if(turned!==me.turned){const ry=me.ry===undefined?me.g.rotation.y:me.ry;me.swing=Math.atan2(Math.sin(ry-face),Math.cos(ry-face));me.turned=turned}
 me.ry=face+me.swing;me.g.rotation.set(0,me.ry,0);
 if(me.born!==P.born){me.born=P.born;me.swp=null} // a new life starts with the gun already up
 const wv=me.wv=SWAP.see(me,P.weapon,yyN,dt);me.swFP=!!(cfg.fp&&!CINE.on&&!FOSSIL.cine&&state==='play'&&P.alive&&!P.kn);
 const armed=P.weapon!==KNIFE&&!P.down,kick=armed?Math.max(0,Math.min(1,(flashSpread-.45)/.55)):0;
 me.knife=wv===KNIFE&&!P.down;me.strike=me.knife&&P.strike?Math.max(.01,Math.min(1,P.strike.t/MELEE.time)):0;
 me.pumpK=shotPump();const pm=me.models[SHOTGUN]&&me.models[SHOTGUN].pump;if(pm)pm.position.z=me.pumpK*PUMP_TRAVEL;const lv=me.models[LONG]&&me.models[LONG].lever;if(lv)lv.rotation.x=shotLever()*LEVER.swing;
 showWeapon(me,wv);animate(me,P.anim,P.kn?.5:P.mantle?mantleProg(P.mantle):P.down?1-P.down/TACKLE.down:P.roll?1-P.roll/P.rollLen:P.slide?1-P.slide/.75:0,P.vel.length(),poseSide(),shoulder,dt,{ads:armed&&playing()&&held('aim'),firing:armed&&playing()&&held('fire'),reload:P.reload>0,pitch:me.swFP?0:pitch,kick}); // in first person the whole view model is tipped with your eyes instead (fpTilt, camera)
 if(cfg.fp&&!CINE.on&&!FOSSIL.cine)FPB.legs(me,P.anim,dt); // first person: both hands stay on the gun in a flip, and the legs are staged for the view from inside
 RIG.step(me,dt,wv);
 spinRevolver(dt);
 me.lip=P.zip?[P.p.y+2.2,0]:P.mantle?[P.mantle.y,(P.mantle.hx+P.mantle.ix*P.mantle.off-P.p.x)*P.mantle.ix+(P.mantle.hz+P.mantle.iz*P.mantle.off-P.p.z)*P.mantle.iz]:null;
 BODY.pose(me,dt,P.anim,{pitch,snap:!!cfg.fp,hands:BODY.hands(me,wv),square:armed&&(held('aim')||held('fire'))?.48:.4});
 bladeTrail(me,dt);
 muzzleFlash.visible=kick>.35&&P.weapon!==PISTOL;if(muzzleFlash.visible){muzzleFlash.position.set(...TIPS[P.weapon]);
  if(me.extend>.03&&P.reload<=0&&me.rig[P.weapon]){const r=me.rig[P.weapon];muzzleFlash.position.add(RIG.aimHold(P.weapon).sub(r.home).multiplyScalar(me.extend));}muzzleFlash.rotation.z=Math.random()*3}}

const PIVOT=new THREE.Vector3(0,-.03,-.05),PV=new THREE.Vector3();
function spinRevolver(dt){const w=me.models[1].children[1];if(!w||P.reload>0&&P.weapon===1)return;if(!w.userData.home)w.userData.home=w.position.clone();
 P.twirl=Math.max(0,(P.twirl||0)-dt);const k=P.twirl?1-P.twirl/.55:0,a=-k*k*(3-2*k)*Math.PI*4;
 w.rotation.x=a;PV.copy(PIVOT).multiplyScalar(w.scale.x);w.position.copy(w.userData.home);if(me.extend>.03&&me.rig)w.position.lerp(RIG.aimHold(1),me.extend);w.position.add(PV);PV.applyAxisAngle(AXIS_X,a);w.position.sub(PV)}
const AXIS_X=new THREE.Vector3(1,0,0);
RIG.setup(me);setSmgSkin(me,cfg.smgSkin);setRifleSkin(me,cfg.rifleSkin||'');GUNSKIN.wear(me,cfg.gunSkins);
// ---------- shooting ----------
const aim=V();let blocked=false,hitT=0,hurt=0;
// where hits came from: the HUD draws a red arc round the crosshair toward each source for 1.6 s
const hitMarks=[];
function markHit(x,z){if(x===undefined||x===null){let best=null,bd=60;for(const f of foes){const d=Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z);if(d<bd){bd=d;best=f.p}}if(!best)return;x=best.x;z=best.z}
 if(Math.hypot(x-P.p.x,z-P.p.z)<.3)return;const m=hitMarks.find(k=>Math.abs(Math.atan2(k.x-P.p.x,k.z-P.p.z)-Math.atan2(x-P.p.x,z-P.p.z))<.25);if(m){m.x=x;m.z=z;m.t=1.6;return}hitMarks.push({x,z,t:1.6});if(hitMarks.length>8)hitMarks.shift()}
function muzzle(){const back=P.slide&&P.slideBack,h=back?.63:P.slide?.8:P.crouch?1.15:1.65,x=(back?.1:.36)*shoulder;return V().set(P.p.x+Math.cos(yaw)*x,P.p.y+h,P.p.z-Math.sin(yaw)*x)}
const isLow=f=>f.anim===1||f.anim===2||f.anim===3;
// While the boss slides or tumbles, his hit boxes sit on the head, chest, knees and feet exactly as last drawn
const HP=V(),SKEL=[['head',.13,.22,true,false],['chest',.06,.34,false,false],['hips',0,.28,false,false],['shinL',0,.19,false,true],['shinR',0,.19,false,true],['footL',0,.19,false,true],['footR',0,.19,false,true]];
function pose(f){f.g.updateMatrixWorld(true);f.vol=SKEL.map(([n,up,h,head,legs])=>{BODY.point(f,n,HP,up);return{x0:HP.x-h,x1:HP.x+h,y0:HP.y-h,y1:HP.y+h,z0:HP.z-h,z1:HP.z+h,head,legs}})}
// a survivor's head box sits where his head is drawn: leaning into a run carries it well ahead of his feet
const HB={x:0,z:0,y0:0,y1:0,dx:0,dz:0};function headBox(f){const p=f.p,hy=f.hy||1;HB.x=p.x;HB.z=p.z;HB.dx=HB.dz=0;HB.y0=p.y+1.75*hy;HB.y1=p.y+2.2*hy;const st=f.duel&&f.o&&f.o.body&&f.a?f.a[0]:-1;
 if((st===0||st===6||st===5)&&hy>.85){BODY.point(f.o,'head',HP,.13);const g=f.o.g.position,x=HP.x-g.x,z=HP.z-g.z,y=Math.max(-.4,Math.min(0,HP.y-g.y-1.92));if(x*x+z*z<.8){HB.x+=x;HB.z+=z;HB.dx=x*.55;HB.dz=z*.55;HB.y0+=y;HB.y1+=y}}return HB}
// and the body box reaches forward with the chest (it keeps everything it covered before)
const reachBox=(p,H,bw,y1)=>({x0:p.x-bw+Math.min(0,H.dx),x1:p.x+bw+Math.max(0,H.dx),y0:p.y,y1,z0:p.z-bw+Math.min(0,H.dz),z1:p.z+bw+Math.max(0,H.dz)});
function cast(o,d,max){let t=rayWorld(o,d,max),foe=null,head=false,legs=false;for(const f of duelT.length?[...foes,...duelT]:foes){const p=f.p;
 if(f.ray){const tr=f.ray(o,d,t);if(tr<t){t=tr;foe=f;head=legs=false}continue}
 if(f.vol){for(const v of f.vol){const tv=rayBox(o,d,v,t);if(tv<t){t=tv;foe=f;head=v.head;legs=v.legs}}continue}
 if(sliding(f)){const q=slideHit(f.o,o,d,t);if(q.t<t){t=q.t;foe=f;head=q.head;legs=q.legs}continue}
 const ws=f.ws||1,hy=f.hy||1,hw=.25*ws,bw=.45*ws;
 const H=headBox(f),neck=H.y0,th=rayBox(o,d,{x0:H.x-hw,x1:H.x+hw,y0:H.y0,y1:H.y1,z0:H.z-hw,z1:H.z+hw},t);if(th<t){t=th;foe=f;head=true;legs=false}
 const tb=rayBox(o,d,reachBox(p,H,bw,neck),t);if(tb<t){t=tb;foe=f;head=false;legs=o.y+d.y*tb<p.y+.95*hy}}return{t,foe,head,legs}}
function trace(spread){const d=V();cam.getWorldDirection(d);
 // through the scope the bullet leaves from your eye: what is on the crosshair is what you hit
 if(scoped){const s=cast(cam.position,d,300);aim.copy(cam.position).addScaledVector(d,s.t);blocked=false;return{m:muzzle(),end:aim.clone(),foe:s.foe,head:s.head,legs:s.legs,dist:s.t,dir:d}}
 const o=cam.position.clone();o.addScaledVector(d,Math.max(0,V().subVectors(P.p,o).dot(d)));
 const sight=cast(o,d,200);aim.copy(o).addScaledVector(d,sight.t);
 const m=muzzle(),md=V().subVectors(aim,m);let len=md.length();md.normalize();
 if(spread){const side=V().crossVectors(md,V().set(0,1,0)).normalize(),up=V().crossVectors(side,md),a=Math.random()*6.283,k=.06+Math.random()*.11;
  md.addScaledVector(side,Math.cos(a)*k).addScaledVector(up,Math.sin(a)*k).normalize();len=200}
 const gun=cast(m,md,len+.3);
 blocked=!spread&&((gun.t<len-.2&&gun.foe!==sight.foe)||(!gun.foe&&gun.t<1.6));return{m,end:m.clone().addScaledVector(md,Math.min(gun.t,len)),foe:gun.foe,head:gun.head,legs:gun.legs,dist:gun.t,dir:md}}
// small bursts where shotgun pellets land (a fixed pool, so firing creates nothing)
const burstMat=new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),burstGeo=new THREE.OctahedronGeometry(1,0);
const bursts=[...Array(30)].map(()=>{const m=new THREE.Mesh(burstGeo,burstMat);m.visible=false;scene.add(m);return{m,t:0}});let burstAt=0;
function burst(p){const b=bursts[burstAt++%bursts.length];b.m.position.copy(p);b.t=.14;b.m.visible=true}
// the shield shattering: shards, one expanding ring and a flash of the bar. All over in .45 s, like the sound
const shardMat=new THREE.MeshBasicMaterial({color:0x8fe8ff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),shardGeo=new THREE.TetrahedronGeometry(1);
const shards=[...Array(16)].map(()=>{const m=new THREE.Mesh(shardGeo,shardMat);m.visible=false;scene.add(m);return{m,v:V()}});
const halo=new THREE.Mesh(new THREE.RingGeometry(.9,1,24),shardMat.clone());halo.visible=false;scene.add(halo);
let breakT=0;
// each boss pops its two shield bars in its own colours (outer bar first): the same pair as its entrance card, with Doug blue and red, Expell green and purple, Eugene two greens, DeBandit two golds
const BREAK_COL=[[0xc8955a,0xd8332a],[0x2f6bff,0xff3030],[0xff7ac8,0xffd1ec],[0x9a9a9a,0xff6a20],[0x6bff8a,0x2fb85a],[0x58d86a,0xa070ff],[0x58e08a,0xffb347],[0xf2b81c,0xffe27a]];
const hex6=n=>'#'+n.toString(16).padStart(6,'0');
// Shroom Shaman's shields pop in every colour: a rainbow of shards, a ring that cycles hue, a rainbow flash and label
const rbMats=[...Array(16)].map((_,i)=>shardMat.clone()),rb=rbMats.forEach((m,i)=>m.color.setHSL(i/16,1,.6));let rainbow=false;
// players choose their own shield colour from the same set (Select Character); cyan is the default
const SHIELD_KEY={johnny:0,doug:1,phylis:2,niner:3,eugene:4,expell:5,shaman:6,bandit:7},SHIELD_OPTS=[['cyan','Cyan'],['johnny','Tan and red'],['doug','Blue and red'],['phylis','Pinks'],['niner','Grey and orange'],['eugene','Greens'],['expell','Green and purple'],['shaman','Rainbow'],['bandit','Gold']];
function breakFx(f,last=true){const size=cfg.brkFx,bi=f.boss?f.kind:SHIELD_KEY[f.sc]===undefined?-1:SHIELD_KEY[f.sc];rainbow=bi===SHAMAN;const bc=BREAK_COL[bi]?BREAK_COL[bi][last?1:0]:0x8fe8ff;shardMat.color.setHex(bc);halo.material.color.setHex(bc);shards.forEach((s,i)=>{s.m.material=rainbow?rbMats[i]:shardMat});$('bflash').classList.toggle('rb',rainbow);$('broke').classList.toggle('rb',rainbow);$('bflash').style.setProperty('--bf',hex6(bc)+'66');$('broke').style.color=rainbow?'':hex6(bc);breakT=size?.6:0;const at=V().set(f.p.x,f.p.y+1.3,f.p.z);halo.position.copy(at);halo.visible=!!size;
 shards.forEach((s,i)=>{const a=i/shards.length*6.283,u=Math.random()*6-1.5;s.v.set(Math.cos(a)*(3+Math.random()*3),u,Math.sin(a)*(3+Math.random()*3));s.m.position.copy(at);s.m.visible=!!size});punch=Math.max(punch,last?1:.6);
 if(size){const e=$('bflash');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
 const bar=$('boss');bar.classList.remove('broke');$('broke').textContent=last?'SHIELD BROKEN':'OUTER SHIELD BROKEN';if(cfg.brkText){void bar.offsetWidth;bar.classList.add('broke')}}
function stepBreak(dt){if(breakT<=0)return;breakT-=dt;const k=Math.max(0,breakT/.6);
 for(const s of shards){s.v.y-=9*dt;s.m.position.addScaledVector(s.v,dt);s.m.scale.setScalar(.14*k*cfg.brkFx);s.m.rotation.x+=dt*14;s.m.rotation.y+=dt*11;s.m.visible=k>0}
 if(rainbow)halo.material.color.setHSL((T*2.2)%1,1,.6);halo.quaternion.copy(cam.quaternion);halo.scale.setScalar((.5+(1-k)*1.8)*cfg.brkFx);halo.material.opacity=k*.8;halo.visible=k>0}
function stepBursts(dt){stepBreak(dt);for(const b of bursts)if(b.m.visible){b.t-=dt;b.m.scale.setScalar(.05+(.14-b.t)*1.3);if(b.t<=0)b.m.visible=false}}
function landed(foe,dmg,head){if(foe.range===true)return RANGE.shot(foe);hitT=.12;hitFeedback(foe,head);foe.flash=.06;hurtFoe(foe,dmg,head)}
// ten pellets: one dead centre, three close round it, six wide
// ten rays: one dead centre, three close round it, six wide. The shotgun and Johnny's lasso both use it
function pellets(dir,spread,turn){const right=V().crossVectors(dir,V().set(0,1,0)).normalize(),up=V().crossVectors(right,dir),out=[];
 for(let i=0;i<10;i++){const ring=i===0?0:i<4?.45:1,a=turn+(i<4?i/3:i/6)*6.283,k=ring*spread*(.85+Math.random()*.3);
  out.push(dir.clone().addScaledVector(right,Math.cos(a)*k).addScaledVector(up,Math.sin(a)*k).normalize())}
 return out}
const LASSO_SPREAD=.088;
function blast(r){const from=TRC.myMuzzle().clone(),got=new Map(),w=WEAPONS[SHOTGUN];
 pellets(r.dir,held('aim')?w.ads:w.hip,Math.random()*6.28).forEach((d,i)=>{const c=cast(r.m,d,49),end=r.m.clone().addScaledVector(d,c.t);
  TRC.shot(from,end,SHOTGUN,c.foe?c.head?2:1:c.t<49?0:-1,cfg.character,false,i>0);if(!i)TRC.mine(end,SHOTGUN,c.foe?c.head?2:1:c.t<49?0:-1);
  if(c.foe){const g=got.get(c.foe)||{n:0,head:false};g.n+=power(w,c.t,c.head,c.legs);g.head=g.head||c.head;got.set(c.foe,g)}});
 for(const[foe,g]of got)landed(foe,Math.round(g.n),g.head);
 return got.size>0}
// shotgun pump after a shot: the forend (and the support hand) slide back, reaching the bottom of the stroke when the rack sound is loudest (0.22 s into the clip, which starts RACK_AT after the shot), then forward again by the time you can fire
const RACK_AT=.09,RACK_PEAK=.31;
function shotPump(){if(P.weapon!==SHOTGUN||P.reload||!(P.ready[SHOTGUN]>0))return 0;const t=T-(P.ready[SHOTGUN]-WEAPONS[SHOTGUN].rate),e=x=>x*x*(3-2*x);
 if(t<RACK_AT||t>=WEAPONS[SHOTGUN].rate)return 0;return t<RACK_PEAK?e((t-RACK_AT)/(RACK_PEAK-RACK_AT)):e(1-(t-RACK_PEAK)/(WEAPONS[SHOTGUN].rate-RACK_PEAK))}
// long rifle: the lever drops and comes back up between shots
function shotLever(){if(P.weapon!==LONG||P.reload||!(P.ready[LONG]>0))return 0;const r=WEAPONS[LONG].rate,k=(T-(P.ready[LONG]-r))/r;return k<.15||k>=.95?0:Math.sin((k-.15)/.8*Math.PI)}
function fire(){if(P.weapon===ROCKET){if(P.rocket&&ffaOn())fireRocket();return}const i=P.weapon,w=WEAPONS[i],r=trace(i===SNIPER&&!scoped);P.mag[i]--;tally.shots++;P.twirl=0;buzz('hzFire');
 P.cool=w.auto?Math.max(P.cool,-.02)+w.rate:w.rate;P.ready[i]=T+w.rate;flashSpread=1;
 gunSound(i);
 if(i===SHOTGUN){if(blast(r))tally.hits++} // a shell counts once, however many pellets land
 else{const hit=r.foe?r.head?2:1:r.dist>=199||r.end.distanceTo(r.m)>=199?-1:0;TRC.shot(TRC.myMuzzle(),r.end,i,hit,cfg.character);TRC.mine(r.end,i,hit);
  if(r.foe)tally.hits++;
  if(r.foe)landed(r.foe,w.half&&r.foe.boss?Math.ceil((r.foe.max+r.foe.smax-(BB.on?BB_SHIELD*tough():0))/2/(evoMode?1:squadUp())):Math.round(power(w,r.dist,r.head,r.legs)),r.head)}
 if(!P.mag[i])reload()}
// a shield soaks damage first; whatever is left over reaches health
function soak(f,n){const s=Math.min(f.shield||0,n);if(s)f.shield-=s;f.hp-=n-s}
function hitFeedback(foe,head){if(!foe.boss){buzz('hzHit');head?tokenSound():hitSound();$('hit').style.color=head?'#ff5040':'#fff';return}
 if(foe.shield>0){shieldSound();buzz('hzShield');$('hit').style.color='#46d6ff'}else{fleshSound();if(head)tokenSound();buzz('hzFlesh');$('hit').style.color=head?'#ff5040':'#ffb060'}}
function hurtFoe(f,n,head,w){if(FOSSIL.on)return;f.myHitT=performance.now();if(f.duel)return net.hitMate(f,n,head,w);if(net.role==='client')return net.report(f.id,n,head);
 soak(f,n);if(f.hp<=0){f.kb=myself()?.peer;removeFoe(f);kills++;if(head)hkills++;feedKill('You',f,w===undefined?P.weapon:w,head,true,net.role==='host'?myself()?.peer:null)}} // hkills: kills whose last hit was a headshot (pays double coins)
function removeFoe(f){const i=foes.indexOf(f);if(i<0)return;foes.splice(i,1);die(f);if(f.boss){bossDown();FOSSIL.down(f);if(BB.on)BB.downs++;else if(f.kind===8)chiefBeaten();else if(!evoMode)RAIDERS.warm(f.kind,bandana,true);
 // the eighth Evolved boss ends the run: stop the clock here and make the player safe while he falls
 if(evoMode&&wave>=8&&net.role!=='client'&&(P.alive||net.match)){evoDone=matchTime;waveWait=2.5;P.caught=null;for(const s of shots.splice(0))scene.remove(s.m);clearAbilities()}}}
// dead raiders are out of the game at once (no hit box, no shooting); what is left only plays out on screen
function die(f){if(f.hench)henDown(f);if(f.boss)voiceDie(f);if(f.boss&&f.kind===EXPELL)whirl(f,false);if(f.boss&&f.kind===1)sirenStop();if(f.boss)deathFx(f);const g=f.g,back=V().set(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)),room=rayWorld(V().set(f.p.x,f.p.y+1,f.p.z),back,2.4);
 g.rotation.order='YXZ';f.base=g.scale.clone();f.b.scale.setScalar(1);f.b.position.set(0,1.14,0);f.b.rotation.set(0,0,0);
 corpses.push({f,t:0,way:room>2?1:-1,twist:(Math.random()-.5)*.7,mats:null});if(corpses.length>14)bury(corpses.shift())}
function bury(c){scene.remove(c.f.g);BODY.free(c.f);if(c.mats)c.mats.forEach(m=>m.dispose())}
function clearCorpses(){clearFx();corpses.splice(0).forEach(bury)}
function stepCorpses(dt){for(let i=corpses.length-1;i>=0;i--){const c=corpses[i],f=c.f,g=f.g;c.t+=dt;
 if(c.t>=3){bury(c);corpses.splice(i,1);continue}
 const k=Math.min(1,c.t/.6),e=k*k,knee=Math.sin(Math.min(1,c.t/.45)*Math.PI);
 f.p.y=Math.max(floorAt(f.p,.3),f.p.y-9*dt);g.position.set(f.p.x,f.p.y+.2*e,f.p.z);g.rotation.x=c.way*1.52*e;g.rotation.z=c.twist*e;
 legPose(f,.55*knee+.1*e,-1.3*knee-.15*e,-.2*knee,-.7*knee-.3*e);f.gun.rotation.x=-1.1*e*c.way;BODY.pose(f,dt,7,{hands:f.grip||BODY.GRIP[0],dead:Math.max(.001,k)});
 if(c.t>2){if(!c.mats){const map=new Map();g.traverse(m=>{if(!m.isMesh)return;let n=map.get(m.material);if(!n){n=m.material.clone();n.transparent=true;map.set(m.material,n)}m.material=n;m.castShadow=false});c.mats=[...map.values()]}
  const a=3-c.t;c.mats.forEach(m=>m.opacity=a);g.position.y-=(1-a)*.3;g.scale.copy(f.base).multiplyScalar(1-(1-a)*.12)}}}

// ---------- raiders (simulated by you when solo, by the host in a lobby) ----------
// Original, Hard, Hardcore, co-op and Survival climb 8/15 as fast: wave 16 is as hard as wave 9 used to be. Evolved keeps its old curve.
const dw=w=>BB.on?1:evoMode?w:1+(Math.max(1,w)-1)*8/15;
const bossHP=w=>Math.round(150*Math.pow(1.02,Math.max(0,dw(w)-1))); // +2% each wave
const bossShield=w=>Math.round(250*Math.pow(1.02,Math.max(0,dw(w)-1))); // two shield bars of 125 on top of health (+2% each wave, like health)
const shieldBars=f=>BB.bars(f.shield,f.smax,f.bars||2);
const bossTitle=f=>(f.kind===8?'CHIEF ':f.evolved?'EVOLVED ':'')+BOSSES[f.kind].name.toUpperCase()+(f.healing>0?' · HEALING':f.jk?' · JACKED YA!'+(f.jkTot?' +'+f.jkTot:''):'');
function makeFoe(id,p,boss,kind=0,evolved=false){const f=boss?BM.model(kind,evolved):RAIDERS.make(raiderStyle,bandana);
 Object.assign(f,{id,born:T,p:p.clone(),to:p.clone(),face:0,boss:!!boss,kind,evolved:!!evolved,hp:boss?Math.round(bossHP(wave)*tough()):Math.round(RAID_HP*raid('n')*hup()),shield:boss?Math.round((bossShield(wave)+(BB.on?BB_SHIELD:0))*tough()):0,bars:BB.on?4:2,skillT:kind===NINER?TACKLE.every:8,act:0,actT:0,lashT:0,smacked:false,anim:0,prog:0,dir:0,cool:1.5+Math.random()*2,flash:0,side:Math.random()<.5?1:-1,healT:0,healing:0,jacked:false});
 f.max=f.hp;f.lastHp=f.hp;f.smax=f.lastShield=f.shield;if(boss){$('boss').classList.remove('broke');$('angry').classList.remove('on');if(BB.on){f.born=-99;if(BB.speaks(f))voiceSpawn(f)}else{bossTheme(kind);showIntro(f)}buzz('hzBoss')}else vary(f);f.g.position.copy(p);foes.push(f);return f}
function spawn(targets){flow(targets);const n=spawnPoint(targets,24,48);makeFoe(++foeId,V().set(n.x,n.y,n.z))}
// ---------- the wave boss: a raider who moves like you do. Everything he does scales with the wave ----------
// beating Amethyst unlocks her (kept on this device; co-op teammates each get her when she falls on their screen)
function chiefBeaten(){if(!cfg.chiefs)cfg.chiefs={};const first=!cfg.chiefs.amethyst;cfg.chiefs.amethyst=1;cfg.events=Object.assign(cfg.events||{},{amethyst:1});saveCfg();if(first){const m=$('msg');chiefNote='AMETHYST UNLOCKED · pick her in Select Character';setTimeout(()=>{chiefNote=''},9000)}}
let chiefNote='';
const BOSS_DMG=13.2;let lastKind=-1;
// every set of eight waves is a fresh shuffle of all eight; from wave 9 they return Evolved, with a gun in each hand
let bag=[];
function shuffle8(){const b=[0,1,2,3,4,5,6,7];for(let i=7;i;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}if(b[0]===lastKind)[b[0],b[7]]=[b[7],b[0]];return b}
// each set of eight is dealt once, as its first wave begins, so the boss can be got ready in the background before he arrives
let bagFor=0;
function lineUp(w){const slot=(Math.max(1,w)-1)%8;if(!bag.length||(!slot&&bagFor!==w)){bag=shuffle8();bagFor=w}return bag[slot]}
// Survival lobbies: two different bosses a wave (two slots of the shuffle each, so four waves per set), and twice the raiders
const dbl=()=>net.mode==='survival'&&!!net.match;let bossLeft=0,bossGap=0;
function twoKinds(w){const a=((Math.max(1,w)-1)*2)%8;if(!bag.length||(!a&&bagFor!==w)){bag=shuffle8();bagFor=w}return[bag[a],bag[a+1]]}
// special event: Amethyst is the boss of wave 9 solo, 12 for a duo, 16 for a trio, in Original (any difficulty)
// squad size only counts in a real match, and she is owed once per run: from her wave on she is the boss until she has turned up
let chiefSeen=false;const chiefAt=()=>{const n=net.match?party:1;return n>=3?16:n===2?12:9},chiefWave=w=>!chiefSeen&&w>=chiefAt()&&!evoMode&&!dbl()&&!duelOn()&&!ffaOn();
function pickBoss(w,i=0){if(chiefWave(w))return[8,true];return dbl()?[twoKinds(w)[i],w>8]:[lineUp(w),evoMode||w>8]}
// how each gun fights: shots per burst, gap, pause, damage, scatter and bullet speed (times the boss's base)
const GUNPLAY={0:{burst:s=>2+Math.floor(s*3),gap:.16,pause:1,dmg:1,spread:1,speed:1},1:{burst:()=>1,gap:0,pause:.9,dmg:1.7,spread:.6,speed:1.15},
 3:{burst:s=>5+Math.floor(s*5),gap:.09,pause:1,dmg:.5,spread:1.5,speed:1},5:{burst:()=>1,gap:0,pause:1.35,dmg:2.3,spread:.3,speed:1.7}};
function leech(id,n){if(net.role==='client'){net.leech[id]=(net.leech[id]||0)+n;return}
 const f=foes.find(f=>f.id===id);if(f&&f.jacked)f.hp=Math.max(f.hp,Math.min(f.max*.75,f.hp+n*(f.hench?HEN.mini:1)))}
// the tile next to you that is furthest from every player
function fleeStep(f){const n=nodeAt(f.p);if(!n)return null;let best=null,bd=n.d;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(const m of cellAt(n.i+a,n.j+b))if(m.d<1e8&&m.d>bd&&walkable(n,m)){bd=m.d;best=m}return best}
function spawnBoss(targets,i=0){flow(targets);const n=spawnPoint(targets,14,30);
 const[kind,evolved]=BB.on?[BB.picks[i],BB.picks[i]===8]:pickBoss(wave,i);lastKind=kind===8?-1:kind;if(kind===8)chiefSeen=true;const f=makeFoe(++foeId,V().set(n.x,n.y,n.z),true,kind,evolved);Object.assign(f,{vx:0,vz:0,vy:0,ground:true,move:0,len:1,next:1,strafeT:0,hops:0,mx:0,mz:0,cool:1.5,burst:0});if(kind===8){f.cool=1;f.next=1.2}} // Amethyst comes in shooting, phone or no phone
function stepBoss(f,dt,targets){
 const skill=bossSkillAt(); // 0 to 1: grows with the wave, and starts higher on the harder tiers
 let tp=targets[0];for(const t of targets)if(f.p.distanceToSquared(t)<f.p.distanceToSquared(tp))tp=t;
 const dx=tp.x-f.p.x,dz=tp.z-f.p.z,dist=Math.hypot(dx,dz)||1,nx=dx/dist,nz=dz/dist;
 const eye=V().set(f.p.x,f.p.y+(isLow(f)?1.1:1.7),f.p.z),to=V().set(tp.x,tp.y+(tp.low?.8:1.4),tp.z).sub(eye),len=to.length();to.normalize();
 const sees=rayWorld(eye,to,len)>=len-.01,tm=TIER_MOVE[bossTier()],ag=(f.kind===BANDIT?1+.5*Math.max(0,1-f.hp/f.max):f.kind===8?1.05:1)*tm,run=(4.56+4*skill)*ag,rush=run/tm; // DeBandit grows more aggressive as his health drops: 0% at full health, 49.5% at 1 of 100 (speed, weaving, tricks, shooting pace). base values are 5% down; the per-wave increases are untouched
 if(f.kind===SHAMAN){f.healT=Math.max(0,f.healT-dt);
  if(f.healing>0){f.healing-=dt;if(f.healing<=0){f.healing=0;f.hp=f.max}}else if(!f.healT&&f.hp<f.max*.75){f.healing=.6;f.healT=15}}
 if(f.kind===BANDIT){if(f.hp<f.max*.4)f.jacked=true;else if(f.hp>=f.max*.75)f.jacked=false}
 const flee=f.kind===SHAMAN&&f.hp<f.max*.3&&f.healT>0&&!f.healing;
 // where to head: close the distance on foot, then strafe and weave in the fight
 f.strafeT-=dt;if(f.strafeT<=0){f.side*=-1;f.strafeT=(1.365-.8*skill)*(.6+Math.random()*.8)/ag}
 let mx,mz;
 if(flee){const n=fleeStep(f);mx=n?n.x-f.p.x:-nz*f.side-nx*.3;mz=n?n.z-f.p.z:nx*f.side-nz*.3}
 else if(sees&&dist<24&&Math.abs(tp.y-f.p.y)<2){const push=dist>13?.7:dist<7?-.7:0;mx=-nz*f.side+nx*push;mz=nx*f.side+nz*push}
 else{const n=nextStep(f);if(n){mx=n.x-f.p.x;mz=n.z-f.p.z}else{mx=nx;mz=nz}}
 const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;
 if(f.move){f.move-=dt;if(f.move<=0){f.move=0;f.anim=0}}
 if(!f.act&&(henBusy()||BB.on&&foes.some(o=>o!==f&&o.boss&&o.act!==16&&bossBusy(o))))f.skillT=Math.max(f.skillT,.25); // never two special attacks at once
 bossSkill(f,dt,tp,dist,sees,len);
 if(f.kind===NINER&&f.act){f.move=f.hops=0;f.vx=f.vz=0;f.anim=f.act===8?8:f.charging?7:0;f.prog=f.act===8?1-f.actT/TACKLE.wind:0;if(f.act===8)f.face=Math.atan2(-dx,-dz);return}
 f.next-=dt;
 // pick a trick: how often, and how many are open to him, grows with the wave
 if(f.next<=0&&f.ground&&!f.move&&!f.act&&(flee||sees&&dist<34)){
  f.next=Math.max(.45,2.73-2.1*skill)*(.7+Math.random()*.6)*(flee?.35:1)/ag;const pick=flee?.3+Math.random()*.4:Math.random(),side=Math.random()<.5?1:-1,sx=flee?mx:-nz*side,sz=flee?mz:nx*side;
  if(pick<.28){f.vy=7.6*JUMPV;f.ground=false}
  else if(pick<.5){f.anim=3;f.move=f.len=.7;f.mx=flee?sx:sx*.8+nx*.4;f.mz=flee?sz:sz*.8+nz*.4}
  else if(pick<.74){f.anim=1;f.move=f.len=.5;f.mx=sx;f.mz=sz}
  else{f.hops=2+Math.floor(skill*4);f.hopV=run+.95}}
 // bunny hop strafing: each landing jumps again, flips direction and gains speed
 if(f.hops&&f.ground&&!f.move&&!f.act){f.hops--;f.side*=-1;f.strafeT=.8;f.vy=8*JUMPV;f.ground=false;f.hopV=Math.min((8.075+6*skill)*tm,f.hopV+1.2)}
 let tx,tz,sp;
 if(f.move){tx=f.mx;tz=f.mz;sp=(f.anim===3?9.025+4*skill+5.7*f.move:11.4+4*skill)*(f.kind===8?1.05:1)*tm}
 else{tx=mx;tz=mz;sp=!f.ground&&f.hopV?f.hopV*(f.kind===8?1.05:1):run}
 if(f.act===7||f.act===12){const n=sees?null:nextStep(f);tx=n?n.x-f.p.x:nx;tz=n?n.z-f.p.z:nz;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;sp=dist<(f.act===12?2:1.3)||f.act===7&&f.actT>rushRun(f)?0:rush*(f.act===12?2.5:3)} // Granny Dash and Doug's rush: three times her running speed. Expell's charge: two and a half times
 else if(f.act===8)sp=rush*.35;else if(f.act===9||f.act===10||f.act===11||f.act===13||f.act===14||f.act===15)sp=0;
 sp*=MOVE;const k=f.move||f.act===7||f.act===12?1:1-Math.exp(-(5.7+10*skill)*dt);f.vx+=(tx*sp-f.vx)*k;f.vz+=(tz*sp-f.vz)*k;
 const h=isLow(f)?1.4:2.1;
 if(move(f,f.vx*dt,f.vz*dt,.4,h)){f.side*=-1;f.hops=0;if(f.ground&&!f.move&&Math.random()<dt*6){f.vy=7.6*JUMPV;f.ground=false}}
 f.vy-=22*dt;const oy=f.p.y;f.p.y+=f.vy*dt;
 if(f.vy>0&&hits(f.p.x,f.p.y,f.p.z,.4,h).length){f.p.y=oy;f.vy=0}
 const floor=floorAt({x:f.p.x,z:f.p.z,y:Math.max(oy,f.p.y)},.4);
 if(f.p.y<=floor||(f.ground&&f.vy<=0&&f.p.y-floor<.45)){f.p.y=floor;f.vy=0;f.ground=true;if(!f.hops)f.hopV=0}else f.ground=false;
 if(!f.move)f.anim=f.ground?0:5;
 f.prog=f.move?1-f.move/f.len:0;
 if(f.act){f.anim=f.act;f.prog=f.act===7?rushRun(f)-f.actT:f.act===12?1-f.actT:f.act===8?1-f.actT/LASSO.wind:f.act===10?1-f.actT/DOUG.tase:f.act===13?1-f.actT/EXP.spin:f.act===14?1-f.actT/YO.wind:f.act===15?1-f.actT/YO.throw:f.act===11?1-f.actT/EXP.pause:f.act===16?1-f.actT/CHIEF.call:Math.min(1,(LASSO.throw-f.actT)/LASSO.flight)}f.face=isLow(f)?Math.atan2(-f.vx,-f.vz):Math.atan2(-dx,-dz);
 // shooting: leads you better and scatters less every wave, and fires in longer bursts
 const G=GUNPLAY[f.evolved&&BOSSES[f.kind].gun===5?1:BOSSES[f.kind].gun],speed=SHOT_SPEED*G.speed*shotBoost(bossTier());eye.y=f.p.y+(isLow(f)?1.1:1.7*f.hy);
 f.cool-=dt;if(sees&&dist<45&&f.cool<=0&&f.anim!==1&&!flee&&!f.healing&&(!f.act||f.act===12&&f.kind===EXPELL&&dist>4)){
  if(f.burst<=0)f.burst=G.burst(skill);f.burst--;f.cool=(f.burst>0?G.gap:Math.max(.55,(1.785-1.1*skill)*G.pause))/ag/(f.kind===8?1.5/1.05:1); // Amethyst: shots 50% faster in all (5% of it is her aggression)
  const flight=len/speed,lead=.095+.85*skill,spread=(.1155-.102*skill)*G.spread*(f.kind===8?.95:1);
  for(const hand of f.evolved?onCall(f)?[-1,-1]:[-1,1]:[0]){const from=eye.clone().add(V().set(-nz*hand*.42,0,nx*hand*.42));
   const aimAt=V().set(tp.x+(tp.vx||0)*flight*lead,tp.y+(tp.low?.8:1.3),tp.z+(tp.vz||0)*flight*lead).sub(from).normalize();
   aimAt.x+=(Math.random()-.5)*spread;aimAt.y+=(Math.random()-.5)*spread*.6;aimAt.z+=(Math.random()-.5)*spread;aimAt.normalize();
   addShot(++shotId,from.addScaledVector(aimAt,.8),aimAt.multiplyScalar(speed),BOSS_DMG*G.dmg*dmgBoost(bossTier())*(hand?.7:1),f.id)}}}
// solo and co-op: a new wave starts with full health and stamina (so a run's time is about speed, not about who limps through)
let bossHold=0; // seconds the boss has waited for everyone's health to reach 100 (gives up after 30 so a stuck bar can never stall the wave)
const teamFull=()=>(!P.alive||P.kn||P.hp>=99.5)&&(!net.mates||[...net.mates.values()].every(m=>!m.alive||m.kn||(m.H===undefined?100:m.H)>=99.5));
function refreshAll(){if(P.alive&&!P.kn&&(!net.match||net.mode==='coop')&&!duelOn()){P.hp=Math.max(P.hp,100);P.st=100;P.tired=false;P.hurtAt=9}}
let pending=0;
function stepRaiders(dt,targets){
 if(BB.on)BB.run(dt,targets);
 if(!targets.length)return;
 // each wave ends with its boss; the next wave starts only when he is down
 if(henGap>0)henGap-=dt;
 if(!BB.on&&!foes.length&&!pending&&!bossLeft&&!henchLeft){
  if(wave&&!bossDone){bossWait-=dt;if(bossWait<=0&&!duelOn()){bossHold+=dt}if(bossWait<=0&&(duelOn()||teamFull()||bossHold>=30)){bossHold=0;bossDone=true;spawnBoss(targets);if(henWaves()&&wave>=HEN.wave){henchLeft=dbl()?10.4:4.9;henKind=foes[foes.length-1].kind}if(dbl()){bossLeft=1;bossGap=5.5}}}
  else{waveWait-=dt;if(waveWait<=0){if(evoDone){if(net.match)net.evoWin=true;else completed();return}wave++;refreshAll();raiderStyle=lastKind; // the boss just beaten, never the next one
   (chiefWave(wave)?[8]:dbl()?twoKinds(wave):[lineUp(wave)]).forEach(k=>{if(henWaves()&&wave>=HEN.wave)HENCH.warm(k,true);BM.warm(k,true)});waveWait=1.5;bossDone=false;bossWait=.6;pending=evoMode?0:Math.round(raidCount()+1e-6)*party*(dbl()?2:1)}}}
 if(henchLeft){henchLeft=Math.max(0,henchLeft-dt);if(!henchLeft)spawnHench(targets)}
 if(bossLeft){bossGap-=dt;if(bossGap<=0){bossLeft=0;spawnBoss(targets,1)}}
 while(pending&&foes.length<36){spawn(targets);pending--}
 flowT-=dt;if(flowT<=0){flow(targets);flowT=.3;for(const t of targets){const n=nodeAt(t);t.up=!n||!n.reach}}
 for(const f of foes){
  if(!f.charging)unstick(f);
  if(f.boss){stepBoss(f,dt,targets);continue}
  if(f.hench){stepHench(f,dt,targets);continue}
  stepRaider(f,dt,targets)}
 spaceOut()}
// every raider has his own pace, range and side of approach; about one in four is sharper at something
function vary(f){const r=Math.random;Object.assign(f,{pace:.85+r()*.3,range:5+r()*9,bear:(r()-.5)*1.8,scatter:r()*.03/raid('f')/hup(),turnT:r()*3,dodge:0,hopV:0,vy:0,stuck:0,elite:{}});
 if(r()<.25*raid('f')){const k=['aim','move','pos'],a=k[r()*3|0];f.elite[a]=true;if(r()<.35)f.elite[k[r()*3|0]]=true;
  if(f.elite.pos){f.bear=(r()<.5?-1:1)*(1.1+r()*.8);f.range=9+r()*7}if(f.elite.move)f.pace+=.2}}
function stepRaider(f,dt,targets){
 let tp=targets[0];for(const t of targets)if(f.p.distanceToSquared(t)<f.p.distanceToSquared(tp))tp=t;
 const dx=tp.x-f.p.x,dz=tp.z-f.p.z,dist=Math.hypot(dx,dz)||1,nx=dx/dist,nz=dz/dist;
 const eye=V().set(f.p.x,f.p.y+1.7,f.p.z),to=V().set(tp.x,tp.y+(tp.low?.8:1.4),tp.z).sub(eye),len=to.length();to.normalize();
 const sees=rayWorld(eye,to,len)>=len-.01;let mx=0,mz=0;
 f.turnT-=dt;if(f.turnT<=0){f.turnT=1.2+Math.random()*2.5;f.side*=Math.random()<.5?-1:1;f.bear+=(Math.random()-.5)*.6;f.bear=Math.max(-2,Math.min(2,f.bear));
  if(f.elite.move&&sees&&dist<28)f.dodge=.35}
 const own=sees&&dist<20&&Math.abs(tp.y-f.p.y)<.5?nodeAt(f.p):null; // on stairs or a detour the straight line is not the way: follow the route
 f.rt=(f.rt||0)-dt;if(own&&own.d>dist*1.3+2)f.rt=.8;
 // wandering at a wall instead of going anywhere: take the route for a moment
 f.wt=(f.wt||0)+dt;if(f.wt>=.6){if(f.wa&&f.rt<=0&&Math.hypot(f.p.x-f.wa.x,f.p.z-f.wa.z)<.6&&dist>1.5)f.rt=1.2;f.wa=f.p.clone();f.wt=0}
 if(sees&&dist<20&&Math.abs(tp.y-f.p.y)<.5&&f.rt<=0){ // head for his own spot around you, not the same one as everyone else
  const a=Math.atan2(-nz,-nx)+f.bear*.5,sx=tp.x+Math.cos(a)*f.range-f.p.x,sz=tp.z+Math.sin(a)*f.range-f.p.z,l=Math.hypot(sx,sz);
  if(l>1){mx=sx/l;mz=sz/l}else{mx=-nz*f.side*.4;mz=nx*f.side*.4}}
 // you are up where he can't walk (a bus roof, say) and he is under the edge of it: step back until he can see you
 else if(f.away>0||(!sees&&dist<4.5&&tp.y-f.p.y>1.5&&!nextStep(f))){f.away=(f.away>0?f.away:1.1+Math.random()*.8)-dt;mx=-nx*.9+nz*f.side*.4;mz=-nz*.9-nx*f.side*.4;if(sees&&dist>5)f.away=0}
 else if(sees&&tp.y-f.p.y>1.5&&dist<9&&tp.up){mx=-nz*f.side*.4;mz=nx*f.side*.4}
 else{const n=nextStep(f);if(n){const ax=n.x-f.p.x,az=n.z-f.p.z,l=Math.hypot(ax,az)||1;mx=ax/l;mz=az/l}else{mx=nx;mz=nz}}
 let sp=Math.min(3.3+dw(cw())*.2,5.5)*f.pace*raid('m')*hup();if(f.dodge>0){f.dodge-=dt;mx=-nz*f.side;mz=nx*f.side;sp*=2.2}
 const ox=f.p.x,oz=f.p.z,oy=f.p.y;
 if(move(f,mx*sp*dt,mz*sp*dt,.4,2.1)&&Math.random()<dt*2){f.side*=-1;f.bear*=-.7}
 // not getting anywhere: try another way round
 f.stuck=(mx||mz)&&Math.hypot(f.p.x-ox,f.p.z-oz)<sp*dt*.3?f.stuck+dt:0;if(f.stuck>.6){f.stuck=0;f.side*=-1;f.bear=(Math.random()-.5)*2.4;move(f,-mz*f.side*.5,mx*f.side*.5,.4,2.1)}
 f.p.y=Math.max(floorAt(f.p,.4),f.p.y-8*dt);f.yo=Math.max(-.8,Math.min(0,(f.yo||0)-(f.p.y-oy)));f.yo*=Math.max(0,1-14*dt);f.face=Math.atan2(-dx,-dz);
 f.cool-=dt;if(sees&&dist<40&&f.cool<=0){f.cool=(Math.max(1,2.4-dw(cw())*.12)+Math.random())*(f.elite.aim?.8:1)/raid('f')/hup();const rs=SHOT_SPEED*raid('v');
  const aimAt=to.clone();if(f.elite.aim){const t=len/rs*.6;aimAt.set(tp.x+(tp.vx||0)*t,tp.y+(tp.low?.8:1.3),tp.z+(tp.vz||0)*t).sub(eye).normalize()}
  else{aimAt.x+=(Math.random()-.5)*f.scatter;aimAt.z+=(Math.random()-.5)*f.scatter;aimAt.normalize()}
  addShot(++shotId,eye.clone().addScaledVector(aimAt,.8),aimAt.multiplyScalar(rs),12*raid('d'))}}
// nobody stands inside anybody else
function spaceOut(){for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){const a=foes[i],b=foes[j];if(Math.abs(a.p.y-b.p.y)>1.2)continue;
 const gap=1.25;let dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=Math.hypot(dx,dz);if(d>=gap)continue;if(d<.01){dx=Math.random()-.5;dz=Math.random()-.5;d=Math.hypot(dx,dz)}
 const push=Math.min(.12,(gap-d)*.5)/d;if(!a.boss&&!a.charging)move(a,-dx*push,-dz*push,.4,2.1);if(!b.boss&&!b.charging)move(b,dx*push,dz*push,.4,2.1)}}
function drawRaiders(dt){stepCorpses(dt);stepLasso(dt);for(const f of foes){
 if(net.role==='client'&&!f.charging)f.p.lerp(f.to,1-Math.exp(-14*dt));
 detail(f,f.p.distanceTo(cam.position));
 if(f.boss){{const nb=shieldBars(f);if(f.lastBars===undefined)f.lastBars=nb;if(nb<f.lastBars){const n=f.lastBars-nb;if(f.p.distanceTo(P.p)<=20||performance.now()-(f.myHitT||0)<4000)for(let i=0;i<n;i++){const last=nb===0&&i===n-1;if(i)setTimeout(()=>{shieldBreak(last);breakFx(f,last)},210*i);else{shieldBreak(last);breakFx(f,last)}}}f.lastBars=nb}bossLook(f,dt);if(f.kind===BANDIT)banditFx(f,dt);voiceSpec(f);if(f.kind===SHAMAN&&f.hp>f.lastHp+15)healFx(f);f.lastHp=f.hp;f.g.position.copy(f.p);f.g.rotation.y=f.face+(f.kind===EXPELL&&f.anim===13?f.prog*6.2832*EXP.turns:0);const rush=f.anim===7||f.anim===12;animate(f,rush?6:f.anim>7?0:f.anim,f.prog,f.anim>7&&!rush?0:9,f.dir,1,dt);if(f.kind===NINER)ninerPose(f);f.flash-=dt;f.b.scale.setScalar(f.flash>0?1.08:1);const act=f.actModel&&f.actModel.visible?f.actModel:null;BODY.pose(f,dt,rush?6:f.anim>7?0:f.anim,{hands:act?act.hands:f.grip,act,dual:f.dual,palm:f.phone&&f.phone.palm,elbow:f.phone&&f.phone.elbow});if(isLow(f)||(f.kind===NINER&&f.anim===7))pose(f);else f.vol=null;continue}
 f.g.position.copy(f.p);if(f.yo)f.g.position.y+=f.yo;f.g.rotation.y=f.face;f.flash-=dt;f.b.scale.setScalar(f.flash>0?1.08:1);if(f.hench){henLook(f,dt);BODY.pose(f,dt,0,{hands:f.actNow.hands,act:f.actNow,dual:true,crowd:true,tilt:f.tilt});if(f.anim===22||f.anim===23)pose(f);else f.vol=null}else BODY.pose(f,dt,0,{hands:BODY.GRIP[0],crowd:true})}}
// DeBandit's Jacked Ya, seen and heard the same on every screen (judged from his health, which is already shared): the chain glows, coins burst out when it starts, and every steal sends coins from you to him with a ching, a rumble, a +number and a flash on his bar
function banditFx(f,dt){const was=!!f.jk;if(f.hp<=0)f.jk=false;else if(f.hp<f.max*.4)f.jk=true;else if(f.hp>=f.max*.75)f.jk=false;
 if(f.jk&&!was){f.jkTot=0;f.jkN=0;jackBurst(f);jackedSound();buzz('hzJack');setTimeout(()=>buzz('hzJack'),150);floatTxt(f,'JACKED YA!')}
 else if(was&&f.jk&&f.hp>f.lastHp+2){const n=Math.round(f.hp-f.lastHp);f.jkTot+=n;chingSound(f.jkN++);buzz('hzJack');coinFlow(V().set(P.p.x,P.p.y+1.1,P.p.z),V().set(f.p.x,f.p.y+1.2,f.p.z));floatTxt(f,'+'+n);f.jkPulse=.4}
 f.jkPulse=Math.max(0,(f.jkPulse||0)-dt);const c=f.chainGlow;if(c){c.visible=!!f.jk;if(f.jk)c.halo.material.opacity=.22+.1*Math.sin(T*9)+(f.jkPulse>0?.22:0)}}
function healFx(f){beep(440,.6,'sine',.12,1320);shroomHeal(f)}
// enemy bullet colour shows the mode: green Normal, yellow Hard, red Hardcore
const shotColour=()=>evoTier==='easy'?3:evoTier==='hard'?1:evoTier==='hardcore'?2:0; // light blue Easy, green Normal (and Evolved Normal), yellow Evolved Hard, red Evolved Hardcore
const chiefShot=[0xb04cff,0xff4fd8].map(c=>new THREE.MeshBasicMaterial({color:c})),chiefGlow=[0xb04cff,0xff4fd8].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));let chiefB=0;
function addShot(id,pos,v,dmg=12,own=0){PING.shot(foes.reduce((b,f)=>{const d=Math.hypot(f.g.position.x-pos.x,f.g.position.z-pos.z);return d<b[1]?[f,d]:b},[null,2.4])[0],0);const cf=own&&foes.some(f=>f.id===own&&f.kind===8&&f.boss),ci=chiefB++&1,m=new THREE.Mesh(shotGeo,cf?chiefShot[ci]:shotMats[shotColour(v)]);if(cf){const h=new THREE.Mesh(shotGeo,chiefGlow[ci]);h.scale.setScalar(2.3);m.add(h)}m.position.copy(pos);scene.add(m);shots.push({id,m,v,dmg,own,t:3});const d=pos.distanceTo(P.p);if(d<45)gunSound(0,.32*(1-d/50))}
function stepShots(dt){stepGlitch(dt);for(let i=shots.length-1;i>=0;i--){const s=shots[i],d=s.v.clone().multiplyScalar(dt),len=d.length();d.normalize();s.t-=dt;
 const w=rayWorld(s.m.position,d,len),b=P.alive&&!s.done?hitMe(s.m.position,d,len):Infinity;
 if(b<=len&&b<w&&P.roll<=.08){if(s.own){voiceHurt(s.own);leech(s.own,Math.min(s.dmg,P.hp))}damage(s.dmg,{x:P.p.x-d.x*10,z:P.p.z-d.z*10});s.done=true;s.m.visible=false}else if(w<len){s.done=true;s.m.visible=false;if(net.role!=='client')s.t=0}
 s.m.position.addScaledVector(d,len);if(s.t<=0){scene.remove(s.m);shots.splice(i,1)}}}
function damage(n,src){if(PARK.on()||FOSSIL.on||FOSSIL.lag)return;if(duelOn())return duelDamage(n);if(BB.on)return BB.hurtMe(n,src);if(CINE.on)return;if(!P.alive||evoDone||T<(P.grace||0))return;if(n>0)markHit(src&&src.x,src&&src.z);P.hp-=n;P.hurtAt=0;hurt=.8;buzz('hzHurt');beep(90,.2,'sawtooth',.1);if(P.hp<=0){P.hp=0;P.alive=false;voiceKill();if(net.match&&net.mode==='coop')knockMe();else died()}}
// co-op: at 0 health you are knocked, not out. You crawl, enemies ignore you, and a teammate can bring you back (see REV).
const REV={speed:2.4,time:3,range:2.2,hp:50,prot:2}; // crawl speed m/s, seconds to revive, reach in metres, health on getting up, seconds of protection
function knockMe(){ZIP.ashore();P.mantle=P.zip=null;knockSound();buzz('hzHurt');P.kn=true;P.rv=0;P.caught=null;P.tased=null;P.slide=P.roll=0;P.crouch=false;P.tapped=false;P.strike=null;stopReload();P.reload=0;scoped=false;clearInput();P.vel.set(0,0);hurt=1}
function crawl(dt){const want=inputDir();P.vel.lerp(want.multiplyScalar(REV.speed),1-Math.exp(-14*dt));move(P,P.vel.x*dt,P.vel.y*dt,.4,.7);
 P.vy-=22*dt;const oy=P.p.y;P.p.y+=P.vy*dt;const floor=floorAt({x:P.p.x,z:P.p.z,y:Math.max(oy,P.p.y)},.4);if(P.p.y<=floor||(P.vy<=0&&P.p.y-floor<.45)){P.p.y=floor;P.vy=0;P.ground=true}else P.ground=false;
 P.anim=11}

// ---------- aim assist (controller only) ----------
// strength by where you are: on your own, in a match started from a lobby (bots count), and in The Midway
const ASSIST={solo:.4,online:.45,midway:.3},assistK=()=>RANGE.on?ASSIST.midway:net.lobby&&net.match?ASSIST.online:ASSIST.solo;
function assist(dt){if(!usingPad())return 1;const A_=assistK();let best=null,bd=1e9,bf=null;const fwd=V();cam.getWorldDirection(fwd);
 for(const f of duelT.length?[...foes,...duelT]:foes){const to=V().set(f.p.x,f.p.y+(isLow(f)?.7:1.3),f.p.z).sub(cam.position),len=to.length();to.divideScalar(len);const off=fwd.angleTo(to);
  if(len<55&&off<Math.atan(1/len)+.035&&off<bd&&rayWorld(cam.position,to,len)>=len-.01){best=to;bd=off;bf=f}}
 if(!best)return 1;
 // already on the target (the crosshair's line passes through one of its hit volumes): stop dragging it back to the chest. On the head, almost no pull and no slow-down; on the body, follow sideways only
 let onHead=false,onBody=false;if(bf&&sliding(bf)){const q=slideHit(bf.o,cam.position,fwd,70);if(q.t<70){if(q.head)onHead=true;else onBody=true}}else if(bf){const p=bf.p,ws=bf.ws||1,hy=bf.hy||1,hw=.25*ws,bw=.45*ws,H=headBox(bf);for(const v of bf.vol||[{head:1,x0:H.x-hw,x1:H.x+hw,y0:H.y0,y1:H.y1,z0:H.z-hw,z1:H.z+hw},reachBox(p,H,bw,H.y0)]){if(rayBox(cam.position,fwd,v,70)<70){if(v.head)onHead=true;else onBody=true}}}
 const pullK=onHead?.12:onBody?.4:1,pitchK=onHead||onBody?0:1;
 if(Math.hypot(stick.lx,stick.ly,stick.mx,stick.my)>0||held('fire')){const step=A_*(held('aim')?1.1:.75)*dt*pullK,a=Math.atan2(-best.x,-best.z)-yaw,dy=Math.atan2(Math.sin(a),Math.cos(a)),dp=Math.asin(best.y)-pitch;
  yaw+=Math.max(-step,Math.min(step,dy));pitch+=pitchK*Math.max(-step/2,Math.min(step/2,dp))}
 return 1-.55*A_*(onHead?.15:onBody?.5:1)}
function padLook(dt){if(!usingPad())return;const k=assist(dt)*(held('aim')?cfg.padAim:cfg.padLook)*(scoped?.4:1),curve=v=>v*Math.abs(v)**.6;
 yaw-=curve(stick.lx)*3.4*k*dt;pitch=Math.max(-1.1,Math.min(1.1,pitch-curve(stick.ly)*2.3*k*dt))}

// ---------- camera ----------
// first person: your own copy of the body meshes without the head and neck triangles (the geometry is shared with other players, so only your meshes swap)
let fpOn0=false,fpLvl=0;
// level 0: whole body without head and neck. level 1 (aiming): only the hands, so arms and torso never fill the view while the gun is lifted to the sights

// First person forearms: two clean capped sleeves drawn from elbow to wrist (the character's own sleeve and glove colours, taken from its mesh),
// in place of the body's forearm triangles, which have open ends. Only for your own view; shots and other players do not use them.
let fpA=null;
function fpArms(on){
 if(fpA&&fpA.g!==me.g){for(const m of fpA.m){m.parent&&m.parent.remove(m)}fpA=null}
 if(!on){if(fpA)for(const m of fpA.m)m.visible=false;return}
 if(!fpA){const ID=BODY.ID,sk=me.g.children.find(c=>c.isSkinnedMesh&&c.geometry&&c.geometry.attributes.skinIndex);if(!sk)return;
  const og=sk.userData.fpOrig||sk.geometry,si=og.attributes.skinIndex.array,sw=og.attributes.skinWeight.array,col=og.attributes.color;
  const pick=bone=>{let best=-1,bw=0;for(let v=0;v<si.length/4;v++){for(let k=0;k<4;k++){if(si[v*4+k]===bone&&sw[v*4+k]>bw){bw=sw[v*4+k];best=v}}}return best<0?new THREE.Color(.25,.3,.2):new THREE.Color(col.getX(best)/255,col.getY(best)/255,col.getZ(best)/255)};
  // the sleeves are built in the character's own rest-pose space and wear its real body material (same shader, so camo, gilding and other
  // animated skins show on the arms exactly as they do in third person); the same sampled colour and shading values as the real forearm
  const sample=bone=>{let best=-1,bw=0;for(let v=0;v<si.length/4;v++){for(let k=0;k<4;k++){if(si[v*4+k]===bone&&sw[v*4+k]>bw){bw=sw[v*4+k];best=v}}}return best},aux=og.attributes.aux;
  const LS=SKINS.spec(me.char).longSleeve,LC=LS&&new THREE.Color(LS.c),LB=LS&&LS.cuff!==undefined?new THREE.Color(LS.cuff):null; // a loose long sleeve: its cloth hangs on its own bones, so it is not found on the forearm. Its colour, piece and cuff come from the character
  const bm=me.body.mesh.material,ink=BODY.ink,ms=[],tubes=[],cuffs=[],inks=[],rest=[];
  for(let s=0;s<2;s++){
   const fi=sample(s?ID.farmL:ID.farmR),hi=sample(s?ID.handL:ID.handR),J=BODY.J,nm=s?'L':'R',E=J['farm'+nm],H=J['hand'+nm];
   const Wr=V().set(H[0],H[1],H[2]),dr=V().set(E[0]-H[0],E[1]-H[1],E[2]-H[2]).normalize(),qr=new THREE.Quaternion().setFromUnitVectors(UPV,dr);
   // the real forearm's vertices, as (distance up the arm, angle round it): every sleeve vertex copies the colour and shading values of the nearest one,
   // so stripes, gold rings, camo and the animated skins carry onto the sleeve the way they look in third person
   const pos0=og.attributes.position,ax=dr.clone(),ux=Math.abs(ax.y)<.9?V().set(0,1,0).cross(ax).normalize():V().set(1,0,0).cross(ax).normalize(),wx=V().crossVectors(ax,ux),FV=[];let tmax=.01;
   for(let v=0;v<si.length/4;v++){let w=0;for(let k=0;k<4;k++)if(si[v*4+k]===(s?ID.farmL:ID.farmR))w+=sw[v*4+k];if(w<.5)continue;
    const dx=pos0.getX(v)-Wr.x,dy=pos0.getY(v)-Wr.y,dz=pos0.getZ(v)-Wr.z,t=dx*ax.x+dy*ax.y+dz*ax.z,a=Math.atan2(dx*wx.x+dy*wx.y+dz*wx.z,dx*ux.x+dy*ux.y+dz*ux.z);FV.push([t,a,v]);if(t>tmax)tmax=t}
   const make=(len,r0,r1,vi,off=0)=>{const band=len<.2&&LS&&LS.cuffPid,geo=band?new THREE.LatheGeometry([[.03,-.004],[.05,-.006],[.06,0],[.064,.012],[.064,.082],[.06,.094],[.05,.1],[.03,.098]].map(p=>new THREE.Vector2(...p)),28):new THREE.CylinderGeometry(r1,r0,len,14,1,false);if(!band)geo.translate(0,len/2+off,0);geo.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(qr));geo.translate(Wr.x,Wr.y,Wr.z);
    const n=geo.attributes.position.count,c=new Uint8Array(n*3),a2=new Float32Array(n*3),gp=geo.attributes.position;
    for(let i=0;i<n;i++){let v=vi;if(FV.length&&len>.2){const dx=gp.getX(i)-Wr.x,dy=gp.getY(i)-Wr.y,dz=gp.getZ(i)-Wr.z,t=Math.min(tmax,dx*ax.x+dy*ax.y+dz*ax.z),a=Math.atan2(dx*wx.x+dy*wx.y+dz*wx.z,dx*ux.x+dy*ux.y+dz*ux.z);let bd=1e9;for(const f of FV){let da=Math.abs(f[1]-a);if(da>Math.PI)da=2*Math.PI-da;const d=(f[0]-t)*(f[0]-t)+(da*.05)*(da*.05);if(d<bd){bd=d;v=f[2]}}}
     if(LS&&(len>.2||LB)){const q=len>.2?LC:LB;if(len<.2&&LS.cuffPid){c[i*3]=q.r*255;c[i*3+1]=q.g*255;c[i*3+2]=q.b*255;a2[i*3]=1;a2[i*3+2]=LS.cuffPid/32;continue}c[i*3]=q.r*255;c[i*3+1]=q.g*255;c[i*3+2]=q.b*255;a2[i*3]=1;a2[i*3+2]=len>.2?LS.pid/32:0;continue}
     c[i*3]=col.getX(v);c[i*3+1]=col.getY(v);c[i*3+2]=col.getZ(v);a2[i*3]=aux.getX(v);a2[i*3+1]=aux.getY(v);a2[i*3+2]=aux.getZ(v)}
    geo.setAttribute('color',new THREE.BufferAttribute(c,3,true));geo.setAttribute('aux',new THREE.BufferAttribute(a2,3));return geo};
   const mat=bm.clone();mat.skinning=false;mat.needsUpdate=true;const im=ink.clone();im.skinning=false;im.needsUpdate=true;
   const gt=LS?make(.8,LS.r,.052,fi,LS.off):make(.8,.04,.05,fi),gc=make(.07,LS&&!LB?.04:.047,LS&&!LB?.04:.047,hi),t=new THREE.Mesh(gt,mat),c=new THREE.Mesh(gc,mat),ti=new THREE.Mesh(gt,im),ci=new THREE.Mesh(gc,im);
   for(const m of[t,c,ti,ci]){m.frustumCulled=false;me.g.add(m);ms.push(m)}tubes.push([t,ti]);cuffs.push([c,ci]);rest.push({Wr,dr})}
  // a forearm tattoo: his real arm is hidden in this view, so the same drawing goes on the left sleeve, on the side that faces you
  let art=null;const am=SKINS.spec(me.char).sleeveArt;if(am){const full=SKINS.spec(me.char).sleeveFull,L=full?.6:.35,a0=full?Math.PI:.98,t0=full?.1:.085,n=full?[14,20]:[12,10],g=new THREE.BufferGeometry(),p=[],no=[],uv=[],ix=[];
   for(let i=0;i<=n[0];i++)for(let j=0;j<=n[1];j++){const f=i/n[0],e=(j/n[1]*2-1)*a0,y=t0+f*L,r=.04+.01*y/.8+.0016;p.push(Math.sin(e)*r,y,Math.cos(e)*r);no.push(Math.sin(e),0,Math.cos(e));full?uv.push(.5+e/6.28319,1-(.72-y)/.72):uv.push(1-f*.97-.015,.755-j/n[1]*.49)}
   for(let i=0;i<n[0];i++)for(let j=0;j<n[1];j++){const a=i*(n[1]+1)+j,b=a+1,c=a+n[1]+1,d=c+1;ix.push(a,b,c,b,d,c)}
   g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
   const m=am().clone();m.skinning=false;m.needsUpdate=true;art=new THREE.Mesh(g,m);art.frustumCulled=false;art.renderOrder=2;me.g.add(art);ms.push(art)}
  fpA={art,g:me.g,m:ms,tubes,cuffs,rest,I:[ID.farmR,ID.farmL],H:[ID.handR,ID.handL]}}
 for(const m of fpA.m)m.visible=true}
const fpE=V(),fpW=V(),fpD=V(),fpDn=V(),fpGQ=new THREE.Quaternion(),fpD1=V(),fpP=V(),fpCf=V(),fpCr=V(),fpInv=new THREE.Matrix4(),fpQa=new THREE.Quaternion(),fpQb=new THREE.Quaternion(),fpT=V();
// Slides, rolls and flips: the gun is held steady in front of you instead of travelling with the turning body, so it never crosses the crosshair. [how far right, how far down, metres away, tilt up, turn, cant] and fpHold: how much of it is on
const FPHOLD={3:[.33,.2,.98,.02,.05,.2],9:[.3,.2,.98,.02,.04,.3],10:[.27,.16,.98,0,.02,.06],1:[.4,.5,.9,.5,.2,.55],2:[.38,.4,.94,.2,.12,.5],18:[.38,.4,.94,.3,.12,-.35],12:[.46,.36,.94,.2,.05,.35]},fpHP=[.33,.2,.98,.02,.05,.2],fpHE=new THREE.Euler();let fpHold=0,fpHeld=3,fpTilt=1;const fpTA=new THREE.Vector3();
const FPS_=[V(),V(),V(),V(),V(),V()];
function fpArmPlace(mix){if(!fpA||!me.body)return;const r=me.body.rig; // mix: 0 to 1, how much of the new direction to take (the gun held steady in a move)
 const ns=typeof NEWSKY!=='undefined'&&NEWSKY.wrist?NEWSKY:null;
 for(let s=0;s<2;s++){const nw=ns&&ns.wrist(me,s);
  // flat out: the free hand pumps like a sprinter's, up into the corner of the view and back out of it
  if(nw&&ns.free(me,s)>.002){const f=.5+.5*ns.swingOf(me),sx=s?-1:1,c=FPS_;c[0].set(0,0,-1).applyQuaternion(cam.quaternion);c[1].set(0,1,0).applyQuaternion(cam.quaternion);c[2].set(1,0,0).applyQuaternion(cam.quaternion);
   c[3].copy(cam.position).addScaledVector(c[2],sx*(.40-.13*f)).addScaledVector(c[0],.08+.46*f).addScaledVector(c[1],-.66+.37*f);fpInv.copy(me.g.matrixWorld).invert();c[3].applyMatrix4(fpInv);
   c[4].copy(c[0]).multiplyScalar(.95-.35*f).addScaledVector(c[1],-.25+1.05*f).transformDirection(fpInv);c[5].copy(c[2]).multiplyScalar(-sx).addScaledVector(c[0],.15).transformDirection(fpInv);ns.blade(me,s,c[3],c[4],c[5])}fpW.copy(nw||r.pos[fpA.H[s]]);
  // one straight sleeve from the wrist toward the player's own shoulder (just below and beside the camera), so the wrist never kinks
  fpP.copy(cam.position).addScaledVector(fpCf.set(0,0,-1).applyQuaternion(cam.quaternion),-.1).addScaledVector(fpDn.set(0,-1,0).applyQuaternion(cam.quaternion),.95).addScaledVector(fpCr.set(1,0,0).applyQuaternion(cam.quaternion),(s?-1:1)*(s?.25:.35)+(shoulder<0?-.1:0));if(s&&P.zip)fpP.copy(cam.position).addScaledVector(fpCf,.7).addScaledVector(fpDn,.5).addScaledVector(fpCr,-.9); /* on the zip line the arm goes up in the corner, clear of your view */ // the firing arm comes from further out, whichever arm it is
  fpP.applyMatrix4(fpInv.copy(me.g.matrixWorld).invert());fpD1.copy(fpP).sub(fpW).normalize();
  const R=fpA.rest[s];fpQa.setFromUnitVectors(R.dr,fpD1);if(mix!==undefined){fpQb.copy(fpA.tubes[s][0].quaternion);fpQa.copy(fpQb.slerp(fpQa,mix));fpD1.copy(R.dr).applyQuaternion(fpQa)}fpT.copy(R.Wr).applyQuaternion(fpQa);fpT.negate().add(fpW);if(nw)ns.sleeve(me,s,fpD1);
  for(const m of[fpA.tubes[s][0],fpA.tubes[s][1],fpA.cuffs[s][0],fpA.cuffs[s][1]]){m.quaternion.copy(fpQa);m.position.copy(fpT)}
  if(s&&fpA.art){fpCf.copy(cam.position).applyMatrix4(fpInv).sub(fpW);fpCf.addScaledVector(fpD1,-fpCf.dot(fpD1)).normalize();fpCr.crossVectors(fpD1,fpCf);fpAM.makeBasis(fpCr,fpD1,fpCf);fpA.art.quaternion.setFromRotationMatrix(fpAM);fpA.art.position.copy(fpW)}}}
const UPV=new THREE.Vector3(0,1,0),fpAM=new THREE.Matrix4();
function fpMesh(on,lvl=0){fpOn0=on;const ID=BODY.ID;fpArms(on);if(me.body)for(const k of['decal','print','patch','chain','neck'])if(me.body[k])me.body[k].visible=!on; // drawn on the hidden parts of you
 for(const c of me.g.children){if(!c.isSkinnedMesh&&!c.isMesh)continue;const u=c.userData;
 if(!on){if(u.fpOrig){for(const g of u.fpGeo||[])g&&g.dispose();u.fpGeo=null;c.geometry=u.fpOrig;u.fpOrig=null;u.fpLvl=-1}continue}
 const o=u.fpOrig||c.geometry;if(!o.attributes.skinIndex||!o.index)continue;
 if(!u.fpOrig){u.fpOrig=o;u.fpGeo=[null,null]}
 if(!u.fpGeo[lvl]){const si=o.attributes.skinIndex.array,sw=o.attributes.skinWeight.array,ix=o.index.array,out=[];
  const dom=v=>{let b=0,bw=-1;for(let k=0;k<4;k++){const w=sw[v*4+k];if(w>bw){bw=w;b=si[v*4+k]}}return b};
  const keep=[ID.handR,ID.handL],hid=b=>!keep.includes(b);
  for(let i=0;i<ix.length;i+=3)if(!(hid(dom(ix[i]))||hid(dom(ix[i+1]))||hid(dom(ix[i+2]))))out.push(ix[i],ix[i+1],ix[i+2]);
  const ng=new THREE.BufferGeometry();for(const k in o.attributes)ng.setAttribute(k,o.attributes[k]);ng.setIndex(new THREE.BufferAttribute(new o.index.array.constructor(out),1));ng.boundingSphere=o.boundingSphere;u.fpGeo[lvl]=ng}
 if(u.fpLvl!==lvl){c.geometry=u.fpGeo[lvl];u.fpLvl=lvl}}}
const aimKick=()=>P.weapon===KNIFE?0:Math.max(0,Math.min(1,(flashSpread-.45)/.55));
let eye=2.2,zoom=0,eyeF=1.84,fpOn=false,fpAds=0,fpBob=0,fpOff=V();const fpG=V(),fpQ=new THREE.Quaternion(),fpSight={},HIP_PT={0:[.1825,-.046],1:[.079,-.196],3:[.113,-.16],4:[.058,-.3355],7:[.124,.012],8:[.106,.062]};
function camera(dt,focus){if(KC.busy){FPB.hide();if(fpOn0)fpMesh(false);fpOn=false;scoped=false;me.g.visible=false;return KC.cam(dt)}const p=focus||P.p,ads=!focus&&state==='play'&&!overlay&&held('aim'),fast=P.vel.length()>9;
 zoom+=((ads?.65:fast?1.08:1)-(zoom||1))*(1-Math.exp(-14*dt));if(!zoom)zoom=1;
 // sniper scope: the only first-person view. A dodge roll drops you back out of it
 scoped=!focus&&!CINE.on&&!FOSSIL.cine&&state==='play'&&!overlay&&P.alive&&P.weapon===SNIPER&&held('aim')&&!P.roll&&!P.down&&!SWAP.busy(me,.7);
 if(!focus&&screen_==='char'){FPB.hide();return showroom()}
 const t=scoped?Math.tan(14*Math.PI/180):Math.tan(cfg.fov*Math.PI/360)*zoom; // FOV setting is horizontal, measured at 16:9
 cam.fov=2*Math.atan(t*9/16)*180/Math.PI;cam.updateProjectionMatrix();cam.rotation.set(pitch,yaw,0);
  if(scoped){cam.position.set(p.x,p.y+(P.slide?.95:P.crouch?1.35:1.9),p.z);me.g.visible=false;FPB.hide();cam.updateMatrixWorld();ART.tick();return}
 // first person: the camera sits at the eyes (a little ahead of the face so the head never fills the view); your body, arms and gun stay drawn below the view
 const fp=!focus&&!CINE.on&&!FOSSIL.cine&&cfg.fp&&state==='play'&&P.alive&&!P.kn;fpOn=fp;if(!fp){if(fpOn0)fpMesh(false);FPB.hide()}
 if(fp){shoulderPos+=(shoulder-shoulderPos)*(1-Math.exp(-22.43*dt));const duck=P.mantle&&P.mantle.win;eyeF+=((P.slide||P.down||duck?1.0:P.roll?1.4:P.crouch?1.5:1.84)-eyeF)*(1-Math.exp(-(duck?34:18)*dt)); // through a window your head goes under the frame, not through it
 
  const fx=-Math.sin(yaw)*.17,fz=-Math.cos(yaw)*.17,ey=V().set(p.x,p.y+eyeF,p.z),fd=V().set(fx,0,fz),fl=fd.length();fd.normalize();
  const cl=Math.min(fl,Math.max(0,rayWorld(ey,fd,fl+.25)-.25));cam.position.set(p.x+fd.x*cl,p.y+eyeF,p.z+fd.z*cl);
  if(punch>.01){punch*=Math.exp(-16*dt);cam.position.y-=punch*.02;cam.rotation.z=shoulder*punch*.006}else punch=0;
  if(duck){me.g.position.y-=1.84-eyeF;me.g.updateMatrixWorld(true)} // the arms go down with your head
  me.g.visible=true;fpMesh(true,0);
  // Looking up and down: gun, hands and sleeves are posed as if you looked straight ahead, then tipped about your eyes by the full angle, so they sit at the same spot on the screen and point where the crosshair points.
  // Not while your hands hold a ledge, and not while you are down, tased or caught
  fpTilt+=((P.mantle||P.down||P.tased||P.caught?0:1)-fpTilt)*(1-Math.exp(-14*dt));const tip_=pitch*fpTilt;fpArmPlace();FPB.place(me,dt,P.anim);
  // The gun view model, placed from measured Modern Warfare 2019 frames (1920x1080, 120 FOV): hip, aimed, tactical sprint and reload each pin one point of the gun to a spot on the screen.
  // Your drawn body is slid to keep it there (visual only, shots untouched), with a short lag so recoil and reload motion still show.
  const gw=me.wv===undefined?P.weapon:me.wv; // the gun on show: in the first half of a swap that is still the old one
  const tac=(me.tac||0)>.5&&P.anim===6,rel=P.reload>0,over=P.mantle&&me.vlt&&(me.mp||0)>.42,steady=(P.slide>0||P.roll>0&&!P.mantle||over)&&(!P.mantle||over)&&!P.down&&!P.tased&&!P.caught&&gw!==KNIFE,free=!steady&&(P.mantle||P.down||gw===KNIFE||P.tased||P.caught);
  if(P.mantle&&!over||P.down)fpHold=0;else fpHold+=((steady?1:0)-fpHold)*(1-Math.exp(-(steady?30:16)*dt));if(fpHold<.004)fpHold=0;if(steady)fpHeld=P.anim;
  const wantAds=held('aim')&&playing()&&!rel&&!free&&!P.roll&&!SWAP.busy(me,.35);fpAds+=((wantAds?1:0)-fpAds)*(1-Math.exp(-16*dt));
  // walking sway: a small bob while moving, calmer when aiming
  const sp=Math.min(1,P.vel.length()/12)*(P.ground?1:.2);fpBob+=dt*(7+sp*6);cam.position.y+=Math.sin(fpBob*2)*.014*sp*(1-.8*fpAds);cam.position.x+=Math.cos(fpBob)*.01*sp*(1-.8*fpAds)*Math.cos(yaw);cam.position.z-=Math.cos(fpBob)*.01*sp*(1-.8*fpAds)*Math.sin(yaw);
  cam.updateMatrixWorld();
  if(me.gun){me.g.updateMatrixWorld(true);me.gun.getWorldPosition(fpG);me.gun.getWorldQuaternion(fpQ);
   {const gf=V().set(0,0,-1).applyQuaternion(fpQ),cf0=V().set(0,0,-1).applyQuaternion(cam.quaternion);let dy=Math.atan2(-cf0.x,-cf0.z)-Math.atan2(-gf.x,-gf.z);dy=Math.atan2(Math.sin(dy),Math.cos(dy));
    // turn the drawn body so the gun points where you look (the aim is already correct, this is only how it is drawn)
    if(!(tac||free||fpHold>.5)){me.g.rotation.y+=dy*(fpAds>.5?1:rel?.3:.7);me.g.updateMatrixWorld(true);me.gun.getWorldPosition(fpG);me.gun.getWorldQuaternion(fpQ)}
    fpQb.setFromAxisAngle(fpTA.set(Math.cos(yaw),0,-Math.sin(yaw)),tip_);me.g.quaternion.premultiply(fpQb);me.g.position.sub(cam.position).applyQuaternion(fpQb).add(cam.position);me.g.updateMatrixWorld(true);me.gun.getWorldPosition(fpG);me.gun.getWorldQuaternion(fpQ);
    // aimed: the gun lies exactly along the line of sight (it used to droop a little), so the front sight stands in the middle of the back one. Shots still kick the muzzle up
    if(fpAds>.01&&!(tac||free||rel)&&SIGHT[gw]){fpQb.setFromEuler(fpHE.set(aimKick()*.03,0,0,'YXZ')).premultiply(cam.quaternion);fpGQ.copy(me.b.quaternion).multiply(me.gun.quaternion).invert();me.g.quaternion.slerp(fpQb.multiply(fpGQ),fpAds>.97?1:fpAds*fpAds);me.g.updateMatrixWorld(true);me.gun.getWorldPosition(fpG);me.gun.getWorldQuaternion(fpQ)}}
   const key=gw+'|'+(me.sk||'')+'|'+(me.rk||'')+'|'+cfg.character;let sp_=fpSight[key];
   // measured in the gun's own space from its body mesh, so it is the same whichever way you face or pose when the gun is first drawn
   if(!sp_){let g=null;me.gun.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position||o.material.blending===THREE.AdditiveBlending)return;let v=true,q=o;while(q&&q!==me.gun.parent){if(!q.visible)v=false;q=q.parent}if(v&&(!g||o.geometry.attributes.position.count>g.geometry.attributes.position.count))g=o});
    if(g){if(!g.geometry.boundingBox)g.geometry.computeBoundingBox();const m=me.gun.matrixWorld.clone().invert().multiply(g.matrixWorld),bb=g.geometry.boundingBox,mn=bb.min,mx=bb.max;
     // e, aimed: the exact middle of the sight (`SIGHT`, weapons.js), which lands on the middle of the screen. s, from the hip: a fixed point of each gun. c: middle of the gun
     const h_=HIP_PT[gw],s=h_?V().set(0,h_[0],h_[1]):V().set(0,mx.y-.035,mn.z+(mx.z-mn.z)*.3),q_=SIGHT[gw],e=q_?V().set(0,q_[0],-q_[1]):s.clone(),c=V().set(0,(mn.y+mx.y)/2,(mn.z+mx.z)/2);s.applyMatrix4(m);e.applyMatrix4(m);c.applyMatrix4(m);if(isFinite(s.x+s.y+s.z+c.x+c.y+c.z)){sp_={s,c,e};if(!rel&&!free&&!(me.extend>.002)&&!P.twirl)fpSight[key]=sp_}}} // kept only when the gun rests in its normal place: measured mid-reload or mid-slide it would stay off-centre for good
   if(sp_){
   // [screen x, screen y (down), distance in metres at 105 FOV, use the gun centre, follow strength, lag seconds]
   const ST=fpAds>.5?[0,0,1.05,0,1,.07]:tac?[.64,.0,.95,1,1,.14]:rel?[.42,.3,.95,1,.55,.28]:[.26,.1,.98,0,1,.12];
   const near_=(SIGHT[gw]||[0,0,0])[2],tanV=Math.tan(cam.fov*Math.PI/360),tanH=tanV*cam.aspect,tanRef=Math.tan(52.5*Math.PI/180),k=(1/(cfg.fpw||1))*tanRef/tanH; // the gun keeps its on-screen size whatever the FOV is set to
   const d=ST[2]*k-(ST[3]?0:fpAds>.5?near_:gw===0?.2575:gw===PISTOL?.35:0),cr=V().set(1,0,0).applyQuaternion(cam.quaternion),cu=V().set(0,1,0).applyQuaternion(cam.quaternion),cf=V().set(0,0,-1).applyQuaternion(cam.quaternion);
   fitIrons(AIM_D/(cfg.fpw||1)*tanRef/(.65*Math.tan(cfg.fov*Math.PI/360)*9/16*cam.aspect));
   const loc=ST[3]?sp_.c:fpAds>.5?sp_.e:sp_.s,at=me.gun.localToWorld(loc.clone());
   const tgt=cam.position.clone().addScaledVector(cf,d).addScaledVector(cr,ST[0]*shoulderPos*tanH*d).addScaledVector(cu,-ST[1]*tanV*d);
   tgt.sub(at).multiplyScalar(free?0:ST[4]);if(!isFinite(tgt.x+tgt.y+tgt.z))tgt.set(0,0,0);if(!isFinite(fpOff.x+fpOff.y+fpOff.z))fpOff.set(0,0,0);
   // the closer to fully aimed, the less the gun may trail behind: at the sights it is pinned, walking or not, and only a shot moves it
   {const a=Math.max(0,(fpAds-.5)*2);fpOff.lerp(tgt,a>.94||me.swp&&me.swp.cut?1:1-Math.exp(-dt/(ST[5]*(1-a)+.004)));me.g.position.add(fpOff);if(a>.01&&!free){const q=aimKick()*a;me.g.position.addScaledVector(cf,-.045*q).addScaledVector(cu,.005*q)}}
   me.g.updateMatrixWorld(true);fpArmPlace(); // the sleeves last, from where the hands really are this frame
   if(fpHold){const T_=FPHOLD[fpHeld]||FPHOLD[3],a_=fpAds,ez=1-Math.exp(-18*dt);for(let i=0;i<6;i++)fpHP[i]+=(T_[i]-fpHP[i])*ez;const S=(i,b)=>fpHP[i]*(1-a_)+b*a_,sh=shoulderPos;
    fpQb.setFromEuler(fpHE.set(S(3,0)+(rel?.25:0),S(4,0)*sh,S(5,0)*sh,'YXZ')).premultiply(cam.quaternion);fpGQ.copy(me.b.quaternion).multiply(me.gun.quaternion).invert();fpQb.multiply(fpGQ);me.g.quaternion.slerp(fpQb,fpHold);me.g.updateMatrixWorld(true);
    const d2=S(2,ST[2])*k-(a_>.5?near_:gw===0?.2575:gw===PISTOL?.35:0);tgt.copy(cam.position).addScaledVector(cf,d2).addScaledVector(cr,S(0,0)*sh*tanH*d2).addScaledVector(cu,-(S(1,ST[1]))*tanV*d2).sub(me.gun.localToWorld(me.extend>.002&&me.rig&&me.rig[gw]?at.copy(RIG.aimHold(gw)).sub(me.rig[gw].home).multiplyScalar(me.extend).add(loc):at.copy(loc)));me.g.position.addScaledVector(tgt,fpHold);fpOff.addScaledVector(tgt,fpHold);me.g.updateMatrixWorld(true);fpArmPlace(fpHold)}}}
  SWAP.view(me,shoulderPos);OPTIC.show(me,gw);
  ART.tick();return}
 if(fpOn0)fpMesh(false);
 eye+=(((!focus&&P.kn)?1.2:(!focus&&(P.slide||P.down))?1.45:(!focus&&P.crouch)?1.75:2.2)-eye)*(1-Math.exp(-18*dt));
 shoulderPos+=(shoulder-shoulderPos)*(1-Math.exp(-22.43*dt)); // 7% slower than it was (24)
 const pivot=V().set(p.x,p.y+(focus?1.15:eye),p.z),d=V().set(0,0,-1).applyEuler(cam.rotation),dist=focus?7.5:ads?2.2:cfg.closeCam?3:4.3; // spectating: centred on the middle of the body and pulled back so the whole player fits
 // the swap never moves your character more than a quarter of the screen
 const side=focus?0:Math.min(ads?.75:1.05,(.235)*dist*t)*shoulderPos;
 const want=V().set(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(side).addScaledVector(d,-dist),len=want.length();want.normalize();
 const c=Math.max(.3,rayWorld(pivot,want,len+.3)-.3);cam.position.copy(pivot).addScaledVector(want,Math.min(c,len));
 if(punch>.01){punch*=Math.exp(-16*dt);cam.position.addScaledVector(d,punch*.16);cam.position.y-=punch*.05;cam.rotation.z=shoulder*punch*.012}else punch=0;
 if(!focus)me.g.visible=(P.alive||P.kn)&&c>1.1;cam.updateMatrixWorld();ART.tick()}

// character select: the camera faces you, standing to the right of the menu
function showroom(){const p=P.p;me.g.visible=false; // the characters on show are drawn by the menu stage (stage.js)
 
 cam.fov=40;cam.updateProjectionMatrix();if(mapId==='ciao')cam.position.set(p.x+3,p.y+1.45,p.z-4.4);else cam.position.set(p.x+.9,p.y+1.7,p.z-4.6);cam.lookAt(p.x+.9,p.y+1.15,p.z);cam.updateMatrixWorld();ART.tick()}

// ---------- Granny Dash and the lasso ----------
const rushRun=f=>f.kind===1?DOUG.run:GRANNY.run;
function bossSkill(f,dt,tp,dist,sees,len){
 if(brawl(f,dt,tp,dist,sees))return;
 if(f.kind!==0&&f.kind!==2&&f.kind!==EXPELL&&f.kind!==NINER)return;
 if(f.kind===NINER)f.skillT-=dt; // his clock never stops: angry every 6.5 s
 if(f.act){f.actT-=dt;f.hops=0;
  if(f.actT<=0){
   if(f.kind===NINER){
    if(f.act===8){const d=Math.min(TACKLE.reach,Math.hypot(tp.x-f.p.x,tp.z-f.p.z)),lead=d/TACKLE.speed*(.5+.4*Math.min(1,(dw(wave)-1)/9));
     const dir=V().set(tp.x+(tp.vx||0)*lead-f.p.x,0,tp.z+(tp.vz||0)*lead-f.p.z).normalize();addLasso(++shotId,f.p.clone(),dir,0,f.id);f.act=7;f.actT=charges[charges.length-1].len/TACKLE.speed+TACKLE.rest}
    else{f.act=0;f.cool=Math.max(f.cool,.8)}}
   else if(f.act===8){ // the throw: aimed where you are heading, then it has to fly
    f.act=9;f.actT=LASSO.throw;if(f.kind===EXPELL){makeItRain(f,tp);return}const from=V().set(f.p.x,f.p.y+1.9,f.p.z),lead=LASSO.flight*(.5+.4*Math.min(1,(dw(wave)-1)/9));
    const to=V().set(tp.x+(tp.vx||0)*lead,tp.y+(tp.low?.7:1.1),tp.z+(tp.vz||0)*lead).sub(from).normalize();addLasso(++shotId,from,to,Math.random()*6.28,f.id)}
   else{f.act=0;f.skillT=8;f.cool=Math.max(f.cool,1.2)}}
  return}
 if(f.kind!==NINER)f.skillT-=dt;if(f.skillT>0||!sees||!f.ground||f.move)return;
 if(f.kind===NINER){if(dist<=TACKLE.reach&&runClear(f,tp,dist)){f.act=8;f.actT=TACKLE.wind;f.skillT=TACKLE.every;f.hops=0;beep(95,.5,'sawtooth',.13,190);setTimeout(()=>beep(130,.8,'sawtooth',.12,310),210)}}
 else if(f.kind===2&&dist<30){f.act=7;f.actT=GRANNY.run+GRANNY.wind;beep(520,.35,'square',.09,1100)}
 else if(f.kind===0&&dist<=20){f.act=8;f.actT=LASSO.wind;beep(240,.5/LASSO.rate,'sawtooth',.06,420)}
 else if(f.kind===EXPELL&&dist<=20){f.act=8;f.actT=LASSO.wind;beep(880,.12,'square',.08,1320);setTimeout(()=>beep(1320,.35,'triangle',.08,1760),130)}}
// ---------- Officer Doug: rush, taser, baton ----------
// Every 6.5 s he runs you down at Granny's rush speed, tases you for 2.5 s and beats you with the baton the whole time, with the siren going.
// From full health that leaves you on 15. Rolling through the moment he reaches you gets you clear.
const DOUG={wind:.7,run:3.2,every:6.5,reach:34,tase:2.5,hit:2.2,tick:.25,left:15};
// ---------- Expell's staff: when Make It Rain misses ----------
const EXP={pause:.5,dash:3,spin:.6,hit:3.6,run:1.8,turns:3};
// ---------- Eugene's yoyo: 10 m whip, the same damage as the knife ----------
const YO={every:3.4,reach:10,wind:.5,throw:.4,dmg:50,half:.9}; // Eugene: inside 10 m (clear line) he winds up, then takes a share of your health; then a 3.4 s rest
// ---------- Amethyst's phone: a glitching ring, the flip phone at her ear, then she is 15 m behind you (anywhere in a 75 degree cone) ----------
const CHIEF={hello:3.45,call:2,cool:5,dist:15,cone:75*Math.PI/180};
const glMat=[0xb04cff,0xff4fd8].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending})),glGeo=new THREE.BoxGeometry(1,.06,.04),glitches=[];
function glitchFx(p){for(let i=0;i<16;i++){const m=new THREE.Mesh(glGeo,glMat[i&1]);m.position.set(p.x+(Math.random()-.5)*.6,p.y+Math.random()*2.1,p.z+(Math.random()-.5)*.6);m.scale.x=.4+Math.random()*1.2;m.rotation.y=Math.random()*3;scene.add(m);glitches.push({m,t:.45,x:(Math.random()-.5)*4})}}
function stepGlitch(dt){for(let i=glitches.length-1;i>=0;i--){const g=glitches[i];g.t-=dt;g.m.position.x+=g.x*dt;g.m.scale.y=Math.max(.01,g.t/.45*(Math.random()<.3?2:1));if(g.t<=0){scene.remove(g.m);glitches.splice(i,1)}}}
function chiefRing(f){if(!kit())return;const v=.07*near_(f);for(let i=0;i<9;i++)setTimeout(()=>{beep(1000+Math.random()*1400,.05,'square',v,700+Math.random()*1800);if(i%3===0)beep(180+Math.random()*120,.07,'sawtooth',v*.7,90)},i*130+(i>5?60:0))}
function chiefBlink(f,tp){let fx,fz;if(tp===P.p){fx=-Math.sin(yaw);fz=-Math.cos(yaw)}else if(tp.yaw!==undefined){fx=-Math.sin(tp.yaw);fz=-Math.cos(tp.yaw)}else{fx=f.p.x-tp.x;fz=f.p.z-tp.z;const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l}
 const a0=Math.atan2(-fx,-fz);for(let i=0;i<14;i++){const a=a0+(Math.random()-.5)*CHIEF.cone,x=tp.x+Math.sin(a)*CHIEF.dist,z=tp.z+Math.cos(a)*CHIEF.dist,n=nodeAt({x,z,y:tp.y+.6});
  if(n&&Math.hypot(n.x-x,n.z-z)<1.1&&Math.abs(n.y-tp.y)<2.2&&!hits(n.x,n.y+.05,n.z,.4,2.1).length){f.p.set(n.x,n.y,n.z);if(f.to)f.to.copy(f.p);f.vx=f.vz=f.vy=0;f.ground=true;return true}}return false}
// her entrance call is only something you see: phone in the right hand, she keeps running, dodging and shooting with the left. Each screen times it from her arrival
const onCall=f=>{const t=T-f.born;return f.kind===8&&f.boss&&t>.35&&t<CHIEF.hello&&(f.anim===0||f.anim===5||f.anim===6)};
const phQ=new THREE.Quaternion(),phB=new THREE.Quaternion(),phE=new THREE.Quaternion(),phU=V(),phV=V(),PHONE={palm:V(),elbow:V(),front:V().set(.17,.5,-.42),look:(()=>{const x=V().set(.3,-.42,-.86).normalize(),y=V().set(.05,.88,-.42);y.addScaledVector(x,-y.dot(x)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))})()};
function chiefLook(f){const A=f.actModel,a=f.anim,hi=onCall(f),L=A.userData.L||(A.userData.L=A.hands[1].clone()),right=f.models[0].children[1];if(right)right.visible=!hi;f.phone=null;
 if(hi)A.hands[1].copy(f.grip[1]).applyQuaternion(f.gun.quaternion).add(f.gun.position).sub(A.position);else A.hands[1].copy(L);
 if(a===16||hi){if(a===16&&!f.ringed){f.ringed=true;f.callP=f.p.clone();chiefRing(f)}
  // hip to in front of her, the lid flips open there (buttons, screen, earpiece and mic are all on the inside, facing her), then up to her ear. Held against her head, wherever her head is
  const t=hi?(T-f.born-.35)/1.2:f.prog,sm=(a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)},up=sm(0,.36),e=sm(.47,.8),r=f.body.rig,H=BODY.ID.head,h=A.hands[0],ph=A.phone;
  phB.copy(f.b.quaternion).invert();phQ.copy(phB).multiply(r.q[H]);
  phU.set(.215,.085,-.045).applyQuaternion(r.q[H]).add(r.pos[H]).sub(f.b.position).applyQuaternion(phB); // hinge, beside her cheek
  phE.setFromEuler(new THREE.Euler(.5,.12,.1,'YXZ'));phQ.multiply(phE); // earpiece at the ear, mic towards her mouth
  phV.set(.3,.1,-.36).lerp(PHONE.front,up);ph.position.lerpVectors(phV,phU,e);ph.position.x+=Math.sin(e*Math.PI)*.07;ph.position.sub(A.position);
  ph.quaternion.copy(PHONE.look).slerp(phQ,e);
  ph.lid.rotation.z=3.1*(1-sm(.38,.52))+.16*sm(.38,.52); // folded shut over the buttons, then open with a slight bend towards her face
  h.set(.05,-.085,.012).applyQuaternion(ph.quaternion).add(ph.position); // her fist wraps the keypad half from outside
  PHONE.palm.set(-.25,1,-.12).normalize().applyQuaternion(ph.quaternion);PHONE.elbow.set(.6-.15*e,-1,.1-.6*e);f.phone=PHONE}
 else if(f.ringed){f.ringed=false;if(f.callP){glitchFx(f.callP);glitchFx(f.p)}}}
function brawl(f,dt,tp,dist,sees){const k=f.kind;
 if(k===8){
  if(f.act===16){f.actT-=dt; // she keeps running and weaving through the whole call
   if(f.actT<=0){chiefBlink(f,tp);f.act=0;f.cool=Math.max(f.cool,.3);f.tpT=CHIEF.cool}return true}
  f.tpT=(f.tpT===undefined?CHIEF.cool:f.tpT)-dt;
  // every 5 s she may take the call, but only when it helps: blind, far or hurt makes it likelier; the roll repeats at random gaps so there is no timing to learn
  if(f.tpT<=0&&f.ground&&!f.move&&!f.healing){f.tpRoll=(f.tpRoll||0)-dt;if(f.tpRoll<=0){f.tpRoll=.5+Math.random()*1.1;const p=Math.min(.8,.2+(sees?0:.35)+(dist>20?.2:0)+(dist<7?.1:0)+(f.hp<f.max*.5?.15:0));if(Math.random()<p){f.act=16;f.actT=CHIEF.call}}}
  return false}
 if(k===1){
  if(f.act===7){f.actT-=dt;f.hops=0;if(f.actT>DOUG.run)return true;if(dist<1.7||f.actT<=0){if(dist<2.3){f.act=10;f.actT=DOUG.tase;f.vx=f.vz=0}else{f.act=0;f.cool=Math.max(f.cool,.8)}}return true}
  if(f.act===10){f.actT-=dt;f.hops=0;if(f.actT<=0){f.act=0;f.cool=Math.max(f.cool,1)}return true}
  f.skillT-=dt;if(!f.act&&f.skillT<=0&&sees&&f.ground&&!f.move&&dist<=DOUG.reach&&dist>3){f.act=7;f.actT=DOUG.run+DOUG.wind;f.skillT=DOUG.every;f.hops=0}
  return false}
 if(k===EXPELL){
  // a miss always earns the whirlwind: he keeps it until he can see you (sniping meanwhile), then raises the staff, runs you down and spins. No new money fan until that is done
  if(f.rainMiss){f.skillT=Math.max(f.skillT,1);if(!f.act&&f.move)f.next=Math.max(f.next,.2);if(sees&&!f.act&&!f.move&&f.ground){f.rainMiss=false;f.act=11;f.actT=EXP.pause;f.skillT=8;f.hops=0;return true}}
  if(f.act===11){f.actT-=dt;if(f.actT<=0){f.act=12;f.actT=EXP.dash}return true}
  if(f.act===12){f.actT-=dt;f.hops=0;if(dist<=2.3||f.actT<=0){f.act=13;f.actT=EXP.spin;f.vx=f.vz=0}return true}
  if(f.act===13){f.actT-=dt;if(f.actT<=0){f.act=0;f.cool=Math.max(f.cool,1)}return true}
  return false}
 if(k===4){
  if(f.act===14){f.actT-=dt;f.hops=0;if(f.actT<=0){f.act=15;f.actT=YO.throw}return true}
  if(f.act===15){f.actT-=dt;f.hops=0;if(f.actT<=0){f.act=0;f.cool=Math.max(f.cool,.5)}return true}
  f.skillT-=dt;if(!f.act&&f.skillT<=0&&sees&&f.ground&&dist<=YO.reach&&clearTo(f.p,tp)){f.act=14;f.actT=YO.wind;beep(300,.4,'triangle',.08,620);f.skillT=YO.every+YO.wind;f.hops=0;f.move=0;f.hit=false}
  return false}
 return false}
// what you see: the taser and baton, the siren, and the moment he reaches you
function dougLook(f,dt){const A=f.actModel,a=f.anim,mad=a===7||a===10;A.rotation.set(0,0,0);
 if(!mad){f.zap=false;if(f.sirenT)sirenStop();f.sirenT=0;return}
 f.sirenT-=dt;if(f.sirenT<=0){f.sirenT=1.6;sirenSound(f)}
 // the baton comes down from over his head: cocked high, a fast chop, follow-through, back up. While you are tased the blow lands on each damage tick
 // five quick smacks, right to left, left to right, and so on (one every .5 s = two damage ticks each; the middle of each sweep lands on a tick)
 const h=A.hands,tz=P.tased&&P.tased.boss===f.id,el=tz?P.tased.n*DOUG.tick+P.tased.acc:a===10?T%2.5:0,k=Math.min(4,Math.floor(el/.5)),u=Math.min(1,(el-k*.5)/.5),sm=k=>k*k*(3-2*k),mix=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k);
 const RT=[.52,.3,-.1,.15,-.45],LT=[-.5,.3,-.24,.15,1.3];let c;
 if(a===7)c=[.5,.52,.06+.03*Math.sin(T*14),1.45+.06*Math.sin(T*14),-.35]; // running at you, baton held upright at his right shoulder
 else{const w=sm(sm(u)),from=k%2?LT:RT,to=k%2?RT:LT;c=mix(from,to,w);c[1]+=.04*Math.sin(u*Math.PI)}
 h[0].set(c[0],c[1],c[2]);h[1].set(-.62,-.15,-.55);
 A.baton.position.copy(h[0]);A.baton.rotation.set(c[3],c[4]||0,0,"YXZ");A.taser.position.copy(h[1]);
 const on=a===10&&Math.sin(T*55)>-.2;A.spark.visible=on;if(a===10)A.spark.scale.setScalar(.7+Math.random()*1.2);
 if(!f.zap&&!(a===7&&f.prog<0)&&P.alive&&!P.tased&&Math.abs(f.p.y-P.p.y)<1.8&&Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z)<DOUG.hit&&clearTo(f.p,P.p)){
  if(P.roll<=.08){f.zap=true;tase(f)}}}
function tase(f){stopReload();P.reload=0;P.tapped=false;P.slide=P.roll=0;P.crouch=false;P.press=null;P.caught=null;P.vel.set(0,0);
 P.tased={boss:f.id,t:DOUG.tase,acc:0,n:0,total:specDmg(Math.max(0,P.hp-DOUG.left)),gone:0};zapSound();buzz('hzHurt');hurt=1}
function tasing(dt){const s=P.tased;if(!P.alive||!foes.some(f=>f.id===s.boss)||!s.t||s.t<=0){if(P.alive&&s.n<10&&s.total)damage(s.total*(10-s.n)/10);P.tased=null;return false}
 s.t-=dt;s.acc+=dt;P.vel.set(0,0);P.anim=0;
 while(s.acc>=DOUG.tick&&s.n<10){s.acc-=DOUG.tick;s.n++;damage(s.total/10,(foes.find(f=>f.id===s.boss)||{}).p);hurt=1;punch=.9;batonSound();crackleSound();buzz('hzHurt')}
 P.vy-=22*dt;P.p.y+=P.vy*dt;const floor=floorAt({x:P.p.x,z:P.p.z,y:P.p.y-P.vy*dt},.4);if(P.p.y<=floor){P.p.y=floor;P.vy=0;P.ground=true}
 if(s.t<=0){if(P.alive&&s.n<10)damage(s.total*(10-s.n)/10);P.tased=null;return false}
 return true}
// the staff: held across the body, orb out to one side. Raised in the pause, level for the charge, level and swinging for the spin
// the whirlwind round his spin: four turning dusty sleeves (4 draw calls) and a ring of flying grit (1), only while he spins
const WH={g:null};
function whirlMake(){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');
 for(let i=0;i<46;i++){const x=Math.random()*256,y=Math.random()*64,l=30+Math.random()*90,gr=g.createLinearGradient(x,0,x+l,0);gr.addColorStop(0,'rgba(235,225,255,0)');gr.addColorStop(.5,'rgba(235,225,255,'+(.25+Math.random()*.5)+')');gr.addColorStop(1,'rgba(235,225,255,0)');g.fillStyle=gr;g.fillRect(x,y,l,1+Math.random()*3)}
 const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,1);
 const grp=new THREE.Group(),sl=[];for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.55+k*.34,.95+k*.5,2.6-k*.15,20,1,true),new THREE.MeshBasicMaterial({map:tex.clone(),transparent:true,opacity:.7-k*.08,side:THREE.DoubleSide,depthWrite:false,color:k%2?0xc9b8ff:0xffffff,fog:false}));m.material.map.needsUpdate=true;m.position.y=1.25;m.userData.sp=(k%2?-1:1)*(16+k*5);m.frustumCulled=false;grp.add(m);sl.push(m)}
 const n=46,pos=new Float32Array(n*3),d=[];for(let k=0;k<n;k++)d.push({r:.7+Math.random()*1.3,y:.1+Math.random()*2.3,a:Math.random()*6.28,s:9+Math.random()*9});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xc9b8ff,size:.07,transparent:true,opacity:.9,depthWrite:false}));pts.frustumCulled=false;grp.add(pts);
 grp.visible=false;scene.add(grp);Object.assign(WH,{g:grp,sl,d,pts,pos})}
function whirl(f,on){if(!on){if(WH.g)WH.g.visible=false;return}if(!WH.g)whirlMake();const g=WH.g,k=Math.min(1,f.prog*4),fade=Math.min(1,(1-f.prog)*5);g.visible=true;g.position.set(f.p.x,f.p.y,f.p.z);g.scale.set(.5+k*.7,1,.5+k*.7);
 WH.sl.forEach((m,j)=>{m.rotation.y=T*m.userData.sp;m.material.opacity=Math.max(0,(.72-j*.08)*fade);m.material.map.offset.x=T*(j%2?-2.2:2.2)});
 WH.d.forEach((o,i)=>{o.a+=o.s*.033;WH.pos.set([Math.cos(o.a)*o.r*(.6+k*.5),o.y+Math.sin(o.a*2)*.15,Math.sin(o.a)*o.r*(.6+k*.5)],i*3)});WH.pts.geometry.attributes.position.needsUpdate=true;WH.pts.material.opacity=.9*fade}
function staffLook(f,dt){const A=f.actModel,a=f.anim;if(A.fan)for(const c of A.fan)c.visible=a===8;
 const on=a>=11;A.staff.visible=on;whirl(f,a===13);if(!on){f.spun=false;f.staffNoise=false;return}
 if(!f.staffNoise){f.staffNoise=true;staffSound()}
 const h=A.hands,lift=a===11?1:0;h[0].set(-.14,-.12+.28*lift,-.46);h[1].set(-.7,-.12+.28*lift,-.46);
 A.staff.position.set(-.42,-.12+.28*lift,-.46);A.staff.rotation.set(0,0,a===12?.28:lift*.35);A.orb.scale.setScalar(1+.14*Math.sin(T*26));
 if(a===13&&!f.spun&&f.prog>.25&&P.alive&&Math.abs(f.p.y-P.p.y)<1.8&&Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z)<EXP.hit&&clearTo(f.p,P.p)&&P.roll<=.08){
  f.spun=true;damage(specDmg(Math.max(0,P.hp-DOUG.left)),f.p);hurt=1;punch=1.2;batonSound();whooshSound()}}
// the yoyo goes out along the line he faces and comes back; the hit lands at the far end
function yoyoLook(f,dt){const A=f.actModel,a=f.anim;A.rotation.set(0,0,0);
 const h=A.hands,reach=Math.min(YO.reach,Math.max(2.5,Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z)+.5))/(f.ws||1);
 let s=0;if(a===14){const w=f.prog;h[0].set(.14,-.1+.65*w,-.3);s=0}
 else{const q=f.prog;s=Math.sin(Math.min(1,q)*Math.PI);h[0].set(.1,.55-.6*Math.min(1,q*2.4),-.3-.25*Math.min(1,q*2.4))}
 h[1].set(-.5,-.22,-.4);A.yoyo.position.set(h[0].x,h[0].y-.1,h[0].z-.12-s*reach);A.yoyo.rotation.set(0,T*40,0);
 const len=Math.max(.05,A.yoyo.position.distanceTo(h[0]));A.string.scale.set(1,1,len);A.string.position.lerpVectors(h[0],A.yoyo.position,.5);A.string.quaternion.setFromUnitVectors(V().set(0,0,1),V().subVectors(A.yoyo.position,h[0]).normalize());
 if(a===15&&!f.yoed&&f.prog<.15){f.yoed=true;yoyoSound()}if(a!==15)f.yoed=false;
 if(a===15&&!f.hit&&P.alive){const d=Math.hypot(P.p.x-f.p.x,P.p.z-f.p.z);f.hit=true;
  if(d<=YO.reach&&Math.abs(f.p.y-P.p.y)<1.8&&P.roll<=.08&&clearTo(f.p,P.p)){damage(Math.max(1,Math.round(specDmg(P.hp/2))),f.p);punch=.8;batonSound()}}
 if(a!==15)f.hit=false}
// Phylis's purse: twice the old reach (1.8 m) and 35% more than the old 30 damage. Never through a wall
const GRANNY={wind:.6,run:1,reach:3.6,dmg:40.5};
function clearTo(a,b){const from=V().set(a.x,a.y+1.2,a.z),to=V().set(b.x,b.y+1,b.z).sub(from),len=to.length();return rayWorld(from,to.divideScalar(len),len)>=len-.01}
// Johnny's lasso timings, all derived from one rate
const LASSO={rate:1.5,wind:1.4,flight:.75/1.5,throw:1.25/1.5,reel:.6/1.5,jab:.4/1.5};
// ---------- Niner's spear tackle: angry with smoking ears, then a 35 m straight sprint ----------
// Every 6.5 s. 1.5 s of warning, then he runs a locked line at the lasso's speed (20 m in LASSO.flight).
// A dodge roll gets you through it and sidestepping avoids it. From full health it leaves you on 20.
const NINER=3,TACKLE={every:6.5,wind:1.25,reach:40,speed:20/LASSO.flight,dmg:80,down:.75,wide:.9,rest:.45,hop:1.35};
const charges=[];
// where the run goes: walked out once from the start, stopping at the first thing he cannot run through
function chargePath(from,dir,reach=TACKLE.reach){const a={p:from.clone()},pts=[from.clone()];
 for(let d=.25;d<=reach;d+=.25){
  if(move(a,dir.x*.25,dir.z*.25,.4,2.1)){ // cover you could jump over is jumped: lifted by a jump's height and tried again
   a.p.y+=TACKLE.hop;if(move(a,dir.x*.25,dir.z*.25,.4,2.1)){a.p.y-=TACKLE.hop;break}}
  a.p.y=Math.max(floorAt({x:a.p.x,z:a.p.z,y:a.p.y},.4),a.p.y-.2);pts.push(a.p.clone())}
 return pts}
// he only loses his temper when there is a clear run at you; cover you get behind afterwards still stops him
function runClear(f,tp,dist){const dir=V().set(tp.x-f.p.x,0,tp.z-f.p.z).normalize();return(chargePath(f.p,dir).length-1)*.25>=dist-1}
function addCharge(id,from,dir,turn,boss){const C=turn===9?HEN.charge:TACKLE,pts=chargePath(from,dir,C.reach);charges.push({dir,pts,C,shove:turn===9,len:(pts.length-1)*.25,boss,t:0,hit:false});const who=foes.find(f=>f.id===boss);if(who)who.charging=true;
 lassoLog.push({id,from,dir,turn,boss});if(lassoLog.length>4)lassoLog.shift();beep(85,.6,'sawtooth',.14,55);beep(170,.3,'square',.07,90)}
function stepCharges(dt){for(let i=charges.length-1;i>=0;i--){const c=charges[i],f=foes.find(f=>f.id===c.boss);if(!f){charges.splice(i,1);continue}
  const was=c.t*c.C.speed;c.t+=dt;const now=Math.min(c.len,c.t*c.C.speed),k=now/.25,a=c.pts[Math.floor(k)],b=c.pts[Math.min(c.pts.length-1,Math.floor(k)+1)];
  f.p.lerpVectors(a,b,k%1);if(f.to)f.to.copy(f.p);f.face=Math.atan2(-c.dir.x,-c.dir.z);f.charging=now<c.len;
  if(!c.hit&&P.alive){const x=P.p.x-c.pts[0].x,z=P.p.z-c.pts[0].z,along=x*c.dir.x+z*c.dir.z,side=Math.abs(x*c.dir.z-z*c.dir.x);
   if(along>was-.5&&along<=now+.9&&along>0&&side<c.C.wide&&P.p.y<f.p.y+1.6&&P.p.y+height()>f.p.y&&P.roll<=.08){c.hit=true;if(c.shove)shoved(c.dir);else tackle(c.dir,henHalf(f))}}
  if(now>=c.len){f.charging=false;charges.splice(i,1)}}}
// flat on your back, then up again: no firing until you are standing
function tackle(dir,k=1){stopReload();P.reload=0;P.tapped=false;P.slide=P.roll=0;P.crouch=false;P.caught=null;P.press=null;
 P.down=TACKLE.down;P.knock={x:dir.x,z:dir.z};P.vel.set(0,0);P.vy=3.5;P.ground=false;P.anim=7;damage(specDmg(TACKLE.dmg)*k,{x:P.p.x-dir.x*10,z:P.p.z-dir.z*10});hurt=1;beep(60,.35,'square',.2,35)}
function knocked(dt){P.down=Math.max(0,P.down-dt);P.tapped=false;P.anim=7;
 const push=Math.max(0,P.down-(TACKLE.down-.28))*42;move(P,P.knock.x*push*dt,P.knock.z*push*dt,.4,1.1);
 P.vy-=22*dt;P.p.y+=P.vy*dt;const floor=floorAt({x:P.p.x,z:P.p.z,y:P.p.y-P.vy*dt},.4);if(P.p.y<=floor){P.p.y=floor;P.vy=0;P.ground=true}
 if(!P.down){P.anim=0;P.landed=-9}}
// ----- what you see: smoke from both ears, an anger mark, shoulder down for the run -----
const puffs=[],puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,3,32,32,31);q.addColorStop(0,'rgba(240,238,232,1)');q.addColorStop(.6,'rgba(200,196,190,.9)');q.addColorStop(1,'rgba(150,146,140,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
for(let i=0;i<72;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);puffs.push({m,t:0,v:V()})}
let puffAt=0,puffNext=0;
const earAt=(f,x,out)=>out.set(x,.13,0).applyQuaternion(f.body.rig.q[BODY.ID.head]).add(f.body.rig.pos[BODY.ID.head]).applyMatrix4(f.g.matrixWorld);
function smoke(f){if(T-puffAt<.026&&T>=puffAt)return;puffAt=T;f.g.updateMatrixWorld(true);
 for(const s of[-1,1])for(let n=0;n<2;n++){const p=puffs[puffNext++%puffs.length],ear=earAt(f,s*.16,V());
  earAt(f,s*.18,p.v).sub(ear).normalize().multiplyScalar(2+Math.random());p.v.x+=(Math.random()-.5)*.9;p.v.z+=(Math.random()-.5)*.9;p.v.y+=1+Math.random()*.8;p.m.position.copy(ear);p.t=p.life=.95;p.m.visible=true}}
function stepPuffs(dt){for(const p of puffs){if(!p.m.visible)continue;p.t-=dt;if(p.t<=0){p.m.visible=false;continue}
  p.m.position.addScaledVector(p.v,dt);p.v.multiplyScalar(1-2*dt);p.v.y+=1.6*dt;p.m.scale.setScalar(.34+(.95-p.t)*1.5);p.m.material.opacity=Math.min(1,p.t*2.2)}}
let markTex=null;
function angerMark(){if(!markTex){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineCap='round';
  for(const[w,col]of[[26,'#2a0000'],[14,'#ff2a1e']]){g.lineWidth=w;g.strokeStyle=col;for(let i=0;i<4;i++){g.save();g.translate(64,64);g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(14,46);g.quadraticCurveTo(14,14,46,14);g.stroke();g.restore()}}
  markTex=new THREE.CanvasTexture(c)}
 return new THREE.Sprite(new THREE.SpriteMaterial({map:markTex,transparent:true}))}
function ninerLook(f,dt){const a=f.anim,mad=a===8||a===7;if(!f.mark){f.mark=angerMark();f.g.add(f.mark)}
 f.mark.visible=mad;const k=.55+.12*Math.sin(T*18);f.mark.scale.set(k,k,1);f.mark.position.set(.42,2.55,0);$('angry').classList.toggle('on',a===8);
 if(mad){smoke(f);f.hissT=(f.hissT||0)-dt;if(a===8){if(!f.hissed){f.hissed=true;hissSound(1)}}else{f.hissed=false;if(f.hissT<=0){f.hissT=.3;hissSound(.55)}}}else{f.hissed=false;f.hissT=0}}
// after the walk cycle has posed him
function ninerPose(f){if(f.anim===8){f.b.rotation.z=Math.sin(T*38)*.045;f.b.rotation.x=-.12}
 else if(f.anim===7){f.b.rotation.x=-.72;f.b.position.y=1.0}}
// ---------- Expell's make it rain: eight $100 bills in a 20 m half circle ----------
// Same warning, range and cooldown as the lasso. The bills fly 25% faster than the loop (20 m in LASSO.flight).
const EXPELL=5,RAIN={n:8,reach:20,speed:20/LASSO.flight*1.25,half:.45,body:.42,dmg:50};
const billTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=112;const g=c.getContext('2d');
 g.fillStyle='#d9f2c8';g.fillRect(0,0,256,112);g.fillStyle='#2f7d4a';g.fillRect(7,7,242,98);g.fillStyle='#d9f2c8';g.fillRect(15,15,226,82);
 g.fillStyle='#8fc79a';g.beginPath();g.ellipse(128,56,34,38,0,0,7);g.fill();g.fillStyle='#14532d';g.textAlign='center';g.textBaseline='middle';
 g.font='900 52px system-ui';g.fillText('$',128,58);g.font='900 34px system-ui';for(const x of[50,206])g.fillText('100',x,56);
 const t=new THREE.CanvasTexture(c);return t})();
const billMat=new THREE.MeshBasicMaterial({map:billTex,side:THREE.DoubleSide}),billGeo=new THREE.PlaneGeometry(1.1,.48),rains=[];
// the middle of the arc is rotated half a gap so one bill goes straight at where you are heading
const billAngle=i=>(i/(RAIN.n-1)-.5)*Math.PI;
function makeItRain(f,tp){const from=V().set(f.p.x,f.p.y+1.25,f.p.z),far=Math.hypot(tp.x-f.p.x,tp.z-f.p.z);
 const lead=Math.min(far,RAIN.reach)/RAIN.speed*(.5+.4*Math.min(1,(dw(wave)-1)/9));
 const aim=Math.atan2(tp.z+(tp.vz||0)*lead-from.z,tp.x+(tp.vx||0)*lead-from.x)-billAngle(Math.random()<.5?3:4);
 addLasso(++shotId,from,V().set(Math.cos(aim),0,Math.sin(aim)),0,f.id)}
function addRain(id,from,dir,turn,boss){const aim=Math.atan2(dir.z,dir.x);
 const bills=Array.from({length:RAIN.n},(_,i)=>{const a=aim+billAngle(i),d=V().set(Math.cos(a),0,Math.sin(a)),m=new THREE.Mesh(billGeo,billMat);m.frustumCulled=false;scene.add(m);
  return{d,m,max:Math.min(RAIN.reach,rayWorld(from,d,RAIN.reach)),done:false}});
 rains.push({id,from,bills,boss,t:0});lassoLog.push({id,from,dir,turn,boss});if(lassoLog.length>4)lassoLog.shift();beep(1500,.25,'triangle',.07,500)}
function clearRain(){for(const r of rains)for(const b of r.bills)scene.remove(b.m);rains.length=0}
function stepRain(dt){for(let k=rains.length-1;k>=0;k--){const r=rains[k],was=r.t*RAIN.speed;r.t+=dt;const now=r.t*RAIN.speed;
  if(!foes.some(f=>f.id===r.boss)){for(const b of r.bills)scene.remove(b.m);rains.splice(k,1);continue}
  for(let i=0;i<r.bills.length;i++){const b=r.bills[i];if(b.done)continue;const reach=Math.min(now,b.max);
   b.m.position.copy(r.from).addScaledVector(b.d,reach);b.m.position.y+=Math.sin(r.t*30+i)*.08;b.m.rotation.set(-1.05+Math.sin(r.t*26+i*2)*.3,Math.atan2(-b.d.x,-b.d.z),Math.sin(r.t*19+i)*.35,'YXZ');
   // swept along the ground, so a fast bill cannot skip past you; rolling and jumping do not clear it
   const x=P.p.x-r.from.x,z=P.p.z-r.from.z,along=x*b.d.x+z*b.d.z,side=Math.abs(x*b.d.z-z*b.d.x);
   if(P.alive&&along>was-RAIN.body&&along<=reach+RAIN.body&&along>0&&along<=b.max&&side<RAIN.half+RAIN.body&&Math.abs(P.p.y+1.1-r.from.y)<2.2){b.done=true;r.hit=true;scene.remove(b.m);damage(specDmg(RAIN.dmg)*henHalf(foes.find(f=>f.id===r.boss)),r.from);if(k>=rains.length)return;hurt=1;continue}
   if(now>=b.max+1.5){b.done=true;scene.remove(b.m)}}
  if(rains[k]===r&&r.bills.every(b=>b.done)){if(!r.hit){const who=foes.find(f=>f.id===r.boss);if(who)who.rainMiss=true}rains.splice(k,1)}}}
const lassos=[],ropeMat=new THREE.LineBasicMaterial({color:0xe0c080}),rope=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(),V()]),ropeMat),
 lassoLoop=new THREE.Mesh(new THREE.TorusGeometry(.5,.045,6,18),new THREE.MeshBasicMaterial({color:0xe0c080}));
rope.visible=lassoLoop.visible=false;rope.frustumCulled=false;scene.add(rope,lassoLoop);
let lassoLog=[];
function addLasso(id,from,dir,turn,boss){if(turn===9||foes.find(f=>f.id===boss)?.kind===NINER)return addCharge(id,from,dir,turn,boss);if(foes.find(f=>f.id===boss)?.kind===EXPELL)return addRain(id,from,dir,turn,boss);lassos.push({id,from,dir,turn,boss,t:LASSO.flight});lassoLog.push({id,from,dir,turn,boss});if(lassoLog.length>4)lassoLog.shift();beep(700,.3/LASSO.rate,'triangle',.06,200)}
function clearAbilities(){clearRain();charges.length=0;for(const p of puffs)p.m.visible=false;$('angry').classList.remove('on');lassos.length=0;lassoLog=[];rope.visible=lassoLoop.visible=false}
// does the loop close on you? Same ten-ray spread as the shotgun, out to 20 m
function lassoHits(l){return pellets(l.dir,LASSO_SPREAD,l.turn).some(d=>{const max=Math.min(20.5,rayWorld(l.from,d,21));return hitMe(l.from,d,max)<max})}
function setRope(a,b){const p=rope.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;rope.visible=true}
function stepLasso(dt){stepRain(dt);stepCharges(dt);stepPuffs(dt);rope.visible=lassoLoop.visible=false;
 for(let i=lassos.length-1;i>=0;i--){const l=lassos[i];l.t-=dt;const boss=foes.find(f=>f.id===l.boss);if(!boss){lassos.splice(i,1);continue}
  const reach=Math.min(20,Math.hypot(P.p.x-l.from.x,P.p.z-l.from.z)+.3),tip=l.from.clone().addScaledVector(l.dir,reach*Math.min(1,1-l.t/LASSO.flight));
  lassoLoop.position.copy(tip);lassoLoop.rotation.set(Math.PI/2,0,0);lassoLoop.visible=true;setRope(l.from,tip);
  if(l.t<=0){lassos.splice(i,1);if(P.alive&&P.roll<=.08&&!P.caught&&lassoHits(l)){P.caught={boss:l.boss,t:0};P.slide=P.roll=0;stopReload();P.reload=0;buzz('hzHurt');beep(300,.25,'square',.08,120)}}}
 if(P.caught){const f=foes.find(f=>f.id===P.caught.boss);if(f){setRope(V().set(f.p.x,f.p.y+1.5,f.p.z),V().set(P.p.x,P.p.y+1.1,P.p.z));lassoLoop.position.set(P.p.x,P.p.y+1.1,P.p.z);lassoLoop.visible=true}}}
// reeled in, then one heavy close-range blow that leaves you with almost nothing
function dragged(dt){const c=P.caught,f=foes.find(f=>f.id===c.boss);if(!f){P.caught=null;return false}c.t+=dt;
 const dx=f.p.x-P.p.x,dz=f.p.z-P.p.z,d=Math.hypot(dx,dz)||1;
 if(d>1.4&&c.t<LASSO.reel){const step=Math.min(d-1.3,34*LASSO.rate*dt);move(P,dx/d*step,dz/d*step,.4,2.1);P.p.y+=(f.p.y-P.p.y)*Math.min(1,8*dt);P.vel.set(0,0);P.vy=0;P.anim=5;return true}
 P.caught=null;P.vy=0;f.lashT=LASSO.jab;if(d<3.5){const hp=Math.min(P.hp,10);damage(specDmg(P.hp-hp)*henHalf(f),f.p);hurt=1;beep(70,.3,'square',.16)}return false}
// what you see on the boss while he does it (same for host and guests)
function bossLook(f,dt){if(!f.actModel)return;
 const a=f.anim;f.lashT=Math.max(0,f.lashT-dt);
 if(f.kind===NINER)ninerLook(f,dt);
 const show=(f.kind===NINER&&a===7)||(f.kind===EXPELL&&(a===8||a>=11))||(f.kind===1&&(a===7||a===10))||(f.kind===4&&(a===14||a===15))||(f.kind===2&&a===7)||(f.kind===0&&(a===8||a===9||f.lashT>0))||(f.kind===8&&(a===16||onCall(f)));
 f.actModel.visible=show;f.gun.visible=!show||f.kind===8&&a!==16;
 if(f.kind===8)chiefLook(f);
 if(f.kind===2){f.actModel.rotation.set(a===7?Math.sin(T*22)*.7:0,a===7?Math.sin(T*11)*.8:0,0);
  if(a!==7)f.smacked=false;else if(!f.smacked&&f.prog>=0&&P.alive&&P.roll<=.08&&Math.abs(f.p.y-P.p.y)<1.6&&Math.hypot(f.p.x-P.p.x,f.p.z-P.p.z)<GRANNY.reach&&clearTo(f.p,P.p)){f.smacked=true;damage(specDmg(GRANNY.dmg),f.p);beep(150,.18,'square',.14,60)}}
 else if(f.kind===1)dougLook(f,dt);else if(f.kind===4)yoyoLook(f,dt);else if(f.kind===EXPELL){f.actModel.rotation.set(0,0,0);staffLook(f,dt)}
 else if(f.kind===NINER)f.actModel.rotation.set(0,0,0);
 else{f.actModel.rotation.set(f.lashT?-1.7*Math.sin(f.lashT/LASSO.jab*Math.PI):0,0,a===8?Math.sin(T*21)*.25:0);
  if(a===8){lassoLoop.position.set(f.p.x+Math.cos(T*21)*.35,f.p.y+2.75,f.p.z+Math.sin(T*21)*.35);lassoLoop.rotation.set(Math.PI/2+.25*Math.sin(T*21),0,0);lassoLoop.visible=true}}}

// ---------- duel: my shield, health and lives are mine; the other player's hits arrive as damage totals ----------
const shieldBarsOf=(sh,max)=>sh<=0?0:sh>max/2?2:1;
function duelDamage(n,from){if(!P.alive||P.prot>0||!(n>0))return;{const o=net.mates.get(from);if(o&&o.p)markHit(o.p.x,o.p.z);else if(from==='_')markHit(undefined,undefined)}
 const before=shieldBarsOf(P.shield,duelSH()),s=Math.min(P.shield,n);P.shield-=s;P.hp-=n-s;P.hurtAt=0;hurt=.8;
 const after=shieldBarsOf(P.shield,duelSH());
 if(after<before){const last=after===0;shieldBreak(last);breakFx({p:P.p,sc:cfg.shieldCol},last);myBreak(last?'YOUR SHIELD BROKE':'OUTER SHIELD BROKE')}
 else if(s>0){shieldSound();buzz('hzShield')}else{buzz('hzHurt');beep(90,.2,'sawtooth',.1)}
 if(P.hp<=0){P.hp=0;P.alive=false;P.mantle=P.zip=null;P.lives=Math.max(0,P.lives-1);P.respawn=FFA_RESPAWN;P.shield=0;KC.start(from);if(ffaOn())ffaDied(from);else if(net.lhSeen?.[from]?.[myself()?.peer]?.[0]===KNIFE)ANN.knife();stopReload();P.reload=0;P.tapped=false;P.strike=null;scoped=false;clearInput();buzz('hzHurt');beep(70,.5,'sawtooth',.14)}}
function myBreak(text){const e=$('mybroke');if(!e)return;e.textContent=text;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
// a new round: both players start from fresh, a different pair of tiles each round (the same on both machines)
function duelRound(a,b){P.p.set(a.x,a.y,a.z);P.vel.set(0,0);Object.assign(P,freshP(),{hp:duelHP(),shield:duelSH(),lives:DUEL_LIVES,prot:3,respawn:0});
 showWeapon(me,P.weapon);yaw=Math.atan2(-(b.x-a.x),-(b.z-a.z));pitch=0;lastYaw=yaw;shoulder=shoulderPos=1;clearInput();scoped=false}
function stepDuel(dt){if(!duelOn())return;if(P.prot>0)P.prot=Math.max(0,P.prot-dt);KC.step(dt);if(ffaOn()&&!P.alive&&P.respawn>0)P.respawn=Math.max(0,P.respawn-dt)}
// the timer has run out and it is your call: Space (or your jump key), Use on a controller (X). Input asks this first
const canRespawn=()=>state==='play'&&!overlay&&ffaOn()&&!P.alive&&P.respawn<=0;
// free for all: I record who eliminated me (my own running totals go out as KB), then come back after FFA_RESPAWN, when I press for it, on the tile farthest from everyone
function ffaDied(by){net.killer=by||null;if(by){if(by==='_')net.killer='_';net.kbOut[by]=(net.kbOut[by]||0)+1;const w=net.lhSeen?.[by]?.[myself()?.peer];if(w)net.kwOut[by]=w;ffaFeed(by,myself()?.peer)}}
function ffaRespawn(){KC.stop();const others=[...net.mates.values()].filter(m=>m.alive&&m.foe!==false),list=[];
 for(const q of spawnNodes){let d=1e9;for(const m of others)d=Math.min(d,Math.hypot(q.x-m.p.x,q.z-m.p.z));list.push([d,q])}
 list.sort((a,b)=>b[0]-a[0]);const q=nicheFrom(others.map(m=>m.p))||list[Math.random()*Math.min(6,list.length)|0][1];
 P.p.set(q.x,q.y,q.z);P.vel.set(0,0);Object.assign(P,freshP(),{hp:duelHP(),shield:duelSH(),lives:1,prot:2.5,respawn:0});
 let o=null,od=1e9;for(const m of others){const d=Math.hypot(m.p.x-q.x,m.p.z-q.z);if(d<od){od=d;o=m}}
 yaw=o?Math.atan2(-(o.p.x-q.x),-(o.p.z-q.z)):Math.random()*6.28;pitch=0;lastYaw=yaw;showWeapon(me,P.weapon);shoulder=shoulderPos=1;clearInput();scoped=false;hurt=0;net.killer=null}

// co-op: whoever fell during a wave returns, beside a teammate, when the team starts the next one
function reviveMe(){const m=[...net.mates.values()].find(m=>m.alive);let at=null;
 if(m){const l=spawnNodes.filter(n=>{const d=Math.hypot(n.x-m.p.x,n.z-m.p.z);return d>3&&d<9&&Math.abs(n.y-m.p.y)<1});if(l.length)at=l[Math.random()*l.length|0]}
 P.p.copy(at?V().set(at.x,at.y,at.z):startAt());P.vel.set(0,0);Object.assign(P,freshP());P.mantle=null;showWeapon(me,P.weapon);clearInput();scoped=false;pitch=0;hurt=0;me.g.visible=true}
