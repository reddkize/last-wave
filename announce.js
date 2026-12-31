// ---------- the announcer ----------
// humil.mp3: the first 2 seconds of the user's own clip, on every knife kill in every mode, heard by everyone in the match.
// ann2-8.mp3: Gun Game kill streaks. An original announcer: Kokoro text-to-speech (Apache 2.0), lowered to the pitch and tone of humil.mp3; no sounds from any other game.
// Every machine sees every kill with its killer and weapon (feedAdd, ffaFeed), so each one works out for itself what to play and nothing extra is sent.
const ANN=(()=>{const GAP=5,PUBLIC=5, // seconds allowed between two kills of a streak; from how many kills on everybody hears it (5 = Ultra Kill)
  CUES={2:'ann2',3:'ann3',4:'ann4',5:'ann5',6:'ann6',7:'ann7',8:'ann8'}; // Double, Multi, Mega, Ultra, M-M-M-Monster, Ludicrous, Holy sh*t (8 and every kill after)
 const buf={},log=[];let out=null,call=null,knifeEnd=0,runs=null,of=null;
 function load(k){if(buf[k]||!ac)return;buf[k]={};fetch(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(x=>{buf[k].b=x}).catch(()=>{delete buf[k]})}
 function warm(){load('humil');if(ffaSub()==='gun')for(const n in CUES)load(CUES[n])}
 // straight to the lane kills use, past its bass and grit, so the words stay clear. Its own slider on top of Sound effects
 function start(k,wait,vol){if(!ac||!buf[k]||!buf[k].b)return load(k),null;if(!out){out=ac.createGain();out.connect(prioOut)}out.gain.value=cfg.ann===undefined?1:cfg.ann;if(!out.gain.value)return null;
  const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+wait;s.buffer=buf[k].b;g.gain.value=vol;s.connect(g);g.connect(out);s.start(t);return{s,g,end:t+buf[k].b.duration}}
 const stop=c=>{if(c)try{c.g.gain.setTargetAtTime(0,ac.currentTime,.02);c.s.stop(ac.currentTime+.12)}catch(e){}};
 let kn=null;
 function knife(){log.push('humil');if(!kit())return;stop(kn);kn=start('humil',0,1.45);if(kn){knifeEnd=ac.currentTime+1.35;spotlight(1.1)}}
 // a streak call waits for the kill sound to clear, and for the knife call if there is one; a newer call replaces an older one
 function streak(n){const k=CUES[Math.min(8,n)];log.push(k);if(!kit())return;stop(call);const w=Math.max(.16,knifeEnd-ac.currentTime);call=start(k,w,.95);if(call)setTimeout(()=>{if(ac)spotlight(1.1)},w*1000)}
 // Gun Game: every kill, in the order this machine learns of them
 function kill(k,v,mine){if(ffaSub()!=='gun'||k==='_'||k===v)return;if(of!==net.gg){of=net.gg;runs={}}const now=performance.now()/1000,r=runs[k]&&now-runs[k].t<=GAP?runs[k]:(runs[k]={n:0});r.n++;r.t=now;delete runs[v];if(r.n>=2&&(mine||r.n>=PUBLIC))streak(r.n)}
 return{knife,kill,warm,log,GAP,PUBLIC}})();
