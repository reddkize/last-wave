// ---------- the three playable characters: Potsticker (ghillie), No Robo (iron war bot), Dune Nomad ----------
// Each is a smooth body (body.js) wearing its own gear.
const SKINS=(()=>{
const{ball,box,cone,lathe,ring,limb,build,gunGeo,gunMat}=CHARS.kit;
const{sheet,strap,drape,paint}=BODY;let seed=3;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const glow=new THREE.MeshBasicMaterial({vertexColors:true});
// a box, ball or limb turned any way we like
const rbox=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>box(c,w,h,d,x,y,z,[rx,ry,rz]);
const leaf=(c,x,y,z,rx,ry,rz,s=1)=>({c,at:[x,y,z],rot:[rx,ry,rz],size:1,line:false,scale:[.03*s,.09*s,.01],geo:()=>new THREE.OctahedronGeometry(1,0)});
const stud=(c,x,y,z,r=.014)=>ball(c,r,r,r,x,y,z);
const cyl=(c,r0,r1,h,x,y,z,rot)=>lathe(c,[[.001,-h/2],[r0,-h/2],[r1,h/2],[.001,h/2]],x,y,z,1,rot);
const tube=(c,pts,r)=>pts.slice(1).map((p,i)=>limb(c,pts[i],p,r,r));
const torusV=(c,r,t,x,y,z,rot=[0,0,0])=>({c,at:[x,y,z],rot,size:r,geo:n=>new THREE.TorusGeometry(r,t,6,n+4)});

const potsticker=(()=>{
const SKIN=0xb97a52,HAIR=0x20150f,BOOT=0x3a281a,SOLE=0x17120e,LEATHER=0x5a3a22,BRASS=0xd8a63c,STEEL=0x9a9ea0,TAG=0x2f9d98,BLK=0x141214;
const beard=0x2c2216,face=()=>[box(beard,.15,.03,.03,0,.776,-.135),ball(beard,.1,.06,.085,0,.725,-.055),box(beard,.035,.08,.06,-.1,.755,-.075),box(beard,.035,.08,.06,.1,.755,-.075)];
const belt=()=>[ring(LEATHER,.21,.034,0,-.05,0,.68),box(BRASS,.08,.06,.025,0,-.05,-.175)];
const boot=(o,wrap)=>[...[-.3,-.36,-.42].map(y=>box(0xb89a66,.085,.013,.014,0,y,-.088)),ring(wrap,.094,.015,0,-.24,0)];
const pantLeg=(c,pocket,o,r=.14)=>[box(pocket,.07,.17,.15,o*(r-.02),-.26,0),box(0x59683a,.08,.035,.16,o*(r-.016),-.17,0),stud(BRASS,o*(r+.026),-.175,0)];
// B — Ghillie Stalker: leaf cloak and hood, vine wraps
const POTSTICKER={tag:0x2f9d98,base:{skin:SKIN,top:0x49552c,glove:0x2a2a18,pants:0x434f28,shoe:BOOT,sole:SOLE,wide:1.08,loose:.034,arm:1.1,leg:1.06,iris:0x2c3a1a,brow:HAIR,scowl:.26},
 thigh:o=>[...pantLeg(0x49552c,0x3a4422,o,.135),...tube(0x6a8a2a,[[.14,-.02,-.02],[.02,-.14,-.14],[-.13,-.24,-.02],[0,-.34,.13],[.12,-.42,.02]],.012),...Array.from({length:14},(_,i)=>{const a=rnd()*6.28;return leaf([0x4f7a24,0x6f9430,0x34581c][i%3],Math.cos(a)*.14,-.05-rnd()*.3,Math.sin(a)*.14,.3,-a,(rnd()-.5)*1.2,.9)})],
 shin:o=>[ball(0x4a5a28,.1,.11,.08,0,-.02,-.08),...[-.08,-.15,-.22,-.29].map(y=>ring(0x7a6a42,.1,.014,0,y,0)),...boot(o,0x6a8a2a),...Array.from({length:7},(_,i)=>leaf(0x4f7a24,(rnd()-.5)*.18,.02-rnd()*.08,-.13,-.3,0,(rnd()-.5),.75))],
 body:()=>{const p=[...belt(),strap(LEATHER,[[-.2,.55],[-.12,.4],[0,.2],[.13,.0]],.05),
   box(0x6a5a34,.11,.15,.08,-.2,-.09,-.1),box(0x6a5a34,.11,.15,.08,.2,-.09,-.1),box(0x4c5428,.14,.16,.07,-.09,.2,-.225),box(0x4c5428,.14,.16,.07,.09,.2,-.225),
   cyl(0x39401f,.05,.05,.15,.27,.0,.12),cyl(BRASS,.02,.02,.03,.27,.09,.12),
   torusV(TAG,.105,.036,0,.65,0,[Math.PI/2,0,0]),
   // hood
   ball(0x46542a,.19,.15,.19,0,.925,.035),ball(0x46542a,.185,.2,.1,0,.82,.115),ball(0x46542a,.06,.14,.11,-.155,.8,.02),ball(0x46542a,.06,.14,.11,.155,.8,.02),...Array.from({length:9},(_,i)=>leaf(i%2?0x54802a:0x34581c,(i-4)*.032,.965,-.14,-1.1,0,(i-4)*.2,.6)),
   // cloak
   drape(0x3f4a24,[[.56,.17,.8],[.5,.25,.76],[.36,.29,.76],[.12,.315,.78],[-.14,.345,.8],[-.4,.38,.82]],3.14-1.5,3.14+1.5,{fold:9,torn:.02,cols:20,net:[5,[.36,.17,-.02,-.21,-.4]]})];
  const G=[0x54802a,0x76a034,0x34581c,0x8a8a30,0x45701f];
  for(let i=0;i<150;i++){const a=(rnd()-.5)*3.0,y=.52-rnd()*.9,r=.27+(.56-y)*.115,q=.79/Math.hypot(Math.sin(a)*.79,Math.cos(a));p.push({...leaf(G[i%5],Math.sin(a)*r*q,y,Math.cos(a)*r*q,.25+rnd()*.5,a,(rnd()-.5)*1.4,.8+rnd()*.6),sway:0})}
  for(let i=0;i<60;i++){const s=i%2?1:-1;p.push(leaf(G[i%5],s*(.24+rnd()*.17),.48+rnd()*.13,(rnd()-.55)*.32,(rnd()-.5)*1.6,rnd()*6,s*(.6+rnd()*.8),.85))}
  for(let i=0;i<44;i++){const a=rnd()*6.28,u=rnd()*.9;if(Math.cos(a)<-.55&&u<.55){continue}p.push(leaf(G[i%5],Math.sin(a)*.18*Math.sin(.4+u),.9+Math.cos(.4+u*1.3)*.13,.035+Math.cos(a)*.19*Math.sin(.4+u),.6,a,(rnd()-.5)*1.5,.7))}
  return p},
 skin:()=>[...face(),...[-1,1].flatMap(s=>[paint(0x2f5a1e,[[s*.05,.8],[s*.115,.83]],.03),paint(0x141a0c,[[s*.045,.775],[s*.11,.795]],.014)]),paint(0x3f6a22,[[-.05,.905],[.05,.905]],.026)],
 arm:(a,e,h)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[...[.25,.45,.65].map(t=>torusV(0x6a8a2a,.07-t*.016,.011,...f(e,h,t),[1.2,0,.5])),...Array.from({length:18},(_,i)=>{const q=f(a,e,rnd());return leaf([0x54802a,0x76a034,0x34581c][i%3],q[0]+(rnd()-.5)*.16,q[1]+(rnd()-.3)*.12,(rnd()-.5)*.18,rnd()*2,rnd()*6,rnd()*2,.8)})]}};
return POTSTICKER})();
const norobo=(()=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);
const GUN=0x56606f,PLATE=0x363d4a,DARK=0x1d2027,BRIGHT=0x929cac,RUST=0x7c4628,BLUE=0x3f86f0,AMBER=0xffa12a,RED=0xff3a24,BRONZE=0x86623a,SHAWL=0x3c2c26;
const hipBlock=c=>[box(c,.34,.14,.22,0,-.07,0),cyl(BRIGHT,.07,.07,.42,0,-.1,0,[0,0,1.5708])];
const spine=(n)=>Array.from({length:n},(_,i)=>[cyl(BRIGHT,.055,.055,.04,0,i*.06,.02),cyl(DARK,.035,.035,.03,0,i*.06+.033,.02)]).flat();
const piston=(a,b,r=.022)=>{const m=f(a,b,.55);return[limb(DARK,a,m,r*1.5,r*1.5),limb(BRIGHT,m,b,r*.75,r*.75),ball(GUN,r*1.7,r*1.7,r*1.7,...a),ball(GUN,r*1.4,r*1.4,r*1.4,...b)]};
// B — Iron Relic: War Relic's bulk, in gunmetal
const NOROBO={tag:0x3f86f0,slung:.49,plates:true,base:{head:false,skin:DARK,top:DARK,glove:0x2a2f39,pants:DARK,shoe:PLATE,sole:0x14161b,shoeK:1.12,wide:1.12,waist:1.05,arm:.88,hand:1.08,leg:1.0,folds:0},
 thigh:o=>[rbox(o<0?PLATE:GUN,.23,.36,.27,0,-.22,0),rbox(DARK,.24,.045,.28,0,-.38,0),rbox(o<0?GUN:PLATE,.05,.28,.2,o*.135,-.2,0),...[[-.08,-.08],[.08,-.08],[-.08,-.33],[.08,-.33]].map(([x,y])=>stud(BRIGHT,x,y,-.14,.018)),cyl(BRIGHT,.085,.085,.26,0,-.51,0,[0,0,1.5708])],
 shin:o=>[lathe(o<0?GUN:PLATE,[[.001,-.48],[.15,-.47],[.16,-.38],[.11,-.18],[.12,-.05],[.001,-.04]],0,0,0),rbox(o<0?PLATE:BRONZE,.2,.17,.1,0,-.02,-.11,-.18),...[-.39,-.43].map(y=>box(DARK,.22,.018,.03,0,y,-.155)),...piston([o*.12,-.02,.06],[o*.13,-.44,.04],.027),
   ball(GUN,.075,.05,.075,0,-.53,-.165),box(BRIGHT,.13,.018,.03,0,-.47,-.13)],
 body:()=>[...hipBlock(PLATE),...spine(3),cyl(DARK,.16,.18,.13,0,.08,0),
   rbox(PLATE,.58,.36,.34,0,.37,0),rbox(GUN,.25,.28,.05,-.14,.38,-.185,0,0,.04),rbox(GUN,.27,.22,.06,.15,.42,-.19,0,0,-.05),rbox(DARK,.24,.07,.05,.14,.25,-.185),...[.06,.1,.14,.18,.22].map(x=>box(BRIGHT,.014,.06,.02,x,.25,-.21)),
   ...[[-.25,.5],[-.04,.5],[-.25,.26],[-.04,.26],[.04,.51],[.26,.51]].map(([x,y])=>stud(BRIGHT,x,y,-.224,.017)),
   ...[0,1,2,3].map(i=>box(BRIGHT,.012,.075,.006,-.21+i*.03,.38,-.218)),rbox(BRIGHT,.13,.012,.008,-.165,.38,-.222,0,0,.45),
   ...[ball(GUN,.17,.14,.21,-.33,.58,0),torusV(DARK,.15,.022,-.33,.55,0,[1.57,0,0]),...[-.1,0,.1].map(z=>cone(BRIGHT,.032,.09,-.36,.72,z))].map(q=>({...q,on:'clavL'})),
   ...[rbox(BRONZE,.2,.12,.3,.35,.55,0,0,0,-.25),rbox(DARK,.22,.05,.32,.375,.47,0,0,0,-.25),stud(BRIGHT,.3,.58,-.15,.018),stud(BRIGHT,.41,.55,-.15,.018)].map(q=>({...q,on:'clavR'})),
   cyl(DARK,.09,.09,.1,0,.63,0),rbox(GUN,.34,.2,.32,0,.82,0),rbox(PLATE,.36,.08,.34,0,.945,.005),rbox(PLATE,.3,.07,.06,0,.73,-.15,.25),rbox(0x0a0a0c,.29,.055,.02,0,.845,-.163),...[-.09,-.03,.03,.09].map(x=>box(BRIGHT,.016,.075,.02,x,.73,-.19)),
   cyl(BRIGHT,.07,.07,.07,-.2,.83,0,[0,0,1.5708]),cyl(BRIGHT,.07,.07,.07,.2,.83,0,[0,0,1.5708]),rbox(BRONZE,.04,.11,.2,0,1.02,.05,.15),cyl(DARK,.012,.008,.3,.19,1.0,.08),
   rbox(PLATE,.46,.42,.2,0,.3,.27),...[-.12,0,.12].map(z=>box(DARK,.3,.035,.03,0,.3+z,.385)),...[-.16,.16].flatMap(x=>[cyl(GUN,.065,.065,.46,x,.6,.33),cyl(DARK,.075,.075,.05,x,.84,.33),cyl(RUST,.072,.072,.04,x,.58,.33)].map(q=>({...q,on:'chest'}))),
   ...tube(DARK,[[-.24,.2,.3],[-.31,.1,.16],[-.24,.02,-.02]],.028),...tube(DARK,[[.24,.2,.3],[.31,.1,.16],[.24,.02,-.02]],.028),
   torusV(BLUE,.11,.032,0,.66,0,[1.57,0,0]),{...rbox(BLUE,.13,.3,.016,.1,-.2,-.19,0,0,.05),flap:true}],
 glow:()=>[box(AMBER,.2,.022,.012,0,.846,-.176),stud(AMBER,.25,.33,-.22,.02),...[-.16,.16].map(x=>({...cyl(0xff6a14,.045,.045,.008,x,.868,.33),ride:'chest'}))],
 arm:(a,e,h,o)=>[limb(o<0?PLATE:GUN,f(a,e,.28),f(a,e,.82),.093,.084),ball(BRIGHT,.07,.07,.075,...e),limb(o<0?GUN:PLATE,f(e,h,.12),f(e,h,.86),.098,.068),torusV(BRIGHT,.09,.014,...f(e,h,.3),[1.57,-.9*o,0]),torusV(BRONZE,.078,.014,...f(e,h,.68),[1.57,-.9*o,0]),box(GUN,.075,.075,.1,h[0]+.045*o,h[1]-.035,h[2],[0,0,.9*o])]};
return NOROBO})();
const nomad=(()=>{
const DARK=0x302c2a,STEEL=0x8c847a,SAND=0xd0b282,TAN=0xa88654,RUST=0x9a4e22,BONE=0xded0ae,CLOTH=0x8a6e48,BLUE=0x3f86f0,EYE=0x6fd8ff,AMBER=0xffa12a;
const rivets=(c,pts,r=.012)=>pts.map(([x,y,z])=>stud(c,x,y,z,r));
const hipBlock=c=>[box(c,.34,.14,.22,0,-.07,0),cyl(STEEL,.07,.07,.42,0,-.1,0,[0,0,1.5708])];
const spine=(n=6)=>Array.from({length:n},(_,i)=>[cyl(STEEL,.055,.055,.04,0,i*.06,.02),cyl(DARK,.035,.035,.03,0,i*.06+.033,.02)]).flat();
const piston=(a,b,r=.022)=>{const m=a.map((x,i)=>x+(b[i]-x)*.55);return[limb(DARK,a,m,r*1.5,r*1.5),limb(0xc8c4bc,m,b,r*.75,r*.75),ball(STEEL,r*1.7,r*1.7,r*1.7,...a),ball(STEEL,r*1.4,r*1.4,r*1.4,...b)]};
// ---- Wild Side dreadlocks (concept): each lock is a few tapered pieces from the scalp to shoulder length, all riding the head
const SHELL_DARK=0x0b0605,HAIR_DARK=0x1c130e,HAIR_TIP=0x7a5a34,GOLD=0xd8a63c,WRAP=0x9a4e22;
const dread=(c,pts,r0,r1,extra={})=>pts.slice(1).map((p,i)=>({...limb(c,pts[i],p,r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*(i+1)/(pts.length-1)),on:'head',...extra}));
const hair=V=>{let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647,out=[],cx=0,cy=.865,cz=.012,HR=.118;
 const root=(az,el)=>[cx+Math.sin(az)*Math.cos(el)*HR,cy+Math.sin(el)*HR*1.02,cz+Math.cos(az)*Math.cos(el)*HR*.95]; // az 0 = back of head (+z), PI = face
 const lock=(az,el,len,r,opt={})=>{const p0=root(az,el),dir=[Math.sin(az),0,Math.cos(az)],n=5,pts=[p0],hang=opt.hang||0;let y=p0[1],o=0;
  for(let i=1;i<=n;i++){const t=i/n;o=opt.out!==undefined?opt.out:.07;pts.push([p0[0]+dir[0]*o*(1-Math.pow(1-t,2))*1.4+(R()-.5)*.02,p0[1]+(opt.up||0)*(1-t)-len*t,p0[2]+dir[2]*o*(1-Math.pow(1-t,2))*1.4+(R()-.5)*.02+hang*t])}
  const col=opt.col||HAIR_DARK,L=opt.lg?{lg:opt.lg}:{};const parts=dread(col,pts,r,r*.62,L);
  if(opt.tip){parts.push(...dread(opt.tip,[pts[n-1],pts[n]],r*.7,r*.6,L))}
  if(opt.bead){const q=pts[opt.bead];parts.push({...torusV(opt.beadCol||GOLD,r*1.3,r*.32,q[0],q[1],q[2],[1.57,0,0]),on:'head',...L})}
  return parts};
 // Wild Side locks sway on their own small nets, each group with its own spring, damping, wave speed and phase, so the hair never swings in step with the cape
 const LGS=[[-1.55,34,3.2,9,.75,1.7,0],[-.66,48,4.2,11.5,.5,2.3,1.7],[0,40,3.6,10,.65,1.9,3.1],[.66,52,4.4,12.5,.55,2.6,4.6],[1.55,38,3.0,8.5,.75,2.1,5.9]].map(([az,k,damp,fr,a,gf,ph],i)=>({id:'s'+i,at:[Math.sin(az)*.13,cz+Math.cos(az)*.13],ys:[2.1,1.9,1.68],k,damp,g:11+i%3,fr,a,gf,ph})),
  TAIL={id:'t',at:[0,.215],ys:[2.1,2.0,1.89,1.77,1.63],k:30,damp:2.6,g:11,fr:7.5,a:.9,gf:1.5,ph:2.2},
  grp=az=>{const a=az%6.28319,n=a>3.14159?a-6.28319:a;return LGS[n<-1?0:n<-.33?1:n<.33?2:n<1?3:4]};
 const cap=(rx,ry,rz,y,z)=>out.push({...ball(HAIR_DARK,rx,ry,rz,0,y,z),on:'head'});
 out.push({...ball(SHELL_DARK,.136,.15,.122,0,.845,.035),on:'head'},{...ball(SHELL_DARK,.105,.1,.085,0,.745,.07),on:'head'}); // dark scalp shell over the back, sides and top of the skull, so the bare head never shows through moving locks
 {cap(.122,.085,.126,.95,.04); // half-up: crown locks gathered into one tail through a gold ring, sides and nape hang free, cloth headband
  const knot=[cx,.985,cz+.125];
  for(let i=0;i<22;i++){const az=(i/22)*6.283,el=.9+R()*.25;if(Math.cos(az+3.14159)>.3)continue;const p0=root(az,el),sx=(R()-.5)*.05;const end=[knot[0]+sx,knot[1]-.03-(i%5)*.05,knot[2]+.06+R()*.04];
   out.push(...dread(HAIR_DARK,[p0,[p0[0]*.4+knot[0]*.6,p0[1]+.03,p0[2]*.4+knot[2]*.6],[knot[0]+sx*.5,knot[1]+.01,knot[2]+.01],[end[0],end[1]-.1,end[2]+.05],[end[0]+(R()-.5)*.05,end[1]-.26-R()*.1,end[2]+.09]],.02,.012,{lg:TAIL}))}
  out.push({...torusV(GOLD,.055,.014,knot[0],knot[1]-.005,knot[2]+.025,[1.9,0,0]),on:'head'},{...torusV(WRAP,.058,.016,knot[0],knot[1]-.15,knot[2]+.09,[1.9,0,0]),on:'head',lg:TAIL});
  for(let ring=0;ring<4;ring++){const el=[.62,.42,.2,-.1][ring],n=[20,22,24,22][ring];for(let i=0;i<n;i++){const az=i/n*6.283+(R()-.5)*.14;if(Math.cos(az+3.14159)>(ring>1?-.15:.12))continue;out.push(...lock(az,el,.17+R()*.12,.017,{out:.04+ring*.004,bead:R()<.25?3:undefined,lg:grp(az)}))}}
  for(let i=0;i<90;i++){const t=i/90*6.2832,x=Math.sin(t)*.127,z=-.004-Math.cos(t)*.156,y=.918+Math.max(0,Math.cos(t))*.004;out.push({...ball(0xeadfc4,.016,.019,.016,x,y,z),on:'head'});out.push({...ball(0x3f86f0,.0165,.005,.0165,x,y+.003,z),on:'head'})}}
 return out};
// A — Dune Nomad: sand-blasted plating, hooded poncho, one big optic
const NOMAD={tag:0x3f86f0,slung:.5,plates:true,base:{head:false,skin:DARK,top:DARK,glove:0x4a423c,pants:0x3a332e,shoe:TAN,sole:0x241f1c,wide:.95,waist:.7,arm:.66,leg:.66,folds:0},
 thigh:o=>[rbox(SAND,.19,.34,.2,0,-.23,0),rbox(TAN,.195,.05,.205,0,-.09,0),...piston([o*.11,-.04,.06],[o*.09,-.48,.03]),ball(STEEL,.08,.08,.08,0,-.52,0),...rivets(DARK,[[-.06,-.14,-.11],[.06,-.14,-.11],[0,-.34,-.11]]),torusV(CLOTH,.11,.022,0,-.4,0,[1.45,0,.15])],
 shin:o=>[rbox(SAND,.18,.3,.18,0,-.25,-.01),rbox(TAN,.13,.13,.08,0,-.01,-.09,-.2),...piston([0,-.04,.11],[0,-.44,.07]),...[-.36,-.4,-.44].map(y=>torusV(CLOTH,.085,.018,0,y,0,[1.57,.2,0]))],
 body:(W)=>{const p=[...hipBlock(TAN),...spine(4),rbox(SAND,.4,.3,.26,0,.34,0),rbox(TAN,.3,.11,.04,0,.28,-.145),...[.22,.19,.16].map(y=>box(DARK,.2,.012,.02,0,y,-.135)),...rivets(DARK,[[-.16,.44,-.135],[.16,.44,-.135],[-.16,.23,-.135],[.16,.23,-.135]]),
   box(RUST,.09,.12,.03,-.12,.36,-.15),...piston([-.13,.0,-.06],[-.15,.22,-.08]),...piston([.13,.0,-.06],[.15,.22,-.08]),
   // neck and head (W = Wild Side: helmet off, bare head and dreadlocks)
   cyl(DARK,.06,.06,.14,0,.66,0),torusV(STEEL,.065,.012,0,.66,0,[1.57,0,0]),
   ...(W?[]:[lathe(SAND,[[.001,.7],[.12,.71],[.15,.8],[.15,.9],[.11,.98],[.001,1.01]],0,0,0),
   torusV(DARK,.062,.022,0,.85,-.148),box(TAN,.06,.05,.06,-.155,.84,0),box(TAN,.06,.05,.06,.155,.84,0),box(DARK,.11,.035,.03,0,.755,-.135)]),
   // hood and poncho, torn at the hem
   ...(W?[]:[ball(CLOTH,.19,.14,.19,0,.93,.045),ball(CLOTH,.18,.19,.1,0,.81,.12),ball(CLOTH,.055,.14,.1,-.165,.81,.03),ball(CLOTH,.055,.14,.1,.165,.81,.03)]),
   {c:CLOTH,at:[0,.5,0],size:1,scale:[1,1,.72],geo:n=>new THREE.CylinderGeometry(.13,.37,.22,16,1,true)},
   drape(0x75593a,[[.52,.24,.74],[.4,.3,.72],[.2,.32,.7],[0,.345,.7],[-.32,.39,.7]],3.14-1.5,3.14+1.5,{fold:8,torn:.03,cols:20,free:9,net:[5,[.28,.13,-.02,-.17,-.32]]}),
   torusV(BLUE,.13,.028,0,.625,0,[1.57,0,0]),rbox(BLUE,.075,.2,.016,.09,.5,-.245,-.25,0,.12),
   // gear on the back: canteen, bedroll, whip antenna
   {...cyl(0x6a7a5a,.11,.11,.07,.1,.1,.262,[1.5708,0,0]),sway:0},...[limb(CLOTH,[-.24,.41,.27],[.24,.41,.27],.075,.075),torusV(DARK,.078,.013,-.13,.41,.27,[0,1.57,0]),torusV(DARK,.078,.013,.13,.41,.27,[0,1.57,0])].map(q=>({...q,on:'chest'})),
   ...(W?[]:[cyl(DARK,.012,.008,.36,-.14,.98,.14),stud(RUST,-.14,1.14,.14,.022)]),...(W?hair(W):[])];
  return p},
 glow:(W)=>[...(W?[]:[cyl(EYE,.046,.046,.02,0,.85,-.155,[1.5708,0,0])]),stud(AMBER,.14,.36,-.15,.016)],
 arm:(a,e,h,o)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[{...ball(o<0?RUST:TAN,.13,.08,.13,a[0]+.02*o,a[1]+.06,0),on:o<0?'clavL':'clavR'},limb(SAND,f(a,e,.32),f(a,e,.82),.074,.068),ball(STEEL,.064,.064,.064,...e),limb(SAND,f(e,h,.15),f(e,h,.78),.077,.058),...[.82,.9].map(t=>torusV(CLOTH,.05,.015,...f(e,h,t),[1.57,-.9*o,0])),...piston([a[0]+.03*o,a[1]-.08,.07],[f(a,e,.92)[0],f(a,e,.92)[1]-.03,.075],.013)]}};
return NOMAD})();
// ----- the cape: its own painted design, curved round the back, and it lifts when you run -----
let capeKit=null;
const capeZ=(x,y)=>.185+(.57-y)/1.37*.17-x*x*.62,capeWide=y=>y>.36?.2+(.57-y)/.21*.07:Math.min(.4,.27+(.36-y)/.83*.13);
// the net it hangs from: 5 across, 6 down
const CAPE={cols:5,ys:[.42,.2,-.03,-.26,-.5,-.8].map(y=>y+1.14),uv:(x,y)=>x/capeWide(y-1.14)*.5+.5,at:(u,y)=>{const x=(u*2-1)*capeWide(y-1.14);return[x,y,capeZ(x,y-1.14)]}};
function capeParts(){if(capeKit)return capeKit;const W=.82,TOP=.57,H=1.37;
 const OUT=[[-.2,.57],[.2,.57],[.27,.36],[.4,-.47],[0,-.8],[-.4,-.47],[-.27,.36]];
 const paint=inner=>{const c=document.createElement('canvas');c.width=512;c.height=856;const g=c.getContext('2d'),S=c.width/W,pt=([x,y])=>[(x+W/2)*S,(TOP-y)*S];
  const poly=(pts,fill)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...pt(p)));g.closePath();g.fillStyle=fill;g.fill()};
  const line=(pts,col,w,close)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...pt(p)));if(close)g.closePath();g.strokeStyle=col;g.lineWidth=w;g.lineJoin='miter';g.stroke()};
  const fade=g.createLinearGradient(0,0,0,c.height);fade.addColorStop(0,inner?'#2c0608':'#171314');fade.addColorStop(1,inner?'#5c0e12':'#1e191a');g.fillStyle=fade;g.fillRect(0,0,c.width,c.height);
  if(!inner){line(OUT,'#62121a',84,true);line(OUT.map(([x,y])=>[x*.8,y*.9-.012]),'#8e1c22',6,true);
   line([[-.215,.24],[0,-.12],[.215,.24]],'#701419',17);line([[-.19,.25],[0,-.065],[.19,.25]],'#3a0c10',6);
   for(const s of[-1,1]){poly([[s*.33,-.04],[s*.355,-.43],[s*.07,-.68],[s*.2,-.4],[s*.235,-.27]],'#6c1216');poly([[s*.105,-.42],[s*.085,-.6],[s*.02,-.72],[s*.05,-.55]],'#6c1216');line([[s*.33,-.04],[s*.235,-.27],[s*.2,-.4],[s*.07,-.68]],'#96242a',4)}
   line([[0,.5],[0,-.7]],'rgba(0,0,0,.35)',3)}
  else line(OUT,'#2a0507',60,true);
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,190,190'},${Math.random()*.09})`;g.fillRect(Math.random()*c.width,Math.random()*c.height,2,3)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
 // a grid across the outline, so it can curve round the shoulders
 const sides=y=>{const L=[[.57,.2],[.36,.27],[-.47,.4],[-.8,0]];for(let i=1;i<L.length;i++)if(y>=L[i][0]){const[a,wa]=L[i-1],[b,wb]=L[i];return wa+(wb-wa)*(a-y)/(a-b)}return 0};
 const rows=[...new Set([.57,.5,.43,.36,.25,.14,.03,-.08,-.19,-.3,-.4,-.47,-.55,-.63,-.71,-.8])],cols=14,pos=[],uv=[],idx=[];
 for(const y of rows)for(let i=0;i<=cols;i++){const u=i/cols*2-1,x=u*sides(y),drop=(.57-y)/1.37,fold=Math.sin(u*9)*.012*drop;
  pos.push(x,y+1.14,capeZ(x,y)+fold+(Math.abs(u)<.01?.012:0));uv.push((x+W/2)/W,1-(TOP-y)/H)}
 for(let r=0;r<rows.length-1;r++)for(let i=0;i<cols;i++){const a=r*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 // which side faces out depends on winding: rows run downward, so the front face points to +z
 const m=(side,map)=>new THREE.MeshLambertMaterial({map,side,skinning:true,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.1});
 const net=BODY.panelsOf(spec('redskies')).slice(-1)[0],si=[],sw=[];for(let i=0;i<pos.length;i+=3){const w=BODY.swayW(net,pos[i],pos[i+1],pos[i+2])||BODY.capeW(pos[i],pos[i+1]);for(let k=0;k<4;k++){si.push(w[k]?w[k][0]:0);sw.push(w[k]?w[k][1]:0)}}
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(si),4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.9);
 return capeKit={geo,mats:[m(THREE.FrontSide,paint(false)),m(THREE.BackSide,paint(true))]}}
function halo(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
 for(const x of[34,94]){const q=g.createRadialGradient(x,32,0,x,32,30);q.addColorStop(0,'rgba(255,60,30,.95)');q.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,64)}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.23,.115),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.62}));
 m.position.set(0,.8,-.152);m.rotation.y=Math.PI;return m}
let glowGun=null;
function gunAccent(){if(!glowGun){const list=[];for(const s of[-1,1]){for(let u=.255;u<.48;u+=.028)list.push(box(0xff3424,.004,.014,.015,s*.0445,.012,-u));list.push(box(0x9a1218,.004,.008,.2,s*.043,.062,-.34))}glowGun=build(list,0)}return new THREE.Mesh(glowGun,glow)}
function dressUp(o){
 const{geo,mats}=capeParts(),b=o.body;
 for(const m of mats){const q=new THREE.SkinnedMesh(geo,m);q.bindMode='detached';q.bind(b.rig,new THREE.Matrix4());q.castShadow=true;q.userData.cloth=true;o.g.add(q)}
 o.body.hook.add(halo());o.models[0].children[1].add(gunAccent())}
// ---------- Red Skies: the creator's character. Black armour, crimson edges, hood, burning eyes, long cape ----------
const redskies=(()=>{
const SUIT=0x1b1a1b,PLATE=0x252223,DEEP=0x100f10,TRIM=0x8c171b,DARKRED=0x5a0e11,CLASP=0xa8222a,EYE=0xff2a1e,
 f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t),path=(c,pts,r=.008)=>pts.slice(1).map((p,i)=>limb(c,pts[i],p,r*.72,r*.72));
// a flat shape pushed out to a thin plate: points are [x,y], placed at depth z
const shape=(c,pts,z,d=.02,rot,at=[0,0,0])=>({c,at:[at[0],at[1],at[2]+z],rot,size:1,geo:()=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false}).translate(0,0,-d/2)});
const outline=(c,pts,z,r=.008)=>path(c,[...pts,pts[0]].map(([x,y])=>[x,y,z]),r);
const hex=(c,r,h,x,y,z)=>({c,at:[x,y,z],rot:[Math.PI/2,0,0],size:r,scale:[1,1,1.25],geo:()=>new THREE.CylinderGeometry(r*.78,r,h,6)});
const hexRing=(c,r,t,x,y,z)=>({c,at:[x,y,z],size:r,scale:[1,1.25,1],geo:()=>new THREE.TorusGeometry(r,t,4,6).rotateZ(Math.PI/6)});
// hood: faceted shell, open over the face, rising to a soft point
const shell=(c,prof,gap,seg)=>({c,at:[0,0,0],size:1,scale:[1,1,1.06],geo:()=>new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(...p)),seg,Math.PI+gap/2,Math.PI*2-gap)});
const G=1.75,hoodLow=[[.13,.66],[.175,.74],[.19,.84],[.182,.93]],edge=(s,[r,y])=>{const a=Math.PI+s*G/2;return[Math.sin(a)*r,y,Math.cos(a)*r*1.06]};
const TAS=o=>[[-.55,-.0],[.95,-.0],[.95,-.22],[.25,-.38],[-.45,-.2]].map(([a,y])=>[o*a,y]);
const thigh=o=>[
 // hip tasset: a long pointed panel that swings with the leg
 sheet(PLATE,TAS(o),{round:true,up:.014,mid:[o*.2,-.17]}),strap(TRIM,TAS(o),.014,{round:true,up:.02,shut:true}),strap(TRIM,[[o*-.15,-.05],[o*.25,-.19],[o*.6,-.05]],.011,{round:true,up:.019}),
 sheet(PLATE,[[1.15,-.02],[2.2,-.02],[2.0,-.32],[1.35,-.32]].map(([a,y])=>[o*a,y]),{round:true,up:.012}),strap(TRIM,[[1.2,-.04],[1.65,-.3],[2.15,-.04]].map(([a,y])=>[o*a,y]),.013,{round:true,up:.018}),
 strap(TRIM,[[o*-.75,-.32],[0,-.455],[o*.75,-.32]],.011,{round:true,up:.006})];
const shin=o=>[
 hex(PLATE,.092,.06,0,-.005,-.07),hexRing(TRIM,.078,.008,0,-.005,-.108),hex(DEEP,.045,.02,0,-.005,-.103),
 sheet(PLATE,[[-.85,-.06],[.85,-.06],[.55,-.21],[-.55,-.21]],{round:true}),strap(TRIM,[[-.75,-.075],[0,-.195],[.75,-.075]],.012,{round:true,up:.018}),
 ring(TRIM,.083,.01,0,-.39,0),ring(DARKRED,.086,.01,0,-.46,0),...path(TRIM,[[-.05,-.49,-.2],[0,-.53,-.25],[.05,-.49,-.2]],.006)];
const body=()=>{const p=[
 // fitted chest and stomach plates
 sheet(PLATE,[[-.21,.5],[0,.44],[.21,.5],[.17,.27],[0,.19],[-.17,.27]],{up:.022,mid:[0,.34]}),strap(TRIM,[[-.18,.54],[-.06,.39],[0,.3],[.06,.39],[.18,.54]],.017,{up:.009}),strap(TRIM,[[-.17,.27],[0,.19],[.17,.27]],.014,{up:.007}),...[-1,1].map(s=>strap(DARKRED,[[s*.205,.5],[s*.17,.27]],.012,{up:.007})),
 sheet(TRIM,[[0,.37],[.032,.33],[0,.27],[-.032,.33]],{up:.012,line:false}),
 ...[.14,.07].map((y,i)=>sheet(DEEP,[[-.11+i*.01,y],[0,y-.025],[.11-i*.01,y],[.1-i*.01,y+.045],[0,y+.022],[-.1+i*.01,y+.045]],{mid:[0,y+.005]})),strap(TRIM,[[-.13,.19],[-.075,.02],[0,.05],[.075,.02],[.13,.19]],.012,{up:.006}),
 // belt, buckle, pouches, and the front tail of the coat
 ring(DEEP,.182,.036,0,-.045,0,.7),ring(TRIM,.19,.007,0,-.012,0,.7),ring(TRIM,.19,.007,0,-.08,0,.7),hex(PLATE,.05,.04,0,-.045,-.155),hexRing(CLASP,.034,.007,0,-.045,-.18),
 rbox(DEEP,.075,.1,.06,-.17,-.09,-.08),rbox(DEEP,.075,.1,.06,.17,-.09,-.08),rbox(TRIM,.08,.012,.065,-.17,-.045,-.08),rbox(TRIM,.08,.012,.065,.17,-.045,-.08),
 // cowl and high collar, two round clasps
 lathe(DEEP,[[.09,.53],[.245,.54],[.21,.63],[.135,.695],[.1,.685]],0,0,0,.82),ring(TRIM,.235,.006,0,.547,0,.82),ring(DARKRED,.13,.007,0,.672,0,.82),
 ...[-1,1].flatMap(s=>[{...cyl(CLASP,.026,.026,.016,s*.105,.56,-.178,[1.45,0,0]),free:true,on:'chest'},{...ball(DEEP,.011,.011,.006,s*.105,.56,-.188),free:true,on:'chest'}]),strap(TRIM,[[-.1,.53],[0,.475],[.1,.53]],.012,{up:.01}),
 // back: spine plate under the cape
 rbox(PLATE,.26,.32,.06,0,.3,.17),
 // head, mask, hood
 limb(DEEP,[0,.6,0],[0,.76,0],.08,.072),ball(DEEP,.13,.155,.135,0,.83,.005),
 shape(SUIT,[[-.1,.805],[0,.83],[.1,.805],[.075,.73],[0,.69],[-.075,.73]],-.128,.03),
 shell(SUIT,hoodLow,G,9),shell(SUIT,[[.182,.93],[.158,.99],[.092,1.05],[.03,1.11],[.001,1.125]],0,8),
 shell(DARKRED,hoodLow.map(([r,y])=>[r*.95,y]),G+.06,9),
 ...[-1,1].flatMap(s=>[...path(TRIM,hoodLow.map(q=>edge(s,q)),.011),...path(TRIM,[edge(s,hoodLow[3]),[s*.07,.975,-.165],[0,.955,-.19]],.011),...path(TRIM,[edge(s,hoodLow[0]),[s*.03,.6,-.185]],.009)]),
 shape(SUIT,[[-.21,.66],[0,.72],[.21,.66],[.12,.5],[0,.33],[-.12,.5]],.205,.03),...path(TRIM,[[-.21,.66,.222],[-.12,.5,.222],[0,.33,.222],[.12,.5,.222],[.21,.66,.222]],.008),
 ball(SUIT,.13,.075,.11,0,.685,.14)];
 // three layered, pointed shoulder plates per side, each with a red edge
 for(const s of[-1,1])for(const[k,x,y,w]of[[0,.285,.55,.21],[1,.335,.485,.18],[2,.368,.42,.145]]){const tilt=-s*(.32+k*.2),c=Math.cos(tilt),n=Math.sin(tilt),to=(u,v,z)=>[s*x+u*c-v*n,y+u*n+v*c,z];
  p.push(rbox(k?SUIT:PLATE,w,.052,.27-k*.045,s*x,y,0,0,0,tilt),...path(TRIM,[to(-s*w/2,.028,-(.135-k*.022)),to(s*w*.2,.006,-(.15-k*.022)),to(s*w/2+s*.012,.028,-(.135-k*.022))],.0085),
   ...path(TRIM,[to(s*w/2,.022,-(.135-k*.022)),to(s*w/2,.022,.135-k*.022)],.0075))}
 return p};
const glows=()=>[...[-1,1].flatMap(s=>[rbox(EYE,.07,.021,.012,s*.052,.853,-.146,0,s*-.22,s*.3),rbox(0xffc0a0,.032,.007,.014,s*.048,.852,-.149,0,s*-.22,s*.3)])];
const arm=(a,e,h,s)=>{const up=t=>f(a,e,t),fo=t=>f(e,h,t),o=(q,dx,dy,dz)=>[q[0]+dx,q[1]+dy,q[2]+dz];
 return[...path(TRIM,[o(up(.35),.062*s,.045,-.02),o(up(.6),.06*s,.03,-.045),o(up(.85),.05*s,.03,-.02)],.008),ball(PLATE,.066,.066,.066,...e),limb(PLATE,fo(.18),fo(.76),.074,.056),torusV(TRIM,.076,.009,...fo(.2),[1.57,-.9*s,0]),torusV(TRIM,.06,.009,...fo(.76),[1.57,-.9*s,0]),
  ...path(TRIM,[o(fo(.25),.055*s,.05,0),o(fo(.7),.045*s,.043,0)],.006)]};
return{tag:CLASP,cape:CAPE,base:{head:false,skin:DEEP,top:SUIT,glove:0x171314,pants:SUIT,shoe:DEEP,sole:0x3a0d10,wide:1.02,leg:.96},thigh,shin,body,glow:glows,arm,extra:dressUp}})();
// ---------- PJ: basketball jersey, jean shorts, high-tops ----------
const FIT={'pj':{jersey:0xf5b51b,trim:0x55259a,edge:0xf2efe8,num:'#55259a',ring:'#f2efe8',band:0x55259a,shoe:0xf2efe8,heel:0x55259a,flash:0xf5b51b},
 pjB:{jersey:0x55259a,trim:0xf5b51b,edge:0xf2efe8,num:'#f5b51b',ring:'#f2efe8',band:0xf5b51b,shoe:0x2b2532,heel:0xf5b51b,flash:0xf2efe8},
 pjC:{jersey:0x1e1922,trim:0xf5b51b,edge:0x7a4cc4,num:'#f5b51b',ring:'#7a4cc4',band:0x7a4cc4,shoe:0xf5b51b,heel:0x1e1922,flash:0x7a4cc4}};
const glsl=c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`};
function pjSpec(name){const o=FIT[name],{cone:C,oval:O,block:B,join:U,cut:X,wrinkle:W,carve:V}=BODY.sdf,SKIN=0xe0a47a,HAIR=0x2b1a12,DENIM=0x3f6db3,base=BODY.human({skin:SKIN,top:null,sleeve:0,pants:null,pants_len:.8,shoe:o.shoe,sole:0xe9e4da,boot:.2,shoeK:1.06,arm:1.02,neck:1.04}),skin=[...base];
 // loose jersey: athletic chest, narrower waist, hanging free over the hips with long soft folds
 const shell=U(.07,O([0,1.52,0],[.245,.165,.15]),O([0,1.34,.005],[.2,.2,.135]),C([0,1.3,0],[0,1.0,0],.18,.236),O([0,1.62,0],[.265,.07,.11]),O([0,1.6,.04],[.14,.1,.115]));
 const holes=U(.001,O([0,1.74,-.01],[.105,.13,.14]),O([.3,1.56,0],[.085,.145,.14]),O([-.3,1.56,0],[.085,.145,.14]),B([0,.82,0],[.5,.165,.4],.01));
 const hang=(x,y,z)=>{const a=Math.atan2(x,z),k=Math.max(0,Math.min(1,(1.45-y)/.35));return Math.sin(a*9+y*5)*k+Math.sin(y*34+x*22)*.35*(1-k)};
 skin.push({f:X(W(shell,.0065,hang),holes),lo:[-.38,.94,-.3],hi:[.38,1.78,.3],s:.0215,bones:['hips','spine','chest','clavR','clavL','thighR','thighL'],soft:.06,c:o.jersey,pid:11});
 // baggy denim shorts: one line from hip to just below the knee
 const leg=s=>C([s*.09,1.02,0],[s*.17,.38,0],.108,.127),crease=(x,y,z)=>Math.sin(Math.atan2(x-Math.sign(x)*.14,z)*5+y*9)*.8+Math.sin(y*48+z*25+x*10)*Math.exp(-((y-.6)*(y-.6))/.012);
 skin.push({f:X(W(U(.045,C([-.055,1.02,0],[.055,1.02,0],.135,.135),leg(1),leg(-1)),.0055,crease),U(.001,B([0,1.3,0],[.5,.21,.4],.005),B([0,.2,0],[.5,.17,.4],.005))),lo:[-.42,.3,-.28],hi:[.42,1.2,.28],s:.0225,bones:['hips','thighR','thighL','shinR','shinL'],soft:.036,c:DENIM,pid:12});
 for(const s of['R','L']){const X0=(s==='R'?1:-1)*.14;skin.push({f:C([X0,.25,0],[X0,.14,0],.066,.06),lo:[X0-.1,.06,-.1],hi:[X0+.1,.34,.1],s:.02,bones:['shin'+s],c:0xf2efe8});
  const e=BODY.J['farm'+s],h=BODY.J['hand'+s];skin.push({f:C(BODY.sdf.mid(e,h,.84),BODY.sdf.mid(e,h,.97),.052,.05),lo:[Math.min(e[0],h[0])-.08,h[1]-.06,-.08],hi:[Math.max(e[0],h[0])+.08,h[1]+.14,.08],s:.018,bones:['farm'+s],c:o.band})}
 // dark hair: short sides, fuller swept top with a few chunky locks
 const cap=X(U(.03,O([0,1.99,.014],[.146,.15,.155]),O([.015,2.085,-.045],[.108,.052,.1])),U(.02,B([0,1.86,-.15],[.22,.135,.1],.04),O([0,1.79,0],[.2,.12,.22]),O([.15,1.95,-.012],[.05,.062,.05]),O([-.15,1.95,-.012],[.05,.062,.05])));
 const locks=[[-.085,2.075,-.09,.034,-.03],[-.035,2.1,-.115,.04,-.02],[.025,2.112,-.12,.042,.012],[.08,2.09,-.1,.036,.03]].map(([x,y,z,r,d])=>C([x-d*1.5,y+.012,z+.13],[x+d,y-.012,z-.02],r,r*.72));
 skin.push({f:U(.012,cap,...locks),lo:[-.19,1.82,-.2],hi:[.19,2.18,.2],s:.0165,bones:['head'],c:HAIR,dy:BODY.HEAD_DROP});
 const P=glsl(o.trim),E=glsl(o.edge),paint=`if(pid==11.0){float nk=length(vec3(vBind.x/.105,(vBind.y-1.74)/.13,(vBind.z+.01)/.14)),ah=length(vec3((abs(vBind.x)-.3)/.085,(vBind.y-1.56)/.145,vBind.z/.14)),sd=abs(vBind.z);
  if(nk<1.24||ah<1.26||vBind.y<1.028||(sd<.03&&vBind.y<1.45))diffuseColor.rgb=${P};else if(nk<1.33||ah<1.35||vBind.y<1.042||(sd<.041&&vBind.y<1.45))diffuseColor.rgb=${E};}
 else if(pid==12.0){if(vBind.y>1.05)diffuseColor.rgb=${P};else{float seam=abs(vBind.z),hem=abs(vBind.y-.42),pk=abs(length(vec2(seam*.9,vBind.y-1.03))-.115);diffuseColor.rgb*=1.0-.16*smoothstep(.5,.0,abs(vBind.y-.75));
   if(vBind.y<.4)diffuseColor.rgb*=1.24;if(abs(vBind.x)>.12&&(seam<.004||(pk<.0035&&vBind.y<1.03&&vBind.y>.92)))diffuseColor.rgb=vec3(.72,.55,.27);else if(hem<.004)diffuseColor.rgb=vec3(.72,.55,.27);}}
 else if(pid==5.0){float st=smoothstep(1.813,1.801,vBind.y)*smoothstep(1.72,1.74,vBind.y)*smoothstep(.0,-.04,vBind.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.2,.15),st*.5);}
 else if(pid==8.0){if(vBind.z>.052||(vBind.y<.078&&vBind.z<-.17))diffuseColor.rgb=${glsl(o.heel)};else if(abs(vBind.y-.1+vBind.z*.12)<.013&&abs(vBind.z+.03)<.08)diffuseColor.rgb=${glsl(o.flash)};}`;
 // the number, pressed onto the jersey front and back
 const decal=geo=>{const P_=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]};
  for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]];if(!tri.every(i=>Math.round(A.getZ(i)*32)===11&&Math.abs(P_.getX(i))<.16&&P_.getY(i)>1.22&&P_.getY(i)<1.58&&Math.abs(N.getZ(i))>.2))continue;const f=N.getZ(ix[t])<0?-1:1;
   for(const i of tri){for(let k=0;k<3;k++){out.position.push(P_.array[i*3+k]+N.array[i*3+k]*.004);out.normal.push(N.array[i*3+k])}out.uv.push(.5+f*P_.getX(i)/.25,(P_.getY(i)-1.265)/.25);for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}}}
  const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(out[k],4):new THREE.Float32BufferAttribute(out[k],k==='uv'?2:k==='skinWeight'?4:3));return g};
 let dm=null;const decalMat=()=>{if(dm)return dm;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='900 210px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle=o.ring;x.strokeText('8',128,138);x.fillStyle=o.num;x.fillText('8',128,138);
  return dm=new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(c),transparent:true,alphaTest:.4,skinning:true,polygonOffset:true,polygonOffsetFactor:-2,emissive:0x202020,shininess:8})};
 return{tag:-1,skin,body:BODY.face({skin:SKIN,iris:0x3a2417,brow:HAIR,scowl:.12}),paint,decal,decalMat}}
// ---------- the flame beanie: a knitted shell shaped on the skull, with the flames worked stitch by stitch ----------
// each row of stitches from the hem up: where the flame starts and stops, for one half of the hat (86 stitches); the back repeats the front
const KNIT="(~|(~|(~|(~|(~|(~|(~|(~|(~|(~|(IO~|(HP~|(GQ~|(FR~|(8;FRlqz|,9<ES]^jqz|.:<ES\\_irz|/;=ES[_hrz|0;=ES[^grz|0<>FSZ]frz|0=?FRZ\\er{|0>AFRY[fr{|19<?BGQXZer{|18BGQV^er{|18CGPV^es{|18DHPU^es{|18DHPU_ds{|28CHPU_ds{|38DHQU^dsz|38CHQV^csz|38CGQV^csz|4:CGQV^bsy|4:CGRV]asy|4:SV[asx|4:[asx|5;[asx|5;[asw|5<Zasw|6=Y`sv|6=Zasv|7>Y`|8>Y_|9>Z_|9>Z_|:>Z^|||||||||||||||||||";
const BEANIE=(()=>{const{oval:O,join:U,cut:X}=BODY.sdf,cy=1.985,W=172,H=64;
 const shell=U(.045,O([0,1.985,.01],[.158,.17,.17]),O([0,2.035,.018],[.15,.158,.163]),O([0,2.115,.034],[.125,.1,.128])),rim=z=>1.995-.2*z;
 const f=(x,y,z)=>Math.max(shell(x,y,z),(rim(z)-y)*.98);
 // rings of points marched out to the shell, hem to crown
 function geo(N=56,R=18,up=.004){const pos=[],uv=[],idx=[],at=(a,e)=>{ // e 0 hem .. 1 crown
   const s=Math.sin(a),c=-Math.cos(a),z0=.012;if(e>=.999){let t=0;for(let q=.1;q<.4;q+=.002)if(shell(0,cy+q,z0+.02)<0)t=q;return[0,cy+t+up,z0+.02]}
   const yh=rim(z0+c*.165),el=Math.asin(BODY.clamp((yh-cy)/.17,-1,1)),ph=el+(Math.PI/2-el)*e,cp=Math.cos(ph),sp=Math.sin(ph);let lo=.05,hi=.3;for(let i=0;i<18;i++){const m=(lo+hi)/2;if(shell(s*cp*m,cy+sp*m,z0+c*cp*m)<0)lo=m;else hi=m}
   // gathers where the crown is sewn shut, and a soft rolled hem
   const g=-.0035*Math.pow(Math.abs(Math.cos(a*2)),14)*BODY.smooth((e-.55)/.4),r=lo+up+g-(e<.02?.0045:0)+.003*Math.exp(-Math.pow((e-.09)/.06,2));return[s*cp*r,cy+sp*r,z0+c*cp*r]};
  for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const e=j/R;pos.push(...at(i/N*Math.PI*2,e));uv.push(1+34.5/W-i/N,e)}
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<=R;j++){const p=j*(N+1),q=p+N;for(let c=0;c<3;c++){const v=(n.array[p*3+c]+n.array[q*3+c])/2;n.array[p*3+c]=n.array[q*3+c]=v}}
  let c=V_(0,0,0);for(let i=0;i<=N;i++)n.setXYZ(R*(N+1)+i,0,1,0);return g}
 const V_=(x,y,z)=>new THREE.Vector3(x,y,z);
 // 0 black, 1 yellow edge, 2 red
 function stitches(){const m=[],rows=KNIT.split('|');for(let j=0;j<H;j++){const r=new Uint8Array(W),q=rows[j]||'';for(let i=0;i<q.length;i+=2)for(let c=q.charCodeAt(i)-40;c<q.charCodeAt(i+1)-40;c++)r[c]=r[c+86]=1;m.push(r)}
  return m.map((r,j)=>r.map((v,i)=>!v?0:(j&&!m[j-1][i])||(j<H-1&&!m[j+1][i])||!r[(i+1)%W]||!r[(i+W-1)%W]?1:2))}
 // every stitch is a small V of yarn. `px` is its size in pixels
 function paint(px=8,height=false){const S=stitches(),c=document.createElement('canvas');c.width=W*px;c.height=H*px;const x=c.getContext('2d'),C=[['#17161a','#26242b'],['#e8b422','#ffd84a'],['#b3141a','#d8262a']];x.fillStyle=height?'#000':'#0b0a0c';x.fillRect(0,0,c.width,c.height);x.lineCap='round';
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=S[j][i],X0=i*px,Y0=c.height-(j+1)*px;for(const s of[0,1]){const xa=X0+px*(s?.93:.07),xb=X0+px*.5;for(let q=0;q<2;q++){x.strokeStyle=height?(q?'#fff':'#777'):C[v][q];x.lineWidth=px*(q?.2:.46);x.beginPath();x.moveTo(xa+(s?-1:1)*px*.05,Y0+px*.02);x.lineTo(xb+(s?1:-1)*px*.14,Y0+px*1.0);x.stroke()}}}
  return c}
 let mat=null;
 return{f,geo,paint,stitches,rim,
  worn:()=>{const g=geo(),n=g.attributes.position.count,p=g.attributes.position;for(let i=0;i<n;i++)p.setY(i,p.getY(i)+BODY.HEAD_DROP);const si=new Uint8Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=BODY.ID.head;sw[i*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return g},
  mat:()=>{if(mat)return mat;const t=new THREE.CanvasTexture(paint(8));t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return mat=new THREE.MeshPhongMaterial({map:t,skinning:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.13,specular:0x0c0a0a,shininess:6})}}})();
// ---------- Sky Shred: surfer-skater, lean and square-shouldered. Oversized tee, wide jorts, tube socks, checkered slip-ons, flame beanie ----------
const SKY={skyshred:{tee:0x586a82,pants:0x5b81a8,black:0},skyshredB:{tee:0x24252b,pants:0x3a3a3f,black:1}};
function skySpec(name){const o=SKY[name],{cone:C,oval:O,join:U,cut:X}=BODY.sdf,{smooth,clamp,ID,J}=BODY,SKIN=0xdba57c,HAIR=0x2c1d14,hyp=Math.hypot;
 const lerp=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
 // a tube with squared-off sides: half width and half depth by height
 const tube=(T,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(T,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))};
 const skin=[...BODY.human({skin:SKIN,top:null,sleeve:.34,pants:null,pants_len:.5,shinC:SKIN,jaw:.92,arm:.84,leg:.86,neck:.98,hand:.96})].filter(q=>q.pid!==8&&q.pid!==9);
 for(const q of skin){const f=q.f;if(q.pid===5&&!q.dy)q.f=(x,y,z)=>Math.max(f(x,y,z),1.675-y);else if(q.pid===7)q.f=(x,y,z)=>Math.max(f(x,y,z),.3-y)} // nothing kept under the clothes
 // ----- the tee: one piece of cloth from collar to hem to cuffs, so there is no seam to open at the shoulder -----
 const HEM=.93,CUFF=.325,A=[.62,-.785],body=tube([[.8,.25,.178],[.93,.245,.172],[1.12,.23,.152],[1.32,.23,.138],[1.48,.255,.146],[1.62,.262,.14],[1.8,.25,.142]],2.7);
 const core=(x,y,z)=>{const s=(y-(1.752-.3*Math.abs(x)-.9*Math.max(0,.09-Math.abs(x))*0-.35*z*z/.02*.02))*.957,d=body(x,y,z),h=clamp(.5+.5*(s-d)/.05,0,1);return d+(s-d)*h+.05*h*(1-h)};
 const arm=sx=>{const p=t=>[sx*(.245+A[0]*t),1.61+A[1]*t,0];return U(.05,O([sx*.25,1.606,0],[.098,.09,.098]),C(p(.02),p(.17),.092,.104),C(p(.15),p(.5),.103,.137))};
 const tee=U(.055,U(.075,core,arm(1),arm(-1)),O([.1,1.5,-.088],[.105,.085,.07]),O([-.1,1.5,-.088],[.105,.085,.07]),O([.11,1.52,.07],[.105,.12,.075]),O([-.11,1.52,.07],[.105,.12,.075]));
 const along=(x,y)=>(Math.abs(x)-.245)*A[0]+(y-1.61)*A[1],out=(x,y,z)=>smooth((core(x,y,z)-.002)/.115);
 // who carries it: chest and spine for the body, collarbone over the top, the upper arm for everything outside the body line
 const teeW=(x,y,z)=>{const a=out(x,y,z),S=x>0?'R':'L',c=smooth((Math.abs(x)-.07)/.17)*smooth((y-1.44)/.14)*.55,t=smooth((1.5-y)/.35),h=smooth((1.0-y)/.6)*.35,b=(1-a)*(1-c),g=smooth((1.12-y)/.2)*.45;
  return[[ID['uarm'+S],a],[ID['clav'+S],(1-a)*c],[ID.chest,b*(1-t)],[ID.spine,b*t*.6*(1-h)],[ID.hips,b*t*(.4+.6*h)*(1-g)],[ID['thigh'+S],b*t*(.4+.6*h)*g*(.5+Math.min(.5,Math.abs(x)*4))],[ID['thigh'+(x>0?'L':'R')],b*t*(.4+.6*h)*g*(.5-Math.min(.5,Math.abs(x)*4))]].filter(q=>q[1]>.004).sort((p,q)=>q[1]-p[1]).slice(0,4).map((q,i,l)=>[q[0],q[1]/l.reduce((m,e)=>m+e[1],0)])};
 const turn=(a,b)=>{const v=Math.atan2(a,b)/6.28319;return v<0?v+1:v},HY=[1.25,1.09,HEM];
 const hemNet={skirt:true,pad:.024,cols:8,ys:HY,w:teeW,k:130,ring:(u,r)=>{const a=u*6.28319,[w,d]=lerp([[.93,.245,.172],[1.12,.23,.152],[1.32,.23,.138],[1.48,.255,.146]],HY[r]);return[Math.sin(a)*w,HY[r],Math.cos(a)*d]},round:(x,y,z)=>turn(x/.24,z/.15),down:(x,y,z)=>y>=HY[0]||out(x,y,z)>.5?0:y>HY[1]?(HY[0]-y)/(HY[0]-HY[1]):1+(HY[1]-y)/(HY[1]-HY[2])};
 const T0=.1,cuffNet=sx=>({skirt:true,free:true,cols:5,ys:[1.53,1.36],w:teeW,k:60,
  ring:(u,r)=>{const a=u*6.28319,t=r?CUFF:T0,q=(r?.12:.1)*Math.cos(a);return[sx*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,(r?.12:.1)*Math.sin(a)]},
  round:(x,y,z)=>turn(z,(Math.abs(x)-.245)*.785+(y-1.61)*.62),down:(x,y,z)=>x*sx<=0?0:Math.min((along(x,y)-T0)/(CUFF-T0),(core(x,y,z)-.04)/.09)});
 const neck=(x,y,z)=>Math.max(hyp(x/1.06,z-.008)-.086,1.6-y);
 skin.push({f:(x,y,z)=>Math.max(tee(x,y,z),-neck(x,y,z),Math.abs(x)>.3?along(x,y)-CUFF-.045:-1),lo:[-.6,HEM-.06,-.24],hi:[.6,1.8,.24],s:.0205,bones:['chest'],w:teeW,nets:[hemNet,cuffNet(1),cuffNet(-1)],c:o.tee,pid:1,
  trim:[(x,y)=>y<HEM&&Math.abs(x)<.32?[0,y-HEM,0]:null,(x,y)=>{const t=along(x,y)-CUFF;return t>0&&Math.abs(x)>.33&&y>1.12?[Math.sign(x)*A[0]*t,A[1]*t,0]:null}]});
 // ----- jorts: straight wide legs to the knee, cut square, with daylight between them -----
 const LEG=.47,hips=tube([[.88,.2,.13],[.97,.186,.112],[1.03,.165,.095],[1.2,.15,.08]],2.6),pant=sx=>tube([[.3,.119,.128],[.47,.116,.126],[.75,.11,.124],[.9,.103,.122],[1.0,.09,.1]],2.7,y=>sx*(.139-.034*clamp((y-.47)/.5,0,1)));
 const pl=pant(1),pr=pant(-1),jort=(x,y,z)=>{const h=Math.max(hips(x,y,z),.88-y,y-1.04),l=Math.max(Math.min(pl(x,y,z),pr(x,y,z)),y-.98);return U(.03,()=>h,()=>l)(0,0,0)};
 const jortW=(x,y,z)=>{const h=smooth((y-.86)/.17),S=x>0?'R':'L',O_=x>0?'L':'R',c=clamp(.5+Math.abs(x)/.05,0,1),k=smooth((.6-y)/.14)*.42;return[[ID.hips,h],[ID['thigh'+S],(1-h)*c*(1-k)],[ID['shin'+S],(1-h)*c*k],[ID['thigh'+O_],(1-h)*(1-c)]].filter(q=>q[1]>.004)};
 skin.push({f:jort,lo:[-.29,LEG-.05,-.17],hi:[.29,1.2,.17],s:.021,bones:['hips'],w:jortW,c:o.pants,pid:6,trim:[(x,y)=>y<LEG?[0,y-LEG,0]:null]});
 // ----- ribbed tube socks to mid shin, and low slip-ons on a flat white sole -----
 for(const[s,sx]of[['R',1],['L',-1]]){const X0=sx*.14;
  skin.push({f:C([X0,.1,.004],[sx*.1385,.4,-.002],.05,.0685),trim:[(x,y)=>y>.335?[0,y-.335,0]:null],lo:[X0-.09,.06,-.09],hi:[X0+.09,.38,.09],s:.0175,bones:['shin'+s,'foot'+s],soft:.03,c:0xf4f3ef,pid:13});
  const plan=(x,z)=>{const a=C([X0,0,.055],[X0+sx*.004,0,-.05],.05,.054),b=C([X0+sx*.004,0,-.05],[X0+sx*.002,0,-.168],.054,.05);return U(.02,a,b)(x,0,z)};
  const top=z=>.05+.062*smooth((z+.2)/.17),up=(x,y,z)=>{const a=plan(x,z)+.003+Math.max(0,y-.045)*.24,b=y-top(z),h=clamp(.5+.5*(b-a)/.035,0,1);return a+(b-a)*h+.035*h*(1-h)};
  skin.push({f:(x,y,z)=>Math.max(up(x,y,z),.02-y),lo:[X0-.08,.015,-.24],hi:[X0+.08,.135,.13],s:.0125,bones:['foot'+s],c:0xf1ece0,pid:8});
  skin.push({f:(x,y,z)=>{const a=plan(x,z)-.006,b=Math.abs(y-.021)-.021;return Math.max(a,b)},lo:[X0-.085,-.005,-.245],hi:[X0+.085,.05,.135],s:.0145,bones:['foot'+s],c:0xf7f5f0,pid:9})}
 // ----- hair curling out from under the beanie, and the beanie itself -----
 const lock=(a,y,l,r,k)=>{const s=Math.sin(a),c=-Math.cos(a);return C([s*.135,y,.012+c*.14],[s*(.15+k),y-l,.014+c*(.155+k)],r,r*.42)};
 skin.push({f:U(.014,...[1,-1].flatMap(q=>[lock(q*1.28,1.985,.07,.022,0),lock(q*1.95,1.965,.075,.03,.008),lock(q*2.3,1.955,.1,.034,.012),lock(q*2.7,1.945,.105,.035,.008)]),lock(3.14,1.94,.11,.036,.014),O([0,1.95,.05],[.13,.06,.115])),lo:[-.21,1.79,-.13],hi:[.21,2.03,.24],s:.0135,bones:['head'],c:HAIR,dy:BODY.HEAD_DROP});
 skin.push({f:BEANIE.f,lo:[-.19,1.93,-.2],hi:[.19,2.21,.22],s:.0165,bones:['head'],c:0x17161a,dy:BODY.HEAD_DROP,pid:10});
 const paint=`if(pid==10.0){if(vBind.y<1.965-.2*vBind.z)diffuseColor.rgb=vec3(.62,.05,.05);}
 else if(pid==1.0){float ct=(abs(vBind.x)-.245)*.62-(vBind.y-1.61)*.785,nk=length(vec2(vBind.x/1.06,vBind.z-.012));vec3 b=diffuseColor.rgb;
  if(vBind.y>1.6&&nk<.112)b*=nk>.107?.66:.86;
  if(abs(vBind.x)<.3&&vBind.y<1.2){if(abs(vBind.y-${(HEM+.028).toFixed(3)})<.0022)b*=.74;}
  else if(abs(ct-${(CUFF-.026).toFixed(3)})<.0022&&abs(vBind.x)>.33)b*=.74;
  if(!gl_FrontFacing)b*=.5;diffuseColor.rgb=b;}
 else if(pid==6.0){vec3 b=diffuseColor.rgb;float ax=abs(vBind.x),cx=.139-.034*clamp((vBind.y-.47)/.5,0.,1.),lx=ax-cx;
  float gr=sin(vBind.x*41.+vBind.y*13.)*sin(vBind.y*37.+vBind.z*29.)*.5+.5;b*=.93+.1*gr;
  float fade=exp(-pow(lx/.06,2.)-pow((vBind.y-.72)/.17,2.));b=mix(b,${o.black?'vec3(.3,.3,.31)':'vec3(.66,.69,.62)'},fade*${o.black?'.45':'.55'});
  float edge=0.;if(lx>.03&&abs(vBind.z)<.011)edge=.12;if(vBind.y<${(LEG+.02).toFixed(3)})edge=.2;b*=1.-edge;
  vec3 th=${o.black?'vec3(.55,.55,.56)':'vec3(.62,.42,.2)'};
  if(vBind.y>${LEG}+.0&&abs(vBind.y-${(LEG+.022).toFixed(3)})<.0018)b=mix(b,th,.75);
  if(lx>.03&&abs(abs(vBind.z)-.013)<.0016)b=mix(b,th,.6);
  if(ax<.004&&vBind.y>.86)b*=.62;
  if(vBind.z>.07){vec2 q=vec2(lx,vBind.y-.915);float bx=max(abs(q.x)-.05,max(q.y-.05,-q.y-.052-.35*(.05-abs(q.x))));if(abs(bx)<.0018)b=mix(b,th,.8);}
  if(!gl_FrontFacing)b*=.4;diffuseColor.rgb=b;}
 else if(pid==13.0){float an=atan(vBind.x-sign(vBind.x)*.14,vBind.z);diffuseColor.rgb*=.88+.12*smoothstep(-.3,.5,sin(an*30.));if(vBind.y>.318)diffuseColor.rgb*=.95;}
 else if(pid==8.0){float X=vBind.x-sign(vBind.x)*.142,tp=.05+.062*smoothstep(0.,1.,(vBind.z+.2)/.17);float u=abs(X)+max(0.,tp-vBind.y)*1.1,c=.0165;
  float ck=mod(floor(u/c+.5)+floor((vBind.z+.3)/c),2.);diffuseColor.rgb=mix(vec3(.93,.9,.82),vec3(.055,.055,.06),ck);}
 else if(pid==9.0){if(abs(vBind.y-.034)<.0022)diffuseColor.rgb=vec3(.08);}`;
 return{tag:-1,skin,body:[...BODY.face({skin:SKIN,iris:0x4a3524,brow:HAIR,scowl:.07})],paint,decal:()=>BEANIE.worn(),decalMat:BEANIE.mat}}
const potstickerG=(()=>{
const SKIN=0x30221a,HAIR=0x20150f,BOOT=0x0a0b10,SOLE=0x17120e,LEATHER=0xd8a63c,BRASS=0xd8a63c,STEEL=0x9a9ea0,TAG=0xf0c85a,BLK=0x141214;
const beard=0x0a0a0e,face=()=>[box(beard,.15,.03,.03,0,.776,-.135),ball(beard,.1,.06,.085,0,.725,-.055),box(beard,.035,.08,.06,-.1,.755,-.075),box(beard,.035,.08,.06,.1,.755,-.075)];
const belt=()=>[ring(LEATHER,.21,.034,0,-.05,0,.68),box(BRASS,.08,.06,.025,0,-.05,-.175)];
const boot=(o,wrap)=>[...[-.3,-.36,-.42].map(y=>box(0xf0c85a,.085,.013,.014,0,y,-.088)),ring(wrap,.094,.015,0,-.24,0)];
const pantLeg=(c,pocket,o,r=.14)=>[box(pocket,.07,.17,.15,o*(r-.02),-.26,0),box(0xd8a63c,.08,.035,.16,o*(r-.016),-.17,0),stud(BRASS,o*(r+.026),-.175,0)];
// B — Ghillie Stalker: leaf cloak and hood, vine wraps
const POTSTICKER={paint:'float gd=step(.55,diffuseColor.r)*step(diffuseColor.g,.8)*step(diffuseColor.b,.5)*step(.38,diffuseColor.g);\n if(gd>.5){float cx=abs(vBind.x)>.06?sign(vBind.x)*.125:0.0;float ph=atan(vBind.z,vBind.x-cx)*.15915+vBind.y*1.7+pid*.173;\n  float hd=fract(uT*.42);float d=fract(hd-ph);float g=pow(1.0-d,7.0)*smoothstep(.0,.02,d);\n  float hd2=fract(uT*.27+.5);float d2=fract(hd2-ph*1.0-.31);float g2=pow(1.0-d2,9.0)*smoothstep(.0,.02,d2);\n  float gl=clamp(g+g2*.8,0.0,1.0);diffuseColor.rgb=diffuseColor.rgb*(.62+.1*sin(uT*2.0+ph*6.2831))+vec3(1.0,.8,.34)*gl*1.5;}',tag:0xf0c85a,base:{skin:SKIN,top:0x11131a,glove:0x0b0c11,pants:0x0f1016,shoe:BOOT,sole:SOLE,wide:1.08,loose:.034,arm:1.1,leg:1.06,iris:0xf0c85a,brow:HAIR,scowl:.26},
 thigh:o=>[...pantLeg(0x11131a,0xd8a63c,o,.135),...tube(0xd8a63c,[[.14,-.02,-.02],[.02,-.14,-.14],[-.13,-.24,-.02],[0,-.34,.13],[.12,-.42,.02]],.012),...Array.from({length:14},(_,i)=>{const a=rnd()*6.28;return leaf([0x161824,0xd8a63c,0xf0c85a][i%3],Math.cos(a)*.14,-.05-rnd()*.3,Math.sin(a)*.14,.3,-a,(rnd()-.5)*1.2,.9)})],
 shin:o=>[ball(0x181a24,.1,.11,.08,0,-.02,-.08),...[-.08,-.15,-.22,-.29].map(y=>ring(0xd8a63c,.1,.014,0,y,0)),...boot(o,0xd8a63c),...Array.from({length:7},(_,i)=>leaf(0x161824,(rnd()-.5)*.18,.02-rnd()*.08,-.13,-.3,0,(rnd()-.5),.75))],
 body:()=>{const p=[...belt(),strap(LEATHER,[[-.2,.55],[-.12,.4],[0,.2],[.13,.0]],.05),
   box(0xe6b84a,.11,.15,.08,-.2,-.09,-.1),box(0xe6b84a,.11,.15,.08,.2,-.09,-.1),box(0xd8a63c,.14,.16,.07,-.09,.2,-.225),box(0xd8a63c,.14,.16,.07,.09,.2,-.225),
   cyl(0xe6b84a,.05,.05,.15,.27,.0,.12),cyl(BRASS,.02,.02,.03,.27,.09,.12),
   torusV(TAG,.105,.036,0,.65,0,[Math.PI/2,0,0]),
   // hood
   ball(0x0f1118,.19,.15,.19,0,.925,.035),ball(0x0f1118,.185,.2,.1,0,.82,.115),ball(0x0f1118,.06,.14,.11,-.155,.8,.02),ball(0x0f1118,.06,.14,.11,.155,.8,.02),...Array.from({length:9},(_,i)=>leaf(i%2?0x161824:0xf0c85a,(i-4)*.032,.965,-.14,-1.1,0,(i-4)*.2,.6)),
   // cloak
   drape(0x151720,[[.56,.17,.8],[.5,.25,.76],[.36,.29,.76],[.12,.315,.78],[-.14,.345,.8],[-.4,.38,.82]],3.14-1.5,3.14+1.5,{fold:9,torn:.02,cols:20,net:[5,[.36,.17,-.02,-.21,-.4]]})];
  const G=[0x161824,0x1a1c28,0xf0c85a,0xf0c85a,0x161824];
  for(let i=0;i<150;i++){const a=(rnd()-.5)*3.0,y=.52-rnd()*.9,r=.27+(.56-y)*.115,q=.79/Math.hypot(Math.sin(a)*.79,Math.cos(a));p.push({...leaf(G[i%5],Math.sin(a)*r*q,y,Math.cos(a)*r*q,.25+rnd()*.5,a,(rnd()-.5)*1.4,.8+rnd()*.6),sway:0})}
  for(let i=0;i<60;i++){const s=i%2?1:-1;p.push(leaf(G[i%5],s*(.24+rnd()*.17),.48+rnd()*.13,(rnd()-.55)*.32,(rnd()-.5)*1.6,rnd()*6,s*(.6+rnd()*.8),.85))}
  for(let i=0;i<44;i++){const a=rnd()*6.28,u=rnd()*.9;if(Math.cos(a)<-.55&&u<.55){continue}p.push(leaf(G[i%5],Math.sin(a)*.18*Math.sin(.4+u),.9+Math.cos(.4+u*1.3)*.13,.035+Math.cos(a)*.19*Math.sin(.4+u),.6,a,(rnd()-.5)*1.5,.7))}
  return p},
 skin:()=>[...face(),...[-1,1].flatMap(s=>[paint(0xf0c85a,[[s*.05,.8],[s*.115,.83]],.03),paint(0x0a0a0e,[[s*.045,.775],[s*.11,.795]],.014)]),paint(0xd8a63c,[[-.05,.905],[.05,.905]],.026)],
 arm:(a,e,h)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[...[.25,.45,.65].map(t=>torusV(0xd8a63c,.07-t*.016,.011,...f(e,h,t),[1.2,0,.5])),...Array.from({length:18},(_,i)=>{const q=f(a,e,rnd());return leaf([0x161824,0x1a1c28,0xf0c85a][i%3],q[0]+(rnd()-.5)*.16,q[1]+(rnd()-.3)*.12,(rnd()-.5)*.18,rnd()*2,rnd()*6,rnd()*2,.8)})]}};
return POTSTICKER})();
const WILD_PAINT='float tn=step(.38,diffuseColor.r)*step(diffuseColor.g,diffuseColor.r*.9)*step(.65,diffuseColor.g/max(diffuseColor.r,.01))*step(diffuseColor.b/max(diffuseColor.r,.01),.75)*step(.44,diffuseColor.b/max(diffuseColor.r,.01));\n if(tn>.5){vec3 q=vBind;float lum=.82+diffuseColor.r*.35;vec3 cc;\n  vec3 c1=floor(q*11.0);float h1=fract(sin(dot(c1,vec3(12.9898,78.233,37.719)))*43758.5453);float v=h1+sin(uT*.4+q.y*3.0+q.x*2.0)*.07;\n  cc=v<.4?vec3(.04,.07,.13):v<.7?vec3(.08,.15,.27):vec3(.13,.25,.42);\n  vec3 g=abs(fract(q*22.0)-.5);float ln=step(.455,max(max(g.x,g.y),g.z));float pulse=smoothstep(.55,1.0,sin(uT*1.1-q.y*9.0+h1*3.0)*.5+.5);\n  cc=mix(cc,vec3(.22,.46,.74)*(.45+.9*pulse),ln*.85);\n  diffuseColor.rgb=cc*lum;}';
const wildW=V=>({...nomad,paint:WILD_PAINT,base:{...nomad.base,head:true,skin:0x7b4a2f,lid:0x6e4029,brow:0x1c130e,iris:0x2a1a10,scowl:.12},body:()=>[...nomad.body(V),{...ball(0x2a110d,.036,.008,.012,0,.757,-.152),on:'head'},{...ball(0x9a5a3a,.03,.01,.012,0,.742,-.148),on:'head'}],glow:()=>nomad.glow(V)});
// ---- Amethyst (Chief): glossy black bodysuit on a slender hourglass shape, matte hair, boots, straps and holsters, black sunglasses
const amethyst=(()=>{
const SUIT=0x0c0c10,GLOVE=0x0a0a0d,LEATH=0x1d1815,LEATH2=0x28211d,BUCK=0x8e929c,GUN=0x17171c,GEM=0x9b4fe0,PURP=0xb04cff,SK=0xad7650;
const HAIRS=[0x1a100e,0x22150f,0x140c0b,0x1d1310,0x120a09,0x271a14];
const dr=(c,pts,r0,r1)=>pts.slice(1).map((p,i)=>({...limb(c,pts[i],p,r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*(i+1)/(pts.length-1)),on:'head'}));
const NET=[[-1.55,34,3.2,9,.5,1.7,0],[-.66,48,4.2,11.5,.4,2.3,1.7],[0,40,3.6,10,.45,1.9,3.1],[.66,52,4.4,12.5,.4,2.6,4.6],[1.55,38,3.0,8.5,.5,2.1,5.9]].map(([az,k,damp,fr,a,gf,ph],i)=>({id:'m'+i,at:[Math.sin(az)*.13,.012+Math.cos(az)*.13],ys:[1.9,1.78,1.66],k,damp,g:11+i%3,fr,a,gf,ph}));
const grp=az=>{const a=az%6.28319,n=a>3.14159?a-6.28319:a;return NET[n<-1?0:n<-.33?1:n<.33?2:n<1?3:4]};
// hair: every lock is a flat tapered piece lying along the skull, from the crown outwards and down, so the top looks like the sides. No shine, six dark tones.
const hair=()=>{let sd=23;const R=()=>(sd=sd*16807%2147483647)/2147483647,out=[],cx=0,cy=.862,cz=.012,HR=.122;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 out.push({...ball(HAIRS[2],.134,.15,.124,0,.848,.035),on:'head'},{...ball(HAIRS[2],.108,.1,.088,0,.748,.07),on:'head'},{...ball(HAIRS[2],.139,.1,.136,0,.93,.024),on:'head'});
 const lock=(az,el,len,w,sweep,lg,hug)=>{const n=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).normalize();
  let d=V(Math.sin(az)*Math.sin(el),-Math.cos(el),Math.cos(az)*Math.sin(el));if(hug)d.lerp(V(0,-1,0),.4);if(el<=0)d=V(0,-1,0).addScaledVector(n,.18);
  if(sweep){d.x+=Math.sign(Math.sin(az)||1)*sweep;d.y*=.85}d.sub(n.clone().multiplyScalar(d.dot(n))).normalize();
  const x=V().crossVectors(d,n).normalize(),nn=V().crossVectors(x,d).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,d,nn));
  const p=V(cx,hug?.846:cy,cz).addScaledVector(n,hug?.143:HR+.012).addScaledVector(d,len*.42);
  return{...ball(HAIRS[(R()*HAIRS.length)|0],w,len*.58,hug?.012:.026,p.x,p.y,p.z),quat:q,on:'head',...(lg?{lg}:{})}};
 // crown and top: thin strands lie across the skull from a centre part, down and out to each side, like wet straight hair
 for(let zi=0;zi<9;zi++){const z=-.095+zi*.0225,Rr=Math.sqrt(Math.max(.0001,.146*.146-(z-.01)*(z-.01)*.9));
  for(const sx of[-1,1])for(let k=0;k<5;k++){const ph=.16+k*.25+(R()-.5)*.06,n=V(sx*Math.sin(ph),Math.cos(ph),0.02*(z>0?1:-1)).normalize(),d=V(sx*Math.cos(ph),-Math.sin(ph),0).normalize(),xz=V(0,0,1),nn=V().crossVectors(xz,d).normalize();
   const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xz,d,V().crossVectors(xz,d).normalize())),p=V(sx*Math.sin(ph)*(Rr+.005),.846+Math.cos(ph)*(Rr*.99+.005),z+.01).addScaledVector(d,.03);
   out.push({...ball(HAIRS[(R()*HAIRS.length)|0],.0155,.045,.0085,p.x,p.y,p.z),quat:q,on:'head'})}}
 // the bob: rings of longer locks round the head, each group on its own little net so it swings with her
 for(let ring=0;ring<4;ring++){const el=[.4,.2,.02,-.14][ring],n=[20,22,22,20][ring];for(let i=0;i<n;i++){const az=i/n*6.283+(R()-.5)*.06;if(Math.cos(az+3.14159)>(ring<2?.5:.66))continue;
  out.push(lock(az,el,.17+ring*.015+R()*.02,.05,0,grp(az)))}}
 return out};
// a holster: a tapered leather case with a mounting plate, a retention strap and buckle, a gun grip showing at the top and a small gem
const hol=(o,x,y,z,tilt=0)=>{const T=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
 const case_=limb(LEATH,T(0,.07,0),T(0,-.15,0),.05,.034);
 return[{...case_,rot:[tilt,0,0]},
  box(LEATH2,.022,.2,.075,x+o*.052,y-.04,z,[tilt,0,0]),
  {...box(GUN,.034,.075,.052,x,y+.1,z-.004),rot:[tilt-.2,0,0]},
  {...box(0x34343c,.03,.012,.046,x,y+.142,z-.006),rot:[tilt-.2,0,0]},
  {...ring(LEATH2,.05,.011,x,y+.04,z,1),rot:[Math.PI/2+tilt,0,0]},
  box(BUCK,.022,.026,.012,x,y+.04,z-.05),ball(GEM,.011,.011,.008,x,y-.09,z-.04)]};
const AMETHYST={tag:PURP,paint:'//GLOSS',base:{skin:SK,top:SUIT,glove:GLOVE,pants:SUIT,shoe:0x1c1815,sole:0x0e0c0b,boot:.46,shoeK:1.06,plat:1,deep:.6,wide:1,waist:1,belly:1,chest:1.3,arm:.62,armLin:1,legLin:1,leg:.95,neck:.5,iris:0x2a1a10,scowl:.05,jaw:.87,brow:null,nose:.95,mouth:null,lid:0x95653f,folds:.002,
  torso:[[-.17,.14],[-.1,.178],[-.03,.212],[.08,.148],[.2,.093],[.32,.125],[.44,.162],[.53,.162],[.6,.124],[.66,.086]]},
 thigh:o=>[...hol(o,o*.158,-.3,.0,0),ring(LEATH,.118,.015,0,-.36,0,.4),box(BUCK,.03,.034,.014,o*.06,-.36,-.105)],
 shin:o=>[ring(0x1a1512,.093,.017,0,-.1,0,.95),box(0x1a1512,.016,.05,.012,0,-.085,.092),
  ...[-.14,-.19,-.24,-.29,-.34,-.39].flatMap(y=>[ring(0x9a9da3,.0065,.0022,-.021,y,-.093,1),ring(0x9a9da3,.0065,.0022,.021,y,-.093,1),box(0x0b0908,.048,.005,.005,0,y,-.095,[0,0,.35]),box(0x0b0908,.048,.005,.005,0,y,-.095,[0,0,-.35])]),
  box(0x0f0c0b,.01,.3,.008,-.034,-.27,-.094),box(0x0f0c0b,.01,.3,.008,.034,-.27,-.094),
  ball(0x25252b,.046,.052,.014,0,.03,-.07)],
 body:()=>[ring(LEATH,.185,.026,0,-.05,0,.68),ring(LEATH2,.126,.024,0,.2,0,.66),box(BUCK,.058,.044,.016,0,-.05,-.134),ball(GEM,.016,.016,.01,0,-.05,-.144),box(BUCK,.04,.034,.014,0,.2,-.088),
  strap(LEATH,[[-.3,.64],[-.19,.44],[0,.24],[.19,.02]],.05),strap(LEATH,[[.3,.64],[.19,.44],[0,.24],[-.19,.02]],.05),
  strap(LEATH,[[-.3,.64],[-.19,.44],[0,.24],[.19,.02]],.05,{back:true}),strap(LEATH,[[.3,.64],[.19,.44],[0,.24],[-.19,.02]],.05,{back:true}),
  ball(BUCK,.026,.026,.011,0,.24,-.112),ball(GEM,.012,.012,.008,0,.24,-.12),ball(BUCK,.026,.026,.011,0,.24,.112),ball(GEM,.012,.012,.008,0,.24,.12),
  ...[-1,1].flatMap(s=>hol(s,s*.205,-.0,-.02,.0)),
  {...ring(SUIT,.072,.03,0,.665,0,.9),pid:1},{...ring(SUIT,.066,.026,0,.705,0,.9),pid:1},
  ...hair(),
  // sunglasses: black lenses, a little wider than tall and tilted up at the outer corners, thin dark frame, arms to the ears
  // thin arched brows, earrings with purple gems, nose stud, gold necklace with a gem
  ...[-1,1].flatMap(s=>[{...ball(0x1a100d,.02,.0042,.008,s*.043,.8715,-.1475)},{...ball(0x1a100d,.019,.0042,.008,s*.068,.8765,-.1415)},{...ball(0x1a100d,.012,.0038,.007,s*.085,.8715,-.135)},
   {...ball(0xc9a24a,.0045,.0045,.0045,s*.14,.79,.012)},{...ball(GEM,.0075,.0105,.0075,s*.14,.771,.012)},...(s>0?[{...ball(0xe0b84e,.0055,.0055,.0045,s*.0275,.7955,-.1505)}]:[])].map(p=>({...p,on:'head'}))),
  {...ring(0xc9a24a,.128,.0048,0,.575,.004,.92),pid:0},{...ball(GEM,.011,.015,.0085,0,.552,-.139)},
  // lips: lip line, upper lip with cupid's bow, full lower lip, soft gloss highlight
  ...[{...ball(0x4a1a1c,.037,.005,.011,0,.7525,-.1335)},
   {...ball(0xb03f4a,.037,.0095,.013,0,.7585,-.1335)},
   {...ball(0xc24d58,.037,.0155,.015,0,.7415,-.1335)}].map(p=>({...p,on:'head'})),
  ...[-1,1].flatMap(s=>{const q=[0,-s*.14,-s*.06];return [box(0x1a1210,.088,.026,.009,s*.062,.838,-.1675,q),box(0x1a1210,.074,.037,.009,s*.062,.838,-.1675,q),
   box(0x0c0b0b,.092,.03,.007,s*.062,.838,-.1645,q),box(0x0c0b0b,.078,.04,.007,s*.062,.838,-.1645,q),
   ...dr(0x15151a,[[s*.103,.843,-.16],[s*.148,.848,-.07],[s*.152,.838,.02]],.0055,.0055)].map(p=>({...p,on:'head'}))}),
  {...box(0x1a1a1e,.03,.007,.008,0,.846,-.169),on:'head'}],
 skin:()=>[],
};
return AMETHYST})();
const CAST={amethyst,potsticker,potstickerG,robo:norobo,nomad,redskies,nomadW:wildW('B')};
const C=new THREE.Color(),specs={};
const dyed=hex=>{const h={};C.setHex(hex).getHSL(h);return C.setHSL(h.h,h.s*.55,h.l*.62).getHex()};
function spec(name){return specs[name]||(specs[name]=FIT[name]?pjSpec(name):SKY[name]?skySpec(name):(S=>{const skin=BODY.human(S.base);seed=11;const once=f=>{const m={};return(...a)=>{const k=JSON.stringify(a);return m[k]||(m[k]=f(...a))}};
 return{paint:S.paint,tag:S.tag,cape:S.cape,skin,wear:skin,hard:S.plates,thigh:once(S.thigh),shin:once(S.shin),arm:S.arm&&once(S.arm),body:[...S.body(),...(S.skin?S.skin():[]),...(S.base.head===false?[]:BODY.face(S.base)),...(S.glow?S.glow().map(p=>({...p,glow:1,on:'head',far:true,size:.2,y:p.at[1]})).map(p=>p.ride?{...p,on:p.ride}:p.y<.7?{...p,on:'chest'}:p):[])]}})(CAST[name]))}
function make(name,colour){if(!CAST[name]&&!FIT[name]&&!SKY[name])name='potsticker';const S=CAST[name]||{},tag=colour&&colour!==0x22e6ff?dyed(colour):0,o=BODY.actor(name,()=>spec(name),tag,[0,1,2,3,4,5,6]);
 // the bots carry the rifle on their back when it isn't in their hands
 if(S.slung){const s=o.slung=new THREE.Mesh(gunGeo(0),gunMat);s.castShadow=true;s.scale.setScalar(.85);s.position.set(-.14,.25,S.slung);s.rotation.order='ZYX';s.rotation.set(0,Math.PI/2,.95);s.visible=false;o.body.hook.add(s)}
 o.char=name;if(S.extra)S.extra(o);BODY.pose(o,.016,0,{hands:BODY.GRIP[0]});return o}
return{make,spec,BEANIE,names:{potsticker:'Potsticker',potstickerG:'Potsticker',robo:'No Robo',nomad:'Dune Nomad',nomadW:'Dune Nomad',amethyst:'Amethyst',redskies:'Red Skies',pj:'PJ',pjB:'PJ',pjC:'PJ',skyshred:'Sky Shred',skyshredB:'Sky Shred'}}})();
