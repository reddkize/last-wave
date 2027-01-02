// ---------- co-op revive ----------
// A knocked teammate (see knockMe in game.js) is brought back by a living one who crouches beside them and holds Revive for REV.time seconds.
// The host runs the clock and keeps the counts, the same way it keeps kills: net.rvx = {z: revives given, b: revives received, u: times each player was brought up, p: progress 0-1}
const rvNew=()=>({z:{},b:{},u:{},p:{},c1:{},c2:{}});
// my side: who am I close enough to revive, and am I doing it? P.rev is the peer I am reviving (sent to the host as RV)
function stepRevive(dt){const was=P.autoCr;stepRevive0(dt);P.autoCr=!!P.rev;if(P.rev)P.crouch=true;else if(was&&!(cfg.crouchMode==='hold'&&held('crouch')))stand()}
function stepRevive0(dt){reviveFx();P.rev=null;net.rvNear=null;if(FOSSIL.on){USE.step(dt,FOSSIL.target);return}
 if(!(net.match&&net.mode==='coop')||!P.alive||P.tased||P.caught||P.down){USE.step(dt,RANGE.on?RANGE.usable():ZIP.target()||(PARK.on()?PARK.use:null));return}
 let best=null,bd=REV.range;for(const[id,m]of net.mates){if(!m.kn||m.gone)continue;const d=Math.hypot(m.p.x-P.p.x,m.p.z-P.p.z);if(d<bd&&Math.abs(m.p.y-P.p.y)<1.4){bd=d;best=id}}
 net.rvNear=best;USE.step(dt,best?{hold:true}:ZIP.target());if(best&&!P.zip&&USE.on&&P.hurtAt>.35&&!P.slide&&!P.roll)P.rev=best}
// back on my feet: half health, no shield, full ammo, a couple of seconds nobody can hurt me
function getUp(by){P.alive=true;P.kn=false;P.rv=0;P.hp=REV.hp;P.shield=0;P.mag=WEAPONS.map((w,i)=>msize(i));P.reload=0;P.st=100;P.tired=false;P.rest=9;P.hurtAt=0;P.anim=0;P.vel.set(0,0);P.vy=0;P.grace=T+REV.prot;
 P.crouch=false;clearInput();me.g.visible=true;hurt=0;buzz('hzRev');setTimeout(()=>buzz('hzRev'),130);net.upMsg=by?'REVIVED BY '+pname(by).toUpperCase():'';net.upMsgT=T+2.5}
// host: one pass a frame. A reviver counts only while within reach of a knocked player and not knocked themselves
// host: the moment a wave is cleared with someone still down and someone still up is a clutch. Everyone alive is credited (c1: one down, c2: two or more down)
let wasLive=false;
function hostClutch(){const live=foes.some(f=>f.hp>0)||pending>0||bossLeft>0||henchLeft>0||!bossDone;
 if(wasLive&&!live&&wave>0){const A=[],N=[],me_=myself()?.peer;
  (P.alive?A:P.kn?N:[]).push(me_);for(const[id,m]of net.mates){if(m.gone)continue;(m.kn?N:m.alive!==false?A:[]).push(id)}
  if(A.length&&N.length){const x=net.rvx,k=N.length>1?'c2':'c1';for(const id of A)x[k][id]=(x[k][id]||0)+1;net.clutch={w:wave,A,N};showClutch(net.clutch)}}
 wasLive=live}
// everyone sees it: the banner reads from my side (saved them, or carried by them)
let clSeen=0;
function showClutch(c){if(!c||c.w===clSeen)return;clSeen=c.w;if(BB.on)return;const me_=myself()?.peer,mine=c.A.includes(me_),big=c.N.length>1,e=$('clutch');if(!e)return;
 e.querySelector('b').textContent=big?'LAST ONE STANDING':'CLUTCH';
 e.querySelector('i').textContent=mine?'SAVED '+c.N.length+' TEAMMATE'+(c.N.length>1?'S':'')+' · BONUS COINS':'CARRIED BY '+c.A.map(pname).join(' + ').toUpperCase();
 e.className=mine?'go':'go lost';void e.offsetWidth;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');
 clutchSound(big);buzz('hzClutch');if(big)setTimeout(()=>buzz('hzClutch'),160)}
function hostRevive(dt){hostClutch();const x=net.rvx||(net.rvx=rvNew()),me_=myself()?.peer,act={};
 const who=[];if(P.alive&&P.rev)who.push([me_,P.rev,P.p]);
 for(const[id,m]of net.mates){const s=peers().find(p=>p.peer===id)?.presence;if(m.alive&&s&&s.RV&&s.mm===net.match)who.push([id,s.RV,m.p])}
 const knocked=id=>id===me_?P.kn:!!net.mates.get(id)?.kn,posOf=id=>id===me_?P.p:net.mates.get(id)?.p;
 for(const[id,tgt,pos]of who){if(act[tgt]||id===tgt||!knocked(tgt))continue;const tp=posOf(tgt);if(tp&&Math.hypot(tp.x-pos.x,tp.z-pos.z)<=REV.range+1.1)act[tgt]=id}
 for(const t in x.p)if(!knocked(t))delete x.p[t];
 for(const t in act){x.p[t]=(x.p[t]||0)+dt/REV.time;if(x.p[t]>=1){const by=act[t];delete x.p[t];x.up={id:t,n:(x.up?.n||0)+1};rezDone(x.up);x.z[by]=(x.z[by]||0)+1;x.b[t]=(x.b[t]||0)+1;x.u[t]=(x.u[t]||0)+1;if(t===me_)getUp(by)}}
 net.rx=x}
// what the guests see of that: the ring over a knocked teammate and my own progress bar
const rvProgress=id=>(net.rx&&net.rx.p&&net.rx.p[id])||0;
function revMsg(){if(P.kn){const p=rvProgress(myself()?.peer);return p>0?'BEING REVIVED · '+Math.round(p*100)+'%':''}
 if(net.upMsg&&T<net.upMsgT)return net.upMsg;
 if(P.rev)return'REVIVING '+pname(P.rev).toUpperCase()+' · '+Math.round(rvProgress(P.rev)*100)+'%';
 if(net.rvNear)return USE.hint({hold:true})+' TO REVIVE '+pname(net.rvNear).toUpperCase();return''}
// ring on the floor under a knocked teammate: dim amber base that pulses, and a solid disc that grows with the revive progress
const ringBase=new THREE.Mesh(new THREE.RingGeometry(.95,1.1,40),new THREE.MeshBasicMaterial({color:0xe0a030,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide})),
 ringFill=new THREE.Mesh(new THREE.CircleGeometry(.95,32),new THREE.MeshBasicMaterial({color:0xe0a030,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));
const rings=[0,1,2].map(()=>{const b=ringBase.clone(),f=ringFill.clone();b.rotation.x=f.rotation.x=-Math.PI/2;b.visible=f.visible=false;scene.add(b);scene.add(f);return{b,f}});
let hbAt=0;
function reviveFx(){let i=0;if(net.match&&net.mode==='coop'&&state==='play')for(const[id,m]of net.mates){if(!m.kn||!m.p||i>=3)continue;const r=rings[i++],p=rvProgress(id);
  r.b.visible=r.f.visible=true;r.b.position.set(m.p.x,m.p.y+.06,m.p.z);r.f.position.set(m.p.x,m.p.y+.05,m.p.z);
  r.b.material.opacity=.45+.3*Math.sin(T*5);r.f.scale.setScalar(Math.max(.001,p));r.f.material.opacity=.15+.4*p}
 for(;i<3;i++)rings[i].b.visible=rings[i].f.visible=false;
 if(P.kn&&T>hbAt){hbAt=T+1.15;heartSound()}}

// a revive finished: everyone hears the same chime and the revived player's health bar flashes green (host calls it directly, guests when RX changes)
function rezDone(up){if(!up)return;if(net.rezM!==net.match){net.rezM=net.match;net.rezN=0}if(!(up.n>net.rezN))return;net.rezN=up.n;rezDoneSound();H2.flash(up.id)}
