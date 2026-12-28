// ---------- boss entrances: a themed name card for the five seconds of the song, plus a burst where he lands ----------
const INTRO=[
 {cls:'i0',colors:[0xc8955a,0xf0d9a8],move:'dust'},{cls:'i1',colors:[0x2f6bff,0xff3030],move:'siren'},{cls:'i2',colors:[0xff7ac8,0xffd1ec],move:'float'},{cls:'i3',colors:[0x9a9a9a,0xff6a20],move:'exhaust'},
 {cls:'i4',colors:[0x6bff8a,0x8fe8ff],move:'pixels'},{cls:'i5',colors:[0xa070ff,0x8fe8ff],move:'spiral'},{cls:'i6',colors:[0x58e08a,0xffb347],move:'spores'},{cls:'i7',colors:[0xffcf3a,0xfff0a0],move:'coins'},{cls:'i8',colors:[0xb04cff,0xff4fd8],move:'spiral'}];
const introEl=document.createElement('div');introEl.id='intro';document.getElementById('hud').appendChild(introEl);
const waveEl=document.createElement('div');waveEl.id='wave';waveEl.innerHTML='<b></b>';document.getElementById('hud').appendChild(waveEl);
// ---------- big titles: the words always span the middle third of the screen, whatever their length and the window size ----------
// Measured on a hidden twin that does not animate. The card ends above the crosshair whenever it can
const probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;opacity:0;white-space:nowrap;transition:none';document.getElementById('hud').appendChild(probe);
function fitTitle(el){const b=el.querySelector('b');if(!b)return;probe.innerHTML='';const t=b.cloneNode(true);probe.id=el.id;probe.className=el.className.replace(/\bon\b/,'');probe.style.fontSize='100px';probe.appendChild(t);
 const c=getComputedStyle(t),w=t.offsetWidth+Math.min(0,parseFloat(c.marginRight)||0)-(parseFloat(c.paddingLeft)||0)*2;probe.id='';probe.className='';probe.innerHTML='';if(!w)return;
 const size=innerWidth/3/w*100,high=size*1.1+(el.querySelector('small')?Math.min(30,Math.max(14,size*.17))*1.2:0),H=innerHeight;el.style.fontSize=size.toFixed(2)+'px';el.style.top=Math.max(H*.1,Math.min(H*.27,H*.455-high)).toFixed(0)+'px'}
const refit=()=>{for(const e of[introEl,waveEl])if(e.classList.contains('on'))fitTitle(e)};
addEventListener('resize',refit);if(document.fonts){document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',refit);
 // the lettering is fetched while you are still in the menu, so no card appears in a stand-in font
 for(const f of['Rye','Black Ops One','Pacifico','Metal Mania','Press Start 2P','Cinzel Decorative','Shrikhand','Bungee Shade'])document.fonts.load(`40px "${f}"`).catch(()=>{})}
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
let waveText='';
function waveTitle(text){if(text===waveText)return;waveText=text;if(!text){waveEl.className='';return}
 introEl.className='';waveEl.className='';waveEl.querySelector('b').textContent=text;fitTitle(waveEl);void waveEl.offsetWidth;waveEl.className='on'}
const octGeo=new THREE.OctahedronGeometry(1),cubeGeo=new THREE.BoxGeometry(1.4,1.4,1.4),coinGeo=new THREE.CylinderGeometry(1,1,.2,24);
// a real gold coin: bright gold face, darker rim ring, raised inner ring and a dollar sign
let coinM=null;function coinMat(){if(coinM)return coinM;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const gr=g.createRadialGradient(46,42,6,64,64,64);gr.addColorStop(0,'#fff2a0');gr.addColorStop(.55,'#f2b81c');gr.addColorStop(1,'#b87a10');g.fillStyle=gr;g.fillRect(0,0,128,128);
 g.lineWidth=7;g.strokeStyle='#8a5a0a';g.beginPath();g.arc(64,64,58,0,6.283);g.stroke();g.lineWidth=3;g.strokeStyle='#ffe27a';g.beginPath();g.arc(64,64,46,0,6.283);g.stroke();
 g.font='bold 64px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#8a5a0a';g.fillText('$',66,70);g.fillStyle='#ffe27a';g.fillText('$',63,67);
 const t=new THREE.CanvasTexture(c);coinM=new THREE.MeshBasicMaterial({map:t});return coinM}
// the shaman's mushroom: domed spotted cap on a short stem, one geometry shared by every copy
const shroomGeo=(()=>{const pos=[],col=[],add=(g,c,m)=>{if(g.index)g=g.toNonIndexed();g.applyMatrix4(m);const a=g.attributes.position;for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));col.push(c,c,c)}},M=()=>new THREE.Matrix4();
 add(new THREE.SphereGeometry(1,8,4,0,6.2832,0,1.5708),.72,M().makeScale(1,.82,1));
 add(new THREE.CircleGeometry(1,8),.45,M().makeRotationX(1.5708));
 add(new THREE.CylinderGeometry(.3,.44,.95,6),.95,M().makeTranslation(0,-.46,0));
 for(const[x,y,z]of[[0,.84,0],[.66,.55,.2],[-.5,.6,.45],[-.25,.55,-.66],[.35,.5,-.65],[.1,.5,.72],[-.72,.48,-.2]])add(new THREE.OctahedronGeometry(.17),1,M().makeTranslation(x,y,z));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g})();
// a set of particles for one effect. Entrances have one set; deaths have their own, so a new boss never cuts one short
const moteSet=n=>[...Array(n)].map(()=>{const m=new THREE.Mesh(octGeo,new THREE.MeshBasicMaterial({transparent:true,opacity:.92}));m.visible=false;scene.add(m);return m});
const motes=moteSet(28),deaths=[moteSet(28),moteSet(28)].map(set=>({set,fx:null})),healSet=moteSet(16);
let spawnFx=null,healing=null,introTimer=0,deathAt=0;
const jackSet=moteSet(28);let jackFx=null;
// Eugene's effect: little pieces of HTML, a fresh random handful in green every time
const TAGS=['<div>','</div>','<p>','</p>','<html>','</html>','<body>','<br/>','<span>','<a href>','<h1>','</h1>','<img/>','&nbsp;','<!-- -->','<td>','<ul>','<li>','class=""','id="e"','{ }','<head>','<script>','<b>','</b>','&lt;','<nav>','<hr>','<tr>','<em>','</a>','<i>'],GREENS=['#6bff8a','#2fd45a','#9dffb4','#1faa44','#caffd6'],textGeo=new THREE.PlaneGeometry(1,.3);
function htmlMat(m){let u=m.userData;if(!u.plain)u.plain=m.material;if(!u.cv){const c=document.createElement('canvas');c.width=256;c.height=77;u.cv=c;u.tex=new THREE.CanvasTexture(c);u.txt=new THREE.MeshBasicMaterial({map:u.tex,transparent:true,depthWrite:false,side:THREE.DoubleSide})}
 const g=u.cv.getContext('2d');g.clearRect(0,0,256,77);g.font='bold 46px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#0b2a12';
 const s=TAGS[Math.random()*TAGS.length|0];g.strokeText(s,128,40);g.fillStyle=GREENS[Math.random()*GREENS.length|0];g.fillText(s,128,40);u.tex.needsUpdate=true;return u.txt}
function dressMotes(set,D){const shroom=D.move==='spores',html=D.move==='pixels',coin=D.move==='coins';set.forEach((m,i)=>{const u=m.userData;if(!u.plain)u.plain=m.material;if(html)m.material=htmlMat(m);else if(coin)m.material=coinMat();else m.material=u.plain;u.html=html;
 if(!coin){m.material.vertexColors=shroom;m.material.needsUpdate=true;if(!html)m.material.color.setHex(D.colors[i%2])}
 m.geometry=shroom?shroomGeo:html?textGeo:D.move==='coins'?coinGeo:octGeo;m.visible=false})}
// lava lamp: slow blobs that swell, stretch, drift and change colour as they rise off him
function lava(m,i,n,t,at,life){const lag=i/n*life*.45,u=(t-lag)/(life-lag);if(u<=0||u>=1){m.visible=false;return}
 const seed=i*2.399,r=.42+u*.75+Math.sin(t*2.1+seed)*.22,a=seed+t*.55+Math.sin(t*1.3+i)*.4,swell=Math.sin(Math.min(1,u*1.15)*Math.PI),wob=Math.sin(t*4.2+seed)*.24;
 m.visible=true;m.position.set(at.x+Math.cos(a)*r,at.y+.15+((i*7)%n)/n*1.1+u*1.7+Math.sin(t*2.6+seed)*.1,at.z+Math.sin(a)*r);
 const s=(.07+.055*((i*5)%4)/3)*(.35+.65*swell)*(u>.8?(1-u)*5:1);m.scale.set(s*(1-wob*.6),s*(1+wob),s*(1-wob*.6));
 m.rotation.set(Math.sin(t*1.7+i)*.35,t*.9+i,Math.cos(t*1.4+i)*.35);
 m.material.color.setHSL((i%3===0?.83:.36)+Math.sin(t*2.4+seed)*.14,.95,.62)}
function showIntro(f){voiceSpawn(f);f.introUntil=performance.now()+4300;const D=INTRO[f.kind];hideIntro();void introEl.offsetWidth; // restarts the CSS animation
 introEl.innerHTML=`${f.kind===8?'<small>CHIEF</small>':f.evolved?'<small>EVOLVED</small>':''}<b></b>`;introEl.querySelector('b').textContent=BOSSES[f.kind].name;introEl.className=D.cls;fitTitle(introEl);void introEl.offsetWidth;introEl.className=D.cls+' on';
 introTimer=5;spawnFx={t:0,kind:D.move,at:f.p.clone()};dressMotes(motes,D)}
// the same burst again where he falls; it follows the body down
function deathFx(f){const D=INTRO[f.kind],slot=deaths[deathAt++%deaths.length];dressMotes(slot.set,D);slot.fx={t:0,kind:D.move,at:f.p}}
// DeBandit: a shower of coins where he turns Jacked Ya, and a stream of coins from you to him for every steal
const flowCoins=[...Array(24)].map(()=>{const m=new THREE.Mesh(coinGeo,coinMat());m.visible=false;m.scale.setScalar(.13);scene.add(m);return m}),flows=[];
function jackBurst(f){dressMotes(jackSet,INTRO[7]);jackFx={t:0,kind:'coins',at:f.p}}
function coinFlow(a,b){for(let i=0;i<6;i++){const m=flowCoins.find(m=>!m.userData.on);if(!m)break;m.userData.on=true;flows.push({m,t:-i*.06,a:a.clone(),b:b.clone(),h:.5+Math.random()*.9,s:(Math.random()-.5)*.8})}}
function flowStep(dt){for(let i=flows.length-1;i>=0;i--){const c=flows[i];c.t+=dt;const u=c.t/.55,m=c.m;if(u<0)continue;if(u>=1){m.visible=false;m.userData.on=false;flows.splice(i,1);continue}
 m.visible=true;m.position.set(c.a.x+(c.b.x-c.a.x)*u+c.s*Math.sin(u*Math.PI),c.a.y+(c.b.y-c.a.y)*u+Math.sin(u*Math.PI)*c.h,c.a.z+(c.b.z-c.a.z)*u);m.rotation.set(c.t*14,c.t*9,0);m.scale.setScalar(.13*(1-u*u*.6))}}
// a number that rises from a boss and fades
function floatTxt(f,txt){const v=V().set(f.p.x,f.p.y+2.4,f.p.z).project(cam);if(v.z>1)return;const e=document.createElement('div');e.className='jf';e.textContent=txt;e.style.left=((v.x*.5+.5)*innerWidth)+'px';e.style.top=((-v.y*.5+.5)*innerHeight)+'px';document.getElementById('hud').appendChild(e);setTimeout(()=>e.remove(),1000)}
// the boss bar: waits for the name card to clear, then fades in under the boss's own lettering; gold and flashing while DeBandit steals
function bossBarStyle(id,nid,f){const el=document.getElementById(id);if(!f||f.duel){el.dataset.k='';el.style.opacity=1;el.classList.remove('jk','jt');return}
 el.dataset.k=f.kind;el.style.opacity=f.introUntil&&performance.now()<f.introUntil?0:1;el.classList.toggle('jk',!!f.jk);el.classList.toggle('jt',(f.jkPulse||0)>0);
 const n=document.getElementById(nid),parts=n.textContent.split(' · '),len=parts[0].length;if(parts[1]){n.textContent='';n.append(parts[0]);const sm=document.createElement('small');sm.textContent=parts.slice(1).join(' · ');sm.style.cssText='display:block;font:800 12px system-ui,sans-serif;letter-spacing:.22em;color:#ffd54a;text-shadow:0 1px 3px #000;filter:none;margin-top:1px';n.append(sm)}n.style.fontSize=Math.round((len<=12?26:len<=17?22:len<=24?18:15)*({4:.7,5:.85,7:.8}[f.kind]||1))+'px'}
function shroomHeal(f){dressMotes(healSet,INTRO[SHAMAN]);healing={t:0,at:f.p}}
function hideIntro(){introEl.className='';introTimer=0;spawnFx=null;for(const m of motes)m.visible=false}
function clearFx(){healing=null;jackFx=null;flows.length=0;for(const m of flowCoins){m.visible=false;m.userData.on=false}for(const m of jackSet)m.visible=false;for(const d of deaths)d.fx=null;for(const m of [healSet,...deaths.map(d=>d.set)].flat())m.visible=false}
// one frame of an effect; false once it is over
function playFx(set,x,dt){x.t+=dt;const k=x.t/2.2;
 if(x.kind==='spores'){set.forEach((m,i)=>lava(m,i,set.length,x.t,x.at,2.6));return x.t<2.6}
 if(k>=1){for(const m of set)m.visible=false;return false}
 set.forEach((m,i)=>{const n=i/28,a=n*6.283,t=x.t;let r=.6,y=1,s=.09;
  if(x.kind==='dust'){r=.3+k*2.6;y=.15+Math.sin(n*40)*.1+k*.5;s=.14}
  else if(x.kind==='siren'){r=1.1;y=.2+(i%4)*.55;m.visible=Math.floor(t*6+i%2)%2===0;s=.12}
  else if(x.kind==='float'){r=.7+.3*Math.sin(a*3);y=(n*2+t*.8)%2.6;s=.1}
  else if(x.kind==='exhaust'){r=.2+k*1.8*(.4+n);y=.3+t*(.3+(i%5)*.25);s=.08+k*.16}
  else if(x.kind==='pixels'){r=1;y=Math.floor(((n*3+t*1.4)%3)*4)/4;s=.07}
  else if(x.kind==='spiral'){r=1.3-k;y=n*2.8;s=.08}
  else{r=.3+n*1.4;y=Math.max(.12,3.4-t*(2+n*1.5)+Math.abs(Math.sin(t*6+i))*.25);s=.17}
  const spin=x.kind==='spiral'?t*7:x.kind==='siren'?t*3:t*.8;
  if(x.kind!=='siren')m.visible=true;m.position.set(x.at.x+Math.cos(a*(x.kind==='spiral'?3:1)+spin)*r,x.at.y+y,x.at.z+Math.sin(a*(x.kind==='spiral'?3:1)+spin)*r);
  m.scale.setScalar(s*(m.userData.html?6.5:1)*(1-k*k));m.rotation.set(t*3+i,t*2,0);if(m.userData.html)m.quaternion.copy(cam.quaternion)});return true}
function stepIntro(dt){if(introTimer>0){introTimer-=dt;if(introTimer<=0)introEl.className=''}
 if(spawnFx&&!playFx(motes,spawnFx,dt))spawnFx=null;
 for(const d of deaths)if(d.fx&&!playFx(d.set,d.fx,dt))d.fx=null;
 if(jackFx&&!playFx(jackSet,jackFx,dt))jackFx=null;flowStep(dt);
 if(healing){healing.t+=dt;healSet.forEach((m,i)=>lava(m,i,healSet.length,healing.t,healing.at,2));if(healing.t>=2)healing=null}}
