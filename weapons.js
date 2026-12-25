// Detailed weapon models, one merged mesh each. u = distance forward, y = up, x = across. Origin is the grip.
const GUNMETAL=0x424244,EDGE=0x6e6d6b,BLACK=0x1d1c1d,POLY=0x302f30,GLASS=0x3f7f9c,GOLD=0xd99a2b,STEELW=0xb4b3b0,WOOD=0x6b4024,WOODHI=0x8a5631,BRASS=0xb08a3c;
function Kit(){const pos=[],nor=[],col=[],c=new THREE.Color();
 const put=(g,hex)=>{if(g.index)g=g.toNonIndexed();g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array;c.setHex(hex);for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);nor.push(n[i],n[i+1],n[i+2]);col.push(c.r,c.g,c.b)}};
 const k={
  add(g,hex){put(g,hex);return k},
  box(hex,u,y,lu,h,w,x=0,pitch=0){const g=new THREE.BoxGeometry(w,h,lu);g.rotateX(pitch);g.translate(x,y,-u);put(g,hex);return k},
  side(hex,pts,w,x=0,bevel=.004){const s=new THREE.Shape();pts.forEach(([u,y],i)=>i?s.lineTo(u,y):s.moveTo(u,y));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,w-bevel*2),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:1});g.translate(0,0,-(w-bevel*2)/2);g.rotateY(Math.PI/2);g.translate(x,0,0);put(g,hex);return k},
  tube(hex,u0,u1,y,r,x=0,seg=14){const g=new THREE.CylinderGeometry(r,r,u1-u0,seg);g.rotateX(Math.PI/2);g.translate(x,y,-(u0+u1)/2);put(g,hex);return k},
  pin(hex,u,y,r,w,x=0,seg=10){const g=new THREE.CylinderGeometry(r,r,w,seg);g.rotateZ(Math.PI/2);g.translate(x,y,-u);put(g,hex);return k},
  // a straight limb from a to b, used for arms
  limb(hex,a,b,t){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),g=new THREE.BoxGeometry(t,d.length(),t);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);put(g,hex);return k},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}};
 return k}
function rifleMag(k){k
  .side(GUNMETAL,[[.092,-.05],[.178,-.05],[.186,-.12],[.204,-.19],[.235,-.268],[.152,-.292],[.122,-.21],[.104,-.13]],.046)
  .side(EDGE,[[.118,-.06],[.128,-.06],[.142,-.16],[.18,-.27],[.17,-.273],[.132,-.165]],.052,0,0).side(EDGE,[[.152,-.06],[.162,-.06],[.176,-.155],[.214,-.262],[.204,-.265],[.166,-.16]],.052,0,0);return k}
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
  .box(GUNMETAL,.041,.228,.062,.012,.074).box(GLASS,.05,.182,.004,.074,.053)
  .box(BLACK,-.09,.096,.05,.012,.075).box(GOLD,.075,.128,.012,.012,.064);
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
 return k.geo()}
function smgMag(k){return k.side(BLACK,[[.098,.022],[.146,.022],[.158,-.2],[.108,-.205]],.038).box(EDGE,.133,-.21,.06,.014,.044)}
function smgGeo(noMag){const k=Kit();if(!noMag)smgMag(k);
 k.side(GUNMETAL,[[-.09,.02],[.19,.02],[.19,.085],[-.07,.085],[-.09,.065]],.062).side(GUNMETAL,[[.19,.025],[.27,.032],[.27,.078],[.19,.085]],.054)
  .tube(BLACK,.27,.33,.055,.017).tube(GUNMETAL,.3,.335,.055,.023)
  .side(POLY,[[-.05,.022],[.01,.022],[-.012,-.04],[-.035,-.13],[-.095,-.124],[-.072,-.06]],.048)
  .box(GUNMETAL,.045,-.012,.08,.008,.016).box(GUNMETAL,.08,.006,.008,.04,.016)
  .side(POLY,[[.172,.022],[.21,.022],[.222,-.09],[.19,-.095]],.04)
  .tube(EDGE,-.27,-.09,.068,.008).tube(EDGE,-.27,-.09,.028,.008).box(BLACK,-.275,.046,.018,.075,.04)
  .box(BLACK,.05,.092,.24,.012,.034).box(GUNMETAL,.01,.114,.04,.032,.042).box(BLACK,.18,.108,.012,.022,.012);
 for(const s of[-1,1])for(let u=.02;u<.17;u+=.035)k.box(BLACK,u,.055,.018,.014,.004,s*.033);
 return k.geo()}
function shotgunGeo(){const k=Kit();
 k.side(GUNMETAL,[[-.1,-.01],[.17,-.01],[.17,.08],[-.07,.084],[-.1,.06]],.066)
  .tube(BLACK,.17,.66,.058,.023).tube(EDGE,.648,.664,.058,.027).tube(GUNMETAL,.17,.56,.012,.021).tube(EDGE,.55,.565,.012,.025)
  .tube(WOOD,.27,.45,.012,.038,0,10).box(GOLD,.64,.087,.008,.012,.008)
  .side(WOOD,[[-.1,.06],[-.2,.045],[-.42,.03],[-.43,-.11],[-.37,-.118],[-.17,-.04],[-.09,-.075],[-.05,-.075],[-.025,-.012],[-.1,-.01]],.056)
  .box(BLACK,-.437,-.042,.016,.15,.06).box(GUNMETAL,.035,-.035,.085,.008,.016).box(GUNMETAL,.076,-.022,.008,.03,.016).box(BLACK,.02,-.02,.01,.026,.01,0,.3)
  .box(BLACK,.05,.035,.07,.028,.07);
 for(let u=.285;u<.44;u+=.03)k.tube(WOODHI,u,u+.012,.012,.041,0,10);
 for(let i=0;i<4;i++)k.tube(0x9a2f22,-.06+i*.042,-.026+i*.042,.03,.013,-.046,8);
 return k.geo()}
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
 return k.geo()}
const magGeos={};const magGeoFor=i=>magGeos[i]||(magGeos[i]=(i===0?rifleMag:smgMag)(Kit()).geo());
const WEAPON_GEO=[rifleGeo,revolverGeo,knifeGeo,smgGeo,shotgunGeo,sniperGeo];
