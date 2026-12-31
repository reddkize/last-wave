const btn=(id,label,alt)=>`<button data-go="${id}"${alt?' class="alt"':''}>${label}</button>`;
let screen_='main',returnTo='main',tab='controls',result='',codeDraft='AAAA',busy='';
const SHAPES={cross:'Cross',dot:'Dot',circle:'Circle',tee:'T-shape',chevron:'Chevron'},COLORS=['#ffffff','#3bff5a','#22e6ff','#ffe93b','#ff2bd6','#ff3b30'];
const range=(k,label,a,b,step,f)=>`<label><span>${label}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${step}" value="${cfg[k]}"><output>${f?f(cfg[k]):Math.round(cfg[k]*100)+'%'}</output></label>`;
const FMT={hud:v=>Math.round(v*100)+'%',fov:v=>v+'°',view:v=>v+' m',xSize:v=>v+' px',xThick:v=>v+' px',xGap:v=>v+' px'};
const toggle=(k,label,note)=>`<label><span>${label}${note?` <span class="note">${note}</span>`:''}</span><button data-toggle="${k}" class="${cfg[k]?'on':'alt'}">${cfg[k]?'On':'Off'}</button></label>`;
const choice=(k,label,opts)=>`<label><span>${label}</span><span style="flex:none">${opts.map(([v,n])=>`<button data-set="${k}" data-v="${v}" class="${cfg[k]==v?'on':'alt'}">${n}</button>`).join('')}</span></label>`;
function settingsHTML(){const p=usingPad();let h=`<h1>SETTINGS</h1><p>${['controls','crosshair','view','audio','haptics'].map(t=>`<button data-tab="${t}" class="${tab===t?'on':'alt'}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</p>`;
 if(tab==='controls'){h+=choice('input','Input device',[['auto','Auto'],['kb','Mouse + keys'],['pad','Controller']]);
  h+='<div class="note" id="padnote"></div>';
  h+=choice('crouchMode','Crouch mode',[['toggle','Toggle'],['hold','Hold']])+'<div class="note">Controller: tap the crouch button twice for a dodge roll.</div>';
  h+=choice('useMode','Use / reload button',[['reload','Prioritize reload'],['use','Prioritize use']])+'<div class="note">For when Use and Reload share a button, as they do on a controller. Prioritize reload: tap reloads, hold uses. Prioritize use: tap uses, hold reloads. Reviving is always a hold, and with nothing to use nearby the button reloads straight away.</div>';
  h+=choice('adsMove','Aiming down sights',[['affected','Affected ADS'],['unaffected','Unaffected ADS']])+'<div class="note">Affected: you move slower while aiming. Unaffected: full speed, sprint included.</div>';
  h+='<div class="note">Weapons: '+(p?'tap the switch button for your two guns, hold it for 1.5 seconds to draw your knife.':'mouse wheel, or 1 and 2, for your two guns. Hold '+keyName(cfg.kb.melee)+' to draw your knife.')+' You move 2.5% faster with the knife out. Pick the guns under Select Character.</div>';
  h+='<h2>Mouse + keyboard sensitivity</h2>'+range('mouseLook','Look',.3,2.5,.05)+range('mouseAim','Aim down',.2,2,.05);
  h+='<h2>Controller sensitivity</h2>'+range('padLook','Look',.3,2.5,.05)+range('padAim','Aim down',.2,2,.05)+toggle('swap','Swap sticks');
  h+=`<h2>${p?'Controller buttons':'Keys and mouse buttons'}: select, then press the new one</h2>`;
  if(p)h+=`<div class="note">Move: ${cfg.swap?'right':'left'} stick. Look: ${cfg.swap?'left':'right'} stick.</div>`;
  h+='<table>';for(const[a,label]of ACTIONS){if(p&&!(a in cfg.pad))continue;const w=waiting&&waiting.a===a;
   h+=`<tr><td>${p&&a==='weapon'?'Switch weapon (hold: melee)':label}</td><td><button class="${w?'on':'alt'}" data-bind="${a}">${w?'Press… (Esc cancels)':p?padName(cfg.pad[a]):keyName(cfg.kb[a])}</button></td></tr>`}h+='</table>';
  if(!p&&/^Control/.test(cfg.kb.shoulder))h+='<p class="note">Heads up: on Windows and Linux, Ctrl+W closes the browser tab. If you swap shoulders while moving forward, bind this to another key such as E, V or a mouse side button.</p>'}
 if(tab==='crosshair')h+=choice('xShape','Style',Object.entries(SHAPES))+`<label><span>Color</span><span style="flex:none">${COLORS.map(c=>`<button class="sw${cfg.xColor===c?' on':''}" style="background:${c}" data-set="xColor" data-v="${c}" aria-label="${c}"></button>`).join('')}</span></label>`+range('xSize','Size',2,24,1,FMT.xSize)+range('xThick','Thickness',1,6,1,FMT.xThick)+range('xGap','Center gap',0,16,1,FMT.xGap)+toggle('xDynamic','Dynamic','(spreads when moving or firing; shots stay exact)')+'<h2>Visual clutter</h2>'+range('hitSize','Hit marker size',0,1.5,.05)+range('trSize','Bullet tracer size',0,1.5,.05)+'<div class="note">For less on screen while you shoot. 0% hides it. Hit sounds and rumble are not changed, and neither is where your shots go.</div>'+'<canvas id="preview" width="160" height="90" style="background:#342f4d"></canvas>';
 if(tab==='view')h+=range('fov','Field of view',80,120,1,FMT.fov)+range('scale','Render resolution',.5,1.5,.05)+choice('mmRot','Minimap',[[1,'Rotates with you'],[0,'Locked north']])+choice('cap','Frame rate limit',[[0,'Display'],[60,'60'],[30,'30']])+choice('dn','Day/night (not Cellar)',[[0,'Off'],[10,'10x'],[15,'15x'],[30,'30x'],[60,'60x'],[120,'120x'],[360,'360x']])+range('view','View distance',90,260,10,FMT.view)+range('bright','Brightness',.6,1.6,.05)+toggle('shadows','Shadows','(costs frame rate)')+toggle('detail','Map detail')+toggle('foliage','Foliage','(off for lower-end computers)')+toggle('tex','Surface textures')+choice('fp','Camera',[[0,'Third person'],[1,'First person']])+range('fpw','First person weapon size',.6,1.4,.05,v=>Math.round(v*100)+'%')+toggle('closeCam','Close camera')+toggle('showFps','Show FPS')+range('hud','HUD position (higher is nearer the centre)',0,.22,.01)+range('brkText','Shield break label size (0% hides it)',0,2,.1)+range('brkFx','Shield break burst size (0% hides it)',0,2,.1)+'<i class="brkdemo">SHIELD BROKEN</i>'+toggle('aa','Anti-aliasing','(applies after reload)')+toggle('lowlat','Low-latency canvas','(applies after reload; may tear)');
 if(tab==='audio')h+=range('music','Menu music',0,1,.05)+range('sfx','Sound effects',0,1,.05)+range('ambient','Atmosphere',0,1,.05)+range('bossMusic','Boss entrance music',0,1,.05);
 if(tab==='haptics')h+='<div class="note">Controller rumble. Needs a controller and browser that support vibration (Chrome and Edge do). Move a slider to feel it; 0% turns it off.</div>'+Object.entries(HAPTICS).map(([k,v])=>range(k,v[0],0,1,.05)).join('');
 return h+'<p>'+btn('back','BACK')+btn('reset','Reset to defaults',1)+'</p>'}
let browseList=null,browseMode='';const relay=()=>!!(window.P2P&&P2P.server&&P2P.server());
function browseHTML(){const L=browseList&&browseMode?browseList.filter(x=>x.mode===browseMode):browseList;return`<h1>${browseMode==='ffa'?'FREE FOR ALL LOBBIES':'PUBLIC LOBBIES'}</h1>${L===null?'<p class="note">Looking for lobbies…</p>':L.length?L.map(x=>`<button data-join="${x.code.toUpperCase()}" class="${x.n>=cap(x.mode)?'alt':'on'}"${x.n>=cap(x.mode)?' disabled':''}>${x.code.toUpperCase()} · ${MODES[x.mode]||'Cooperative'} · ${MAPS[x.map]?.name||MAPS.carpark.name} · ${x.n} / ${cap(x.mode)}${x.n>=cap(x.mode)?' · full':''}</button>`).join(''):'<p class="note">No public lobbies right now. Create one and it will show up here.</p>'}<p>${btn('browse','REFRESH')}${browseMode==='ffa'?btn('createffa','CREATE FREE FOR ALL LOBBY')+btn('browseall','All lobbies',1):''}${btn('main','Back',1)}</p><p class="note">${busy||net.error}</p>`}
async function loadBrowse(){browseList=null;if(screen_==='browse')show('browse');let L=[];try{L=await P2P.list()}catch(e){}browseList=L;if(screen_==='browse')show('browse')}
function lobbyHTML(){const host=net.role==='host',mode=hostPeer()?.presence.mode||net.mode,list=members().slice(0,cap(mode)),mine=myself()?.peer,wait_=notReady(),mineOk=!!net.ready,duel=mode==='duel',ffa=mode==='ffa',evoSel=hostPeer()?.presence.evo??net.evo,subSel=hostPeer()?.presence.sub??net.sub??'',coopEvo=mode==='coop'&&!!EVO[evoSel],tierSel=hostPeer()?.presence.tier??net.tier;
 return`<h1>LOBBY</h1><div class="note">Friends choose Join Lobby and enter</div><div class="code">${net.code}</div><h2>Players ${list.length} / ${cap(mode)}</h2>${list.map((p,i)=>`<div>${nameOf(p.peer,i,false)}${p.peer===mine?' (you)':''}${p.presence.h?' · host':p.bot?' · bot':isReady(p)?' · <b class="rdy">READY</b>':' · not ready'}${p.presence.rg===1?' · at the range':''}</div>`).join('')}${duel||ffa||mode==='battle'?'':coopEvo?`<div class="note">Evolved: two-gun bosses only, no raiders. Boss health +50% for each extra player.</div>`:`<div class="note">Raiders: ${Math.max(1,list.length)*(mode==='survival'?2:1)}× the solo count.</div>`}
 ${host&&net.lobby&&net.lobby.setPublic?`<h2>Visibility</h2><button data-pub="1" class="${net.pub!==false?'on':'alt'}">Public</button><button data-pub="0" class="${net.pub===false?'on':'alt'}">Private</button>`:''}<h2>Mode</h2>${host?Object.entries(MODES).filter(([k])=>k!=='ffa'||relay()).map(([k,n])=>`<button data-mode="${k}" class="${mode===k?'on':'alt'}">${n}</button>`).join(''):`<div>${MODES[mode]||''}</div>`}${(mode==='coop'&&!coopEvo||mode==='survival'||mode==='battle')?(host?`<h2>Difficulty</h2>${[['easy','Easy'],['','Normal'],['hard','Hard'],['hardcore','Hardcore']].map(([k,n])=>`<button data-tier="${k}" class="${(tierSel||'')===k?'on':'alt'}">${n}</button>`).join('')}`:`<div>Difficulty · ${(EVO[tierSel]||EVO.normal)[0]}</div>`):''}${mode==='coop'?(host?`<h2>Evolved</h2>${[['','Off'],['easy','Easy'],['normal','Normal'],['hard','Hard'],['hardcore','Hardcore']].map(([k,n])=>`<button data-evo="${k}" class="${(net.evo||'')===k?'on':'alt'}">${n}</button>`).join('')}`:coopEvo?`<div>Evolved · ${EVO[evoSel][0]}</div>`:''):''}
 ${mode==='battle'?BB.lobby(list,mine):''}${ffa?(host?`<h2>Game style</h2>${[['','Normal'],['gun','Gun Game'],['chamber','One in the Chamber']].map(([k,n])=>`<button data-sub="${k}" class="${(subSel||'')===k?'on':'alt'}">${n}</button>`).join('')}`:`<div>Style · ${SUBS[subSel||'']}</div>`)+(subSel==='gun'?'<div class="note">Gun Game: everyone has one gun and each elimination upgrades it. Revolver, SMG, rifle, shotgun, sniper, then back down shotgun, rifle, SMG, revolver, and finally the knife. A knife kill on the last step wins. A knife elimination also sends the victim down one step. Most progress wins when time runs out.</div>':subSel==='chamber'?'<div class="note">One in the Chamber: revolvers only, one round at a time, and you reload after every shot. Most eliminations wins.</div>':''):''}
 <h2>Map</h2>${host?Object.entries(MAPS).map(([k,m])=>`<button data-map="${k}" class="${cfg.map===k?'on':'alt'}">${m.name}</button>`).join(''):`<div>${MAPS[hostPeer()?.presence.map]?.name||MAPS.carpark.name}</div>`}
 <div class="note">${ffa?'Free For All: 2 to 8 players, six minutes, no raiders. Every elimination is a point and the most points wins (fewer deaths breaks a tie). You come back 3 seconds after going down. 150 health plus a 250 shield.':duel?'Two players, no raiders. Each round is one life: 150 health plus a 250 shield (two bars of 125). First to win 3 rounds takes the match (best of 5).':mode==='battle'?'Everyone picks a boss and you fight them all at once. Best of 5: beat every boss to win a round, lose it when the whole squad is down. Everyone starts each round with 100 health and a 250 shield (two bars); the bosses get the same extra 250. Knocked teammates can be revived.':mode==='coop'?'Fight together. Anyone who falls comes back when the team starts the next wave. Ends when the last player falls; scores add up.':'Last player alive wins. Twice the raiders, and two different bosses every wave.'}</div>
 ${host&&ffa?`<h2>Bots · ${net.bots.length} / ${BOT_MAX}</h2><div class="note">Aggressive, 50% accuracy. A real player joining takes a bot's place. Bot games pay no coins.</div><button data-bot="add" class="alt">ADD BOT</button><button data-bot="del" class="alt"${net.bots.length?'':' disabled'}>REMOVE BOT</button>`:''}
 <p>${btn('char','LOADOUT & SURVIVOR',1)}${btn('range','SHOOTING RANGE',1)}</p>
 <p>${host?`<button data-go="start"${list.length<2||wait_.length||(duel&&members().length>2)?' disabled style="opacity:.4"':''}>START MATCH</button>`:`<button data-go="ready" class="rdyb${mineOk?' set':''}" aria-pressed="${mineOk}">${mineOk?'✓ READY':'READY UP'}</button>`}${btn('leave','Leave lobby',1)}</p><p class="note">${list.length<2?'':host?(wait_.length?'Waiting for '+wait_.map(p=>nameOf(p.peer,list.findIndex(q=>q.peer===p.peer),false)).join(', ')+' to ready up.':'Everyone is ready.'):mineOk?(wait_.length?'You are ready. Waiting for the others.':'Everyone is ready. The host can start.')+' Press again to cancel.':'The host can start once everyone is ready.'}</p>${busy||net.error?`<p class="note">${busy||net.error}</p>`:''}${host&&!duel&&!ffa?'<div class="note">As host, keep this tab visible: your game runs the raiders for everyone.</div>':''}`}
let soloOpen=false,evoOpen=false,orgOpen=false;
const BOSS_ALT=['Boss guide.','Cowboy Johnny: revolver, lasso within 20 metres, rope smash if caught. Shoot him while he twirls, roll as the rope flies.','Officer Doug: rifle bursts, siren sprint every 6.5 seconds from up to 34 metres, taser locks you for 2.5 seconds for about 64 damage. Roll as he arrives.','Granny Phylis: SMG, Granny Dash within 30 metres, purse for 30 damage. Roll as she reaches you.','Niner: sniper rifle, spear tackle for 60 damage after 1.25 seconds of warning, up to 40 metres. Step sideways or roll.','Eugene: rifle bursts, and inside 10 metres he winds up and takes about 37 percent of your health with the yoyo, then rests 3.4 seconds. Aim at his chest, not the backpack.','Expell A’ Milli: sniper rifle, throws eight bills for 38 damage each within 20 metres. Get behind a wall. If it misses he pauses a blink, sprints in and spins his staff three times for about 64 damage.','Shroom Shaman: revolver, heals to full in 0.6 seconds below 75 percent, then not for 15 seconds. Attack in that window.','DeBandit: SMG, steals health from hits below 40 percent. Finish him with one big hit.'].join(' ');
// PJ is one character with three outfits, each saved as its own character id so teammates see the same one
const EVENTS=[{id:'amethyst',name:'Mystery Boss',how:['Play Original mode (any difficulty) and survive to the wave shown for your squad size. A mystery boss takes over that wave.','Beat the mystery boss to unlock a new survivor.'],tiers:[['Solo','fight the boss in wave 9, unlock in wave 10'],['Duo co-op','fight the boss in wave 12, unlock in wave 13'],['Trio co-op','fight the boss in wave 16, unlock in wave 17']],reward:'A new playable survivor with its own look and tracers.'}];
const PJ_FITS={pj:'Gold',pjB:'Purple',pjC:'Black'};
function show(name){if(name==='main'&&nameNeeded())name='dname';if(name==='lobby')RANGE.toMenu();const prev=screen_;screen_=name;if(typeof ACCT!=='undefined')ACCT.bank(name);const c=$('card');$('menu').style.display='flex';setMusic(true);let h='';
 const enter_=name==='main'&&prev!=='main';$('menu').classList.toggle('home',name==='main');$('menu').classList.toggle('fresh',enter_||$('menu').classList.contains('fresh')&&name==='main');
 const pick=(go,label,small)=>`<button data-go="${go}" class="alt">${label}${small?`<small>${small}</small>`:''}</button>`;
 if(name==='welcome'||name==='dname'){const pad=usingPad(),keys_='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map(k=>`<button data-wk="${k}" class="alt wk">${k}</button>`).join('')+'<button data-wk="_SP" class="alt wk wide">SPACE</button><button data-wk="_DEL" class="alt wk wide">DELETE</button>';
  if(name==='dname')h=`<div class="kicker">SIGNED IN WITH DISCORD</div><h1 data-t="PICK YOUR NAME"><span>PICK</span> <span>YOUR</span> <span>NAME</span></h1><p class="tag">This is what other players see above your head, in the kill feed and on the leaderboards.</p><div class="stack"><input type="text" id="gname" maxlength="16" value="${dnDraft}" placeholder="${pad?'':'Type a name'}" autocomplete="off" spellcheck="false" aria-label="Display name" ${pad?'readonly':''}><div class="note" id="dnerr">${dnErr||'3 to 16 letters or numbers. You can change it any time in the Store.'}</div>${btn('dnpick',dnBusy?'SAVING…':'SAVE NAME')}${pad?`<div class="wkeys">${keys_}</div>`:''}${btn('dnlater','Not now',1)}</div>`;
  else h=`<div class="kicker">BEFORE YOU DROP IN</div><h1 data-t="WELCOME"><span>WELCOME</span></h1><p class="tag">Pick a display name. Other players see it above your head and in the kill feed.</p><div class="stack"><input type="text" id="gname" maxlength="16" value="${welcomeName().replace(/"/g,'')}" autocomplete="off" aria-label="Display name" ${pad?'readonly':''}><div class="note">${pad?'Use the keyboard below to change it.':'Press Backspace or start typing to change it.'}</div>${btn('wplay','PLAY<small>as '+welcomeName().replace(/[<>&"]/g,'')+'</small>')}${pad?`<div class="wkeys">${keys_}</div>`:''}${ACCT.enabled()?btn('signin','SIGN IN WITH DISCORD<small>earn coins, keep your name and skins</small>',1):''}</div>`}
 else if(name==='main')h=`<div class="kicker">8 BOSSES · SOLO AND SQUAD</div><h1 data-t="LAST WAVE"><span>LAST</span> <span>WAVE</span></h1><p class="tag">Who Will Survive?</p><div class="stack">
<button data-go="soloMenu" aria-expanded="${soloOpen}">SINGLE PLAYER ${soloOpen?'▴':'▾'}</button>${soloOpen?`<div class="drop"><button data-go="orgMenu" class="alt" aria-expanded="${orgOpen}">Original ${orgOpen?'▴':'▾'}<small>Waves of raiders</small></button></div>${orgOpen?`<div class="drop tiers">${pick('org-easy','Easy','New here? Start with this')}${pick('org-normal','Normal','Standard')}${pick('org-hard','Hard','More raiders, tougher bosses')}${pick('org-hardcore','Hardcore','Biggest waves, toughest bosses')}</div>`:''}<div class="drop"><button data-go="evoMenu" class="alt" aria-expanded="${evoOpen}">Evolved ${evoOpen?'▴':'▾'}<small>Dual Wielding Bosses</small></button></div>${evoOpen?`<div class="drop tiers">${pick('evo-easy','Easy','-25% health, shield')}${pick('evo-normal','Normal','Standard')}${pick('evo-hard','Hard','+25% health, shield')}${pick('evo-hardcore','Hardcore','+50% health, shield')}</div>`:''}<div class="drop"><button data-go="battle" class="alt">Boss Battle<small>Pick a boss, best of 5</small></button></div>`:''}
${btn('create','CREATE LOBBY')}${btn('join','JOIN LOBBY',1)}${relay()?btn('browsepub','PUBLIC LOBBIES',1):''}${btn('range','SHOOTING RANGE<small>The Midway · warm up, no waves</small>',1)}${btn('maps',`SELECT MAP<small>${MAPS[cfg.map]?.name||MAPS.carpark.name}</small>`,1)}${btn('char','SELECT CHARACTER',1)}${LB.on()?btn('lb','LEADERBOARDS',1):''}${ACCT.enabled()&&ACCT.ready?(ACCT.signed?btn('store',`STORE<small>${ACCT.user.coins.toLocaleString('en-US')} coins</small>`,1):btn('signin','SIGN IN<small>Discord · earn coins and unlock skins</small>',1)):''}${btn('bosses','MEET YOUR BOSSES',1)+btn('events',`SPECIAL EVENTS<small>${EVENTS.filter(e=>hasChief(e.id)).length} of ${EVENTS.length} completed</small>`,1)}${btn('settings','SETTINGS',1)}</div><p class="note">${busy||net.error||'Controller or mouse and keyboard. Click or press a button to start the music.'}</p><div class="embers">${'<i></i>'.repeat(18)}</div>`;
 if(name==='char'){const l=loadout();h=`<h1>SELECT YOUR SURVIVOR</h1><div class="note">Pick a character on the right or here. Looks only: every character plays the same.</div><h2>Character</h2><div class="grid">${Object.entries(SKINS.names).filter(([v])=>(!PJ_FITS[v]||v==='pj')&&v!=='potstickerG'&&v!=='nomadW'&&v!=='skyshredB'&&(v!=='amethyst'||hasChief('amethyst'))).map(([v,n])=>{const pj=v==='pj',on=pj?!!PJ_FITS[cfg.character]:v==='skyshred'?cfg.character==='skyshred'||cfg.character==='skyshredB':v==='potsticker'?cfg.character==='potsticker'||cfg.character==='potstickerG':cfg.character===v;return`<button data-char="${pj?(on?cfg.character:PJ_FITS[cfg.pjFit]?cfg.pjFit:'pj'):v==='skyshred'&&on?cfg.character:v}" class="${on?'on':'alt'}">${n}</button>`}).join('')}${UNLOCK.locked('amethyst')?UNLOCK.tile('amethyst'):''}${Object.entries(ACCT.STORE).filter(([id,it])=>it.char&&ACCT.owns(id)).map(([id,it])=>`<button data-char="${it.char}" class="${cfg.character===it.char?'on':'alt'}">${it.name}</button>`).join('')}</div>${cfg.character==='potsticker'||cfg.character==='potstickerG'?`<h2>Chumlee outfit</h2><div class="grid fits">${[['potsticker','Classic'],['potstickerG','Gilded']].map(([v,n])=>`<button data-char="${v}" class="${cfg.character===v?'on':'alt'}">${n}</button>`).join('')}</div>`:''}${cfg.character==='skyshred'||cfg.character==='skyshredB'?`<h2>Sky Shred outfit</h2><div class="grid fits">${[['skyshred','Light Wash'],['skyshredB','Black &amp; Grey']].map(([v,n])=>`<button data-char="${v}" class="${cfg.character===v?'on':'alt'}">${n}</button>`).join('')}</div>`:''}${cfg.character==='nomad'||cfg.character==='nomadW'?`<h2>Dune Nomad outfit</h2><div class="grid fits"><button data-char="nomad" class="${cfg.character==='nomad'?'on':'alt'}">Classic</button>${ACCT.owns('wild')?`<button data-char="nomadW" class="${cfg.character==='nomadW'?'on':'alt'}">Wild Side</button>`:`<button data-go="store" class="alt">Wild Side · Store</button>`}</div>`:''}${PJ_FITS[cfg.character]?`<h2>PJ outfit</h2><div class="grid fits">${Object.entries(PJ_FITS).map(([v,n])=>`<button data-char="${v}" class="${cfg.character===v?'on':'alt'}">${n}</button>`).join('')}</div>`:''}<h2>Weapons: pick 2</h2><div class="grid">${PICKABLE.map(i=>`<button data-gun="${i}" class="${l.includes(i)?'on':'alt'}">${l.includes(i)?l.indexOf(i)+1+'. ':''}${WEAPONS[i].name}</button>`).join('')}<button class="on" disabled>3. KNIFE</button>${UNLOCK.tile('bazooka')}</div><div class="note">LOCKED survivor: ${UNLOCK.how('amethyst')}<br>LOCKED weapon: ${UNLOCK.how('bazooka')}</div><h2>Shield colour</h2><div class="sws">${SHIELD_OPTS.map(([k,n])=>`<button data-shield="${k}" class="sw${(cfg.shieldCol||'cyan')===k?' on':''}" style="background:${SHIELD_BG(k)}" title="${n}" aria-label="${n}"></button>`).join('')}</div><div class="note">${(SHIELD_OPTS.find(o=>o[0]===(cfg.shieldCol||'cyan'))||SHIELD_OPTS[0])[1]} · how your shield looks when it breaks. Others see it in Duel and Free For All.</div><h2>SMG skin</h2><div class="grid fits">${[['','Standard'],['goldrush','Gold'],['sugarskull','Skull']].map(([v,n])=>`<button data-smgskin="${v}" class="${(cfg.smgSkin||'')===v?'on':'alt'}">${n}</button>`).join('')}</div>${ACCT.signed?`<h2>Rifle skin</h2><div class="grid fits"><button data-rk="" class="${cfg.rifleSkin?'alt':'on'}">Standard</button>${Object.entries(ACCT.STORE).filter(([id,it])=>it.gun!==undefined&&ACCT.owns(id)).map(([id,it])=>`<button data-rk="${id}" class="${cfg.rifleSkin===id?'on':'alt'}">${it.name}</button>`).join('')}</div>`:''}<p class="note">A new pick replaces your older one. The knife always comes with you: ${usingPad()?'hold the switch button for 1.5 seconds':'hold '+keyName(cfg.kb.melee)} to draw it.</p><p>${btn('main','DONE')}</p>`}
 if(name==='maps')h=`<h1>SELECT MAP</h1><div class="maps">${Object.entries(MAPS).map(([k,m])=>`<button data-map="${k}" class="${cfg.map===k?'on':'alt'}" aria-pressed="${cfg.map===k}"><img src="map-${k}.jpg" alt=""><b>${m.name}</b><small>${m.note}</small></button>`).join('')}</div><p>${btn('main','DONE')}</p><p class="note">${busy||net.error||'Used for Single Player, Evolved and any lobby you host.'}</p>`;
 if(name==='battle')h=BB.html();
 if(name==='bosses')h=`<p class="top">${btn('main','BACK')}</p>`+BOSSUI.html();
 $('menu').classList.toggle('pre',!['main','pause','gear','dead'].includes(name)&&!(name==='settings'&&returnTo==='pause')&&!(name==='char'&&state==='play'));$('menu').classList.toggle('side',name==='char');$('menu').classList.toggle('lob',name==='lobby');$('menu').classList.toggle('vic',name==='dead'&&/YOU WIN|CLEARED|VICTORY|TIED FOR FIRST/.test(result));$('menu').classList.toggle('wide',name==='maps'||name==='bosses'||name==='battle');if(name!==prev)$('menu').scrollTop=0;
 if(name==='join')h=`<h1>JOIN LOBBY</h1>${usingPad()?[0,1,2,3].map(i=>`<label><span>Letter ${i+1}</span><input type="range" data-letter="${i}" min="0" max="${ABC.length-1}" value="${Math.max(0,ABC.indexOf(codeDraft[i]))}"><output>${codeDraft[i]}</output></label>`).join(''):`<input type="text" id="code" maxlength="4" placeholder="CODE" autocomplete="off" aria-label="Join code">`}<p>${btn('dojoin','JOIN')}${btn('main','Back',1)}</p><p class="note">${busy||net.error}</p>`;
 if(name==='browse')h=browseHTML();
 if(name==='lb')h=LB.html();
 if(name==='store')h=ACCT.html();
 else if(name==='events')h=`<div style="text-align:left"><h1 style="text-align:center">SPECIAL EVENTS</h1>${EVENTS.map(e=>{const d=hasChief(e.id);return`<div class="evt" style="border:2px solid ${d?'#5fe08a':'#ff6a20'};background:#000c;padding:.8em 1em;margin:.6em 0;font-size:.85em"><div style="margin:0 auto .6em;width:64px;height:80px;display:flex;align-items:center;justify-content:center;background:#1a1410;border:2px solid #7a5a30;font-size:54px;font-weight:900;line-height:1;color:#ffb347">${d?'\u2605':'?'}</div><div><b style="font-size:1.25em">${d?'Amethyst \u00b7 Chief':e.name}</b> <span style="float:right;color:${d?'#5fe08a':'#ffb347'}">${d?'COMPLETED':'ACTIVE'}</span><p style="margin:.4em 0">${e.how[0]}</p><ul style="margin:.3em 0 .3em 1.2em;padding:0">${e.tiers.map(t=>`<li><b>${t[0]}:</b> ${t[1]}</li>`).join('')}</ul><p style="margin:.4em 0">${e.how[1]}</p><p style="margin:.4em 0"><b>Reward:</b> ${e.reward}</p></div></div>`}).join('')}<p style="text-align:center">${btn('main','BACK',1)}</p></div>`;
 if(name==='lobby')menuSig=lobbySig(h=lobbyHTML());
 if(name==='gear'){const l=loadout();h=`<h1>LOADOUT</h1><p class="note">Pick two guns. They take effect straight away.${net.match?' The match keeps running.':''}</p><div class="stack">${PICKABLE.map(i=>`<button data-pg="${i}" class="${l.includes(i)?'':'alt'}">${l.includes(i)?'&#9654; ':''}${WEAPONS[i].name}<small>${l.includes(i)?'In your loadout':'Tap to swap in'}</small></button>`).join('')}${btn('pause','BACK',1)}</div>`}
 else if(name==='pause')h=RANGE.on?(menuSig=lobbySig(RANGE.pauseHTML()),RANGE.pauseHTML()):`<h1>${net.match?'MENU':'PAUSED'}</h1>${net.match?'<p class="note">The match keeps running.</p>':''}<div class="stack">${btn('resume','RESUME')}${btn('gear','LOADOUT',1)}${btn('settings','SETTINGS',1)}${net.match?'':btn('restart','RESTART',1)}${btn('quit','QUIT TO MENU',1)}</div>`;
 if(name==='dead')h=result;if(name==='dname'&&prev!=='dname')setTimeout(()=>{if(screen_==='dname'){welcomeEdited=true;const i=$('gname');if(i&&!usingPad())i.focus()}},0);
 if(name==='settings')h=settingsHTML();
 const f=document.activeElement,key=f&&c.contains(f)?['go','tab','set','toggle','bind','mode','char','gun','map','join','pub','tier','evo','bs','bev','bt','smgskin','item','shield','bot','bbp','bbt'].map(k=>f.dataset[k]!==undefined?`[data-${k}="${f.dataset[k]}"]${f.dataset.v!==undefined?`[data-v="${f.dataset.v}"]`:''}`:'').join(''):'';
 c.innerHTML=h;if(key){const n=c.querySelector(key);if(n)n.focus()}drawCross(true);if(typeof STAGE!=='undefined')STAGE.sync(name)}
const SHIELD_BG=k=>{if(k==='shaman')return'conic-gradient(#ff4040,#ffd23a,#4ae06a,#3ab0ff,#a060ff,#ff4040)';const c=i=>'#'+((BREAK_COL[SHIELD_KEY[k]]||[0x8fe8ff,0x8fe8ff])[i]).toString(16).padStart(6,'0');return`linear-gradient(90deg,${c(0)} 50%,${c(1)} 50%)`};
function back(){if(screen_==='gear')return show('pause');if(screen_==='bosses'&&BOSSUI.up())return;if(screen_==='settings'){saveCfg();show(returnTo)}else if(screen_==='pause')resume();else if(['join','browse','char','maps','bosses','lb','store','battle'].includes(screen_)){net.error='';if(screen_==='char'){P.weapon=loadout()[0];showWeapon(me,P.weapon)}show(screen_==='char'&&net.lobby&&!net.match?'lobby':'main')}}
function hideMenu(){if(typeof STAGE!=='undefined')STAGE.hide();$('menu').style.display='none';screen_='';if(document.activeElement)document.activeElement.blur();setMusic(false)}
function play(){state='play';overlay=false;clearInput();hideMenu();startAudio();lock()}
// fetches and sets up a map, with a note on screen while it loads. False if it could not be done
async function pickMap(id){net.error='';const slow=id==='ciao'&&!(typeof CIAO!=='undefined'&&CIAO.ready)||id==='canal'&&!CANAL.made||id==='southwood'&&!SOUTHWOOD.made,at=screen_;if(slow){busy='Loading '+MAPS[id].name+'…';if(at)show(at);await wait(30)}
 try{await setMap(id);return true}catch(e){net.error=e.message;cfg.map='carpark';saveCfg();if(net.role==='host')send({map:'carpark'});setMap('carpark');return false}finally{if(slow||net.error){busy='';if(screen_)show(screen_)}}}
async function solo(){BB.off();if(busy||!await pickMap(cfg.map))return;party=1;net.role=null;net.match=0;net.mode='coop';net.evo=net.sub=net.msub='';clearMates();bandana=Math.random()<.5?0x2f7bff:0xff2a3a;resetMatch();waveWait=CINE.len+1.6;CINE.start();play()}
function pause(){if(state!=='play'||overlay)return resume();clearInput();if(net.match||RANGE.on)overlay=true;else state='pause';if(document.pointerLockElement)document.exitPointerLock();show('pause')}
function resume(){if(screen_!=='pause')return;play()}
function died(){clearInput();if(!net.match){finish([{name:'You',k:kills,t:matchTime,s:score(kills,matchTime),acc:accuracy()}],'solo')}}
// all eight Evolved bosses down: score the run (seconds x accuracy %) and log it
function completed(){clearInput();const t=evoDone,acc=accuracy();finish([{name:'You',k:kills,t,s:t*100/Math.max(acc,1),acc}],'solo',{done:true})}
function runLog(){try{const l=JSON.parse(localStorage.getItem('lastwave-runs'));return Array.isArray(l)?l.map(r=>({...r,s:r.t*100/Math.max(r.acc||0,1)})):[]}catch(e){return[]}}
function finish(rows,mode,res){net.ended=mode==='duel'&&res!==null;if(net.ended){net.rq=false;send({rq:0})}state='dead';overlay=false;clearInput();if(document.pointerLockElement)document.exitPointerLock();
 const evo=evoMode&&mode==='solo',done=!!res?.done,rv=mode==='coop'&&rows.some(r=>'rz'in r),line=r=>`<tr><td>${r.name}${r.win?' 🏆':''}</td><td>${r.k} kills</td><td>${fmt(r.t)} s</td><td>${Math.round(r.acc||0)}%</td>${evo?'':`<td><b>${fmt(r.s)}</b></td>`}${rv?`<td>${r.rz||0}</td><td>${r.rb||0}</td>`:''}</tr>`;
 const me_=rows.find(r=>/you/i.test(r.name))||rows[0],total=rows.reduce((a,r)=>a+r.s,0),final=mode==='coop'?total:me_.s;
 const acc=`<div class="acc">Accuracy <b>${Math.round(me_.acc||0)}%</b></div>`,head=`<table><tr><th></th><th>Kills</th><th>Time</th><th>Accuracy</th>${evo?'':'<th>Score</th>'}${rv?'<th>Teammates revived</th><th>Revived by teammate</th>':''}</tr>${rows.map(line).join('')}</table>`;
 let body,title;
 if(evo){const tier=EVO[evoTier][0];title=done?`EVOLVED CLEARED · ${tier.toUpperCase()}`:`DOWN · EVOLVED ${tier.toUpperCase()}`;
  let log=runLog();if(done){log=[...log,{d:evoTier,t:me_.t,acc:me_.acc,s:final,at:Date.now()}].slice(-60);try{localStorage.setItem('lastwave-runs',JSON.stringify(log))}catch(e){}}
  const top=log.filter(r=>r.d===evoTier).sort((a,b)=>a.s-b.s).slice(0,5);
  body=(done?`<div class="note">Final score${top[0]&&final<=top[0].s?' · NEW BEST':''}</div><div class="code" style="letter-spacing:1px">${fmt(final)}</div>`:`<p>${Math.max(0,wave-1)} of 8 bosses down. A score is logged only when all 8 fall.</p>`)+acc+head+
   `<p class="note">Golf rules: lowest score wins. Score = seconds to clear × 100 ÷ accuracy %, so a faster, more accurate run scores lower (100% accuracy = your time).</p>`+(top.length?`<h2>${tier} run log</h2><table>${top.map((r,i)=>`<tr><td>${i+1}.</td><td><b>${fmt(r.s)}</b></td><td>${fmt(r.t)} s</td><td>${Math.round(r.acc)}%</td><td>${new Date(r.at).toLocaleDateString()}</td></tr>`).join('')}</table>`:'')}
 else{const bk=evoTier==='normal'?'lastwave-best':'lastwave-best-'+evoTier;let best=0;try{best=+localStorage.getItem(bk)||(evoTier==='normal'?+localStorage.getItem('nucd-best'):0)||0}catch(e){}
  if(mode==='solo'&&final>best){try{localStorage.setItem(bk,final)}catch(e){}}
  title=mode==='solo'?(evoTier==='normal'?'DOWN':'DOWN · '+EVO[evoTier][0].toUpperCase()):mode==='coop'?(res?.win===true?'EVOLVED CLEARED · '+EVO[evoTier][0].toUpperCase():'SQUAD WIPED'):mode==='ffa'?(me_.win?(rows.filter(r=>r.win).length>1?'TIED FOR FIRST':'VICTORY'):'#'+me_.rank+' OF '+rows.length):mode==='duel'?(me_.win?'VICTORY':rows.some(r=>r.win)?'DEFEAT':res===null?'MATCH OVER':'DRAW'):me_.win?'YOU WIN':'MATCH OVER';
  body=mode==='ffa'?ffaBody(rows):mode==='duel'?`<table><tr><th></th><th>Rounds won</th><th>Accuracy</th></tr>${rows.map(r=>`<tr><td>${r.name}${r.win?' 🏆':''}</td><td>${r.k}</td><td>${Math.round(r.acc||0)}%</td></tr>`).join('')}</table><p class="note">${res===null?net.error:''}</p>`:`<div class="note">${mode==='coop'?'Team score':'Final score'}</div><div class="code" style="letter-spacing:1px">${fmt(final)}</div>${acc}${head}<p class="note">Score = kills × 1.35 × seconds alive.${mode==='solo'?' Best: '+fmt(Math.max(best,final)):''}${res===null?' '+net.error:''}</p>`}
 const isWin=/YOU WIN|CLEARED|VICTORY|TIED FOR FIRST/.test(title),vs=isWin?`<div class="vsub">${evo||(mode==='coop'&&evoMode)?'ALL 8 BOSSES DOWN':mode==='duel'?'LAST ONE STANDING':mode==='ffa'?'MOST ELIMINATIONS':'EVERY WAVE IS DOWN'}</div><div class="vstats"><div><b>${me_.k||0}</b><i>${mode==='duel'?'ROUNDS':'KILLS'}</i></div><div><b>${fmt(me_.t||0)}</b><i>SECONDS</i></div><div><b>${Math.round(me_.acc||0)}%</b><i>ACCURACY</i></div>${mode==='duel'||mode==='ffa'?'':`<div><b>${fmt(final)}</b><i>SCORE</i></div>`}</div><div class="vstamp"><b>${mode==='ffa'||mode==='duel'?'#1':'★'}</b><i>SURVIVOR</i></div>`:'';
 result=`<h1>${title}</h1>${vs}${body}<div id="lbbox"></div><div id="coinbox"></div><p>${mode==='solo'?btn('restart','PLAY AGAIN'):mode==='duel'&&net.lobby&&res!==null?btn('rematch','REMATCH')+'<div class="note" id="rmstat"></div>'+btn('tolobby','BACK TO LOBBY',1):net.lobby&&res!==null?btn('tolobby','BACK TO LOBBY'):''}${btn('quit','MAIN MENU',1)}</p>`;show('dead');if(typeof ACCT!=='undefined'){const on_=net.match||mode==='solo';!(net.botMatch&&mode==='ffa')&&ACCT.afterRun(mode,evo,evoTier,done,{hk:mode==='duel'||mode==='ffa'?0:hkills,rv:me_.rz||0,c1:me_.c1||0,c2:me_.c2||0,gk:mode==='ffa'&&typeof giggleKills==='number'?giggleKills:0,k:me_.k||0,t:me_.t||0,bosses:evo?(done?8:Math.max(0,wave-1)):mode==='coop'&&evoMode&&me_.win?8:Math.max(0,wave-1)*(mode==='survival'?2:1),players:mode==='solo'?1:rows.length,win:evo?done:!!me_.win})}if(typeof LB!=='undefined')LB.afterRun(mode,evo,evoTier,done,{v:final,k:me_.k||0,t:me_.t||0,acc:me_.acc||0})}
let welcomed=false,welcomeEdited=false;
// signed in with Discord but no display name yet: asked before the main menu, with an empty box. Only straight after signing in (acct.js leaves the mark), never for players who were already signed in; saving or "Not now" clears it
let dnDraft='',dnErr='',dnBusy=false;const newSign={get on(){try{return localStorage.getItem('lastwave-newsign')==='1'}catch(e){return false}},clear(){try{localStorage.removeItem('lastwave-newsign')}catch(e){}}};
function nameNeeded(){try{if(!ACCT.user||net.lobby||state==='play'||!newSign.on)return false;if(ACCT.user.dn){newSign.clear();return false}return true}catch(e){return false}}
function askName(){show('dname');welcomeEdited=true;const i=$('gname');if(i&&!usingPad()){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
async function pickName(){if(dnBusy)return;const v=(($('gname')||{}).value||'').trim().replace(/\s+/g,' ');dnDraft=v.replace(/[^A-Za-z0-9 _.\-]/g,'');
 if(!/^[A-Za-z0-9][A-Za-z0-9 ._-]{1,14}[A-Za-z0-9]$/.test(v)){dnErr=v?'Use 3 to 16 letters, numbers, spaces, dots, dashes or underscores, starting and ending with a letter or number.':'Type a name first.';return askName()}
 dnBusy=true;askName();const e=await ACCT.setDisplay(v);dnBusy=false;dnErr=e;if(!e){dnDraft='';welcomed=true;newSign.clear()}if(screen_==='dname')e?askName():show('main')}
addEventListener('keydown',e=>{if(screen_==='dname'&&e.key==='Enter'&&e.target.id==='gname'){e.preventDefault();pickName()}},true);
const welcomeStock=()=>cfg.guestName||(cfg.guestName='Goat Fugger '+(1+Math.floor(Math.random()*99)),saveCfg(),cfg.guestName);
const welcomeName=()=>welcomeStock();
function welcomeNeeded(){try{return!welcomed&&!ACCT.user&&!window.LW_NOWELCOME}catch(e){return false}}
// on the welcome screen the stock name is replaced by the first key you press (a Backspace clears it all)
addEventListener('keydown',e=>{if(screen_!=='welcome'||e.target.id!=='gname'||welcomeEdited)return;if(e.key==='Backspace'||e.key.length===1&&!e.ctrlKey&&!e.metaKey){welcomeEdited=true;e.target.value=''; if(e.key==='Backspace')e.preventDefault()}},true);
addEventListener('input',e=>{if(e.target.id==='gname'){const pl=document.querySelector('[data-go=wplay] small');if(pl)pl.textContent='as '+(cleanDn(e.target.value)||welcomeStock())}});
function quit(){BB.off();CINE.stop();evoMode=false;stopTheme();state='menu';overlay=false;leaveLobby();party=1;resetMatch();net.error='';show('main');if(mapId!==cfg.map)pickMap(cfg.map)}
async function lobbyTask(fn){if(busy)return;busy='Connecting…';net.error='';show(screen_);try{await fn();busy='';show('lobby')}catch(e){busy='';net.error=e&&e.code?'Could not connect to the lobby ('+e.code+').':e.message;show(screen_)}}
$('bank').addEventListener('click',()=>{startAudio();show('store')});
$('card').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;startAudio();const d=t.dataset;if(BOSSUI.click(d)||BB.click(d))return;
 if(d.pg!==undefined&&ffaSub()){show('gear');return}
 if(d.pg!==undefined){RANGE.clearPick();const i=+d.pg,l=loadout();if(!l.includes(i)){cfg.loadout=[l[1],i];saveCfg();if(P.weapon!==KNIFE&&P.weapon!==ROCKET&&!loadout().includes(P.weapon)){stopReload();P.reload=0;P.tapped=false;pickWeapon(loadout()[0])}}show('gear');return}
 if(d.wk!==undefined){const i=$('gname');if(i){let v=welcomeEdited?i.value:'';welcomeEdited=true;v=d.wk==='_DEL'?v.slice(0,-1):v+(d.wk==='_SP'?' ':d.wk);i.value=v.slice(0,16);const pl=document.querySelector('[data-go=wplay] small');if(pl)pl.textContent='as '+(cleanDn(i.value)||welcomeStock())}return}
 if(d.bot!==undefined){botEdit(d.bot)}
 else if(d.gun!==undefined){const i=+d.gun,l=loadout();if(!l.includes(i)){cfg.loadout=[l[1],i];saveCfg()}P.weapon=i;showWeapon(me,i);show('char')}
 else if(d.shield!==undefined){cfg.shieldCol=d.shield;saveCfg();show('char')}
 else if(d.rk!==undefined){ACCT.equip(d.rk)}
 else if(d.smgskin!==undefined){cfg.smgSkin=d.smgskin;saveCfg();setSmgSkin(me,cfg.smgSkin);show('char')}
 else if(d.char){{const si=Object.entries(ACCT.STORE).find(([id,it])=>it.char===d.char);if(si&&!ACCT.owns(si[0]))return}cfg.character=d.char;if(PJ_FITS[d.char])cfg.pjFit=d.char;saveCfg();setCharacter();show('char')}
 else if(d.tab){tab=d.tab;show('settings')}
 else if(d.set){cfg[d.set]=d.set==='cap'||d.set==='dn'||d.set==='fp'?+d.v:d.v;saveCfg();clearInput();applyGraphics();show('settings')}
 else if(d.toggle){cfg[d.toggle]=!cfg[d.toggle];saveCfg();applyGraphics();show('settings')}
 else if(d.bind){waiting={a:d.bind,dev:usingPad()?'pad':'kb'};show('settings')}
 else if(d.pub!==undefined)setPublic(d.pub==='1');
 else if(d.join){if(!busy)lobbyTask(()=>enter(d.join,false))}
 else if(d.sub!==undefined)setSub(d.sub);else if(d.mode)setMode(d.mode);else if(d.evo!==undefined)setEvo(d.evo);else if(d.tier!==undefined)setTier(d.tier);
 else if(d.lbt)LB.pick(d.lbt);
 else if(d.map){if(busy)return;if(net.role==='host')hostMap(d.map);else{cfg.map=d.map;saveCfg();show(screen_);pickMap(d.map)}}
 else switch(d.go){
  case'soloMenu':soloOpen=!soloOpen;evoOpen=orgOpen=false;$('menu').classList.remove('fresh');show('main');break;
  case'orgMenu':orgOpen=!orgOpen;evoOpen=false;$('menu').classList.remove('fresh');show('main');break;
  case'evoMenu':evoOpen=!evoOpen;orgOpen=false;$('menu').classList.remove('fresh');show('main');break;
  case'solo':case'org-easy':case'org-normal':case'org-hard':case'org-hardcore':evoMode=false;evoTier=d.go.startsWith('org-')?d.go.slice(4):'normal';soloOpen=evoOpen=orgOpen=false;leaveLobby();solo();break;
  case'evo-easy':case'evo-normal':case'evo-hard':case'evo-hardcore':evoMode=true;evoTier=d.go.slice(4);soloOpen=evoOpen=orgOpen=false;leaveLobby();solo();break;
  case'restart':if(BB.on){BB.solo1();break}leaveLobby();solo();break;
  case'battle':net.error='';state='menu';show('battle');break;case'bbstart':BB.solo1();break;
  case'create':lobbyTask(createLobby);break;
  case'join':net.error='';show('join');break;
  case'browse':net.error='';show('browse');loadBrowse();break;
  case'browsepub':browseMode='';net.error='';show('browse');loadBrowse();break;
  case'browseffa':browseMode='ffa';net.error='';show('browse');loadBrowse();break;
  case'browseall':browseMode='';show('browse');loadBrowse();break;
  case'createffa':lobbyTask(async()=>{await createLobby();setMode('ffa')});break;
  case'dojoin':{const c=($('code')?$('code').value:codeDraft).toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4){net.error='Enter all 4 letters.';show('join')}else lobbyTask(()=>enter(c,false));break}
  case'start':startNet();break;
  case'ready':toggleReady();break;
  case'range':RANGE.enter();break;case'rlobby':show('lobby');break;
  case'leave':case'quit':quit();break;
  case'rematch':askRematch();break;
  case'tolobby':state='menu';show(net.lobby?'lobby':'main');break;
  case'main':{const fromChar=screen_==='char';if(fromChar){P.weapon=loadout()[0];showWeapon(me,P.weapon)}show(fromChar&&net.lobby&&!net.match?'lobby':'main')}break;
  case'char':show('char');break;
  case'maps':net.error='';show(d.go);break;
  case'bosses':net.error='';BOSSUI.reset();show('bosses');break;
  case'store':net.error='';ACCT.load();show('store');break;
  case'signin':ACCT.signIn();break;
  case'wplay':{const v=cleanDn((($('gname')||{}).value)||'')||welcomeStock();cfg.guestName=v;saveCfg();welcomed=true;show('main')}break;
  case'signout':ACCT.signOut();break;case'dnpick':pickName();break;case'dnlater':newSign.clear();dnErr='';show('main');break;
  case'dnsave':ACCT.setDisplay(($('dname')||{}).value||'');break;
  case'buy':ACCT.buy(d.item);break;
  case'equip':ACCT.equip(d.item);break;
  case'unequip':ACCT.equip('');break;
  case'wear':{const it=ACCT.STORE[d.item];if(it&&it.char&&ACCT.owns(d.item)){cfg.character=it.char;saveCfg();setCharacter();show('store')}break}
  case'wearOff':{const it=ACCT.STORE[d.item];cfg.character=(it&&it.base)||'nomad';saveCfg();setCharacter();show('store');break}
  case'lb':LB.open();break;
  case'lbsave':LB.saveName();break;
  case'resume':resume();break;case'gear':show('gear');break;case'pause':show('pause');break;
  case'settings':returnTo=screen_;show('settings');break;
  case'back':back();break;
  case'reset':cfg={...DEF(),character:cfg.character,map:cfg.map,smgSkin:cfg.smgSkin};saveCfg();applyGraphics();applyHud();setVolumes();show('settings')}});
$('card').addEventListener('input',e=>{const{k,letter}=e.target.dataset;
 if(letter!==undefined){codeDraft=codeDraft.slice(0,+letter)+ABC[+e.target.value]+codeDraft.slice(+letter+1);e.target.nextElementSibling.textContent=ABC[+e.target.value]}
 if(!k)return;cfg[k]=+e.target.value;e.target.nextElementSibling.textContent=FMT[k]?FMT[k](cfg[k]):Math.round(cfg[k]*100)+'%';saveCfg();applyGraphics();applyHud();setVolumes();drawCross(true);if(HAPTICS[k])buzz(k,true)});
// a client in the lobby starts when the host does
function watchHost(){if(net.role!=='client'||net.match||state==='play'&&!RANGE.on)return;const s=hostPeer()?.presence;
 if(!hostPeer()){net.error='The host closed the lobby.';leaveLobby();if(state!=='dead')show('main');return}
 if(s.m&&s.m!==net.lastSeen&&Array.isArray(s.party)&&s.party.includes(myself()?.peer)){net.lastSeen=s.m;const lobby=net.lobby;RANGE.going();pickMap(MAPS[s.map]&&s.map!=='range'?s.map:'carpark').then(ok=>{if(ok&&net.lobby===lobby&&!net.match)beginMatch(s.m,s.col,s.party,s.mode,s.evo,s.tier,s.sub,s.bb)})}}

function applyHud(){const s=document.documentElement.style;s.setProperty('--hx',cfg.hud*100+'vw');s.setProperty('--hy',cfg.hud*100+'vh');s.setProperty('--brk',cfg.brkText);s.setProperty('--hitk',cfg.hitSize)}
// ---------- crosshair ----------
let crossKey='';
function paint(c,spread){const g=c.getContext('2d'),x=c.width/2,y=c.height/2,s=cfg.xSize,t=cfg.xThick,gap=cfg.xGap+spread;g.clearRect(0,0,c.width,c.height);
 const draw=(color,extra)=>{g.strokeStyle=g.fillStyle=color;g.lineWidth=t+extra;g.lineCap='butt';g.beginPath();const sh=cfg.xShape;
  if(sh==='cross'||sh==='tee')for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(sh==='tee'&&b===-1)continue;g.moveTo(x+a*(gap-extra/2),y+b*(gap-extra/2));g.lineTo(x+a*(gap+s+extra/2),y+b*(gap+s+extra/2))}
  if(sh==='circle')g.arc(x,y,gap+s/2+2,0,7);
  if(sh==='chevron'){g.moveTo(x-s-spread,y+s+spread);g.lineTo(x,y);g.lineTo(x+s+spread,y+s+spread)}
  g.stroke();g.beginPath();g.arc(x,y,(sh==='dot'?Math.max(1.5,s/3):t/2)+extra/2,0,7);g.fill()};
 draw('#000',2);draw(cfg.xColor,0)}
function drawCross(force,spread=0){const key=spread.toFixed(0)+cfg.xShape+cfg.xSize+cfg.xThick+cfg.xGap+cfg.xColor;
 if(force||key!==crossKey){crossKey=key;paint($('cross'),spread)}const p=$('preview');if(force&&p)paint(p,0)}

// ---------- main loop ----------
let last=performance.now(),lastDraw=0,frames=0,ft=0,spread=0;
function loop(now){requestAnimationFrame(loop);
 if(cfg.cap&&now-lastDraw<1000/cfg.cap-2)return;lastDraw=now;
 const dt=Math.min(.05,(now-last)/1000);last=now;frames++;ft+=dt;if(ft>=.5){$('fps').textContent=cfg.showFps?Math.round(frames/ft)+' FPS':'';frames=ft=0}
 poll();rematchTick();
 if(state==='play')tick(dt);else camera(dt);
 watchHost();
 TRC.step();
 hud(dt);MAGMA.step(dt);BODY.UT.value=performance.now()/1000%600;R.render(scene,cam);BODY.work(state==='play'?1.2:9)}
function tick(dt){T+=dt;
 stepRevive(dt);if(P.alive){if(CINE.on)CINE.hold();else{matchTime+=dt;padLook(dt);stepPlayer(dt)}poseMe(dt)}else if(P.kn){matchTime+=dt;padLook(dt);crawl(dt);poseMe(dt)}else me.g.visible=false;
 if(net.role!=='client'&&net.mode!=='duel'&&net.mode!=='ffa'&&!RANGE.on){const targets=[];if(P.alive)targets.push(Object.assign(P.p.clone(),{low:!!(P.slide||P.crouch),vx:P.vel.x,vz:P.vel.y}));for(const m of net.mates.values())if(m.alive)targets.push(Object.assign(m.p.clone(),{low:m.a[0]===3||m.a[0]===4||m.a[0]===9||m.a[0]===10}));stepRaiders(dt,targets)}
 stepShots(dt);drawRaiders(dt);
 const watch=(P.alive||P.kn)?null:[...net.mates.values()].find(m=>m.alive);camera(dt,watch?watch.p:null);
 // only the side flip lets you attack mid-roll
 if(P.alive&&!CINE.on){drawMelee(dt);useWeapon()}
 stepBursts(dt);SLIDEFX.step(dt);stepRockets(dt);
 if(kills>heard){killSound();if(hkills>hheard)headKill();else buzz('hzKill')}heard=kills;hheard=hkills;
 stepFx(dt);stepIntro(dt);
 if(RANGE.on)RANGE.step(dt);syncNet(dt);CINE.step(dt)}
// rewriting text that has not changed still makes the browser lay the page out again
function say(id,text){const e=$(id);if(e.textContent!==text)e.textContent=text}
const BX_=V();let bxOn=false;
// the muzzle-blocked marker sits on the thing in the way (its screen position follows that point), and is gone the moment the muzzle is clear
let bxHold=0;const bxEnd=new THREE.Vector3();
function blockMark(p){const e=$('blockx');if(!p){if(bxOn){e.style.display='none';bxOn=false}return}BX_.copy(p).project(cam);if(BX_.z>1){BX_.x=-BX_.x;BX_.y=-BX_.y}const mx=Math.max(Math.abs(BX_.x),Math.abs(BX_.y),1);BX_.x=Math.max(-.94,Math.min(.94,BX_.x/mx*(mx>1?.94:1)));BX_.y=Math.max(-.94,Math.min(.94,BX_.y/mx*(mx>1?.94:1)));e.style.left=((BX_.x+1)/2*innerWidth)+'px';e.style.top=((1-BX_.y)/2*innerHeight)+'px';if(!bxOn){e.style.display='block';bxOn=true}}
function hud(dt){ambience(state==='play');
 BB.plate();const boss=state==='play'&&!BB.on&&(ffaOn()?null:duelOn()?duelT.length?duelT[0]:[...net.mates.values()][0]:foes.find(f=>f.boss));$('boss').style.display=boss?'block':'none';if(boss)$('bossf').style.width=Math.max(0,Math.min(100,boss.hp/boss.max*100))+'%',$('bosss').style.width=Math.max(0,Math.min(100,(boss.shield-boss.smax/2)/(boss.smax/2)*100))+'%',$('bosss2').style.width=Math.max(0,Math.min(100,boss.shield/(boss.smax/2)*100))+'%',$('bossn').textContent=boss.duel?boss.name+' · '+(net.rd?.w?net.rd.w[1-net.slot]:0)+(net.rd?.w&&net.rd.w[1-net.slot]===1?' round won':' rounds won'):bossTitle(boss);bossBarStyle('boss','bossn',boss||null);
const b2=state==='play'&&!duelOn()&&!BB.on?foes.find(f=>f.boss&&f!==boss):null;$('boss2').style.display=b2?'block':'none';if(b2)$('bossf_2').style.width=Math.max(0,Math.min(100,b2.hp/b2.max*100))+'%',$('bosss_2').style.width=Math.max(0,Math.min(100,(b2.shield-b2.smax/2)/(b2.smax/2)*100))+'%',$('bosss2_2').style.width=Math.max(0,Math.min(100,b2.shield/(b2.smax/2)*100))+'%',$('bossn_2').textContent=bossTitle(b2);bossBarStyle('boss2','bossn_2',b2||null);
ffaHud();feedHud();hitT-=dt;hurt=Math.max(0,hurt-dt*2);flashSpread=Math.max(0,flashSpread-dt*7);
 $('hud').style.display=state==='menu'?'none':'';
 $('hit').style.opacity=hitT>0&&cfg.hitSize>0?1:0;$('hurt').style.opacity=hurt;hitDirHud(dt);
 $('scope').style.display=scoped?'block':'none';$('cross').style.visibility=scoped?'hidden':'';
 const gunOut=playing()&&P.weapon!==KNIFE,tr_=gunOut?trace():null;$('blocked').style.display='none';{const on=tr_&&blocked&&!scoped;if(on){bxHold=.15;bxEnd.copy(tr_.end)}else bxHold=Math.max(0,bxHold-dt);blockMark(on?tr_.end:tr_&&bxHold>0&&!scoped?bxEnd:null)}
 if(!(P.roll&&P.flip))spread=cfg.xDynamic&&playing()?Math.round(Math.min(10,P.vel.length()*.6)+flashSpread*5+(P.ground?0:4)):0;
 if(gunOut&&P.weapon===SNIPER&&!scoped)spread=20;
 drawCross(false,spread);
 {const dl=duelOn()||BB.on;$('myshield').style.display=dl?'block':'none';if(dl){$('mysh').style.width=Math.max(0,Math.min(100,(P.shield-duelSH()/2)/(duelSH()/2)*100))+'%';$('mysh2').style.width=Math.max(0,Math.min(100,P.shield/(duelSH()/2)*100))+'%'}}const dl=duelOn();
 $('hpf').style.width=(dl?P.hp/duelHP()*100:P.hp)+'%';$('stf').style.width=P.st+'%';$('stf').style.background=P.tired?'#b0602a':'#e8d44d';
 const w=WEAPONS[P.weapon];say('ammo',w.name+'  '+(!w.size?'':P.reload&&!w.each?'RELOADING':(P.reload?'LOADING ':'')+P.mag[P.weapon]+' / '+msize(P.weapon)));
 say('info',net.mode==='ffa'&&state!=='play'?'':RANGE.on?'':ffaOn()?`${ffaSub()?SUBS[ffaSub()].toUpperCase():'FREE FOR ALL'} · ${ffaTime()}\nELIMINATIONS ${kills}${ffaSub()==='gun'?' · LEVEL '+(ggLv()+1)+' / '+LADDER.length+(ggLv()>=LADDER.length-1?' · KNIFE KILL WINS':''):''}`:dl?`DUEL · ROUND ${net.rn} · YOU ${net.rd?.w?net.rd.w[net.slot]:0} – ${net.rd?.w?net.rd.w[1-net.slot]:0} · FIRST TO ${DUEL_WINS}`:[...net.mates.values()].map(m=>`${m.name}: ${m.alive?'alive':'down'}`).join('\n'));
 $('msg').classList.toggle('use',!!USE.target&&state==='play');
 say('msg',state!=='play'?'':RANGE.on?(USE.target&&!overlay?USE.hint(USE.target)+' TO '+USE.target.label:''):chiefNote?chiefNote:!ffaOn()&&!duelOn()&&net.match&&net.mode==='coop'&&revMsg()?revMsg():ffaOn()?(!P.alive?'ELIMINATED'+(net.killer?' BY '+pname(net.killer).toUpperCase():'')+' · BACK IN '+Math.max(1,Math.ceil(P.respawn)):P.prot>0?'PROTECTED '+P.prot.toFixed(1):ffaLeft()<30?'LAST 30 SECONDS':''):dl?(net.rd?.ph==='break'?(net.rd.res===net.slot?'ROUND WON':net.rd.res<0?'DRAW · THE ROUND REPLAYS':'ROUND LOST'):!P.alive?'DOWN':P.prot>0?'ROUND '+net.rn+' · PROTECTED '+P.prot.toFixed(1):''):!P.alive?(BB.on&&(!net.match||BB.ph!=='fight')?'':P.kn?'YOU ARE DOWN · CRAWL TO COVER · A TEAMMATE CAN REVIVE YOU':net.match&&net.mode==='coop'?'YOU ARE DOWN · BACK NEXT WAVE':'YOU ARE DOWN · SPECTATING'):evoDone?'ALL 8 BOSSES DOWN':'');
 waveTitle(state==='play'&&P.alive&&!evoDone&&!foes.length&&(!wave||bossDone)&&!duelOn()&&!RANGE.on&&!BB.on&&!CINE.on?nth(wave+1)+' Wave':'')}
applyHud();resetMatch();camera(1);show('main');ACCT.load().then(()=>{if(screen_==='main')show('main')});
// the raiders' and bosses' surface is compiled during loading, not when the first one walks in
{const f=RAIDERS.make(-1,bandana),h=HENCH.make(0),s=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffffff,depthWrite:false}));scene.add(s);R.compile(scene,cam);scene.remove(f.g);scene.remove(h.g);scene.remove(s)}warmAll();requestAnimationFrame(loop);
if(cfg.map!=='carpark')pickMap(cfg.map);

// ---------- free for all HUD: clock, live leaderboard, kill feed ----------
const ffaLeft=()=>Math.max(0,FFA_TIME-(net.role==='host'?(Date.now()-net.match)/1000:(net.el0||0)+(performance.now()-(net.elAt||0))/1000));
const ffaTime=()=>{const s=Math.ceil(ffaLeft());return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let ffaCache='',feedCache='';
const dot=slot=>'#'+SCARF[slot].toString(16).padStart(6,'0');
function ffaHud(){const el=$('ffa'),on=ffaOn()&&state==='play';el.style.display=on?'block':'none';if(!on)return;
 const rows=ffaScores(),mi=rows.findIndex(r=>r.me),list=rows.slice(0,5);if(mi>=5)list.push(rows[mi]);
 const h=`<div class="ffat${ffaLeft()<30?' low':''}">${ffaTime()}</div><div class="ffah"><span></span><span></span><span></span><span>ELIMS</span><span>DEATHS</span></div>`+list.map(r=>`<div class="ffar${r.me?' me':''}${r.gone?' gone':''}"><b>${rows.indexOf(r)+1}</b><i style="background:${dot(r.slot)}"></i><span>${r.me?'You':r.name}</span><em>${r.k}</em><small>${r.d}</small></div>`).join('');
 if(h!==ffaCache){ffaCache=h;el.innerHTML=h}
}
// ---------- kill feed (every mode): killer, weapon, headshot marker, victim ----------
const HSM='<svg class="hs" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.2" fill="none" stroke="#e0503c" stroke-width="1.6"/><path d="M6 0v3.4M6 8.6V12M0 6h3.4M8.6 6H12" stroke="#e0503c" stroke-width="1.6"/><circle cx="6" cy="6" r="1.2" fill="#e0503c"/></svg>';
function feedAdd(k,v,w,head,mk,mv){if(!net.feed)net.feed=[];net.feed.push({k,v,w,h:head?1:0,mk,mv,t:T});if(net.feed.length>5)net.feed.shift()}
function foeLabel(f){return f.boss?(BOSSES[f.kind]?.name||'Boss').replace(/"/g,''):f.hench?'Henchman':'Raider'}
function feedKill(k,f,w,head,mk,killerPeer){feedAdd(k,foeLabel(f),w,head,mk,false);if(net.role==='host'&&(net.mode==='coop'||net.mode==='survival'))kfPush(killerPeer||myself()?.peer,foeLabel(f),w,head)}
function feedHud(){const fd=$('feed'),on=state==='play'&&!!(net.feed&&net.feed.length);fd.style.display=on?'block':'none';fd.classList.toggle('ffa',ffaOn());if(!on){feedCache='';return}
 const f=net.feed.filter(x=>T-x.t<5).map(x=>`<div class="kf${x.mk?' mine':x.mv?' mine2':''}"><b>${esc_(x.k)}</b><span class="wp">${WEAPONS[x.w]?WEAPONS[x.w].name:''}</span>${x.h?HSM:''}<b>${esc_(x.v)}</b></div>`).join('');
 if(f!==feedCache){feedCache=f;fd.innerHTML=f}}
const esc_=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function ffaBody(rows){return`<table><tr><th></th><th></th><th>Eliminations</th><th>Deaths</th><th>Accuracy</th></tr>${rows.map(r=>`<tr><td>${r.rank}.</td><td>${r.name}${r.win?' 🏆':''}${r.gone?' (left)':''}</td><td><b>${r.k}</b></td><td>${r.d}</td><td>${Math.round(r.acc||0)}%</td></tr>`).join('')}</table><p class="note">Most eliminations wins; fewer deaths breaks a tie.</p>`}
// headshot kill: its own sound, a double rumble and a HEADSHOT ×2 COINS tag above the crosshair
function headKill(){headKillSound();buzz('hzHead');setTimeout(()=>buzz('hzHead'),110);const e=$('hskill');e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}

// red arcs round the crosshair toward whatever hurt you; they turn with the camera and fade out
const DD=[...document.querySelectorAll('#dmgdir i')];
function hitDirHud(dt){for(let i=hitMarks.length-1;i>=0;i--){hitMarks[i].t-=dt;if(hitMarks[i].t<=0)hitMarks.splice(i,1)}
 DD.forEach((e,i)=>{const m=hitMarks[i];if(!m||state!=='play'){if(e.style.opacity!=='0')e.style.opacity=0;return}
  const dx=m.x-P.p.x,dz=m.z-P.p.z,fwd=-Math.sin(yaw)*dx-Math.cos(yaw)*dz,rt=Math.cos(yaw)*dx-Math.sin(yaw)*dz,a=Math.atan2(rt,fwd)*180/Math.PI;
  e.style.transform='rotate('+a.toFixed(1)+'deg)';e.style.opacity=Math.min(1,m.t/.8)})}
