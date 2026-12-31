// ---------- footsteps ----------
// A step sounds when a foot is really planted: it is read from the same stride that draws the legs, so sound and picture always agree.
// Crouching is quiet, sprinting is loudest, and every step comes from its own direction: left, right, dull when behind you or behind a wall
const FOOT=(()=>{
 const SET={player:'rags',boss:'stomp',raider:'boards'},TAKES=5,buf={};
 // how loud at 100% on its slider (set so a step close by is about as loud as a reload), and how far off it can be heard (metres)
 const WHO={you:['player','stepMe',.21,1],team:['player','stepTeam',.42,22],enemy:['player','stepEnemy',.53,30],boss:['boss','stepBoss',.56,42],hench:['boss','stepBoss',.48,24],raider:['raider','stepRaider',.36,17]};
 let out=null,crowdAt=0;const n0=new THREE.Vector3(),n1=new THREE.Vector3();
 // one sound is worked out per frame until all are ready, so nothing hitches
 function ready(){let done=true;for(const k in SET){const b=buf[k]||(buf[k]=[]);if(b.length<TAKES){if(!done)return false;const x=FOOTSND.make(SET[k],ac.sampleRate,b.length),q=ac.createBuffer(1,x.length,ac.sampleRate);q.getChannelData(0).set(x);b.push(q);done=false}}return done}
 function play(who,p,vol,left){const[k,key,g0,far]=WHO[who],s=cfg[key]===undefined?1:cfg[key],B=buf[k];if(!s||!B||!B.length)return;
  let g=g0*s*vol,pan=left?-.12:.12,cut=20000;
  if(who!=='you'){const L=P.alive?P.p:cam.position,dx=p.x-L.x,dy=p.y-L.y,dz=p.z-L.z,d=Math.hypot(dx,dy,dz);if(d>=far)return;g*=Math.pow(1-d/far,1.5);if(g<.004)return;
   const h=Math.hypot(dx,dz)||1,side=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/h,ahead=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/h;pan=side*.9*Math.min(1,h/1.5);cut=ahead<0?20000*Math.pow(.17,-ahead):20000;
   if(who!=='raider'&&d>2){n0.set(L.x,L.y+1.5,L.z);n1.set(dx,dy-.7,dz);const l=n1.length();n1.divideScalar(l);if(rayWorld(n0,n1,l)<l-.3){cut=Math.min(cut,1700);g*=.8}}}
  const t=ac.currentTime,src=ac.createBufferSource(),v=ac.createGain();src.buffer=B[Math.random()*B.length|0];src.playbackRate.value=(who==='hench'?1.12:1)*(.95+Math.random()*.1);v.gain.value=g;let q=src;
  if(cut<19000){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.5;q.connect(f);q=f}q.connect(v);const a=ac.createStereoPanner();a.pan.value=Math.max(-1,Math.min(1,pan));v.connect(a);a.connect(out);src.start(t);api.count[who]=(api.count[who]||0)+1}
 // st: how the body moves (4 crouched, 5 in the air, 2 and 18 flips)
 function walk(o,who,p,st,wide){const b=o.body;if(!b)return;const half=b.phase<.5?0:1,sp=Math.hypot(b.vx||0,b.vz||0);
  const air=st===5||st===2||st===18,was=o.stepAir;o.stepAir=air;if(o.stepHalf===undefined){o.stepHalf=half;return}
  if(was&&!air&&(st===0||st===4||st===6)){o.stepHalf=half;play(who,p,st===4?.6:1.25,half);return} // landing
  if(half===o.stepHalf)return;o.stepHalf=half;if(!wide&&st!==0&&st!==4&&st!==6)return;if(sp<.6)return;
  if(who==='raider'){const t=ac.currentTime;if(t<crowdAt)return;const d=Math.hypot(p.x-P.p.x,p.z-P.p.z);if(d>WHO.raider[3])return;crowdAt=t+.018+.003*d} // a crowd: the near ones come first and the rest thin out
  play(who,p,st===4?.3:.62+.42*Math.min(1,sp/11),half)}
 const api={SET,WHO,count:{},step(){if(!ac||ac.state!=='running'||state!=='play'||CINE.on||!cfg.sfx)return;if(!out){out=ac.createGain();out.connect(sfxGain)}if(!ready())return;
  if(P.alive&&!P.mantle)walk(me,'you',P.p,P.anim);
  const foe=net.mode==='duel'||net.mode==='ffa';for(const m of net.mates.values())if(m.alive&&!m.gone)walk(m.o,foe?'enemy':'team',m.p,m.a[0]);
  for(const f of foes)if(f.hp>0)walk(f,f.boss?'boss':f.hench?'hench':'raider',f.p,f.boss?f.anim:0,!f.boss)}};
 return api})();
