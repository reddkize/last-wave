// ---------- weapon swap and the YY ----------
// Swap: the gun in hand drops away and the next one comes up, and you can shoot when it is in place: TIME seconds (.75 since 2026-12-31, .3076 before).
// Drawing the knife and the gun changes of Gun Game stay at FAST.
// YY: tap the swap button twice and the same gun snaps back up with a flick of the wrist. Habit, style, and the old sniper's tell. Works with every pair of guns, on controller, keys and wheel,
// and with a single gun too (Snipers Only, One in the Chamber, Gun Game). Everybody in the match sees it: `yyN` counts yours and goes out with your pose.
let yyN=0,yyTap=-9,yySwap=-9,yyFrom=-1;
const SWAP=(()=>{const TIME=.75,FAST=.3076,DROP=.3,QUICK=.45,api={QUICK,TIME,FAST};
 const time=w=>w===KNIFE||ffaSub()==='gun'?FAST:TIME,drop=w=>time(w)*DROP;
 const back=(k,c)=>{const q=k-1;return 1+(c+1)*q*q*q+c*q*q};
 const rise=(k,o)=>1-k*k*(3-2*k)-(k>.62?o*Math.sin((k-.62)/.38*Math.PI):0); // full length: a steady lift that is in place just before you can shoot, with a small settle
 // call once a frame with the gun somebody has now; gives back the gun to draw and leaves the pose in o.swp: d 1 = out of sight, 0 = in place
 function see(o,w,n,dt){const s=o.swp||(o.swp={show:w,to:w,n:n||0,d:0,t:9,td:0,on:false,yy:false,k:1,cut:false});s.cut=false;n=n||0;
  const again=n!==s.n;if(w!==s.to||again){s.yy=again;s.n=n;s.to=w;s.d0=Math.max(0,Math.min(1,s.d));s.up0=s.rising?1:0;s.t=0;s.len=time(w);s.td=Math.max(.03,drop(w)*(1-s.d0));s.on=true;s.rising=false}
  if(!s.on)return s.show;s.t+=dt;
  if(s.t<s.td){const k=s.t/s.td;s.d=s.d0+(1-s.d0)*k*k*(2-k);s.k=0}
  else{if(!s.rising){s.rising=true;s.cut=true;s.show=s.to}s.k=Math.min(1,(s.t-s.td)/Math.max(.1,s.len-s.td-.01));s.d=s.len>.5?rise(s.k,s.yy?.06:.03):1-back(s.k,s.yy?1.25:.7);if(s.k>=1){s.d=0;s.on=s.rising=false;s.yy=false}}
  return s.show}
 // how the gun is turned at this moment: pitch (muzzle up), yaw, roll; `side` is the shoulder
 const out=[0,0,0];function turn(s,side){const d=s.d,k=s.k;side=-side; // drawn from the shoulder the gun is on
  if(!s.rising){out[0]=-.5*d;out[1]=.12*d*side;out[2]=-.3*d*side}
  else if(s.yy){const w=Math.sin(k*Math.PI*2)*(1-k);out[0]=.95*Math.max(0,d)+.07*Math.max(0,w);out[1]=-.35*d*side+.07*w*side;out[2]=(1.15*d-.3*w)*side}
  else{out[0]=.6*Math.max(0,d);out[1]=-.2*d*side;out[2]=.2*d*side}return out}
 // third person: the whole gun and both hands go with it (called from animate)
 function pose(o,gun,side){const s=o.swp;if(!s||!s.on||o.swFP)return;const r=turn(s,side);gun.rotation.x+=r[0]*.85;gun.rotation.y+=r[1]*.7;gun.rotation.z+=r[2]*.5;gun.position.y-=.2*s.d;gun.position.z+=.08*Math.max(0,s.d)}
 // first person: dropped and turned on the screen, round the gun itself
 const q=new THREE.Quaternion(),qc=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),v=new THREE.Vector3();
 function view(o,side){const s=o.swp;if(!s||!s.on||!o.gun)return;const r=turn(s,side);o.g.updateMatrixWorld(true);o.gun.getWorldPosition(p);qc.copy(cam.quaternion);q.setFromEuler(e.set(r[0],r[1],r[2],'YXZ')).premultiply(qc).multiply(qc.invert());
  o.g.position.sub(p).applyQuaternion(q).add(p);o.g.quaternion.premultiply(q);qc.copy(cam.quaternion);o.g.position.add(v.set(.05*side*s.d,-.52*(s.d>0?s.d:s.d*.3),.1*Math.max(0,s.d)).applyQuaternion(qc));o.g.updateMatrixWorld(true)}
 const busy=(o,k)=>!!(o.swp&&o.swp.on&&!(o.swp.rising&&o.swp.k>=(o.swp.len>.5?.78:k))); // still too early to look through the sights
 // the swap button was pressed: a second press that goes back to the gun you came from is a YY
 function picked(from,to){if(to===yyFrom&&T-yySwap<QUICK){yyN++;yySound(time(to))}else swapSound(time(to));yyFrom=from;yySwap=T}
 // only one gun on you: two quick taps still do it
 function solo(){if(P.reload>0||P.weapon===KNIFE)return;if(T-yyTap<QUICK&&P.cool<=.05){yyN++;yyTap=-9;const t=time(P.weapon);P.cool=Math.max(P.cool,t);P.swapT=T+t;P.tapped=false;beep(700,.05,'triangle',.05,300);yySound(t);if(P.weapon===1)P.twirlAt=T+t*.42}else yyTap=T}
 return Object.assign(api,{see,pose,view,busy,picked,solo,time})})();
