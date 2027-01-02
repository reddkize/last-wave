// ---------- character select ----------
// Left: guns, shield and gun skins. Middle: your survivor, turning, with his outfits underneath. Right: everybody, four across, like the select screen of an arcade fighter.
// ROSTER: one tile each; v: [skin id, name] of every outfit. The pictures (face-<skin>.webp) have clear backgrounds, so a locked one is simply drawn black.
const CHARSEL=(()=>{
 const ROSTER=[{id:'potsticker',n:'Chumlee',c:'#5f8a34',v:[['potsticker','Classic'],['potstickerG','Gilded']]},{id:'robo',n:'No Robo',c:'#3f6fb0',v:[['robo','Standard']]},{id:'nomad',n:'Dune Nomad',c:'#b98a4a',v:[['nomad','Classic'],['nomadW','Wild Side']]},{id:'redskies',n:'Red Skies',c:'#a3242c',v:[['redskies','Standard']]},
  {id:'pj',n:'PJ',c:'#8a4fc0',v:Object.entries(PJ_FITS)},{id:'skyshred',n:'Sky Shred',c:'#d8642a',v:Object.entries(SKY_FITS)},{id:'tallboy',n:'Pot',c:'#6b4a34',v:[['tallboy','Standard']]},{id:'ninja',n:'Young Ninja',c:'#a01822',v:[['ninja','Standard']],lock:()=>!NINJA.has(),how:()=>NINJA.HOW,hide:true},{id:'amethyst',n:'Amethyst',c:'#7a3fc0',v:[['amethyst','Standard']],lock:()=>!hasChief('amethyst'),how:()=>UNLOCK.how('amethyst'),hide:true},
  ...BOSS_SKINS.map((id,k)=>({id,n:SKINS.names[id],c:['#b06a34','#2f4a9a','#a04fa8','#a8332a','#3f8a5a','#4a35a0','#e08a2a','#c8962e'][k],v:[[id,'Boss']],lock:()=>!hasBossSkin(id),how:()=>`Beat ${SKINS.names[id]} in single player Boss Battle on Hardcore to unlock this skin. It works in every mode. Looks only.`}))];
 const at=()=>ROSTER.find(r=>r.v.some(q=>q[0]===cfg.character))||ROSTER[0],locked=r=>!!r.lock&&r.lock();
 // a paid outfit you do not own
 const shop=id=>Object.entries(ACCT.STORE).find(([k,it])=>it.char===id&&!ACCT.owns(k));
 const last=r=>{const w=(cfg.vars||{})[r.id];return r.v.some(q=>q[0]===w)&&!shop(w)?w:r.v[0][0]};
 function tile(r){const on=at()===r,lk=locked(r),who=on?cfg.character:last(r);return`<button data-ros="${r.id}" class="cst${on?' on':''}${lk?' lk':''}" style="--c:${r.c}" aria-pressed="${on}" aria-label="${lk?'Locked':r.n}"><img src="${who==='skyshredH'&&typeof NEWSKY!=='undefined'&&NEWSKY.on?'newsky-face':'face-'+who}.webp" alt="" draggable="false"><b>${lk?(r.hide?'???':r.n):r.n}</b>${lk?'<i>LOCKED</i>':''}</button>`}
 const line=r=>locked(r)?`<b>${r.hide?'???':r.n}</b> · ${r.how()}`:'';
 function html(){const r=at(),l=loadout(),pick=(k,v,n,on)=>`<button data-${k}="${v}" class="${on?'on':'alt'}">${n}</button>`,sh=SHIELD_OPTS.find(o=>o[0]===(cfg.shieldCol||'cyan'))||SHIELD_OPTS[0],own=Object.entries(ACCT.STORE).filter(([id,it])=>it.gun!==undefined&&ACCT.owns(id));
  return`<section class="csl"><h1>LOADOUT</h1><h2>Weapons: pick 2</h2><div class="grid">${PICKABLE.map(i=>pick('gun',i,(l.includes(i)?l.indexOf(i)+1+'. ':'')+WEAPONS[i].name,l.includes(i))).join('')}<button class="on" disabled>3. KNIFE</button>${UNLOCK.tile('bazooka')}</div><div class="note">A new pick replaces your older one. ${usingPad()?'Hold the switch button':'Hold '+keyName(cfg.kb.melee)} to draw the knife.</div>
   <h2>Shield colour</h2><div class="sws">${SHIELD_OPTS.map(([k,n])=>`<button data-shield="${k}" class="sw${(cfg.shieldCol||'cyan')===k?' on':''}" style="background:${SHIELD_BG(k)}" title="${n}" aria-label="${n}"></button>`).join('')}</div><div class="note">${sh[1]} · others see it when it breaks.</div>
   <h2>SMG skin</h2><div class="grid fits">${[['','Standard'],['goldrush','Gold'],['sugarskull','Skull']].map(([v,n])=>pick('smgskin',v,n,(cfg.smgSkin||'')===v)).join('')}</div>${ACCT.signed?`<h2>Rifle skin</h2><div class="grid fits">${pick('rk','','Standard',!cfg.rifleSkin)}${own.filter(([,it])=>!it.gun).map(([id,it])=>pick('rk',id,it.name,cfg.rifleSkin===id)).join('')}</div>${PICKABLE.filter(i=>i&&own.some(([,it])=>it.gun===i)).map(i=>{const w=ACCT.worn(),b=(id,n,on)=>`<button data-gsk="${i}" data-v="${id}" class="${on?'on':'alt'}">${n}</button>`,L=own.filter(([,it])=>it.gun===i);return`<h2>${WEAPONS[i].name[0]+WEAPONS[i].name.slice(1).toLowerCase().replace('p2','P2')} skin</h2><div class="grid fits">${b('','Standard',!L.some(([id])=>w.includes(id)))}${L.map(([id,it])=>b(id,it.name,w.includes(id))).join('')}</div>`}).join('')}`:''}
   <p>${btn('main','DONE')}</p></section>
  <section class="csm"><div class="csn"><h2>${r.n}</h2>${r.v.length>1?`<div class="csv">${r.v.map(([v,n])=>{const s=shop(v);return s?`<button data-go="store" class="alt">${n}<small>Store</small></button>`:pick('char',v,n,cfg.character===v)}).join('')}</div>`:''}</div></section>
  <section class="csr"><h1>CHOOSE YOUR SURVIVOR</h1><div class="csg">${ROSTER.map(tile).join('')}</div><div class="note" id="csinfo">${line(ROSTER.find(q=>q.id===look)||r)||'Looks only: every survivor plays the same.'}</div></section>`}
 let look='';
 function click(d){if(d.ros===undefined)return false;const r=ROSTER.find(q=>q.id===d.ros);if(!r)return true;look=r.id;if(!locked(r)&&r!==at()){wore(cfg.character);cfg.character=last(r);saveCfg();setCharacter()}if(state==='dead')state='menu';show('char');return true}
 if(locked(at())&&at().v[0][0]!=='amethyst'){cfg.character='potsticker';saveCfg();setCharacter()}
 // an outfit was picked: it is what this survivor wears next time
 function wore(id){const r=ROSTER.find(q=>q.v.some(x=>x[0]===id));if(r)(cfg.vars||(cfg.vars={}))[r.id]=id}
 // what the tile under the cursor would take
 const info=e=>{const b=e.target.closest&&e.target.closest('[data-ros]');if(!b||screen_!=='char')return;const r=ROSTER.find(q=>q.id===b.dataset.ros),el=document.getElementById('csinfo');if(el&&r)el.innerHTML=line(r)||`<b>${r.n}</b>${r.v.length>1?' · '+r.v.length+' outfits':''} · Looks only: every survivor plays the same.`};
 document.addEventListener('focusin',info);document.addEventListener('mouseover',info);
 return{ROSTER,html,click,wore,at,locked}})();
