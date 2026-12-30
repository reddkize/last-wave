// ---------- music and opening cinematic ----------
// The opening has its own ten-second mix (intro.mp3): the "last wave" chorus slowed down, the film's sounds, and Amethyst's phone and line. It is made to match opening.mp4 frame for frame.
// Main menu rotation (shuffled, no repeats until all have played): Track 2 and Menu 1-5. Pause menus play Track 2 only.
// Defeat recap: one of the end songs, even odds (lose.mp3, death1.mp3). Victory recap: win.mp3.
const TR={t1:new Audio('intro.mp3'),t2:new Audio('track2.mp3'),lose:new Audio('lose.mp3'),win:new Audio('win.mp3'),d1:new Audio('death1.mp3')};
for(let n=1;n<=5;n++)TR['m'+n]=new Audio('menu'+n+'.mp3');
const TR_MENU=['t2','m1','m2','m3','m4','m5'],TR_DEATH=['lose','d1'],TR_ENDS=['lose','d1','win'];
Object.entries(TR).forEach(([k,a])=>{a.preload=k==='t1'||k==='t2'?'auto':'none'});
let trMode='',rotCur='t2',deathCur='lose',mBag=[];const cine={on:false,go:false};
function trVol(){const v=.75*.75*.2*Math.min(1,cfg.music||0); // slider 100% = 20% of the old full level; 50% sounds like the old 5%
  Object.values(TR).forEach(a=>{a.volume=Math.max(0,Math.min(1,v*(a._f===undefined?1:a._f)))})}
function trPlay(a){trVol();const p=a.play();if(p&&p.catch)p.catch(()=>{})}
function trStop(){Object.values(TR).forEach(a=>{a.pause();clearInterval(a._fi);a._f=1})}
// a short volume ramp; setInterval, so it still finishes in a background tab
function trFade(a,to,secs,done){clearInterval(a._fi);const f0=a._f===undefined?1:a._f,t0=performance.now();a._fi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/(secs*1000));a._f=f0+(to-f0)*k;trVol();if(k>=1){clearInterval(a._fi);if(done)done()}},40)}
// next main menu song: a shuffled mBag, never the same one twice in a row
function nextMenu(){if(!mBag.length){mBag=TR_MENU.slice().sort(()=>Math.random()-.5);if(mBag[0]===rotCur&&mBag.length>1)mBag.push(mBag.shift())}return rotCur=mBag.shift()}
function playNext(){const k=nextMenu(),a=TR[k];a.loop=false;a.currentTime=0;a._f=1;trPlay(a)}
TR_MENU.forEach(k=>{TR[k].onended=()=>{if(trMode==='rot'&&rotCur===k)playNext()}});
let fromDead=false;
TR_ENDS.forEach(k=>{TR[k].onended=()=>{if((trMode==='win'&&k==='win')||(trMode==='lose'&&k===deathCur)){TR[k].currentTime=0;trPlay(TR[k])}else if(trMode==='rot')playNext()}});
const endKey=()=>trMode==='win'?'win':deathCur;
const endBusy=()=>TR_ENDS.some(k=>!TR[k].paused&&!TR[k].ended);
function trSet(m){
 if(m===trMode){if(m==='rot'){if(!endBusy())trPlay(TR[rotCur])}else if(m==='game')trPlay(TR.t2);else if(m==='lose'||m==='win')trPlay(TR[endKey()]);return}
 if(m==='rot'&&fromDead&&(trMode==='lose'||trMode==='win')){ // the end song carries on into the main menu, then the next menu song follows
  TR[endKey()].loop=false;trMode='rot';return}
 trStop();trMode=m;TR.t2.loop=m==='game';TR_ENDS.forEach(k=>TR[k].loop=false);
 if(m==='rot')playNext();
 else if(m==='game')trPlay(TR.t2);
 else if(m==='lose'||m==='win'){if(m==='lose')deathCur=TR_DEATH[Math.random()*TR_DEATH.length|0];const a=TR[endKey()];a.currentTime=0;trPlay(a)}}
{const sv=setVolumes;setVolumes=function(){sv();trVol()};
 setMusic=function(on){musicOn=false;setVolumes()}}
{const sh=show;show=function(n){const was=screen_;sh.apply(this,arguments);if(cine.on)return;fromDead=was==='dead';
  const m=n==='dead'?(/YOU WIN|CLEARED|VICTORY|TIED FOR FIRST/.test(result)?'win':'lose'):(n==='pause'||(n==='settings'&&returnTo==='pause'))?'game':'rot';trSet(m)}}
{const hm=hideMenu;hideMenu=function(){hm();trStop();trMode=''}}
// ---------- the cinematic ----------
const CUT=9.97,START_AT=3;
{const el=document.createElement('div');el.id='cine';
 el.innerHTML='<video id="cv" muted playsinline preload="auto" src="opening.mp4"></video><div id="cgate"><b>LAST WAVE</b><span>CLICK OR PRESS ANY BUTTON</span></div><div id="cps">PRESS ANY BUTTON TO START</div>';
 document.body.appendChild(el);
 const v=el.querySelector('video'),gate=el.querySelector('#cgate'),ps=el.querySelector('#cps');
 let began=false,done=false,pad0=false;
 function end(){if(done)return;done=true;cine.on=false;v.pause();trMode='rot';
  // the intro song does not follow you into the menu: it fades out while the first menu song fades in
  {const t1=TR.t1;trFade(t1,0,.8,()=>{t1.pause();t1._f=1});const k=nextMenu(),a=TR[k];a.loop=false;a.currentTime=0;a._f=0;trPlay(a);trFade(a,1,2.6)}
 
  el.style.opacity=0;setTimeout(()=>el.remove(),700);screen_='';show(typeof welcomeNeeded==='function'&&welcomeNeeded()?'welcome':'main')}
 function begin(){if(began)return;began=true;cine.on=true;gate.style.display='none';try{startAudio()}catch(e){}
  TR.t1.currentTime=0;TR.t1._f=1;trVol();TR.t1.play().catch(()=>{});TR_MENU.forEach(k=>{if(TR[k].preload==='none'){TR[k].preload='auto';TR[k].load()}});v.currentTime=0;v.play().catch(()=>{});
  v.addEventListener('error',end);
  (function tick(){if(done)return;const t=TR.t1.currentTime;
   if(!TR.t1.paused&&Math.abs(v.currentTime-t)>.15&&t<CUT)v.currentTime=t;
   ps.classList.toggle('on',t>=START_AT);
   if(t>=CUT||(TR.t1.ended))return end();
   requestAnimationFrame(tick)})()}
 function cinePress(e){if(done)return;if(e&&e.stopPropagation)e.stopPropagation();
  if(!began)begin();else if(TR.t1.currentTime>=START_AT)end()}
 ['keydown','mousedown','touchstart'].forEach(k=>addEventListener(k,e=>{if(!done){e.preventDefault&&k!=='keydown'&&e.preventDefault();cinePress(e)}},true));
 addEventListener('keyup',e=>{if(!done)e.stopPropagation()},true);
 (function padPoll(){if(done)return;const g=(navigator.getGamepads?navigator.getGamepads():[])||[];let any=false;for(const p of g)if(p&&p.buttons.some(b=>b.pressed))any=true;
  if(any&&!pad0)cinePress();pad0=any;requestAnimationFrame(padPoll)})()}
