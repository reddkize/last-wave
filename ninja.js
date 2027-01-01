// ---------- Young Ninja: the reward for collecting 25 fossils ----------
// Same build, face and baggy cut as Sky Shred, PJ and Pot. Everything black, in five different blacks: a crossed jacket with wide sleeves, a sash, wide trousers over wrapped shins, split-toe boots, hood and mask.
// What moves by itself, each on its own points with weight (body.js nets): the jacket's skirts, both sleeve ends, both trouser hems, the two sash ends, the two cords on the scabbards, and the long tails of the red bandana.
const NINJA=(()=>{let S=null;
 const JK=0x1c1c22,HD_=0x17171c,PT=0x202027,WR=0x2b2b33,TRIM=0x070709,RED=0xa30f18,SKIN=0xd6a079,HAIR=0x17110e;
 function make(){const{cone:C,oval:O,join:U}=BODY.sdf,{smooth,clamp,ID}=BODY,{T,hd,ch,hp,layer,rnd2,strand,rope,HEADER,FOOT}=BLOOK,{ball}=CHARS.kit,hyp=Math.hypot,mx=Math.max,mn=Math.min,DROP=BODY.HEAD_DROP,all=6.28319;
  const lerp=(R,y)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const a=R[i-1],b=R[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]},
   tube=(R,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(R,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))},turn=(a,b)=>{const v=Math.atan2(a,b)/all;return v<0?v+1:v};
  const skin=BODY.human({skin:SKIN,fore:WR,glove:0x131317,top:null,sleeve:.8,pants:null,pants_len:1,shoe:0x121216,sole:0x0a0a0c,boot:.23,shoeK:.94,jaw:.9,arm:.9,neck:1,hand:.97});
  for(const q of skin)if(q.pid===5&&!q.dy){const f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),1.6-y,hyp(x,z-.008)-.083)} // no more neck than the collar shows

  // ----- the jacket: one cloth from collar to hem to sleeve ends, drawn in by the sash, its skirts free below it -----
  const A=[.62,-.785],HEM=.845,CUFF=.47,WT=[[.8,.278,.2],[.9,.262,.186],[1.02,.226,.158],[1.1,.2,.14],[1.2,.212,.14],[1.34,.232,.142],[1.48,.256,.147],[1.62,.262,.14],[1.8,.25,.142]],body=tube(WT,2.6);
  const core=(x,y,z)=>{const s=(y-(1.752-.3*Math.abs(x)-.42*mx(0,-z)-.1*mx(0,z)))*.957,d=body(x,y,z),h=clamp(.5+.5*(s-d)/.05,0,1);return d+(s-d)*h+.05*h*(1-h)};
  const arm=s=>{const p=t=>[s*(.245+A[0]*t),1.61+A[1]*t,0];return U(.05,O([s*.25,1.606,0],[.098,.09,.098]),C(p(.02),p(.2),.092,.096),C(p(.16),p(.56),.094,.134))};
  const along=(x,y)=>(Math.abs(x)-.245)*A[0]+(y-1.61)*A[1],fold=(x,y,z)=>{const t=along(x,y),s=smooth((Math.abs(x)-.27)/.08);return .0055*(s*(Math.sin(t*64+Math.atan2(z,x)*2)*smooth((t-.05)/.1)*smooth((.42-t)/.12))+(1-s)*(Math.sin(y*58+x*13+Math.sin(x*19)*1.3)*Math.exp(-Math.pow((y-1.2)/.075,2))+Math.sin(Math.atan2(x,z)*9+y*3)*.7*smooth((1.06-y)/.08)+.45*Math.sin(y*30-x*26+z*12)*smooth((y-1.3)/.1)))};
  const raw=U(.055,U(.075,core,arm(1),arm(-1)),O([.1,1.5,-.088],[.1,.085,.066]),O([-.1,1.5,-.088],[.1,.085,.066]),O([.11,1.52,.07],[.105,.12,.072]),O([-.11,1.52,.07],[.105,.12,.072])),coat=(x,y,z)=>{const d=raw(x,y,z);return Math.abs(d)>.05?d:d-fold(x,y,z)},out=(x,y,z)=>smooth((core(x,y,z)-.002)/.115)*smooth((Math.abs(x)-.15)/.09); // the chest never goes with the arms
  const coatW=(x,y,z)=>{const a=out(x,y,z),s=x>0?'R':'L',o=x>0?'L':'R',c=smooth((Math.abs(x)-.07)/.17)*smooth((y-1.44)/.14)*.55,t=smooth((1.5-y)/.35),h=smooth((1.06-y)/.3),b=(1-a)*(1-c),g=smooth((1.06-y)/.2)*.55,fo=smooth((along(x,y)-.3)/.14),k=mn(.5,Math.abs(x)*4);
   return[[ID['uarm'+s],a*(1-fo)],[ID['farm'+s],a*fo],[ID['clav'+s],(1-a)*c],[ID.chest,b*(1-t)],[ID.spine,b*t*.6*(1-h)],[ID.hips,b*t*(.4+.6*h)*(1-g)],[ID['thigh'+s],b*t*(.4+.6*h)*g*(.5+k)],[ID['thigh'+o],b*t*(.4+.6*h)*g*(.5-k)]].filter(q=>q[1]>.004).sort((p,q)=>q[1]-p[1]).slice(0,4).map((q,i,l)=>[q[0],q[1]/l.reduce((m,e)=>m+e[1],0)])};
  const HY=[1.06,.95,HEM],hemNet={skirt:true,pad:.03,cols:8,ys:HY,w:coatW,soft:[120,46],damp:3.4,fall:.5,reach:.16,round_:.12,ring:(u,r)=>{const a=u*all,[w,d]=lerp(WT,HY[r]);return[Math.sin(a)*w,HY[r],Math.cos(a)*d]},round:(x,y,z)=>turn(x/.24,z/.15),down:(x,y,z)=>y>=HY[0]||out(x,y,z)>.5?0:y>HY[1]?(HY[0]-y)/(HY[0]-HY[1]):1+(HY[1]-y)/(HY[1]-HY[2])};
  const T0=.2,CR=[.094,.126],cuffNet=s=>({skirt:true,free:true,cols:5,ys:[1.45,1.24],w:coatW,k:60,damp:3.2,fall:.6,reach:.055,round_:.05,ring:(u,r)=>{const a=u*all,t=r?CUFF:T0,q=CR[r]*Math.cos(a);return[s*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,CR[r]*Math.sin(a)]},round:(x,y,z)=>turn(z,(Math.abs(x)-.245)*.785+(y-1.61)*.62),down:(x,y,z)=>x*s<=0?0:mn((along(x,y)-T0)/(CUFF-T0),(core(x,y,z)-.04)/.09)});
  // open at both sides from the sash down, so a long stride shows the trousers
  skin.push({f:(x,y,z)=>mx(coat(x,y,z),Math.abs(x)>.3?along(x,y)-CUFF-.045:-1,hyp(x,z-.008)<.083?y-1.66:-1),lo:[-.76,HEM-.05,-.24],hi:[.76,1.8,.24],s:.0188,bones:['chest'],w:coatW,nets:[hemNet,cuffNet(1),cuffNet(-1)],c:JK,pid:1,
   trim:[(x,y)=>y<HEM&&Math.abs(x)<.32?[0,y-HEM,0]:null,(x,y)=>{const t=along(x,y)-CUFF;return t>0&&Math.abs(x)>.32&&y>1.05?[Math.sign(x)*A[0]*t,A[1]*t,0]:null}]});
  // the crossed edge: wearer's left over right, down into the sash, and a stand-up collar round the back of the neck
  const ln=(x,y,s)=>{const ax=s*.083,ay=1.715,bx=-s*.085,by=1.1,dx=bx-ax,dy=by-ay,l=hyp(dx,dy);return((x-ax)*dy-(y-ay)*dx)/l};
  const edge=(x,y,z,s)=>mx(Math.abs(ln(x,y,s))-.021,z+.02,1.115-y,y-1.73);
  const even=(x,y,z)=>{const d=coat(x,y,z),e=.004;if(Math.abs(d)>.06)return d;const g=hyp(raw(x+e,y,z)-raw(x-e,y,z),raw(x,y+e,z)-raw(x,y-e,z),raw(x,y,z+e)-raw(x,y,z-e))/(2*e);return d/mx(.35,g)};
  // and it is carried by the very cloth it lies on: the weights are read at the nearest point of the coat
  const onCoat=(x,y,z)=>{const e=.004,a=(raw(x+e,y,z)-raw(x-e,y,z))/(2*e),b=(raw(x,y+e,z)-raw(x,y-e,z))/(2*e),c=(raw(x,y,z+e)-raw(x,y,z-e))/(2*e),q=coat(x,y,z)/(a*a+b*b+c*c||1);return coatW(x-a*q,y-b*q,z-c*q)};
  const putOn=(t,reg,c,pid,lo,hi,o={})=>skin.push({f:(x,y,z)=>{const r=reg(x,y,z);return r>.03?r:mx(even(x,y,z)-t,r)},lo,hi,s:.0135,bones:['chest'],w:onCoat,c,pid,worn:o.worn,line:o.line});
  putOn(.013,(x,y,z)=>mx(edge(x,y,z,1),ln(x,y,-1)+.004),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  putOn(.02,(x,y,z)=>edge(x,y,z,-1),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  skin.push({f:(x,y,z)=>{const r=hyp(x,(z-.012)*.96),a=Math.atan2(x,z-.012),top=1.772-.03*smooth((Math.abs(a)-1)/1.3);return mx(Math.abs(r-.1-(1.77-y)*.16)-.0115,1.69-y,y-top,-.035-z)},lo:[-.15,1.67,-.06],hi:[.15,1.79,.15],s:.0125,bones:['chest','neck'],soft:.05,c:TRIM,pid:10});
  // the sash, wound twice, with its knot at the left hip
  putOn(.036,(x,y,z)=>mx(Math.abs(y-1.098-.006*Math.sin(x*9))-.046,Math.abs(x)-.3),0x101014,15,[-.3,1.03,-.24],[.3,1.17,.24],{worn:'body'});
  // the strap that carries the swords: over the right shoulder, across the chest
  putOn(.025,(x,y,z)=>mx(Math.abs((x-.0)*.79+(y-1.41)*-.61)-.0155,1.13-y,y-1.74,Math.abs(x)-.24),0x0d0d10,16,[-.27,1.1,-.25],[.27,1.76,0]);
  putOn(.018,(x,y,z)=>mx(mn(Math.abs(x*.79+(y-1.41)*-.61),Math.abs(x*-.79+(y-1.41)*-.61))-.0155,1.13-y,y-1.72,Math.abs(x)-.24,-z),0x0d0d10,16,[-.27,1.1,0],[.27,1.76,.25]);

  // ----- trousers: as wide as Sky's shorts, cut at mid shin, then drawn in hard to the ankle; the cloth stacks in folds just above the taper -----
  const LH=.285,CX=y=>.172-.062*clamp((y-.55)/.45,0,1)-.032*smooth((.46-y)/.15),hips=tube([[.84,.206,.14],[.95,.194,.128],[1.03,.174,.108],[1.2,.15,.08]],2.5),PR=[[.24,.081,.086],[.318,.081,.086],[.34,.095,.101],[.375,.136,.142],[.43,.158,.163],[.5,.156,.16],[.6,.148,.154],[.78,.13,.142],[.93,.108,.124],[1.02,.09,.1]],leg=s=>tube(PR,2.3,y=>s*CX(y)),pl=leg(1),pr=leg(-1);
  const crease=(x,y,z)=>{const L=x<0,a=Math.atan2(Math.abs(x)-CX(y),z),st=smooth((y-.315)/.04)*smooth((.56-y)/.09),lo=smooth((.36-y)/.05);return(.0165*st*Math.sin(y*(L?90:96)+Math.sin(a+(L?.6:2.1))*1.5+.5*Math.sin(a*3+(L?1:0))+(L?2.3:0))*(.72+.28*Math.sin(a*2+(L?2:.5)))+.0022*lo*smooth((y-.31)/.02)*Math.sin(a*7+(L?1.3:0))+.0026*Math.sin(a*4+y*11)*smooth((y-.62)/.1))*smooth((Math.abs(x)-.02)/.055)};
  const pants=(x,y,z)=>{const h=mx(hips(x,y,z),.85-y,y-1.1),l=mx(mn(pl(x,y,z),pr(x,y,z)),y-.98,(y<.8?.02:.02-(y-.8)*.4)-Math.abs(x)),k=mx(.035-Math.abs(h-l),0)/.035,d=mn(h,l)-k*k*.035*.25;return Math.abs(d)>.05?d:d-crease(x,y,z)};
  const pantsW=(x,y,z)=>{const h=smooth((y-.84)/.18),s=x>0?'R':'L',o=x>0?'L':'R',c=mx(clamp(.5+Math.abs(x)/.05,0,1),smooth((.87-y)/.07)),k=smooth((.72-y)/.3);return[[ID.hips,h],[ID['thigh'+s],(1-h)*c*(1-k)],[ID['shin'+s],(1-h)*c*k],[ID['thigh'+o],(1-h)*(1-c)]].filter(v=>v[1]>.004)};
  const LY=[.62,.45,LH],legNet=s=>({skirt:true,cols:6,ys:LY,w:pantsW,pad:.006,soft:[95,80],damp:3.6,fall:.5,reach:.07,round_:.05,ring:(u,r)=>{const a=u*all,[w,d]=lerp(PR,LY[r]);return[s*CX(LY[r])+Math.sin(a)*w,LY[r],Math.cos(a)*d]},round:(x,y,z)=>turn(x-s*CX(y),z),down:(x,y)=>x*s<=0||y>=LY[0]?0:y>LY[1]?(LY[0]-y)/(LY[0]-LY[1]):1+(LY[1]-y)/(LY[1]-LY[2])});
  skin.push({f:pants,lo:[-.36,LH-.05,-.2],hi:[.36,1.12,.2],s:.0185,bones:['hips'],w:pantsW,nets:[legNet(1),legNet(-1)],c:PT,pid:6,split:.8,trim:[(x,y)=>y<LH?[0,y-LH,0]:null]});
  // shins wrapped in strips of cloth, tucked into the boots
  for(const[s,k]of[['R',1],['L',-1]])skin.push({f:C([k*.14,.14,.003],[k*.1365,.47,-.003],.064,.077),lo:[k*.14-.1,.09,-.1],hi:[k*.14+.1,.5,.1],s:.0165,bones:['shin'+s,'foot'+s],soft:.03,c:WR,pid:13});

  // ----- hood and mask in one, cut from the head itself, open only across the eyes; the cloth is gathered round the neck -----
  const head=U(.045,O([0,1.988,.006],[.15,.15,.155]),O([0,1.905,-.022],[.124,.098,.118]),O([0,1.862,-.068],[.07,.052,.064]),C([0,1.95,-.14],[0,1.932,-.155],.014,.019)),slot=(x,y)=>rnd2(x,y-1.979-.3*x*x,.106,.0335,.028),hood=(x,y,z)=>{const a=Math.atan2(x,-z+.02),low=smooth((1.9-y)/.08),d=head(x,y,z)-.0175,n=O([0,1.795,.012],[.112+.004*Math.sin(a*5),.075,.112])(x,y,z),k=clamp(.5+.5*(n-d)/.05,0,1),v=n+(d-n)*k-.05*k*(1-k),e=slot(x,y);
   return v-low*.0045*Math.sin(y*92+Math.sin(a*2)*1.9+a)-.0022*Math.sin(y*46+a*3)*smooth((z+.02)/.06)-(z<-.02?.0065*Math.exp(-Math.pow((e-.007)/.0062,2)):0)};
  skin.push({f:(x,y,z)=>{const a=hood(x,y,z),c=z<-.03?-slot(x,y):-1,k=mx(.014-Math.abs(a-c),0)/.014;return mx(a,c)+k*k*.0035},lo:[-.2,1.7,-.23],hi:[.2,2.18,.21],s:.0128,bones:['head','neck'],w:(x,y)=>{const k=smooth((1.86-DROP-y)/.07)*.6;return[[ID.head,1-k],[ID.neck,k]]},c:HD_,dy:DROP,pid:11});
  // the red bandana: folded flat, round the forehead, a little lower at the back where it is tied
  skin.push({f:(x,y,z)=>{const a=Math.atan2(x,-z),m=2.046-.16*(z+.13)-.0;return mx(hood(x,y,z)-.011-.0028*Math.sin((y-m)*210+Math.sin(a*3)*1.5),Math.abs(y-m)-.027+.006*smooth((z-.08)/.08))},lo:[-.21,1.94,-.22],hi:[.21,2.12,.22],s:.0118,bones:['head'],c:RED,dy:DROP,pid:12});

  // ----- hard and hanging pieces -----
  const SW=.66,sword=(s,z)=>{const d=[Math.sin(SW)*s,Math.cos(SW)],P=t=>[d[0]*t,.27+d[1]*t,z],rot=[0,0,-SW*s],cyl=(c,w,h,t0,t1,bend=0)=>ch({c,at:P((t0+t1)/2),rot,size:.16,far:true,geo:n=>{const g=new THREE.CylinderGeometry(1,1,t1-t0,n>7?12:7,bend?(n>7?9:4):1),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)+(t0+t1)/2;a.setX(i,a.getX(i)*w+bend*Math.pow(y-.2,2)*s);a.setZ(i,a.getZ(i)*h)}g.type='BufferGeometry';g.parameters=undefined;g.computeVertexNormals();return g}});
   return[T(18,cyl(0x0c0c10,.0235,.0165,-.50,.2,.07)),T(14,cyl(0x8a6a34,.0255,.0185,-.515,-.478,.07),cyl(0x8a6a34,.026,.0185,.176,.2),cyl(0x6f5630,.043,.034,.2,.209)),T(17,cyl(0x16161a,.0185,.0145,.209,.455)),T(14,cyl(0x8a6a34,.0195,.0155,.452,.472)),T(19,cyl(0x0a0a0c,.0285,.0215,.085,.125))]};
  const ribbon=(P,r,o)=>strand(o.c,P,[r*.8,r,r,r*.94,r*.5],{m:14,s:6,size:.3,flat:.13,keep:true,line:true,...o}),H=1.14+DROP,up=L=>L.map(([x,y,z])=>[x,y+H,z]),hw=()=>[[ID.hips,1]],cw=()=>[[ID.chest,1]];
  const body_=()=>[sword(1,.222),sword(-1,.262),
   // the knot and the two tails: long, light cloth that streams when he runs and falls when he stops
   T(12,hd({...ball(RED,.034,.027,.022,0,.868,.196),size:.14,far:true}),hd({...ball(RED,.027,.02,.016,.034,.874,.19),rot:[0,0,.5]}),hd({...ball(RED,.027,.02,.016,-.034,.862,.19),rot:[0,0,-.5]})),
   T(12,ribbon(up([[.006,.866,.205],[.035,.8,.262],[.062,.63,.3],[.085,.43,.312],[.1,.24,.318]]),.036,{c:RED,n:7,far:.95,k:15,damp:1.15,g:9.5,a:1.15,gf:1.3,fr:6.2,ph:.4,pad:.115,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]}),
    ribbon(up([[-.006,.862,.205],[-.04,.79,.258],[-.075,.64,.292],[-.1,.48,.302],[-.112,.345,.306]]),.034,{c:0xa00f18,n:6,far:.95,k:18,damp:1.25,g:10.5,a:1.05,gf:1.7,fr:7.1,ph:2.3,pad:.105,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]})),
   // the sash ends
   T(15,hp({...ball(0x101014,.036,.034,.024,-.105,-.045,-.178),size:.13}),ribbon([[-.098,1.075,-.182],[-.09,.98,-.212],[-.084,.86,-.222],[-.08,.735,-.224]],.031,{c:0x131318,n:4,far:.8,k:34,damp:2.1,g:15,a:.6,ph:1.1,w:hw,face:[0,0,-1,.012]}),ribbon([[-.122,1.075,-.178],[-.14,.99,-.206],[-.152,.89,-.214],[-.158,.79,-.214]],.029,{c:0x0e0e12,n:4,far:.8,k:40,damp:2.4,g:15,a:.6,ph:3,w:hw,face:[0,0,-1,.012]})),
   // a cord from each scabbard, with a small weight of knotted silk
   T(19,...[1,-1].map(s=>strand(0x0b0b0e,[[s*.075,1.485,s>0?.248:.288],[s*.1,1.38,.3],[s*.085,1.25,.305]],[.0065,.0065,.015,.004],{n:3,far:.85,k:26,damp:1.6,g:17,a:.5,ph:s*2,w:cw,m:7,s:5,size:.2,keep:true,line:false})))];
  const paint=HEADER+`float vw=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));vec3 sheen=vec3(.05,.055,.07)*vw*vw;
  if(pid==1.0){b=fWool(b,210.);float tw=sin((vBind.x+vBind.y*1.6)*520.);b*=1.+.07*tw*fNear(600.);
   // inside the crossing: a fine net shirt
   float l1=((vBind.x-.083)*-.615+(Y-1.715)*.168)/.6375,l2=((vBind.x+.083)*-.615-(Y-1.715)*.168)/.6375;
   if(FR>.5&&!SL&&Y>1.42&&l1>.0&&l2<.0){vec2 q=vec2(vBind.x+Y,vBind.x-Y)*62.;vec2 g=abs(fract(q)-.5);b=mix(vec3(.03,.03,.036),vec3(.13,.13,.15),smoothstep(.40,.47,max(g.x,g.y))*fNear(90.)+.25*(1.-fNear(90.)));}
   else{float ct=SL?AT-${CUFF.toFixed(3)}:${HEM.toFixed(3)}-Y;if(abs(ct+.026)<.0022)b*=.45;if(ct>-.022)b*=.82;if(SL&&abs(AP)<.05)b*=.8;}
   b+=sheen;}
  else if(pid==6.0){b=fWool(b,190.);float tw=sin((vBind.x-vBind.y*1.5)*480.);b*=1.+.06*tw*fNear(560.);if(abs(Y-${(LH+.028).toFixed(3)})<.0022)b*=.45;float lx=AX-(.172-.062*clamp((Y-.55)/.45,0.,1.));if(lx>.03&&abs(vBind.z)<.003)b*=.55;b+=sheen;}
  else if(pid==10.0){b=fWool(b,260.);b*=.9+.2*step(.5,fract((vBind.x*.9+Y)*55.));b+=sheen*1.4;}
  else if(pid==11.0){b=fWool(b,230.);float e=Y-1.9;b*=.92+.1*sin(Y*330.)*fNear(400.);b+=sheen;}
  else if(pid==12.0){b=fWool(b,240.);float an=atan(vBind.x,-vBind.z);b*=.86+.22*fn3(vec3(vBind.x*30.,Y*55.,vBind.z*30.));b*=.93+.1*sin((vBind.x+Y*2.)*420.)*fNear(480.);b+=vec3(.20,.03,.03)*vw*vw;}
  else if(pid==15.0){b=fWool(b,230.);b*=.84+.28*smoothstep(-.3,.6,sin(Y*205.+vBind.x*6.));b+=sheen*1.5;}
  else if(pid==16.0){b=fHide(b,.3);b+=sheen;}
  else if(pid==13.0||pid==3.0){float u=pid==3.0?AT*15.5+AP*.16:Y*22.+atan(vBind.x-SX*.139,vBind.z)*.159;if(pid==3.0)b=vec3(.016,.016,.021);float f=fract(u);b=fWool(b,240.);b*=.62+.5*smoothstep(.0,.16,f)-.16*smoothstep(.7,1.,f);b*=.9+.2*fh(vec2(floor(u),3.));b+=sheen;}
  else if(pid==4.0){b=fWool(b,300.);b+=sheen*1.3;}
  else if(pid==17.0){float t=vBind.x*SX*${Math.sin(SW).toFixed(4)}+(Y-1.41)*${Math.cos(SW).toFixed(4)},x=(vBind.x*SX*${Math.cos(SW).toFixed(4)}-(Y-1.41)*${Math.sin(SW).toFixed(4)})/.0185;
   // silk wound crosswise over pale ray skin: a row of diamonds
   float k=fract(t*31.)-.5,d=abs(k)+abs(x)*.42;b=mix(vec3(.80,.74,.62)*(.82+.2*fh(floor(vec2(t,x*.02)*900.))),vec3(.045,.045,.055),smoothstep(.17,.215,d));b*=.8+.3*smoothstep(0.,.5,abs(k));b+=sheen;}
  else if(pid==18.0){vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal));b=vec3(.03,.03,.038)+vec3(.34,.37,.44)*smoothstep(.45,.8,r.y)*smoothstep(1.,.85,r.y)+vec3(.16,.05,.04)*smoothstep(.5,.9,-r.x)*.5;}
  else if(pid==14.0){b=fMetal(b,.9);}
  else if(pid==19.0){b*=.8+.5*step(.5,fract((Y*1.3+vBind.x)*80.));b+=sheen;}
  else if(pid==8.0){b=fWool(b,220.);float X=vBind.x-SX*.14;if(vBind.z<-.1&&abs(X+SX*.021)<.0042&&Y<.15)b*=.12;if(Y>.13&&vBind.z>-.05){float u=Y*34.;b*=.72+.4*smoothstep(0.,.2,fract(u));}b+=sheen;}
  else if(pid==9.0){b*=.8+.4*step(.5,fract(vBind.z*52.));}
  else if(pid==5.0){b=fSkin(b,0.);b=fFace(b,.35,0.,vec3(.2),0.);b*=.8+.2*smoothstep(1.89,1.9,Y)*smoothstep(1.948,1.935,Y);}if(pid!=12.0&&pid!=5.0&&pid!=14.0&&pid!=17.0&&pid!=18.0)b*=vec3(.68,.76,.80);`+FOOT;
  return{tag:-1,skin,wear:skin,slim:true,body:[...body_().flat(9),...BODY.face({skin:SKIN,iris:0x3a2415,brow:HAIR,lid:0xb07f5b,scowl:.2,mouth:null})],paint,tuck:'pid==6.0?.03*smoothstep(.8,.9,position.y):(pid==13.0||pid==3.0)?.04:0.0'}}
 // yours once you have collected NEED fossils, whatever they are: about an hour and a quarter of play (a boss every 42 s in a real run, every third one drops). The account on the server counts them (ft); cfg.ninja only remembers it between visits
 const NEED=25,has=()=>!!cfg.ninja,sync=u=>{const y=!!(u&&(u.ft||0)>=NEED);if(y!==has()){cfg.ninja=y?1:0;saveCfg()}if(!y&&cfg.character==='ninja'){cfg.character='potsticker';saveCfg();if(typeof setCharacter==='function'&&typeof me!=='undefined')setCharacter()}};
 return{spec:()=>S||(S=make()),has,sync,NEED,HOW:`Collect ${NEED} fossils. Every third boss drops one.`,
  // the line that announces him, for the end screen
  won:`<div class="fosprize got"><img src="face-ninja.webp" alt=""><div><b>YOUNG NINJA UNLOCKED</b><span>${NEED} fossils collected. He is a new survivor, yours to keep.</span></div><button data-ros="ninja">WEAR HIM</button></div>`}})();
