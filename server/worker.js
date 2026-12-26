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
   const r=await env.BOARD.get(env.BOARD.idFromName('board')).fetch(new Request(req.url,{method:req.method,headers:{'CF-Connecting-IP':req.headers.get('CF-Connecting-IP')||'x'},body:req.method==='POST'?await req.text():undefined}));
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
const BOARDS={'orig-normal':1,'orig-hard':1,'orig-hardcore':1,'evo-normal':-1,'evo-hard':-1,'evo-hardcore':-1,'coop':1,'survival':1};
const BAD=['fuck','shit','cunt','bitch','dick','cock','pussy','nigg','fagg','rape','nazi','hitler','whore','slut','retard','kkk'];
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s'};
const clean=n=>n.toLowerCase().replace(/[01345 7@$]/g,c=>LEET[c]||'').replace(/[^a-z]/g,'');
const num=(v,lo,hi)=>typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi;
const J=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json'}});
async function pid(tok){if(typeof tok!=='string'||!/^[A-Za-z0-9]{24,64}$/.test(tok))return null;
 const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lastwave:'+tok));return[...new Uint8Array(d)].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('')}
export class Board{
 constructor(ctx){this.sql=ctx.storage.sql;this.last=new Map();this.fresh=new Map();
  this.sql.exec('CREATE TABLE IF NOT EXISTS p(id TEXT PRIMARY KEY,name TEXT NOT NULL,lname TEXT UNIQUE NOT NULL,at INTEGER,nc INTEGER)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS s(b TEXT,id TEXT,v REAL,k INTEGER,t REAL,acc REAL,at INTEGER,PRIMARY KEY(b,id))');
  this.sql.exec('CREATE INDEX IF NOT EXISTS sv ON s(b,v)')}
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
   if(!this.one('SELECT id FROM p WHERE id=?',id))return J({err:'noname'});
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
  return J({err:'none'},404)}
 view(b,id,top){const dir=BOARDS[b],cmp=dir>0?'>':'<',ord=dir>0?'DESC':'ASC';
  const total=this.one('SELECT COUNT(*) c FROM s WHERE b=?',b).c,mine=id&&this.one('SELECT v,k,t,acc,at FROM s WHERE b=? AND id=?',b,id);
  const out={b,dir,total,me:mine?{...mine,r:this.one(`SELECT COUNT(*) c FROM s WHERE b=? AND (v ${cmp} ? OR (v=? AND at<?))`,b,mine.v,mine.v,mine.at).c+1}:null};
  if(top)out.top=[...this.sql.exec(`SELECT p.name,s.v,s.k,s.t,s.acc,s.at FROM s JOIN p ON p.id=s.id WHERE s.b=? ORDER BY s.v ${ord},s.at ASC LIMIT 50`,b)].map((r,i)=>({...r,r:i+1}));
  return out}}
