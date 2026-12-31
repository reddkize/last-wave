// ---------- the announcer ----------
// humil.mp3: the first 2 seconds of the user's own clip, on every knife kill in every mode, heard by everyone in the match.
// ann2-8.mp3: kill streaks in every Free For All style and Team Deathmatch, from Double Kill up, heard by everyone in the match. An original announcer: Kokoro text-to-speech (Apache 2.0), lowered to the pitch and tone of humil.mp3; no sounds from any other game.
// Every machine sees every kill with its killer and weapon (feedAdd, ffaFeed), so each one works out for itself what to play and nothing extra is sent.
const ANN=(()=>{const GAP=5,PUBLIC=2, // seconds allowed between two kills of a streak; from how many kills on everybody hears it (2 = all of them)
  CUES={2:'ann2',3:'ann3',4:'ann4',5:'ann5',6:'ann6',7:'ann7',8:'ann8'}; // Double, Multi, Mega, Ultra, M-M-M-Monster, Ludicrous, Holy sh*t (8 and every kill after)
 const buf={},log=[];let out=null,call=null,knifeEnd=0,runs=null,of=null;
 function load(k){if(buf[k]||!ac)return;buf[k]={};fetch(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(x=>{buf[k].b=x}).catch(()=>{delete buf[k]})}
 function warm(){load('humil');if(ffaOn())for(const n in CUES)load(CUES[n])}
 // straight to the lane kills use, past its bass and grit, so the words stay clear. Its own slider on top of Sound effects
  // the streak calls' own colour: bass weight, then echo. Both 0 to 1 (0 to 100% in Settings > Audio); 100% bass is +12 dB, 100% echo is a long canyon
 let fx=null;const V01=(k,d)=>Math.max(0,Math.min(1,cfg[k]===undefined?d:+cfg[k]||0));
 function chain(cx,to){const inp=cx.createGain(),low=cx.createBiquadFilter(),clip=cx.createWaveShaper(),c=new Float32Array(1025),d=cx.createDelay(1),lp=cx.createBiquadFilter(),hp=cx.createBiquadFilter(),fb=cx.createGain(),wet=cx.createGain();
  low.type='lowshelf';low.frequency.value=140;for(let i=0;i<1025;i++){const x=(i/512-1)*2,a=Math.abs(x);c[i]=Math.sign(x)*(a<.6?a:.6+.38*Math.tanh((a-.6)/.38))}clip.curve=c;const half=cx.createGain();half.gain.value=.5; // soft ceiling, so more bass never crackles
  d.delayTime.value=.21;lp.type='lowpass';lp.frequency.value=2300;hp.type='highpass';hp.frequency.value=110;inp.connect(low);low.connect(half);half.connect(clip);clip.connect(to);clip.connect(d);d.connect(hp);hp.connect(lp);lp.connect(wet);lp.connect(fb);fb.connect(d);wet.connect(to);
  return{inp,set(b,e){low.gain.value=12*b;wet.gain.value=.75*e*(1-.5*b*e);fb.gain.value=e?.22+.4*e:0}}}
 const colour=()=>{if(!fx)fx=chain(ac,out);fx.set(V01('annBass',.4),V01('annEcho',.4));return fx.inp};
 function start(k,wait,vol){if(!ac||!buf[k]||!buf[k].b)return load(k),null;if(!out){out=ac.createGain();out.connect(prioOut)}out.gain.value=cfg.ann===undefined?1:cfg.ann;if(!out.gain.value)return null;
  const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+wait;s.buffer=buf[k].b;g.gain.value=vol;s.connect(g);g.connect(k==='humil'?out:colour());s.start(t);return{s,g,end:t+buf[k].b.duration}}
 const stop=c=>{if(c)try{c.g.gain.setTargetAtTime(0,ac.currentTime,.02);c.s.stop(ac.currentTime+.12)}catch(e){}};
 let kn=null;
 function knife(){log.push('humil');if(!kit())return;stop(kn);kn=start('humil',0,1.45);if(kn){knifeEnd=ac.currentTime+1.35;spotlight(1.1)}}
 // a streak call waits for the kill sound to clear, and for the knife call if there is one; a newer call replaces an older one
 function streak(n){const k=CUES[Math.min(8,n)];log.push(k);if(!kit())return;stop(call);const w=Math.max(.16,knifeEnd-ac.currentTime);call=start(k,w,.95);if(call)setTimeout(()=>{if(ac)spotlight(1.1)},w*1000)}
 // Free For All (every style) and Team Deathmatch: every kill, in the order this machine learns of them
 function kill(k,v,mine){if(!ffaOn()||k==='_'||k===v)return;if(of!==net.gg){of=net.gg;runs={}}const now=performance.now()/1000,r=runs[k]&&now-runs[k].t<=GAP?runs[k]:(runs[k]={n:0});r.n++;r.t=now;delete runs[v];if(r.n>=2&&(mine||r.n>=PUBLIC))streak(r.n)}
 // Settings: hear the change straight away
 let tt=0;function test(k){if(!kit())return;for(const q of['humil','ann6'])load(q);clearTimeout(tt);tt=setTimeout(()=>{stop(call);const c=start(k,0,k==='humil'?1.45:.95);if(c)call=c;else tt=setTimeout(()=>{call=start(k,0,.95)},400)},120)}
 return{knife,kill,warm,test,chain,log,GAP,PUBLIC}})();
