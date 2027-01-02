// ---------- zip lines: a cable you hang from by one hand, with your gun in the other ----------
// A map that has one gives its cable as `zip` {a, b, at(t)} (mall.js). Use (E, or X on a controller) at either end, or while you are in the air right under it. It runs both ways.
// You can aim, fire, reload and swap while you ride. Jump, dodge, crouch or Use lets go, and your speed goes with you. Nothing solid is in the way of the ride, so it needs no collision.
const ZIP=(()=>{
 const TOP=13.5,ACC=17,GRIP=.34,REACH=2.2,END=2.3; // m/s, m/s², how far the handle hangs under the cable, from your feet to your fist, how close to an end you have to be
 const Z=()=>{const m=codeMap();return m&&m.zip||null};let len=0,lenOf=null,cool=-9;
 const length=z=>{if(lenOf!==z){lenOf=z;len=0;let p=z.at(0);for(let i=1;i<=40;i++){const q=z.at(i/40);len+=p.distanceTo(q);p=q}}return len};
 // where on the cable you could take hold, and which way you would go
 function spot(z){const p=P.p,ab=z.b.clone().sub(z.a),L=ab.x*ab.x+ab.z*ab.z,t=((p.x-z.a.x)*ab.x+(p.z-z.a.z)*ab.z)/L;
  for(const[e,d]of[[z.a,1],[z.b,-1]])if(Math.hypot(p.x-e.x,p.z-e.z)<END&&Math.abs(p.y-(e.y-GRIP-REACH))<1.3)return{t:d>0?Math.max(0,Math.min(.12,t)):Math.min(1,Math.max(.88,t)),d};
  if(P.ground||t<.04||t>.96)return null;const c=z.at(t),dy=p.y-(c.y-GRIP-REACH);if(Math.hypot(p.x-c.x,p.z-c.z)>1.5||dy<-1.1||dy>1)return null;
  const s=P.vel.length()>2?P.vel.x*ab.x+P.vel.y*ab.z:-Math.sin(yaw)*ab.x-Math.cos(yaw)*ab.z;return{t,d:s<0?-1:1}}
 const ride={label:'RIDE THE ZIP LINE',run(){const z=Z(),s=z&&spot(z);if(s)start(z,s)}},drop={label:'LET GO',run(){off(0)}};
 function target(){const z=Z();if(!z||!P.alive||P.kn||P.down||P.tased||P.caught||P.held||P.mantle||state!=='play')return null;if(P.zip)return P.zip.k>.5?drop:null;return T-cool>.25&&spot(z)?ride:null}
 function start(z,s){P.zip={z,t:s.t,d:s.d,sp:Math.max(3,Math.min(TOP,P.vel.length()*.6)),k:0,x:P.p.x,y:P.p.y,z0:P.p.z,n:0};
  P.slide=P.roll=0;P.crouch=P.low=false;P.queued=0;P.strike=null;P.press=P.wall=P.wallPress=null;P.chain=0;P.ground=false;P.vy=0;buzz('hzMove');beep(240,.16,'triangle',.12,620);beep(1300,.05,'square',.04,500)}
 // let go. up: how hard you push off
 function off(up){const q=P.zip;if(!q)return;P.zip=null;cool=T;const e=dirAt(q);P.vel.set(e.x*q.sp,e.z*q.sp);P.vy=up;P.ground=false;P.airRolled=false;P.jumpAt=T;P.noMantle=T+.12;P.landed=-9;beep(520,.1,'triangle',.07,240);buzz('hzMove')}
 const dirAt=q=>{const d=q.z.at(Math.min(1,q.t+.02)).sub(q.z.at(Math.max(0,q.t-.02)));d.y=0;return d.normalize().multiplyScalar(q.d)};
 function step(dt){const q=P.zip,L=length(q.z);q.k=Math.min(1,q.k+dt/.16);q.sp+=(TOP-q.sp)*(1-Math.exp(-ACC/TOP*2*dt));q.t+=q.d*q.sp*dt/L;lastYaw=yaw;
  if(P.rest>.6)P.st=Math.min(100,P.st+40*dt);if(P.st>=22.5)P.tired=false;if(P.hurtAt>4)P.hp=Math.min(duelOn()?duelHP():100,P.hp+15*dt);
  const end=q.d>0?q.t>=1:q.t<=0;q.t=Math.max(0,Math.min(1,q.t));const c=q.z.at(q.t),e=q.k*q.k*(3-2*q.k),y=c.y-GRIP-REACH;
  P.p.set(q.x+(c.x-q.x)*e,q.y+(y-q.y)*e,q.z0+(c.z-q.z0)*e);const v=dirAt(q);P.vel.set(v.x*q.sp,v.z*q.sp);P.vy=0;P.ground=false;P.anim=19;P.fy=P.p.y;
  q.n-=dt;if(q.n<=0&&typeof ac!=='undefined'&&ac){q.n=.07;const t=ac.currentTime;tone(sfxGain,300+q.sp*46+Math.random()*50,t,.09,'sawtooth',.012,240+q.sp*40);tone(sfxGain,2400+Math.random()*500,t,.04,'triangle',.012,1500)}
  if(end){P.zip=null;cool=T+.3;P.vel.multiplyScalar(.62);P.vy=0;P.noMantle=T+.1;beep(150,.1,'triangle',.1,80);buzz('hzMove')}}
 // ---- the handles: one waits at each end, and everyone who rides has one in his fist ----
 let H=null;const made=new Map();
 function handle(){const g=new THREE.Group(),m=c=>new THREE.MeshBasicMaterial({color:c}),K=(geo,c,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m(c));o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o)};
  K(new THREE.CylinderGeometry(.085,.085,.07,12),0xffc23a,0,.06,-.11,0,Math.PI/2);K(new THREE.CylinderGeometry(.085,.085,.07,12),0xffc23a,0,.06,.11,0,Math.PI/2);K(new THREE.BoxGeometry(.05,.13,.36),0x3a2a52,.05,.03,0);K(new THREE.BoxGeometry(.05,.13,.36),0x3a2a52,-.05,.03,0);K(new THREE.BoxGeometry(.035,.3,.035),0x3a2a52,0,-.16,0);K(new THREE.CylinderGeometry(.034,.034,.42,8),0xff6fb0,0,-GRIP,0,0,Math.PI/2);scene.add(g);return g}
 const put=(g,z,t)=>{const c=z.at(t),d=z.b.clone().sub(z.a);g.position.copy(c);g.rotation.y=Math.atan2(d.x,d.z);g.visible=true};
 function draw(){const z=Z();if(H)for(const g of H)g.visible=false;for(const g of made.values())g.visible=false;if(!z)return;if(!H)H=[handle(),handle()];put(H[0],z,.012);put(H[1],z,.988);
  const ab=z.b.clone().sub(z.a),L=ab.x*ab.x+ab.z*ab.z,one=(id,p)=>{let g=made.get(id);if(!g)made.set(id,g=handle());put(g,z,Math.max(0,Math.min(1,((p.x-z.a.x)*ab.x+(p.z-z.a.z)*ab.z)/L)))};
  if(P.zip&&P.alive)one('me',P.p);if(net.mates)for(const[id,m]of net.mates)if(m.alive&&!m.gone&&m.a&&m.a[0]===19)one(id,m.p)}
 const msg=()=>{const t=target();return t&&t===ride&&USE.target===t&&!overlay?USE.hint(t)+' TO '+t.label:''};
 return{target,step,off,draw,msg,get on(){return !!P.zip}}})();
