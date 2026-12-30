// Meet Your Bosses: a clickable guide. Health, shield, damage and bullet speed come from the game's own numbers; the attack notes are written here.
const BOSSUI=(()=>{
 const GUNS={0:'Rifle',1:'Revolver',3:'SMG',5:'Sniper rifle'},TIERS=[['easy','Easy',.75,.85,.95],['normal','Normal',1,1,1],['hard','Hard',1.25,1.15,1.05],['hardcore','Hardcore',1.5,1.3,1.1]];
 // special: [name, what it does], beat: how to deal with it
 const INFO=[
  {tag:'Lasso',sp:['Lasso','Every 8 seconds, within 20 metres. A 1.4 second warning, then the rope flies. If it catches you he reels you in and smashes you for about two thirds of a full health bar.'],beat:['Roll as the rope flies, or break the line of sight.','He twirls his revolver between shots: that is the moment to shoot.']},
  {tag:'Siren sprint + taser',sp:['Siren sprint and taser','Every 6.5 seconds his siren starts, he plants his feet for 0.7 seconds, then sprints at you from up to 34 metres. If he arrives he tases you for 2.5 seconds (you cannot move) while chopping with his baton: about 64 damage from full health.'],beat:['Roll as he arrives.','Keep walls between you while the siren wails.']},
  {tag:'Granny Dash',sp:['Granny Dash','Every 8 seconds, within 30 metres, she swings her purse for 0.6 seconds as a warning, then dashes at three times her run speed and hits for 30 damage. Walls stop it.'],beat:['Roll as she reaches you.','She is short: aim low and keep your distance, because the SMG is weak at range.']},
  {tag:'Tackle',sp:['Spear tackle','Every 6.5 seconds he gets angry (smoke from the ears, 1.25 second warning) and charges straight at you from up to 40 metres. 60 damage, and you are knocked down for 0.75 seconds.'],beat:['Step sideways or roll as he starts.','Low cover you can jump does not stop him; a wall does.']},
  {tag:'Yoyo',sp:['Yoyo','Inside 10 metres, with a clear line, he raises the yoyo for half a second, then takes about 37 percent of your current health. He rests 3.4 seconds.'],beat:['Stay outside 10 metres, or roll as his arm comes up.','Aim at his chest, not the backpack: the backpack is outside the hit box.']},
  {tag:'Money fan + staff',sp:['Make It Rain','Holds up a fan of eight bills for 1.4 seconds, then throws them in a half circle within 20 metres: 38 damage each. Walls block them. If it hits nothing he always follows up: the moment he can see you he raises his staff for half a second, runs you down (still firing) and spins it three times: about 64 damage from full health.'],beat:['Get behind a wall when the fan comes up.','If he misses and sprints, roll out of the spin.']},
  {tag:'Heals',sp:['Mushroom heal','Below 75 percent health he heals back to full in 0.6 seconds, then cannot heal again for 15 seconds.'],beat:['Save your big hits for the window after a heal.','Burst him down from 75 percent to zero before the 15 seconds are up.']},
  {tag:'Life steal',sp:['Jacked Ya!','Below 40 percent health he steals health from every hit he lands on you, up to 75 percent of his maximum. The lower his health, the more aggressive he gets: up to about 50 percent faster at the end, with quicker shooting and weaving.'],beat:['Finish him with one big hit, such as the sniper or shotgun.','Do not trade shots at 40 percent: he gets stronger when you do.']}
  ,{tag:'Phone teleport',sp:['Phone teleport','She takes a call: 2 seconds of ring tone with a flip phone at her ear, still running and weaving, then she appears about 15 metres behind you. She chooses when. It is more likely when she cannot see you, when you are far away, and when her health is low.'],beat:['Listen for the ring tone and watch for the glitch. When it ends she is behind you: turn.','She holds fire during the call, so that is a free window to shoot her.']}];
 let sel=-1,ev=false,tier=1,cmp=false,chief=false;
 const wave1=()=>({hp:bossHP(1),sh:bossShield(1)});
 const row=t=>ev?t:SOLO_STEP[t]; // the page shows solo Original; lobbies are one step harder
 const per=(k,e)=>{const g=BOSSES[k].gun,G=GUNPLAY[e&&g===5?1:g],T=TIERS[tier];return{G,dmg:BOSS_DMG*G.dmg*dmgBoost(row(T[0])),spd:SHOT_SPEED*G.speed*shotBoost(row(T[0]))}};
 const gunName=(k,e)=>{const g=BOSSES[k].gun;return e?(g===5?'Two revolvers':g===3?'Two SMGs':'Two '+GUNS[g].toLowerCase()+'s'):GUNS[g]};
 const stats=k=>{const T=TIERS[tier],w=wave1(),p=per(k,ev||k===8),t=row(T[0]),up=(ev&&k!==8?1:BOSS_UP[t].hp)*HPX[t],hp=Math.round(w.hp*up),sh=Math.round(w.sh*up);return{hp,sh,dmg:p.dmg*(ev||k===8?.7:1),spd:p.spd,hands:ev||k===8?2:1,G:p.G}};
 const toggles=()=>`<div class="bt"><span>${[[0,'Normal'],[1,'Evolved'],[2,'Chief']].map(([v,n])=>`<button data-bev="${v}" class="${v===2?(chief?'on':'alt'):(!chief&&(+ev)===v?'on':'alt')}">${n}</button>`).join('')}</span><span>${TIERS.map((t,i)=>`<button data-bt="${i}" class="${tier===i?'on':'alt'}">${t[1]}</button>`).join('')}</span></div>`;
 function grid(){if(chief)return`<h1>MEET YOUR BOSSES</h1><p class="note">Chiefs are Special Event bosses. Beat one to unlock a new playable survivor.</p>${toggles()}${chiefs()}<p>${btn('main','BACK')}</p>`;
  return`<h1>MEET YOUR BOSSES</h1><p class="note">Eight bosses, one at the end of each wave. Tap one for health, weapon, special attack and how to beat it.</p>${toggles()}
  <div class="bgrid">${BOSSES.slice(0,8).map((b,k)=>`<button data-bs="${k}" class="alt"><img src="boss${k}${ev?'e':''}.jpg" alt="" loading="lazy"><b>${b.name}</b><small>${gunName(k,ev)} · ${INFO[k].tag}</small></button>`).join('')}</div>
  
  <p>${btn('bcmp','COMPARE ALL',1)}${btn('main','BACK')}</p>`}
 // Chiefs: playable unlock bosses. Until unlocked the tile is a black silhouette with no name.
 function chiefs(){const u=UNLOCK.get('amethyst'),lk=UNLOCK.locked('amethyst');
  return`<div class="bgrid one"><button data-bs="8" class="alt"><img src="${lk?u.lockPic:u.pic}" alt=""><b>${lk?'???':u.name}</b><small>${lk?'LOCKED · Special Event':gunName(8,true)+' · '+INFO[8].tag}</small></button></div>`}
 function compare(){const rows=BOSSES.slice(0,8).map((b,k)=>{const s=stats(k);return`<tr><td>${b.name}</td><td>${gunName(k,ev)}</td><td>${fmt(s.hp)}</td><td>${fmt(s.sh)}</td><td>${s.dmg.toFixed(1)}${ev?' ×2':''}</td><td>${s.spd.toFixed(0)}</td><td>${INFO[k].tag}</td></tr>`}).join('');
  return`<h1>COMPARE</h1>${toggles()}<div style="overflow:auto"><table class="bcmp"><tr><th>Boss</th><th>Weapon</th><th>Health</th><th>Shield</th><th>Damage / shot</th><th>Bullet m/s</th><th>Special</th></tr>${rows}</table></div><p class="note">Wave 1 numbers. Health and shield grow 2% a wave. Evolved bosses (wave 9 on, and the Evolved modes) use two guns at 70% damage each.</p><p>${btn('bgrid','ALL BOSSES')}${btn('main','BACK',1)}</p>`}
 function chiefDetail(){const u=UNLOCK.get('amethyst');
  if(UNLOCK.locked('amethyst'))return`<h1>CHIEF ???</h1>${toggles()}<div class="bdet"><img src="${u.lockPic}" alt="Locked"><div><table class="bstat"><tr><th>Status</th><td>LOCKED</td></tr></table><p class="note">${u.how}</p></div></div><p>${btn('bgrid','BACK TO CHIEFS')}${btn('main','BACK',1)}</p>`;
  const b=BOSSES[8],s=stats(8),I=INFO[8];
  return`<h1>CHIEF ${b.name.toUpperCase()}</h1>${toggles()}<div class="bdet"><img src="${u.pic}" alt="${b.name}"><div>
  <table class="bstat"><tr><th>Health</th><td>${fmt(s.hp)}</td></tr><tr><th>Shield</th><td>${fmt(s.sh)} <small>(two bars)</small></td></tr><tr><th>Weapon</th><td>${gunName(8,true)}</td></tr><tr><th>Damage / shot</th><td>${s.dmg.toFixed(1)} each hand</td></tr><tr><th>Bullet m/s</th><td>${s.spd.toFixed(0)}</td></tr></table>
  <p class="note">Appears as the Special Event boss in Original mode (solo wave 9, duo wave 12, trio wave 16). Fires 50% faster than other bosses and is a little quicker and sharper. You unlocked her: she is now a playable survivor.</p></div></div>
  <h2>${I.sp[0]}</h2><p>${I.sp[1]}</p><h2>How to beat it</h2><ul class="bbeat">${I.beat.map(t=>`<li>${t}</li>`).join('')}</ul>
  <p>${btn('bgrid','BACK TO CHIEFS')}${btn('main','BACK',1)}</p>`}
 function detail(k){if(k===8)return chiefDetail();const b=BOSSES[k],s=stats(k),I=INFO[k],hands=ev&&b.gun===5?'Evolved Niner and Expell swap the sniper for two revolvers.':'';
  return`<h1>${b.name.toUpperCase()}</h1>${toggles()}<div class="bdet"><img src="boss${k}${ev?'e':''}.jpg" alt="${b.name}"><div>
  <table class="bstat"><tr><th>Health</th><td>${fmt(s.hp)}</td></tr><tr><th>Shield</th><td>${fmt(s.sh)} <small>(two bars)</small></td></tr><tr><th>Weapon</th><td>${gunName(k,ev)}</td></tr><tr><th>Damage / shot</th><td>${s.dmg.toFixed(1)}${ev?' each hand':''}</td></tr><tr><th>Bullet speed</th><td>${s.spd.toFixed(0)} m/s</td></tr></table>
  <p class="note">Wave 1 numbers for ${TIERS[tier][1]}${ev?', Evolved':''}. +2% health and shield every wave${ev?'':'. These are the solo numbers: Co-op and Survival bosses are one level tougher, and Co-op adds 75% health for each teammate'}. Special attacks are the same on every difficulty.${hands?' '+hands:''}</p></div></div>
  <h2>${I.sp[0]}</h2><p>${I.sp[1]}</p><h2>How to beat it</h2><ul class="bbeat">${I.beat.map(t=>`<li>${t}</li>`).join('')}</ul>
  <p>${btn('bprev','◀ PREVIOUS',1)}${btn('bnext','NEXT ▶',1)}${btn('bgrid','ALL BOSSES')}${btn('main','BACK',1)}</p>`}
 const html=()=>cmp?compare():sel===8?chiefDetail():sel>=0?detail(sel):grid();
 const go=n=>{sel=(n+8)%8};const nav=d=>{sel=sel===8?(d>0?0:7):(sel+d+8)%8};
 return{html,reset(){sel=-1;cmp=false;chief=false},up(){if(sel>=0||cmp){sel=-1;cmp=false;show('bosses');return true}return false},
  click(d){let h=true;
   if(d.bs!==undefined)sel=+d.bs,cmp=false;else if(d.bev!==undefined){chief=d.bev==='2';if(!chief)ev=d.bev==='1';if(sel===8&&!chief)sel=-1;if(chief)sel=-1}else if(d.bt!==undefined)tier=+d.bt;
   else if(d.go==='bgrid')sel=-1,cmp=false;else if(d.go==='bcmp')cmp=true,sel=-1;else if(d.go==='bnext')nav(1);else if(d.go==='bprev')nav(-1);else h=false;
   if(h)show('bosses');return h}}})();
