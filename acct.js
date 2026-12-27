// Accounts, coins and the store. Sign-in is Discord (done by the server); the server keeps coins and owned skins.
// Only available where the game is served with the relay server, like leaderboards and Free For All.
const ACCT=(()=>{
 const base=()=>{const s=window.LW_SERVER;if(s)return s.replace(/^wss:/,'https:').replace(/^ws:/,'http:').replace(/\/ws$/,'');return/\.workers\.dev$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&location.port?location.origin:null};
 const on=()=>!!base()&&!!(window.P2P&&P2P.server&&P2P.server());
 const STORE={magma:{name:'Magma Vein',kind:'Animated rifle skin',price:10000,img:'skin-magma.jpg',gun:0,blurb:'Cracks of molten metal drift along the rifle. Teammates see it too.'},wild:{name:'Wild Side',kind:'Animated Dune Nomad skin',price:3500,img:'skin-wild.jpg',char:'nomadW',base:'nomad',blurb:'Dreadlocks and a blue digital camo that pulses across the suit. Wear it from Select Character. Teammates see it too.'}};
 const K='lastwave-sess';let tok='',user=null,cfgOn=null,msg='',busy=false,loaded=false;
 try{tok=localStorage.getItem(K)||''}catch(e){}
 // coming back from Discord: the server put the session in the address after #
 try{const h=location.hash;if(/lwsess=|lwerr=/.test(h)){const q=new URLSearchParams(h.slice(1));if(q.get('lwsess')){tok=q.get('lwsess');try{localStorage.setItem(K,tok)}catch(e){}}if(q.get('lwerr'))msg='Discord sign-in did not finish ('+q.get('lwerr')+'). Try again.';history.replaceState(null,'',location.pathname+location.search)}}catch(e){}
 const api=async(path,body)=>{const r=await fetch(base()+path+(body?'':(path.includes('?')?'&':'?')+'tok='+tok),body?{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({tok,...body})}:undefined);return r.json()};
 const COIN='<svg viewBox="0 0 32 32"><defs><radialGradient id="cg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2a0"/><stop offset=".55" stop-color="#f2b81c"/><stop offset="1" stop-color="#b87a10"/></radialGradient></defs><circle cx="16" cy="16" r="14.5" fill="url(#cg)" stroke="#8a5a0a" stroke-width="2"/><circle cx="16" cy="16" r="10.5" fill="none" stroke="#ffe27a" stroke-width="1.4"/><text x="16" y="22" text-anchor="middle" font-size="16" font-weight="bold" font-family="Georgia,serif" fill="#8a5a0a">$</text></svg>';
 let shown=0;
 function bank(name){const e=document.getElementById('bank');if(!e)return;let d=document.getElementById('dnbadge');if(!d){d=document.createElement('div');d.id='dnbadge';e.parentNode.appendChild(d)}const n=name||screen_;if(n!=='main'||!on()||cfgOn!==true||!loaded||!user){e.style.display='none';d.style.display='none';return}e.style.display='flex';
  const html=COIN+'<span>'+fmtc(user.coins)+'</span>';if(e.dataset.h!==html){const up=user&&e.dataset.h&&user.coins>shown;e.innerHTML=html;e.dataset.h=html;if(up){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}shown=user?user.coins:0;
  const nm=String(user.dn||user.name||'').replace(/[<>&"]/g,'');d.textContent=nm;d.dataset.t=nm;d.style.display=nm?'block':'none';d.style.right=Math.round(innerWidth-e.getBoundingClientRect().left+16)+'px'}
 const apply=u=>{user=u;bank();try{if(typeof STAGE!=='undefined'&&screen_==='main')STAGE.sync('main')}catch(e){}try{cfg.rifleSkin=u&&u.equip&&STORE[u.equip]&&STORE[u.equip].gun!==undefined?u.equip:''}catch(e){}if(typeof setRifleSkin==='function'&&typeof me!=='undefined')setRifleSkin(me,cfg.rifleSkin||'');try{const ci=Object.entries(STORE).find(([id,it])=>it.char&&it.char===cfg.character);if(ci&&!(u&&u.owned.includes(ci[0]))){cfg.character='nomad';saveCfg();if(typeof setCharacter==='function'&&typeof me!=='undefined')setCharacter();if(screen_==='main'||screen_==='char')show(screen_)}}catch(e){}};
 const refresh=()=>{if(screen_==='store'||screen_==='char')show(screen_)};
 async function load(){if(!on())return;try{if(cfgOn===null)cfgOn=!!(await api('/api/auth/cfg')).on;
   if(tok){const r=await api('/api/acct');if(r.err){tok='';try{localStorage.removeItem(K)}catch(e){}apply(null)}else apply(r)}}catch(e){}const first=!loaded;loaded=true;refresh();bank();if(first&&screen_==='main')show('main')}
 const signIn=()=>{location.href=base()+'/api/auth/discord?ret='+encodeURIComponent(location.href.split('#')[0])};
 async function signOut(){try{await api('/api/auth/logout',{})}catch(e){}tok='';try{localStorage.removeItem(K)}catch(e){}apply(null);msg='';refresh()}
 async function buy(id){if(busy)return;busy=true;msg='';try{const r=await api('/api/buy',{item:id});if(r.ok){apply(r);msg=STORE[id].name+' is yours. Equip it to use it.'}else msg=r.err==='poor'?'Not enough coins yet.':r.err==='owned'?'You already own it.':'Could not buy that.'}catch(e){msg='Could not reach the server.'}busy=false;refresh()}
 async function equip(id){if(busy)return;busy=true;msg='';try{const r=await api('/api/equip',{skin:id});if(r.ok)apply(r);else msg='Could not equip that.'}catch(e){msg='Could not reach the server.'}busy=false;refresh()}
 async function setDisplay(v){if(busy)return;busy=true;try{const r=await api('/api/dname',{name:v});if(r.ok){apply(r);msg='Display name saved.'}else msg=r.err==='wait'?'You can change it again in '+waitTxt(r.wait)+'.':r.err==='badname'?'Use 3 to 16 letters, numbers, spaces, dots, dashes or underscores, and keep it clean.':'Could not save that name.'}catch(e){msg='Could not reach the server.'}busy=false;refresh()}
 const waitTxt=ms=>{const h=Math.ceil(ms/36e5);return h>1?h+' hours':'under an hour'};
 const fmtc=n=>Number(n).toLocaleString('en-US');
 function html(){
  if(!on()||cfgOn===false)return`<p class="top">${btn('main','BACK')}</p><h1>STORE</h1><p class="note">The store works on the online version, once Discord sign-in is set up.</p>`;
  let h=`<p class="top">${btn('main','BACK')}</p><h1>STORE</h1>`;
  if(!tok||!user)h+=`<div class="note">${loaded?'Sign in with Discord to earn coins in online and solo games and to keep what you buy.':'Loading…'}</div><p>${loaded?btn('signin','SIGN IN WITH DISCORD'):''}</p>`;
  else h+=`<div class="coinbar"><b>${fmtc(user.coins)}</b> COINS <span class="note">· ${(user.dn||user.name).replace(/[<>&"]/g,'')}</span> ${btn('signout','Sign out',1)}</div>
   <h2>Display name</h2><div class="note">Shown on leaderboards. Everyone else appears as Player 1, 2, 3… You can change it once every 24 hours.${user.dnWait?' Next change in '+waitTxt(user.dnWait)+'.':''}</div>
   <input type="text" id="dname" maxlength="16" value="${(user.dn||'').replace(/[<>&"]/g,'')}" placeholder="Pick a display name" autocomplete="off" aria-label="Display name" style="width:min(18em,70%)"> ${btn('dnsave','SAVE',1)}`;
  h+=Object.entries(STORE).map(([id,it])=>{const own=user&&user.owned.includes(id),eq=user&&user.equip===id,can=user&&user.coins>=it.price;
   return`<div class="item"><img src="${it.img}" alt="${it.name}"><div><h2>${it.name}</h2><div class="note">${it.kind}. ${it.blurb||''}</div><div class="price">${own?'OWNED':fmtc(it.price)+' coins'}</div>${!user?'':own?(it.char?`<button data-go="${cfg.character===it.char?'wearOff':'wear'}" data-item="${id}"${cfg.character===it.char?' class="alt"':''}>${cfg.character===it.char?'TAKE OFF':'WEAR IT'}</button>`:`<button data-go="${eq?'unequip':'equip'}" data-item="${id}"${eq?' class="alt"':''}>${eq?'UNEQUIP':'EQUIP'}</button>`):`<button data-go="buy" data-item="${id}"${can?'':' class="alt"'}>BUY${can?'':' · '+fmtc(it.price-user.coins)+' more'}</button>`}</div></div>`}).join('');
  if(user)h+=`<p class="note">Earn coins at the end of every online match, and a quarter of that in solo runs. Headshot kills pay double. You must be signed in.</p>`;
  return h+(msg?`<p class="note">${msg}</p>`:'')}
 // end of a run: ask the server to pay out, show the result under the score
 async function afterRun(mode,evo,tier,done,s){if(!on()||cfgOn===false)return;await (loaded?0:load());const box=()=>$('coinbox');
  if(!tok||!user){if(box())box().innerHTML='<div class="note">Sign in with Discord (Store) to earn coins for runs like this.</div>';return}
  const m=mode==='solo'?(evo?'evo':'orig'):mode==='coop'||mode==='duel'||mode==='ffa'?mode:'survival';
  try{const r=await api('/api/earn',{mode:m,tier:evoTier||'normal',k:s.k,hk:s.hk||0,rv:s.rv||0,c1:s.c1||0,c2:s.c2||0,t:s.t,bosses:s.bosses,players:s.players,win:!!s.win,mid:Date.now().toString(36)+Math.random().toString(36).slice(2,8)});
   if(r.ok){apply(r);if(box())box().innerHTML=`<div class="coins">+${fmtc(r.earned)} coins${r.earned?'':' (limit reached for now)'} <span class="note">· total ${fmtc(r.coins)}${s.hk?` · ${s.hk} headshot kill${s.hk>1?'s':''} paid double`:''}${s.rv?` · +${Math.min(s.rv,5)*10}% for ${s.rv} revive${s.rv>1?'s':''}`:''}${s.c1+s.c2?` · ${s.c1+s.c2} clutch${s.c1+s.c2>1?'es':''}`:''}</span></div>`}
   else if(box())box().innerHTML=`<div class="note">${r.err==='dup'?'':'No coins for this run ('+(r.err==='solo-online'?'needs 2 or more players':'not counted')+').'}</div>`}catch(e){}}
 return{STORE,bank,on,load,html,signIn,signOut,buy,equip,afterRun,setDisplay,get tok(){return tok},get ready(){return loaded},get user(){return user},get signed(){return !!user},owns:id=>!!(user&&user.owned.includes(id)),enabled:()=>on()&&cfgOn!==false}})();
