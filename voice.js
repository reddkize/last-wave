// Boss voice lines: Johnny (kind 0) and Officer Doug (kind 1). One line at a time; spawn and hit lines never talk over each other,
// death and kill lines cut in. Hit lines count that boss's bullets landing on YOU.
const VOICE={0:{spawn:'jv1',hit:{1:'jv2',3:'jv3'},die:'jv4',kill:null},1:{spawn:'dv1',hit:{1:'dv2',5:'dv3'},die:'dv4',kill:'dv5'},8:{spawn:'av1',wait:2300,hit:{},die:null,kill:null}},VA={};let vNow=null,vHurtBy=null,vHurtAt=0;
function vLoad(k){return VA[k]||(VA[k]=Object.assign(new Audio(k+'.mp3'),{preload:'auto'}))}
function vPlay(k,force){if(!k)return;const a=vLoad(k);if(vNow&&!vNow.paused&&!vNow.ended){if(!force)return;vNow.pause()}
 a.volume=Math.max(0,Math.min(1,(cfg.sfx===undefined?1:cfg.sfx)*.75));a.currentTime=0;vNow=a;const p=a.play();if(p&&p.catch)p.catch(()=>{})}
function voiceSpawn(f){const V=VOICE[f.kind];if(!V||!f.boss)return;for(const k of[V.spawn,V.die,V.kill,...Object.values(V.hit)])if(k)vLoad(k);f.vh=0;if(V.wait)setTimeout(()=>{if(state==='play'&&foes.includes(f))vPlay(V.spawn,true)},V.wait);else vPlay(V.spawn,true)}
function voiceHit(f){const V=VOICE[f.kind];if(!V||!f.boss)return;const t=performance.now();if(t-(f.vt||0)<100)return;f.vt=t;f.vh=(f.vh||0)+1;const k=V.hit[f.vh];if(k)vPlay(k)}
function voiceDie(f){const V=VOICE[f.kind];if(V&&f.boss)vPlay(V.die,true)}
function voiceHurt(id){const f=typeof id==='object'?id:foes.find(g=>g.id===id);if(!f)return;vHurtBy=f;vHurtAt=performance.now();voiceHit(f)}
// the boss that finished you: the last one whose bullet hit, else the nearest living Johnny or Doug
function voiceKill(){let f=vHurtBy&&performance.now()-vHurtAt<3000&&foes.includes(vHurtBy)?vHurtBy:null;
 if(!f){let d=45;for(const g of foes)if(g.boss&&VOICE[g.kind]&&g.hp>0){const e=Math.hypot(g.p.x-P.p.x,g.p.z-P.p.z);if(e<d){d=e;f=g}}}
 if(f&&f.boss&&VOICE[f.kind])vPlay(VOICE[f.kind].kill,true)}

// picking a boss in the Boss Battle menu: he says his entrance line. A new pick cuts the last one short; bosses without a voice stay quiet
function voicePick(k){const V=VOICE[k];if(V&&V.spawn)vPlay(V.spawn,true);else if(vNow&&!vNow.paused)vNow.pause()}
