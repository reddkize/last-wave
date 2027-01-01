// ---------- reload sounds and props, revolver twirl, controller rumble. Nothing here touches hit detection ----------
let reloadBus=null,reloadIn=null,rq=[];
function stopReload(){rq.length=0;if(reloadBus){reloadBus.disconnect();reloadBus=null}duck(false)}
const later=(t,fn)=>rq.push({t,fn});
// everything else drops back while you reload, so the metalwork cuts through
let ducked=false;function duck(on){if(!ac||!fxBus||on===ducked)return;ducked=on;fxBus.gain.setTargetAtTime(on?.65:.8,ac.currentTime,.03)}
function rbus(){if(!kit())return false;if(!reloadBus){reloadBus=ac.createGain();const d=ac.createWaveShaper(),c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/255.5-1;c[i]=Math.tanh(x*5)}d.curve=c;
  const out=ac.createGain();out.gain.value=.055;const low=ac.createBiquadFilter();low.type='lowshelf';low.frequency.value=220;low.gain.value=7;
  reloadBus.connect(d);d.connect(low);low.connect(out);out.connect(sfxGain)}return true}
// building blocks: steel on steel, a dead weight, a ratchet, a scrape, a gas puff
const clank=(t,f,v=.5,d=.09)=>{for(const[m,a]of[[1,.3],[1.47,.22],[2.09,.16],[3.77,.08]])tone(reloadBus,f*m,t,d*(1.4-m*.2),'square',a*v,f*m*.96);burst_(reloadBus,t,.02,v*1.2,'highpass',2600);burst_(reloadBus,t,d,v*.6,'bandpass',f*2.4,0,7)};
const thunk=(t,v=.7)=>{tone(reloadBus,150,t,.11,'sine',v,48);burst_(reloadBus,t,.08,v*.6,'lowpass',520,120)};
const ratchet=(t,n,gap,f=900,v=.35)=>{for(let k=0;k<n;k++)clank(t+k*gap,f*(1+k*.04),v,.035)};
const scrape=(t,d,f0,f1,v=.4)=>burst_(reloadBus,t,d,v,'bandpass',f0,f1,3.5);
const ting=(t,f,v=.07)=>{tone(reloadBus,f,t,.12,'triangle',v*1.6,f*.97);tone(reloadBus,f*1.51,t,.07,'triangle',v,f*1.47)};
const reloadLog=[];
// the YY: cloth, a slap on the grip and the gun settling
function yySound(len){if(!rbus())return;const t=ac.currentTime,u=t+(len||.3)*.33;scrape(t,.07,2200,800,.35);scrape(u,.08,700,2400,.4);clank(u+.05,760,.6,.07);thunk(u+.09,.5);ting(u+.1,2300,.05);if(len>.5)clank(t+len*.72,620,.35,.06);buzz('hzMove')}
// a plain swap at full length: cloth and metal going down, the next gun coming up and settling in the hands
function swapSound(len){if(!rbus()||!(len>.5))return;const t=ac.currentTime;scrape(t,.12,1600,600,.22);scrape(t+len*.34,.14,600,1700,.24);thunk(t+len*.55,.3);clank(t+len*.72,620,.3,.05)}
function reloadStart(i){stopReload();const w=WEAPONS[i],d=w.reload;reloadLog.push(i);if(i===1||i===4||i===7){duck(true);return}
 P.shellsToLoad=i===4?Math.max(1,w.size-P.mag[4]):1;
 if(i===4)for(let k=0;k<P.shellsToLoad;k++)later(.08+k*.07,dropShell);
 if(i===0||i===3||i===8)later(d*(i===0?.36:.32),()=>dropMag(i));
 if(!rbus())return;duck(true);const t=ac.currentTime;
 if(i===0){clank(t+d*.12,620,.55);scrape(t+d*.16,d*.12,900,2400);thunk(t+d*.27,.35);thunk(t+d*.73,.9);clank(t+d*.75,430,.7,.13);ratchet(t+d*.8,4,.022,1050);clank(t+d*.89,760,.8,.15)}
 if(i===3){clank(t+d*.1,900,.5,.06);scrape(t+d*.13,d*.09,1400,3200,.35);thunk(t+d*.63,.75);clank(t+d*.65,610,.65,.1);
  thunk(t+d*.8,1);clank(t+d*.8,340,.95,.22);burst_(reloadBus,t+d*.8,.12,.7,'bandpass',1500,500,2)} // the slap on the barrel
 if(i===8){clank(t+d*.1,1250,.45,.05);scrape(t+d*.13,d*.09,1700,3600,.3);thunk(t+d*.65,.6);clank(t+d*.67,820,.6,.08);scrape(t+d*.78,.06,1500,3000,.35);clank(t+d*.86,1050,.75,.1)}
 if(i===1){clank(t+d*.12,1300,.45,.06);scrape(t+d*.16,.1,2500,900);for(let k=0;k<6;k++)ting(t+d*.2+k*.05+Math.random()*.03,2600+Math.random()*900,.06);
  ratchet(t+d*.5,6,d*.026,720,.3);thunk(t+d*.76,.6);clank(t+d*.77,520,.75,.14)}
 if(i===4){const n=P.shellsToLoad,sp=.76/n;for(let k=0;k<n;k++){const at=t+d*(.1+k*sp+sp*.55);scrape(at-.04,.05,700,1600,.3);thunk(at,.55);clank(at+.012,480+k*18,.4,.05)}
  scrape(t+d*.88,.11,500,1800,.6);clank(t+d*.9,390,.85,.14);scrape(t+d*.94,.07,1900,600,.6);thunk(t+d*.96,.8);clank(t+d*.96,560,.8,.13)}
 if(i===5){clank(t,840,.55,.07);scrape(t+.03,.18,600,1900,.45);thunk(t+.17,.4)}}
function reloadRound(i,last){if(!rbus())return;duck(true);const t=ac.currentTime; // sniper: one round home
 if(i!==5){scrape(t,.05,900,2200,.3);thunk(t+.03,.5);clank(t+.04,i===1?980:520,.45,.06);ting(t+.02,i===1?2800:1900,.04);if(last){if(i===1)twirl();else{scrape(t+.1,.09,500,1700,.5);clank(t+.17,390,.85,.12);thunk(t+.17,.7)}duck(false)}return}
 scrape(t,.06,1200,2600,.3);thunk(t+.04,.6);clank(t+.05,700,.55,.08);ting(t+.02,2100,.04);if(last){scrape(t+.18,.14,1900,500,.55);clank(t+.31,380,.95,.18);thunk(t+.31,.8)}}
function reloadEnd(i){duck(false);if(!rbus())return;const t=ac.currentTime;clank(t,i===3?900:i===1?1150:680,.45,.07);if(i===1)twirl()}
function twirl(){P.twirl=.55;if(rbus()){scrape(ac.currentTime,.45,600,2600,.22);clank(ac.currentTime+.5,1500,.35,.05)}}

// spent shells and empty magazines: a small fixed pool that bounces and fades out of the way
const shellGeo=new THREE.CylinderGeometry(.032,.032,.11,8),magGeo=new THREE.BoxGeometry(.075,.3,.13),
 shellMat=new THREE.MeshLambertMaterial({color:0xb0311f,emissive:0x35100a}),magMat=new THREE.MeshLambertMaterial({color:0x34343a,emissive:0x141418});
const props=[...Array(20)].map((_,i)=>{const m=new THREE.Mesh(i<12?shellGeo:magGeo,i<12?shellMat:magMat);m.visible=false;scene.add(m);return{m,v:new THREE.Vector3(),w:new THREE.Vector3(),t:0}});
let shellAt=0,magAt=0;
function throwProp(pr,right,back,up,h){const c=Math.cos(yaw),s=Math.sin(yaw);pr.m.position.set(P.p.x+c*.36*shoulder,P.p.y+h,P.p.z-s*.36*shoulder);
 pr.v.set(c*right+s*back+P.vel.x*.5,up,-s*right+c*back+P.vel.y*.5);pr.w.set(Math.random()*14-7,Math.random()*14-7,Math.random()*14-7);pr.t=4;pr.m.visible=true;pr.m.scale.setScalar(1)}
function dropShell(){throwProp(props[shellAt++%12],shoulder*(1.6+Math.random()),.4+Math.random(),2+Math.random()*1.5,P.crouch?1.1:1.4)}
// flicked out past your shoulder, so you see it go
function dropMag(){throwProp(props[12+magAt++%8],shoulder*(1.3+Math.random()*.6),2+Math.random(),2.6,P.crouch?1.1:1.4)}
function clearProps(){for(const p of props)p.m.visible=false}
function stepFx(dt){
 for(let i=rq.length-1;i>=0;i--){rq[i].t-=dt;if(rq[i].t<=0){const f=rq[i].fn;rq.splice(i,1);f()}}
 for(const p of props){if(!p.m.visible)continue;p.t-=dt;if(p.t<=0){p.m.visible=false;continue}
  if(p.t<.6)p.m.scale.setScalar(p.t/.6);
  if(!p.v.lengthSq())continue;p.v.y-=18*dt;const q=p.m.position,floor=floorAt({x:q.x,z:q.z,y:q.y+.05},.05)+.05;q.addScaledVector(p.v,dt);
  p.m.rotation.x+=p.w.x*dt;p.m.rotation.y+=p.w.y*dt;p.m.rotation.z+=p.w.z*dt;
  if(q.y<floor){q.y=floor;if(p.v.y<-2){p.v.y*=-.35;p.v.x*=.55;p.v.z*=.55;if(rbus())ting(ac.currentTime,p.m.geometry===magGeo?520:3300,.03)}else{p.v.set(0,0,0);p.m.rotation.set(Math.PI/2,0,p.m.rotation.z)}}}}

// ---------- rumble (controllers that support it) ----------
const HAPTICS={hzHit:['Hit markers',40,.2,.5],hzShield:['Hitting a boss shield',30,0,.6],hzFlesh:['Hitting a boss body',80,.55,.15],hzBreak:['Boss shield breaking',320,1,1],hzKill:['Kills',260,1,1],hzHead:['Headshot kills',300,1,.8],hzBoss:['Boss spawning in',600,.65,.4],hzHurt:['Taking damage',130,.6,.35],hzFire:['Firing your gun',35,.1,.3],hzMove:['Wall jump, slide, roll',70,.25,.22],hzJack:['DeBandit stealing from you',110,.7,.55],hzRev:['Reviving or being revived',220,.8,.5],hzClutch:['Clutch wave clear',420,1,.9],hzRange:['Shooting range targets',140,.6,.6]};
let hzUntil=0,hzRank=0;const hzLog=[];
const RANK={hzHead:6,hzRev:5,hzClutch:6,hzRange:5,hzJack:4,hzKill:6,hzBreak:6,hzBoss:5,hzHurt:3,hzShield:2,hzFlesh:2,hzHit:2,hzMove:1,hzFire:0};
function buzz(kind,test){const level=cfg[kind]||0;if(!level||(!test&&!usingPad()))return;const[,ms,strong,weak]=HAPTICS[kind],now=performance.now();
 if(!test&&now<hzUntil&&RANK[kind]<hzRank)return; // a light buzz never cuts off a bigger one
 hzUntil=now+ms;hzRank=RANK[kind];hzLog.push(kind);if(hzLog.length>40)hzLog.shift();
 try{const g=pad,a=g&&g.vibrationActuator;if(a)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,strong*level),weakMagnitude:Math.min(1,weak*level)}).catch(()=>{})}catch(e){}}

// ---------- boss shield and body hits sound nothing alike ----------
const hitLog=[];
function shieldSound(){hitLog.push('shield');if(!kit())return;const t=ac.currentTime;tone(sfxGain,1700,t,.09,'triangle',.13,2900);tone(sfxGain,3450,t,.14,'sine',.07,3300);burst_(sfxGain,t,.05,.14,'highpass',6000)}
function fleshSound(){hitLog.push('flesh');if(!kit())return;const t=ac.currentTime;tone(sfxGain,210,t,.09,'square',.13,62);burst_(sfxGain,t,.07,.28,'lowpass',900,220)}
let awayIn;
function shieldBreak(last=true,away=false){ // away = someone else's fight: no rumble, sound at half volume, no ducking of other sounds
 if(!away){hitLog.push('break');buzz('hzBreak');if(last)setTimeout(()=>buzz('hzBreak'),140)} // felt even with sound muted; the last bar kicks twice
 if(!kit())return;const t=ac.currentTime;let o=prioIn;if(away){if(!awayIn){awayIn=ac.createGain();awayIn.gain.value=.5;awayIn.connect(prioIn)}o=awayIn}else spotlight(.55);
 tone(o,last?95:140,t,last?.5:.32,'sine',last?.7:.5,36);burst_(o,t,.5,.7,'lowpass',2200,300);
 tone(o,2400,t,.4,'sawtooth',.34,180);burst_(o,t,.35,.9,'highpass',3000);tone(o,330,t,.18,'square',.45,70);burst_(o,t,.12,.7,'bandpass',1300,600,1.2);
 for(let i=0;i<14;i++){const f=2500+Math.random()*3500;tone(o,f,t+i*.022,.12,'triangle',.22,f*.9)}}

// ---------- boss attack sounds: Doug's siren, taser and baton, Niner's steam, Expell's staff ----------
const near_=f=>f?Math.max(.12,1-f.p.distanceTo(P.p)/55):1;
let sirenUp=false;
// a police "wail": a slow, smooth sweep of a buzzy wave between about 650 and 1450 Hz, 1.6 s up then 1.6 s down (a full cycle about 3.2 s), through a horn-like peak
let sirenCurve=null,sirenNow=null;
function sirenStop(){if(!sirenNow||!ac)return;const n=sirenNow;sirenNow=null;try{const t=ac.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(0,t+.18);n.o.stop(t+.2);n.o2.stop(t+.2)}catch(e){}}
function sirenSound(f){if(!kit())return;sirenUp=!sirenUp;const t=ac.currentTime,v=.12*near_(f),D=1.62,n=96;
 if(!sirenCurve){sirenCurve=new Float32Array(n);for(let k=0;k<n;k++){const x=k/(n-1),e=.55*x+.45*(.5-.5*Math.cos(Math.PI*x));sirenCurve[k]=650*Math.pow(1450/650,e)}}
 const c=sirenUp?sirenCurve:Float32Array.from(sirenCurve).reverse(),o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter(),pk=ac.createBiquadFilter(),g2=ac.createGain();
 o.type='sawtooth';o2.type='square';o.frequency.setValueCurveAtTime(c,t,D);o2.frequency.setValueCurveAtTime(c.map(x=>x*2.003),t,D);
 lp.type='lowpass';lp.frequency.value=3000;lp.Q.value=.7;pk.type='peaking';pk.frequency.value=1200;pk.gain.value=7;pk.Q.value=1.1;
 g2.gain.value=.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.04);g.gain.setValueAtTime(v,t+D-.03);g.gain.linearRampToValueAtTime(0,t+D+.05);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(pk);pk.connect(g);g.connect(sfxGain);o.start(t);o2.start(t);o.stop(t+D+.08);o2.stop(t+D+.08);sirenNow={g,o,o2}}
function zapSound(){if(!kit())return;const t=ac.currentTime;tone(sfxGain,90,t,.55,'sawtooth',.24,60);burst_(sfxGain,t,.5,.5,'highpass',3500,7000,.6);for(let i=0;i<9;i++)tone(sfxGain,1800+Math.random()*3000,t+i*.05,.05,'square',.09,900)}
function crackleSound(){if(!kit())return;const t=ac.currentTime;burst_(sfxGain,t,.07,.3,'highpass',4500,9000,.7);tone(sfxGain,140,t,.1,'sawtooth',.12,70)}
function batonSound(){if(!kit())return;const t=ac.currentTime;tone(sfxGain,240,t,.07,'square',.26,70);burst_(sfxGain,t,.06,.34,'lowpass',1400,300);tone(sfxGain,90,t,.12,'sine',.3,45)}
function whooshSound(v=1){if(!kit())return;const t=ac.currentTime;burst_(sfxGain,t,.35,.3*v,'bandpass',500,1800,1.1)}
function hissSound(v=1){if(!kit())return;const t=ac.currentTime;burst_(sfxGain,t,.55,.34*v,'highpass',2400,5200,.5);burst_(sfxGain,t+.05,.5,.18*v,'bandpass',1500,900,.9)}
function staffSound(){if(!kit())return;const t=ac.currentTime;tone(sfxGain,300,t,.5,'sine',.2,800);tone(sfxGain,450,t,.5,'triangle',.12,1200);burst_(sfxGain,t,.45,.24,'bandpass',900,2600,1)}
function yoyoSound(){if(!kit())return;const t=ac.currentTime;tone(sfxGain,520,t,.28,'sawtooth',.1,1500);tone(sfxGain,1500,t+.3,.28,'sawtooth',.1,520);burst_(sfxGain,t,.5,.12,'bandpass',2200,3000,3)}

// DeBandit: a cash-register ching on every steal (climbs a semitone each time) and a rising three-note sting when he turns Jacked Ya
function chingSound(n=0){if(!kit())return;const t=ac.currentTime,r=Math.pow(2,Math.min(n,12)/12);tone(sfxGain,2093*r,t,.14,'triangle',.17,2100*r);tone(sfxGain,3136*r,t+.07,.4,'sine',.14,3130*r);tone(sfxGain,4186*r,t+.07,.2,'sine',.05,4180*r);burst_(sfxGain,t,.05,.1,'highpass',7000)}
function jackedSound(){if(!kit())return;const t=ac.currentTime;[784,988,1319].forEach((f,i)=>{tone(sfxGain,f,t+i*.09,.3,'triangle',.18,f*1.004);tone(sfxGain,f*2,t+i*.09,.25,'sine',.06,f*2)});tone(sfxGain,110,t,.25,'sine',.3,60);burst_(sfxGain,t+.2,.25,.12,'highpass',6000)}
