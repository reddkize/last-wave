 // ---------- High Score: the arcade, south-east. One tall hall with a gallery round two sides, and a front room under the other roof terrace ----------
 function arcade(o){const A=11,E=37,N=2,MZ=9,S_=Z1,H=8.3,cs=0x6a5ab0,ci=0xffffff;
  W2(o.s,cs,o.a,ci,1,'x',N,A,E,0,RF-.02,[DR(22,26.2),DR(13,15.6),W(16.8,20),W(28.2,31.2),W(32.8,35.6)]);W2(o.s,cs,o.a,ci,-1,'z',E,N,MZ,0,RF-.02);W2(o.s,cs,o.a,ci,-1,'z',E,MZ,S_,0,H);W2(o.s,cs,o.a,ci,-1,'x',S_,A,E,0,H);
  W2(o.s,cs,o.a,ci,1,'z',A,N,MZ,0,RF-.02);W2(o.s,cs,o.a,ci,1,'z',A,MZ,S_,0,H,[DR(9.4,11.7),DR(12.7,15.8),W(22.8,25)]);
  W2(o.a,ci,o.a,ci,1,'x',MZ,A,E,0,H,[[11.3,17.3,0,DH,tr],[18,30,0,DH,tr],[30.7,36.7,0,DH,tr],W(14,16,F+1,F+2.8),W(20,22,F+1,F+2.8),W(25.6,27.6,F+1,F+2.8),[31.8,34.6,F,F+3.5,tr]]);
  lid(o.s,A-.15,MZ-.15,E+.15,S_+.15,H-.15,H+.05,0x3c2f6c,0x8a7ac0);for(const[a,b,c,d]of[[A-.25,MZ-.25,E+.15,MZ+.15],[A-.25,MZ,A+.15,S_]])D(o.k,a,H,b,c,H+.45,d,P_.pink);
  B(o.t,A-.2,F-.25,N-.2,E+.15,F,MZ,0x46377a,{top:0xb8a8e0});const par=(a,b,c,d)=>{B(o.s,a,F,b,c,F+.9,d,cs);D(o.k,a-.06,F+.9,b-.06,c+.06,F+1,d+.06,P_.pink)};par(15,N-.15,E+.15,N+.15);par(A-.15,N-.15,11.9,N+.15);par(A-.15,N+.15,A+.15,4.6);par(A-.15,7.2,A+.15,MZ);par(E-.15,N+.15,E+.15,MZ);outStair(o,9.7,-1.15,1,2.55);
  AirUnit(o,23.4,F,5.6);AirUnit(o,30.6,F,4.4,1);Plant(o,17.2,4.6,19.6,5.5,P_.pink,.62,F);
  // gallery: east side and south side, two flights up
  B(o.j,29.8,F-.25,MZ+.15,E-.15,F,S_-.15,0x4a3a80,{top:0xffffff});B(o.j,A+.15,F-.25,22.2,30,F,S_-.15,0x4a3a80,{top:0xffffff});steps.c=0x37e0d8;steps(o.j,12.25,16.2,0,F,[0,1],2.2,0xd8c8ff,12,.5,o.n);steps.c=0xff4fa8;steps(o.j,23.85,14.1,0,F,[1,0],2.3,0xd8c8ff,12,.5,o.n);steps.c=0;
  RL(o,29.88,MZ+.3,29.88,12.85,F,P_.pur,P_.pink);RL(o,29.88,15.35,29.88,22.15,F,P_.pur,P_.pink);RL(o,13.5,22.2,29.9,22.2,F,P_.pur,P_.pink);for(const[x,z]of[[18,22.5],[24,22.5],[30.3,22.5],[30.3,18.6]])Pillar(o,x,z,0,F-.25,P_.pur);
  for(const[x0,z0,x1,z1]of[[13.5,22.1,30,22.16],[29.74,15.4,29.8,22.2]])neon(o,x0,F-.2,z0,x1,F-.1,z1,0x37e0d8);
  // the floor: machines stand in walls two deep with ways through, then open ground with low tables
  CabRow(o,16.8,13.4,3,4);CabRow(o,16,13.4,1,4);CabRow(o,20.6,17.4,0,4);CabRow(o,20.6,16.55,2,4);AirHockey(o,16,19.4,1);AirHockey(o,26.6,19.2,0);Dance(o,35.6,19.4,3);Dance(o,35.6,15.6,3);
  CabRow(o,27.4,10.1,0,3);Racer(o,20.6,10.5,0,0);Racer(o,22,10.5,0,1);CabRow(o,36.3,11.2,3,3);Claw(o,33.4,12.3,0,P_.teal);
  CabRow(o,20.4,27.3,2,5);CabRow(o,27,24.6,2,3);CabRow(o,27,25.42,0,3);Claw(o,16,25,0);Claw(o,31.6,24.8,0,P_.yel);CabRow(o,36.3,25,3,4);
  // the front room: prize counter and change machines
  B(o.w,32,0,5.4,36.85,1.1,6.3,P_.pur,{top:P_.yel});B(o.w,36.2,0,6.3,36.85,2.4,8.8,P_.dk);for(let i=0;i<10;i++)toybox(o,36.1,[.4,1.05,1.7][i%3],6.5+(i/3|0)*.55);for(let i=0;i<5;i++)o.k.geo(new T.SphereGeometry(.2,10,8),CABC[i],32.6+i*.5,1.32,5.9);art('prize',3.4,.8,34.4,3.2,5.36,Math.PI);o.k.box(34.4,2.8,5.45,3.6,.8,.1,P_.night);CabRow(o,17.4,5.6,3,3);CabRow(o,18.22,5.6,1,3);Claw(o,12.2,4.4,1,P_.teal);AirHockey(o,28,6,1);
  // upstairs: skee ball, a party table, and a neon wave
  LIFT=F;for(let i=0;i<4;i++)Skee(o,14.6+i*1.2,26.2,2);LIFT=0;tableUp(o,21.5,25.4);tableUp(o,26.6,25.4);CabUp(o,35.9,20.4,3,4);Crate(o,33.6,F,24.6,1.2,P_.pur);CabUp(o,33.2,16.9,0,2);
  // light: coloured tubes across the ceiling and round the walls
  for(let i=0;i<5;i++){const z=11+i*3.4,c=[0xff4fa8,0x37e0d8,0xffd23f,0x9a6bff,0xff7a3c][i];neon(o,A+.6,H-.34,z,E-.6,H-.24,z+.14,c)}for(const[x,z,c]of[[14,12,0xff4fa8],[21,13,0x37e0d8],[28,12,0x9a6bff],[33,13,0xff7a3c],[16,19.5,0xffd23f],[22,20,0xff4fa8],[27,19,0x37e0d8],[33.6,19,0xff4fa8],[14,25,0x9a6bff],[20,25,0x37e0d8],[27,26.6,0xffd23f],[34,26,0xff4fa8],[14,5,0xff4fa8],[21.5,5,0xffd23f],[30,5,0x37e0d8]])pool(x,z,3.9,c,.5);
  {let p=null;for(let i=0;i<=40;i++){const x=14+i*.5,y=6.4+Math.sin(i*.55)*.7;const q=V(x,y,27.78);if(p)seg(o.n,p,q,.07,.07,i%2?0x37e0d8:0x6af0ff,5,0);p=q}for(let i=0;i<=40;i++){const q=V(14+i*.5,5.75+Math.sin(i*.55+.5)*.6,27.78);if(i)seg(o.n,p,q,.05,.05,0xff4fa8,5,0);p=q}}
  for(const z of[3.6,7.2]){Tube(o,24,F-.34,z,8,1,0xff8ad0);Tube(o,14,F-.34,z,3,1,0x8af0e8)}
  // sign
  D(o.k,18.4,F+1.02,N-.55,29.8,F+3.5,N-.2,P_.night);art('arc',11,2.2,24.1,F+2.26,N-.57,Math.PI);for(const y of[F+1.02,F+3.42])neon(o,18.4,y,N-.6,29.8,y+.09,N-.52,0x37e0d8);for(const x of[18.4,29.71])neon(o,x,F+1.02,N-.6,x+.09,F+3.5,N-.52,0xff4fa8);solid(18.4,F+1,N-.55,29.8,F+3.5,N-.15);noTop(18.4,N-.6,29.8,N-.1,F+3.4);awn(o.k,24.1,F-.05,N-.16,5.4,1.3,P_.pur,P_.pink,Math.PI);solid(21.4,3.55,N-1.3,26.8,F-.05,N);noTop(21.4,N-1.4,26.8,N-.16,4);glow(24,F+2.3,N-1,5,0xff6fc0);pool(24,N-1.6,6,0xff7fc8,.55)}
 const CabUp=(o,x,z,q,n)=>{LIFT=F;CabRow(o,x,z,q,n);LIFT=0};
 const tableUp=(o,x,z)=>{B(o.k,x-1.2,F+.75,z-.55,x+1.2,F+.85,z+.55,P_.yel);B(o.k,x-.9,F,z-.1,x+.9,F+.75,z+.1,P_.dk);for(const e of[-1,1])B(o.k,x-1.2,F,z+e*1.05-.2,x+1.2,F+.48,z+e*1.05+.2,P_.pink);o.k.cyl(x,F+.85,z,.3,.3,.22,P_.white,12);for(let i=0;i<5;i++)o.n.box(x-.16+i*.08,F+1.07,z,.03,.14,.03,0xffd060,{ink:0})};

 // ---------- The Gumdrop: the candy shop, south-west, with its kitchen on a raised floor ----------
 function candy(o){const A=-37,E=-15,N=8,S_=Z1,H=5.4,cs=0xffb0c8,ci=0xffffff;
  W2(o.s,cs,o.c,ci,1,'x',N,A,E,0,H,[DR(-31,-28),DR(-20.8,-18),W(-26.8,-23.4),W(-35.6,-32.8)]);W2(o.s,cs,o.c,ci,1,'z',A,N,S_,0,H);W2(o.s,cs,o.c,ci,-1,'x',S_,A,E,0,H);W2(o.s,cs,o.c,ci,-1,'z',E,N,12,0,H,[DR(8.8,11.3)]);W2(o.t,P_.cream,o.c,ci,-1,'z',E,12,S_,0,H,[DR(18,21.4),W(14,16.2)]);
  lid(o.s,A-.15,N-.15,E+.15,S_+.15,H-.2,H+.05,0xfff0f4,0xd88aa8);D(o.k,A-.1,H,N-.3,E+.2,H+.5,N+.15,P_.white);D(o.k,E-.15,H,N,E+.25,H+.5,12,P_.white);
  // icing along the front, and sprinkles
  for(let i=0;i<36;i++){const x=A+.3+i*.61,l=.35+.3*Math.abs(Math.sin(i*1.7));o.k.cyl(x,H-l,N-.3,.02,.27,l,P_.white,7,{hull:0})}for(let i=0;i<40;i++)o.k.box(A+.5+i*.54,H+.1+(i*7%4)*.08,N-.32,.16,.06,.03,CABC[i%8],{ink:0,r:[0,0,i]});
  const K=1.4;B(o.t,A+.15,0,15.9,-29.85,K,S_-.15,0xffc4d8,{top:0xfff0f4});steps.c=0xff8fb8;steps(o.t,-27.9,21.5,0,K,[-1,0],3.6,0xffd8e6,4,.5,o.n);steps(o.t,-34.4,13.9,0,K,[0,1],3.2,0xffd8e6,4,.5,o.n);steps.c=0;
  // the kitchen: stove, the big taffy pot, a counter on its edge
  B(o.w,-36.8,K,26.6,-31.5,K+1,27.8,0x7fd8d0,{top:P_.cream});B(o.k,-36.8,K,17.2,-36,K+1,22.5,0x7fd8d0,{top:P_.cream});o.k.cyl(-33.4,K,23.6,1.1,1.25,.95,0xe0a050,16);o.k.cyl(-33.4,K+.95,23.6,1.3,1.3,.14,0xb87830,16,{top:0xff7fb0});round(-33.4,23.6,1.2,K,K+1.1);o.w.box(-33.1,K+1.0,23.4,.1,1.6,.1,P_.wood,{r:[.3,0,.35]});for(let i=0;i<5;i++)o.k.cyl(-36.4,K+1,17.8+i*.95,.2,.24,.3,[0xff6f9f,0xffcf5a,0xb88af0][i%3],9,{hull:0});o.k.box(-34.2,K+1,27.2,1.6,.1,.8,P_.dk);for(const x of[-34.6,-33.8])o.n.cyl(x,K+1.1,27.2,.2,.2,.02,0xff7a3c,10,{hull:0});
  B(o.k,-30.25,K,23.8,-29.95,K+1.05,27.8,P_.pink,{top:P_.white});B(o.k,-30.25,K,16,-29.95,K+1.05,19.4,P_.pink,{top:P_.white});
  // the shop floor: a giant cake to fight round, gumball machines, jars, lollipops
  {const x=-22.4,z=20;o.k.cyl(x,0,z,2.1,2.1,.9,0xffc8dc,24,{top:P_.white});o.k.cyl(x,.9,z,1.45,1.45,.8,P_.cream,22,{top:0xffe0ec});o.k.cyl(x,1.7,z,.85,.85,.7,0xffa8c8,18,{top:P_.white});for(const[r,y,n]of[[2.1,.9,22],[1.45,1.7,16],[.85,2.4,10]])for(let i=0;i<n;i++){const a=i/n*TAU;o.k.geo(new T.SphereGeometry(.17,8,6),P_.white,x+Math.cos(a)*(r-.06),y,z+Math.sin(a)*(r-.06),{ink:i%2?.012:0})}for(let i=0;i<14;i++){const a=i/14*TAU;o.k.geo(new T.IcosahedronGeometry(.12,0),CABC[i%8],x+Math.cos(a)*2.1,.45,z+Math.sin(a)*2.1,{ink:0})}o.k.geo(new T.SphereGeometry(.32,12,9),P_.red,x,2.72,z);round(x,z,2.05,0,.9);round(x,z,1.42,.9,1.7);round(x,z,.85,1.7,2.4);solid(x-.28,2.4,z-.28,x+.28,3,z+.28)}
  Gum(o,-18,24.6,1.05,P_.red);Gum(o,-26.4,13.6,1,P_.teal);Gum(o,-18.9,12.5,.9,P_.pur);
  Shelf(o,-23.4,13.6,3.2,1,0xfff0f4,jar,1.9);Shelf(o,-22.6,25.4,4.2,1,0xfff0f4,jar,1.2);Shelf(o,-27.2,26,2.8,0,0xfff0f4,jar,1.9);Shelf(o,-36.3,11.6,3.6,0,0xfff0f4,jar,1.9);
  for(const[x,z]of[[-30,12.4],[-30,15.8],[-19.6,17.2],[-19.6,23]])Cane(o,x,z,H-.2);for(const[x,z,h,c,r]of[[-32,13.4,2.1,P_.pink,.4],[-25.4,17.2,2.5,P_.teal,-.5],[-16.2,22.6,2.2,P_.yel,1.2],[-26,22.8,2.3,P_.pur,.2]])Lolly(o,x,z,h,c,r);
  B(o.w,-25.6,0,9.6,-22.6,1.1,10.4,0xff8fb8,{top:P_.white});for(let i=0;i<6;i++)jar(o,-25.3+i*.46,1.1,10);Barrels(o,-36.3,14.6);
  for(const[x,z]of[[-33.5,10.5],[-24,11.5],[-18,11],[-27.5,18.5],[-18.5,19.6],[-22,23.2],[-33.5,20.5],[-33.5,25.5]]){o.k.box(x,H-.8,z,.05,.6,.05,P_.white);o.n.geo(new T.SphereGeometry(.3,12,9),[0xffb0d0,0xa8f0e8,0xffe08a][Math.abs(x*2|0)%3],x,H-1,z,{ink:0});glow(x,H-1,z,2.4,0xffc0d8);pool(x,z,4.2,0xffd0e0,.45)}
  // sign: the name between two sweets
  D(o.k,-31.4,H+.5,N-.36,-20.2,H+2.9,N,0xd8447c);art('candy',10.6,2.2,-25.8,H+1.7,N-.38,Math.PI);for(const e of[-1,1])Lolly(o,-25.8+e*6.9,N-.1,1.4,e<0?P_.teal:P_.yel,0,H+.3,1.15);for(const y of[H+.5,H+2.82])neon(o,-31.4,y,N-.42,-20.2,y+.09,N-.35,0xfff0a8);glow(-25.8,H+1.7,N-1,5,0xff8fc0);pool(-25.8,N-2,6.5,0xff9fc8,.5);awn(o.k,-29.5,4.1,N-.16,4,1.2,P_.pink,P_.white,Math.PI);awn(o.k,-19.4,4.1,N-.16,3.8,1.2,P_.pink,P_.white,Math.PI);for(const x of[-29.5,-19.4]){solid(x-2,3.6,N-1.2,x+2,4.1,N);noTop(x-2,N-1.3,x+2,N-.16,4)}}
 const Barrels=(o,x,z)=>{for(const[a,b,c]of[[0,0,0xff8fb8],[0,-.8,0x7fd8d0]]){o.k.cyl(x+a,0,z+b,.32,.36,.9,c,12,{top:P_.white});solid(x+a-.33,0,z+b-.33,x+a+.33,.9,z+b+.33)}};

 // ---------- the food court: a bright hall that joins the candy shop to the arcade ----------
 function court(o){const A=-15,E=11,N=12,S_=Z1,H=6,cs=0x58c0b4,ci=P_.cream;
  W2(o.t,cs,o.t,ci,1,'x',N,A,E,0,H,[DR(-13.4,-10.4),DR(-4,0),DR(6,8.8),W(-9,-5.6),W(1.6,4.6)]);W2(o.t,cs,o.t,ci,-1,'x',S_,A,E,0,H);D(o.t,A-.15,5.45,N,A+.15,H,S_,ci);
  // roof: ribs with glass between, so the sky is over you
  for(let i=0;i<=6;i++)D(o.k,A+.15+i*4.28-.14,H-.35,N,A+.15+i*4.28+.14,H-.015,S_,P_.coral);for(const z of[N+4,N+8,N+12])D(o.k,A,H-.25,z-.08,E,H-.05,z+.08,P_.coral);solid(A-.15,H-.05,N-.15,E+.15,H+.1,S_+.15);noTop(A-.2,N-.2,E+.2,S_+.2,H+.1);D(o.k,A,H,N-.25,E,H+.5,N+.15,P_.yel);
  // three counters along the back wall
  for(const[x0,x1,c,n,c2]of[[-14.6,-7.4,P_.red,'pizza',P_.cream],[-5.8,1.8,P_.teal,'noodle',P_.cream],[3.4,10.6,P_.yel,'shake',P_.pink]]){const m=(x0+x1)/2;B(o.w,x0,0,24.6,x1,1.1,25.4,c,{top:P_.cream});D(o.k,x0,3.1,24.5,x1,3.25,27.85,c2);D(o.k,x0,3.25,24.45,x1,4.35,24.65,P_.night);art(n,4.4,1,m,3.8,24.42,Math.PI);D(o.k,x0,1.9,27.5,x1,2,27.85,c2);for(let i=0;i<8;i++)o.k.box(x0+.6+i*.85,2,27.66,.3,.3+.15*(i%3),.3,CABC[(i+2)%8],{ink:0});B(o.k,x0,0,27.3,x1,1,27.85,0xb8b0c8);for(const x of[x0+.1,x1-.1])B(o.k,x-.1,1.1,24.8,x+.1,3.1,25.1,c);Tube(o,m,3.02,26.2,4.6,1,0xffe6b8);pool(m,25.5,5,0xffd8a0,.5)}
  o.k.cyl(-12.4,1.1,25,.5,.5,.06,0xe0a050,16,{top:0xffcf5a});for(let i=0;i<7;i++)o.k.cyl(-12.4+Math.cos(i*.9)*.3,1.16,25+Math.sin(i*.9)*.3,.07,.07,.02,P_.red,7,{hull:0});for(let i=0;i<4;i++){o.k.cyl(-4.6+i*.8,1.1,25,.2,.13,.2,P_.red,10,{top:0xffe0a0,hull:0})}for(let i=0;i<4;i++){o.k.cyl(5+i*.7,1.1,25,.1,.14,.32,[0xff9fc4,0xf8e8c8,0x9a6a4a,0x9fe0c4][i],9,{hull:0});o.k.geo(new T.SphereGeometry(.1,8,6),P_.red,5+i*.7,1.5,25,{ink:0})}
  // a raised middle with a tree in it: one metre up, steps on two sides
  const Y=.7;B(o.t,-6.2,0,16.1,2.2,Y,20.6,0xf0c0a0,{top:0xffe6cc});steps.c=0xffd23f;steps(o.t,-2,15.1,0,Y,[0,1],4,0xf8d0b0,2,.5,o.n);steps(o.t,-2,21.6,0,Y,[0,-1],4,0xf8d0b0,2,.5,o.n);steps.c=0;Plant(o,-3.4,17.6,-.6,19.2,P_.teal,.75,Y);
  {const x=-2,z=18.4;o.k.cyl(x,Y+.7,z,.24,.16,2.2,0x8a5a3a,9);for(const[a,b,c,r]of[[0,3.5,0,1],[-.85,3.1,.2,.72],[.85,3.2,-.2,.76],[.15,3.15,.8,.66],[-.1,3.2,-.8,.66]])o.k.geo(new T.IcosahedronGeometry(r,1),[0xff9fc4,0xffb8d4,0xff8ab4][Math.abs(a*9|0)%3],x+a,Y+b-.1,z+c);solid(x-.24,Y+1.2,z-.24,x+.24,Y+3,z+.24)}
  LIFT=Y;Bench(o,-5.3,18.4,1,P_.coral);LIFT=0;RailLow(o,-6.1,16.2,-4.1,16.2,Y);RailLow(o,.1,16.2,2.1,16.2,Y);RailLow(o,-6.1,20.5,-4.1,20.5,Y);RailLow(o,.1,20.5,2.1,20.5,Y);
  for(const[x,z,c]of[[-11.8,15.4,P_.coral],[-11.6,20.6,P_.teal],[-8.6,18,P_.yel],[5.4,15.6,P_.pur],[7.6,21.4,P_.coral],[5,20.2,P_.teal]])Table(o,x,z,c);
  Photo(o,9.9,18,3);B(o.k,-14.7,0,22,-13.9,2.1,24.2,P_.blue,{top:P_.cream});for(let i=0;i<8;i++)o.n.box(-13.88,.55+(i>>1)*.36,22.35+i%2*.75,.03,.28,.55,CABC[i%8],{ink:0}); // photo booth and a snack machine
  Plant(o,-10.3,12.4,-9.1,13.3,P_.coral);Plant(o,.1,12.4,1.4,13.3,P_.coral);
  for(const[x,z]of[[-10.7,17.5],[-2,14],[6.6,17.5]])pool(x,z,5,0xffe0b0,.4);for(let i=0;i<6;i++)Balloon(o,-12+i*4.1,5.2,17+(i%2)*3.4,CABC[i])}
 const RailLow=(o,a,b,c,d,y)=>RL(o,a,b,c,d,y,P_.teal,P_.cream);
 const Photo=(o,x,z,q)=>{const[s]=at(o,x,0,z,q);o.k.box(0,0,0,2,2.5,1.3,P_.pur);o.k.box(0,2.5,0,2.1,.35,1.4,P_.yel);o.u.box(-.35,.55,.67,1.05,1.75,.05,P_.red);o.k.box(.65,1.2,.66,.45,.6,.03,P_.white);for(let i=0;i<3;i++)o.k.box(.65,1.26+i*.18,.68,.3,.13,.02,CABC[i],{ink:0});for(let i=0;i<7;i++)o.n.box(-.85+i*.28,2.6,.71,.12,.14,.04,0xfff0a0,{ink:0});s(-1,0,-.66,1,2.85,.72);o.at(null)};
