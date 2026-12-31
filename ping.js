// ---------- pings ----------
// Point the crosshair, press the button you gave it (Settings > Controls; it starts with none). A pin in your lobby colour stays there for 5 seconds.
// Teammates see it (Team Deathmatch, co-op, Survival, Boss Battle, Parkour); with no team, only you do. Land it on a player, raider or boss and his dot stays solid and larger on the minimap for 3 seconds.
const PING=(()=>{const LIFE=5,FLASH=3000,GAP=.35,pins=new Map(),seen={},tex={},api={out:null,LIFE,FLASH,pins};let seq=0,at=-9,match=-1;
 const hex=slot=>'#'+(SCARF[slot%SCARF.length]||0xffffff).toString(16).padStart(6,'0');
 function face(p,d){const g=p.cv.getContext('2d'),c=p.c;g.clearRect(0,0,128,160);g.lineJoin='round';const dia=(r,y)=>{g.beginPath();g.moveTo(64,y-r);g.lineTo(64+r*.78,y);g.lineTo(64,y+r);g.lineTo(64-r*.78,y);g.closePath()};
  dia(44,54);g.lineWidth=14;g.strokeStyle='rgba(8,5,4,.85)';g.stroke();g.fillStyle='rgba(8,5,4,.45)';g.fill();dia(44,54);g.lineWidth=8;g.strokeStyle=c;g.stroke();dia(17,54);g.fillStyle=c;g.fill();
  g.font="700 26px 'Press Start 2P',monospace";g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='rgba(8,5,4,.9)';g.strokeText(d+'m',64,132);g.fillStyle='#fff1d0';g.fillText(d+'m',64,132);p.tex.needsUpdate=true;p.d=d}
 function show(id,slot,x,y,z,who){let p=pins.get(id);if(!p){const cv=document.createElement('canvas');cv.width=128;cv.height=160;const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false}));sp.renderOrder=21;sp.center.set(.5,.32);scene.add(sp);pins.set(id,p={cv,tex,sp})}
  p.c=hex(slot);p.p=new THREE.Vector3(x,y,z);p.sp.position.copy(p.p);p.t=LIFE;p.d=-1;const f=who&&(net.mates.get(who)||foes.find(f=>'f'+f.id===who));if(f)f.flashT=performance.now()+FLASH;
  beep(f?1500:1050,.07,'triangle',.07,f?1900:1300);setTimeout(()=>beep(f?1900:1400,.09,'triangle',.07,f?2300:1700),80)}
 // what the crosshair is on: a wall or the floor, or a player, raider or boss in front of it
 function send_(){if(T-at<GAP)return;const d=V();cam.getWorldDirection(d);const o=cam.position.clone();o.addScaledVector(d,Math.max(0,V().subVectors(P.p,o).dot(d)));let t=rayWorld(o,d,250),who='';
  const test=(p,w,h,id)=>{const r=rayBox(o,d,{x0:p.x-w,x1:p.x+w,y0:p.y,y1:p.y+h,z0:p.z-w,z1:p.z+w},t);if(r<t){t=r;who=id}};
  for(const[id,m]of net.mates)if((m.alive||m.kn)&&!m.gone)test(m.p,.6,2.3,id);for(const f of foes)if(f.hp>0)test(f.p||f.g.position,f.boss?.9:.6,f.boss?2.7:2.2,'f'+f.id);
  if(t>=249)return beep(240,.06,'triangle',.04,180);at=T;const q=o.addScaledVector(d,Math.max(0,t-.05)),r=v=>Math.round(v*100)/100;seq++;api.out=[seq,r(q.x),r(q.y),r(q.z),who,net.match];show('me',Math.max(0,(net.party||[]).indexOf(myself()?.peer)),q.x,q.y,q.z,who);sendT=0}
 function read(id,m,e){if(!Array.isArray(e)||e[5]!==net.match||!(e[0]>(seen[id]||0)))return;seen[id]=e[0];if(m.foe||![1,2,3].every(i=>Number.isFinite(+e[i])))return;show(id,m.slot,+e[1],+e[2],+e[3],typeof e[4]==='string'?e[4]:'')}
 function clear(){for(const p of pins.values()){scene.remove(p.sp);p.tex.dispose();p.sp.material.dispose()}pins.clear();for(const k in seen)delete seen[k];api.out=null;seq=0}
 function step(dt){if(net.match!==match){match=net.match;clear()}for(const[id,p]of pins){p.t-=dt;if(p.t<=0||state!=='play'){scene.remove(p.sp);p.tex.dispose();p.sp.material.dispose();pins.delete(id);continue}
  const d=Math.round(P.p.distanceTo(p.p));if(d!==p.d)face(p,d);const k=.052*(Math.tan(cam.fov*Math.PI/360)/.72)*(1+.7*Math.max(0,1-(LIFE-p.t)/.18));p.sp.scale.set(k,k*1.25,1);p.sp.visible=!KC.on;p.sp.material.opacity=Math.min(1,p.t/.4)}}
 // minimap: an enemy who shoots flashes for exactly as long as he shoots: every round lasts until the next one is due (a slow gun gives one short blink)
 function shot(f,gun){if(!f)return;const t=performance.now(),w=WEAPONS[gun];if(!(f.fireT>t))f.fire0=t;f.fireT=t+(w&&w.rate<.2?w.rate*1000+60:170)}
 // 'solid' pinged, 'on' and 'off' the two halves of a flash, '' an ordinary dot
 const dotOf=f=>{const t=performance.now();return f.flashT>t?'solid':f.foe!==false&&f.fireT>t?Math.floor((t-f.fire0)/60)%2?'off':'on':''};
 return Object.assign(api,{send:send_,read,step,clear,shot,dotOf})})();
