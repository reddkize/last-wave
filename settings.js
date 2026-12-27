const $=id=>document.getElementById(id);
const ACTIONS=[['forward','Move forward'],['back','Move back'],['left','Move left'],['right','Move right'],['jump','Jump / bunny hop'],['sprint','Sprint'],['crouch','Crouch / slide'],['roll','Dodge roll / side flip'],['shoulder','Shoulder swap'],['reload','Reload'],['weapon','Switch weapon'],['melee','Melee weapon (hold)'],['fire','Fire'],['aim','Aim down'],['pause','Pause']];
const DEF=()=>({input:'auto',mouseLook:1,mouseAim:.6,padLook:1,padAim:.55,bossMusic:.6,hzHit:.5,hzShield:.55,hzFlesh:.75,hzBreak:1,brkText:1,brkFx:1,hud:.02,hzKill:1,hzHead:1,hzBoss:1,hzJack:.8,hzHurt:.6,hzFire:.25,hzMove:.35,swap:false,crouchMode:'toggle',adsMove:'affected',character:'potsticker',map:'carpark',loadout:[0,1],ambient:.6,
 fov:105,scale:1,cap:0,shadows:false,view:180,bright:1,dn:60,detail:true,foliage:true,tex:true,closeCam:true,aa:true,lowlat:false,showFps:true,
 xShape:'cross',xSize:8,xThick:2,xGap:5,xDynamic:false,xColor:'#ffffff',music:.35,sfx:.8,
 kb:{forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',sprint:'ShiftLeft',crouch:'KeyC',roll:'KeyQ',shoulder:'ControlLeft',reload:'KeyR',fire:'Mouse0',aim:'Mouse2',pause:'KeyP',weapon:'Wheel',melee:'KeyF'},
 pad:{jump:0,crouch:1,reload:2,roll:5,shoulder:11,aim:6,fire:7,pause:9,sprint:10,weapon:3}});
let cfg=DEF();
try{const old=localStorage.getItem('nucd-cfg'),c=JSON.parse(localStorage.getItem('lastwave-cfg')||old); // settings saved before the rename carry over
 if(c){const d=DEF();cfg=Object.assign(d,c,{kb:Object.assign(d.kb,c.kb),pad:Object.assign(d.pad,c.pad)});
  // F is new for melee: if you already use it for something else, melee takes the next free key
  if(!(c.kb||{}).melee){const used=Object.keys(cfg.kb).filter(a=>a!=='melee').map(a=>cfg.kb[a]);cfg.kb.melee=['KeyF','KeyV','KeyG','KeyX','KeyT'].find(k=>!used.includes(k))||'KeyF'}}}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('lastwave-cfg',JSON.stringify(cfg))}catch(e){}};
let lastDevice='kb';
const usingPad=()=>(cfg.input==='auto'?lastDevice:cfg.input)==='pad';
