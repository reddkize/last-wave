// Player-to-player lobbies for the copy hosted outside Claude. Same shape as the Claude room: join, presence, peers.
// PeerJS only introduces the two browsers; game data then goes straight between players, through the host.
(()=>{const PRE='lastwave-game-',MAX_GUESTS=2;
function join(name,{host}={}){return new Promise((resolve,reject)=>{
 const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},
  // relay fallback for phones on mobile data and strict networks (they cannot connect directly)
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}].concat(window.LW_TURN||[]),
  opts=Object.assign({debug:0,config:{iceServers:ICE,iceCandidatePoolSize:4}},window.LW_PEER||{}),hostId=PRE+name.replace(/^lw-/,'');
 const peer=host?new Peer(hostId,opts):new Peer(opts);
 const states=new Map(),links=new Map(),seen=new Map();let me=null,changed=()=>{},failed=()=>{},done=false,left=false,beat=0;
 const merge=(id,patch)=>states.set(id,Object.assign(states.get(id)||{},patch));
 const post=(c,msg)=>{if(c.open)try{c.send(msg)}catch(e){}};
 const relay=(msg,skip)=>{for(const[id,c]of links)if(id!==skip)post(c,msg)};
 const room={
  presence(patch){if(left||!me)return Promise.resolve();merge(me,patch);if(host)relay({t:'p',id:me,s:patch});else for(const c of links.values())post(c,{t:'p',s:patch});return Promise.resolve()},
  peers:()=>[...states].map(([id,presence])=>({peer:id,presence,sameTab:id===me})),
  onPeers(cb,err){changed=cb;failed=err||failed},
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
 peer.on('open',id=>{if(me)return;me=id;states.set(me,{});
  if(host)return finish();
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
window.P2P={join}})();
