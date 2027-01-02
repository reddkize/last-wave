// hip rotation (quaternion) and knee bend for each leg in the forward slide
const SEAT={lead:[.709,-.042,-.128,.692,-.9],fold:[.568,.676,-.087,.462,-2.42]},SQ=new THREE.Quaternion();
// backward slide legs, as directions seen from the way you face (-z is forward): thighs flat on the ground trailing behind,
// shins kicked up and crossed at the ankle, one a little behind the other so they never pass through each other
const PRONE=[{thigh:[-.2,-.12,1],shin:[.46,.86,-.22]},{thigh:[.2,-.12,1],shin:[-.5,.84,.2]}];
const PD=new THREE.Vector3(),PS=new THREE.Vector3(),PX=new THREE.Vector3(),PY=new THREE.Vector3(),PZ=new THREE.Vector3(),PM=new THREE.Matrix4(),PQ=new THREE.Quaternion();
// sets PQ to the hip rotation that sends the thigh and shin those ways whatever the torso is doing, and returns the knee bend
function proneLeg(i,body,kick,custom){const L=custom||PRONE[i];PQ.copy(body).invert();PD.set(...L.thigh).normalize().applyQuaternion(PQ);
 PS.set(L.shin[0],L.shin[1],L.shin[2]+kick).normalize().applyQuaternion(PQ);
 const k=-Math.acos(Math.max(-1,Math.min(1,PD.dot(PS))));
 PY.copy(PD).negate();PZ.copy(PD).multiplyScalar(Math.cos(k)).sub(PS).divideScalar(Math.sin(k)).normalize();PX.crossVectors(PY,PZ);
 PQ.setFromRotationMatrix(PM.makeBasis(PX,PY,PZ));return k}
// knocked crawl (a low belly crawl): the leg on the pulling side is drawn up with the knee out to its side while the other drags flat behind; they swap with each pull
const CRAWL_DRAG=[{thigh:[-.14,-.1,1],shin:[-.12,.08,1]},{thigh:[.14,-.1,1],shin:[.12,.08,1]}],CRAWL_DRAW=[{thigh:[-.8,-.08,.45],shin:[-.2,.12,1]},{thigh:[.8,-.08,.45],shin:[.2,.12,1]}],CRL={thigh:[0,0,0],shin:[0,0,0]};
function crawlLeg(i,d){const a=CRAWL_DRAG[i],b=CRAWL_DRAW[i];for(let k=0;k<3;k++){CRL.thigh[k]=a.thigh[k]+(b.thigh[k]-a.thigh[k])*d;CRL.shin[k]=a.shin[k]+(b.shin[k]-a.shin[k])*d}return CRL}
// the hinged back (backward slide): the belly stays flat, the body bends up at the breastplate and again at the neck.
// The skeleton does the bending (body.js reads o.bent)
const HINGE={chest:.3,lift:.75,neck:.66,head:.65};
// ---------- survivor animation (you and teammates). Visual only: movement and hit boxes never read any of this ----------
// st: 0 run, 1 roll, 12 mantle, 19 zip line, 2 side flip, 3 slide, 4 crouch, 5 air, 6 sprint, 9 side slide, 10 backward slide, 18 backflip (the dodge when you go backwards)
const KEYS=['bx','by','bz','py','h0','h1','k0','k1','z0','z1','hy','gx','gy','gz','ox','oy','oz','ads','y0','y1','tc','oh'];
function animate(o,st,prog,speed,dir,side,dt,ex){
 if(st===2||st===18){const f=o.a&&o.a.fp;prog=o.a?o.a.fp=f===undefined||prog<f-.3?prog:Math.max(prog,Math.min(1,prog+.12,f+dt/(st===18?.5:.55))):prog}else if(o.a)o.a.fp=undefined; // teammates' progress arrives in steps: run on between them
 o.mp=prog;const thru=st===12&&Math.abs(dir)>1;if(st===12||st===19)dir=Math.sign(dir||0);o.vlt=st===12||st===19?dir:0; // thru: the vault goes through a window, so you stay low
 if(st===11){st=10;prog=.5;o.crawl=true}else o.crawl=false; // knocked and crawling: the backward-slide belly pose held mid-ride
 const g=o.g,b=o.b;dt=Math.max(dt,1e-4);
 const smooth=v=>{const k=Math.max(0,Math.min(1,v));return k*k*(3-2*k)};
 let a=o.a;if(!a){a=o.a={x:g.position.x,y:g.position.y,z:g.position.z,vx:0,vy:0,vz:0,land:0,fall:0,air:false,idle:0,c:Object.fromEntries(KEYS.map(k=>[k,0]))};a.c.py=1.14;for(const l of o.legs)l.rotation.order='YXZ'}
 // velocity read from how the body actually moved, so teammates animate the same way
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v)),ease=r=>1-Math.exp(-r*dt);
 const rx=clamp((g.position.x-a.x)/dt,25),ry=clamp((g.position.y-a.y)/dt,16),rz=clamp((g.position.z-a.z)/dt,25);a.x=g.position.x;a.y=g.position.y;a.z=g.position.z;
 a.vx+=(rx-a.vx)*ease(16);a.vz+=(rz-a.vz)*ease(16);a.vy+=(ry-a.vy)*ease(30);
 const yw=g.rotation.y,vf=-(Math.sin(yw)*a.vx+Math.cos(yw)*a.vz),vr=Math.cos(yw)*a.vx-Math.sin(yw)*a.vz;
 const air=st===5;if(air){a.fall=Math.min(a.fall,a.vy);a.fv=a.fall}
 if(a.air&&!air){a.land=st===1||st===3||st===9||st===10?0:Math.min(1,.25-a.fall/11);if(a.land>0){a.hit=Math.max(.2,Math.min(1,-a.fv/9));a.ht=0}a.fall=0}a.air=air;a.land*=Math.exp(-9*dt);if(a.hit){a.ht+=dt;const q=a.ht/.1;a.dip=a.hit*q*Math.exp(1-q);if(q>7)a.hit=a.dip=0}
 const ads=!!(ex&&ex.ads)&&st!==1&&st!==2&&st!==9&&st!==18,aimUp=ads||!!(ex&&ex.firing),pitch=ex?ex.pitch:0,kick=ex?ex.kick:0;
 const moving=speed>.5,sprint=st===6,amp=moving?Math.min(1,speed/7.3):0;
 // tactical sprint (visual only): gun up in the strong hand, the other arm pumping. Any aim, fire, reload, knife or other move drops it
 const tac=sprint&&moving&&!o.knife&&!ads&&!(ex&&(ex.firing||ex.reload)),pw=o.wi===1||o.wi===8,oneHand=pw&&!ads&&!o.knife&&(st===0||st===4||st===5||st===6);
 if(moving&&(st===0||sprint||st===4||o.crawl))o.phase+=dt*(5+speed*.7);a.idle+=dt;
 const ph=o.phase,s=Math.sin(ph),T={bx:0,by:0,bz:0,py:1.14,h0:0,h1:0,k0:-.06,k1:-.06,z0:0,z1:0,hy:0,gx:0,gy:0,gz:0,ox:0,oy:0,oz:0,ads:ads?1:0,y0:0,y1:0,tc:tac?1:0,oh:oneHand?1:0};
 let brace=0,seat=0,prone=0,arch=0;
 let rate=20;
 if(st===7){rate=28;const k=prog<.22?prog/.22:prog<.55?1:Math.max(0,1-(prog-.55)/.45); // tackled: down on his back, then up
  T.bx=1.4*k;T.py=1.14-.8*k;T.h0=1.6*k-T.bx;T.h1=1.25*k-T.bx;T.k0=-.3*k;T.k1=-1.5*k;T.z0=-.2*k;T.z1=.2*k;T.gx=-.9*k;T.oy=-.1*k}
 else if(st===1){rate=30;T.py=.95;T.bx=-.15;T.h0=2;T.h1=1.75;T.k0=-2.3;T.k1=-2.2;T.oz=.2;T.oy=-.04;T.gy=.5*side}
 else if(st===2){ // side flip: a no-hands cartwheel. Push off the near foot, the far leg whips over first, a wide split upside down, gun tucked to the chest, down on one foot and then the other
  const sm=smooth,A_=flipTurn(prog),left=Math.PI*2-A_,near=dir>0?1:0,far=1-near,push=1-sm((prog-.1)/.16),touch=sm((prog-.72)/.12),done=sm((prog-.84)/.16);rate=60;
  T['z'+far]=-dir*Math.min(1.22*sm(prog/.24),left);T['z'+near]=dir*Math.min(A_,1.02)*(1-done);
  T['h'+near]=.16+.2*push;T['k'+near]=-.12-.5*push*sm(prog/.06)-.45*done;T['h'+far]=.1+.35*touch;T['k'+far]=-.08-.6*touch;
  T.bx=-.1-.2*push-.12*touch;T.gx=.12;T.gy=.5*side;T.oz=.1;T.oy=-.03}
 else if(st===18){ // backflip: sink and throw the arms, leave the ground facing forward, hips up and over with the back arched, head hanging and the legs trailing loose, then the feet come through and catch you
  const sm=smooth,L=(x,y,t)=>x+(y-x)*t,go=sm((prog-.06)/.14),mid=sm((prog-.12)/.2)*(1-sm((prog-.54)/.2)),over=sm((prog-.56)/.18),down=sm((prog-.8)/.14);rate=55;arch=mid;const lay=dir===2?1:0; // dir 2: pushed off a wall, stretched out: legs long and together, hips open, no tuck
  T.bx=L(L(-.42*sm(prog/.06),.12,go),-.22,over);T.oh=1;
  for(let i=0;i<2;i++){const e=i?1:-1;T['h'+i]=L(L(L(.95,lay?-.3:-.42+.1*e,go),lay?.3:.75,over),.55,down);T['k'+i]=L(L(L(-1.25,lay?-.06:-.62-.14*e,go),lay?-.12:-1.0,over),-.95,down);T['z'+i]=e*L(.05,lay?.03:.13,go)}
  T.gx=L(-.3,.35,go);T.gy=.25*side;T.gz=-.5*side*mid;T.ox=.16*side*go;T.oy=.04;T.oz=.02}
 else if(st===3||st===9||st===10){
  // three beats: drop onto the hip, ride it while the speed bleeds off, then push back up
  if(st===10&&a.tail)a.dive=true;else if(st!==10)a.dive=false; // straight out of a backflip: already on the way down
  const drop=smooth((prog+(a.dive?.09:0))/.16),up=smooth((prog-.74)/.26),ride=drop*(1-up),settle=smooth((prog-.16)/.55),scrape=Math.sin(a.idle*47)*.012*(1-settle)*ride;
  rate=26;brace=aimUp?0:ride;
  if(st===9){ // side slide: down on one hip, torso propped up, legs long, top knee crossing over. dir is the way you travel
   const sd=dir||1,low=sd>0?0:1,top=1-low; // the leg on the ground, and the one lying over it
   T.bz=sd*(1.08*ride+.12*settle*ride);T.bx=.12*ride;T.by=-sd*.12*ride;T.py=1.14-(.83+.03*settle)*ride+scrape+(.12*(1-drop));
   const Z=(i,v)=>T['z'+i]=v,H=(i,v)=>T['h'+i]=v,K=(i,v)=>T['k'+i]=v,Y=(i,v)=>T['y'+i]=v;
   Z(low,sd*1.53*ride-T.bz);H(low,-T.bx+.02);K(low,-.06-.3*ride-.9*up*ride);Y(low,0);
   Z(top,sd*(1.4-.06*settle)*ride-T.bz);H(top,-T.bx+.18*ride+.9*up);K(top,-.1-(.75+.3*settle)*ride-.8*up);Y(top,sd*(.5+.12*settle)*ride);
   T.gz=-sd*.34*ride;T.gy=-T.by;T.gx=pitch-T.bx;T.oy=.04*ride}
  else if(st===10){ // backward slide: down on your front with the chest held up, weapon out in both hands, feet kicked up behind
   brace=0;prone=ride;
   T.bx=-1.52*ride;T.py=1.14-(.9+.01*settle)*ride+scrape;T.gy=0;T.gz=0;T.gx=pitch-T.bx;
   if(o.crawl){const cm=moving?1:0;T.py=.27;T.by=s*.2*cm;T.bz=Math.cos(ph)*.07*cm;T.gx=-.1;T.gy=-T.by*.7;T.oy=-.06;T.oz=Math.sin(ph+1.3)*.1*cm;T.ox=Math.cos(ph)*.05*cm}} // the gun lies along the forearms and travels with each pull
  else{ // forward slide: sat on one hip, chest up, rifle ready, lead boot out front, the other leg folded flat beside it
   brace=0;seat=ride;
   T.bx=(.22+.05*settle)*ride-.4*up*(1-up)*2;T.by=-side*.3*ride;T.bz=side*.08*ride;T.py=1.14-(.66+.02*settle)*ride+scrape+1.2*up*(1-up); // the lift keeps the folded leg clear while getting up
   T.gz=0;T.gy=-T.by*.9;T.gx=pitch-T.bx*ride;T.oy=.07*ride}
  if(prog<.8&&speed>5&&typeof SLIDEFX!=='undefined')SLIDEFX.emit(o,a.vx,a.vz,speed,dt)}
 else if(st===12&&dir){ // low ledge: a lazy vault. One hand on the edge, the leg on that side kicks over first, you lean back and the other leg follows, down on one foot and then the other. The gun stays up in the free hand. dir: the free side
  const sm=smooth,L=(x,y,t)=>x+(y-x)*t,q=(prog-.3)/.7,out=dir>0?1:0,inn=1-out,tuck=x=>x<=0||x>=1?0:Math.sin(x*Math.PI);rate=38;if(!o.knife)T.tc=1;
  if(prog<=.301){const k=sm(prog/.2);T.bx=-.16*k;T.by=-dir*.3*k;T.py=1.14-.12*k;T['h'+inn]=(thru?.12:.45)*k-T.bx;T['k'+inn]=-.5*k;T['h'+out]=-.12*k-T.bx;T['k'+out]=-.55*k}
  else{const up=sm(q/.3),dn=sm((q-.52)/.36),w=up*(1-dn),kick=sm(q/.26),kick2=sm((q-.15)/.27),set=sm((q-.48)/.27),set2=sm((q-.62)/.34);
   T.bx=L(L(-.16,.44,up),-.14,dn);T.by=-dir*(.3+.32*up)*(1-dn);T.bz=dir*.42*w;T.py=L(L(1.02,.68,sm(q/.42)),1.07,dn);
   T['h'+inn]=L(L(.45,1.95,kick),.42,set)-T.bx;T['k'+inn]=L(L(-.5,-.12,kick)-1.75*tuck(q/.36),-.75,set);
   T['h'+out]=L(L(-.12,1.62,kick2),.3,set2)-T.bx;T['k'+out]=L(L(-.55,-.38,kick2)-1.6*tuck((q-.06)/.44),-.6,set2);
   T.y0=T.y1=dir*.45*w}
  T.gx=1.0-T.bx*.6;T.gy=.12*side-T.by*.6;T.gz=-.18*side;T.ox=.2*side;T.oy=.0;T.oz=.02;
  if(thru&&prog>.301){ // through a window: hips right down on the sill, both knees pulled to the chest, head and gun low, and out into a crouch
   const c=sm((q-.6)/.34),rise=sm((q-.5)/.26),in_=sm((q-.07)/.24),in2=sm((q-.12)/.24);
   T.bx=L(L(-.16,.1,in_),-.35,c);T.by=-dir*(.3+.2*in_)*(1-c);T.bz=dir*.2*in_*(1-c);T.py=L(L(1.02,.54,sm((q-.12)/.34)),.8,rise);T.y0=T.y1=dir*.3*in_*(1-c);
   T['h'+inn]=L(L(.12,2.15,in_),1.5,c)-T.bx*(1-c);T['k'+inn]=L(L(-.5,-2.35,sm(q/.13)),-2.1,c);T['h'+out]=L(L(-.12,1.75,in2),.45,c)-T.bx*(1-c);T['k'+out]=L(L(-.55,-2.3,sm(q/.15)),-1.75,c);
   T.gx=L(.6,.05,in_)-T.bx;T.gy=.12*side-T.by*.8;T.ox=.06*side;T.oy=-.16*in_;T.oz=.08}}
 else if(st===12){ // mantle. prog: 0 to .3 three steps up the wall, .3 hanging from the edge, .3 to 1 the pull-up (body.js puts the hands on the edge)
  const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},L=(x,y,t)=>x+(y-x)*t,R=o.lip?Math.max(0,o.lip[0]-g.position.y):1.9;
  if(prog<.295){rate=42;const n=prog/.3*3,i=Math.min(2,n|0),q=n-i,up=i%2,dn=1-up,lift=Math.sin(q*Math.PI); // one knee drives high, the other leg pushes off the toes
   T.bx=.1;T.by=(up?1:-1)*.14*lift;T.py=1.1+.05*lift;T['h'+up]=1.05+.75*lift;T['k'+up]=-1.25-.85*lift;T['h'+dn]=.62-.5*sm(q);T['k'+dn]=-.95+.75*sm(q);T.z0=-.06;T.z1=.06}
  else if(prog<=.301){rate=22;const low=Math.max(0,Math.min(1,(1.95-R)/.8)),sway=Math.sin(a.idle*2.1)*.035; // arms long, toes on the wall
   T.bx=L(.06,-.2,low);T.py=L(1.13,.98,low)+Math.sin(a.idle*1.7)*.008;T.h0=L(.62,1.35,low)-T.bx+sway;T.k0=L(-.98,-1.75,low);T.h1=L(.42,1.0,low)-T.bx-sway;T.k1=L(-.62,-1.35,low);T.z0=-.09;T.z1=.09}
  else{rate=28;const k=(prog-.3)/.7,over=sm((k-.3)/.28),stand=sm((k-.68)/.32),knee=sm((k-.46)/.2),hang=sm(k/.12),kick=Math.sin(k*19)*(1-over)*.42; // legs dangle and kick while the arms pull, chest over the edge on the forearms, one knee up, stand
   T.bx=L(L(-.02,-1.05,over),-.08,stand);T.py=L(L(1.13,1.02,over),1.14,stand);const w=1-stand;
   T.h0=L(L(L(.5,.12+kick,hang),1.9,knee),.12,stand)-T.bx*w;T.k0=L(L(-.45-Math.max(0,-kick)*1.6,-2.2,knee),-.12,stand);
   T.h1=L(L(.35,-kick,hang),-.12-.25*over,over)*w-T.bx*w;T.k1=L(-.4-Math.max(0,kick)*1.6,-.12,stand);T.z0=-.12*w-.62*Math.sin(Math.PI*sm((k-.44)/.42));T.z1=.1*w;T.by=.18*over*w}} // the first knee swings out and round the edge, not through the wall
 else if(st===19){ // zip line: hanging from one fist, the body trailing behind it, legs loose and crossed over, the gun free in the other hand
  rate=11;const q=Math.max(-1,Math.min(1,vf/13)),r=clamp(vr/13,1),sw=Math.sin(a.idle*3.1)*.06,kick=Math.sin(a.idle*4.3)*.07;
  T.bx=-.3*q+sw*.5;T.bz=-.26*r+dir*.07;T.py=1.16;T.h0=-.5*q-T.bx*.4+.34+kick;T.k0=-.95-.25*q;T.h1=-.62*q-T.bx*.4+.02-kick;T.k1=-.45-.3*Math.max(0,q);T.z0=-.3*r-.04;T.z1=-.3*r+.05;
  T.oh=1;T.gx=pitch*.9-T.bx;T.gz=-.1*side;T.ox=.05*side;T.oy=.06}
 else if(st===4){const w=moving?Math.sin(ph)*.3:0;T.bx=-.35;T.py=.7;T.h0=1.5+w;T.k0=-2.1;T.h1=.45-w;T.k1=-1.6}
 else if(air){const d=Math.max(0,Math.min(1,.5-a.vy/9)); // 0 rising, 1 falling
  const mix=(u,v)=>u+(v-u)*d;const fw=Math.max(0,Math.min(1,(vf-4)/6));T.bx=mix(-.2,.04)-.2*fw;T.py=mix(1.19,1.14);T.h0=mix(1.15,.5)-T.bx;T.k0=mix(-1.85,-.65);T.h1=mix(-.25,.18)-T.bx;T.k1=mix(-.75,-.45);T.z0=mix(0,-.08);T.z1=mix(0,.08);T.gx=mix(.08,-.12)+.2*fw;T.oy=mix(.03,.07)}
 else{ // running, sprinting, standing
  const back=vf<-.6,A=(sprint?1.08:.78)*amp,knee=sprint?1.75:1.35,way=back?-1:1;
  // the faster he goes the further he leans into it: about 24 degrees at a run, 42 flat out. `fw` is how much of the speed is forward, so strafing and backing up stay upright
  const fw=Math.max(0,Math.min(1,(vf-1.5)/4.5))*amp;
  T.bx=sprint?-.3-.46*fw:back?.04:-.08-.05*amp-.28*fw;T.by=s*(sprint?.14:.08)*amp;T.bz=-clamp(vr*.014,.14);
  T.py=1.14+(Math.abs(s)-.55)*(sprint?.13:.085)*amp+(moving?0:Math.sin(a.idle*2)*.008);
  T.hy=moving?clamp(back?Math.atan2(vr,-vf):Math.atan2(-vr,Math.max(vf,.01)),.95):0;
  T.h0=Math.sin(ph)*A*way-T.bx;T.h1=-Math.sin(ph)*A*way-T.bx;
  T.k0=-.1-Math.max(0,Math.cos(ph)*way)*knee*amp;T.k1=-.1-Math.max(0,-Math.cos(ph)*way)*knee*amp;
  if(sprint&&tac){const c2=Math.cos(ph*2);T.gx=TAC.gx+.05*c2;T.gy=TAC.gy*side;T.gz=TAC.gz*side+s*.05;T.ox=TAC.ox*side;T.oy=TAC.oy+Math.sin(ph*2)*.03;T.oz=TAC.oz;T.by*=.6;
   // the gun keeps its angle whatever the back does, and the arm that carries it drives against the leg
   const q=o.body?Math.cos(o.body.phase*6.2832)*side:0;T.gx-=T.bx+.41;T.oz-=.075*q;T.oy+=.03*q}
  else if(sprint){T.gx=-.78-T.bx;T.gy=.55*side;T.ox=.03*side;T.oz=-.13;T.oy=.03+Math.sin(ph*2)*.035;T.gz=s*.08}
  else{T.oy=Math.sin(ph*2)*.018*amp+(moving?0:Math.sin(a.idle*2)*.006);T.gy=-T.by;T.gx=.28*fw}}
 if(ads){ // weapon up to the shoulder, following the crosshair, shoulders squared in
  rate=Math.max(rate,22);const low=st===3,flat=st===10;T.ox=flat?0:-.08*side;T.oy=flat?0:low?.14:.2;T.oz=flat?0:low?-.04:-.13;if(pw&&!flat&&!low){T.ox=-.19*side;T.oy=.11;T.oz=-.2}T.gx=pitch-T.bx*(low||flat?1:.9);T.gy=-T.by*.6;T.gz=0;
  if(st===0||sprint){T.bx=Math.max(T.bx,-.2)-.07;T.by+=.1*side;if(!moving){T.py=1.08;T.h0=.3;T.h1=-.16;T.k0=-.34;T.k1=-.22}}}
 else if(aimUp&&st!==1&&st!==2&&st!==18){T.gx=pitch-T.bx*.9;T.gy=-T.by}
 // knife out: low, bladed stance, and the lunge drives off the back leg
 if(o.knife&&(st===0||st===5||st===6||st===4)){const q=o.strike||0,lead=side>0?1:0,rear=1-lead,on=q>0&&st!==4;T.gx=pitch*.55-T.bx*.35;T.gy=-T.by*.5;T.gz=T.ox=T.oy=T.oz=0;
  if(!moving&&st===0&&!on){T.py=1.05+Math.sin(a.idle*2.4)*.01;T.bx=-.2;T['h'+rear]=.62-T.bx*.6;T['k'+rear]=-.62;T['h'+lead]=-.34-T.bx*.6;T['k'+lead]=-.34}
  if(on){rate=q<.42?70:26;const v=l=>BODY.strikeAt(l,q);T.bx=v([-.2,.16,.04,-.66,-.6,-.2]);T.by=0;T.bz=0;T.hy=0;if(!air)T.py=v([1.05,1.15,1.12,.81,.84,1.05]);
   T['h'+lead]=v([.1,1.2,1.5,1.28,1.2,.1])-T.bx*.6;T['k'+lead]=v([-.4,-1.7,-1.5,-1.0,-1.0,-.4]);T['h'+rear]=v([-.1,-.1,-.45,-.95,-.85,-.1])-T.bx*.6;T['k'+rear]=v([-.3,-.4,-.3,-.18,-.3,-.3]);T.gx=pitch*.7}}
 o.brace=(o.brace||0)+(brace-(o.brace||0))*ease(brace?20:30);o.braceSide=st===9?dir||1:0;o.shoulder=side;
 const c=a.c;if(st===10&&a.tail){c.bx+=a.tail[0];c.py+=a.tail[1]}if(st!==10&&st!==18)a.dive=false;a.tail=null; // out of a backflip into the slide: what was left of the turn carries on into the drop
 for(const k of KEYS)c[k]+=(T[k]-c[k])*ease(k==='ads'?24:rate);
 // landing: an instant dip that springs back
 const L=a.land,py=c.py-.24*L,bx=c.bx-.2*L;
 // rolls and flips turn around the middle of the body, eased in and out
 const p=Math.max(0,Math.min(1,prog)),turn=st===2?flipTurn(p):st===18?backTurn(p):st===1?(p*.45+p*p*(3-2*p)*.55)*Math.PI*2:0;
 const spin=_Q.setFromEuler(_E.set(st===1?-turn:st===18?turn:0,0,st===2?-dir*turn:0));
 b.quaternion.setFromEuler(_E.set(bx,c.by,c.bz,'YXZ')).premultiply(spin);
 const mid=st===1?.34:st===2?.3:st===18?.12:0,lift=st===1?-.2*Math.sin(p*Math.PI)+.16*Math.pow(Math.sin(p*Math.PI*2),2):st===2?.36*Math.pow(Math.sin(p*Math.PI),1.3)-.3*Math.exp(-Math.pow((p-.17)/.1,2))-.26*Math.exp(-Math.pow((p-.86)/.09,2)):st===18?.46*Math.pow(Math.sin(Math.max(0,Math.min(1,(p-.08)/.84))*Math.PI),.9)-.14*Math.exp(-Math.pow((p-.06)/.06,2))-.02*Math.exp(-Math.pow((p-.94)/.07,2)):0;
 if(st===18&&p>.6)a.tail=[turn-Math.PI*2,lift];
 _P.set(0,mid,0).applyQuaternion(spin);b.position.set(-_P.x,py+mid-_P.y+lift,-_P.z);
 (o.spin||(o.spin=new THREE.Quaternion())).copy(spin);(o.spinAt||(o.spinAt=new THREE.Vector3())).set(0,py+mid+lift,0); // the turn and what it turns about: first person shows a smaller one (fpbody.js)
 const [l0,l1]=o.legs;l0.rotation.set(c.h0+.5*L,c.hy+c.y0,c.z0);l1.rotation.set(c.h1+.5*L,c.hy+c.y1,c.z1);
 a.seat=(a.seat||0)+(seat-(a.seat||0))*ease(26);if(a.seat<.002)a.seat=0;
 o.knees[0].rotation.x=c.k0-.95*L;o.knees[1].rotation.x=c.k1-.95*L;
 // the seated slide twists both hips too far for plain angles, so blend straight to the solved leg poses (mirrored with the shoulder)
 if(a.seat){const lead=side>0?1:0;
  for(const[i,p]of[[lead,SEAT.lead],[1-lead,SEAT.fold]]){SQ.set(p[0],p[1]*side,p[2]*side,p[3]).normalize();o.legs[i].quaternion.slerp(SQ,a.seat);o.knees[i].rotation.x+=(p[4]-o.knees[i].rotation.x)*a.seat}}
 a.prone=(a.prone||0)+(prone-(a.prone||0))*ease(26);if(a.prone<.002)a.prone=0;o.extend=a.prone;
 a.arch=(a.arch||0)+(arch-(a.arch||0))*ease(45);if(a.arch<.002)a.arch=0;o.arch=a.arch; // the backflip bends the same hinged back, the other way up
 o.bent=Math.max(a.prone*(o.crawl?.42:1),a.arch*.95);
 if(a.prone)for(let i=0;i<2;i++){const dr=o.crawl?Math.max(0,Math.sin(o.phase+(i?Math.PI:0)))*(moving?1:0):0,k=o.crawl?proneLeg(i,b.quaternion,0,crawlLeg(i,dr)):proneLeg(i,b.quaternion,Math.sin(a.idle*9+i*2.6)*.09);o.legs[i].quaternion.slerp(PQ,a.prone);o.knees[i].rotation.x+=(k-o.knees[i].rotation.x)*a.prone}
 // the weapon and arms turn about the shoulders, not the hips
 o.tac=c.tc;o.oh=c.oh;const gun=o.gun;gun.scale.x=side;gun.rotation.set(c.gx+kick*.07,c.gy,c.gz,'YXZ');
 _P.set(0,.45,0).applyEuler(gun.rotation);gun.position.set(c.ox-_P.x,c.oy+.45-_P.y,c.oz+kick*.06-_P.z);if(o.swp)SWAP.pose(o,gun,side);
 // the shoulders ride up and back with the hinged chest
 if(o.bent){const u=HINGE.lift*o.bent,r=.45-HINGE.chest;gun.position.y+=HINGE.chest+r*Math.cos(u)-.45;gun.position.z+=r*Math.sin(u)}}
// how far round the flip is, in radians: quick off the floor, round by the time the first foot lands
const flipTurn=p=>{const q=Math.max(0,Math.min(1,p/.95));return(q*.5+q*q*(3-2*q)*.5)*Math.PI*2};
// the backflip starts slowly (the hips are highest about a quarter of the way round), whips the feet through and settles
const backTurn=p=>{const q=Math.pow(Math.max(0,Math.min(1,(p-.05)/.9)),1.42);return q*q*(3-2*q)*Math.PI*2};
const TAC={gx:1.1,gy:.1,gz:-.12,ox:.13,oy:-.03,oz:.06};
const _Q=new THREE.Quaternion(),_E=new THREE.Euler(),_P=new THREE.Vector3();
