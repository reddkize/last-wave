// Player-to-player lobbies for the copy hosted outside Claude. Same shape as the Claude room: join, presence, peers.
// PeerJS only introduces the two browsers; game data then goes straight between players, through the host.
(()=>{const PRE='lastwave-game-',MAX_GUESTS=2;
// ---- the Last Wave server (Cloudflare): a drop-in replacement for PeerJS that relays everything through one always-on server.
// Used when the page is served from *.workers.dev, or when window.LW_SERVER is set to wss://.../ws
const serverUrl=()=>window.LW_SERVER||(/\.workers\.dev$/.test(location.hostname)?'wss://'+location.host+'/ws':null);
class WSConn{constructor(p,id){this.peer=id;this.p=p;this.open=false;this.closed=false;this.h={}}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}
 emit(e,...a){for(const f of this.h[e]||[])try{f(...a)}catch(x){console.error(x)}}
 send(m){if(this.open&&!this.closed)this.p.tx({t:'d',to:this.peer,m})}
 close(){if(this.closed)return;this.p.tx({t:'x',to:this.peer});this.end()}
 end(){if(this.closed)return;this.closed=true;this.open=false;if(this.p.conns.get(this.peer)===this)this.p.conns.delete(this.peer);this.emit('close')}}
class WSPeer{constructor(a){this.want=typeof a==='string'?a:undefined;this.id=null;this.h={};this.conns=new Map();this.destroyed=false;this.disconnected=false;this.ws=null;this.keep=0;this.wire()}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}
 emit(e,...a){for(const f of this.h[e]||[])try{f(...a)}catch(x){console.error(x)}}
 tx(m){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(m))}
 wire(){let ws;try{ws=new WebSocket(serverUrl())}catch(e){return setTimeout(()=>this.emit('error',{type:'network'}),0)}
  this.ws=ws;
  ws.onopen=()=>{this.disconnected=false;this.tx({t:'hello',id:this.id||this.want});clearInterval(this.keep);this.keep=setInterval(()=>{if(ws.readyState===1)ws.send('ping')},20000)};
  ws.onmessage=e=>{if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch(x){return}
   if(m.t==='open'){this.id=m.id;this.emit('open',m.id)}
   else if(m.t==='err'){this.emit('error',{type:m.type,peer:m.to})}
   else if(m.t==='in'){const c=new WSConn(this,m.from);this.conns.set(m.from,c);this.emit('connection',c);setTimeout(()=>{if(!c.closed){c.open=true;c.emit('open')}},0)}
   else if(m.t==='ok'){const c=this.conns.get(m.to);if(c&&!c.open&&!c.closed){c.open=true;c.emit('open')}}
   else if(m.t==='d'){const c=this.conns.get(m.from);if(c)c.emit('data',m.m)}
   else if(m.t==='x'){const c=this.conns.get(m.from);if(c)c.end()}};
  ws.onerror=()=>{if(!this.id&&!this.destroyed)this.emit('error',{type:'network'})};
  ws.onclose=()=>{clearInterval(this.keep);for(const c of [...this.conns.values()])c.end();if(this.ws===ws&&!this.destroyed){this.disconnected=true;this.emit('disconnected')}}}
 connect(to){const c=new WSConn(this,to);this.conns.set(to,c);this.tx({t:'conn',to});return c}
 pub(on,s){this.tx({t:'pub',on:!!on,mode:s&&s.mode,map:s&&s.map})}
 reconnect(){if(this.destroyed||!this.disconnected)return;this.wire()}
 destroy(){this.destroyed=true;clearInterval(this.keep);try{this.ws&&this.ws.close()}catch(e){}}}
const list=()=>new Promise(res=>{const u=serverUrl();if(!u)return res([]);let ws,t=setTimeout(()=>{try{ws.close()}catch(e){}res([])},6000);
 try{ws=new WebSocket(u)}catch(e){clearTimeout(t);return res([])}
 ws.onopen=()=>ws.send(JSON.stringify({t:'list'}));
 ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.t==='lobbies'){clearTimeout(t);ws.close();res(m.list||[])}}catch(x){}};
 ws.onerror=()=>{clearTimeout(t);res([])}});

function join(name,{host}={}){return new Promise((resolve,reject)=>{
 const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},
  // relay fallback for phones on mobile data and strict networks (they cannot connect directly)
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}].concat(window.LW_TURN||[]),
  opts=Object.assign({debug:0,config:{iceServers:ICE,iceCandidatePoolSize:4}},window.LW_PEER||{}),hostId=PRE+name.replace(/^lw-/,'');
 const Impl=serverUrl()?WSPeer:Peer,peer=host?new Impl(hostId,opts):new Impl(opts);let pubOn=true;const updatePub=()=>{if(host&&peer.pub&&me)peer.pub(pubOn,states.get(me)||{})};
 const states=new Map(),links=new Map(),seen=new Map();let me=null,changed=()=>{},failed=()=>{},done=false,left=false,beat=0;
 const merge=(id,patch)=>states.set(id,Object.assign(states.get(id)||{},patch));
 const post=(c,msg)=>{if(c.open)try{c.send(msg)}catch(e){}};
 const relay=(msg,skip)=>{for(const[id,c]of links)if(id!==skip)post(c,msg)};
 const room={
  presence(patch){if(left||!me)return Promise.resolve();merge(me,patch);if(host&&(patch.mode||patch.map))updatePub();if(host)relay({t:'p',id:me,s:patch});else for(const c of links.values())post(c,{t:'p',s:patch});return Promise.resolve()},
  peers:()=>[...states].map(([id,presence])=>({peer:id,presence,sameTab:id===me})),
  onPeers(cb,err){changed=cb;failed=err||failed},
  setPublic(on){pubOn=!!on;updatePub()},
  leave(){left=true;clearInterval(beat);removeEventListener('pagehide',room.leave);setTimeout(()=>peer.destroy(),50);relay({t:'bye'});return Promise.resolve()}};
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);beat=setInterval(tick,1000);addEventListener('pagehide',room.leave);resolve(room)};
 const give=(code,msg)=>{if(done)return;done=true;clearTimeout(timer);peer.destroy();reject(Object.assign(new Error(msg),{code}))};
 const timer=setTimeout(()=>give('timeout','Could not reach the other player. One of your networks may be blocking direct connections.'),15000);
 function drop(id){const c=links.get(id);if(!c)return;links.delete(id);seen.delete(id);states.delete(id);try{c.close()}catch(e){}if(host)relay({t:'gone',id});changed()}
 function tick(){const now=Date.now();relay({t:'hb'});for(const[id]of links)if(now-seen.get(id)>10000)drop(id)}
 function wire(c,id){
  c.on('data',m=>{if(left||!m||!links.has(id))return;if(m.t==='full')return give('full','That lobby is full (3 players).');seen.set(id,Date.now());
   if(m.t==='p'){const who=host?id:m.id;if(who===me)return;merge(who,m.s);if(host)relay({t:'p',id:who,s:m.s},id);changed()}
   else if(m.t==='all'){for(const[k,s]of m.peers)if(k!==me)states.set(k,s);changed();finish()}
   else if(m.t==='gone'){states.delete(m.id);changed()}
   else if(m.t==='bye')drop(id)});
  c.on('close',()=>drop(id));c.on('error',()=>drop(id))}
 peer.on('open',id=>{if(me){updatePub();return}me=id;states.set(me,{});
  if(host){updatePub();return finish()}
  const c=peer.connect(hostId,{reliable:true});links.set(hostId,c);seen.set(hostId,Date.now());wire(c,hostId)});
 if(host)peer.on('connection',c=>c.on('open',()=>{
  if(links.size>=MAX_GUESTS){post(c,{t:'full'});setTimeout(()=>c.close(),500);return}
  links.set(c.peer,c);seen.set(c.peer,Date.now());states.set(c.peer,{});wire(c,c.peer);
  post(c,{t:'all',peers:[...states].filter(([k])=>k!==c.peer)});changed()}));
 peer.on('disconnected',()=>{if(!left&&!peer.destroyed)setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
 peer.on('error',e=>{
  if(e.type==='peer-unavailable'){links.clear();return finish()} // nobody there: an empty room, so the game says "No lobby found"
  if(e.type==='unavailable-id')return give('taken','That code is in use.');
  if(!done)return give(e.type,'Could not reach the matchmaking service ('+e.type+'). Check your connection and try again.');
  if(e.type==='browser-incompatible'||e.type==='ssl-unavailable')failed(e)})})}
window.P2P={join,list,server:serverUrl}})();
