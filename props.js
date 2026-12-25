// ---------- the props: shipping containers, buses, the RV, crates, ammo crates, cargo boxes, barriers and wall art.
// Looks only. Every shape stays on (or within a few cm of) the solid it dresses, so cover and collision are unchanged.
// Detail is painted into one atlas at load, so it costs no frame time; real geometry is kept for edges, ribs and wheels ----------
const PROPS=(()=>{
 const W=2048,sheet=document.createElement('canvas'),marks=document.createElement('canvas');sheet.width=sheet.height=W;marks.width=marks.height=2048;
 const g=sheet.getContext('2d'),dg=marks.getContext('2d');let s=23;const r=()=>(s=(s*48271)%2147483647)/2147483647;
 // ----- painting tools -----
 function packer(ctx,size){let x=0,y=0,row=0;return(w,h,paint)=>{if(x+w>size){x=0;y+=row+12;row=0}if(y+h>size)console.warn('atlas full');
   const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);ctx.drawImage(c,x,y);
   const rect=[(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size];x+=w+12;row=Math.max(row,h);return rect}}
 const fill=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function blots(c,w,h,n,col,a,r0,r1){for(let i=0;i<n;i++){const x=r()*w,y=r()*h,R=r0+r()*(r1-r0),q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-R,y-R,R*2,R*2)}}
 function drips(c,w,h,n,col,len){for(let i=0;i<n;i++){const x=r()*w,y=r()*h*.6,l=len*(.3+r()),q=c.createLinearGradient(0,y,0,y+l);q.addColorStop(0,`rgba(${col},${.3+r()*.4})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x,y,1+r()*4,l)}}
 function scratches(c,w,h,n){for(let i=0;i<n;i++){c.strokeStyle=r()<.6?`rgba(236,226,210,${.15+r()*.4})`:`rgba(24,18,16,${.2+r()*.4})`;c.lineWidth=.6+r();const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*46-23,y+r()*14-7);c.stroke()}}
 function rivet(c,x,y,k=3){c.fillStyle='rgba(20,14,12,.7)';c.beginPath();c.arc(x+1,y+1.4,k,0,7);c.fill();c.fillStyle='rgba(206,194,176,.75)';c.beginPath();c.arc(x-.4,y-.4,k*.7,0,7);c.fill()}
 function wear(c,w,h,rust=1){blots(c,w,h,w*h/9000*rust,'96,46,20',.55,3,22);blots(c,w,h,w*h/22000*rust,'58,28,14',.7,2,10);drips(c,w,h,w/16*rust,'74,36,16',h*.5);scratches(c,w,h,w*h/2600);
  const q=c.createLinearGradient(0,h*.55,0,h);q.addColorStop(0,'rgba(44,32,26,0)');q.addColorStop(1,'rgba(44,32,26,.6)');c.fillStyle=q;c.fillRect(0,0,w,h)}
 function words(c,t,x,y,size,col,a=.85){c.save();c.globalAlpha=a;c.font=`900 ${size}px "Arial Black",Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y);c.restore();
  for(let i=0;i<size*t.length/5;i++)fill(c,'rgba(60,40,30,.35)',x+(r()-.5)*size*t.length*.6,y+(r()-.5)*size,1+r()*4,1+r()*2)}
 function chevrons(c,x,y,w,h,step=34){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fill(c,'#d9a02c',x,y,w,h);c.fillStyle='#1d1a18';for(let i=-h;i<w+h;i+=step){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+h,y);c.lineTo(x+i+h+step/2,y);c.lineTo(x+i+step/2,y+h);c.fill()}c.restore()}
 function glass(c,x,y,w,h,broken){const q=c.createLinearGradient(x,y,x+w,y+h);[[0,'#16121a'],[.45,'#2c2632'],[.52,'#8a6660'],[.6,'#2a2430'],[1,'#100d12']].forEach(a=>q.addColorStop(...a));fill(c,'#0c0a0c',x-4,y-4,w+8,h+8);fill(c,q,x,y,w,h);
  if(broken){const px=x+w*(.2+r()*.6),py=y+h*(.3+r()*.5);c.fillStyle='#070506';c.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28,k=6+r()*h*.32;c.lineTo(px+Math.cos(a)*k*1.3,py+Math.sin(a)*k)}c.fill();c.strokeStyle='rgba(220,215,225,.5)';c.lineWidth=1;for(let i=0;i<8;i++){const a=r()*7;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*w*.5,py+Math.sin(a)*h*.6);c.stroke()}}}
 function boards(c,x,y,w,h){for(let i=0;i<3;i++){c.save();c.translate(x+w/2,y+h*(.2+i*.3));c.rotate((r()-.5)*.16);fill(c,['#7a5a3a','#8a6a44','#68492e'][i],-w/2-3,-h*.13,w+6,h*.25);for(const q of[-1,1])rivet(c,q*(w/2-8),0,2.5);c.restore()}}
 // ----- the painted panels -----
 const add=packer(g,W),mark=packer(dg,2048);
 // corrugated steel: light and shade are painted on each fold
 const ribs=(c,w,h,n)=>{const step=w/n;for(let i=0;i<n;i++){const x=i*step;fill(c,'rgba(255,240,220,.2)',x+step*.08,0,step*.16,h);fill(c,'rgba(0,0,0,.22)',x+step*.52,0,step*.2,h);fill(c,'rgba(0,0,0,.4)',x+step*.72,0,step*.07,h)}};
 const TINT=[['#a85434','CARGOLINE'],['#4d7f7c','NORTHSTAR FREIGHT'],['#b2893a','HAULWAY'],['#7b6a80','ORBITAL CO']];
 const sides=TINT.map(([col,name],k)=>add(496,232,(c,w,h)=>{fill(c,col,0,0,w,h);blots(c,w,h,30,'255,236,210',.1,20,70);blots(c,w,h,24,'30,20,20',.16,20,80);ribs(c,w,h,17);
   words(c,name,w*.5,h*.36,name.length>12?30:44,'#efe6d4',.82);words(c,['CGLU 204531 7','NSFU 881204 2','HWXU 449017 5','OBTU 300968 1'][k],w*.8,h*.14,17,'#f2ead8');words(c,'MAX GR 30480 KG',w*.8,h*.23,11,'#f2ead8',.7);
   fill(c,'rgba(20,14,12,.55)',0,0,w,9);fill(c,'rgba(20,14,12,.6)',0,h-12,w,12);for(let x=8;x<w;x+=30){rivet(c,x,5,2);rivet(c,x,h-6,2.4)}wear(c,w,h);
   if(k%2)words(c,['STAY OUT','NO FOOD INSIDE'][k>>1],w*.28,h*.68,26,'#e8e0cc',.6)}));
 const doors=TINT.map(([col],k)=>add(248,232,(c,w,h)=>{fill(c,col,0,0,w,h);blots(c,w,h,14,'30,20,20',.2,14,50);
   for(const q of[0,1]){const x=q*w/2;fill(c,'rgba(0,0,0,.34)',x+5,8,w/2-10,h-18);fill(c,col,x+9,12,w/2-18,h-26);for(let y=30;y<h-24;y+=38){fill(c,'rgba(255,240,220,.18)',x+12,y,w/2-24,5);fill(c,'rgba(0,0,0,.3)',x+12,y+5,w/2-24,6)}
    for(const bx of[.14,.34]){const X=x+bx*w;fill(c,'#2a2524',X,6,6,h-12);fill(c,'rgba(220,214,200,.6)',X+1,6,2,h-12);for(const y of[20,h-24])fill(c,'#1c1817',X-4,y,14,8);fill(c,'#1c1817',X-2,h*.62,26,7)}
    for(const y of[36,h/2,h-40])fill(c,'#1e1a19',q?w-16:3,y,13,12)}
   fill(c,'#0d0a0a',w/2-2,8,4,h-16);words(c,['22G1','45R1','22G1','42U1'][k],w*.76,h*.2,19,'#efe8d8');chevrons(c,6,h-13,w-12,9,20);wear(c,w,h,.8)}));
 const roofs=TINT.map(([col])=>add(248,124,(c,w,h)=>{fill(c,col,0,0,w,h);ribs(c,w,h,10);blots(c,w,h,26,'170,150,130',.25,8,36);blots(c,w,h,22,'70,32,14',.6,4,26);scratches(c,w,h,70)}));
 // bus and RV sides: windows, trim and doors
 const busSide=[['#c79a32','CITY LINE 9',0],['#5d7590','EVAC 04',1],].map(([col,name,k])=>add(960,192,(c,w,h)=>{fill(c,col,0,0,w,h);blots(c,w,h,36,'30,20,16',.18,16,70);
   for(let i=0;i<8;i++){const x=40+i*104,b=r();glass(c,x,26,84,62,b<.45);if(b>.72)boards(c,x,26,84,62);fill(c,'rgba(255,244,224,.28)',x-6,19,96,3)}
   glass(c,884,26,52,146,true);fill(c,'#1a1614',908,26,3,146);
   fill(c,'#2a2422',0,104,880,14);fill(c,'rgba(245,236,214,.85)',0,122,880,7);for(let x=12;x<w;x+=24){rivet(c,x,100,2);rivet(c,x,166,2)}
   for(let x=208;x<860;x+=208)fill(c,'rgba(0,0,0,.35)',x,96,2,82);
   words(c,name,300,148,30,'#f4ecd8');words(c,k?'ROUTE CLOSED':'NO SERVICE',640,148,24,'#2a1c14',.8);fill(c,'rgba(20,16,14,.75)',0,h-10,w,10);wear(c,w,h,1.2)}));
 const busEnd=[['#c79a32','9  DOWNTOWN'],['#5d7590','EVACUATION']].map(([col,name])=>[0,1].map(rear=>add(248,192,(c,w,h)=>{fill(c,col,0,0,w,h);blots(c,w,h,10,'30,20,16',.2,10,50);
   fill(c,'#151214',22,8,w-44,24);words(c,rear?'EMERGENCY EXIT':name,w/2,20,15,rear?'#e8b040':'#ffce62');
   if(rear){glass(c,30,44,w-60,58,true);fill(c,'rgba(0,0,0,.4)',w/2-44,108,88,66);for(const x of[18,w-38]){fill(c,'#a82c22',x,126,20,30);fill(c,'#e8a030',x,108,20,14)}}
   else{glass(c,16,40,w/2-20,66,true);glass(c,w/2+4,40,w/2-20,66,r()<.5);for(let y=122;y<160;y+=7)fill(c,'#1a1716',w/2-48,y,96,4);for(const x of[20,w-48]){c.fillStyle='#22201e';c.beginPath();c.arc(x+14,138,17,0,7);c.fill();c.fillStyle='#e9dcae';c.beginPath();c.arc(x+14,138,11,0,7);c.fill()}}
   fill(c,'#201c1b',0,h-22,w,16);fill(c,'#d8d2c0',w/2-28,h-21,56,14);words(c,'LW·0451',w/2,h-14,11,'#1a1a1a');wear(c,w,h)})));
 const rvSide=add(960,192,(c,w,h)=>{fill(c,'#cfc4a8',0,0,w,h);blots(c,w,h,44,'110,86,60',.18,16,70);for(let x=0;x<w;x+=120)fill(c,'rgba(0,0,0,.16)',x,0,2,h);
   for(const[y,t,col]of[[104,13,'#a4542c'],[121,7,'#d08a34'],[132,4,'#5a3a2a']]){fill(c,col,0,y,w,t)}
   for(const[x,ww]of[[56,120],[232,86],[560,132]]){fill(c,'#8a857a',x-9,29,ww+18,60);glass(c,x,36,ww,46,r()<.4);fill(c,'rgba(168,96,60,.75)',x,36,ww*.2,46);fill(c,'rgba(168,96,60,.75)',x+ww*.82,36,ww*.18,46)}
   fill(c,'#6a665c',372,26,108,162);fill(c,'#c8bda0',378,31,96,152);glass(c,396,44,60,42,false);fill(c,'#2a2624',458,108,10,26);
   fill(c,'#8d877b',726,110,96,54);for(let y=118;y<160;y+=8)fill(c,'#3a3632',734,y,80,3);
   words(c,'ROAMER',650,150,34,'#6a3a24');words(c,'WE HAVE WATER — KNOCK',190,160,19,'#7a2a1e',.85);glass(c,862,36,70,56,true);for(let x=12;x<w;x+=30){rivet(c,x,8,1.8);rivet(c,x,h-8,1.8)}wear(c,w,h,1.3)});
 const rvEnd=[0,1].map(rear=>add(248,192,(c,w,h)=>{fill(c,'#cfc4a8',0,0,w,h);blots(c,w,h,14,'110,86,60',.2,10,50);fill(c,'#a4542c',0,104,w,13);fill(c,'#d08a34',0,121,w,7);
   if(rear){glass(c,62,36,w-124,44,true);fill(c,'#35302c',w-58,6,7,h-20);fill(c,'#35302c',w-24,6,7,h-20);for(let y=14;y<h-20;y+=18)fill(c,'#4a433e',w-58,y,40,5);for(const x of[10,28])fill(c,'#a82c22',x,140,14,24);c.fillStyle='#23201e';c.beginPath();c.arc(62,146,28,0,7);c.fill();c.fillStyle='#8a857a';c.beginPath();c.arc(62,146,11,0,7);c.fill()}
   else{glass(c,14,26,w/2-18,70,true);glass(c,w/2+4,26,w/2-18,70,false);for(let y=136;y<164;y+=7)fill(c,'#2a2624',w/2-40,y,80,4);for(const x of[18,w-46]){fill(c,'#e9dcae',x,138,28,18);fill(c,'rgba(0,0,0,.35)',x,150,28,6)}}
   fill(c,'#3a3430',0,h-20,w,14);wear(c,w,h,1.2)}));
 const vehRoof=['#a98a42','#56687c','#b9b09a'].map(col=>add(480,124,(c,w,h)=>{fill(c,col,0,0,w,h);for(let x=0;x<w;x+=60){fill(c,'rgba(0,0,0,.25)',x,0,3,h);fill(c,'rgba(255,240,220,.18)',x+3,0,3,h)}for(const x of[110,330]){fill(c,'rgba(0,0,0,.45)',x,32,64,60);fill(c,'rgba(255,240,220,.22)',x+4,36,56,52)}blots(c,w,h,40,'80,42,20',.5,4,30);blots(c,w,h,14,'34,26,22',.4,20,60);scratches(c,w,h,120)}));
 // wooden crates: planks inside a nailed frame, with a brace and a stencil
 function plankface(c,w,h,brace,label){for(let y=0;y<h;y+=h/6){const k=150+r()*46;fill(c,`rgb(${k},${k*.74|0},${k*.47|0})`,0,y,w,h/6);for(let i=0;i<30;i++){c.strokeStyle=`rgba(74,44,20,${.2+r()*.4})`;c.lineWidth=.7+r();const yy=y+r()*h/6,x=r()*w;c.beginPath();c.moveTo(x,yy);c.quadraticCurveTo(x+30,yy+r()*6-3,x+30+r()*60,yy);c.stroke()}fill(c,'rgba(30,18,10,.75)',0,y,w,2.5);if(r()<.6){c.fillStyle='rgba(60,34,16,.8)';c.beginPath();c.ellipse(r()*w,y+h/12,7,4,0,0,7);c.fill()}}
   const b=w*.11,beam=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0));fill(c,'rgba(20,10,4,.55)',0,-b/2+5,L,b);fill(c,'#a87844',0,-b/2,L,b);fill(c,'rgba(255,226,180,.35)',0,-b/2,L,3);fill(c,'rgba(40,22,10,.6)',0,b/2-4,L,4);for(let i=0;i<9;i++){c.strokeStyle='rgba(80,48,22,.45)';c.lineWidth=1;const y=(r()-.5)*b*.8;c.beginPath();c.moveTo(r()*L*.3,y);c.lineTo(L*(.5+r()*.5),y+r()*3-1.5);c.stroke()}c.restore()};
   if(brace)beam(b,h-b,w-b,b);beam(0,b/2,w,b/2);beam(0,h-b/2,w,h-b/2);beam(b/2,b,b/2,h-b);beam(w-b/2,b,w-b/2,h-b);
   for(const x of[b/2,w-b/2])for(const y of[b/2,h-b/2]){fill(c,'#4a4440',x-b*.55,y-b*.55,b*1.1,b*1.1);for(const q of[-1,1])for(const p of[-1,1])rivet(c,x+q*b*.3,y+p*b*.3,2.6)}
   if(label){c.save();c.translate(w/2,h*(brace?.3:.5));words(c,label,0,0,w*.11,'#241408',.8);c.restore();if(!brace){words(c,'▲ THIS WAY UP ▲',w/2,h*.68,w*.07,'#241408',.6)}}
   blots(c,w,h,18,'50,30,16',.35,8,40);scratches(c,w,h,50)}
 const crateFace=[add(248,200,(c,w,h)=>plankface(c,w,h,true,'SUPPLY')),add(248,200,(c,w,h)=>plankface(c,w,h,false,'FRAGILE')),add(248,200,(c,w,h)=>plankface(c,w,h,true,'RATIONS'))];
 const crateTop=add(248,248,(c,w,h)=>plankface(c,w,h,true,''));
 // ammunition crates: olive drab, yellow stencils, steel straps
 function olive(c,w,h){fill(c,'#5f6638',0,0,w,h);blots(c,w,h,22,'24,28,10',.3,10,50);blots(c,w,h,12,'170,170,110',.16,10,36);for(let y=h/4;y<h;y+=h/4){fill(c,'rgba(0,0,0,.35)',0,y,w,2);fill(c,'rgba(230,230,180,.18)',0,y+2,w,2)}
   fill(c,'rgba(255,250,200,.25)',0,0,w,4);fill(c,'rgba(0,0,0,.4)',0,h-6,w,6);for(const x of[w*.1,w*.84]){fill(c,'#35342c',x,0,w*.06,h);fill(c,'rgba(230,225,200,.35)',x+2,0,2,h);for(let y=14;y<h;y+=28)rivet(c,x+w*.03,y,2.4)}}
 const ammoSide=['5.56 MM  ·  840 RDS','12 GAUGE  ·  250 RDS','.338  ·  200 RDS'].map(t=>add(384,160,(c,w,h)=>{olive(c,w,h);words(c,'AMMUNITION',w/2,h*.3,36,'#f0c838');words(c,t,w/2,h*.56,21,'#f0c838');words(c,'LOT 26-12  ▲',w/2,h*.79,15,'#ded7a8',.75);
   for(const x of[w*.24,w*.7]){fill(c,'#26261f',x,h*.06,w*.05,h*.16);fill(c,'#b8b29a',x+4,h*.1,w*.025,h*.06)}chevrons(c,w*.18,h-14,w*.64,8,18);scratches(c,w,h,70);blots(c,w,h,9,'96,46,20',.5,4,16)}));
 const ammoTop=add(248,248,(c,w,h)=>{olive(c,w,h);fill(c,'rgba(0,0,0,.35)',30,30,w-60,h-60);fill(c,'#646b3c',38,38,w-76,h-76);words(c,'AMMO',w/2,h/2,46,'#f0c838');for(const x of[48,w-68]){fill(c,'#26261f',x,h/2-26,20,52);fill(c,'#c2bca4',x+6,h/2-18,8,36)}scratches(c,w,h,80)});
 // steel cargo boxes for cover
 const cargo=add(248,200,(c,w,h)=>{fill(c,'#8c8a82',0,0,w,h);blots(c,w,h,20,'40,36,34',.3,10,50);fill(c,'rgba(0,0,0,.34)',16,16,w-32,h-32);fill(c,'#96948c',21,21,w-42,h-42);
   for(let x=40;x<w-40;x+=36){fill(c,'rgba(255,245,225,.3)',x,34,9,h-68);fill(c,'rgba(0,0,0,.3)',x+9,34,9,h-68)}for(let x=8;x<w;x+=29){rivet(c,x,8);rivet(c,x,h-8)}for(let y=36;y<h-20;y+=32){rivet(c,8,y);rivet(c,w-8,y)}
   fill(c,'#1f1c1a',w/2-40,h*.38,80,44);words(c,'⚠ 440V',w/2,h*.38+15,17,'#f0b830');words(c,'KEEP SHUT',w/2,h*.38+32,11,'#e8e0cc');wear(c,w,h,.9)});
 // concrete road barriers with hazard paint
 const barrier=add(496,148,(c,w,h)=>{fill(c,'#aaa49a',0,0,w,h);blots(c,w,h,40,'80,72,64',.35,8,40);blots(c,w,h,20,'226,218,204',.3,8,36);chevrons(c,0,18,w,44,56);
   blots(c,w,h,30,'150,142,128',.45,4,18);for(let i=0;i<420;i++)fill(c,`rgba(50,42,36,${.2+r()*.5})`,r()*w,r()*h,1+r()*r()*4,1+r()*r()*3);
   for(const x of[w*.25,w*.75]){fill(c,'#171412',x-22,h-26,44,26);fill(c,'rgba(255,240,215,.3)',x-22,h-28,44,3)}fill(c,'rgba(255,245,225,.4)',0,0,w,5);for(let i=0;i<14;i++){const x=r()*w,y=r()<.5?0:h;c.fillStyle='#57504a';c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y+(y?-1:1)*(6+r()*12));c.lineTo(x+14,y);c.fill()}drips(c,w,h,26,'60,48,38',80)});
 const steel=add(248,124,(c,w,h)=>{fill(c,'#4d4845',0,0,w,h);blots(c,w,h,24,'130,68,30',.45,4,22);scratches(c,w,h,90);for(let x=14;x<w;x+=40){rivet(c,x,12);rivet(c,x,h-12)}});
 const tyre=add(160,160,(c,w,h)=>{fill(c,'#141216',0,0,w,h);const circle=(R,col)=>{c.fillStyle=col;c.beginPath();c.arc(w/2,h/2,R,0,7);c.fill()};circle(76,'#201d21');circle(66,'#151317');circle(46,'#4a4643');circle(40,'#8a847c');circle(30,'#5e5954');circle(11,'#2c2926');for(let i=0;i<6;i++){const a=i*1.047;rivet(c,w/2+Math.cos(a)*21,h/2+Math.sin(a)*21,4)}blots(c,w,h,12,'110,60,28',.5,6,20)});
 const tread=add(248,40,(c,w,h)=>{fill(c,'#1a181b',0,0,w,h);for(let x=0;x<w;x+=16){fill(c,'#0b0a0c',x,0,6,h);fill(c,'rgba(150,140,130,.14)',x+7,0,3,h)}});
 // ----- wall art (cut-outs on their own sheet) -----
 const spray=(c,t,x,y,size,col)=>{c.save();c.font=`900 ${size}px "Arial Black",Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=size*.14;c.strokeStyle='#17121a';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);for(let i=0;i<t.length;i++){const px=x+(r()-.5)*size*t.length*.55;fill(c,col,px,y+size*.34,3,8+r()*size*.55)}c.restore()};
 const art=[mark(500,200,(c,w,h)=>{spray(c,'NO WAY',w/2,62,76,'#e2d8c0');spray(c,'OUT',w/2,140,84,'#d8542c')}),
  mark(500,200,(c,w,h)=>{spray(c,'STAY ALIVE',w/2,80,64,'#e8b23c');c.fillStyle='#e2d8c0';c.beginPath();c.moveTo(70,150);c.lineTo(360,150);c.lineTo(360,128);c.lineTo(440,162);c.lineTo(360,194);c.lineTo(360,172);c.lineTo(70,172);c.fill()}),
  mark(500,200,(c,w,h)=>{spray(c,'THEY COME',w/2,58,58,'#c8402c');spray(c,'IN WAVES',w/2,132,58,'#c8402c');for(let i=0;i<9;i++)fill(c,'#e2d8c0',140+i*24+(i%5===4?-60:0),170,i%5===4?80:6,i%5===4?6:28)}),
  mark(200,260,(c,w,h)=>{fill(c,'#d8cdb0',6,6,w-12,h-12);fill(c,'#7a241c',6,6,w-12,52);words(c,'CURFEW',w/2,32,30,'#f0e6cc');words(c,'8 PM',w/2,104,46,'#2a1c16');words(c,'ALL CIVILIANS',w/2,160,19,'#2a1c16');words(c,'REPORT TO',w/2,186,19,'#2a1c16');words(c,'SHELTER 9',w/2,214,24,'#7a241c');blots(c,w,h,16,'90,60,30',.35,8,36);for(let i=0;i<12;i++){const x=r()<.5?r()*30:w-r()*30,y=r()*h;c.clearRect(x-8,y-10,10+r()*16,8+r()*24)}}),
  mark(200,180,(c,w,h)=>{c.fillStyle='#e0a82c';c.beginPath();c.moveTo(w/2,8);c.lineTo(w-8,h-10);c.lineTo(8,h-10);c.fill();c.strokeStyle='#1a1614';c.lineWidth=9;c.stroke();words(c,'!',w/2,108,90,'#1a1614',1);scratches(c,w,h,40)}),
  mark(360,240,(c,w,h)=>{c.strokeStyle='rgba(16,12,12,.85)';for(let i=0;i<7;i++){let x=w/2,y=h/2,a=r()*7;c.lineWidth=4;c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++){a+=(r()-.5)*1.2;x+=Math.cos(a)*16;y+=Math.sin(a)*13;c.lineWidth=4-k*.4;c.lineTo(x,y)}c.stroke()}
   for(let i=0;i<26;i++){const x=w/2+(r()-.5)*150,y=h/2+(r()-.5)*100;c.fillStyle='#15100f';c.beginPath();c.arc(x,y,2+r()*5,0,7);c.fill();c.fillStyle='rgba(226,214,196,.5)';c.beginPath();c.arc(x-1.5,y-2,1.6,0,7);c.fill()}
   for(const x of[w*.36,w*.55,w*.66]){c.strokeStyle='#8a4a2a';c.lineWidth=4;c.beginPath();c.moveTo(x,h*.3);c.quadraticCurveTo(x+14,h*.55,x-4,h*.74);c.stroke()}})];
 // ----- foliage, litter and junk -----
 const LEAF=['#4f6128','#66782f','#3c4c22','#7d8438','#8a6c2a'];
 const leaf=(c,x,y,k,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=LEAF[r()<.07?4:(r()*4)|0];c.beginPath();c.moveTo(-k,0);c.quadraticCurveTo(0,-k*.85,k,0);c.quadraticCurveTo(0,k*.85,-k,0);c.fill();c.strokeStyle='rgba(215,225,150,.45)';c.lineWidth=1.5;c.beginPath();c.moveTo(-k*.8,0);c.lineTo(k*.8,0);c.stroke();c.restore()};
 // hanging curtains of creeper, thick at the top and trailing off into separate strands
 const hang=[0,1,2].map(v=>mark(250,600,(c,w,h)=>{const n=5+v*2;for(let i=0;i<n;i++){let x=w*(.14+r()*.72),y=0;const len=h*(.4+r()*.58);c.strokeStyle='#3a3020';c.lineWidth=4;c.beginPath();c.moveTo(x,0);const pts=[];while(y<len){x+=(r()-.5)*24;y+=16;x=Math.max(16,Math.min(w-16,x));c.lineTo(x,y);pts.push([x,y])}c.stroke();
     for(const[px,py]of pts){const f=1-py/len;for(let k=0;k<1+f*4;k++)leaf(c,px+(r()-.5)*(18+f*44),py+(r()-.5)*18,8+f*9+r()*5,r()*6.3)}}
   for(let i=0;i<130;i++)leaf(c,12+r()*(w-24),8+r()*r()*r()*h*.34,11+r()*9,r()*6.3)}));
 const climb=[0,1].map(v=>mark(400,400,(c,w,h)=>{for(let i=0;i<9;i++){let x=w*(.3+r()*.4),y=h;c.strokeStyle='#3a3020';c.lineWidth=5;c.beginPath();c.moveTo(x,y);const a=(r()-.5)*2.2;for(let k=0;k<18;k++){x+=Math.sin(a)*13+(r()-.5)*18;y-=10+r()*13;if(x<14||x>w-14||y<14)break;c.lineTo(x,y);for(let j=0;j<4-(k>11)*2;j++)leaf(c,x+(r()-.5)*40,y+(r()-.5)*30,8+r()*10,r()*6.3)}c.stroke()}
   for(let i=0;i<120;i++){const x=w/2+(r()-.5)*w*.8,y=h-r()*r()*h*.45;leaf(c,x,Math.min(h-6,y),9+r()*9,r()*6.3)}}));
 const tuft=[0,1].map(v=>mark(220,140,(c,w,h)=>{for(let i=0;i<46;i++){const x=w*.5+(r()-.5)*w*.5,tx=x+(r()-.5)*w*.6,ty=h-(30+r()*(h-36));c.fillStyle=(v?['#8a7c3a','#a8904a','#6c6a2c']:['#56692a','#71802f','#40521f'])[(r()*3)|0];c.beginPath();c.moveTo(x-6,h);c.quadraticCurveTo(x,(h+ty)/2,tx,ty);c.quadraticCurveTo(x+4,(h+ty)/2,x+7,h);c.fill()}}));
 const bush=mark(300,230,(c,w,h)=>{for(let i=0;i<260;i++){const a=r()*7,d=Math.sqrt(r());leaf(c,w/2+Math.cos(a)*d*w*.44,h*.6+Math.sin(a)*d*h*.38,9+r()*9,r()*6.3)}});
 const paper=[0,1,2].map(v=>mark(120,120,(c,w,h)=>{c.translate(w/2,h/2);c.rotate(r()*6);c.fillStyle=['#d9d2bc','#c8b890','#b9bcb4'][v];c.beginPath();for(let i=0;i<7;i++){const a=i/7*6.28,d=30+r()*18;c.lineTo(Math.cos(a)*d,Math.sin(a)*d*.8)}c.fill();c.fillStyle='rgba(50,44,40,.55)';for(let y=-18;y<20;y+=8)c.fillRect(-24,y,30+r()*18,3);if(v===1)words(c,'EVAC',0,-24,16,'#7a241c')}));
 const tincan=mark(90,60,(c,w,h)=>{fill(c,'#8f8b84',8,12,w-16,h-24);fill(c,'#b4382a',24,12,36,h-24);fill(c,'rgba(255,255,255,.5)',8,17,w-16,5);fill(c,'rgba(0,0,0,.4)',8,h-20,w-16,7)});
 const wire=mark(256,200,(c,w,h)=>{c.strokeStyle='#c8c6c0';c.lineWidth=7;for(let x=4;x<w;x+=31){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(const y of[6,h*.36,h*.68,h-6]){c.lineWidth=y===6?14:7;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}blots(c,w,h,0,'0,0,0',0,1,2)});
 // solid junk
 const coneR=add(96,160,(c,w,h)=>{fill(c,'#e2641e',0,0,w,h);fill(c,'#e8e2d2',0,h*.3,w,h*.17);fill(c,'#e8e2d2',0,h*.62,w,h*.11);blots(c,w,h,10,'60,30,14',.45,6,26);scratches(c,w,h,30);drips(c,w,h,8,'40,24,14',50)});
 const canR=add(248,160,(c,w,h)=>{fill(c,'#8d918c',0,0,w,h);for(let x=0;x<w;x+=20){fill(c,'rgba(255,250,235,.35)',x+3,0,5,h);fill(c,'rgba(0,0,0,.3)',x+12,0,6,h)}for(const y of[10,h*.5,h-18]){fill(c,'rgba(0,0,0,.35)',0,y,w,7);fill(c,'rgba(255,250,235,.3)',0,y-3,w,3)}wear(c,w,h,.9);words(c,'CITY OF ASH',w*.5,h*.3,19,'#2a2624',.7)});
 const plain=add(96,96,(c,w,h)=>{fill(c,'#b6b2aa',0,0,w,h);blots(c,w,h,14,'60,44,32',.4,6,26);scratches(c,w,h,30)});
 const hole=add(96,96,(c,w,h)=>{fill(c,'#141012',0,0,w,h);blots(c,w,h,18,'90,70,44',.5,5,20)});
 const bagR=add(128,128,(c,w,h)=>{fill(c,'#46444e',0,0,w,h);for(let i=0;i<34;i++){c.strokeStyle=`rgba(${r()<.5?'170,170,190':'6,5,8'},${.2+r()*.4})`;c.lineWidth=1+r()*4;const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*40-20,y+r()*40-20,x+r()*60-30,y+r()*60-30);c.stroke()}});
 const card=[0,1].map(v=>add(160,128,(c,w,h)=>{fill(c,v?'#a98458':'#b8946a',0,0,w,h);blots(c,w,h,14,'80,52,28',.35,8,40);fill(c,'rgba(90,64,34,.5)',0,h*.46,w,3);fill(c,'rgba(224,208,160,.55)',w*.42,0,w*.14,h);words(c,v?'FRAGILE':'▲ ▲',w*.3,h*.72,18,'#5a2a1a',.7);scratches(c,w,h,20);fill(c,'rgba(60,40,22,.55)',0,h-7,w,7)}));
 const drum=['#8a3c26','#3f6276','#6c6a34'].map(col=>add(248,160,(c,w,h)=>{fill(c,col,0,0,w,h);for(const y of[6,h*.33,h*.66,h-12]){fill(c,'rgba(0,0,0,.4)',0,y,w,6);fill(c,'rgba(255,240,220,.28)',0,y-4,w,4)}wear(c,w,h,1.4);words(c,'☣  FLAMMABLE',w*.5,h*.5,17,'#f0e2c0',.7)}));
 // water and ground stains, blended softly over the floor
 const pools=document.createElement('canvas');pools.width=pools.height=1024;const pg=pools.getContext('2d'),pool=packer(pg,1024);
 const blob=(c,w,h,f)=>{const n=13,pts=[];for(let i=0;i<n;i++){const a=i/n*6.283,d=.5+r()*.42;pts.push([w/2+Math.cos(a)*d*w*.46,h/2+Math.sin(a)*d*h*.46])}c.beginPath();for(let i=0;i<=n;i++){const p=pts[i%n],q=pts[(i+1)%n];c[i?'quadraticCurveTo':'moveTo'](...(i?[p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2]:[(p[0]+q[0])/2,(p[1]+q[1])/2]))}c.fillStyle=f;c.fill()};
 const water=[0,1,2,3].map(()=>pool(320,240,(c,w,h)=>{const lobes=[[0,0,1]];for(let i=0;i<2+(r()*3|0);i++){const a=r()*6.3;lobes.push([Math.cos(a)*w*.2,Math.sin(a)*h*.2,.3+r()*.35])}
   const shape=(k,f)=>{const seed=rs;for(const[x,y,q]of lobes){c.save();c.translate(w/2+x,h/2+y);c.scale(q*k,q*k);c.translate(-w/2,-h/2);blob(c,w,h,f);c.restore()}return seed};
   let rs=0;c.filter='blur(8px)';shape(1.06,'rgba(10,8,10,.6)');c.filter='blur(2px)';const q=c.createLinearGradient(0,0,w*.4,h);[[0,'#3a3450'],[.42,'#77586a'],[.6,'#d09072'],[.74,'#80586a'],[1,'#302a40']].forEach(a=>q.addColorStop(...a));shape(.99,'rgba(214,170,150,.75)');shape(.95,q);c.filter='none';c.globalCompositeOperation='source-atop';
   for(let i=0;i<9;i++){const x=r()*w,bw=10+r()*30;fill(c,'rgba(16,12,22,.55)',x,0,bw,h*(.25+r()*.4));fill(c,'rgba(16,12,22,.4)',x+bw*.3,0,bw*.3,h*(.55+r()*.3))}
   c.lineWidth=2;for(let i=0;i<5;i++){const x=w*(.25+r()*.5),y=h*(.25+r()*.5),k=5+r()*22;c.strokeStyle='rgba(230,190,160,.35)';c.beginPath();c.ellipse(x,y,k,k*.6,0,0,7);c.stroke()}
   for(let i=0;i<20;i++)fill(c,`rgba(255,214,170,${.25+r()*.45})`,w*.2+r()*w*.6,h*.4+r()*h*.3,4+r()*22,1+r()*1.6);for(let i=0;i<18;i++)fill(c,['#3a3226','#55482c','#241e1c'][(r()*3)|0],r()*w,r()*h,3+r()*9,2+r()*5);c.globalCompositeOperation='source-over'}));
 const stain=[0,1].map(()=>pool(240,200,(c,w,h)=>{c.filter='blur(12px)';blob(c,w,h,'rgba(14,10,10,.55)');c.filter='blur(2px)';for(let i=0;i<30;i++){c.fillStyle='rgba(12,8,8,.4)';c.beginPath();c.arc(w/2+(r()-.5)*w*.6,h/2+(r()-.5)*h*.6,2+r()*9,0,7);c.fill()}}));
 const shade=pool(96,96,(c,w,h)=>{const q=c.createRadialGradient(48,48,4,48,48,46);q.addColorStop(0,'rgba(8,4,12,.7)');q.addColorStop(1,'rgba(8,4,12,0)');fill(c,q,0,0,w,h)});
 const wetTex=new THREE.CanvasTexture(pools);wetTex.anisotropy=4;
 const wetMat=new THREE.MeshBasicMaterial({map:wetTex,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
 const tex=c=>{const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapNearestFilter;t.anisotropy=4;return t};
 const mat=new THREE.MeshLambertMaterial({map:tex(sheet),vertexColors:true}),artMat=new THREE.MeshLambertMaterial({map:tex(marks),vertexColors:true,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});

 // ----- dressing the map -----
 const at=(R,u,v)=>[R[0]+(R[2]-R[0])*u,R[1]+(R[3]-R[1])*v];
 function build(Mesher){const m=Mesher(1),wall=Mesher(1),flat=Mesher(1),veg=Mesher(1),WHITE=0xffffff;
  // a box whose faces each take a painted panel. F: {x:sides along x, z:sides along z, top}; a face is [panel] or [panel at -, panel at +]
  function block(x0,y0,z0,x1,y1,z1,F,tint=WHITE){const mid=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],h=y1-y0;
   const face=(p,R)=>m.card(tint,p,[at(R,0,0),at(R,1,0),at(R,1,1),at(R,0,1)],mid,y0,h);
   const pick=(f,k)=>Array.isArray(f[0])?f[k]:f;
   if(F.z){face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],pick(F.z,0));face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],pick(F.z,1))}
   if(F.x){face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],pick(F.x,0));face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],pick(F.x,1))}
   if(F.top){const R=F.top,alongZ=z1-z0>x1-x0,c=[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],uv=[at(R,0,0),at(R,1,0),at(R,1,1),at(R,0,1)];if(alongZ)uv.push(uv.shift());m.card(tint,c,uv,mid,y0,h)}}
  const beam=(x,y,z,w,h,d,tint=WHITE,R=steel)=>block(x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2,{x:R,z:R,top:R},tint);
  function wheel(x,y,z,along,side){const n=14,R=.45,d=.2,p=(a,k)=>along?[x+Math.cos(a)*R,y+Math.sin(a)*R,z+k]:[x+k,y+Math.sin(a)*R,z+Math.cos(a)*R],mid=along?[x,y,z]:[x,y,z];
   for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,out=side*d/2;
    m.card(WHITE,[p(a,out),p(b,out),along?[x,y,z+out]:[x+out,y,z]],[at(tyre,.5+Math.cos(a)*.48,.5+Math.sin(a)*.48),at(tyre,.5+Math.cos(b)*.48,.5+Math.sin(b)*.48),at(tyre,.5,.5)],mid,y-R,R*2);
    m.card(WHITE,[p(a,-d/2),p(b,-d/2),p(b,d/2),p(a,d/2)],[at(tread,i/n,0),at(tread,(i+1)/n,0),at(tread,(i+1)/n,1),at(tread,i/n,1)],mid,y-R,R*2)}}
  let boxes=0,ammo=0,crates=0,tall=0;
  function container(x,y,z,w,h,d){const k=boxes++%4,along=w>d,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,S=sides[k],E=doors[k];
   block(x0,y,z0,x1,y+h,z1,along?{z:S,x:E,top:roofs[k]}:{x:S,z:E,top:roofs[k]});
   // folds that catch the light, carrying the same paint as the wall behind them
   const L=along?w:d,n=Math.round(L/.42);for(let i=1;i<n;i++){const u0=(i-.22)/n,u1=(i+.22)/n;for(const q of[-1,1]){const out=(along?d:w)/2+.045,P=(u,yy,o)=>along?[q<0?x1-u*L:x0+u*L,yy,z+q*o]:[x+q*o,yy,q<0?z0+u*L:z1-u*L],mid=[x,y+h/2,z],a=y+.14,b=y+h-.12;
     const uv=(u,v)=>at(S,u,v);for(const[p0,p1,o0,o1]of[[u0,i/n-.08/n,out-.045,out],[i/n-.08/n,i/n+.08/n,out,out],[i/n+.08/n,u1,out,out-.045]])m.card(WHITE,[P(p0,a,o0),P(p1,a,o1),P(p1,b,o1),P(p0,b,o0)],[uv(p0,.06),uv(p1,.06),uv(p1,.95),uv(p0,.95)],mid,y,h)}}
   const tint=[0xc07050,0x6f9c98,0xd0a860,0x988aa0][k];
   for(const sx of[-1,1])for(const sz of[-1,1]){beam(x+sx*(w/2-.05),y+h/2,z+sz*(d/2-.05),.16,h,.16,tint);for(const yy of[y+.11,y+h-.09])beam(x+sx*(w/2-.08),yy,z+sz*(d/2-.08),.24,.2,.24,0x9a928a)}
   for(const yy of[y+.07,y+h-.06]){for(const q of[-1,1]){beam(x,yy,z+q*(d/2-.04),w-.3,.13,.12,tint);beam(x+q*(w/2-.04),yy,z,.12,.13,d-.3,tint)}}}
  function vehicle(x,z,w,d,kind){const along=w>d,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y0=.35,y1=2.55,rv=kind===2,side=rv?rvSide:busSide[kind],ends=rv?rvEnd:busEnd[kind],roof=vehRoof[kind];
   const F=along?{z:side,x:[ends[0],ends[1]],top:roof}:{x:side,z:[ends[0],ends[1]],top:roof};block(x0,y0,z0,x1,y1,z1,F);
   const L=along?w:d,D=along?d:w,put=(u,v,o,lu,lh,lo,tint,R)=>along?beam(x+u,v,z+o,lu,lh,lo,tint,R):beam(x+o,v,z+u,lo,lh,lu,tint,R);
   for(const q of[-1,1]){for(const a of[-.33,.33]){wheel(along?x+a*L:x+q*(D/2-.07),.45,along?z+q*(D/2-.07):z+a*L,along,q);put(a*L,.98,q*(D/2+.02),1.16,.13,.1,0x8a847c)}
    put(0,y1-.04,q*(D/2+.01),L+.04,.12,.08,rv?0xe8dcc0:0xb0a494);put(q*(L/2+.02),.52,0,.14,.26,D+.06,0x8a847c);
    for(const k of[-1,1])put(q*(L/2-.05),(y0+y1)/2,k*(D/2-.05),.14,y1-y0,.14,rv?0xe8dcc0:0x9a8e80)}
   if(rv){for(const u of[-.22,.2])put(u*L,y1+.05,0,1.3,.1,1.1,0xd8d0c0);put(-.06*L,y1-.24,(along?1:1)*(D/2+.03),4.2,.13,.1,0xb07a50)}
   else for(const u of[-.3,0,.3])put(u*L,y1+.035,0,1.6,.07,1.5,0x8a847c)}
  function crate(x,y,z,w,h,d){const n=h>1.8?2:1,each=h/n;
   for(let t=0;t<n;t++){const a=y+t*each,b=a+each-(t<n-1?.015:0),k=(crates++)%3,f=crateFace[k],g2=crateFace[(k+1)%3];block(x-w/2,a,z-d/2,x+w/2,b,z+d/2,{x:[f,g2],z:[g2,f],top:crateTop},t?0xf0e4d4:WHITE)}
   const t=.09;for(const sx of[-1,1])for(const sz of[-1,1])beam(x+sx*(w/2-t/2+.015),y+h/2,z+sz*(d/2-t/2+.015),t,h+.01,t,0xb0a090)}
  // ammunition crates fill the low stepping stones: two layers of long boxes, turned alternately
  function ammoStack(x,y,z,w,h,d){const lay=h/2;for(let t=0;t<2;t++){const turn=(t+ammo)%2;for(const q of[-1,1]){const cx=turn?x+q*w/4:x,cz=turn?z:z+q*d/4,bw=turn?w/2-.025:w,bd=turn?d:d/2-.025,a=y+t*lay,A=ammoSide[(ammo+t*2+(q>0))%3];
     block(cx-bw/2,a,cz-bd/2,cx+bw/2,a+lay-.014,cz+bd/2,{x:turn?A:ammoSide[2],z:turn?ammoSide[2]:A,top:ammoTop});
     for(const e of[-1,1])turn?beam(cx+e*(bw/2),a+lay*.62,cz,.04,.07,.34,0x80786c):beam(cx,a+lay*.62,cz+e*(bd/2),.34,.07,.04,0x80786c)}}ammo++}
  function cargoBox(x,y,z,w,h,d){const n=Math.max(1,Math.round(w/1.5)),along=w>=d;const N=along?n:Math.max(1,Math.round(d/1.5));
   for(let i=0;i<N;i++){const cw=along?w/N:w,cd=along?d:d/N,cx=along?x-w/2+cw*(i+.5):x,cz=along?z:z-d/2+cd*(i+.5);block(cx-cw/2+.008,y,cz-cd/2,cx+cw/2-.008,y+h,cz+cd/2,{x:cargo,z:cargo,top:cargo})}
   beam(x,y+h-.035,z,w+.04,.075,d+.04,0xc8b8a0)}
  function roadBlock(x,y,z,w,h,d){const along=w>d,L=along?w:d,n=Math.round(L/2);for(let i=0;i<n;i++){const u=-L/2+L/n*(i+.5),cx=along?x+u:x,cz=along?z:z+u,cw=along?L/n-.03:w,cd=along?d:L/n-.03;
     block(cx-cw/2,y,cz-cd/2,cx+cw/2,y+h,cz+cd/2,along?{z:barrier,x:barrier,top:steel}:{x:barrier,z:barrier,top:steel})}
   for(const q of[-1,1])along?beam(x+q*L*.3,y+h+.02,z,.36,.05,.09,0xd8a040):beam(x,y+h+.02,z+q*L*.3,.09,.05,.36,0xd8a040)}
  // painted marks and notices on the boundary walls, and pipe runs along them
  function mural(axis,side,pos,y,R,w,h){
   // lift it above any terrace or block standing against the wall there
   let floor=0;for(const b of solids){const near=side>0?(axis?b.x1:b.z1)>(axis?AX:AZ)-1:(axis?b.x0:b.z0)<-(axis?AX:AZ)+1;if(!near)continue;
    const a0=axis?b.z0:b.x0,a1=axis?b.z1:b.x1,e=axis?b.x1-b.x0:b.z1-b.z0;if(a1>pos-w/2&&a0<pos+w/2&&b.y1<7.9&&e<40)floor=Math.max(floor,b.y1)}
   if(y-h/2<floor+.15)y=floor+.15+h/2;if(y+h/2>5.05)return;
   const d=(axis?AX:AZ)-.012,p=(u,v)=>axis?[side*d,y+v*h,pos+(side>0?u:-u)*w]:[pos+(side>0?-u:u)*w,y+v*h,side*d];
   wall.card(WHITE,[p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],[at(R,0,0),at(R,1,0),at(R,1,1),at(R,0,1)],axis?[side*(d+1),y,pos]:[pos,y,side*(d+1)],y-h/2,h)}
  let ms=5;const q=()=>(ms=(ms*16807)%2147483647)/2147483647;
  for(const axis of[0,1])for(const side of[-1,1]){const half=(axis?AZ:AX)-4;
   for(let p=-half+3,i=0;p<half;p+=9.5+q()*3,i++){const k=(i+axis*2+(side>0?1:0))%6,[w,h]=[[5.2,2.1],[5,2],[4.6,1.85],[1.1,1.45],[1.1,1],[2.4,1.6]][k];
    mural(axis,side,p,k===3?1.9:k===4?2.7:2.3+q()*1.5,art[k],w,h);if(k===3)mural(axis,side,p+1.3,1.8,art[3],.9,1.2);if(q()<.6)mural(axis,side,p+4.5,1+q()*4.5,art[5],2.2,1.5)}
   const d=(axis?AX:AZ)-.09;for(const[y,t,col]of[[5.6,.16,0x9a8a7c],[5.25,.09,0x7a9a98],[.5,.12,0x8a7a70]]){axis?beam(side*d,y,0,t,t,AZ*2-.3,col):beam(0,y,side*d,AX*2-.3,t,t,col)}
   for(let p=-half;p<=half;p+=7)axis?beam(side*(d-.02),5.45,p,.2,.62,.14,0x6a625c):beam(p,5.45,side*(d-.02),.14,.62,.2,0x6a625c)}
  const walls=[];
  // ===== vines, then everything strewn about. None of it is solid: bullets and bodies pass through =====
  let vs=977;const R=()=>(vs=(vs*48271)%2147483647)/2147483647,pick=a=>a[(R()*a.length)|0],span=(a,b)=>a+R()*(b-a);
  const inside=(x,y,z)=>solids.some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y>b.y0&&y<b.y1);
  // a flat cut-out standing at (x,z), facing (nx,nz)
  function leaves(R0,x,y0,z,nx,nz,w,h,tint=0xffffff,lean=0){const tx=nz,tz=-nx,p=(u,v)=>[x+tx*u*w+nx*lean*v,y0+v*h,z+tz*u*w+nz*lean*v];
   veg.card(tint,[p(-.5,0),p(.5,0),p(.5,1),p(-.5,1)],[at(R0,0,0),at(R0,1,0),at(R0,1,1),at(R0,0,1)],[x-nx,y0+h/2,z-nz],y0-1.5,h)}
  const clump=(x,y,z,k,R0=bush,tint=0xffffff)=>{const a=R()*3.14;for(let i=0;i<2;i++){const t=a+i*1.571;leaves(R0,x,y,z,Math.cos(t),Math.sin(t),k*1.3,k,tint,0)}};
  const GREENS=[0xffffff,0xe8f0d0,0xfff0c8,0xd8e8d8,0xf0d8b0];
  function grow(list){
   for(const q of list){const along=q.w>q.d,L=along?q.w:q.d;if(L<2)continue;const top=q.y+q.h/2,base=q.y-q.h/2;
    for(const side of[-1,1]){const nx=along?0:side,nz=along?side:0,fx=q.x+nx*q.w/2,fz=q.z+nz*q.d/2;
     if(inside(fx+nx*.3,base+1.6,fz+nz*.3))continue;
     // heavier on the faces that look in toward the middle of the map
     const busy=(nx*-q.x+nz*-q.z)>0?.95:.7;
     for(let u=-L/2+span(.2,1.2);u<L/2-.3;u+=span(.8,1.8)){if(R()>busy)continue;
      const w=Math.min(span(1.1,2.5),L-.1),uu=Math.max(-L/2+w/2,Math.min(L/2-w/2,u)),x=along?q.x+uu:fx,z=along?fz:q.z+uu,off=span(.035,.085),head=top+(top<3.6?.36:.1),len=span(1.4,head-base-.05);
      leaves(pick(hang),x+nx*off,head-len,z+nz*off,nx,nz,R()<.5?w:-w,len,pick(GREENS));
      if(R()<.35)clump(x+nx*.06,head-.3,z+nz*.06,span(.35,.62),bush,pick(GREENS));
      if(R()<.4){const k=span(1.1,2.1);leaves(pick(climb),x+nx*(off+.02),base,z+nz*(off+.02),nx,nz,R()<.5?k:-k,k*span(.8,1.25),pick(GREENS))}}}}
   // the boundary wall: a few long falls and climbers, far apart and never evenly spaced
   for(const axis of[0,1])for(const side of[-1,1]){const lim=(axis?AZ:AX)-2;for(let p=-lim+span(0,8);p<lim;p+=span(4,13)){const d=(axis?AX:AZ)-span(.14,.2),x=axis?side*d:p,z=axis?p:side*d,nx=axis?-side:0,nz=axis?0:-side,w=span(1.4,3.2);
     if(R()<.62){const len=span(2,5.5);leaves(pick(hang),x,8-len,z,nx,nz,R()<.5?w:-w,len,pick(GREENS));clump(x,7.7,z,span(.6,1.1),bush,pick(GREENS))}
     else{let base=0;while(inside(x,base+.3,z)&&base<4)base+=.35;leaves(pick(climb),x,base,z,nx,nz,w,w*span(.8,1.3),pick(GREENS))}}}}
  // ----- loose things, each placed by its own transform -----
  const M=new THREE.Matrix4(),E=new THREE.Euler(),V3=new THREE.Vector3(),Qt=new THREE.Quaternion();
  function place(x,y,z,ry,rx=0,rz=0,lift=0){const mat=new THREE.Matrix4().compose(new THREE.Vector3(x,y+lift,z),Qt.setFromEuler(E.set(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));return(a,b,c)=>{V3.set(a,b,c).applyMatrix4(mat);return[V3.x,V3.y,V3.z]}}
  const poly=(T,pts,uvs,mid,tint,mesh=m,h=.8)=>{const c=T(...mid);mesh.card(tint,pts.map(p=>T(...p)),uvs,c,c[1]-.45,h)};
  const sq=R0=>[at(R0,0,0),at(R0,1,0),at(R0,1,1),at(R0,0,1)];
  function cube(T,cx,cy,cz,w,h,d,R0,tint=0xffffff){const mid=[cx,cy,cz],H=[w/2,h/2,d/2];for(let f=0;f<3;f++)for(const s of[-1,1]){const u=(f+1)%3,v=(f+2)%3,c=(i,j)=>{const k=[cx,cy,cz];k[f]+=s*H[f];k[u]+=i*H[u];k[v]+=j*H[v];return k};poly(T,[c(-1,-1),c(1,-1),c(1,1),c(-1,1)],sq(R0),mid,tint)}}
  function tube(T,cx,cy,cz,r0,r1,h,n,R0,tint=0xffffff,top=R0,bot){const mid=[cx,cy,cz],P=(i,r,y)=>[cx+Math.cos(i/n*6.2832)*r,cy+y,cz+Math.sin(i/n*6.2832)*r];
   for(let i=0;i<n;i++){poly(T,[P(i,r0,-h/2),P(i+1,r0,-h/2),P(i+1,r1,h/2),P(i,r1,h/2)],[at(R0,i/n,0),at(R0,(i+1)/n,0),at(R0,(i+1)/n,1),at(R0,i/n,1)],mid,tint);
    for(const[R1,r,y]of[[top,r1,h/2],[bot,r0,-h/2]])if(R1)poly(T,[P(i,r,y),P(i+1,r,y),[cx,cy+y,cz]],[at(R1,.5+Math.cos(i/n*6.2832)*.48,.5+Math.sin(i/n*6.2832)*.48),at(R1,.5+Math.cos((i+1)/n*6.2832)*.48,.5+Math.sin((i+1)/n*6.2832)*.48),at(R1,.5,.5)],mid,tint)}}
  const ICO=new THREE.IcosahedronGeometry(1,0).toNonIndexed().attributes.position;
  function lump(T,cx,cy,cz,rx,ry,rz,R0,tint=0xffffff){const j=i=>{const x=ICO.getX(i),y=ICO.getY(i),z=ICO.getZ(i),k=1+.22*Math.sin(x*7.3+y*3.1+z*5.7+cx*9);return[cx+x*rx*k,cy+y*ry*k,cz+z*rz*k]};
   for(let i=0;i<ICO.count;i+=3)poly(T,[j(i),j(i+1),j(i+2)],[at(R0,.1,.1),at(R0,.9,.2),at(R0,.5,.9)],[cx,cy,cz],tint)}
  const card2=(T,pts,R0,mid,tint=0xffffff)=>poly(T,pts,sq(R0),mid,tint,wall);
  // things lying flat on the floor
  function lay(R0,x,y,z,w,d,a,mesh=wall,tint=0xffffff){const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[x+u*w*c-v*d*s,y,z+u*w*s+v*d*c];mesh.card(tint,[p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],sq(R0),[x,y-1,z],y-1,1)}
  const shadow=(x,y,z,k)=>lay(shade,x,y+.014,z,k,k,0,flat);
  const scraps=(x,y,z,spread,n)=>{for(let i=0;i<n;i++){const px=x+span(-spread,spread),pz=z+span(-spread,spread);if(floorAt({x:px,y:y+.1,z:pz},0)>y+.05)continue;const t=R()<.22;lay(t?tincan:pick(paper),px,y+.018+i*.0012,pz,t?.2:span(.2,.42),t?.13:span(.2,.42),R()*6.3)}};
  const THINGS={
   cone(x,y,z,a){const down=R()<.3,T=place(x,y,z,a,0,down?1.5:span(-.05,.05),down?.19:0);cube(T,0,.025,0,.42,.05,.42,hole,0xffffff);tube(T,0,.36,0,.165,.035,.62,8,coneR)},
   bin(x,y,z,a){const T=place(x,y,z,a,0,span(-.04,.04));tube(T,0,.42,0,.27,.32,.84,10,canR,pick([0xffffff,0xb8c8b0,0xc8b8a0]),hole);tube(T,0,.87,0,.35,.33,.07,10,plain,0xa8a8a0,plain);cube(T,0,.93,0,.18,.05,.05,plain,0x605850)},
   spill(x,y,z,a){const T=place(x,y,z,a,0,1.5708,.31);tube(T,0,0,0,.27,.32,.84,10,canR,pick([0xffffff,0xb8c8b0,0xc8b8a0]),hole,plain);
    const G=place(x,y,z,a);tube(place(x+Math.cos(a)*.62+Math.sin(a)*.6,y,z-Math.sin(a)*.62+Math.cos(a)*.6,R()*6,0,.12),0,.05,0,.35,.33,.06,10,plain,0xa8a8a0,plain,plain);
    for(let i=0;i<9;i++){const u=span(.45,1.35),v=span(-.5,.5)*u;i<3?lump(G,v,.11,u,span(.1,.19),.11,span(.1,.19),i?card[0]:bagR,0xffffff):cube(place(...G(v,.05,u),R()*6,span(-.4,.4)),0,0,0,span(.08,.2),span(.04,.09),span(.06,.16),pick(card),pick([0xffffff,0x8a9a8a,0xb86a50]))}
    const p=G(0,0,1);scraps(p[0],y,p[2],.75,9)},
   cart(x,y,z,a){const down=R()<.4,T=place(x,y,z,a,0,down?1.5708:0,down?.33:0),steelT=0xc8c4bc;
    const B=[[-.22,.42,-.34],[.22,.42,-.34],[.22,.42,.3],[-.22,.42,.3]],U=[[-.29,.86,-.5],[.29,.86,-.5],[.29,.86,.36],[-.29,.86,.36]];
    for(let i=0;i<4;i++){const j=(i+1)%4;card2(T,[B[i],B[j],U[j],U[i]],wire,[0,.62,0])}card2(T,[B[0],B[1],B[2],B[3]],wire,[0,.8,0]);
    for(const sx of[-1,1]){cube(T,sx*.29,.875,-.07,.03,.03,.88,plain,steelT);cube(T,sx*.24,.19,0,.03,.03,.8,plain,steelT);cube(T,sx*.25,.55,.37,.03,.72,.03,plain,steelT);cube(T,sx*.23,.28,-.34,.03,.28,.03,plain,steelT);
     for(const sz of[-.33,.36])tube(place(...T(sx*.25,.075,sz),a,0,down?0:1.5708),0,0,0,.075,.075,.05,8,hole,0xffffff,plain,plain)}
    cube(T,0,.875,-.5,.6,.035,.035,plain,steelT);cube(T,0,.94,.44,.62,.055,.055,plain,pick([0xc0402c,0x3a6aa0,0x3c8a50]));
    if(R()<.6)lump(T,0,.54,0,.17,.13,.2,pick([bagR,card[0]]));if(down)scraps(x,y,z,.9,5)},
   bags(x,y,z,a){const G=place(x,y,z,a),n=2+(R()*3|0);for(let i=0;i<n;i++){const k=span(.28,.44),u=span(-.34,.34),v=span(-.34,.34),t=pick([0xffffff,0xffffff,0x9ab0a0,0xc8b8d0]);lump(G,u,k*.75+(i>2?.2:0),v,k,k*.85,k,bagR,t);lump(G,u,k*1.62+(i>2?.2:0),v,.06,.09,.06,bagR,t)}if(R()<.5)scraps(x,y,z,.8,4)},
   boxes(x,y,z,a){const n=1+(R()*3|0);let h0=0;for(let i=0;i<n;i++){const w=span(.3,.62),h=span(.22,.46),d=span(.28,.5),stack=i&&R()<.45,T=place(x+(stack?0:span(-.45,.45)*(i>0)),y+(stack?h0:0),z+(stack?0:span(-.45,.45)*(i>0)),a+span(-.9,.9));
     cube(T,0,h/2,0,w,h,d,pick(card));if(!i)h0=h;if(R()<.5)card2(T,[[-w/2,h,d/2],[w/2,h,d/2],[w/2,h+d*.25,d*.88],[-w/2,h+d*.25,d*.88]],pick(card),[0,h,0])}},
   tyres(x,y,z,a){const n=1+(R()*3|0);for(let i=0;i<n;i++){const T=place(x+span(-.07,.07),y+i*.21,z+span(-.07,.07),R()*6);tube(T,0,.105,0,.37,.37,.21,12,tread,0xffffff,tyre)}
    if(R()<.5){const T=place(x+Math.cos(a)*.55,y,z+Math.sin(a)*.55,a,1.2,0,.34);tube(T,0,0,0,.36,.36,.2,12,tread,0xffffff,tyre,tyre)}},
   drum(x,y,z,a){const down=R()<.3,T=place(x,y,z,a,0,down?1.5708:0,down?.31:0),R0=pick(drum);tube(T,0,down?0:.45,0,.31,.31,.9,12,R0,0xffffff,plain,plain);if(down)lay(stain[0],x+span(-.5,.5),y+.016,z+span(-.5,.5),span(1,1.8),span(.8,1.4),R()*6,flat)},
   pallet(x,y,z,a){const lean=R()<.25,T=place(x,y,z,a,lean?-1.25:0,0,lean?.55:0),t=pick([0xffffff,0xd8c8b0,0xb8a890]);for(let i=-2;i<=2;i++)cube(T,0,.13,i*.22,1.1,.035,.16,crateTop,t);for(const u of[-.48,0,.48])cube(T,u,.055,0,.1,.11,1.04,crateTop,t)},
   bush(x,y,z){clump(x,y,z,span(.5,.95),bush,pick(GREENS));clump(x+span(-.3,.3),y,z+span(-.3,.3),span(.25,.45),pick(tuft),pick(GREENS))},
  };
  // is there room? level floor under the whole footprint and nothing solid through it
  function free(x,z,r){if(Math.abs(x)>AX-r-.05||Math.abs(z)>AZ-r-.05)return null;const y=floorAt({x,y:2.15,z},0);
   for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]])if(Math.abs(floorAt({x:x+a,y:2.15,z:z+b},0)-y)>.01)return null;
   return solids.some(s=>x+r>s.x0&&x-r<s.x1&&z+r>s.z0&&z-r<s.z1&&s.y1>y+.05&&s.y0<y+1.5)?null:y}
  function scatter(){const done=[],faces=solids.filter(b=>b.y0<2.2&&b.y1-b.y0>.6&&Math.abs(b.x0)<AX+1&&Math.abs(b.z0)<AZ+1);
   // a spot tight against a wall, barrier or crate, so it rarely stands in anyone's way
   const beside=r=>{const b=pick(faces),s=R()<.5?-1:1,gap=r+span(.03,.2);return R()<(b.x1-b.x0)/(b.x1-b.x0+b.z1-b.z0)?[span(b.x0,b.x1),s<0?b.z0-gap:b.z1+gap]:[s<0?b.x0-gap:b.x1+gap,span(b.z0,b.z1)]};
   const open=()=>[span(-AX+1,AX-1),span(-AZ+1,AZ-1)];
   // kind, how many, footprint radius, chance of standing against something, gap kept from its own sort
   for(const[kind,n,r,hug,apart]of[['cart',11,.55,.6,13],['spill',11,.75,.6,11],['bin',15,.38,.9,8],['tyres',10,.45,.9,11],['drum',11,.36,.95,7],['pallet',10,.62,.85,9],['bags',20,.45,.95,6],['boxes',18,.5,.85,6],['cone',34,.24,.3,2.2],['bush',26,.3,1,5]]){
    let made=0;for(let tries=0;made<n&&tries<n*140;tries++){const[x,z]=R()<hug?beside(r):open(),y=free(x,z,r);if(y===null)continue;
     if(done.some(d=>{const e=Math.hypot(d.x-x,d.z-z);return Math.abs(d.y-y)<1&&e<(d.kind===kind?apart:d.r+r+.15)}))continue;
     done.push({x,y,z,r,kind});made++;const keep=[m,wall,flat,veg],at0=keep.map(q=>q.mark());THINGS[kind](x,y,z,R()*6.283);if(kind!=='bush')shadow(x,y,z,r*2.7);
     // cones come alone or in twos and threes
     if(kind==='cone'&&R()<.35)for(let i=0;i<1+(R()<.4);i++){const cx=x+span(-.9,.9),cz=z+span(-.9,.9),cy=free(cx,cz,.24);if(cy!==null){THINGS.cone(cx,cy,cz,R()*6);shadow(cx,cy,cz,.6)}}
     // nothing is left lying where the players start, so the character screen has a clear view of your feet (the same dice are rolled, so the rest of the map is unchanged)
     if(x>-8&&x<9&&z>6&&z<19)keep.forEach((q,i)=>q.rewind(at0[i]))}}
   // weeds and grass pushing out of the joints, loose litter, stains and standing water
   const sprinkle=(n,r,hug,fn)=>{let k=0;for(let t=0;k<n&&t<n*20;t++){const[x,z]=R()<hug?beside(r):open(),y=free(x,z,r);if(y!==null){fn(x,y,z);k++}}};
   sprinkle(150,.07,.92,(x,y,z)=>{const k=span(.14,.42),R0=pick(tuft),a=R()*3.14,t=pick(GREENS);leaves(R0,x,y,z,Math.cos(a),Math.sin(a),k*1.6,k,t);leaves(R0,x,y,z,-Math.sin(a),Math.cos(a),k*1.4,k*.85,t)});
   sprinkle(75,.3,.45,(x,y,z)=>scraps(x,y,z,.45,1+(R()*5|0)));
   const wet=[];sprinkle(400,.9,.12,(x,y,z)=>{if(wet.length>=40||wet.some(w=>Math.hypot(w[0]-x,w[1]-z)<span(4,11)))return;const w=span(1.5,3.8),d=w*span(.5,.85),a=R()*6.3,k=Math.hypot(w,d)*.36;
    if(free(x,z,Math.min(k,1.3))===null)return;wet.push([x,z]);lay(pick(water),x,y+.02+wet.length*.0001,z,w,d,a,flat)});
   sprinkle(55,.6,.3,(x,y,z)=>lay(pick(stain),x,y+.012,z,span(.8,2.8),span(.6,2),R()*6.3,flat));
   PROPS.placed=done;PROPS.wet=wet}
  return{
   // true when this entry of the map list is drawn here (or replaced by what is drawn here)
   take(x,y,z,w,h,d,c){const y0=y-h/2;
    if(h>=3&&h<4&&Math.min(w,d)===1)walls.push({x,y,z,w,h,d});
    if(c===0x2a2833||c===0x14131c)return true; // the old container ribs and bus window band
    if((h===2.8&&Math.max(w,d)===6&&Math.min(w,d)===3)){container(x,y0,z,w,h,d);return true}
    if(h===2.2&&Math.max(w,d)===11){vehicle(x,z,w,d,c===0x8b7a2e?0:c===0x3d5570?1:2);return true}
    if(c===0x6b5846){if(Math.abs(h-.8)<.01&&w===1.5)ammoStack(x,y0,z,w,h,d);else crate(x,y0,z,w,h,d);return true}
    if(c===0x6a667a){roadBlock(x,y0,z,w,h,d);return true}
    if((c===0x5b5a6b&&Math.abs(h-1.1)<.001&&w<=3.5&&d<=3.5)||c===0x5a3d63){cargoBox(x,y0,z,w,h,d);return true}
    return false},
   finish(){grow(walls);scatter();const wet=flat.mesh(wetMat);wet.renderOrder=.7;const green=veg.mesh(artMat);green.renderOrder=.5;
    // Map detail switches the water off, Foliage the greenery
    wet.userData.extra=true;green.userData.foliage=true;return[m.mesh(mat),wall.mesh(artMat),green,wet]}}}
 return{build}})();
