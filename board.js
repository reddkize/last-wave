// ---------- the leaderboard while you play: top right, in the HUD's own lettering, every mode with a score ----------
// One list of rows whatever the mode: your lobby colour (the same as your pings), name, then two or three numbers. Text is only touched when it changes.
const BOARD=(()=>{let cache='',best={},bestAt=0;const row=(o)=>({slot:0,name:'',me:false,off:false,v:[],...o}),two=n=>String(n).padStart(2,'0'),clock=t=>Math.floor(t/60)+':'+two(Math.floor(t%60));
 // your best solo run, read once a match
 function mark(){if(bestAt===matchKey())return best.v;bestAt=matchKey();best={v:0};try{if(evoMode){const l=runLog().filter(r=>r.d===evoTier).sort((a,b)=>a.s-b.s)[0];best.v=l?l.s:0}else best.v=+localStorage.getItem(evoTier==='normal'?'lastwave-best':'lastwave-best-'+evoTier)||0}catch(e){}return best.v}
 let runNo=0,wasT=0;const matchKey=()=>{if(matchTime<wasT)runNo++;wasT=matchTime;return runNo+evoTier+evoMode};
 const kOf=id=>id===myself()?.peer?kills:net.role==='host'?net.credit[id]||0:+(net.K&&net.K[id])||0,rvOf=id=>+((net.role==='host'?net.rvx:net.rx)?.z?.[id])||0;
 function data(){
  if(ffaOn()){const all=ffaScores(),low=ffaLeft()<30,sub=ffaSub(),t=ffaTime();
   if(teamOn()){const mine=myTeam(),a=teamScore(mine,all),b=teamScore(1-mine,all),R=t_=>all.filter(r=>net.teams[r.id]===t_).map(r=>row({slot:r.slot,name:r.me?'You':r.name,me:r.me,off:r.gone||!r.me&&!r.alive,v:[r.k,r.d]}));
    return{title:'TEAM DEATHMATCH',clock:t,low,vs:[a,b],cols:['K','D'],groups:[['YOUR TEAM','t',R(mine)],['ENEMY TEAM','e',R(1-mine)]]}}
   const mi=all.findIndex(r=>r.me),list=all.slice(0,6);if(mi>=6)list[5]=all[mi];const gg=sub==='gun';
   return{title:sub?SUBS[sub].toUpperCase():'FREE FOR ALL',clock:t,low,cols:gg?['LV','K','D']:['K','D'],groups:[['','',list.map(r=>row({rank:all.indexOf(r)+1,slot:r.slot,name:r.me?'You':r.name,me:r.me,off:r.gone||!r.alive,v:gg?[Math.min(LADDER.length,(net.gg&&net.gg[r.id]||0)+1),r.k,r.d]:[r.k,r.d]}))]]}}
  if(duelOn()){const w=net.rd?.w||[0,0];return{title:'DUEL',sub:'ROUND '+net.rn+' · FIRST TO '+DUEL_WINS,cols:['WON'],groups:[['','',(net.party||[]).map((id,i)=>row({slot:i,name:pname(id),me:i===net.slot,v:[w[i]||0]})).sort((a,b)=>b.v[0]-a.v[0])]]}}
  if(net.match){const ids=net.party||[],bb=BB.on,sv=net.mode==='survival',tier=evoTier!=='normal'?' · '+EVO[evoTier][0].toUpperCase():'';
   const L=ids.map((id,i)=>{const me_=id===myself()?.peer,m=net.mates.get(id),k=kOf(id),t=me_?matchTime:m?.time||0;return row({slot:i,name:me_?'You':pname(id),me:me_,off:me_?false:!m||m.gone||!m.alive,s:score(k,t),v:bb?[k,rvOf(id)]:sv?[k,fmt(score(k,t))]:evoMode?[k,rvOf(id)]:[k,rvOf(id),fmt(score(k,t))]})}).sort((a,b)=>b.v[0]-a.v[0]||a.slot-b.slot);
   return{title:(bb?'BOSS BATTLE':sv?'SURVIVAL':evoMode?'CO-OP EVOLVED':'CO-OP')+tier,sub:bb?'ROUND '+Math.max(1,BB.r||1)+' · YOU '+BB.w+' – '+BB.l:evoMode?'BOSS '+Math.max(1,wave)+' / 8':sv?'':'TEAM '+fmt(L.reduce((a,r)=>a+r.s,0)),cols:bb||evoMode?['BOSSES','REV']:sv?['K','SCORE']:['K','REV','SCORE'],groups:[['','',L]]}}
  const tier=EVO[evoTier][0].toUpperCase();
  if(BB.on)return{title:'BOSS BATTLE · '+tier,sub:'BEST OF 5',cols:['WON'],groups:[['','',[row({name:'You',me:true,slot:0,v:[BB.w]}),row({name:BB.picks.map(k=>BOSSES[k].name).join(' + ').replace(/"/g,''),slot:4,v:[BB.l]})].sort((a,b)=>b.v[0]-a.v[0])]]};
  const b=mark();if(evoMode){const acc=accuracy(),now=acc>0?matchTime*100/acc:0;return{title:'EVOLVED · '+tier,sub:'LOWEST SCORE WINS',cols:['BOSSES','SCORE'],groups:[['','',[row({name:'You',me:true,v:[Math.max(0,wave-1),now?fmt(now):'–']}),...(b?[row({name:'Your best',slot:6,v:[8,fmt(b)]})]:[])]]]}}
  const s=score(kills,matchTime),L=[row({name:'You',me:true,v:[kills,fmt(s)],s})];if(b)L.push(row({name:'Your best',slot:6,v:['',fmt(b)],s:b}));return{title:'ORIGINAL · '+tier,sub:b&&s>b?'NEW BEST':'',hot:b&&s>b,cols:['K','SCORE'],groups:[['','',L.sort((x,y)=>y.s-x.s)]]}}
 const h_=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function html(D){const wide=c=>c==='SCORE'?'w':c==='BOSSES'?'m':'';
  return`<div class="bh"><span class="px bt_">${D.title}</span>${D.clock?`<span class="g bc${D.low?' low':''}" data-t="${D.clock}">${D.clock}</span>`:''}${D.sub?`<span class="px bs${D.hot?' am':''}">${D.sub}</span>`:''}</div>${D.vs?`<div class="bv"><span class="g tm" data-t="${D.vs[0]}">${D.vs[0]}</span><i>–</i><span class="g en" data-t="${D.vs[1]}">${D.vs[1]}</span></div>`:''}`+
   D.groups.map(([t,c,rows],gi)=>`<div class="bg ${c}">${t||gi===0?`<div class="br hd"><span class="bn">${t}</span>${D.cols.map(q=>`<span class="v ${wide(q)}">${q}</span>`).join('')}</div>`:''}${rows.map(r=>`<div class="br${r.me?' me':''}${r.off?' off':''}">${r.rank?`<span class="rk">${r.rank}</span>`:''}<i style="background:${dot(r.slot)}"></i><span class="bn">${h_(r.name)}</span>${r.v.map((q,i)=>`<span class="v ${wide(D.cols[i])}">${q}</span>`).join('')}</div>`).join('')}</div>`).join('')}
 let next=0;
 function step(){const el=$('ffa'),on=state==='play'&&!RANGE.on&&!PARK.on()&&!CINE.on&&!FOSSIL.cine;if((el.style.display==='block')!==on){el.style.display=on?'block':'none';cache='';next=0}if(!on){const fd=$('feed');if(cache!==' '){cache=' ';fd.style.top=''}return}
  const now=performance.now();if(now<next)return;next=now+100;const h=html(data());if(h===cache)return;cache=h;el.innerHTML=h;$('feed').style.top=Math.round(el.offsetTop+el.offsetHeight+10)+'px'}
 return{step,data,html}})();
