// The menu stage: a second small 3D view that sits behind the menu card and shows rotating characters.
// Main menu: the character you played last. Select Character: all of them in a row. Lobby: everyone in the lobby.
// It has its own scene and renderer, and only draws while a menu that wants it is open, so the game itself is never slowed.
const STAGE=(()=>{
 let R,sc,cam,cv,pad,labels,raf=0,items=[],key='',mode='',t0=0,last=0,W=0,H=0;
 const ring=(c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.52,.6,48),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.02;return m};
 function init(){if(R)return true;
  try{cv=document.createElement('canvas');cv.id='stage';R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});}catch(e){R=null;return false}
  R.setClearColor(0,0);
  sc=new THREE.Scene();cam=new THREE.PerspectiveCamera(28,1,.1,60);
  sc.add(new THREE.HemisphereLight(0xffe2c0,0x241810,.95));
  const key_=new THREE.DirectionalLight(0xfff0dc,1.15);key_.position.set(-3,5,6);sc.add(key_);
  const rim=new THREE.DirectionalLight(0xff8a44,.9);rim.position.set(4,3,-5);sc.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(40,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0}));floor.rotation.x=-Math.PI/2;sc.add(floor);
  pad=document.createElement('div');pad.id='stagepad';labels=document.createElement('div');labels.id='stagel';labels.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.char)return;const v=b.dataset.char;startAudio();cfg.character=v;if(PJ_FITS[v])cfg.pjFit=v;saveCfg();setCharacter();window.show('char')});
  const m=document.getElementById('menu');m.insertBefore(pad,m.firstChild);m.insertBefore(cv,pad.nextSibling);m.insertBefore(labels,cv.nextSibling);
  addEventListener('resize',()=>{if(raf){fit();layout()}});return true}
 function fit(){const w=Math.max(2,innerWidth),h=Math.max(2,innerHeight);if(w===W&&h===H)return;W=w;H=h;for(const it of items)it.lw=it.lh=0;R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 const mkRig=(who,glow,weapon)=>{const o=soldier(0x5f8799,0xffb340,glow,undefined,who);try{RIG.setup(o)}catch(e){}try{showWeapon(o,weapon);for(let i=0;i<8;i++){animate(o,0,0,0,0,1,.06);RIG.step(o,.06,weapon);BODY.pose(o,.06,0,{hands:BODY.hands(o,weapon)})}}catch(e){}o.sw=weapon;return o} // settle into the grip of the gun in hand: a pistol is not held like a rifle;
 function build(list){const prev={};for(const it of items)prev[it.d.label]={x:it.cx,z:it.cz,s:it.cs};for(const it of items){sc.remove(it.o.g);sc.remove(it.ring)}items=[];labels.innerHTML='';
  list.forEach((d,i)=>{const o=mkRig(d.who,d.glow,d.weapon===undefined?0:d.weapon);if(d.skin!==undefined&&o.sw===3){try{setSmgSkin(o,d.skin)}catch(e){}}if(d.locked)o.g.traverse(m=>{if(m.isMesh||m.isSkinnedMesh)m.material=new THREE.MeshBasicMaterial({color:0x070606,skinning:!!m.isSkinnedMesh})});const r=ring(d.glow||0xffc23a);o.g.visible=true;sc.add(o.g);sc.add(r);
   const el=document.createElement(d.pick?'button':'div');el.className='sl'+(d.sel?' on':'');el.innerHTML='<b>'+d.label+'</b>'+(d.sub?'<small>'+d.sub+'</small>':'');if(d.pick)el.dataset.char=d.pick;labels.appendChild(el);
   const pv=mode==='char'?prev[d.label]:null;items.push({o,ring:r,d,el,ph:i*1.3+.4,cx:pv?pv.x:undefined,cz:pv?pv.z:undefined,cs:pv?pv.s:undefined})})}
 // lay out: n models in a row across the right part of the screen
 function layout(){const n=items.length,wheel=mode==='char'&&n>1,card=document.getElementById('card'),edge=Math.min(W*.62,card?card.getBoundingClientRect().right:W*.28),free=(W-edge)/W,sp=n===1?0:mode==='lobby'&&n>4?1.25:1.45,spread=(n-1)*sp,share=n===1?.5:mode==='lobby'?Math.min(.62,free*.94):Math.min(.64,free*.9),asp=W/H,t=Math.tan(14*Math.PI/180);
  const need=wheel?7.2:Math.max(3.2,spread+1.7),dist=Math.max(wheel?8.6:5.2,need/(share*2*t*asp)),cx=n===1?.74:1-free/2;
  cam.position.set(0,wheel?2.3:1.45,dist);cam.lookAt(0,wheel?1.25:1.0+Math.min(.3,dist*.01),0);cam.updateMatrixWorld();
  cam.setViewOffset(W,H,-(cx-.5)*W,0,W,H);
  if(wheel){
   // the chosen survivor stands at the front and centre at 150%; the rest stand at 65% to the left and right, never behind, every other one a step back
   const si=Math.max(0,items.findIndex(it=>it.d.sel)),others=items.map((it,i)=>i).filter(i=>i!==si).sort((a,b)=>((a-si+n)%n)-((b-si+n)%n)),m=others.length,left=Math.ceil(m/2);
   items[si].tx=0;items[si].tz=.9;items[si].ts=1.5;
   // how far out they may go: the free space between the panel and the edge of the screen
   const room=Math.min(W*(1-cx),W*cx-edge)-Math.max(34,W*.03),unit=z=>H/(2*(dist-z)*t);
   others.forEach((i,k)=>{const L=k<left,c=L?left:m-left,q=L?left-1-k:k-left,z=-1-(q&1)*.95,out=Math.max(1,room/unit(z)),inn=Math.min(1.3,out*.45)*(dist-z)/(dist+1); // q counts outward from the middle
    const x=c>1?inn+(out-inn)*q/(c-1):(inn+out)/2;items[i].tx=(L?-1:1)*x;items[i].tz=z;items[i].ts=.65})}
  else items.forEach((it,i)=>{it.tx=-spread/2+i*sp;it.tz=0;it.ts=it.d.sel&&n>1?1.1:1});
  // in a full lobby a name may be as wide as two places, so names never need more than two lines
  if(mode==='lobby')items.forEach(it=>{it.el.style.maxWidth=n>1?Math.max(84,Math.floor(sp*H/(2*dist*t)*2-6))+'px':'';it.lw=it.lh=0});
  items.forEach(it=>{if(it.cx===undefined){it.cx=it.tx;it.cz=it.tz;it.cs=it.ts}})}
 function frame(now){raf=requestAnimationFrame(frame);if(!items.length)return;const dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;fit();
  if(typeof BODY!=='undefined'&&BODY.UT)BODY.UT.value=performance.now()/1000%600;
  const tt=(now-t0)/1000;
  items.forEach((it,i)=>{const o=it.o,sel=it.d.sel||items.length===1;
   const kk=1-Math.exp(-dt*9);it.cx+=(it.tx-it.cx)*kk;it.cz+=(it.tz-it.cz)*kk;it.cs+=(it.ts-it.cs)*kk;o.g.position.set(it.cx,0,it.cz);it.ring.position.set(it.cx,.02,it.cz);o.g.rotation.y=tt*(sel?.7:.45)+it.ph;o.g.scale.setScalar(it.cs);
   try{animate(o,0,0,0,0,1,dt);RIG.step(o,dt,o.sw||0)}catch(e){}
   it.ring.material.opacity=it.mark==='ready'?.75:sel&&items.length>1?.55+.2*Math.sin(tt*3):items.length===1?.35:0;it.ring.scale.setScalar(sel?1.25*it.cs:it.cs);
   const v=new THREE.Vector3(it.cx,0,it.cz).project(cam);it.el.style.left=((v.x*.5+.5)*W)+'px';it.el.style.top=((-v.y*.5+.5)*H+8)+'px'});
  spread_();R.render(sc,cam)}
 // no two names may touch: any label that would run into its neighbour drops to a line of its own
 function spread_(){const L=items.map(it=>{const w=it.lw||(it.lw=it.el.offsetWidth),h=it.lh||(it.lh=it.el.offsetHeight),x=Math.max(w/2+4,Math.min(W-w/2-4,parseFloat(it.el.style.left)));it.el.style.left=x+'px';return{it,x,y:parseFloat(it.el.style.top),w,h}}).sort((a,b)=>(b.it.d.sel?1:0)-(a.it.d.sel?1:0)||a.x-b.x),done=[];
  for(const a of L){for(let n=0;n<6;n++){const hit=done.find(b=>Math.abs(a.x-b.x)<(a.w+b.w)/2-8&&a.y<b.y+b.h&&b.y<a.y+a.h);if(!hit)break;a.y=hit.y+hit.h+1}
   a.it.el.style.top=a.y+'px';done.push(a)}}
 function show(list,k,m){if(!init())return;mode=m;labels.className=m;cv.style.display=labels.style.display='block';pad.style.display=m==='main'?'block':'none';
  if(k!==key){key=k;build(list);W=0;fit();layout()}else{W=0;fit();layout()}
  // who is ready changes without rebuilding anybody
  if(m==='lobby')items.forEach((it,i)=>{const mk=list[i]&&list[i].mark;if(!mk||it.mark===mk)return;it.mark=mk;let e=it.el.querySelector('.rmk');if(!e){e=document.createElement('span');it.el.appendChild(e)}e.className='rmk '+mk;e.innerHTML='<i>'+(mk==='ready'?'✓':mk==='host'?'★':'')+'</i>'+(mk==='ready'?'Ready':mk==='host'?'Leader':'Not ready');it.lh=it.lw=0;it.ring.material.color.setHex(mk==='ready'?0x4fce5d:it.d.glow||0xffc23a)});
  if(!raf){t0=performance.now();last=t0;raf=requestAnimationFrame(frame)}}
 function hide(){if(!R)return;if(raf){cancelAnimationFrame(raf);raf=0}cv.style.display=labels.style.display=pad.style.display='none';key=''}
 // which menu wants what
 const SCARFS=()=>typeof SCARF!=='undefined'?SCARF:[0x22e6ff,0xff2bd6,0xb6ff3b,0xffa21f,0xff3b3b,0x3b6bff,0xf5e63b,0xffffff];
 const LINEUP0=[['potsticker',SKINS.names.potsticker],['robo','No Robo'],['nomad','Dune Nomad'],['redskies','Red Skies'],['pj','PJ'],['skyshred','Sky Shred'],['tallboy',SKINS.names.tallboy]],LINEUP=()=>hasChief('amethyst')?[...LINEUP0,['amethyst','Amethyst']]:[...LINEUP0,['amethyst','LOCKED',true]];
 function sync(name){
  try{
   if(name==='main'){const w=SKINS.names[cfg.character]?cfg.character:'potsticker';const wp=loadout()[0];show([{who:w,glow:0x22e6ff,weapon:wp,skin:cfg.smgSkin||'',label:(()=>{try{const u=ACCT.user;return u?cleanDn(u.dn||u.name):''}catch(e){return''}})()||SKINS.names[w]}],'m:'+w+wp+(cfg.smgSkin||'')+((typeof ACCT!=='undefined'&&ACCT.user&&(ACCT.user.dn||ACCT.user.name))||''),'main');return}
   if(name==='char'){const cur=cfg.character,fit=PJ_FITS[cur]?cur:(PJ_FITS[cfg.pjFit]?cfg.pjFit:'pj');
    const list=LINEUP().map(([v,n,lk])=>{if(lk)return{who:v,glow:0x22e6ff,weapon:0,label:n,locked:true,sel:false};const who=v==='pj'?fit:v==='potsticker'&&cur==='potstickerG'?'potstickerG':v==='nomad'&&cur==='nomadW'?'nomadW':v==='skyshred'&&SKY_FITS[cur]?cur:v,on=v==='pj'?!!PJ_FITS[cur]:v==='potsticker'?(cur==='potsticker'||cur==='potstickerG'):v==='nomad'?(cur==='nomad'||cur==='nomadW'):v==='skyshred'?!!SKY_FITS[cur]:cur===v;return{who,glow:0x22e6ff,weapon:loadout()[0],skin:cfg.smgSkin||'',label:n,pick:who,sel:on}});
    show(list,'c:'+list.map(d=>d.who+d.sel+(d.locked?'L':'')).join()+loadout()[0]+(cfg.smgSkin||''),'char');return}
   if(name==='lobby'&&typeof members==='function'){
    const me_=myself()?.peer,mem=members().slice(0,8);
    if(myself()&&myself().presence&&myself().presence.c!==cfg.character)send({c:cfg.character});
    const list=mem.map((p,i)=>{const w=SKINS.names[p.peer===me_?cfg.character:p.presence.c]?(p.peer===me_?cfg.character:p.presence.c):'potsticker';return{who:w,glow:SCARFS()[i],label:nameOf(p.peer,i,true),sel:false,mark:p.presence.h?'host':isReady(p)?'ready':'wait'}});
    if(!list.length){hide();return}
    show(list,'l:'+list.map(d=>d.who+d.label).join(),'lobby');return}
  }catch(e){console.warn('stage',e)}
  hide()}
 return{sync,hide}})();
