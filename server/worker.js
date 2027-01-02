// Last Wave server: one Durable Object relays messages between players (no peer-to-peer connections needed).
// A player says hello (with an id, or gets one), opens a link to another player by id, and sends messages over it.
// Hosts can publish their lobby so it shows in the public list.
const MAX_SOCKETS=80,MAX_LINKS=8,MAX_MSG=65536,LOBBY_PREFIX='lastwave-game-';
const OK_HOSTS=['reddkize.github.io','localhost','127.0.0.1'];

export default{
 async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname==='/ws'){
   if(req.headers.get('Upgrade')!=='websocket')return new Response('Last Wave server is running.',{status:426});
   const o=req.headers.get('Origin');let ok=false;
   if(o){try{const h=new URL(o).hostname;ok=h===url.hostname||OK_HOSTS.includes(h)}catch(e){}}
   if(!ok)return new Response('origin not allowed',{status:403});
   return env.HUB.get(env.HUB.idFromName('hub')).fetch(req)}
  if(url.pathname.startsWith('/api/')){
   const o=req.headers.get('Origin');let ok=!o;
   if(o){try{const h=new URL(o).hostname;ok=h===url.hostname||OK_HOSTS.includes(h)}catch(e){}}
   if(!ok)return new Response('origin not allowed',{status:403});
   const cors=o?{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Vary':'Origin'}:{};
   if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
   const r=await env.BOARD.get(env.BOARD.idFromName('board')).fetch(new Request(req.url,{redirect:'manual',method:req.method,headers:{'CF-Connecting-IP':req.headers.get('CF-Connecting-IP')||'x'},body:req.method==='POST'?await req.text():undefined}));
   const h=new Headers(r.headers);for(const k in cors)h.set(k,cors[k]);h.set('Cache-Control','no-store');return new Response(r.body,{status:r.status,headers:h})}
  if(env.ASSETS)return env.ASSETS.fetch(req);
  return new Response('Last Wave server is running.')}};

export class Hub{
 constructor(ctx,env){
  this.ctx=ctx;this.info=new Map();this.byId=new Map();
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
  // after a sleep, rebuild what we knew from each socket's saved note
  for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(a&&a.id){this.info.set(ws,{id:a.id,links:new Set(a.links||[]),pub:a.pub||null});this.byId.set(a.id,ws)}}}
 async fetch(req){
  if(this.ctx.getWebSockets().length>=MAX_SOCKETS)return new Response('server full',{status:503});
  const pair=new WebSocketPair(),[client,server]=Object.values(pair);
  this.ctx.acceptWebSocket(server);return new Response(null,{status:101,webSocket:client})}
 save(ws){const i=this.info.get(ws);if(i)try{ws.serializeAttachment({id:i.id,links:[...i.links],pub:i.pub})}catch(e){}}
 out(ws,m){try{ws.send(JSON.stringify(m))}catch(e){}}
 webSocketMessage(ws,raw){
  if(typeof raw!=='string'||raw.length>MAX_MSG||raw==='ping')return;
  let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  let me=this.info.get(ws);
  if(m.t==='hello'){
   if(me)return;let id=m.id;
   if(id!==undefined){if(typeof id!=='string'||!/^[A-Za-z0-9_-]{3,64}$/.test(id))return this.out(ws,{t:'err',type:'invalid-id'});
    const other=this.byId.get(id);if(other&&other!==ws)return this.out(ws,{t:'err',type:'unavailable-id'})}
   else{do{id='u'+Math.random().toString(36).slice(2,12)}while(this.byId.has(id))}
   me={id,links:new Set(),pub:null};this.info.set(ws,me);this.byId.set(id,ws);this.save(ws);return this.out(ws,{t:'open',id})}
  if(m.t==='list'){
   const list=[];for(const[w,i]of this.info){if(i.pub&&i.id.startsWith(LOBBY_PREFIX)&&this.byId.get(i.id)===w)list.push({code:i.id.slice(LOBBY_PREFIX.length),n:1+i.links.size,mode:i.pub.mode,map:i.pub.map})}
   return this.out(ws,{t:'lobbies',list:list.slice(0,50)})}
  if(!me)return;
  if(m.t==='conn'){
   const to=this.byId.get(m.to);
   if(!to||to===ws)return this.out(ws,{t:'err',type:'peer-unavailable',to:m.to});
   const ti=this.info.get(to);if(me.links.size>=MAX_LINKS||ti.links.size>=MAX_LINKS)return this.out(ws,{t:'err',type:'peer-unavailable',to:m.to});
   me.links.add(ti.id);ti.links.add(me.id);this.save(ws);this.save(to);
   this.out(to,{t:'in',from:me.id});return this.out(ws,{t:'ok',to:ti.id})}
  if(m.t==='d'){
   if(typeof m.to!=='string'||!me.links.has(m.to))return;const to=this.byId.get(m.to);if(to)this.out(to,{t:'d',from:me.id,m:m.m});return}
  if(m.t==='x'){
   if(typeof m.to!=='string'||!me.links.delete(m.to))return;const to=this.byId.get(m.to),ti=to&&this.info.get(to);
   if(ti){ti.links.delete(me.id);this.save(to);this.out(to,{t:'x',from:me.id})}this.save(ws);return}
  if(m.t==='pub'){
   me.pub=m.on?{mode:String(m.mode||'').slice(0,16),map:String(m.map||'').slice(0,16)}:null;this.save(ws);return}}
 drop(ws){
  const me=this.info.get(ws);this.info.delete(ws);if(!me)return;
  if(this.byId.get(me.id)===ws)this.byId.delete(me.id);
  for(const id of me.links){const to=this.byId.get(id),ti=to&&this.info.get(to);if(ti){ti.links.delete(me.id);this.save(to);this.out(to,{t:'x',from:me.id})}}}
 webSocketClose(ws){this.drop(ws);try{ws.close()}catch(e){}}
 webSocketError(ws){this.drop(ws)}}


// ---------- leaderboards (solo and co-op modes only; no accounts: a name plus a secret the player's browser keeps) ----------
// dir 1: higher is better, -1: lower is better
const BOARDS={'orig-easy':1,'evo-easy':-1,'coop-easy':1,'survival-easy':1,'orig-normal':1,'orig-hard':1,'orig-hardcore':1,'evo-normal':-1,'evo-hard':-1,'evo-hardcore':-1,'coop':1,'coop-hard':1,'coop-hardcore':1,'survival':1,'survival-hard':1,'survival-hardcore':1};
const BAD=['fuck','shit','cunt','bitch','dick','cock','pussy','nigg','fagg','rape','nazi','hitler','whore','slut','retard','kkk'];
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s'};
const mode0=m=>String(m.mode||'');
const STORE={magma:{name:'Magma Vein',price:10000,gun:0},wild:{name:'Wild Side',price:3500,char:'nomadW'},sundown:{name:'Sundown',price:2500,gun:4},dropin:{name:'Drop In',price:2500,gun:1},midnight:{name:'Midnight Spell',price:2500,gun:5},bloom:{name:'Tie-Dye Bloom',price:2500,gun:7},hightide:{name:'High Tide',price:2500,gun:8},
 // never for sale: only inside Rare and Mystical fossils
 amber:{name:'Amber',relic:1,gun:3},bonebed:{name:'Bone Bed',relic:1,gun:1},ammolite:{name:'Ammolite',relic:1,gun:7}},EARN_MODES=['orig','evo','coop','survival','duel','ffa'],TIER={easy:.75,normal:1,hard:1.25,hardcore:1.5},HOUR_CAP=14000,DAY_CAP=90000;
// ---------- fossils: every third boss drops one, opened in the store. All dice are rolled here, never in the browser ----------
// odds: how often each kind drops. coins: what is inside. skin: chance of a skin you do not own instead (none left: always coins).
// PITY: among any 10 drops in a row at least one is Rare or better. The next NEXT drops are rolled ahead (never told to the browser); what is inside is only rolled when it is opened
const FOS_ODDS=[['c',60],['u',27],['r',10],['m',3]],FOS_IN={c:{lo:20,hi:40,skin:.01},u:{lo:50,hi:100,skin:.03},r:{lo:150,hi:300,skin:.12},m:{lo:750,hi:1250,skin:.5}},FOS_EVERY=3,FOS_PITY=10,FOS_NEXT=20,FOS_HOUR=30,FOS_DAY=100;
// twelve fossils, one letter each, three to a rarity (the browser knows their names and shapes: fossil.js)
const FOS_ALL='abcdefghijkl',FOS_KIND=x=>'curm'[FOS_ALL.indexOf(x)/3|0];
const dice=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
// q: drops waiting, run: how many in a row (the queue included) were not Rare or better
function fosFill(q,run){while(q.length<FOS_NEXT){let k;if(run>=FOS_PITY-1)k=dice()*13<10?'r':'m';else{let x=dice()*100;for(const[i,w]of FOS_ODDS){k=i;if((x-=w)<0)break}}run=k==='r'||k==='m'?0:run+1;q+=FOS_ALL['curm'.indexOf(k)*3+Math.floor(dice()*3)]}return[q,run]}
// harder bosses: the same row of drops, but each one may be lifted one kind (never more). lv 0 Easy and Normal, 1 Hard, 2 Hardcore, 3 Hardcore in co-op, Survival or Evolved
// Out of the real rates 57 / 26 / 13 / 4 that makes 50 / 28 / 16 / 6, 42 / 29 / 20 / 9 and 34 / 29 / 25 / 12. The promise of a Rare in any ten still holds, since nothing ever goes down
const FOS_UP=[null,{c:7/57,u:5/26,r:2/13},{c:15/57,u:12/26,r:5/13},{c:23/57,u:20/26,r:8/13}];
function fosLift(x,lv){const k=FOS_KIND(x),p=FOS_UP[lv]&&FOS_UP[lv][k];return p&&dice()<p?FOS_ALL[('curm'.indexOf(k)+1)*3+Math.floor(dice()*3)]:x}
// which level each of these drops has: three new bosses make one at their own level; one that also uses bosses from before takes the easier of the two. Returns [levels, level of what is left over]
function fosLevels(had,old,bn,lv,an){const pure=Math.floor(bn/FOS_EVERY),L=[];for(let i=0;i<an;i++)L.push(i<pure?lv:Math.min(old,lv));
 const mixed=Math.floor((had+bn)/FOS_EVERY)>pure,rest=bn%FOS_EVERY;return[L,mixed||!had?lv:rest?Math.min(old,lv):old]}
function fosOpen(kind,owned){const I=FOS_IN[kind],free=Object.keys(STORE).filter(id=>!owned.includes(id)),shop=free.filter(id=>!STORE[id].relic),rel=free.filter(id=>STORE[id].relic);
 // Common and Uncommon hold store skins; Rare is half and half; Mystical gives the fossil-only ones first
 const pool=kind==='m'?(rel.length?rel:shop):kind==='r'?(rel.length&&(dice()<.5||!shop.length)?rel:shop):shop;
 if(pool.length&&dice()<I.skin)return{skin:pool[Math.floor(dice()*pool.length)]};
 return{coins:I.lo+Math.floor(dice()*(I.hi-I.lo+1))}}
const fosBag=s=>{const o={};for(const k of String(s||''))o[k]=(o[k]||0)+1;return o};
const ACCT_API=new Set(['/api/open','/api/take','/api/acct','/api/buy','/api/equip','/api/earn','/api/dname']);
const clean=n=>n.toLowerCase().replace(/[01345 7@$]/g,c=>LEET[c]||'').replace(/[^a-z]/g,'');
const num=(v,lo,hi)=>typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi;
const J=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json'}});
async function pid(tok){if(typeof tok!=='string'||!/^[A-Za-z0-9]{24,64}$/.test(tok))return null;
 const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lastwave:'+tok));return[...new Uint8Array(d)].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('')}
export class Board{
 constructor(ctx,env){this.env=env||{};this.sql=ctx.storage.sql;this.last=new Map();this.fresh=new Map();
  this.sql.exec('CREATE TABLE IF NOT EXISTS p(id TEXT PRIMARY KEY,name TEXT NOT NULL,lname TEXT UNIQUE NOT NULL,at INTEGER,nc INTEGER)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS s(b TEXT,id TEXT,v REAL,k INTEGER,t REAL,acc REAL,at INTEGER,PRIMARY KEY(b,id))');
  this.sql.exec('CREATE INDEX IF NOT EXISTS sv ON s(b,v)');
  // accounts (Discord sign-in): u = account, ss = sessions (hashed), st = sign-in states, ea = coin awards
  this.sql.exec('CREATE TABLE IF NOT EXISTS u(did TEXT PRIMARY KEY,name TEXT,coins INTEGER NOT NULL DEFAULT 0,owned TEXT NOT NULL DEFAULT \'\',equip TEXT NOT NULL DEFAULT \'\',at INTEGER)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS ss(h TEXT PRIMARY KEY,did TEXT,at INTEGER)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS st(s TEXT PRIMARY KEY,ret TEXT,at INTEGER)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS ea(did TEXT,mid TEXT,at INTEGER,n INTEGER,PRIMARY KEY(did,mid))');
  this.sql.exec('CREATE INDEX IF NOT EXISTS eat ON ea(did,at)');
  // a drop on the ground (id, shared by the squad): every signed-in player puts in the next fossil of his own row (k, known by the number sid) and takes exactly one out again (got). tk = that stone is gone
  this.sql.exec('CREATE TABLE IF NOT EXISTS dr(id TEXT,did TEXT,sid INTEGER,k TEXT,tk INTEGER NOT NULL DEFAULT 0,got TEXT NOT NULL DEFAULT \'\',at INTEGER,PRIMARY KEY(id,did))');
  this.sql.exec('CREATE INDEX IF NOT EXISTS drd ON dr(did,got)');
  // display name: shown on leaderboards for signed-in players, changeable any time
  for(const q of ['ALTER TABLE u ADD COLUMN dn TEXT','ALTER TABLE u ADD COLUMN dnc INTEGER','ALTER TABLE p ADD COLUMN did TEXT','ALTER TABLE p ADD COLUMN dn TEXT',
   // fossils: ab = the ones you hold (one letter each), fd = the ones you have ever opened, ft = how many you ever collected (Young Ninja comes with the 25th, ninja.js), aq = the next drops, ar = run without a Rare, bc = bosses towards the next one; ea.a = fossils paid with that match
   "ALTER TABLE u ADD COLUMN ab TEXT NOT NULL DEFAULT ''","ALTER TABLE u ADD COLUMN fd TEXT NOT NULL DEFAULT ''","ALTER TABLE u ADD COLUMN aq TEXT NOT NULL DEFAULT ''",'ALTER TABLE u ADD COLUMN ar INTEGER NOT NULL DEFAULT 0','ALTER TABLE u ADD COLUMN bc INTEGER NOT NULL DEFAULT 0','ALTER TABLE ea ADD COLUMN a INTEGER NOT NULL DEFAULT 0','ALTER TABLE u ADD COLUMN ft INTEGER NOT NULL DEFAULT 0',
   // bl = how hard the bosses towards the next fossil were (the easiest of them)
   'ALTER TABLE u ADD COLUMN bl INTEGER NOT NULL DEFAULT 0']){try{this.sql.exec(q)}catch(e){}}}
 one(q,...a){const r=[...this.sql.exec(q,...a)];return r[0]||null}
 async fetch(req){
  const url=new URL(req.url),ip=req.headers.get('CF-Connecting-IP')||'x';let m={};
  if(req.method==='POST'){try{m=JSON.parse(await req.text())||{}}catch(e){return J({err:'bad'},400)}}
  const tok=req.method==='POST'?m.tok:url.searchParams.get('tok'),id=tok?await pid(tok):null;
  if(url.pathname==='/api/me'){const p=id&&this.one('SELECT name FROM p WHERE id=?',id);return J({name:p?p.name:null})}
  if(url.pathname==='/api/name'&&req.method==='POST'){
   if(!id)return J({err:'bad'},400);
   let n=String(m.name||'').trim().replace(/\s+/g,' ');
   if(!/^[A-Za-z0-9][A-Za-z0-9 ._-]{1,14}[A-Za-z0-9]$/.test(n)||BAD.some(w=>clean(n).includes(w)))return J({err:'badname'});
   const ln=n.toLowerCase(),now=Date.now(),mine=this.one('SELECT name,nc FROM p WHERE id=?',id),other=this.one('SELECT id FROM p WHERE lname=?',ln);
   if(other&&other.id!==id)return J({err:'taken'});
   if(mine){if(mine.name===n)return J({ok:1,name:n});if(now-mine.nc<600000)return J({err:'wait'});this.sql.exec('UPDATE p SET name=?,lname=?,nc=? WHERE id=?',n,ln,now,id);return J({ok:1,name:n})}
   const day=Math.floor(now/864e5),f=this.fresh.get(ip);if(f&&f.d===day&&f.n>=8)return J({err:'many'});this.fresh.set(ip,{d:day,n:f&&f.d===day?f.n+1:1});
   this.sql.exec('INSERT INTO p(id,name,lname,at,nc) VALUES(?,?,?,?,?)',id,n,ln,now,now);return J({ok:1,name:n})}
  if(url.pathname==='/api/score'&&req.method==='POST'){
   const b=m.b,dir=BOARDS[b];if(!id||!dir)return J({err:'bad'},400);
   if(!this.one('SELECT id FROM p WHERE id=?',id)){const ln='player-'+id,now0=Date.now();this.sql.exec('INSERT INTO p(id,name,lname,at,nc) VALUES(?,?,?,?,?)',id,'Player',ln,now0,now0)}
   {const au=m.stok?await this.who(m.stok):null;this.sql.exec('UPDATE p SET did=?,dn=? WHERE id=?',au?au.did:null,au&&au.dn?au.dn:null,id)}
   const now=Date.now(),lt=this.last.get(id)||0;if(now-lt<2000)return J({err:'slow'});this.last.set(id,now);
   const v=+m.v,k=Math.round(+m.k||0),t=+m.t,acc=+m.acc;
   // plausibility: the numbers must agree with the formulas the game uses
   if(!num(v,.01,1e8)||!num(k,0,20000)||!num(t,1,86400)||!num(acc,0,100))return J({err:'bad'},400);
   if(b.startsWith('orig-')&&Math.abs(v-k*1.35*t)>.02*v+1)return J({err:'bad'},400);
   if(b.startsWith('evo-')&&(t<60||acc<1||Math.abs(v-t*100/acc)>.01*v+.5))return J({err:'bad'},400);
   const old=this.one('SELECT v FROM s WHERE b=? AND id=?',b,id),better=!old||(dir>0?v>old.v:v<old.v);
   if(better)this.sql.exec('INSERT INTO s(b,id,v,k,t,acc,at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(b,id) DO UPDATE SET v=excluded.v,k=excluded.k,t=excluded.t,acc=excluded.acc,at=excluded.at',b,id,v,k,t,acc,now);
   return J(Object.assign({ok:1,improved:!!better},this.view(b,id)))}
  if(url.pathname==='/api/board'){const b=url.searchParams.get('b');if(!BOARDS[b])return J({err:'bad'},400);return J(this.view(b,id,true))}
  if(url.pathname.startsWith('/api/auth/')||ACCT_API.has(url.pathname)){const r=await this.acct(req,url,m,tok);if(r)return r}
  return J({err:'none'},404)}
 // ---------- Discord accounts, coins, store ----------
 rand(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return[...a].map(b=>b.toString(16).padStart(2,'0')).join('')}
 async who(tok){if(typeof tok!=='string'||!/^[a-f0-9]{48}$/.test(tok))return null;const h=await pid('S'+tok+'x'.repeat(0)),r=this.one('SELECT did,at FROM ss WHERE h=?',h);if(!r)return null;
  if(Date.now()-r.at>90*864e5){this.sql.exec('DELETE FROM ss WHERE h=?',h);return null}return this.one('SELECT * FROM u WHERE did=?',r.did)}
 view2(u){const w=0;if((u.aq||'').length<FOS_NEXT){[u.aq,u.ar]=fosFill(u.aq||'',u.ar||0);this.sql.exec('UPDATE u SET aq=?,ar=? WHERE did=?',u.aq,u.ar,u.did)}return{fos:fosBag(u.ab),fd:u.fd||'',ft:u.ft||0,bc:u.bc||0,bl:u.bl||0,name:u.name,dn:u.dn||'',dnWait:w,coins:u.coins,owned:u.owned?u.owned.split(','):[],equip:u.equip}}
 // takes one stone out of a drop: the one asked for, or (sid 0) your own if it is still there, else any. There are always as many stones as takers, so somebody who was too slow still gets one
 takeStone(r,sid){const s=sid?this.one('SELECT * FROM dr WHERE id=? AND sid=? AND tk=0',r.id,sid):r.tk?this.one('SELECT * FROM dr WHERE id=? AND tk=0 ORDER BY at',r.id):r;if(!s)return null;
  this.sql.exec('UPDATE dr SET tk=1 WHERE id=? AND did=?',s.id,s.did);this.sql.exec('UPDATE dr SET got=? WHERE id=? AND did=?',s.k,r.id,r.did);this.sql.exec('UPDATE u SET ab=ab||?,ft=ft+1 WHERE did=?',s.k,r.did);return s.k}
 // drops that were never picked up (closed page, lost connection): yours after two minutes
 settle(did,now){for(const r of[...this.sql.exec("SELECT * FROM dr WHERE did=? AND got='' AND at<?",did,now-12e4)])this.takeStone(this.one('SELECT * FROM dr WHERE id=? AND did=?',r.id,did),0)}
 async acct(req,url,m,tok){
  const p=url.pathname,E=this.env,api=E.DISCORD_API||'https://discord.com/api',back=url.origin+'/api/auth/callback';
  if(p==='/api/auth/cfg')return J({on:!!(E.DISCORD_CLIENT_ID&&E.DISCORD_CLIENT_SECRET)});
  if(p==='/api/auth/discord'){
   if(!E.DISCORD_CLIENT_ID||!E.DISCORD_CLIENT_SECRET)return J({err:'unconfigured'},503);
   let ret=url.searchParams.get('ret')||'';try{const u=new URL(ret);if(!(u.hostname===url.hostname||OK_HOSTS.includes(u.hostname)))ret=''}catch(e){ret=''}if(!ret)ret=url.origin+'/';
   const now=Date.now();this.sql.exec('DELETE FROM st WHERE at<?',now-6e5);const s=this.rand(16);this.sql.exec('INSERT INTO st(s,ret,at) VALUES(?,?,?)',s,ret,now);
   const a=new URL(E.DISCORD_AUTH||'https://discord.com/oauth2/authorize');a.search=new URLSearchParams({client_id:E.DISCORD_CLIENT_ID,redirect_uri:back,response_type:'code',scope:'identify',state:s,prompt:'none'});
   return new Response(null,{status:302,headers:{Location:a.toString()}})}
  if(p==='/api/auth/callback'){
   const st=url.searchParams.get('state'),row=st&&this.one('SELECT ret,at FROM st WHERE s=?',st);if(!row||Date.now()-row.at>6e5)return new Response('Sign-in expired. Go back to the game and try again.',{status:400});
   this.sql.exec('DELETE FROM st WHERE s=?',st);const code=url.searchParams.get('code');
   const fail=why=>new Response(null,{status:302,headers:{Location:row.ret.split('#')[0]+'#lwerr='+why}});
   if(!code)return fail('denied');
   try{const t=await fetch(api+'/oauth2/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:E.DISCORD_CLIENT_ID,client_secret:E.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code,redirect_uri:back})});
    if(!t.ok)return fail('token');const tj=await t.json();
    const r=await fetch(api+'/users/@me',{headers:{Authorization:'Bearer '+tj.access_token}});if(!r.ok)return fail('user');const d=await r.json();
    if(!d||!/^\d{5,25}$/.test(String(d.id)))return fail('user');
    const name=String(d.global_name||d.username||'Player').slice(0,32),now=Date.now();
    if(this.one('SELECT did FROM u WHERE did=?',d.id))this.sql.exec('UPDATE u SET name=? WHERE did=?',name,d.id);else this.sql.exec('INSERT INTO u(did,name,coins,owned,equip,at) VALUES(?,?,0,\'\',\'\',?)',d.id,name,now);
    const sess=this.rand(24);this.sql.exec('INSERT INTO ss(h,did,at) VALUES(?,?,?)',await pid('S'+sess+''),d.id,now);
    return new Response(null,{status:302,headers:{Location:row.ret.split('#')[0]+'#lwsess='+sess}})}
   catch(e){return fail('net')}}
  const u=await this.who(tok);
  if(p==='/api/auth/logout'){if(u)this.sql.exec('DELETE FROM ss WHERE h=?',await pid('S'+tok));return J({ok:1})}
  if(p==='/api/acct'){if(!u)return J({err:'auth'});this.settle(u.did,Date.now());return J(this.view2(this.one('SELECT * FROM u WHERE did=?',u.did)))}
  if(!u)return J({err:'auth'},401);
  if(p==='/api/dname'&&req.method==='POST'){
   let n=String(m.name||'').trim().replace(/\s+/g,' ');const now=Date.now();
   if(!/^[A-Za-z0-9][A-Za-z0-9 ._-]{1,14}[A-Za-z0-9]$/.test(n)||BAD.some(w=>clean(n).includes(w)))return J({err:'badname'});
   if(n===u.dn)return J({ok:1,...this.view2(u)});
   this.sql.exec('UPDATE u SET dn=?,dnc=? WHERE did=?',n,now,u.did);this.sql.exec('UPDATE p SET dn=? WHERE did=?',n,u.did);
   return J({ok:1,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  if(p==='/api/buy'&&req.method==='POST'){const it=Object.hasOwn(STORE,String(m.item))&&STORE[m.item];if(!it||!it.price)return J({err:'bad'},400);const own=u.owned?u.owned.split(','):[];if(own.includes(m.item))return J({err:'owned'});
   if(u.coins<it.price)return J({err:'poor'});own.push(m.item);this.sql.exec('UPDATE u SET coins=coins-?,owned=? WHERE did=? AND coins>=?',it.price,own.join(','),u.did,it.price);return J({ok:1,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  if(p==='/api/take'&&req.method==='POST'){const r=this.one('SELECT * FROM dr WHERE id=? AND did=?',String(m.drop||''),u.did);if(!r)return J({err:'none'});let k=r.got;if(!k){k=this.takeStone(r,Math.round(+m.sid||0));if(!k)return J({err:'taken'})}
   return J({ok:1,k,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  if(p==='/api/open'&&req.method==='POST'){const k=String(m.kind||''),ab=u.ab||'',i=k.length===1&&FOS_ALL.includes(k)?ab.indexOf(k):-1;if(i<0)return J({err:'none'});
   const own=u.owned?u.owned.split(','):[],got=fosOpen(FOS_KIND(k),own),isNew=!(u.fd||'').includes(k);if(got.skin)own.push(got.skin);
   this.sql.exec('UPDATE u SET ab=?,fd=?,coins=coins+?,owned=? WHERE did=?',ab.slice(0,i)+ab.slice(i+1),(u.fd||'')+(isNew?k:''),got.coins||0,own.join(','),u.did);return J({ok:1,kind:k,fresh:isNew,got,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  if(p==='/api/equip'&&req.method==='POST'){const sk=String(m.skin||'');if(sk&&!(STORE[sk]&&STORE[sk].gun!==undefined&&(u.owned||'').split(',').includes(sk)))return J({err:'bad'},400);
   // one skin for each gun: a new one takes the place of the old one on the same gun; no skin and a gun's number takes that gun's off (no number: the rifle, as older pages send it)
   const g=sk?STORE[sk].gun:Math.round(+m.gun||0),eq=(u.equip||'').split(',').filter(id=>STORE[id]&&STORE[id].gun!==undefined&&STORE[id].gun!==g);if(sk)eq.push(sk);this.sql.exec('UPDATE u SET equip=? WHERE did=?',eq.join(','),u.did);return J({ok:1,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  if(p==='/api/earn'&&req.method==='POST'){
   const mode=String(m.mode||''),tier=String(m.tier||'normal'),mid=String(m.mid||'').slice(0,48),t=+m.t,k=Math.round(+m.k),bo=Math.round(+m.bosses||0),hk=Math.max(0,Math.round(+m.hk||0)),gk=mode0(m)==='ffa'?Math.max(0,Math.round(+m.gk||0)):0,rv=Math.max(0,Math.round(+m.rv||0)),c1=Math.max(0,Math.round(+m.c1||0)),c2=Math.max(0,Math.round(+m.c2||0)),pl=Math.round(+m.players||1),win=!!m.win;
   if(!EARN_MODES.includes(mode)||!mid||!num(t,10,14400)||!num(k,0,5000)||!num(bo,0,60))return J({err:'bad'},400);
   if(gk>k||gk>7*Math.floor((k-gk)/5)||k>t*.9+20||bo>k+2||hk>k||rv>2*(bo+2)||c1+c2>bo+1)return J({err:'bad'},400);
   if(this.one('SELECT mid FROM ea WHERE did=? AND mid=?',u.did,mid))return J({err:'dup'});
   const solo=mode==='orig'||mode==='evo',online=!solo;if(online&&pl<2)return J({err:'solo-online'});
   const kc=10*k+10*hk; // a headshot kill pays 20 instead of 10
   let c;if(solo)c=(kc+t+60*bo+(win?300:0))*.25*(TIER[tier]||1);
   else if(mode==='duel')c=t+100*Math.min(k,5)+(win?300:0);
   else if(mode==='ffa')c=t+35*k+100*gk+(win?300:0);
   else c=kc+t+60*bo+(win?300:0);
   let extra=0,mul=1;if(!solo&&mode!=='duel'&&mode!=='ffa'){mul=1+.1*Math.min(rv,5);extra=150*c1+400*c2;if(mode==='coop'||mode==='survival')mul*=TIER[tier]||1} // Co-op Evolved sends its tier (plain co-op always sends normal) // revives add 10% each (up to 50%); a clutch pays a flat bonus
   c=c*mul+extra;const cap=((t/60*480+400)*(solo?.25*1.5:mul))+extra+100*gk;c=Math.floor(Math.min(c,cap));
   const now=Date.now(),hr=this.one('SELECT COALESCE(SUM(n),0) s FROM ea WHERE did=? AND at>?',u.did,now-36e5).s,dy=this.one('SELECT COALESCE(SUM(n),0) s FROM ea WHERE did=? AND at>?',u.did,now-864e5).s;
   c=m.only?0:Math.max(0,Math.min(c,HOUR_CAP-hr,DAY_CAP-dy));
   // only: a fossil just picked up in a match, kept at once (no coins); the bosses it used are not sent again at the end
   // fossils: bosses add up from match to match, every third one pays. No more bosses than the time played allows (one per 5 s), counted from your last payout, so a made-up match earns nothing extra
   let bn=Math.round(+(m.bn===undefined?bo:m.bn));if(!num(bn,0,60)||mode==='duel'||mode==='ffa')bn=0;
   const prev=this.one('SELECT MAX(at) a FROM ea WHERE did=?',u.did).a,real=prev?Math.min(t,(now-prev)/1000+45):t;bn=Math.min(bn,Math.floor(real/5)+1);
   const ah=this.one('SELECT COALESCE(SUM(a),0) s FROM ea WHERE did=? AND at>?',u.did,now-36e5).s,ad=this.one('SELECT COALESCE(SUM(a),0) s FROM ea WHERE did=? AND at>?',u.did,now-864e5).s;
   this.view2(u);const sum=(u.bc||0)+bn,an=Math.max(0,Math.min(Math.floor(sum/FOS_EVERY),FOS_HOUR-ah,FOS_DAY-ad)),fl=Math.max(0,Math.min(3,Math.round(+m.fl)||0)),[lvs,bl]=fosLevels(u.bc||0,u.bl||0,bn,fl,an),art=u.aq.slice(0,an).split('').map((x,i)=>fosLift(x,lvs[i])).join('');
   // in a match the first one goes on the ground for the squad to choose from, not straight into the bag
   let stone=null,bagged=art;if(m.only&&art&&typeof m.drop==='string'&&/^[\w.:-]{6,90}$/.test(m.drop)){const c=this.one('SELECT COUNT(*) c,MIN(at) a FROM dr WHERE id=?',m.drop);if(c.c<4&&(!c.c||c.a>now-45e3)&&!this.one('SELECT id FROM dr WHERE id=? AND did=?',m.drop,u.did)){stone={sid:1+Math.floor(dice()*2e9),k:art[0],lv:lvs[0]};bagged=art.slice(1);this.sql.exec('INSERT INTO dr(id,did,sid,k,at) VALUES(?,?,?,?,?)',m.drop,u.did,stone.sid,stone.k,now);this.sql.exec('DELETE FROM dr WHERE at<?',now-30*864e5)}}
   if(bn){const[q,run]=fosFill(u.aq.slice(an),u.ar);this.sql.exec('UPDATE u SET ab=?,ft=ft+?,aq=?,ar=?,bc=?,bl=? WHERE did=?',(u.ab||'')+bagged,bagged.length,q,run,sum%FOS_EVERY,bl,u.did)}
   this.sql.exec('INSERT INTO ea(did,mid,at,n,a) VALUES(?,?,?,?,?)',u.did,mid,now,c,an);this.sql.exec('UPDATE u SET coins=coins+? WHERE did=?',c,u.did);this.sql.exec('DELETE FROM ea WHERE at<?',now-2*864e5);
   return J({ok:1,earned:c,capped:c===0,drops:bagged,stone,...this.view2(this.one('SELECT * FROM u WHERE did=?',u.did))})}
  return null}
 view(b,id,top){const dir=BOARDS[b],cmp=dir>0?'>':'<',ord=dir>0?'DESC':'ASC';
  const total=this.one('SELECT COUNT(*) c FROM s WHERE b=?',b).c,mine=id&&this.one('SELECT v,k,t,acc,at FROM s WHERE b=? AND id=?',b,id);
  const out={b,dir,total,me:mine?{...mine,r:this.one(`SELECT COUNT(*) c FROM s WHERE b=? AND (v ${cmp} ? OR (v=? AND at<?))`,b,mine.v,mine.v,mine.at).c+1}:null};
  if(top)out.top=[...this.sql.exec(`SELECT p.dn,(s.id=?) AS you,s.v,s.k,s.t,s.acc,s.at FROM s JOIN p ON p.id=s.id WHERE s.b=? ORDER BY s.v ${ord},s.at ASC LIMIT 50`,id||'',b)].map((r,i)=>({...r,r:i+1}));
  return out}}
