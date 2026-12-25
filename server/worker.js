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
