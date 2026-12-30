// Leaderboards for the solo and squad modes. No accounts: a name, plus a secret the browser keeps (never shown).
// Only works where the game is served with the relay server (the same place Free For All and public lobbies appear).
const LB=(()=>{
 const BOARDS=[['Original',[['orig-easy','Easy'],['orig-normal','Normal'],['orig-hard','Hard'],['orig-hardcore','Hardcore']]],['Evolved',[['evo-easy','Easy'],['evo-normal','Normal'],['evo-hard','Hard'],['evo-hardcore','Hardcore']]],['Co-op',[['coop-easy','Easy'],['coop','Normal'],['coop-hard','Hard'],['coop-hardcore','Hardcore']]],['Survival',[['survival-easy','Easy'],['survival','Normal'],['survival-hard','Hard'],['survival-hardcore','Hardcore']]]];
 const HOW={'orig':'Score = kills × 1.35 × seconds alive. Highest wins.','evo':'Score = seconds to clear × 100 ÷ accuracy %. Lowest wins.','coop':'Team score of your squad. Highest wins.','survival':'Your score in a Survival lobby. Highest wins.'};
 const base=()=>{const s=window.LW_SERVER;if(s)return s.replace(/^wss:/,'https:').replace(/^ws:/,'http:').replace(/\/ws$/,'');return/\.workers\.dev$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&location.port?location.origin:null};
 const on=()=>!!base()&&!!(window.P2P&&P2P.server&&P2P.server());
 let prof;const load=()=>{if(prof)return prof;try{prof=JSON.parse(localStorage.getItem('lastwave-profile'))}catch(e){}
  if(!prof||typeof prof.tok!=='string'){const a=new Uint8Array(20);crypto.getRandomValues(a);prof={tok:[...a].map(b=>b.toString(16).padStart(2,'0')).join(''),name:''};save()}return prof};
 const save=()=>{try{localStorage.setItem('lastwave-profile',JSON.stringify(prof))}catch(e){}};
 const api=async(path,body)=>{const r=await fetch(base()+path,body?{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({tok:load().tok,...body})}:undefined);return r.json()};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const NAMES=['Raider','Survivor','Drifter','Scout','Ranger','Nomad','Ghost','Walker'];
 const suggest=()=>NAMES[Math.random()*NAMES.length|0]+(10+Math.random()*90|0);
 const cache={};let tab='orig-normal',msg='',loading=false,draft=suggest();
 const ERR={taken:'That name is taken. Try another.',badname:'Use 3 to 16 letters, numbers, spaces, dots, dashes or underscores, and keep it clean.',wait:'You can change your name once every 10 minutes.',many:'Too many new names from this network today.',bad:'Could not save that.'};
 async function setName(n){try{const r=await api('/api/name',{name:n});if(r.ok){load().name=r.name;save();return''}return ERR[r.err]||ERR.bad}catch(e){return'Could not reach the server.'}}
 // ask the server who we are, once, so a cleared name on a new device does not hide an existing one
 let known=false;async function sync(){if(known||!on())return;try{const r=await api('/api/me?tok='+load().tok);known=true;if(r.name&&r.name!==load().name){load().name=r.name;save()}}catch(e){}}
 async function fetchBoard(b){loading=true;try{const r=await fetch(base()+'/api/board?b='+b+'&tok='+load().tok);cache[b]=await r.json()}catch(e){cache[b]={err:1}}loading=false}
 const fmtT=t=>t>=60?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):Math.round(t)+' s';
 const cell=(b,r)=>`<td>${r.r}.</td><td>${esc(r.dn||'Player '+r.r)}</td><td><b>${fmt(r.v)}</b></td><td>${fmtT(r.t)}</td><td>${Math.round(r.acc)}%</td>`;
 function html(){const P=load(),c=cache[b_()],kind=tab.split('-')[0];
  const tabs=BOARDS.map(([g,l])=>`<div class="note" style="margin:.5em 0 .1em">${g}</div>`+l.map(([id,n])=>`<button data-lbt="${id}" class="${tab===id?'on':'alt'}" style="width:auto;display:inline-block;margin:2px">${n}</button>`).join('')).join('');
  let t;if(!c||loading&&!c.top)t='<p class="note">Loading…</p>';else if(c.err)t='<p class="note">Could not reach the leaderboard.</p>';
  else t=(c.top.length?`<table><tr><th></th><th>Player</th><th>${kind==='evo'?'Score':'Score'}</th><th>Time</th><th>Acc.</th></tr>${c.top.map(r=>`<tr${r.you?' style="color:#ffd37a"':''}>${cell(tab,r)}</tr>`).join('')}${c.me&&c.me.r>50?`<tr><td colspan="5" style="text-align:center">…</td></tr><tr style="color:#ffd37a">${cell(tab,{...c.me,dn:(typeof ACCT!=='undefined'&&ACCT.user&&ACCT.user.dn)||''})}</tr>`:''}</table>`:'<p class="note">No scores yet. Be the first.</p>')+`<p class="note">${c.total} player${c.total===1?'':'s'} ranked${c.me?' · you are #'+c.me.r:''}</p>`;
  return`<h1>LEADERBOARDS</h1>${tabs}<p class="note">${HOW[kind]||HOW[tab]}</p><div style="max-height:46vh;overflow:auto">${t}</div>
  <div class="note">Players show as Player 1, 2, 3… by rank. Sign in with Discord and set a Display Name in the Store to show yours.</div>${btn('store','ACCOUNT',1)}
  <p>${btn('main','BACK')}</p>`}
 const b_=()=>tab;
 async function open(){msg='';show('lb');await sync();show('lb');await fetchBoard(tab);if(screen_==='lb')show('lb')}
 async function pick(b){tab=b;show('lb');await fetchBoard(b);if(screen_==='lb')show('lb')}
 async function saveName(){const v=($('lbname')||{}).value||'',end=screen_==='dead';
  if(end){const m=$('lbmsg');if(m)m.textContent='Saving…';const e=await setName(v);if(e){if($('lbmsg'))$('lbmsg').textContent=e;return}if(pending)await flush();return}
  msg='Saving…';show('lb');msg=await setName(v);if(!msg&&pending)await flush();msg=msg||'Saved.';if(screen_==='lb')show('lb')}
 // ---- end of a run ----
 let pending=null;
 const sfx=t=>t==='easy'||t==='hard'||t==='hardcore'?'-'+t:''; // the Normal boards keep their old ids
 const boardFor=(mode,evo,tier,done)=>mode==='solo'?(evo?(done?'evo-'+tier:null):'orig-'+tier):mode==='coop'?(evo?null:'coop'+sfx(tier)):mode==='survival'?'survival'+sfx(tier):null;
 function rankLine(r,b){if(!r||!r.me)return'';const g=BOARDS.find(g=>g[1].some(x=>x[0]===b)),n=g[0]+' · '+g[1].find(x=>x[0]===b)[1];return`<div class="acc">${r.improved?'<b>New personal best.</b> ':''}Ranked <b>#${r.me.r}</b> of ${r.total} on ${n}</div>`}
 async function flush(){const p=pending;if(!p)return;pending=null;const box=$('lbbox');
  try{let r=await api('/api/score',{b:p.b,stok:typeof ACCT!=='undefined'?ACCT.tok:'',...p.s});if(r.err==='slow'){await new Promise(z=>setTimeout(z,2200));r=await api('/api/score',{b:p.b,stok:window.ACCT?ACCT.tok:'',...p.s})}if(r.ok){cache[p.b]=undefined;if($('lbbox'))$('lbbox').innerHTML=rankLine(r,p.b)+btn('lb','LEADERBOARD',1)}else if($('lbbox'))$('lbbox').innerHTML='<div class="note">Score not saved.</div>'}catch(e){if($('lbbox'))$('lbbox').innerHTML='<div class="note">Could not reach the leaderboard.</div>'}}
 function afterRun(mode,evo,tier,done,s){if(!on())return;const b=boardFor(mode,evo,tier,done);if(!b||!(s.v>0))return;pending={b,s};
  sync().then(()=>{const box=$('lbbox');if(!box)return;
   flush()})}
 return{on,html,open,pick,saveName,afterRun,get tab(){return tab},BOARDS}})();
