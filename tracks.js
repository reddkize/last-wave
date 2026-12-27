// ---------- music and opening cinematic ----------
// Track 1 (the mashup) opens with the cinematic and carries on into the main menu; after it ends Track 1 and Track 2 rotate there.
// In-game menus (pause) play Track 2 only. The death recap plays the lose song from its "Last Wave" drop.
const TR={t1:new Audio('track1.mp3'),t2:new Audio('track2.mp3'),lose:new Audio('lose.mp3'),win:new Audio('win.mp3')};
Object.values(TR).forEach(a=>{a.preload='auto'});
let trMode='',rotCur='t1';const cine={on:false,go:false};
function trVol(){const v=.75*.75*Math.min(1,(cfg.music||0)*2);Object.values(TR).forEach(a=>{a.volume=v})}
function trPlay(a){trVol();const p=a.play();if(p&&p.catch)p.catch(()=>{})}
function trStop(){Object.values(TR).forEach(a=>a.pause())}
TR.t1.onended=()=>{if(trMode==='rot'){rotCur='t2';TR.t2.currentTime=0;trPlay(TR.t2)}};
TR.t2.onended=()=>{if(trMode==='rot'){rotCur='t1';TR.t1.currentTime=0;trPlay(TR.t1)}};
let fromDead=false;
['lose','win'].forEach(k=>{TR[k].onended=()=>{if(trMode===k){TR[k].currentTime=0;trPlay(TR[k])}else if(trMode==='rot'){TR[rotCur].currentTime=0;trPlay(TR[rotCur])}}});
function trSet(m){
 if(m===trMode){if(m==='rot'){if((TR.lose.paused||TR.lose.ended)&&(TR.win.paused||TR.win.ended))trPlay(TR[rotCur])}else if(m==='game')trPlay(TR.t2);else if(m==='lose'||m==='win')trPlay(TR[m]);return}
 if(m==='rot'&&fromDead&&(trMode==='lose'||trMode==='win')){ // end-game song carries on into the main menu, then the next main menu track follows
  TR[trMode].loop=false;rotCur=rotCur==='t1'?'t2':'t1';trMode='rot';return}
 trStop();trMode=m;TR.t2.loop=m==='game';TR.lose.loop=TR.win.loop=false;
 if(m==='rot')trPlay(TR[rotCur]);else if(m==='game')trPlay(TR.t2);else if(m==='lose'||m==='win'){TR[m].currentTime=0;trPlay(TR[m])}}
{const sv=setVolumes;setVolumes=function(){sv();trVol()};
 setMusic=function(on){musicOn=false;setVolumes()}}
{const sh=show;show=function(n){const was=screen_;sh.apply(this,arguments);if(cine.on)return;fromDead=was==='dead';
  const m=n==='dead'?(/YOU WIN|CLEARED|VICTORY|TIED FOR FIRST/.test(result)?'win':'lose'):(n==='pause'||(n==='settings'&&returnTo==='pause'))?'game':'rot';trSet(m)}}
{const hm=hideMenu;hideMenu=function(){hm();trStop();trMode=''}}
// ---------- the cinematic ----------
const CUT=33.37,START_AT=3;
{const el=document.createElement('div');el.id='cine';
 el.innerHTML='<video id="cv" muted playsinline preload="auto" src="opening.mp4"></video><div id="cgate"><b>LAST WAVE</b><span>CLICK OR PRESS ANY BUTTON</span></div><div id="cps">PRESS ANY BUTTON TO START</div>';
 document.body.appendChild(el);
 const v=el.querySelector('video'),gate=el.querySelector('#cgate'),ps=el.querySelector('#cps');
 let began=false,done=false,pad0=false;
 function end(){if(done)return;done=true;cine.on=false;v.pause();trMode='rot';rotCur='t1';
  el.style.opacity=0;setTimeout(()=>el.remove(),700);screen_='';show('main')}
 function begin(){if(began)return;began=true;cine.on=true;gate.style.display='none';try{startAudio()}catch(e){}
  TR.t1.currentTime=0;trVol();TR.t1.play().catch(()=>{});v.currentTime=0;v.play().catch(()=>{});
  v.addEventListener('error',end);
  (function tick(){if(done)return;const t=TR.t1.currentTime;
   if(!TR.t1.paused&&Math.abs(v.currentTime-t)>.2&&t<CUT)v.currentTime=t;
   ps.classList.toggle('on',t>=START_AT);
   if(t>=CUT||(TR.t1.ended))return end();
   requestAnimationFrame(tick)})()}
 function cinePress(e){if(done)return;if(e&&e.stopPropagation)e.stopPropagation();
  if(!began)begin();else if(TR.t1.currentTime>=START_AT)end()}
 ['keydown','mousedown','touchstart'].forEach(k=>addEventListener(k,e=>{if(!done){e.preventDefault&&k!=='keydown'&&e.preventDefault();cinePress(e)}},true));
 addEventListener('keyup',e=>{if(!done)e.stopPropagation()},true);
 (function padPoll(){if(done)return;const g=(navigator.getGamepads?navigator.getGamepads():[])||[];let any=false;for(const p of g)if(p&&p.buttons.some(b=>b.pressed))any=true;
  if(any&&!pad0)cinePress();pad0=any;requestAnimationFrame(padPoll)})()}
