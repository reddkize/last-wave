// HUD "D3": floating translucent numbers, red/teal glitch ghost, halftone, square minimap drawn from the map's own collision blocks.
// Cost: the map layer is painted once per map; the minimap redraws 30 times a second (one drawImage + a few dots); text is only touched when it changes.
const H2=(()=>{
const $=id=>document.getElementById(id),hud_=$('hud');
const mk=(tag,id,cls,html)=>{const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
// ---- build the elements once
const mmw=mk('div','mmw'),mm=mk('canvas','mm');mm.width=mm.height=312;mmw.append(mm,mk('span','mmN','px','N'));
const wv=mk('div','wv','',`<span class="px dim" id="wvl">WAVE</span><span class="g" id="wvn" data-t="01">01</span><span class="wvs"><span class="px dim">KILLS</span><span class="px r" id="wvk">0</span><span class="px dim">TIME</span><span class="px r" id="wvt">0:00</span><span class="px dim">SCORE</span><span class="px r am" id="wvs">0</span></span>`);
const hw=mk('div','hpw','',`<span class="px red">HEALTH</span><span class="g" id="hpn" data-t="100">100</span><span class="hpr"><span class="hpb"><b id="hpd"></b></span><span class="px dim sl">STAMINA</span><span class="stl"><b id="stb"></b></span></span>`);
const aw=mk('div','amw','',`<span class="px dim" id="amL"></span><span class="amrow"><span class="g" id="amn" data-t="0">0</span><span id="amz"></span></span><span class="amd" id="amd"></span>`);
const mt=mk('div','mates');hud_.append(mmw,wv,hw,aw,mt);
const ms=$('myshield');if(ms)hw.appendChild(ms);
for(const id of['bars','ammo'])$(id).style.display='none';
const hp=$('hpn'),hd=$('hpd'),stb=$('stb'),amn=$('amn'),amz=$('amz'),amd=$('amd'),amL=$('amL'),wvn=$('wvn');
const cache={};const txt=(e,k,v)=>{if(cache[k]!==v){cache[k]=v;e.textContent=v;if(e.dataset&&'t'in e.dataset)e.dataset.t=v}};
// ---- map layer
let off=null,ox=0,oz=0,key='';const PM=5.1,W=52,CS=312,pad=30;
function buildMap(){const S=solids;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const b of S){x0=Math.min(x0,b.x0);x1=Math.max(x1,b.x1);z0=Math.min(z0,b.z0);z1=Math.max(z1,b.z1)}
 if(!S.length){x0=-42;x1=42;z0=-41;z1=41}ox=x0-pad;oz=z0-pad;const w=Math.ceil((x1-x0+2*pad)*PM),h=Math.ceil((z1-z0+2*pad)*PM);
 off=document.createElement('canvas');off.width=w;off.height=h;const c=off.getContext('2d');
 const info=b=>({h:b.y1<.05&&b.y0<-.5?.1:b.y1-b.y0,a:(b.x1-b.x0)*(b.z1-b.z0)}),R=b=>c.fillRect((b.x0-ox)*PM,(b.z0-oz)*PM,(b.x1-b.x0)*PM,(b.z1-b.z0)*PM);
 const sorted=S.slice().sort((a,b)=>a.y1-b.y1);
 c.fillStyle='rgba(255,241,208,.10)';for(const b of sorted){const i=info(b);if(i.h<.6&&i.a>8)R(b)}                     // floors and upper levels
 c.fillStyle='rgba(176,168,150,.78)';for(const b of sorted){const i=info(b);if(i.h>=.4&&i.h<2.1&&!(i.h<.6&&i.a>8))R(b)}  // cover
 c.fillStyle='rgba(236,228,208,.97)';for(const b of sorted){const i=info(b);if(i.h>=2.1)R(b)}                              // walls
 key=mapId+':'+S.length}
const blip=(c,x,z)=>{c.fillStyle='#fff';c.strokeStyle='#ff4438';c.lineWidth=4;c.beginPath();c.arc(x,z,10,0,6.3);c.fill();c.stroke()};
let last=0;
function minimap(){const t=performance.now();if(t-last<33)return;last=t;if(!off||key!==mapId+':'+solids.length)buildMap();
 const c=mm.getContext('2d'),px=P.p.x,pz=P.p.z;c.globalCompositeOperation='source-over';c.clearRect(0,0,CS,CS);c.fillStyle='rgba(14,10,7,.55)';c.fillRect(0,0,CS,CS);
 const rot=cfg.mmRot!==0,fx0=-Math.sin(yaw),fz0=-Math.cos(yaw);c.save();if(rot){c.translate(CS/2,CS/2);c.rotate(-Math.atan2(fx0,-fz0));c.translate(-CS/2,-CS/2)}
 {const N=mmw.lastChild,th=rot?-Math.atan2(fx0,-fz0):0;if(rot){N.style.left=50+54*Math.sin(th)+'%';N.style.top=50-54*Math.cos(th)+'%';N.style.transform='translate(-50%,-50%)'}else{N.style.left='';N.style.top='';N.style.transform=''}} // the N follows north around the rim // forward is up unless the map is locked
 c.drawImage(off,(px-ox)*PM-CS/2,(pz-oz)*PM-CS/2,CS,CS,0,0,CS,CS);
 const X=x=>(x-px)*PM+CS/2,Z=z=>(z-pz)*PM+CS/2,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 c.fillStyle='rgba(255,241,208,.13)';c.beginPath();c.moveTo(CS/2,CS/2);const a0=Math.atan2(fz,fx);c.arc(CS/2,CS/2,CS*.46,a0-.55,a0+.55);c.closePath();c.fill();
 for(const f of foes){if(!(f.hp>0))continue;const p=f.g.position,x=X(p.x),z=Z(p.z);if(x<4||z<4||x>CS-4||z>CS-4)continue;
  if(f.boss){c.strokeStyle='#ffc23a';c.lineWidth=3;c.beginPath();c.arc(x,z,12,0,6.3);c.stroke();c.fillStyle='#ffc23a';c.beginPath();c.arc(x,z,6,0,6.3);c.fill()}
  else if(f.hench){c.fillStyle='#d8892e';c.beginPath();c.arc(x,z,7,0,6.3);c.fill();c.strokeStyle='#14110f';c.lineWidth=2;c.stroke()}
  else{c.fillStyle='#e0503c';c.beginPath();c.arc(x,z,5,0,6.3);c.fill()}if(PING.flashing(f)&&PING.blink())blip(c,x,z)}
 for(const m of net.mates.values()){if(!m.p||(m.alive===false&&!m.kn))continue;const x=X(m.p.x),z=Z(m.p.z);if(x<4||z<4||x>CS-4||z>CS-4)continue;if(m.kn){const q=Math.sin(performance.now()/180)*2;c.strokeStyle='#e0a030';c.lineWidth=4;c.beginPath();c.moveTo(x-6-q,z);c.lineTo(x+6+q,z);c.moveTo(x,z-6-q);c.lineTo(x,z+6+q);c.stroke();continue}c.fillStyle=m.foe?'#ff4438':'#3fb0a8';c.beginPath();c.arc(x,z,m.foe?6:5,0,6.3);c.fill();if(PING.flashing(m)&&PING.blink())blip(c,x,z)} // an enemy's dot flashes while he shoots, anybody's while he is pinged
 for(const q of PING.pins.values()){let x=X(q.p.x),z=Z(q.p.z);const dx=x-CS/2,dz=z-CS/2,L=Math.hypot(dx,dz),K=CS*.40;if(L>K){x=CS/2+dx/L*K;z=CS/2+dz/L*K}c.fillStyle=q.c;c.strokeStyle='#14110f';c.lineWidth=3;c.beginPath();c.moveTo(x,z-11);c.lineTo(x+8,z);c.lineTo(x,z+11);c.lineTo(x-8,z);c.closePath();c.stroke();c.fill()}
 c.restore();c.save();c.translate(CS/2,CS/2);c.rotate(rot?0:Math.atan2(fx,-fz));c.fillStyle='#fff1d0';c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-11);c.lineTo(8,10);c.lineTo(0,6);c.lineTo(-8,10);c.closePath();c.stroke();c.fill();c.restore();
 c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(CS/2,CS/2,CS*.30,CS/2,CS/2,CS*.5);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,CS,CS)}
// ---- teammates (co-op with revive): a small copy of the health block for each teammate, stacked above mine
const rows={};let rowKey='';
function mateHud(){const on=state==='play'&&net.match&&net.mode==='coop'&&!duelOn(),me_=myself()?.peer,ids=on?(net.party||[]).filter(id=>id!==me_&&net.mates.get(id)&&!net.mates.get(id).gone):[],k=ids.join();
 if(k!==rowKey){rowKey=k;mt.innerHTML='';for(const q in rows)delete rows[q];ids.forEach((id,i)=>{const e=mk('div',null,'mrow',`<span class="px mn"></span><span class="g mh" data-t="100">100</span><span class="mb"><b></b></span>`);e.style.bottom='calc('+(i*66)+'*var(--u))';mt.append(e);rows[id]={e,n:e.children[0],h:e.children[1],b:e.children[2].firstChild}})}
 for(const id of ids){const r=rows[id],m=net.mates.get(id),kn=!!m.kn,hv=kn?0:Math.max(0,Math.min(100,Math.ceil(m.H===undefined?100:m.H))),nm=pname(id)+(BB.on&&!kn&&m.SH>0?' '+'\u25C6'.repeat(BB.bars(m.SH,BB_SHIELD,2)):''),q=id+':';
  if(cache[q+'n']!==nm){cache[q+'n']=nm;r.n.textContent=nm}
  const t=kn?'DOWN':String(hv);if(cache[q+'h']!==t){cache[q+'h']=t;r.h.textContent=t;r.h.dataset.t=t}
  const w=Math.round(hv/4)*4;if(cache[q+'b']!==w){cache[q+'b']=w;r.b.style.width=w+'%'}
  r.e.classList.toggle('kn',kn);r.e.classList.toggle('low',!kn&&hv<30)}}
function flash(id){const e=id===myself()?.peer?hw.querySelector('.hpb'):rows[id]&&rows[id].b.parentNode;if(!e)return;e.classList.remove('rez');void e.offsetWidth;e.classList.add('rez');e.addEventListener('animationend',()=>e.classList.remove('rez'),{once:true})}
// ---- numbers
const two=n=>String(n).padStart(2,'0');
function update(){const play=state==='play';if(state==='menu')return;
 const dl=duelOn(),ff=ffaOn();
 const hpv=dl?P.hp/duelHP()*100:P.hp,one=dl&&duelHP()<2;hw.classList.toggle('low',(one?hpv:P.hp)<30);
 txt(hp,'hp',String(Math.max(0,Math.ceil(one?hpv:P.hp)))); // One in the Chamber: one health is shown as 100
 const q=Math.round(Math.max(0,Math.min(100,hpv))/4)*4;if(cache.hq!==q){cache.hq=q;hd.style.width=q+'%'}
 const s=Math.round(P.st);if(cache.st!==s||cache.tr!==P.tired){cache.st=s;cache.tr=P.tired;stb.style.width=s+'%';stb.style.background=P.tired?'#d07a3a':'#fff1d0'}
 const solo=!ff&&!dl&&!RANGE.on;wv.style.display=solo?'':'none';
 const pk=PARK.on();if(cache.pk!==pk){cache.pk=pk;cache.bb=undefined;if(pk){const d=wv.querySelectorAll('.dim');d[0].textContent='SPEED';d[1].textContent='BEST';d[2].textContent='RUN';d[3].textContent='HOPS'}else wv.querySelectorAll('.dim')[2].textContent='TIME'}
 if(pk){txt(wvn,'wv',two(Math.round(PARK.speed())));txt($('wvk'),'k',PARK.top.toFixed(1));const t=PARK.run;txt($('wvt'),'t',Math.floor(t/60)+':'+(t%60<10?'0':'')+(t%60).toFixed(1));txt($('wvs'),'s',String(P.chain))}
 else if(solo){const bb=BB.on;if(cache.bb!==bb){cache.bb=bb;const d=wv.querySelectorAll('.dim');d[0].textContent=bb?'ROUND':'WAVE';d[1].textContent=bb?'YOU':'KILLS';d[3].textContent=bb?'BOSSES':'SCORE'}txt(wvn,'wv',two(wave||1));txt($('wvk'),'k',bb?BB.w+' / 3':String(kills));const t=Math.floor(matchTime);txt($('wvt'),'t',Math.floor(t/60)+':'+two(t%60));txt($('wvs'),'s',bb?BB.l+' / 3':fmt(score(kills,matchTime)))}
 // ammo
 const w=WEAPONS[P.weapon],kn=P.weapon===KNIFE,L=carried();
 const lh=L.map((g,i)=>`<span class="${g===P.weapon?'on':''}${g===ROCKET?' gg':''}">${g===P.weapon?'&#9654; ':''}${i+1} ${WEAPONS[g].name}</span>`).join('')+`<span class="${kn?'on':''}">${kn?'&#9654; ':''}F KNIFE</span>`;
 if(cache.lh!==lh){cache.lh=lh;amL.innerHTML=lh}
 {const gs=typeof gigShining==='function'&&gigShining();if(cache.gs!==gs){cache.gs=gs;aw.classList.toggle('gigs',gs)}}
 const rl=!kn&&w.size&&P.reload,big=kn||!w.size?'–':rl&&!w.each?'···':String(P.mag[P.weapon]);
 txt(amn,'am',big);amn.classList.toggle('rl',!!rl);
 txt(amz,'az',kn||!w.size?'':(rl&&!w.each?'RELOADING':'/'+msize(P.weapon)));amz.className=rl&&!w.each?'px':'';
 const n=kn||!w.size?0:Math.min(40,msize(P.weapon)),m=kn||!w.size?0:rl&&!w.each?0:Math.min(P.mag[P.weapon],n),dk=n+':'+m;
 if(cache.dk!==dk){cache.dk=dk;let h='';for(let i=0;i<n;i++)h+=i<m?'<i></i>':'<i class="o"></i>';amd.innerHTML=h}
 mateHud();minimap()}
const prev=hud;hud=function(dt){prev(dt);update()};
return{update,flash}})();
