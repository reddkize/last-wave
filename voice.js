// Boss voice lines: every boss. One line at a time; spawn, hit and special lines never talk over each other, death and kill lines cut in.
// Hit lines count that boss's bullets landing on YOU: each plays on the first bullet from that number on that finds him quiet.
// spec is his special attack: the first one, then about one in three.
const vSet=(p,o)=>Object.assign({spawn:p+1,hit:{1:p+2,3:p+3},spec:p+4,die:p+5,kill:p+6},o);
const VOICE={0:{spawn:'jv1',hit:{1:'jv2',3:'jv3'},die:'jv4',kill:null},1:{spawn:'dv1',hit:{1:'dv2',5:'dv3'},die:'dv4',kill:'dv5'},
 2:vSet('pv'),3:vSet('nv'),4:vSet('ev'),5:vSet('xv'),6:vSet('sv'),7:vSet('bv'),8:vSet('av',{wait:2300})},VA={};let vNow=null,vHurtBy=null,vHurtAt=0,vIntro=null;
// the pose each special starts with, so a guest hears it too. Shroom's is his heal, DeBandit's is turning Jacked
const VSPEC={2:7,3:8,4:14,5:8,8:16};
function vLoad(k){return VA[k]||(VA[k]=Object.assign(new Audio(k+'.mp3'),{preload:'auto'}))}
// boss voices: their own slider on top of Sound effects. 100% is the stock level; it can go up to 140%
const vVol=()=>(cfg.sfx===undefined?1:cfg.sfx)*.675*(cfg.voice===undefined?1:cfg.voice);
function vPlay(k,force){if(!k)return false;const a=vLoad(k);if(vNow&&!vNow.paused&&!vNow.ended){if(!force)return false;vNow.pause()}
 a.volume=Math.max(0,Math.min(1,vVol()));a.currentTime=0;vNow=a;const p=a.play();if(p&&p.catch)p.catch(()=>{});return true}
// two bosses arriving together: the second waits for the first to finish
function vArrive(f,k,left){if(state!=='play'||!foes.includes(f))return;if(left>0&&vIntro&&vNow===vIntro&&!vNow.paused&&!vNow.ended)return void setTimeout(()=>vArrive(f,k,left-1),300);if(vPlay(k,true))vIntro=vNow}
function voiceSpawn(f){const V=VOICE[f.kind];if(!V||!f.boss)return;for(const k of[V.spawn,V.spec,V.die,V.kill,...Object.values(V.hit)])if(k)vLoad(k);f.vh=0;f.vq=null;f.vs=f.vOn=false;f.vw=0;setTimeout(()=>vArrive(f,V.spawn,30),V.wait||0)}
function voiceHit(f){const V=VOICE[f.kind];if(!V||!f.boss)return;const t=performance.now();if(t-(f.vt||0)<100)return;f.vt=t;f.vh=(f.vh||0)+1;const q=f.vq||(f.vq=Object.keys(V.hit).map(Number));if(q.length&&f.vh>=q[0]&&vPlay(V.hit[q[0]]))q.shift()}
// every frame, for every boss on screen
function voiceSpec(f){const V=VOICE[f.kind];if(!V||!V.spec||!f.boss||f.hp<=0)return;const on=f.kind===6?f.hp>f.lastHp+15:f.kind===7?!!f.jacked:f.anim===VSPEC[f.kind];
 const t=performance.now();if(on&&!f.vOn&&(!f.vs||Math.random()<1/3))f.vw=t+2500;f.vOn=on;if(t<f.vw&&vPlay(V.spec)){f.vs=true;f.vw=0}}
function voiceDie(f){const V=VOICE[f.kind];if(V&&f.boss)vPlay(V.die,true)}
function voiceHurt(id){const f=typeof id==='object'?id:foes.find(g=>g.id===id);if(!f)return;vHurtBy=f;vHurtAt=performance.now();voiceHit(f)}
// the boss that finished you: the last one whose bullet hit, else the nearest living boss
function voiceKill(){let f=vHurtBy&&performance.now()-vHurtAt<3000&&foes.includes(vHurtBy)?vHurtBy:null;
 if(!f){let d=45;for(const g of foes)if(g.boss&&VOICE[g.kind]&&g.hp>0){const e=Math.hypot(g.p.x-P.p.x,g.p.z-P.p.z);if(e<d){d=e;f=g}}}
 if(f&&f.boss&&VOICE[f.kind])vPlay(VOICE[f.kind].kill,true)}

// picking a boss in the Boss Battle menu: he says his entrance line. A new pick cuts the last one short; bosses without a voice stay quiet
function voicePick(k){const V=VOICE[k];if(V&&V.spawn)vPlay(V.spawn,true);else if(vNow&&!vNow.paused)vNow.pause()}
