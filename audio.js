// one master level over everything that reaches the speakers (sfx, atmosphere, synth music, boss themes); the music files get the same factor in tracks.js
let masterG=null;const MASTER=.75,mOut=()=>masterG||(masterG=(()=>{const g=ac.createGain();g.gain.value=MASTER;g.connect(ac.destination);return g})());
// Sound effects plus the menu track: a beat muffled as if from a parked car down an alley.
let ac,sfxGain,musicGain,musicIn,noiseBuf,beat=0,nextAt=0,musicOn=false;
function startAudio(){try{if(ac){ac.resume();return}
 ac=new AudioContext({latencyHint:'interactive'});sfxGain=ac.createGain();wireMix();
 noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const n=noiseBuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
 musicIn=ac.createGain();const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=950;
 const verb=ac.createConvolver(),len=ac.sampleRate*2.2,ir=ac.createBuffer(2,len,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}verb.buffer=ir;
 const wet=ac.createGain();wet.gain.value=.35;const pan=ac.createStereoPanner();pan.pan.value=-.55;musicGain=ac.createGain();
 musicIn.connect(low);low.connect(pan);low.connect(verb);verb.connect(wet);wet.connect(pan);pan.connect(musicGain);musicGain.connect(mOut());
 setVolumes();setInterval(schedule,60)}catch(e){}}
// two lanes. Everything ordinary goes through duckGain; kills and shield breaks have their own lane
// on top, and everything else steps back while they play
let duckGain,prioIn,prioOut;
function wireMix(){duckGain=ac.createGain();sfxGain.connect(duckGain);duckGain.connect(mOut());
 prioIn=ac.createGain();const pshelf=ac.createBiquadFilter();pshelf.type='lowshelf';pshelf.frequency.value=130;pshelf.gain.value=5;prioIn.connect(pshelf);const clip=ac.createWaveShaper(),c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/255.5-1;c[i]=Math.tanh(x*1.7)*.95}clip.curve=c;
 prioOut=ac.createGain();prioOut.gain.value=cfg.sfx;pshelf.connect(clip);clip.connect(prioOut);prioOut.connect(mOut())}
function spotlight(dur){const g=duckGain.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.32,t+.03,.015);g.setTargetAtTime(1,t+dur,.12)}
function setVolumes(){if(typeof vNow!=='undefined'&&vNow)vNow.volume=Math.max(0,Math.min(1,vVol()));if(!ac)return;sfxGain.gain.value=cfg.sfx;prioOut.gain.value=cfg.sfx;musicGain.gain.value=musicOn?cfg.music*.55:0}
function setMusic(on){musicOn=on;setVolumes()}
function tone(out,f,t,dur,type,vol,end){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end||f,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur)}
function hiss(t,dur,vol,freq){const s=ac.createBufferSource(),g=ac.createGain(),h=ac.createBiquadFilter();s.buffer=noiseBuf;h.type='highpass';h.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(h);h.connect(g);g.connect(musicIn);s.start(t);s.stop(t+dur)}
// menu tick: a short soft click when the selection moves
function tickSound(){if(!ac)return;const t=ac.currentTime;tone(sfxGain,1900,t,.03,'triangle',.045,1350);tone(sfxGain,95,t,.05,'sine',.05,70)}
function beep(f,dur,type='square',vol=.05,end=40){if(ac)tone(sfxGain,f,ac.currentTime,dur,type,vol,end)}
const BASS=[55,0,0,55,0,0,65.4,0,49,0,0,49,0,58.3,0,0],CHORDS=[[220,261.6,329.6],[174.6,220,261.6],[196,233,293.7],[164.8,196,246.9]];
function schedule(){if(!musicOn||!cfg.music){nextAt=0;return}const step=60/86/4;if(nextAt<ac.currentTime)nextAt=ac.currentTime+.05;
 while(nextAt<ac.currentTime+.25){const s=beat%16,t=nextAt+(s%2?step*.14:0);
  if([0,7,10].includes(s))tone(musicIn,130,t,.28,'sine',.9,42);
  if(s===4||s===12){hiss(t,.16,.45,1500);tone(musicIn,190,t,.1,'triangle',.3,120)}
  if(s%2===0)hiss(t,.04,.12,6000);
  if(BASS[s])tone(musicIn,BASS[s],t,step*2.6,'triangle',.5);
  if(s===0||s===11)for(const f of CHORDS[Math.floor(beat/16)%4])tone(musicIn,f,t,step*5,'sawtooth',.06);
  beat++;nextAt+=step}}

// ---------- arcade-raw sound kit: everything is synthesised here, nothing is downloaded ----------
let fxBus,ambBus,ambOn=false,ambT=0,streak=0,streakAt=-9,brown;
function kit(){if(!ac)return false;if(fxBus)return true;
 // one shared chain: grit (soft clipping) into a compressor, so guns hit hard without blowing out
 const drive=ac.createWaveShaper(),curve=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;curve[i]=Math.tanh(x*2.4)}drive.curve=curve;
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.12;
 const shelf=ac.createBiquadFilter();shelf.type='lowshelf';shelf.frequency.value=130;shelf.gain.value=5.5; // more weight under everything that has bass in it
 const mud=ac.createBiquadFilter();mud.type='highshelf';mud.frequency.value=4500;mud.gain.value=-2.5; // takes the tin off the top
 fxBus=ac.createGain();fxBus.gain.value=.8;fxBus.connect(drive);drive.connect(comp);comp.connect(shelf);shelf.connect(mud);mud.connect(sfxGain);
 ambBus=ac.createGain();ambBus.gain.value=0;
 // atmosphere: a dark lowpass, then a long dim hall behind it (big, empty, cinematic) instead of thin dry noise
 const aTone=ac.createBiquadFilter();aTone.type='lowpass';aTone.frequency.value=3800;aTone.Q.value=.3;ambBus.connect(aTone);aTone.connect(mOut());
 const aVerb=ac.createConvolver(),aLen=Math.floor(ac.sampleRate*4.2),aIr=ac.createBuffer(2,aLen,ac.sampleRate);
 for(let c=0;c<2;c++){const d=aIr.getChannelData(c);let lp=0;for(let i=0;i<aLen;i++){lp+=.12*((Math.random()*2-1)-lp);d[i]=lp*3.2*Math.pow(1-i/aLen,2.6)}}aVerb.buffer=aIr;
 const aWet=ac.createGain();aWet.gain.value=.55;aTone.connect(aVerb);aVerb.connect(aWet);aWet.connect(mOut());
 brown=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=brown.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3.2}
 const wind=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();wind.buffer=brown;wind.loop=true;f.type='lowpass';f.frequency.value=300;g.gain.value=.24;lfo.frequency.value=.07;depth.gain.value=260;lfo.connect(depth);depth.connect(f.frequency);wind.connect(f);f.connect(g);g.connect(ambBus);wind.start();lfo.start();
 // the low bed: two slightly detuned drones a fifth apart that slowly breathe, and a deep rumble
 const dg=ac.createGain(),dl=ac.createBiquadFilter(),breath=ac.createOscillator(),bd=ac.createGain();dg.gain.value=.065;dl.type='lowpass';dl.frequency.value=170;breath.frequency.value=.045;bd.gain.value=.028;breath.connect(bd);bd.connect(dg.gain);
 for(const[fq,ty,gv]of[[36.7,'sine',1],[36.95,'triangle',.7],[55.2,'sine',.55],[73.6,'triangle',.22]]){const o=ac.createOscillator(),og=ac.createGain();o.type=ty;o.frequency.value=fq;og.gain.value=gv;o.connect(og);og.connect(dg);o.start()}
 dg.connect(dl);dl.connect(ambBus);breath.start();
 const rum=ac.createBufferSource(),rl=ac.createBiquadFilter(),rg=ac.createGain();rum.buffer=brown;rum.loop=true;rum.playbackRate.value=.5;rl.type='lowpass';rl.frequency.value=85;rg.gain.value=.36;rum.connect(rl);rl.connect(rg);rg.connect(ambBus);rum.start();
 return true}
// a burst of filtered noise
function burst_(out,t,dur,vol,type,f0,f1,q=.8){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1||f0,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur)}
// crack (the bang), body (mid punch), sub (the thump), and a mechanical clack after it
const GUNS={0:[.1,.75,3200,.09,190,.5,110,.09,.22],1:[.22,.95,2400,.16,150,.8,80,.2,.3],3:[.065,.55,4200,.055,240,.35,140,.06,.16],4:[.3,1.1,1600,.26,120,1,55,.28,.3],5:[.55,1.1,2800,.3,100,1,42,.45,.35],7:[.24,1.05,2900,.17,135,.75,66,.24,.3]};
let rackBuf=null,rackReq=false;
function rackPlay(t,vol){if(!rackBuf){if(!rackReq&&ac){rackReq=true;fetch('shotrack.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(x=>{rackBuf=x}).catch(()=>{rackReq=false})}return false}
 const src=ac.createBufferSource(),g=ac.createGain();src.buffer=rackBuf;g.gain.value=1.4*vol;src.connect(g);g.connect(fxBus);src.start(t+Math.max(0,WEAPONS[4].rate-.46));return true}
// silenced: no bang, a flat puff out of the can and the slide clacking
function hushSound(vol){const t=ac.currentTime,j=.95+Math.random()*.1;burst_(fxBus,t,.075,.85*vol,'bandpass',1250*j,420,.9);burst_(fxBus,t,.13,.5*vol,'lowpass',620*j,150);tone(fxBus,190*j,t,.06,'sine',.42*vol,80);burst_(fxBus,t+.028,.022,.42*vol,'bandpass',3300*j,0,7);burst_(fxBus,t+.066,.02,.3*vol,'bandpass',2300*j,0,7)}
function gunSound(i,vol=1){if(!kit())return;if(i===8)return hushSound(vol);if(!GUNS[i])return;const[len,crack,cf,bodyLen,bodyF,sub,subF,subLen,clack]=GUNS[i],t=ac.currentTime,j=.94+Math.random()*.12;
 burst_(fxBus,t,len,crack*vol,'bandpass',cf*j,cf*.25,.5);burst_(fxBus,t,.022,.9*vol,'highpass',5000*j);
 tone(fxBus,bodyF*2.2*j,t,bodyLen,'square',.22*vol,bodyF*.45);tone(fxBus,subF*2*j,t,subLen,'sine',sub*vol*1.35,subF*.5);tone(fxBus,subF*1.1,t+.008,subLen*1.7,'sine',sub*vol*.55,subF*.4);
 burst_(fxBus,t+len*.55,.025,clack*vol*.6,'bandpass',2600*j,0,6);
 if(i===4){if(!rackPlay(t,vol)){burst_(fxBus,t+.38,.05,.45*vol,'bandpass',1400,0,4);burst_(fxBus,t+.52,.05,.55*vol,'bandpass',900,0,4)}} // pump: the recorded re-rack, the rack ends as the fire pause ends (loudest hit of the clip is 0.22 s in)
 if(i===7){burst_(fxBus,t+.05,.45,.22*vol,'lowpass',1000,160);burst_(fxBus,t+.12,.035,.42*vol,'bandpass',1900,0,5);burst_(fxBus,t+.22,.035,.5*vol,'bandpass',1350,0,5)} // short echo, then the lever down and up
 if(i===5){burst_(fxBus,t+.08,.9,.3*vol,'lowpass',900,120);burst_(fxBus,t+.42,.05,.5*vol,'bandpass',1800,0,5);burst_(fxBus,t+.58,.05,.5*vol,'bandpass',1200,0,5)}} // echo, then the bolt
// melee: a heavy whoosh as the arm comes over, a wet thud when it lands, a steel scrape when it is drawn
function knifeSound(){if(!kit())return;const t=ac.currentTime;burst_(fxBus,t+.05,.2,.75,'bandpass',420,3600,1.4);burst_(fxBus,t+.1,.12,.4,'highpass',2600);tone(fxBus,120,t+.03,.16,'triangle',.18,70)}
function stabSound(){if(!kit())return;const t=ac.currentTime;tone(fxBus,150,t,.14,'sine',.7,46);burst_(fxBus,t,.07,.7,'lowpass',900,200);burst_(fxBus,t+.015,.11,.45,'bandpass',2400,700,2)}
function drawSound(){if(!kit())return;const t=ac.currentTime;burst_(fxBus,t,.2,.4,'bandpass',2200,6400,5);tone(fxBus,2900,t+.12,.22,'triangle',.07,2700)}
function hitSound(){if(!kit())return;const t=ac.currentTime;tone(sfxGain,1100,t,.04,'square',.07,800);burst_(sfxGain,t,.02,.12,'highpass',4000)}
// headshot: a struck metal token
function tokenSound(){if(!kit())return;const t=ac.currentTime;for(const[f,v,d]of[[2093,.16,.34],[3136,.1,.26],[4699,.05,.18]])tone(sfxGain,f,t,d,'triangle',v,f*.995);tone(sfxGain,1568,t,.05,'square',.08,2093);tone(sfxGain,2637,t+.05,.16,'square',.05,2637)}
// kill: a cash-out. Each quick follow-up kill climbs higher and pays out more coins
function killSound(){if(!kit())return;const t=ac.currentTime;streak=t-streakAt<4?Math.min(streak+1,7):0;streakAt=t;const up=Math.pow(2,streak*2/12);spotlight(.4);
 tone(prioIn,150,t,.22,'sine',.9,45);burst_(prioIn,t,.09,.45,'highpass',3000);
 [880,1109,1319,1760].forEach((f,i)=>tone(prioIn,f*up,t+i*.045,.15,'square',.3,f*up));
 for(let i=0;i<7+streak*2;i++){const f=(2400+Math.random()*2200)*Math.min(up,1.5);tone(prioIn,f,t+.14+i*.028+Math.random()*.02,.09,'triangle',.2,f*.97)}}
// headshot kill: a hard crack, a low knock and a rising two-note bell with coin ticks, so it never sounds like a body kill
function headKillSound(){if(!kit())return;const t=ac.currentTime;burst_(prioIn,t,.05,.6,'highpass',5200);tone(prioIn,95,t,.18,'sine',.8,38);
 [[1568,.05,.5],[2349,.12,.7]].forEach(([f,d,l])=>tone(prioIn,f,t+d,l,'sine',.34,f));[[3136,.1],[4186,.15],[3136,.2],[4186,.25]].forEach(([f,d])=>tone(prioIn,f,t+d,.05,'square',.12,f))}
function knockSound(){if(!kit())return;const t=ac.currentTime;tone(prioIn,70,t,.4,'sine',.9,32);burst_(prioIn,t,.35,.5,'lowpass',700,120);tone(prioIn,55,t+.22,.35,'sine',.7,30)}
function heartSound(){if(!kit())return;const t=ac.currentTime;tone(prioIn,62,t,.14,'sine',.5,40);tone(prioIn,56,t+.17,.16,'sine',.38,36)}
function reviveSound(){if(!kit())return;const t=ac.currentTime;tone(prioIn,80,t,.3,'sine',.7,45);[392,494,587,784].forEach((f,i)=>tone(prioIn,f,t+.06+i*.08,.45,'triangle',.3,f*1.01));burst_(prioIn,t,.2,.3,'highpass',3500)}
// revive finished (everyone hears it): bright rising bell triad over a soft low thump, different from the revived player's own sting
function rezDoneSound(){if(!kit())return;const t=ac.currentTime;tone(prioIn,110,t,.4,'sine',.6,60);[523,659,784,1047].forEach((f,i)=>{tone(prioIn,f,t+.05+i*.1,.7,'sine',.28,f);tone(prioIn,f*2,t+.05+i*.1,.5,'triangle',.07,f*2)});burst_(prioIn,t+.3,.25,.25,'highpass',5000)}
function clutchSound(big){if(!kit())return;const t=ac.currentTime;spotlight(1);tone(prioIn,60,t,.7,'sine',.95,28);burst_(prioIn,t,.25,.5,'lowpass',1400,200);
 (big?[392,523,659,784,1047,1319]:[392,523,659,784,1047]).forEach((f,i)=>tone(prioIn,f,t+.12+i*.09,.5,'square',.2,f));tone(prioIn,big?1568:1047,t+.8,.9,'triangle',.3,big?1570:1049)}
function bossDown(){if(!kit())return;const t=ac.currentTime;spotlight(1.2);[523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(prioIn,f,t+.1+i*.07,.3,'square',.24,f));for(let i=0;i<30;i++){const f=2200+Math.random()*3000;tone(prioIn,f,t+.55+i*.025,.1,'triangle',.14,f*.96)}tone(prioIn,90,t,.6,'sine',.9,30);burst_(prioIn,t,.5,.4,'lowpass',1800,100)}
// atmosphere: wind all the time, with fires, far-off blasts and gunfire, a siren and groaning metal
function ambience(on){if(!ac||!kit())return;const t=ac.currentTime,vol=on?(cfg.ambient??.6):0;
 if(on!==ambOn||ambBus.vol!==vol){ambOn=on;ambBus.vol=vol;ambBus.gain.setTargetAtTime(vol,t,.4)}
 if(!vol||t<ambT)return;ambT=t+.09;
 if(Math.random()<.2)burst_(ambBus,t+Math.random()*.09,.012+Math.random()*.02,.02+Math.random()*.05,'bandpass',700+Math.random()*1500,0,2);
 const roll_=Math.random();
 if(roll_<.011){burst_(ambBus,t,2.4,.6,'lowpass',200,40);tone(ambBus,48,t,2.2,'sine',.55,24);tone(ambBus,96,t,1.2,'sine',.14,40)}
 else if(roll_<.021){const n=3+(Math.random()*6|0);for(let i=0;i<n;i++){burst_(ambBus,t+i*.09,.14,.08,'bandpass',420,160,1);tone(ambBus,70,t+i*.09,.18,'sine',.1,40)}}
 else if(roll_<.0245){// a far-off horn that swells and falls, low and brassy
  for(const[fq,v]of[[98,.07],[147,.045],[196,.02]]){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(fq,t);o.frequency.linearRampToValueAtTime(fq*1.06,t+2.4);o.frequency.linearRampToValueAtTime(fq*.97,t+5);l.type='lowpass';l.frequency.value=420;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+2.2);g.gain.exponentialRampToValueAtTime(.0001,t+5);o.connect(l);l.connect(g);g.connect(ambBus);o.start(t);o.stop(t+5.1)}}
 else if(roll_<.031){tone(ambBus,62+Math.random()*30,t,1.4,'sawtooth',.05,44);burst_(ambBus,t,1,.05,'bandpass',300,170,7)}
 else if(roll_<.034){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=30+Math.random()*8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.5,t+1.8);g.gain.exponentialRampToValueAtTime(.0001,t+4.5);o.connect(g);g.connect(ambBus);o.start(t);o.stop(t+4.6)}} // slow sub swell
