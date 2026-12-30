// ---------- the eight wave bosses: looks, guns and entrance music ----------
const BOSSES=[
 {name:'Cowboy "Johnny"',gun:1,ws:1,hy:1},{name:'Officer Doug',gun:0,ws:1.12,hy:1.08},{name:'Granny Phylis',gun:3,ws:1.16,hy:.82},{name:'Niner',gun:5,ws:1.1,hy:1.02},
 {name:'Eugene',gun:0,ws:.82,hy:.97},{name:"Expell A’ Milli",gun:5,ws:1,hy:1.03},{name:'Shroom Shaman',gun:1,ws:1,hy:1},{name:'DeBandit',gun:3,ws:1,hy:1.03},
 {name:'Amethyst',gun:1,ws:1.04,hy:1.02}]; // the first Chief: wave 17 special event, never in the normal line-up
const SHAMAN=6,BANDIT=7;
const BM=(()=>{const{ball,box,cone,lathe,ring,limb,HOLD}=CHARS.kit,{sheet,strap,drape,vest,disc,glasses}=BODY,all=6.2832;
 const BLK=0x17151a,WHITE=0xd9d5cc,GOLD=0xe2b23a,GREY=0x9a9894,RED=0xb02c24;
 // short hair round the back and sides, for anyone with a hat on
 const hair=c=>[ball(c,.146,.12,.12,0,.845,.045),...[-1,1].map(s=>ball(c,.03,.07,.05,s*.13,.85,.01))];
 const cyl=(c,r0,r1,h,x,y,z,sq=1,rot)=>lathe(c,[[.001,-h/2],[r0,-h/2],[r1,h/2],[.001,h/2]],x,y,z,sq,rot);
 const orb=(c,rx,ry,rz,x,y,z)=>({c,at:[x,y,z],size:Math.max(rx,ry,rz),scale:[rx,ry,rz],kind:'pack',on:'chest',geo:n=>new THREE.SphereGeometry(1,n*2,n+3)});
 const LOOKS=[
 // Johnny: wide chaps, cowboy hat, red bandana, striped shirt
 {skin:0xc68a66,sleeve:0xd8cdb4,base:{top:0xd8cdb4,pants:0x35405c,shoe:0x5a3418,boot:.36,iris:0x3a2a18,brow:0x4a2c18,scowl:.2},
  body:()=>[...[-.5,-.25,0,.25,.5,2.4,2.77,3.14,3.51,3.88].map(a=>strap(RED,[[a,0],[a,.54]],.026,{round:true,up:.003})),...vest(0x6a3a1c,{gape:.08}),ring(0x4a2a14,.21,.04,0,-.05,0,.68),box(GOLD,.09,.06,.03,0,-.05,-.16),
   ...hair(0x4a2c18),ring(RED,.11,.042,0,.665,0,.9),cone(RED,.11,.17,0,.57,-.14,[Math.PI,0,0]),box(0x6a3a1c,.1,.025,.02,0,.757,-.148),
   cyl(0x7a4a24,.33,.33,.025,0,.935,0),cyl(0x7a4a24,.17,.14,.17,0,1.03,0),ring(BLK,.165,.016,0,.965,0)],
  leg:o=>[sheet(0x8a5a2c,[[.4,-.06],[2.7,-.06],[2.4,-.45],[.65,-.45]].map(([a,y])=>[o*a,y]),{round:true}),...[0,1,2,3,4].map(i=>cone(0xb98a52,.022,.075,o*.135,-.1-i*.08,.0,[0,0,o*-1.9]))],shin:o=>[sheet(0x8a5a2c,[[.6,-.03],[2.5,-.03],[2.3,-.24],[.8,-.24]].map(([a,y])=>[o*a,y]),{round:true}),...[0,1,2].map(i=>cone(0xb98a52,.02,.07,o*.095,-.06-i*.07,.0,[0,0,o*-1.9])),cone(GOLD,.035,.06,0,-.5,.14,[Math.PI/2,0,0])]},
 // Officer Doug: big, moustache, full uniform, custodian helmet
 {skin:0xc99271,sleeve:0x1e2c52,base:{top:0x1e2c52,pants:0x18213e,shoe:0x0e0d10,boot:.3,belly:1.22,waist:1.1,wide:1.1,arm:1.1,jaw:1.1,neck:1.15,brow:0x3a2416,scowl:.3},
  body:()=>[sheet(0x14203c,[[-.16,.19],[.16,.19],[.2,.36],[.15,.51],[-.15,.51],[-.2,.36]],{up:.01}),ball(GOLD,.04,.05,.02,-.14,.45,-.24),...[.12,.24,.36].map(y=>ball(GOLD,.018,.018,.018,0,y,-.238)),
   ring(BLK,.23,.045,0,-.04,0,.7),box(GOLD,.08,.06,.03,0,-.04,-.175),box(BLK,.1,.16,.09,.25,-.09,0),...[-1,1].map(s=>({...box(GOLD,.12,.024,.12,s*.215,.57,0,[0,0,s*-.3]),drop:.005})),...hair(0x3a2416),
   box(0x3a2416,.2,.055,.05,0,.755,-.15),box(0x3a2416,.05,.09,.04,-.1,.73,-.145),box(0x3a2416,.05,.09,.04,.1,.73,-.145),
   cyl(0x14203c,.19,.19,.03,0,.92,0),ball(0x14203c,.165,.2,.17,0,.95,0),ball(GOLD,.04,.05,.02,0,.99,-.165),ball(GOLD,.025,.04,.025,0,1.16,0)],
  leg:o=>[box(0x8a93ab,.022,.44,.03,o*.104,-.26,0)],shin:o=>[box(0x8a93ab,.02,.2,.03,o*.078,-.13,0)]},
 // Granny Phylis: grey bun, stumpy and round, purple dress, little glasses
 {skin:0xd8a88c,sleeve:0x7a3f94,base:{top:0x7a3f94,pants:0xc59a84,shoe:0x3a2630,boot:.2,pants_top:.76,belly:1.32,waist:1.22,arm:.98,chest:1.25,brow:0x8a8884,eyes:true,scowl:.12,mouth:0x9a4a50,nose:1.1},
  body:()=>[drape(0x7a3f94,[[.03,0,1],[-.04,0,1],[-.13,.27,.88],[-.3,.325,.88],[-.5,.375,.88]],0,all,{skirt:true,fold:7,gap:.007,cols:34,net:[10,[-.1,-.23,-.37,-.51]]}),drape(0xe8dcef,[[-.46,.374,.88],[-.51,.386,.88]],0,all,{skirt:true,fold:7,cols:34,on:0}),ring(0xe8dcef,.12,.028,0,.64,0,.9),
   ...[.18,.3,.42].map(y=>ball(WHITE,.022,.022,.022,0,y,-.245)),
   ball(GREY,.175,.14,.175,0,.9,.04),ball(GREY,.09,.085,.09,0,1.03,.09),ball(GREY,.07,.1,.07,-.13,.83,.05),ball(GREY,.07,.1,.07,.13,.83,.05),
   ...glasses(0xc8a040,.037)],
  leg:()=>[],shin:()=>[]},
 // Niner: leather cut, tattoos, mullet, beard, red cap
 {skin:0xb97e5c,sleeve:0xb97e5c,base:{top:0x2a2826,sleeve:0,fore:0x2f5a52,pants:0x2f3a52,shoe:0x15110f,boot:.34,belly:1.14,wide:1.06,arm:1.16,jaw:1.08,neck:1.15,brow:0x4a2c18,scowl:.34},
  body:()=>[...vest(0x1c1310),sheet(WHITE,[[-.11,.28],[.11,.28],[.11,.44],[-.11,.44]],{back:true,up:.005}),sheet(RED,[[-.07,.315],[.07,.315],[.07,.405],[-.07,.405]],{back:true,up:.004,line:false}),
   ring(GREY,.2,.025,0,-.05,0,.68),
   ball(0x4a2c18,.15,.11,.09,0,.73,-.08),box(0x4a2c18,.18,.04,.04,0,.77,-.152),ball(0x4a2c18,.16,.12,.14,0,.84,.08),ball(0x4a2c18,.12,.2,.09,0,.67,.13),
   ball(RED,.162,.095,.168,0,.93,0),box(RED,.19,.024,.14,0,.91,-.18)],
  leg:o=>[sheet(0x1c1310,[[.6,-.14],[2.4,-.14],[2.2,-.38],[.8,-.38]].map(([a,y])=>[o*a,y]),{round:true})],shin:()=>[ring(GREY,.088,.012,0,-.4,0),box(GREY,.05,.04,.02,0,-.4,-.092)]},
 // Eugene: skinny, huge clear glasses, huge shoes, backpack
 {skin:0xe0b295,sleeve:0xdfe4e6,base:{top:0xdfe4e6,sleeve:.62,pants:0x6b5a3c,shoe:0x4a2c1a,sole:0xd8cfb8,boot:.2,shoeK:1.1,shoeL:1.34,wide:.8,waist:.82,belly:.84,arm:.74,leg:.74,neck:.84,jaw:.92,nose:1.25,brow:0x8a4a22,scowl:-.12,glove:null},
  body:()=>[sheet(0x2f6a48,[[-.12,.0],[.12,.0],[.14,.3],[.09,.48],[0,.38],[-.09,.48],[-.14,.3]],{mid:[0,.25],up:.009}),strap(RED,[[0,.55],[0,.26]],.045,{up:.008}),...[-1,1].map(s=>strap(BLK,[[s*.1,.57],[s*.125,.4],[s*.13,.2]],.034)),
   // a big, round, over-stuffed backpack: body, bulging front pouch, side pockets, carry loop and zip pull
   ...[{...box(0x2a5ca8,.4,.5,.2,0,.3,.37),kind:'pack'},box(0x214a86,.3,.2,.07,0,.19,.5),box(0x214a86,.07,.24,.1,-.215,.2,.37),box(0x214a86,.07,.24,.1,.215,.2,.37),box(0x1a3a70,.4,.04,.205,0,.5,.37),box(0x1a3a70,.04,.5,.205,0,.3,.37),
    {...ring(0x214a86,.06,.018,0,.585,.37,1,[0,Math.PI/2,0])},ball(GOLD,.02,.03,.015,0,.3,.545),ball(GOLD,.02,.03,.015,0,.46,.405)].map(p=>({...p,on:'chest'})),ring(BLK,.18,.022,0,-.05,0,.68),
   ball(0x8a4a22,.153,.085,.16,0,.95,.012),...hair(0x8a4a22),ball(0x8a4a22,.1,.04,.05,.04,.955,-.12),
   ...glasses(0xd8e8ee,.05,true)],
  leg:()=>[],shin:()=>[...[0,1,2].map(k=>box(WHITE,.085,.012,.022,0,-.475-k*.03,-.1-k*.05)),box(0x33200f,.1,.02,.06,0,-.57,-.215)]},
 // Expell A’ Milli: tall pointed hat, long grey beard and hair, star-strewn coat
 {skin:0x5a3a2b,sleeve:0x33286e,base:{top:0x33286e,pants:0x1d1840,pants_top:.64,shoe:0x2a1a4a,boot:.3,brow:0xcfcbc2,scowl:.22,nose:1.3},
  body:()=>[...(()=>{const R=[[.03,0],[-.05,0],[-.14,.22,.86],[-.36,.29,.86],[-.56,.355,.86],[-.75,.415,.86]];return[drape(0x33286e,R,0,all,{skirt:true,fold:7,gap:.008,cols:42,net:[10,[-.1,-.32,-.54,-.76]]}),drape(GOLD,[[-.71,.412,.86],[-.76,.427,.86]],0,all,{skirt:true,fold:7,cols:42,on:0}),...[-1,1].map(s=>drape(GOLD,R.slice(1).map(([y,r,q],i)=>[y,r&&r+.013,q]),s>0?.34:-.46,s>0?.46:-.34,{skirt:true,fold:7,gap:.02,cols:4,line:false,on:0}))]})(),ring(GOLD,.22,.03,0,-.04,0,.7),...[-1,1].map(s=>strap(GOLD,[[s*.1,.52],[s*.115,.3],[s*.085,0]],.034,{up:.005})),
   ...[[-.165,.34],[.03,.14],[.17,.4],[-.04,.2]].map(([x,y])=>ball(0x8fe8ff,.022,.022,.011,x,y,-.19)),...[[-.17,-.3],[.17,-.45],[.02,-.6],[-.23,-.58],[.03,-.3]].map(([x,y])=>{const r=.22+(-.14-y)/.61*.195,z=-Math.sqrt(r*r-x*x)*.86;return{...ball(0x8fe8ff,.024,.024,.012,x,y,z-.004),free:true,sway:0}}),
   
   {...limb(0xcfcbc2,[0,.29,-.2],[0,.7,-.09],.018,.1),on:'head'},ball(0xcfcbc2,.115,.07,.085,0,.715,-.055),...[-1,1].map(q=>limb(0xe0dcd3,[q*.01,.775,-.158],[q*.115,.72,-.12],.022,.01)),box(0xcfcbc2,.06,.02,.02,-.055,.868,-.15),box(0xcfcbc2,.06,.02,.02,.055,.868,-.15),
   ball(0xb8b4ac,.17,.2,.12,0,.76,.09),ball(0xb8b4ac,.13,.26,.09,0,.55,.14),
   cyl(0x33286e,.32,.32,.028,0,.94,0),cone(0x33286e,.17,.58,0,1.23,.03,[.14,0,0]),ring(GOLD,.165,.02,0,.97,0),ball(0x8fe8ff,.03,.03,.02,0,1.09,-.13)],
  leg:()=>[],shin:()=>[]},
 // Shroom Shaman: beach hippy, tie-dye, mushroom crown, flower beads
 {skin:0xc88a60,sleeve:0xc88a60,base:{top:0xe07b2a,sleeve:0,pants:0x6a3a86,shoe:0x8a6a40,boot:.2,arm:.94,baggy:.012,brow:0x6a4420,scowl:-.05,iris:0x2a5a3a},
  body:()=>[disc(0xd63f7a,.15,0,.3,{up:.004}),disc(0x2fb3a0,.1,0,.3,{up:.003}),disc(0xf0d23a,.048,0,.3,{up:.003}),
   ring(0x8a5a30,.2,.026,0,-.04,0,.68),...[-.2,-.07,.07,.2].map((x,i)=>({...box([0xd63f7a,0x2fb3a0][i%2],.09,.3,.03,x,-.2,-.16,[0,0,x*.5]),flap:true})),
   ...[-.14,-.09,-.03,.03,.09,.14].map((x,i)=>ball([RED,0xf0d23a,0x2fb3a0,WHITE][i%4],.028,.028,.028,x,.55-.07*(1-Math.abs(x)*5),-.215)),
   ball(0x8a5a26,.175,.13,.175,0,.89,.04),ball(0x8a5a26,.08,.24,.08,-.15,.68,.03),ball(0x8a5a26,.08,.24,.08,.15,.68,.03),ball(0x8a5a26,.15,.22,.08,0,.66,.12),ball(0x8a5a26,.1,.08,.07,0,.73,-.1),
   ring(0x2fb3a0,.158,.02,0,.91,0),cyl(WHITE,.05,.04,.12,0,1.05,0),ball(RED,.15,.085,.15,0,1.13,0),...[[-.07,1.16,-.08],[.08,1.18,.02],[.01,1.2,-.05]].map(p=>ball(WHITE,.022,.018,.022,...p)),
   ...[-.14,.14].flatMap(x=>[cyl(WHITE,.022,.018,.07,x,.99,0),ball(0x2fb3a0,.06,.035,.06,x,1.03,0)])],
  leg:o=>[box(0xd63f7a,.03,.3,.13,o*.108,-.26,0),box(0xf0d23a,.032,.08,.08,o*.112,-.26,0,[.78,0,0])],shin:()=>[ring(0xf0d23a,.077,.015,0,-.36,0),ring(0x2fb3a0,.09,.015,0,-.12,0)]},
 // DeBandit: white tank top, baggy denim shorts, gold chain, big Afro
 {skin:0x7a4a30,sleeve:0x7a4a30,base:{top:0xe8e5dc,sleeve:0,pants:0x3f62a0,pants_len:.7,baggy:.026,shoe:0xe4e0d6,sole:0xb02c24,boot:.22,arm:1.14,wide:1.04,brow:0x120e0c,scowl:.24},
  body:()=>[ring(BLK,.21,.03,0,0,0,.72),
   ...[...Array(11)].map((_,i)=>{const a=-1+i*.2;return ball(GOLD,.024,.024,.02,Math.sin(a)*.14,.6-Math.cos(a)*.17,-.2)}),ball(GOLD,.05,.06,.025,0,.39,-.22),
   ball(0x120e0c,.25,.21,.24,0,.99,.04),ball(0x120e0c,.11,.12,.14,-.15,.86,.05),ball(0x120e0c,.11,.12,.14,.15,.86,.05),box(GOLD,.014,.05,.014,.15,.79,-.04),
   box(BLK,.21,.036,.016,0,.842,-.162),box(0x120e0c,.07,.02,.02,0,.752,-.148)],
  leg:o=>[box(0x2c4a80,.03,.15,.12,o*.142,-.22,0)],shin:()=>[box(RED,.03,.05,.16,.075,-.52,-.04),box(RED,.03,.05,.16,-.075,-.52,-.04)]}];
 let fan=null;const fanMat=()=>{if(fan)return fan;const c=document.createElement('canvas');c.width=112;c.height=232;const g=c.getContext('2d');
  g.fillStyle='#eafbdc';g.fillRect(0,0,112,232);g.fillStyle='#2f7d4a';g.fillRect(6,6,100,220);g.fillStyle='#cdeebb';g.fillRect(13,13,86,206);
  g.fillStyle='#14532d';g.textAlign='center';g.font='900 40px system-ui';g.fillText('100',56,52);g.font='900 66px system-ui';g.fillText('$',56,138);
  return fan=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide})};
 // the close-up moves: where both hands go, seen from the prop's pivot at the right shoulder, and what they hold
 const ACT={8:{R:[-.2,.27,-.06],L:[-.5,-.32,-.1]},
 0:{R:[.27,.5,-.1],L:[-.56,-.38,-.24],prop:()=>[ring(0xb99a62,.09,.02,.27,.56,-.1),ring(0xb99a62,.13,.022,-.56,-.44,-.24)]},
  2:{R:[.13,.03,-.62],L:[-.72,-.4,-.12],prop:()=>[box(0xff5fb0,.46,.38,.23,.14,-.29,-1.2),box(0xe03a90,.49,.09,.26,.14,-.11,-1.2),ball(GOLD,.048,.048,.028,.14,-.15,-1.34),limb(0xe03a90,[-.02,-.1,-1.2],[.13,.03,-.64],.024,.024),limb(0xe03a90,[.3,-.1,-1.2],[.13,.03,-.64],.024,.024)]},
  3:{R:[.1,-.12,-.66],L:[-.74,-.12,-.66]},5:{R:[-.3,-.17,-.38],L:[-.74,-.36,-.12]},
  1:{R:[.05,-.05,-.62],L:[-.62,-.2,-.62]},4:{R:[.1,-.1,-.5],L:[-.5,-.22,-.4]}};
 // one gun: held a little further out by the wide ones. Two guns: one each side, stocks outside the ribs, and long guns further forward
 const AT={1:[.265,.26,-.42],3:[.265,.27,-.45],5:[.265,.26,-.4]},TWO=w=>w===5?[.4,.25,-.54]:w===0?[.4,.26,-.47]:[.37,.29,-.42];const propMat=new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x1a1210,shininess:16,specular:0x221a18}),specs=[];
 const spec=i=>specs[i]||(specs[i]=i===8?SKINS.spec('amethyst'):(()=>{const L=LOOKS[i],B={skin:L.skin,...L.base},skin=BODY.human(B),l={},m={};return{skin,wear:skin,thigh:o=>l[o]||(l[o]=L.leg(o)),shin:o=>m[o]||(m[o]=L.shin(o)),body:[...L.body(),...BODY.face(B)]}})());
 function model(i,dual){if(i===8)dual=true;const D=BOSSES[i],G=dual&&D.gun===5?1:D.gun,h=HOLD[G],o=BODY.actor('boss'+i,()=>spec(i),0,[G],dual?[TWO(G),[-TWO(G)[0],...TWO(G).slice(1)]]:AT[i]?[AT[i]]:null);
  o.dual=!!dual;o.grip=dual?[1,-1].map(s=>BODY.gripAt(G,[s*TWO(G)[0],...TWO(G).slice(1)])):AT[i]?BODY.gripsAt(G,AT[i]):BODY.GRIP[G];const A=ACT[i];
  if(A){const act=new THREE.Group();act.visible=false;act.position.set(.32,.48,0);act.hands=[new THREE.Vector3(...A.R),new THREE.Vector3(...A.L)];if(A.prop){const m=new THREE.Mesh(CHARS.kit.build(BODY.soften(A.prop()),0),propMat);m.castShadow=true;act.add(m)}
   // Expell's fan: eight bills spread from one hand, tops just under his chin so the face stays clear
   if(i===5)for(let k=0;k<8;k++){const a=(k/7-.5)*2.1,c=new THREE.Mesh(new THREE.PlaneGeometry(.12,.25),fanMat());c.position.set(-.32+Math.sin(a)*.14,-.1+Math.cos(a)*.14,-.42-k*.004);c.rotation.set(0,Math.PI,a);(act.fan=act.fan||[]).push(c);act.add(c)}
   const mk=p=>{const m=new THREE.Mesh(CHARS.kit.build(BODY.soften(p),0),propMat);m.castShadow=true;return m},spark=()=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),new THREE.MeshBasicMaterial({color:0xdff3ff}));s.visible=false;return s};
   // Doug: a yellow taser in the left hand, a black baton in the right
   if(i===1){const t=new THREE.Group();t.add(mk([box(0xe2b23a,.08,.12,.27,0,0,-.13),box(BLK,.065,.09,.1,0,-.09,-.03),box(GREY,.012,.012,.08,-.026,.015,-.31),box(GREY,.012,.012,.08,.026,.015,-.31),box(BLK,.09,.025,.1,0,.07,-.1)]));
    const sp=spark();sp.position.set(0,.015,-.36);t.add(sp);act.add(t);act.taser=t;act.spark=sp;
    const b=new THREE.Group();b.add(mk([cyl(BLK,.03,.03,.66,0,0,-.3,1,[Math.PI/2,0,0]),cyl(WHITE,.034,.034,.035,0,0,-.5,1,[Math.PI/2,0,0]),cyl(BLK,.038,.038,.1,0,0,-.02,1,[Math.PI/2,0,0])]));act.add(b);act.baton=b}
   // Expell: a staff held across the body in both hands, a glowing purple orb on the far end. Hidden except in the attack
   if(i===5){const st=new THREE.Group();st.add(mk([cyl(0x4a2c18,.026,.026,1.7,0,0,0,1,[0,0,Math.PI/2]),cyl(GOLD,.04,.04,.06,.56,0,0,1,[0,0,Math.PI/2]),cyl(GOLD,.04,.04,.06,-.4,0,0,1,[0,0,Math.PI/2]),ring(GOLD,.075,.018,.9,0,0,1,[0,Math.PI/2,0])]));
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),new THREE.MeshBasicMaterial({color:0xb78cff})),halo=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshBasicMaterial({color:0x8a50ff,transparent:true,opacity:.28,depthWrite:false}));
    orb.position.set(.98,0,0);halo.position.set(.98,0,0);st.add(orb,halo);st.visible=false;act.add(st);act.staff=st;act.orb=halo}
   // Eugene: a red yoyo on a string
   if(i===4){const y=new THREE.Group();y.add(mk([cyl(0xd63a2e,.09,.07,.035,0,.02,0),cyl(0xd63a2e,.09,.07,.035,0,-.02,0),cyl(WHITE,.04,.04,.06,0,0,0)]));const s=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,1),new THREE.MeshBasicMaterial({color:0xf0ece0}));
    act.add(y,s);act.yoyo=y;act.string=s}
   // Amethyst: a flip phone, as long as her face when open. Its middle is the hinge; the keypad half sits in her hand, the screen half swings open
   if(i===8){const ph=new THREE.Group(),lid=new THREE.Group(),C1=0x1b1a22,C2=0x8a3fd0,PK=0xff4fd8;ph.add(mk([box(C1,.026,.135,.08,0,-.068,0),box(C2,.03,.012,.084,0,-.128,0),box(0x34323e,.004,.1,.062,-.014,-.066,0),box(0x08070a,.004,.006,.02,-.0155,-.121,0),...[0,1,2].flatMap(r=>[-1,0,1].map(c=>box(0xd8d4e6,.005,.015,.014,-.0165,-.045-r*.026,c*.019))),cyl(C2,.019,.019,.084,-.012,0,0,1,[Math.PI/2,0,0])]));
    const lm=mk([box(C1,.022,.135,.08,0,.07,0),box(C2,.026,.012,.084,0,.132,0),box(PK,.004,.05,.045,.012,.08,0),box(PK,.004,.066,.058,-.0115,.062,0),box(0x08070a,.004,.007,.026,-.0125,.112,0),limb(C1,[.004,.12,.034],[.004,.185,.034],.007,.007)]);lm.position.x=.018;lid.position.x=-.018;lid.add(lm);ph.add(lid);ph.lid=lid;act.add(ph);act.phone=ph}
   o.actModel=act;o.b.add(act)}
  // DeBandit's chain glows gold while he is Jacked Ya: soft additive beads on the same arc as the links, one draw call
  if(i===7){const gm=new THREE.MeshBasicMaterial({color:0xffb800,transparent:true,opacity:0,depthWrite:false}),cm=new THREE.MeshBasicMaterial({color:0xfff3b0}),
   links=r=>[...Array(11)].map((_,k)=>{const a=-1+k*.2;return ball(GOLD,r,r,r*.8,Math.sin(a)*.14,.6-Math.cos(a)*.17,-.2)}).concat([ball(GOLD,r*1.9,r*2.1,r,0,.39,-.22)]),
   halo=new THREE.Mesh(CHARS.kit.build(BODY.soften(links(.048)),0),gm),core=new THREE.Mesh(CHARS.kit.build(BODY.soften(links(.03)),0),cm),grp=new THREE.Group();
   halo.frustumCulled=core.frustumCulled=false;grp.add(halo,core);grp.visible=false;grp.halo=halo;(o.body&&o.body.hook||o.b).add(grp);o.chainGlow=grp}
  o.g.scale.set(D.ws,D.hy,D.ws);o.ws=D.ws;o.hy=D.hy;BODY.pose(o,.016,0,{hands:o.grip,dual:o.dual});return o}
 const warm=(i,now)=>BODY.prepare('boss'+i,()=>spec(i),0,now);
 return{model,spec,warm}})();

// ---------- entrance music: eight original five-second instrumentals, synthesised live ----------
let themeBus=null;const themeLog=[];
const hz=n=>440*Math.pow(2,(n-69)/12);
function stopTheme(){hideIntro();if(themeBus){themeBus.disconnect();themeBus=null}}
function bossTheme(i){themeLog.push(i);if(!kit())return;stopTheme();const bus=themeBus=ac.createGain();bus.gain.value=cfg.bossMusic;bus.connect(mOut());
 const t0=ac.currentTime+.05,at=(b,bpm)=>t0+b*60/bpm;
 const note=(n,t,d,type,v,end)=>tone(bus,hz(n),t,d,type,v,end?hz(end):hz(n)*.998);
 const hiss=(t,d,v,f,type='highpass',q=.8,f1)=>burst_(bus,t,d,v,type,f,f1,q);
 const kick=(t,v=.6)=>tone(bus,140,t,.2,'sine',v,45),snare=(t,v=.25)=>{hiss(t,.14,v,1600);tone(bus,200,t,.08,'triangle',v*.7,130)},hat=(t,v=.07)=>hiss(t,.035,v,7000);
 if(i===0){const B=132; // western: galloping hooves, twang, a whistled call
  for(let b=0;b<10;b++)for(const[o,f]of[[0,900],[.5,1200],[.75,800]])hiss(at(b+o,B),.05,.16,f,'bandpass',7);
  [40,47,40,47,45,52,47,47,40,40].forEach((n,b)=>note(n,at(b,B),.3,'sawtooth',.09));
  [[64,0],[71,.75],[67,1.5],[64,2],[62,3],[64,3.5]].forEach(([n,b])=>note(n,at(b,B),.45,'square',.07,n-.3));
  [[88,4.5,.7],[83,5.5,.4],[86,6,.4],[88,6.5,1.4],[91,8.5,1.2]].forEach(([n,b,d])=>note(n,at(b,B),d*60/B,'sine',.14))}
 if(i===1){const B=120; // police march: snare rolls, low brass, siren tag
  for(let b=0;b<10;b+=.5){snare(at(b,B),b%2?.12:.2);if(b%1===0)kick(at(b,B),.45);if(b%4===3.5)for(let k=1;k<3;k++)snare(at(b+k*.16,B),.1)}
  [[50,0],[50,1],[57,2,2],[55,4],[55,5],[62,6,2],[57,8,2]].forEach(([n,b,d=1])=>{for(const x of[0,7,12])note(n+x-(x===7?0:0),at(b,B),d*.45,'sawtooth',.06)});
  note(76,at(8,B),.45,'square',.06,83);note(83,at(9,B),.45,'square',.06,76)}
 if(i===2){const B=150; // music box waltz that gets cheeky
  [[84,0],[88,1],[91,2],[89,3],[86,4],[83,5],[84,6],[88,7],[91,8],[96,9,2.5]].forEach(([n,b,d=1])=>{note(n,at(b,B),d*.6,'sine',.17);note(n+12,at(b,B),.2,'triangle',.05)});
  for(let b=0;b<9;b+=3){note(48+(b===3?7:0),at(b,B),.5,'triangle',.25);for(const k of[1,2])for(const n of[64,67])note(n-(b===3?1:0),at(b+k,B),.18,'triangle',.07)}
  hiss(at(10.5,B),.3,.12,500,'bandpass',8,1400)}
 if(i===3){const B=116; // biker: engine rev, then distorted power chords
  note(28,t0,1.1,'sawtooth',.3,47);hiss(t0,1.1,.2,200,'lowpass',.8,900);
  for(let b=2;b<9.5;b+=.5){const n=[40,40,43,40,45,40,46,45][(b*2)%8|0];for(const x of[0,7,12])note(n+x,at(b,B),.2,'sawtooth',.11);hat(at(b,B))}
  for(let b=2;b<9;b+=2){kick(at(b,B),.8);snare(at(b+1,B),.4)}for(const n of[40,47,52])note(n,at(9.5,B),.9,'sawtooth',.13)}
 if(i===4){const B=150; // chiptune: keen arpeggios and a stumble
  const seq=[72,76,79,84,79,76,74,77,81,86,81,77,76,79,83,88];for(let k=0;k<36;k++)note(seq[k%16],at(k*.25,B),.09,'square',.06);
  [48,50,52,53,55,55,48,48,48].forEach((n,b)=>{note(n,at(b,B),.22,'triangle',.3);hat(at(b+.5,B),.1)});
  note(96,at(9,B),.08,'square',.08);note(84,at(9.3,B),.08,'square',.08);note(100,at(9.6,B),.5,'square',.08)}
 if(i===5){const B=140; // wizard flex: an original half-time hip-hop beat, sliding 808s and dark bells
  [[0,33,1.4],[1.5,33,.4],[2.75,36,1.1,31],[4,29,1.6],[6,31,.5],[6.75,40,1.1,28],[8,33,1.4],[9.75,36,.5],[10.5,33,1.1,21]].forEach(([b,n,d,e])=>{note(n,at(b,B),d*60/B,'sine',.55,e);note(n+12,at(b,B),d*30/B,'triangle',.09);kick(at(b,B),.45)});
  for(let b=2;b<11.5;b+=4){snare(at(b,B),.34);hiss(at(b,B),.09,.2,1100,'bandpass',1.5);hiss(at(b,B)+.012,.09,.16,1300,'bandpass',1.5)}
  for(let b=0;b<11.5;b+=.5)hat(at(b,B),b%1?.05:.085);for(const b of[3.5,7.25,11])for(let k=0;k<4;k++)hat(at(b+k*.125,B),.04+k*.012);
  [[81,.5],[84,1],[83,2.25],[76,3],[81,4.5],[88,5],[86,6.25],[83,7.5],[81,8.5],[84,9],[89,10],[88,10.75]].forEach(([n,b])=>{note(n,at(b,B),.5,'sine',.1);note(n+19,at(b,B),.16,'sine',.03)})}
 if(i===6){const B=96; // beach mystic: hand drums, breathy flute, drone
  for(const n of[38,45,50]){note(n,t0,4.8,'sine',.14);note(n+.1,t0,4.8,'sawtooth',.015)}
  [0,.75,1.5,2,2.5,3.25,4,4.75,5.5,6,6.5,7,7.25,7.5].forEach((b,k)=>{tone(bus,k%3?190:120,at(b,B),.18,'sine',.4,k%3?150:80);hiss(at(b,B),.03,.08,1500,'bandpass',2)});
  [[74,.5,1],[77,1.5,.5],[81,2,1.5],[79,3.5,.5],[77,4,.5],[74,4.5,1],[69,5.5,.5],[74,6,1.8]].forEach(([n,b,d])=>{note(n,at(b,B),d*60/B,'sine',.14);hiss(at(b,B),d*.4,.025,hz(n),'bandpass',12)});
  for(let b=0;b<7.5;b+=.5)hiss(at(b,B),.05,.04,9000)}
 if(i===7){const B=100; // funk: slap bass, clipped clav stabs, a fat backbeat
  [[36,0],[48,.5],[36,1.25],[39,1.75],[41,2],[43,2.75],[46,3.5],[48,3.75],[36,4],[48,4.5],[36,5.25],[39,5.75],[41,6],[43,6.75],[34,7.25],[36,7.75]].forEach(([n,b])=>note(n,at(b,B),.17,'sawtooth',.22,n-.5));
  for(let b=0;b<8;b++){if(b%2){snare(at(b,B),.35);for(const n of[63,67,70])note(n,at(b+.5,B),.07,'square',.04)}else kick(at(b,B),.8);for(let k=0;k<4;k++)hat(at(b+k*.25,B),k===2?.1:.05)}}
 if(i===8){ // Amethyst: her flip phone rings once, a click as she answers, a beat of silence, she says her line (voice.js, 2.3 s in), then a slinky bass with finger snaps
  const ph=ac.createBiquadFilter();ph.type='bandpass';ph.frequency.value=1900;ph.Q.value=.6;ph.connect(bus); // a small tinny speaker
  for(const r of[0])[[76,0],[83,.09],[88,.18],[87,.27],[83,.36],[80,.45],[83,.54],[88,.63]].forEach(([n,b])=>{tone(ph,hz(n),t0+r+b,.11,'square',.3,hz(n));tone(ph,hz(n+12),t0+r+b,.08,'triangle',.22,hz(n+12))});
  for(const r of[0])for(let k=0;k<11;k++)tone(bus,150,t0+r+k*.068,.05,'triangle',.07,140); // it buzzes in her hand
  hiss(t0+.92,.02,.3,3200,'bandpass',3);hiss(t0+.99,.035,.4,1700,'bandpass',4);tone(bus,1480,t0+1.1,.09,'sine',.09,1480);
  const S=t0+3.4,q=.27;[[0,33,.4],[1.5,36,.18],[2,38,.3],[3,33,.18],[3.5,31,.16],[4,33,1]].forEach(([b,n,d])=>{tone(bus,hz(n),S+b*q,d,'sine',.55,hz(n)*.99);tone(bus,hz(n+12),S+b*q,d*.7,'sawtooth',.05,hz(n+12)*.99)});
  for(const b of[1,3,5])hiss(S+b*q,.045,.34,2300,'bandpass',5);for(const n of[60,64,67,71])tone(bus,hz(n),S+4*q,1.1,'triangle',.05,hz(n)*.998)}}
