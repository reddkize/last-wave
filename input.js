const PADS=['A / Cross','B / Circle','X / Square','Y / Triangle','LB / L1','RB / R1','LT / L2','RT / R2','View / Share','Menu / Options','Left stick click','Right stick click','D-pad up','D-pad down','D-pad left','D-pad right','Home'];
const keyName=k=>!k?'—':({Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Space:'Space',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',Wheel:'Mouse wheel',ControlRight:'Right Ctrl',AltLeft:'Left Alt'}[k]||k.replace(/^Key|^Digit/,''));
const padName=i=>i==null?'—':PADS[i]||'Button '+i;
const keys={},padHeld={},stick={mx:0,my:0,lx:0,ly:0};
let bindT=0,pad=null,padPrev=[],padBlocked=false,sprintLatch=false,waiting=null,swallow=false;
const playing=()=>state==='play'&&!overlay&&P.alive;
const held=a=>overlay?false:usingPad()?!!padHeld[cfg.pad[a]]:!!keys[cfg.kb[a]];
// ---------- use ----------
// One Use button: revive a teammate, take a gun off the rack, leave the tent. On a controller it shares the reload button (X) and tap or hold tells them apart.
// Only when something usable is in reach: anywhere else the button reloads the instant you press it. With its own key (E) Use simply works on the press.
const USE={HOLD:.25,target:null,pend:null,on:false,
 dev:()=>usingPad()?cfg.pad:cfg.kb,shared(){const d=this.dev();return d.revive===d.reload},
 // do both want the button right now? With reload first, a reload already running still counts, so a second tap never sets off Use by accident
 clash:()=>canReload()||cfg.useMode!=='use'&&P.reload>0||cfg.useMode!=='use'&&P.relWait,
 // the reload press: true means "wait and see", because Use wants the same button
 claim(){if(!this.shared()||!this.target)return false;this.pend={t:0,done:false};
  if(this.target.run&&!this.clash()){this.pend.done=true;this.target.run()} // nothing to reload, so nothing to wait for: it happens on the press
  return true},
 // t: {hold:true} for a revive (runs as long as it is held) or {run} for something that happens once
 step(dt,t){this.target=t;const down=playing()&&held('revive'),first=cfg.useMode==='use';this.on=false;
  if(!this.shared()){this.pend=null;if(!down)this.was=false;else if(t&&t.hold)this.on=true;else if(t&&!this.was)t.run();if(down)this.was=true;return}
  if(down&&t&&!this.pend&&(!first||t.hold))this.pend={t:0,done:false,late:true}; // already holding it when you got within reach: the hold counts from here, and letting go does not reload a second time
  const p=this.pend;if(!p)return;
  if(!down){this.pend=null;if(!p.done&&!p.late&&p.t<this.HOLD){if(first&&t&&t.run)t.run();else reloadPress()}return}
  p.t+=dt;if(t&&t.hold){if(first||p.t>=this.HOLD){this.on=true;if(p.t>=this.HOLD)p.done=true}return}
  if(p.done||p.t<this.HOLD)return;p.done=true;if(first)reloadPress();else if(t&&t.run)t.run()},
 // "HOLD X", "TAP X" or "PRESS E", with the button's name on the controller in your hands
 hint(t){const d=this.dev(),v=d.revive,ps=pad&&/playstation|dualsense|dualshock|054c/i.test(pad.id),n=usingPad()?padName(v).split(' / ')[ps?1:0]||padName(v):keyName(v);return(t.hold?'HOLD ':!this.shared()?'PRESS ':cfg.useMode==='use'||!this.clash()?'TAP ':'HOLD ')+n.toUpperCase()}};
const canReload=()=>{const w=WEAPONS[P.weapon];return PARK.on()||!!w.size&&ffaSub()!=='chamber'&&!P.reload&&!P.relWait&&P.mag[P.weapon]<msize(P.weapon)};
const reloadPress=()=>PARK.on()?PARK.back():reload(); // Parkour has no use for a reload: the button takes you back to your checkpoint
function axes(){if(overlay)return{f:0,s:0};if(usingPad())return{f:-stick.my,s:stick.mx};return{f:(held('forward')?1:0)-(held('back')?1:0),s:(held('right')?1:0)-(held('left')?1:0)}}
// sprinting works in every direction
const moveAmount=()=>{const{f,s}=axes();return Math.hypot(f,s)};
const wantsSprint=()=>usingPad()?sprintLatch&&moveAmount()>.38:held('sprint')&&moveAmount()>0;
function act(a){if(a==='pause')return pause();if(!playing())return;if(a==='ping')return PING.send();
 if(a==='jump')jump();else if(a==='crouch')crouchPress();else if(a==='roll')roll();else if(a==='reload'){if(!USE.claim())reloadPress()}else if(a==='shoulder')swapShoulder();else if(a==='view')toggleView();else if(a==='sprint'&&usingPad())sprintLatch=true;else if(a==='fire')P.tapped=true;else if(a==='weapon'&&!usingPad())switchWeapon(1)}
let lastCrouchTap=0,lastWheel=0,tapSnap=null;
// controller only: a second tap of the crouch button becomes a dodge roll.
// The first tap already crouched or started a slide (and paid its stamina); the second tap undoes that first, so the roll starts clean and can't be refused for lack of stamina
function padButton(i){if(canRespawn()){if(i===2||i===cfg.pad.revive)return ffaRespawn();if(i!==cfg.pad.pause)return}for(const[a]of ACTIONS)if(cfg.pad[a]===i){const now=performance.now();
 if(a==='crouch'&&now-lastCrouchTap<350){lastCrouchTap=0;if(tapSnap&&playing()){if(P.slide){P.slide=0;P.st=Math.max(P.st,tapSnap.st)}P.crouch=tapSnap.crouch;P.queued=0}tapSnap=null;act('roll')}else{if(a==='crouch'){lastCrouchTap=now;tapSnap={st:P.st,crouch:P.crouch}}act(a)}}}
addEventListener('wheel',e=>{const now=performance.now();if(state==='play'&&!overlay&&(e.ctrlKey||!e.deltaY))e.preventDefault(); // no page zoom or scroll while playing
 if(!e.deltaY)return;
 if(waiting){if(waiting.dev==='kb'){e.preventDefault();lastWheel=now;finishBind('Wheel')}return}
 if(state!=='play'||overlay||usingPad()||cfg.kb.weapon!=='Wheel')return;e.preventDefault();lastDevice='kb';
 if(now-lastWheel>150&&playing())switchWeapon(Math.sign(e.deltaY));lastWheel=now},{passive:false});
function clearInput(){USE.pend=null;stickLog.length=0;for(const k in keys)keys[k]=false;for(const k in padHeld)padHeld[k]=false;stick.mx=stick.my=stick.lx=stick.ly=0;sprintLatch=false}
function setBind(dev,a,v){const m=cfg[dev],pair=k=>k==='reload'||k==='revive',was=m[a];for(const k of Object.keys(m))if(k!==a&&m[k]===v&&!(pair(k)&&pair(a)))m[k]=was;m[a]=v;saveCfg()} // Use and Reload may share a button; anything else swaps
let bindNote='';
function finishBind(v){const w=waiting;waiting=null;bindNote='';if(v!==undefined){setBind(w.dev,w.a,v);const lost=ACTIONS.find(([a])=>a!=='ping'&&(cfg[w.dev][a]===''||cfg[w.dev][a]===null));if(lost)bindNote=lost[1]+' has no '+(w.dev==='pad'?'button':'key')+' now. Pick one for it.'}show('settings');const b=document.querySelector(`[data-bind="${w.a}"]`);if(b)b.focus()}
function press(code,e){startAudio();
 if(waiting){e.preventDefault();if(code==='Escape')finishBind();else if(waiting.a==='ping'&&(code==='Delete'||code==='Backspace')){finishBind(waiting.dev==='kb'?'':null)}else if(waiting.dev==='kb'&&!/^(Meta|OS)/.test(code)){if(code.startsWith('Mouse')){swallow=true;bindT=performance.now()}finishBind(code)}return}
 lastDevice='kb';
 if(state!=='play'||overlay){if(code==='Escape')back();else if(screen_==='bosses'){const d={ArrowDown:120,ArrowUp:-120,PageDown:600,PageUp:-600}[code];if(d){e.preventDefault();$('menu').scrollBy(0,d)}}return}
 if(code==='Escape')return pause();if(canRespawn()&&(code==='Space'||code===cfg.kb.jump)){e.preventDefault();return ffaRespawn()}
 if(usingPad())return;
 if(Object.values(cfg.kb).includes(code)||e.ctrlKey)e.preventDefault();
 keys[code]=true;for(const[a]of ACTIONS)if(cfg.kb[a]===code)act(a);
 const n=/^Digit([1-3])$/.exec(code);if(n&&playing()&&!Object.values(cfg.kb).includes(code))pickWeapon(carried()[n[1]-1])}
addEventListener('keydown',e=>{if(!e.repeat)press(e.code,e);else if(state==='play'&&!overlay)e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>press('Mouse'+e.button,e));
addEventListener('mouseup',e=>{keys['Mouse'+e.button]=false;if(e.button>0&&grabMouse())e.preventDefault()});
// Side buttons (3, 4), middle (1) and the rest belong to the game's binds while playing or while a bind is being set: stop the browser's Back, Forward and autoscroll.
function grabMouse(){return waiting||performance.now()-bindT<600||(state==='play'&&!overlay)}
['mousedown','auxclick'].forEach(t=>addEventListener(t,e=>{if(e.button>0&&grabMouse()){e.preventDefault();if(t==='auxclick')e.stopPropagation()}},{capture:true,passive:false}));
try{history.pushState({lw:1},'');addEventListener('popstate',()=>{if(grabMouse())history.pushState({lw:1},'')})}catch(e){}
addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>{e.preventDefault();swallow=false});
addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>2)lastDevice='kb';
 if(state!=='play'||overlay||usingPad())return;const s=.0022*(held('aim')?cfg.mouseAim:cfg.mouseLook)*(scoped?.4:1);yaw-=e.movementX*s;pitch=Math.max(-1.1,Math.min(1.1,pitch-e.movementY*s))});
// Ctrl+W closes browser tabs, so ask before leaving a live match.
addEventListener('beforeunload',e=>{if(state==='play'){e.preventDefault();e.returnValue=''}});
let locked=false;
document.addEventListener('pointerlockchange',()=>{const now=!!document.pointerLockElement;if(locked&&!now&&state==='play'&&!overlay&&!usingPad())pause();locked=now});
addEventListener('blur',()=>{clearInput();if(state==='play'&&!overlay)pause()});
function lock(){if(usingPad())return;const plain=()=>{try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
 try{const p=canvas.requestPointerLock({unadjustedMovement:true});if(p&&p.catch)p.catch(plain)}catch(e){plain()}}
// a click anywhere on the game (not only the canvas) takes the mouse back; a refused lock shows a hint instead of failing silently
addEventListener('mousedown',e=>{if(state==='play'&&!overlay&&!locked&&!usingPad())lock()});
// any key also takes the mouse back (a key press counts as a user action for the browser), and the lock is retried quietly about once a second while it is missing
addEventListener('keydown',()=>{if(state==='play'&&!overlay&&!locked&&!usingPad()&&document.hasFocus())lock()});
let lockTry=0;
document.addEventListener('pointerlockerror',()=>{lockFail=performance.now()});
let lockFail=0;
setInterval(()=>{const h=$('lockhint');if(!h)return;const on=state==='play'&&!overlay&&!locked&&!usingPad()&&document.hasFocus();if(h.classList.contains('on')!==on)h.classList.toggle('on',on);if(on&&performance.now()-lockTry>1000){lockTry=performance.now();lock()}},250);

// ---------- controller ----------
// Radial dead zone with a short ramp (a worn stick rests off-centre, so the zone is not tiny), full speed before the stick hits the rim,
// and a light pull onto the four straight lines: a thumb that is meant to go dead left or dead right drifts a few degrees, and that
// drift used to bend the run, the slide and the side flip. Anything past ~11 degrees off a line is left alone, so diagonals stay free.
const deadzone=(x,y,snap)=>{const m=Math.hypot(x,y);if(m<.12)return[0,0];let k=Math.min(1,(m-.12)/.8)/m;x*=k;y*=k;
 if(snap){const a=Math.abs(x),b=Math.abs(y),s=.19;if(a>.3&&b<a*s)y*=Math.max(0,(b/(a*s)-.35))/.65;else if(b>.3&&a<b*s)x*=Math.max(0,(a/(b*s)-.35))/.65}
 return[x,y]};
// what the stick has been saying for the last 120 ms. Pressing slide or roll with the other thumb moves the stick a little, so
// those moves read this, not the single frame the button landed on. This is what made side flips and slides go the wrong way.
const stickLog=[];
function logStick(){const t=performance.now();stickLog.push([t,stick.mx,stick.my]);while(stickLog.length&&t-stickLog[0][0]>120)stickLog.shift()}
function intentAxes(){if(!usingPad())return axes();let sx=0,sy=0,w=0;const now=performance.now();
 for(const[t,x,y]of stickLog){if(Math.hypot(x,y)<.3)continue;const k=1+(t-(now-120))/120;sx+=x*k;sy+=y*k;w+=k}
 if(!w)return axes();sx/=w;sy/=w;const m=Math.hypot(sx,sy),c=Math.hypot(stick.mx,stick.my);
 if(c>.3&&c>=m){/* the stick is still pushed: trust the live value unless it just swung */const d=(sx*stick.mx+sy*stick.my)/(m*c||1);if(d>.8)return{f:-stick.my,s:stick.mx}}
 return{f:-sy,s:sx}}
// Windows can list several controllers: a wireless receiver, a second pad, a leftover virtual one. The one you touch is the one that plays.
// `touched` compares with how each pad looked at rest, so a device with a stuck axis never takes over
const padRest={};let padAt=-1;
function touched(g){const r=padRest[g.index];if(!r||r.id!==g.id){padRest[g.index]={id:g.id,ax:[...g.axes],on:g.buttons.map(b=>b.pressed||b.value>.35)};return false}
 const on=g.buttons.map(b=>b.pressed||b.value>.35),hit=on.some((v,i)=>v&&!r.on[i])||g.axes.some((a,i)=>Math.abs(a-r.ax[i])>.4);r.on=on;return hit}
function readPad(){let all;try{all=[...navigator.getGamepads()].filter(g=>g&&g.connected);padBlocked=false}catch(e){padBlocked=true;return null}
 if(!all.some(g=>g.index===padAt))padAt=-1;const now=all.find(g=>g.index===padAt),busy=now&&touched(now);
 for(const g of all)if(g!==now&&touched(g)&&!busy){padAt=g.index;return g}
 return now||all.find(g=>g.mapping==='standard')||all[0]||null}
const padNote=()=>(padBlocked?'This page is not allowed to read controllers. Open the game in its own browser tab.':!pad?'No controller detected. Click the game once, then press any button on the controller.':'Controller connected: '+pad.id.replace(/\s*\(.*$/,'').slice(0,48)+'.'+(pad.mapping==='standard'?'':' Its layout is unusual, so set the buttons below.'))+' Auto follows whatever you used last.';
function poll(){const had=!!pad;pad=readPad();const note=document.getElementById('padnote');if(note&&note.textContent!==padNote())note.textContent=padNote();
 if(had&&!pad){if(state==='play'&&!overlay&&usingPad())pause();lastDevice='kb'}
 if(!pad){padPrev=[];return}
 const now=pad.buttons.map(b=>b.pressed||b.value>.35),hit=now.map((v,i)=>v&&!padPrev[i]);padPrev=now;
 if(waiting){const i=hit.indexOf(true);if(i>=0&&waiting.dev==='pad')finishBind(i);return}
 if(hit.includes(true)||pad.axes.some(a=>Math.abs(a)>.4)){if(!usingPad()&&cfg.input==='auto'){lastDevice='pad';clearInput()}lastDevice='pad'}
 if(state!=='play'||overlay){menuPad(hit);return}
 if(!usingPad())return;
 now.forEach((v,i)=>padHeld[i]=v);const ax=pad.axes,o=cfg.swap?2:0;
 [stick.mx,stick.my]=deadzone(ax[o]||0,ax[o+1]||0,true);[stick.lx,stick.ly]=deadzone(ax[2-o]||0,ax[3-o]||0);logStick();
 if(sprintLatch&&moveAmount()<.2)sprintLatch=false;
 hit.forEach((v,i)=>{if(v&&state==='play'&&!overlay)padButton(i)})}
let lastTick=null;
// ---------- moving through menus: any direction, on every screen ----------
// Up, down, left and right go to the nearest thing that way, measured from what is on screen, so a new screen needs no list of its own. Controller and arrow keys share it.
const NAV=(()=>{const all=()=>[...$('card').querySelectorAll('button,input'),...document.querySelectorAll('#stagel button.sl'),$('bank')].filter(e=>e&&!e.disabled&&e.type!=='hidden'&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
 const gap=(a0,a1,b0,b1)=>Math.max(0,b0-a1,a0-b1);
 function find(r,els,el,dx,dy){let best=null,bs=1e9;for(const e of els){if(e===el)continue;const q=e.getBoundingClientRect();let main,side,off;
   if(dx){main=dx>0?q.left-r.right:r.left-q.right;side=gap(r.top,r.bottom,q.top,q.bottom);off=Math.abs((q.top+q.bottom)-(r.top+r.bottom))/2;if(main<-6||side>Math.max(24,main*.6))continue}
   else{main=dy>0?q.top-r.bottom:r.top-q.bottom;side=gap(r.left,r.right,q.left,q.right);off=Math.abs((q.left+q.right)-(r.left+r.right))/2;if(main<-6)continue}
   const s=Math.max(0,main)+side*2+off*.15;if(s<bs){bs=s;best=e}}return best}
 function focus(e,els){lastTick=e;e.focus({preventScroll:true});const m=$('menu');if(els&&e===els[0]&&$('card').contains(e))m.scrollTop=0;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),h=innerHeight;if(r.bottom>h-60)m.scrollTop+=r.bottom-h+60;else if(r.top<60)m.scrollTop-=60-r.top}
 function move(dx,dy){const els=all();if(!els.length)return false;const el=document.activeElement;if(!els.includes(el)){focus(els.find(e=>e.classList.contains('on'))||els[0],els);return true}
  const r=el.getBoundingClientRect();let e=find(r,els,el,dx,dy);
  if(!e&&dy){const far=els.map(x=>[x,x.getBoundingClientRect()]).filter(([x])=>$('card').contains(x)),edge=dy>0?Math.min(...far.map(([,q])=>q.top)):Math.max(...far.map(([,q])=>q.bottom)),row=far.filter(([,q])=>dy>0?q.top<edge+12:q.bottom>edge-12).sort((a,b)=>Math.abs(a[1].left-r.left)-Math.abs(b[1].left-r.left))[0];e=row&&row[0]!==el?row[0]:null} // off the end: round to the other end
  if(!e)return false;focus(e,els);return true}
 // a screen was drawn again: back to the same button, else to whatever now stands nearest to where it was. A new screen on a controller starts on the button you last used there, or the first one
 function restore(c,name,prev,key,was){let n=null;const ok=s=>{try{const e=s&&c.querySelector(s);return e&&!e.disabled?e:null}catch(e){return null}};
  if(name===prev){if(!key)return;n=ok(key);if(!n&&was){let bs=1e9;for(const e of c.querySelectorAll('button,input')){if(e.disabled)continue;const q=e.getBoundingClientRect(),d=Math.hypot(q.left-was.left,q.top-was.top);if(d<bs){bs=d;n=e}}}if(n)n.focus({preventScroll:true});return}
  if(!usingPad())return;n=ok(focusAt[name])||[...c.querySelectorAll('button,input')].find(e=>!e.disabled&&e.type!=='text');if(n){lastTick=n;n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}}
 return{all,find,move,restore,focus}})();
let navHeld='',navAt=0;
function menuPad(hit){if(screen_==='bosses'&&!$('card').querySelector('button')){const v=[pad.axes[1]||0,pad.axes[3]||0].find(v=>Math.abs(v)>.25)||0;$('menu').scrollTop+=v*16+(pad.buttons[13]?.pressed?12:pad.buttons[12]?.pressed?-12:0);if(hit[0]||hit[1]){startAudio();back()}return}
 const b=i=>!!pad.buttons[i]?.pressed,lx=pad.axes[0]||0,ly=pad.axes[1]||0,ry=pad.axes[3]||0,t=performance.now(),el=document.activeElement;
 // the stick counts as whichever way it leans most; hold a direction to keep going
 let dir=b(12)?'u':b(13)?'d':b(14)?'l':b(15)?'r':Math.max(Math.abs(lx),Math.abs(ly))<.6?'':Math.abs(ly)>=Math.abs(lx)?(ly>0?'d':'u'):lx>0?'r':'l';
 if(!dir&&(hit[12]||hit[13]||hit[14]||hit[15]))dir=hit[12]?'u':hit[13]?'d':hit[14]?'l':'r';
 if(dir&&(dir!==navHeld||t>navAt)){navAt=t+(dir!==navHeld?320:el&&el.type==='range'&&(dir==='l'||dir==='r')?70:120);const dx=dir==='r'?1:dir==='l'?-1:0,dy=dir==='d'?1:dir==='u'?-1:0;startAudio();
  if(dx&&el&&el.type==='range'){dx>0?el.stepUp():el.stepDown();el.dispatchEvent(new Event('input',{bubbles:true}))}else if(NAV.move(dx,dy))tickSound()}
 navHeld=dir;
 if(Math.abs(ry)>.25)$('menu').scrollTop+=ry*18; // right stick: scroll
 if((hit[4]||hit[5])&&screen_==='settings'){const T_=['controls','crosshair','view','audio','haptics'];tab=T_[(T_.indexOf(tab)+(hit[5]?1:-1)+T_.length)%T_.length];show('settings');NAV.focus($('card').querySelector(`[data-tab="${tab}"]`));tickSound()} // shoulder buttons: the tabs
 if(hit[0]){startAudio();const els=NAV.all();els.includes(el)?el.click():els.length&&NAV.focus(els[0],els)}
 if(hit[1])back();else if(hit[9]&&screen_==='pause')resume()}
// arrow keys do the same. Left and right on a slider or in a text box keep their usual job
addEventListener('keydown',e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(!d||waiting||state==='play'&&!overlay||$('menu').style.display==='none'||screen_==='bosses'&&!$('card').querySelector('button'))return;
 const el=document.activeElement;if(d[0]&&el&&el.tagName==='INPUT')return;e.preventDefault();e.stopImmediatePropagation();if(NAV.move(d[0],d[1]))tickSound()},true);
// menu tick: also when the mouse moves over a different button or a key moves the focus
document.addEventListener('mouseover',e=>{if(state==='play'&&!overlay)return;const b=e.target.closest&&e.target.closest('#card button');if(b&&!b.disabled&&b!==lastTick){lastTick=b;tickSound()}});
document.addEventListener('focusin',e=>{if(state==='play'&&!overlay)return;const b=e.target;if(b&&b.closest&&b.closest('#card')&&b!==lastTick&&/^(BUTTON|INPUT)$/.test(b.tagName)){lastTick=b;tickSound()}});
