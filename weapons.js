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
  at:()=>pos.length/3,
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(k.rear)fitted.push({g,...k.rear,x:pos.slice(k.rear.a*3,k.rear.b*3)});return g}};
 return k}
// iron sights for every gun without glass: two thin plates at the back, shaped to suit each gun, and a small round hood at the front with a red-tipped post standing in the exact middle of it.
// y: height of the eye line. Back: u forward, half width of the gap, top of the gun there. Front: u, hood radius, top of the gun there
// the square is as wide as the circle looks: seen along the eye line, its inner edges touch the outer edge of the circle left, right and below. The plates stand closer to the eye, so they are set narrower by the
// ratio of the two distances. That ratio depends on how far away the gun is held, so `fitIrons` refits the square when your FOV, gun size or window shape changes
const AIM_D=1.05,fitted=[],squeeze=(D,o)=>(D-o.near-o.span)/(D-o.near);let fitAt=0;
function fitIrons(D){if(Math.abs(D-fitAt)<1e-4)return;fitAt=D;for(const o of fitted){const p=o.g.attributes.position,q=squeeze(D,o)/o.q;if(!(q>.3&&q<2))continue;for(let i=0;i<o.b-o.a;i++)p.setXY(o.a+i,o.x[i*3]*q,o.y+(o.x[i*3+1]-o.y)*q);p.needsUpdate=true}}
function irons(k,style,y,[bu,bt],[fu,r,ft]){const S=IRON[style],hex=S.hex,t=S.t,wide=WIDE[S.gun],fit={near:SIGHT[S.gun][2],span:(fu-bu-.012)*S.size,y,a:k.at()},q0=fit.q=squeeze(1.282,fit);const wire=S.wire||.0021,th=S.wire?.0016:.0032;if(wide)r=(wide/2-t)/q0-wire*1.857;const gap=(r+wire*1.857)*q0,F=y-gap-th/2,top=y+gap*S.up;
 // each plate is cut from its side view
 for(const d of[-1,1]){const s=new THREE.Shape();S.plate(F,top).forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));const g=new THREE.ExtrudeGeometry(s,LITE?{depth:t,bevelEnabled:false}:{depth:t-.0016,bevelEnabled:true,bevelThickness:.0008,bevelSize:.0008,bevelOffset:-.0008,bevelSegments:1});g.translate(0,0,-t/2);g.rotateY(Math.PI/2);
  const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)+d*(gap+t/2));g.translate(0,0,-bu);k.add(g,hex)}
 const w=(gap+t)*2;k.box(hex,bu+.003,F,.02,th,S.wire?w:w-.001);if(S.bead)for(const s of[-1,1])k.box(...S.bead(bu,y,s*(gap+t/2)));fit.b=k.at();if(!LITE)k.rear=fit;S.foot(k,bu,F,bt,w,gap,y,top);
 hood(k,y,fu,r,ft,wire)}
// the front circle with its red-tipped post
function hood(k,y,fu,r,ft,wire=.0021){const z=wire/.0021;
 const o=new THREE.TorusGeometry(r+wire*.857,wire,LITE?4:7,LITE?10:26);o.scale(1,1,2.6);o.translate(0,y,-fu);k.add(o,GUNMETAL);
 const b=y-r-.002;k.side(GUNMETAL,[[fu-.02,ft-.006],[fu+.014,ft-.006],[fu+.006,b],[fu-.007,b]],Math.min(.014,r*.75),0,.0015);
 k.box(BLACK,fu,y-r/2-.001*z,.0045,r-.002*z,.0026*Math.max(.5,z));const tip=new THREE.SphereGeometry(.0029*Math.max(.55,z),LITE?5:10,LITE?4:8);tip.translate(0,y,-fu+.0012);k.add(tip,0xff2f14)}
// SMG: a solid block across the back of the receiver, after the user's picture: thin outer walls, two rounded knurled posts inside them, the hood small between the posts.
// It is exactly as wide as the receiver (RW) and its back is flush with the receiver's back, so seen down the sights the two edges run into each other
function blockSight(k,y){const RW=.062,W=RW/2,back=-.09,base=.0895,floor=y-.0225,wall=.0046,n=LITE?2:6,P=Math.PI,
  ex=(s,hex,u0,len,bev)=>{const b=LITE?0:bev,g=new THREE.ExtrudeGeometry(s,b?{depth:len-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1}:{depth:len,bevelEnabled:false});g.translate(0,0,-(u0+len)+b);k.add(g,hex)},
  arc=(s,cx,cy,a0,a1,R)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;s.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R)}};
 k.box(GUNMETAL,back+.029,.0755,.058,.027,RW).box(BLACK,back+.029,.0893,.055,.0022,RW-.0035);
 // the plate at the back: a wide low window between two thin walls
 {const s=new THREE.Shape(),t=y+.0035,q=.0038,i=W-wall;s.moveTo(-W,base);s.lineTo(W,base);arc(s,W-q,t-q,0,P/2,q);s.lineTo(i,t);s.lineTo(i,floor+.003);arc(s,i-.003,floor+.003,0,-P/2,.003);arc(s,-i+.003,floor+.003,-P/2,-P,.003);s.lineTo(-i,t);arc(s,-W+q,t-q,P/2,P,q);s.lineTo(-W,base);ex(s,GUNMETAL,back,.05,.0014)}
 // the two posts, a little taller, standing just inside
 const a=.0128,b=W-wall+.0004,c=(a+b)/2,R=(b-a)/2,top=y+.0078;
 for(const d of[-1,1]){const s=new THREE.Shape(),X=x=>d*x;s.moveTo(X(a),floor-.004);s.lineTo(X(b),floor-.004);s.lineTo(X(b),top-R);for(let i=1;i<=n*2;i++){const q=P*i/(n*2);s.lineTo(X(c+Math.cos(q)*R),top-R+Math.sin(q)*R)}s.lineTo(X(a),floor-.004);ex(s,0x232325,back+.011,.036,.0008);
  if(!LITE)for(let i=0;i<7;i++)k.box(0x3a3b3f,back+.029,floor+.002+i*(top-R-floor-.002)/6.4,.034,.0011,.0011,d*(a-.0001)).box(0x3a3b3f,back+.0108,floor+.002+i*(top-R-floor-.002)/6.4,.0012,.0011,R*1.7,d*c)}
 k.box(BLACK,back+.03,floor-.0015,.034,.004,a*2+.001);
 // the dark ramp under the circle
 k.side(0x1f1f21,[[back+.044,floor-.01],[back+.085,floor-.02],[back+.08,y-.0165],[back+.066,y-.0128],[back+.056,y-.0135]],a*2-.0016,0,.0022);
 if(!LITE)k.pin(EDGE,back+.03,floor+.0003,.0016,.011,0,8)}
// how wide the whole square is on these guns: as wide as the metal it stands on (the circle follows)
const WIDE={1:.0135,4:.03,8:.03};
const IRON={
 // shotgun: long ramps that run down into the receiver, brass bead on each
 shotgun:{gun:4,size:.85,hex:GUNMETAL,t:.0048,up:.46,plate:(F,T)=>[[-.014,F-.002],[.082,F-.002],[.05,F+.007],[.016,T-.006],[.008,T],[-.004,T],[-.009,T-.006]],
  foot(k,u,F,b,w,gap,y){k.side(GUNMETAL,[[u-.022,b-.004],[u+.1,b-.004],[u+.07,F],[u-.008,F]],.016,0,.002)},bead:(u,y,x)=>[GOLD,u-.0125,y-.004,.003,.0042,.0036,x]},
 // revolver: a fine little square, exactly as wide as the strap it stands on, its plates swept back like the hammer spur
 revolver:{gun:1,size:.95,hex:GUNMETAL,t:.0016,wire:.0008,up:.6,plate:(F,T)=>[[.0,F-.002],[.024,F-.002],[.016,F+.004],[.008,T-.002],[-.004,T+.0006],[-.004,T-.003],[-.001,F+.003]],
  foot(k,u,F,b,w){k.side(GUNMETAL,[[u-.016,b-.004],[u+.06,b-.004],[u+.022,F],[u-.002,F]],.0135,0,.0015).pin(GOLD,u+.009,(F+b)/2,.0028,.0142,0,8)}},
 // P228: thin steel fins with a hard angled cut, white dots, on a dovetail across the slide
 p228:{gun:8,size:.95,hex:0x8a93a0,t:.004,up:.4,plate:(F,T)=>[[-.009,F-.002],[.018,F-.002],[.018,F+.007],[.006,T],[-.009,T]],
  foot(k,u,F,b,w,gap,y){k.side(MATTE,[[u-.016,b-.003],[u+.024,b-.003],[u+.016,F],[u-.008,F]],.012,0,.0015).box(SHADE_,u+.004,b+.002,.022,.005,.03)},bead:(u,y,x)=>[0xf0efe8,u-.0098,y-.003,.0022,.0036,.003,x]}};
// where the eye line goes through each gun: [height, forward, how much closer than usual the gun is held when aimed]. Guns with irons use the tip of the front post
const SIGHT={0:[.1991,.046,.2575],1:[.1175,.3,.08],3:[.1335,.235,.28],4:[.123,.6,-.02],7:[.1395,-.012,.62],8:[.121,.14,.26]};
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
 k.box(GUNMETAL,.455,.118,.05,.012,.04).pin(EDGE,.437,.118,.007,.05)
 // sight window: square on top, rounded at the bottom, nothing in it
  .box(GUNMETAL,.035,.128,.135,.03,.07).box(EDGE,.035,.114,.15,.008,.05).pin(EDGE,.07,.128,.013,.02,.038).pin(EDGE,.005,.128,.013,.02,.038)
  .box(BLACK,-.09,.096,.05,.012,.075).box(GOLD,.075,.128,.012,.012,.064);
 {const Y=SIGHT[0][0],H=.0531,path=(s,w,t,b,r)=>{s.moveTo(-w,Y+t);s.lineTo(w,Y+t);s.lineTo(w,Y-b+r);const n=LITE?4:12;for(let i=1;i<=n;i++){const a=-i/n*Math.PI/2;s.lineTo(w-r+Math.cos(a)*r,Y-b+r+Math.sin(a)*r)}for(let i=0;i<=n;i++){const a=-Math.PI/2-i/n*Math.PI/2;s.lineTo(-w+r+Math.cos(a)*r,Y-b+r+Math.sin(a)*r)}s.lineTo(-w,Y+t);return s},
   frame=(c,e,d,z)=>{const s=path(new THREE.Shape(),.04+e,H+e,H+e,.034+e);s.holes.push(path(new THREE.Path(),.04,H,H,.034));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-.046-d/2+z);k.add(g,c)};
  frame(GUNMETAL,.0085,.05,0);if(!LITE)frame(EDGE,.0025,.003,.0262)}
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
  .side(GUNMETAL,[[.09,.034],[.315,.034],[.315,.018],[.29,.008],[.11,.008]],.028).tube(EDGE,.1,.27,.017,.006,.012)
  // frame
  .side(GUNMETAL,[[-.055,.07],[.1,.078],[.1,.006],[.075,-.012],[.005,-.016],[-.02,-.035],[-.065,-.03],[-.072,.03]],.03)
  .box(BLACK,.033,.034,.098,.076,.031)
  // cylinder with flutes
  .tube(STEELW,-.008,.075,.036,.044,0,18);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5;k.box(EDGE,.022,.036+Math.sin(a)*.042,.06,.012,.012,Math.cos(a)*.042)}
 for(const s of[-1,1])k.box(GUNMETAL,.03,.082,.145,.014,.012,s*.004);
 k.side(EDGE,[[-.055,.062],[-.035,.076],[-.058,.097],[-.092,.1],[-.09,.088],[-.07,.085]],.014) // hammer
  .box(GUNMETAL,.045,-.058,.075,.008,.014).box(GUNMETAL,.082,-.036,.008,.05,.014).box(BLACK,.033,-.034,.01,.038,.01,0,.3)
  .side(WOOD,[[-.066,.028],[-.018,.0],[-.022,-.035],[-.042,-.085],[-.05,-.155],[-.075,-.17],[-.128,-.158],[-.118,-.09],[-.09,-.03]],.046)
  .side(WOODHI,[[-.062,-.02],[-.042,-.035],[-.062,-.09],[-.072,-.145],[-.105,-.14],[-.096,-.085]],.05,0,0)
  .pin(BRASS,-.072,-.075,.011,.054).pin(EDGE,-.028,.012,.008,.035).pin(EDGE,.078,.02,.008,.035).box(GOLD,.085,.062,.01,.01,.033);
 // chambers in the cylinder face, rear sight notch, ejector rod head, front blade, grip grooves, lanyard ring, hammer spur ridges
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5;k.tube(BLACK,.074,.0775,.036+Math.sin(a)*.03,.0095,Math.cos(a)*.03,10)}
 irons(k,'revolver',SIGHT[1][0],[-.012,.087],[SIGHT[1][1],.01514,.079]);k.tube(EDGE,.262,.286,.017,.0095,.012).tube(GUNMETAL,.28,.33,.052,.0235)
  .box(EDGE,.06,.044,.03,.008,.034).box(BLACK,.09,.04,.052,.012,.036)
  .box(GUNMETAL,.255,.04,.045,.012,.034).tube(EDGE,.1,.13,.017,.011,.012);
 for(const s of[-1,1])for(let y=-.058;y>-.15;y-=.02){const uc=-.054-(-.058-y)*.42;k.box(0x2f1a0e,uc,y,.04,.0045,.003,s*.0235)}
 k.pin(EDGE,-.118,-.168,.013,.008,0,10).pin(BLACK,-.118,-.168,.006,.012,0,8)
  .box(EDGE,-.098,.096,.026,.008,.008).box(EDGE,-.076,.1,.014,.004,.014);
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
  .box(BLACK,.05,.092,.24,.012,.034);blockSight(k,SIGHT[3][0]);hood(k,SIGHT[3][0],SIGHT[3][1],.0096,.08);
 for(const s of[-1,1])for(let u=.02;u<.17;u+=.035)k.box(BLACK,u,.055,.018,.014,.004,s*.033);
 // ejection port, cocking handle, selector, shroud vents, sights, grip stipple, foregrip grooves, barrel nut
 k.box(BLACK,.07,.062,.08,.026,.004,.0315).box(EDGE,.03,.089,.026,.01,.012,-.0235)
  .box(EDGE,-.01,.04,.03,.01,.008,-.0335).box(GOLD,.0,.04,.006,.006,.004,-.0338)
  .tube(GUNMETAL,.27,.3,.055,.02).tube(EDGE,.33,.345,.055,.0215).tube(BLACK,.345,.35,.055,.012)
  ;
 for(const s of[-1,1]){const d=[];for(let r=0;r<5;r++){const y=-.045-r*.018,uc=-.05-(r*.018)*.3;for(let q=-1;q<=1;q++)d.push([uc+q*.012,y])}k.dots(BLACK,d,.0038,s*.0245,.005)}
 for(const s of[-1,1])for(let y=-.03;y>-.08;y-=.012)k.box(BLACK,.2+(-.03-y)*-.2,y,.03,.004,.003,s*.0205);
 k.box(GUNMETAL,.135,-.002,.03,.014,.058);
 if(sk&&sk.extra)sk.extra(k);
 return k.geo()}
function shotgunGeo(){const k=Kit();
 k.side(GUNMETAL,[[-.1,-.01],[.17,-.01],[.17,.08],[-.07,.084],[-.1,.06]],.066)
  .tube(BLACK,.17,.66,.058,.023).tube(EDGE,.648,.664,.058,.027).tube(GUNMETAL,.17,.56,.012,.021).tube(EDGE,.55,.565,.012,.025)
  .side(WOOD,[[-.1,.06],[-.2,.045],[-.42,.03],[-.43,-.11],[-.37,-.118],[-.17,-.04],[-.09,-.075],[-.05,-.075],[-.025,-.012],[-.1,-.01]],.056)
  .box(BLACK,-.437,-.042,.016,.15,.06).box(GUNMETAL,.035,-.035,.085,.008,.016).box(GUNMETAL,.076,-.022,.008,.03,.016).box(BLACK,.02,-.02,.01,.026,.01,0,.3)
  .box(BLACK,.05,.035,.07,.028,.07);irons(k,'shotgun',SIGHT[4][0],[.03,.083],[SIGHT[4][1],.02406,.081]);
 for(let i=0;i<4;i++)k.tube(0x9a2f22,-.06+i*.042,-.026+i*.042,.03,.013,-.046,8);
 // ejection port, loading gate, safety, twin action bars, barrel band and sights, stock checkering, recoil pad, swivels
 k.box(BLACK,.06,.04,.09,.03,.004,.0345).box(EDGE,.12,.028,.036,.016,.004,.0345).box(EDGE,.0,-.04,.02,.012,.01,.0).tube(EDGE,.0,.012,-.044,.006,0,8)
  .box(GUNMETAL,.18,.028,.12,.007,.007,.0).box(EDGE,.29,.034,.22,.008,.012,.016).box(EDGE,.29,.034,.22,.008,.012,-.016)
  .tube(GUNMETAL,.5,.52,.012,.026).tube(GUNMETAL,.5,.52,.058,.0275).box(GUNMETAL,.2,.082,.38,.006,.012)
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
const magGeos={};const magGeoFor=(i,sk='')=>magGeos[i+sk]||(magGeos[i+sk]=i===0?rifleMag(Kit()).geo():i===8?pistolMag(Kit()).geo():smgMagSkin(sk));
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
// ---- the two steel guns: NoRobo's plate and the car park's ribbed steel, drawn with their own bright-metal material (steelMat below) ----
const PLATE_=0x7d8693,RIB_=0xa3adbc,SHADE_=0x565f6c,BRONZE_=0x9a6a3a,HIDE=0x4b3324,HIDE2=0x35241a,MATTE=0x232224;
// long rifle: eight-sided barrel over a loading tube, slotted heat shield, ring rear sight and a post, a frame stock with a hide cheek wrap
function longGeo(){const k=Kit(),ring=(hex,u,y,r,t)=>{const g=new THREE.TorusGeometry(r,t,LITE?5:8,LITE?10:20);g.translate(0,y,-u);k.add(g,hex)};
 k.side(PLATE_,[[-.1,-.012],[.2,-.012],[.2,.08],[.165,.092],[-.03,.092],[-.082,.066],[-.1,.034]],.052)
  .side(SHADE_,[[-.06,.004],[.178,.004],[.178,.058],[-.044,.058],[-.06,.04]],.057,0,.002)
  .side(RIB_,[[-.045,.014],[.07,.014],[.07,.05],[-.034,.05]],.061,0,.002)
  .cone(PLATE_,.2,.97,.062,.0205,.0175,0,8).tube(SHADE_,.2,.82,.02,.0145).tube(RIB_,.812,.832,.02,.0165)
  // fore end in hide-wrapped steel, heat shield above it
  .side(HIDE,[[.205,-.012],[.49,-.004],[.5,.012],[.5,.034],[.205,.034]],.05).box(SHADE_,.35,.0355,.3,.006,.056)
  .side(PLATE_,[[.205,.04],[.56,.04],[.575,.05],[.56,.09],[.205,.094]],.056,0,.003).box(RIB_,.375,.0955,.34,.006,.03);
 for(const s of[-1,1]){for(let i=0;i<9;i++)k.box(BLACK,.232+i*.036,.068,.02,.03,.004,s*.0275,.35);for(let u=.225;u<.48;u+=.03)k.box(HIDE2,u,.012,.006,.034,.003,s*.0255,.25)}
 // barrel bands, vented muzzle block
 k.box(SHADE_,.6,.042,.022,.078,.044).box(RIB_,.79,.042,.018,.076,.042).pin(BRONZE_,.6,.042,.006,.05).pin(BRONZE_,.79,.042,.005,.048)
  .tube(SHADE_,.95,1.045,.062,.0265).tube(RIB_,.946,.956,.062,.029).tube(RIB_,1.035,1.047,.062,.0285).tube(BLACK,1.044,1.05,.062,.0125);
 for(const s of[-1,1])for(let u=.973;u<1.03;u+=.021)k.box(BLACK,u,.062,.009,.03,.004,s*.0255);for(let u=.973;u<1.03;u+=.021)k.box(BLACK,u,.0875,.009,.004,.024);
 // iron sights: a big ring at the back, guarded post at the front, both on the same line
 k.box(SHADE_,-.012,.098,.04,.014,.032).box(PLATE_,-.012,.106,.016,.01,.02).box(SHADE_,.915,.0965,.034,.043,.018).box(BLACK,.915,.1255,.006,.026,.005).box(GOLD,.9135,.136,.003,.005,.005);
 // the ring: a thin flat band, deep along the barrel, with three fine index marks inside and hard lugs at its shoulders, held by two slim struts
 {const Y=SIGHT[7][0],mid=.029,h=.0016,c=0x3b424c,s=new THREE.Shape(),hole=new THREE.Path(),N=LITE?14:48,out=a=>{const q=Math.abs(((a*57.2958+360)%90)-45);return mid+h+(q<7?.0017:0)};
  for(let i=0;i<=N*2;i++){const a=i/(N*2)*Math.PI*2,R=out(a);i?s.lineTo(Math.cos(a)*R,Math.sin(a)*R):s.moveTo(R,0)}for(let i=0;i<=N;i++){const a=-i/N*Math.PI*2,R=mid-h;i?hole.lineTo(Math.cos(a)*R,Math.sin(a)*R):hole.moveTo(R,0)}s.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(s,{depth:.011,bevelEnabled:false});g.translate(0,Y,.012-.0055);k.add(g,c);
  if(!LITE){for(const[a,l]of[[0,.0042],[Math.PI/2,.0042],[Math.PI,.0042]]){const g=new THREE.BoxGeometry(l,.0011,.003);g.translate(mid-h-l/2+.0003,0,0);g.rotateZ(a);g.translate(0,Y,.012+.003);k.add(g,c)}}
  for(const d of[-1,1])k.limb(c,[d*.0135,.103,.012],[d*.0205,Y-.0212,.012],.0032)}
 k.box(0x3b424c,-.012,.106,.02,.008,.012);
 for(const s of[-1,1])k.box(SHADE_,.915,.1275,.02,.034,.004,s*.0135).pin(BRONZE_,-.012,.106,.0055,.006,s*.013);
 // hammer, loading gate, ejection slot, bolts, side saddle with five rounds
 k.side(SHADE_,[[-.082,.07],[-.066,.084],[-.09,.108],[-.112,.112],[-.108,.1],[-.094,.092]],.013).box(BLACK,.075,.0915,.085,.006,.03).box(RIB_,.05,.0925,.05,.006,.022)
  .box(BLACK,.13,.026,.042,.022,.003,.029).box(BRONZE_,.126,.026,.034,.015,.004,.0295).box(HIDE2,.055,.03,.15,.036,.006,-.032);
 for(let i=0;i<5;i++)k.tube(BRASS,.0+i*.0265,.0+i*.0265+.012,.034,.0085,-.041,10);
 for(let i=0;i<5;i++){const g=new THREE.CylinderGeometry(.0085,.0085,.05,LITE?6:10);g.translate(-.041,.036,-(.006+i*.0265));k.add(g,BRASS);const h=new THREE.CylinderGeometry(.004,.0078,.018,LITE?6:10);h.translate(-.041,.07,-(.006+i*.0265));k.add(h,BRONZE_)}
 for(const[u,y]of[[-.078,.02],[.186,.02],[.186,.072],[.055,.075]])k.pin(BRONZE_,u,y,.0065,.06);
 // wrist and frame stock
 k.side(HIDE,[[-.095,.04],[-.175,.03],[-.215,.012],[-.225,-.03],[-.19,-.05],[-.135,-.04],[-.095,-.014]],.044)
  .side(PLATE_,[[-.2,.03],[-.44,.034],[-.44,.01],[-.215,.0]],.03).side(PLATE_,[[-.2,-.03],[-.225,-.046],[-.43,-.125],[-.44,-.105],[-.215,-.008]],.026)
  .side(SHADE_,[[-.425,.045],[-.452,.045],[-.458,-.04],[-.45,-.135],[-.422,-.135],[-.432,-.04]],.046).box(BLACK,-.458,-.045,.01,.17,.05)
  .side(HIDE,[[-.25,.044],[-.39,.046],[-.39,.0],[-.25,-.004]],.042).box(BRONZE_,-.262,.02,.008,.052,.046).box(BRONZE_,-.378,.022,.008,.052,.046).pin(RIB_,-.31,-.075,.007,.034);
 for(const s of[-1,1])for(let i=0;i<4;i++)k.box(HIDE2,-.115-i*.024,-.002,.005,.05,.003,s*.0225,-.25);
 return k.geo()}
// the lever is its own mesh, so it can swing after every shot. Drawn around its pin
const LEVER={u:.06,y:-.012,swing:.95};
function leverGeo(){const k=Kit(),pts=[[.06,-.012],[.045,-.05],[.0,-.058],[-.028,-.046],[-.05,-.066],[-.09,-.088],[-.14,-.09],[-.168,-.07],[-.166,-.048],[-.125,-.046],[-.07,-.034],[-.03,-.03]];
 for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],L=Math.hypot(c-a,d-b);k.box(i%2?RIB_:PLATE_,(a+c)/2,(b+d)/2,L+.008,.0105,.016,0,Math.atan2(d-b,c-a))}
 k.box(BLACK,.012,-.034,.009,.034,.009,0,.3).pin(BRONZE_,.06,-.012,.009,.03);const g=k.geo();g.translate(0,-LEVER.y,LEVER.u);return g}
let _lg=null;const leverGeoOnce=()=>_lg||(_lg=leverGeo());
// P228 with a silencer as long as the gun. The magazine is separate for the reload
function pistolMag(k){return k.side(SHADE_,[[-.058,-.02],[-.022,-.02],[-.062,-.152],[-.102,-.146]],.024).side(BLACK,[[-.05,-.138],[-.045,-.155],[-.123,-.145],[-.118,-.128]],.038)}
function pistolGeo(noMag){const k=Kit();if(!noMag)pistolMag(k);
 // slide: flat steel sides, sloped top, cocking grooves; frame, dust cover with rail
 k.side(SHADE_,[[-.082,.038],[.158,.038],[.162,.05],[.162,.078],[.152,.088],[-.074,.088],[-.086,.076]],.04).box(PLATE_,.04,.0885,.2,.004,.024)
  .side(GUNMETAL,[[-.076,.038],[.15,.038],[.15,.014],[.068,.01],[.05,.0],[-.03,-.002],[-.05,-.01],[-.092,.016],[-.1,.034]],.036)
  .side(MATTE,[[-.088,.018],[-.014,.0],[-.026,-.05],[-.052,-.138],[-.118,-.128],[-.1,-.06],[-.082,-.02]],.042)
  // trigger guard, trigger
  .box(GUNMETAL,.03,-.056,.066,.008,.016).box(GUNMETAL,.066,-.026,.008,.066,.016,0,-.12).box(BLACK,.018,-.024,.009,.036,.009,0,.35).box(GUNMETAL,-.008,-.048,.012,.02,.016)
  // barrel, coupler and the big can
  .tube(RIB_,.16,.186,.062,.0125).tube(SHADE_,.18,.196,.062,.02,0,6).tube(RIB_,.196,.214,.062,.0345).cone(MATTE,.21,.226,.062,.034,.039,0,24).tube(MATTE,.226,.486,.062,.039,0,24).cone(MATTE,.486,.5,.062,.039,.034,0,24).tube(BLACK,.498,.503,.062,.012);
 for(const u of[.25,.4,.468])k.tube(SHADE_,u,u+.006,.062,.0398,0,24);
 for(let i=0;i<8;i++){const a=i/8*6.283+.39;k.box(BLACK,.306,.062+Math.sin(a)*.0385,.062,.0085,.0085,Math.cos(a)*.0385).box(RIB_,.205,.062+Math.sin(a)*.0345,.012,.008,.008,Math.cos(a)*.0345)}
 for(const s of[-1,1]){for(let i=0;i<6;i++)k.box(BLACK,-.07+i*.0105,.063,.0045,.036,.003,s*.0202,.12);
  // grip panel: raised squares like the photo, screws
  for(let r=0;r<5;r++)for(let c=0;c<3;c++)k.box(0x35343a,-.034-r*.0085-c*.0158,-.024-r*.0225,.0122,.0165,.004,s*.0215,-.25);
  k.pin(RIB_,-.082,-.004,.0045,.004,s*.0205,8).pin(RIB_,-.094,-.112,.0045,.004,s*.0215,8).pin(RIB_,.055,.024,.005,.004,s*.0185,8).pin(RIB_,-.02,.024,.0045,.004,s*.0185,8)}
 for(let u=.085;u<.146;u+=.016)k.box(BLACK,u,.0115,.007,.006,.026);
 // ejection port, extractor, decocker with a red dot, slide stop, hammer, block and hood sights that clear the can
 k.box(BLACK,.055,.076,.058,.024,.022,.0105).box(RIB_,.055,.07,.05,.014,.016,.0112).box(RIB_,.01,.066,.03,.005,.003,.0205)
  .box(RIB_,-.012,.02,.03,.009,.005,-.0195).box(RIB_,-.045,.026,.026,.008,.005,-.0195).pin(0xd0342a,-.052,.044,.0035,.003,-.0205,8)
  .side(RIB_,[[-.084,.046],[-.076,.062],[-.098,.08],[-.11,.078],[-.1,.06]],.01);
 irons(k,'p228',SIGHT[8][0],[-.055,.087],[SIGHT[8][1],.01429,.087]);
 return k.geo()}
// bright worn steel for those two, one shared material. The reflection bands are NoRobo's; the brushed grain, ribs and the odd rust fleck come from the car park's plate.
// Everything is worked out in the pixel from the gun's own shape: no texture to load, and dark or brown parts (hide, grips, the can) are left alone
let _sm=null;const steelMat=()=>_sm||(_sm=(()=>{const m=new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x141214,specular:0x8a8680,shininess:60});
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vG=position;');
  s.fragmentShader=`varying vec3 vG;float mt_;float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}\n`+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));mt_=smoothstep(.15,.3,mx)*smoothstep(.36,.24,(mx-mn)/max(mx,.01));
  vec2 q=vec2(vG.z,vG.y+vG.x*.7);float gr=n_(q*vec2(14.,520.))*.6+n_(q*vec2(30.,1100.))*.4,bl=n_(q*vec2(16.,22.)+3.7),ru=smoothstep(.76,.86,n_(q*vec2(34.,46.)+9.1)*.65+n_(q*vec2(110.,130.))*.35);
  diffuseColor.rgb*=1.+mt_*((gr-.5)*.2+(bl-.5)*.26);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.19,.09),ru*mt_*.75);mt_*=1.-ru;}`)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength*=.08+.75*mt_;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 rf=reflect(-normalize(vViewPosition),normal);float sk=smoothstep(.18,.5,rf.y)*(1.-smoothstep(.62,.9,rf.y)),sd=smoothstep(.55,.72,abs(rf.x))*(1.-smoothstep(.82,.95,abs(rf.x)))*smoothstep(-.6,.2,rf.y);totalEmissiveRadiance+=vec3(.31,.29,.33)*(sk*.42+sd*.32)*mt_;}`)};
 m.customProgramCacheKey=()=>'steelgun';return m})());
const LONG=7,PISTOL=8,gunMatFor=i=>i===LONG||i===PISTOL?steelMat():CHARS.kit.gunMat;
const WEAPON_GEO=[rifleGeo,revolverGeo,knifeGeo,smgGeo,shotgunGeo,sniperGeo,rocketGeo,longGeo,pistolGeo];
// cheaper build of the same gun for the raider crowd
function WEAPON_LITE(i){LITE=true;try{return WEAPON_GEO[i]()}finally{LITE=false}}
