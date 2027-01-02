const $=id=>document.getElementById(id);
const ACTIONS=[['forward','Move forward'],['back','Move back'],['left','Move left'],['right','Move right'],['jump','Jump / bunny hop'],['sprint','Sprint'],['crouch','Crouch / slide'],['roll','Dodge roll / side flip'],['shoulder','Shoulder swap'],['view','First / third person'],['reload','Reload'],['weapon','Switch weapon'],['melee','Melee weapon (hold)'],['revive','Use (hold: take fossils, revive)'],['ping','Ping'],['fire','Fire'],['aim','Aim down'],['pause','Pause']];
const DEF=()=>({input:'auto',mouseLook:1,mouseAim:.6,padLook:1,padAim:.55,bossMusic:.6,voice:1,ann:1,botDiff:.5,annBass:.4,annEcho:.4,stepMe:1,stepTeam:1,stepEnemy:1,stepBoss:1,stepRaider:1,train:1,hzHit:.5,hzShield:.55,hzFlesh:.75,hzBreak:1,brkText:1,mmRot:1,shieldCol:'cyan',brkFx:1,hud:.02,hzKill:1,hzHead:1,hzRev:.9,hzClutch:1,hzRange:.8,hzBoss:1,hzJack:.8,hzHurt:.6,hzFire:.25,hzMove:.35,swap:false,crouchMode:'toggle',useMode:'use',useV:2,adsMove:'affected',character:'potsticker',map:'carpark',loadout:[0,1],ambient:.6,
 fov:105,scale:1,cap:0,shadows:false,view:180,bright:1,dn:60,detail:true,foliage:true,tex:true,closeCam:true,fp:0,fpBody:1,glass:1,fpw:1.15,chiefs:{},bossSkins:{},vars:{},aa:true,lowlat:false,showFps:true,
 xShape:'cross',hitSize:1,trSize:1,xSize:8,xThick:2,xGap:5,xDynamic:false,xColor:'#ffffff',music:.5,musicV:2,sfx:.8,
 kb:{forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',sprint:'ShiftLeft',crouch:'KeyC',roll:'KeyQ',shoulder:'ControlLeft',reload:'KeyR',fire:'Mouse0',aim:'Mouse2',pause:'KeyP',weapon:'Wheel',melee:'KeyF',revive:'KeyE',view:'KeyH',ping:''},
 pad:{jump:0,crouch:1,reload:2,roll:5,shoulder:11,aim:6,fire:7,pause:9,sprint:10,weapon:3,revive:2,view:8,ping:null}});
let cfg=DEF();const hasChief=id=>!!(cfg.chiefs&&cfg.chiefs[id]);
try{const old=localStorage.getItem('nucd-cfg'),c=JSON.parse(localStorage.getItem('lastwave-cfg')||old); // settings saved before the rename carry over
 if(c){const d=DEF();cfg=Object.assign(d,c,{kb:Object.assign(d.kb,c.kb),pad:Object.assign(d.pad,c.pad)});
  // the music scale was 10x too loud at the top: old slider x10 keeps every saved level sounding the same (5% becomes 50%)
  if(c.musicV!==2){cfg.music=Math.min(1,Math.round((+c.music||0)*10/.05)*.05);cfg.musicV=2}
  // F is new for melee: if you already use it for something else, melee takes the next free key
  if(!(c.kb||{}).melee){const used=Object.keys(cfg.kb).filter(a=>a!=='melee').map(a=>cfg.kb[a]);cfg.kb.melee=['KeyF','KeyV','KeyG','KeyX','KeyT'].find(k=>!used.includes(k))||'KeyF'}
  // Revive is new: keep E unless something already uses it, then take the next free key (and a free pad button)
  if(!(c.kb||{}).revive){const used=Object.keys(cfg.kb).filter(a=>a!=='revive').map(a=>cfg.kb[a]);cfg.kb.revive=['KeyE','KeyG','KeyX','KeyT','KeyZ'].find(k=>!used.includes(k))||'KeyE'}
  if(!(c.pad||{}).revive){const used=Object.keys(cfg.pad).filter(a=>a!=='revive').map(a=>cfg.pad[a]);cfg.pad.revive=[4,12,13,14,15,8].find(k=>!used.includes(k))??4}
  // Use now shares the reload button on a controller (tap or hold decides). Anyone still on the old default, LB, moves over once; a button you chose yourself stays
  if(!c.useV&&cfg.pad.revive===4)cfg.pad.revive=cfg.pad.reload;
  // stock is now: tap uses, hold reloads. Everyone moves over once; switch back in Settings and it stays
  if(c.useV!==2){cfg.useMode='use';cfg.useV=2}}}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('lastwave-cfg',JSON.stringify(cfg))}catch(e){}};
let lastDevice='kb';
const usingPad=()=>(cfg.input==='auto'?lastDevice:cfg.input)==='pad';
