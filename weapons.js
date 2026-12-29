// Detailed weapon models, one merged mesh each. u = distance forward, y = up, x = across. Origin is the grip.
const GUNMETAL=0x3d3f43,EDGE=0x7d7c79,BLACK=0x19181a,POLY=0x302f30,GLASS=0x3f7f9c,GOLD=0xd99a2b,STEELW=0xb4b3b0,WOOD=0x6b4024,WOODHI=0x8a5631,BRASS=0xb08a3c;
let LITE=false,SKIN=null;const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function Kit(){let _wn=0;const pos=[],nor=[],col=[],c=new THREE.Color(),w=new THREE.Color(0xd9d3c6);
 // mode: 'x' bevel faces have a sideways normal (extruded profiles), 'any' two strong components (chamfered boxes), 0 none
 const put=(g,hex,mode=0,tone=1)=>{if(SKIN&&SKIN.map[hex]!==undefined)hex=SKIN.map[hex];if(g.index)g=g.toNonIndexed();g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array;const t=tone*(1+(hash(++_wn)-.5)*.07);
  for(let i=0;i<p.length;i+=9){const nx=n[i],ny=n[i+1],nz=n[i+2],ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
   let bev=false;if(mode==='x')bev=ax>.2&&ax<.93;else if(mode==='any'){const m=(ax>.25)+(ay>.25)+(az>.25);bev=m>=2}
   c.setHex(hex).multiplyScalar(t*(1-.16*Math.max(0,-ny)));if(bev)c.lerp(w,.2);
   for(let j=0;j<9;j+=3){pos.push(p[i+j],p[i+j+1],p[i+j+2]);nor.push(n[i+j],n[i+j+1],n[i+j+2]);col.push(c.r,c.g,c.b)}}};
 const k={
  add(g,hex){put(g,hex);return k},
  box(hex,u,y,lu,h,w,x=0,pitch=0){if(LITE&&lu*h*w<7e-6)return k;if(LITE||Math.min(lu,h,w)<.0075){const g=new THREE.BoxGeometry(w,h,lu);g.rotateX(pitch);g.translate(x,y,-u);put(g,hex);return k}
   const r=Math.min(.0042,Math.min(lu,h,w)*.28),sh=new THREE.Shape();sh.moveTo(-w/2,-h/2);sh.lineTo(w/2,-h/2);sh.lineTo(w/2,h/2);sh.lineTo(-w/2,h/2);
   const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.0005,lu-r*2),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelOffset:-r,bevelSegments:1});g.translate(0,0,-(lu-r*2)/2);g.rotateX(pitch);g.translate(x,y,-u);put(g,hex,'any');return k},
  side(hex,pts,w,x=0,bevel=.004){const s=new THREE.Shape();pts.forEach(([u,y],i)=>i?s.lineTo(u,y):s.moveTo(u,y));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,w-bevel*2),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:1});g.translate(0,0,-(w-bevel*2)/2);g.rotateY(Math.PI/2);g.translate(x,0,0);put(g,hex,'x');return k},
  tube(hex,u0,u1,y,r,x=0,seg=18){const g=new THREE.CylinderGeometry(r,r,u1-u0,LITE?8:Math.max(seg,r>.02?20:12));g.rotateX(Math.PI/2);g.translate(x,y,-(u0+u1)/2);put(g,hex);return k},
  pin(hex,u,y,r,w,x=0,seg=12){const g=new THREE.CylinderGeometry(r,r,w,seg);g.rotateZ(Math.PI/2);g.translate(x,y,-u);put(g,hex);return k},
  // a tapered tube (cone frustum) along the barrel axis
  cone(hex,u0,u1,y,r0,r1,x=0,seg=16){const g=new THREE.CylinderGeometry(r1,r0,u1-u0,seg);g.rotateX(Math.PI/2);g.translate(x,y,-(u0+u1)/2);put(g,hex);return k},
  // a ring of small round dots on a flat panel (grip stipple, checkering): n columns across, rows along a slanted strip
  dots(hex,pts,r,x,d=.003){if(LITE)return k;for(const[u,y]of pts){const g=new THREE.CylinderGeometry(r,r,d,6);g.rotateZ(Math.PI/2);g.translate(x,y,-u);put(g,hex)}return k},
  // a straight limb from a to b, used for arms
  limb(hex,a,b,t){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),g=new THREE.BoxGeometry(t,d.length(),t);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);put(g,hex);return k},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}};
 return k}
function rifleMag(k){k
  .side(GUNMETAL,[[.092,-.05],[.178,-.05],[.186,-.12],[.204,-.19],[.235,-.268],[.152,-.292],[.122,-.21],[.104,-.13]],.046)
  .side(EDGE,[[.118,-.06],[.128,-.06],[.142,-.16],[.18,-.27],[.17,-.273],[.132,-.165]],.052,0,0).side(EDGE,[[.152,-.06],[.162,-.06],[.176,-.155],[.214,-.262],[.204,-.265],[.166,-.16]],.052,0,0)
  .box(BLACK,.2,-.285,.062,.014,.052).box(GUNMETAL,.205,-.062,.07,.01,.05);
 for(const y of[-.1,-.16,-.22])k.box(0x2a2a2c,.134+(-.1-y)*-.42+.052,y,.008,.01,.04,0,0).dots(EDGE,[[.2+(y+.1)*-.2,y-.01]],.004,.0245,.003).dots(EDGE,[[.2+(y+.1)*-.2,y-.01]],.004,-.0245,.003);return k}
function rifleGeo(noMag){const k=Kit();if(!noMag)rifleMag(k);
 k.side(GUNMETAL,[[-.1,.022],[.215,.022],[.215,-.045],[.19,-.055],[.085,-.055],[.06,-.022],[-.1,-.022]],.064)
  .side(GUNMETAL,[[-.1,.022],[.225,.022],[.225,.088],[-.075,.088],[-.1,.066]],.07)
  .box(EDGE,.06,.022,.32,.006,.074).box(BLACK,.075,.055,.09,.026,.074).pin(EDGE,-.075,.006,.011,.074).pin(EDGE,.19,.006,.011,.074).pin(EDGE,.02,0,.016,.072).box(EDGE,.035,0,.04,.009,.076)
  .side(POLY,[[-.062,-.02],[-.002,-.02],[-.018,-.06],[-.05,-.172],[-.112,-.166],[-.086,-.085]],.052)
  .box(GUNMETAL,.035,-.068,.085,.009,.018).box(GUNMETAL,.075,-.045,.009,.05,.018).box(BLACK,.024,-.042,.011,.035,.012,0,.35)
  .tube(GUNMETAL,-.24,-.095,.052,.025)
  .side(POLY,[[-.44,.09],[-.255,.09],[-.19,.078],[-.19,.022],[-.265,.012],[-.365,-.078],[-.44,-.1]],.062)
  .side(BLACK,[[-.39,.04],[-.29,.04],[-.36,-.035],[-.39,-.04]],.066,0,0).box(EDGE,-.34,.088,.17,.008,.05).box(BLACK,-.448,-.004,.018,.195,.064)
  // handguard with vent slots and rails
  .side(GUNMETAL,[[.225,.012],[.49,.012],[.5,.028],[.5,.076],[.485,.088],[.225,.088]],.074);
 for(const s of[-1,1]){for(let u=.26;u<.47;u+=.052)k.box(BLACK,u,.064,.036,.018,.004,s*.0385);for(let u=.245;u<.485;u+=.024)k.box(EDGE,u,.032,.012,.022,.012,s*.04);k.box(GUNMETAL,.365,.032,.25,.012,.008,s*.037)}
 k.box(GUNMETAL,.205,.095,.6,.014,.038);for(let u=-.085;u<.5;u+=.022)k.box(EDGE,u,.107,.011,.011,.044);
 k.box(GUNMETAL,.355,.003,.24,.012,.04);for(let u=.25;u<.48;u+=.022)k.box(EDGE,u,-.008,.011,.011,.044);
 k.tube(BLACK,.49,.6,.05,.019).tube(GUNMETAL,.535,.565,.05,.027).tube(GUNMETAL,.6,.69,.05,.028);
 for(const s of[-1,1])for(let u=.622;u<.68;u+=.02)k.box(BLACK,u,.05,.008,.034,.004,s*.027);
 // flip-up front sight
 k.box(GUNMETAL,.455,.126,.04,.028,.04).box(BLACK,.455,.15,.014,.026,.012).pin(EDGE,.455,.126,.01,.05)
 // holographic sight
  .box(GUNMETAL,.035,.128,.135,.03,.062).box(EDGE,.035,.114,.15,.008,.05).pin(EDGE,.07,.128,.013,.02,.038).pin(EDGE,.005,.128,.013,.02,.038)
  .side(GUNMETAL,[[.0,.143],[.092,.143],[.092,.19],[.07,.232],[.012,.232],[.0,.205]],.011,-.032).side(GUNMETAL,[[.0,.143],[.092,.143],[.092,.19],[.07,.232],[.012,.232],[.0,.205]],.011,.032)
  .box(GUNMETAL,.041,.228,.062,.012,.074)
  .box(BLACK,-.09,.096,.05,.012,.075).box(GOLD,.075,.128,.012,.012,.064);
 // ejection port with dust cover, charging handle, selector, mag release, bolt release
 k.box(BLACK,.075,.05,.1,.03,.004,.0355).box(EDGE,.075,.068,.1,.004,.006,.0357).pin(EDGE,.03,.052,.004,.008,.0365)
  .box(GUNMETAL,-.1,.112,.034,.014,.052).box(EDGE,-.118,.112,.014,.02,.014,.027).box(EDGE,-.118,.112,.014,.02,.014,-.027)
  .box(EDGE,.0,.012,.034,.012,.008,-.0385).box(BLACK,.0,.012,.012,.026,.006,-.0392,.5).box(GOLD,-.02,.012,.006,.006,.004,-.0392)
  .box(EDGE,.1,-.026,.02,.016,.01,.0385).box(EDGE,.07,.002,.02,.008,.01,-.0385).pin(EDGE,.07,.002,.006,.006,-.0392)
  .pin(BRASS,.135,.03,.0045,.078).pin(EDGE,.19,.03,.004,.078);
 // pistol grip stipple and stock hardware
 for(const s of[-1,1]){const d=[];for(let r=0;r<6;r++){const y=-.05-r*.02,uc=-.046-(r*.02)*.33;for(let q=-1;q<=1;q++)d.push([uc+q*.014,y])}k.dots(BLACK,d,.0043,s*.0265,.005)}
 k.box(BLACK,-.285,.07,.05,.012,.056).box(EDGE,-.30,.0,.012,.012,.058).pin(EDGE,-.265,.004,.008,.07)
  .pin(GUNMETAL,.455,.012,.01,.075).box(EDGE,.4,-.012,.012,.03,.012).tube(EDGE,.496,.512,.05,.032)
  .box(GUNMETAL,.44,.028,.02,.01,.075).box(BLACK,.2,.034,.016,.04,.072)
  .tube(EDGE,.66,.672,.05,.0235).tube(BLACK,.69,.694,.05,.0225);
 // magwell flare and trigger guard front
 k.box(GUNMETAL,.145,-.052,.012,.012,.074);
 return k.geo()}
function revolverGeo(){const k=Kit(),oct=(r,n=6)=>[...Array(n)].map((_,i)=>[Math.cos(i/n*7-.0),Math.sin(i/n*7)]);
 k.tube(GUNMETAL,.09,.33,.052,.02).box(GUNMETAL,.21,.073,.24,.012,.022);for(let u=.11;u<.31;u+=.032)k.box(BLACK,u,.08,.018,.003,.012);
 k.tube(BLACK,.325,.336,.052,.012).tube(EDGE,.318,.33,.052,.022)
  .side(GUNMETAL,[[.09,.034],[.315,.034],[.315,.018],[.29,.008],[.11,.008]],.028).tube(EDGE,.1,.27,.017,.006,.012).side(BLACK,[[.285,.078],[.318,.078],[.315,.104],[.3,.104]],.008,0,0).box(GOLD,.31,.099,.006,.008,.01)
  // frame
  .side(GUNMETAL,[[-.055,.07],[.1,.078],[.1,.006],[.075,-.012],[.005,-.016],[-.02,-.035],[-.065,-.03],[-.072,.03]],.03)
  .box(BLACK,.033,.034,.098,.076,.031)
  // cylinder with flutes
  .tube(STEELW,-.008,.075,.036,.044,0,18);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5;k.box(EDGE,.022,.036+Math.sin(a)*.042,.06,.012,.012,Math.cos(a)*.042)}
 for(const s of[-1,1])k.box(GUNMETAL,.03,.082,.145,.014,.012,s*.004);
 k.side(EDGE,[[-.055,.062],[-.035,.078],[-.058,.108],[-.092,.112],[-.09,.098],[-.07,.094]],.014) // hammer
  .box(GUNMETAL,.045,-.058,.075,.008,.014).box(GUNMETAL,.082,-.036,.008,.05,.014).box(BLACK,.033,-.034,.01,.038,.01,0,.3)
  .side(WOOD,[[-.066,.028],[-.018,.0],[-.022,-.035],[-.042,-.085],[-.05,-.155],[-.075,-.17],[-.128,-.158],[-.118,-.09],[-.09,-.03]],.046)
  .side(WOODHI,[[-.062,-.02],[-.042,-.035],[-.062,-.09],[-.072,-.145],[-.105,-.14],[-.096,-.085]],.05,0,0)
  .pin(BRASS,-.072,-.075,.011,.054).pin(EDGE,-.028,.012,.008,.035).pin(EDGE,.078,.02,.008,.035).box(GOLD,.085,.062,.01,.01,.033);
 // chambers in the cylinder face, rear sight notch, ejector rod head, front blade, grip grooves, lanyard ring, hammer spur ridges
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5;k.tube(BLACK,.074,.0775,.036+Math.sin(a)*.03,.0095,Math.cos(a)*.03,10)}
 k.box(BLACK,-.052,.078,.02,.008,.024).tube(EDGE,.262,.286,.017,.0095,.012).tube(GUNMETAL,.28,.33,.052,.0235).box(BLACK,.326,.094,.012,.03,.006)
  .box(EDGE,.06,.044,.03,.008,.034).box(BLACK,.09,.04,.052,.012,.036)
  .box(GUNMETAL,.255,.04,.045,.012,.034).tube(EDGE,.1,.13,.017,.011,.012);
 for(const s of[-1,1])for(let y=-.058;y>-.15;y-=.02){const uc=-.054-(-.058-y)*.42;k.box(0x2f1a0e,uc,y,.04,.0045,.003,s*.0235)}
 k.pin(EDGE,-.118,-.168,.013,.008,0,10).pin(BLACK,-.118,-.168,.006,.012,0,8)
  .box(EDGE,-.098,.108,.026,.008,.008).box(EDGE,-.076,.112,.014,.004,.014);
 return k.geo()}
function knifeGeo(){const k=Kit();
 k.side(STEELW,[[.022,-.03],[.215,-.036],[.3,-.018],[.375,.026],[.29,.02],[.235,.024],[.22,.036],[.022,.036]],.012,0,.005)
  .side(0xe6e5e2,[[.03,-.03],[.215,-.036],[.3,-.018],[.375,.026],[.28,-.004],[.2,-.018],[.03,-.015]],.0125,0,0)
  .box(BLACK,.11,.008,.15,.012,.0135);
 for(let u=.04;u<.15;u+=.022)k.side(GUNMETAL,[[u,.034],[u+.022,.034],[u+.004,.052]],.009,0,0);
 k.box(GUNMETAL,.012,.0,.022,.11,.034).box(EDGE,.012,.058,.028,.014,.038).box(EDGE,.012,-.058,.028,.014,.038)
  .tube(POLY,-.135,.0,0,.022,0,10);
 for(let u=-.12;u<-.005;u+=.022)k.tube(BLACK,u,u+.01,0,.0255,0,10);
 k.tube(GUNMETAL,-.17,-.135,0,.027,0,8).pin(BLACK,-.153,0,.008,.058).box(GOLD,.04,-.012,.026,.008,.0128);
 // guard rivets, forward quillon hook, spine bevel, pommel point and lanyard hole, sharpened edge line, ricasso stamp
 for(const y of[-.04,.04])k.pin(EDGE,.012,y,.006,.034,0,8);
 k.box(GUNMETAL,.036,.056,.012,.012,.024).box(GUNMETAL,.036,-.058,.012,.012,.024)
  .box(0x2c2d2f,.11,.012,.14,.006,.0135).tube(EDGE,-.178,-.17,0,.016,0,10).pin(BLACK,-.12,0,.0065,.05,0,8).box(BLACK,.035,.012,.02,.006,.012);
 return k.geo()}

// ---- SMG skins: a colour swap (map) plus a few cheap decorations (extra), same shape, same hit boxes, same one draw call ----
const BONE=0xe6dcc6,INK=0x14110f;
const SMG_SKINS={
 goldrush:{name:'Gold Rush',map:{[GUNMETAL]:0xc4932a,[EDGE]:0xf1d37c,[POLY]:0x2c241a,[BLACK]:0x1d1812,[0x2b2a2c]:0x8a6a1e},
  extra(k){for(const s of[-1,1]){const x=s*.0322;
   k.box(0xf1d37c,.05,.07,.15,.004,.004,x).box(0xf1d37c,.05,.03,.15,.004,.004,x).box(0x8a6a1e,.14,.052,.012,.05,.004,x).box(0xf1d37c,-.04,.052,.012,.05,.004,x)
    .box(0xb3202a,.05,.052,.014,.014,.005,x).box(0xf1d37c,.05,.052,.03,.004,.006,x).box(0xf1d37c,.05,.052,.004,.03,.006,x);
   for(let u=.2;u<.265;u+=.02)k.box(0xf1d37c,u,.055,.008,.03,.004,s*.0275)}
   k.box(0xf1d37c,-.27,.082,.02,.006,.036).box(0xb3202a,.0,.1,.02,.01,.02)}},
 sugarskull:{name:'Sugar Skull',map:{[GUNMETAL]:0xe6dcc6,[EDGE]:0xf8f2e4,[POLY]:0x231d1a,[BLACK]:0x171210,[0x2b2a2c]:0xb7ab94},
  extra(k){for(const s of[-1,1]){const x=s*.0322,x2=s*.0328;
   k.box(INK,.07,.054,.1,.052,.004,x).box(BONE,.07,.064,.056,.034,.005,x2).box(BONE,.07,.04,.036,.014,.005,x2)
    .box(INK,.056,.065,.012,.014,.006,x2).box(INK,.084,.065,.012,.014,.006,x2).box(INK,.07,.056,.006,.008,.006,x2);
   for(const u of[.058,.066,.074,.082])k.box(INK,u,.04,.003,.012,.006,x2);
   k.box(0xe07a1f,.12,.072,.012,.012,.005,x2).box(0xe07a1f,.02,.072,.012,.012,.005,x2).box(0xb3202a,.12,.036,.012,.012,.005,x2).box(0xb3202a,.02,.036,.012,.012,.005,x2);
   for(let u=.215;u<.27;u+=.018)k.box(INK,u,.055,.008,.03,.004,s*.0275)}
   k.box(0xb3202a,-.0,.1,.014,.012,.012)}}
};
function smgMag(k,sk){k.side(BLACK,[[.098,.022],[.146,.022],[.158,-.2],[.108,-.205]],.038).box(EDGE,.133,-.21,.06,.014,.044).box(GUNMETAL,.122,.018,.07,.012,.046);
 for(const y of[-.05,-.09,-.13,-.17])k.box(0x2b2a2c,.124+(-.05-y)*.18+.008,y,.008,.012,.04,0);k.dots(EDGE,[[.127,-.1],[.139,-.16]],.004,.02,.003).dots(EDGE,[[.127,-.1],[.139,-.16]],.004,-.02,.003);if(sk&&sk.mag)sk.mag(k);return k}
function smgGeo(noMag,skin){const sk=skin?SMG_SKINS[skin]:null;SKIN=sk;try{const g=smgBuild(noMag,sk);return g}finally{SKIN=null}}
function smgBuild(noMag,sk){const k=Kit();if(!noMag)smgMag(k,sk);
 k.side(GUNMETAL,[[-.09,.02],[.19,.02],[.19,.085],[-.07,.085],[-.09,.065]],.062).side(GUNMETAL,[[.19,.025],[.27,.032],[.27,.078],[.19,.085]],.054)
  .tube(BLACK,.27,.33,.055,.017).tube(GUNMETAL,.3,.335,.055,.023)
  .side(POLY,[[-.05,.022],[.01,.022],[-.012,-.04],[-.035,-.13],[-.095,-.124],[-.072,-.06]],.048)
  .box(GUNMETAL,.045,-.012,.08,.008,.016).box(GUNMETAL,.08,.006,.008,.04,.016)
  .side(POLY,[[.172,.022],[.21,.022],[.222,-.09],[.19,-.095]],.04)
  .tube(EDGE,-.27,-.09,.068,.008).tube(EDGE,-.27,-.09,.028,.008).box(BLACK,-.275,.046,.018,.075,.04)
  .box(BLACK,.05,.092,.24,.012,.034).box(GUNMETAL,.01,.114,.04,.032,.042).box(BLACK,.18,.108,.012,.022,.012);
 for(const s of[-1,1])for(let u=.02;u<.17;u+=.035)k.box(BLACK,u,.055,.018,.014,.004,s*.033);
 // ejection port, cocking handle, selector, shroud vents, sights, grip stipple, foregrip grooves, barrel nut
 k.box(BLACK,.07,.062,.08,.026,.004,.0315).box(EDGE,-.06,.098,.026,.012,.014,-.026).box(EDGE,-.075,.098,.01,.018,.04)
  .box(EDGE,-.01,.04,.03,.01,.008,-.0335).box(GOLD,.0,.04,.006,.006,.004,-.0338)
  .tube(GUNMETAL,.27,.3,.055,.02).tube(EDGE,.33,.345,.055,.0215).tube(BLACK,.345,.35,.055,.012)
  .box(EDGE,.23,.108,.012,.024,.016).box(BLACK,.23,.128,.01,.012,.006).box(GUNMETAL,-.02,.108,.008,.036,.038)
  .box(BLACK,-.02,.14,.008,.016,.006);
 for(const s of[-1,1]){const d=[];for(let r=0;r<5;r++){const y=-.045-r*.018,uc=-.05-(r*.018)*.3;for(let q=-1;q<=1;q++)d.push([uc+q*.012,y])}k.dots(BLACK,d,.0038,s*.0245,.005)}
 for(const s of[-1,1])for(let y=-.03;y>-.08;y-=.012)k.box(BLACK,.2+(-.03-y)*-.2,y,.03,.004,.003,s*.0205);
 k.box(GUNMETAL,.135,-.002,.03,.014,.058);
 if(sk&&sk.extra)sk.extra(k);
 return k.geo()}
function shotgunGeo(){const k=Kit();
 k.side(GUNMETAL,[[-.1,-.01],[.17,-.01],[.17,.08],[-.07,.084],[-.1,.06]],.066)
  .tube(BLACK,.17,.66,.058,.023).tube(EDGE,.648,.664,.058,.027).tube(GUNMETAL,.17,.56,.012,.021).tube(EDGE,.55,.565,.012,.025)
  .box(GOLD,.64,.087,.008,.012,.008)
  .side(WOOD,[[-.1,.06],[-.2,.045],[-.42,.03],[-.43,-.11],[-.37,-.118],[-.17,-.04],[-.09,-.075],[-.05,-.075],[-.025,-.012],[-.1,-.01]],.056)
  .box(BLACK,-.437,-.042,.016,.15,.06).box(GUNMETAL,.035,-.035,.085,.008,.016).box(GUNMETAL,.076,-.022,.008,.03,.016).box(BLACK,.02,-.02,.01,.026,.01,0,.3)
  .box(BLACK,.05,.035,.07,.028,.07);
 for(let i=0;i<4;i++)k.tube(0x9a2f22,-.06+i*.042,-.026+i*.042,.03,.013,-.046,8);
 // ejection port, loading gate, safety, twin action bars, barrel band and sights, stock checkering, recoil pad, swivels
 k.box(BLACK,.06,.04,.09,.03,.004,.0345).box(EDGE,.12,.028,.036,.016,.004,.0345).box(EDGE,.0,-.04,.02,.012,.01,.0).tube(EDGE,.0,.012,-.044,.006,0,8)
  .box(GUNMETAL,.18,.028,.12,.007,.007,.0).box(EDGE,.29,.034,.22,.008,.012,.016).box(EDGE,.29,.034,.22,.008,.012,-.016)
  .tube(GUNMETAL,.5,.52,.012,.026).tube(GUNMETAL,.5,.52,.058,.0275).tube(GOLD,.655,.664,.0845,.005).box(GUNMETAL,.2,.082,.38,.006,.012)
  .box(BLACK,-.12,.01,.03,.012,.058).tube(EDGE,.62,.66,.058,.0245).tube(BLACK,.648,.67,.058,.0165);
 for(const s of[-1,1])for(let y=-.01;y>-.08;y-=.014)for(let u=-.2;u>-.35;u-=.026)k.box(0x4a2a15,u+(-.01-y)*.2,y-(-.2-u)*.04,.014,.005,.003,s*.0285);
 k.pin(EDGE,-.43,.02,.01,.03,.03,8).pin(EDGE,.17,-.015,.01,.016,0,8).pin(GUNMETAL,.5,.0,.014,.012,0,8);
 return k.geo()}
// the pump forend is its own mesh so it can slide back and forth after every shot (body.js `pumpM`)
function shotgunPumpGeo(){const k=Kit();k.tube(WOOD,.27,.45,.012,.038,0,10);for(let u=.285;u<.44;u+=.03)k.tube(WOODHI,u,u+.012,.012,.041,0,10);return k.geo()}
const PUMP_TRAVEL=.12; // in the shotgun's own measurements: how far the forend slides back
let _pg=null;const pumpGeo=()=>_pg||(_pg=shotgunPumpGeo());
function sniperGeo(){const k=Kit();
 k.side(GUNMETAL,[[-.1,0],[.24,0],[.24,.07],[-.07,.07],[-.1,.052]],.06)
  .side(0x4a4c38,[[-.46,.055],[-.11,.055],[-.09,0],[-.04,-.01],[-.075,-.13],[-.135,-.122],[-.12,-.045],[-.2,-.03],[-.34,-.1],[-.46,-.105]],.052)
  .box(BLACK,-.467,-.025,.016,.165,.056).box(0x4a4c38,-.3,.072,.16,.026,.044)
  .side(0x4a4c38,[[.24,-.004],[.5,.01],[.5,.048],[.24,.055]],.056)
  .tube(GUNMETAL,.24,.82,.046,.015).tube(BLACK,.82,.9,.046,.026)
  .box(BLACK,.06,-.04,.075,.08,.038).box(GUNMETAL,.02,-.035,.06,.008,.014)
  // long scope
  .tube(BLACK,-.09,.22,.128,.028).tube(BLACK,.2,.3,.128,.042).tube(BLACK,-.15,-.08,.128,.036).tube(GLASS,.296,.303,.128,.036).tube(GLASS,-.153,-.149,.128,.029)
  .box(GUNMETAL,-.03,.087,.026,.04,.03).box(GUNMETAL,.15,.087,.026,.04,.03).box(EDGE,.06,.162,.03,.02,.03).pin(EDGE,.06,.128,.016,.082)
  .tube(EDGE,.06,.08,.035,.01,.052).box(BLACK,.07,.02,.02,.02,.05,.045)
  // folded bipod
  .box(GUNMETAL,.46,-.012,.16,.012,.014,-.018).box(GUNMETAL,.46,-.012,.16,.012,.014,.018);
 // bolt handle with knob, ejection port, scope turrets and rings, muzzle brake ports, forend rail, sling studs, magazine plate, cheek riser lines
 k.box(GUNMETAL,.02,.04,.028,.016,.05,.04,0).pin(EDGE,.02,.04,.012,.02,.058,10).pin(BLACK,.02,.04,.017,.022,.074,12)
  .box(BLACK,.11,.04,.1,.03,.004,.0315).box(EDGE,.11,.062,.1,.004,.006,.0323)
  .pin(EDGE,.0,.166,.014,.026,0,12).pin(EDGE,.07,.14,.012,.024,.04,12).pin(BLACK,.07,.14,.016,.01,.052,10)
  .tube(EDGE,.188,.2,.128,.044).tube(EDGE,.296,.308,.128,.044).tube(EDGE,-.095,-.083,.128,.034).tube(EDGE,.1,.108,.128,.031);
 for(const s of[-1,1])for(let u=.835;u<.89;u+=.018)k.box(BLACK,u,.046,.008,.04,.004,s*.0262);
 for(let u=.27;u<.48;u+=.024)k.box(EDGE,u,-.012,.01,.01,.04);
 k.box(BLACK,.2,-.058,.07,.01,.036).box(EDGE,.12,-.07,.058,.006,.04).pin(EDGE,.26,-.02,.006,.012,0,8).pin(EDGE,-.4,-.115,.006,.012,0,8)
  .box(GUNMETAL,.56,.042,.01,.02,.04).tube(EDGE,.77,.79,.046,.019).tube(EDGE,.5,.52,.046,.0195);
 for(const y of[-.01,.02,.05])k.box(0x383a2a,-.32,y,.1,.004,.003,.0285);
 return k.geo()}
const magGeos={};const magGeoFor=(i,sk='')=>magGeos[i+sk]||(magGeos[i+sk]=i===0?rifleMag(Kit()).geo():smgMagSkin(sk));
function smgMagSkin(sk){const d=SMG_SKINS[sk]||null;SKIN=d;try{return smgMag(Kit(),d).geo()}finally{SKIN=null}}
// Big Top Bazooka: the killstreak rocket launcher (Free For All only, never in a menu). Striped tube, brass funnel, bunting, top-hat sight and a clown-head rocket in the muzzle
const CRED=0xa8322a,CCREAM=0xe3d3ae,CBLUE=0x2f4d6b,CORANGE=0xc8691f,CNOSE=0xc4281f;
function rocketGeo(){const k=Kit(),ball=(hex,u,y,r,x=0,sy=1)=>{const g=new THREE.SphereGeometry(r,LITE?8:14,LITE?6:10);g.scale(1,sy,1);g.translate(x,y,-u);k.add(g,hex)};
 const Y=.1;
 // striped body, alternating red and cream rings
 for(let i=0;i<19;i++)k.tube(i%2?CCREAM:CRED,-.34+i*.06,-.34+(i+1)*.06,Y,.062);
 // brass: rear flare, front funnel, three bands
 k.cone(BRASS,-.46,-.34,Y,.095,.062).cone(BRASS,.8,1.08,Y,.064,.125);
 for(const u of[-.3,.25,.7])k.tube(BRASS,u,u+.035,Y,.07);
 // grips, shoulder pad
 k.box(0x3b2b1e,.12,Y-.1,.05,.1,.04).box(0x3b2b1e,.46,Y-.1,.04,.09,.04).box(0x3b2b1e,-.36,Y-.075,.1,.05,.06).box(BRASS,.12,Y-.045,.062,.012,.05);
 // bunting along the top and a top-hat sight
 if(!LITE){const cols=[CRED,CCREAM,BRASS,CBLUE];for(let i=0;i<11;i++){const g=new THREE.ConeGeometry(.018,.04,3);g.rotateX(Math.PI);g.translate(0,Y+.082,-(-.3+i*.1));k.add(g,cols[i%4])}
  k.tube(BLACK,-.02,.09,Y+.1,.034).tube(BLACK,-.03,.1,Y+.07,.05).pin(CRED,.035,Y+.077,.052,.02)}
 // the rocket in the funnel: striped body and a clown head
 for(let i=0;i<5;i++)k.tube(i%2?CCREAM:CRED,.88+i*.07,.88+(i+1)*.07,Y,.042);
 ball(CCREAM,1.3,Y,.095);ball(CNOSE,1.395,Y-.006,.03);ball(CORANGE,1.28,Y+.03,.04,-.085);ball(CORANGE,1.28,Y+.03,.04,.085);
 ball(0x1a1a1c,1.37,Y+.034,.012,-.04);ball(0x1a1a1c,1.37,Y+.034,.012,.04);
 {const g=new THREE.ConeGeometry(.06,.14,LITE?8:14);g.rotateX(-Math.PI/2);g.rotateY(0);g.translate(0,Y+.11,-1.26);k.add(g,CBLUE)}ball(BRASS,1.2,Y+.2,.022);
 return k.geo()}
const WEAPON_GEO=[rifleGeo,revolverGeo,knifeGeo,smgGeo,shotgunGeo,sniperGeo,rocketGeo];
// cheaper build of the same gun for the raider crowd
function WEAPON_LITE(i){LITE=true;try{return WEAPON_GEO[i]()}finally{LITE=false}}
