// ---------- Young Ninja: the reward for collecting 25 fossils ----------
// Same build, face and baggy cut as Sky Shred, PJ and Pot. Everything black, in five different blacks: after the user's picture of 2027-01-01: a crossed jacket tucked in over the belt, sleeves that balloon to the elbow, a belt of three windings, pleated trousers that balloon over the knee, close-wrapped shins, split-toe shoes with straw cords, and a hood whose tail lies over the shoulders.
// What moves by itself, each on its own points with weight (body.js nets): each of the belt's three windings, its loop and its two weighted ends, both trouser balloons, both sleeves, the hood's tail, the two cords on the scabbards, and the long tails of the red bandana.
const NINJA=(()=>{let S=null;
 const JK=0x40414b,HD_=0x35363f,PT=0x484955,WR=0x2c2d35,TRIM=0x202127,RED=0xa30f18,SKIN=0xd6a079,HAIR=0x17110e;
 function make(){const{cone:C,oval:O,join:U}=BODY.sdf,{smooth,clamp,ID}=BODY,{T,hd,ch,hp,layer,rnd2,strand,rope,hang,HEADER,FOOT}=BLOOK,{ball}=CHARS.kit,hyp=Math.hypot,mx=Math.max,mn=Math.min,DROP=BODY.HEAD_DROP,all=6.28319;
  const lerp=(R,y)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const a=R[i-1],b=R[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]},
   tube=(R,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(R,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))},turn=(a,b)=>{const v=Math.atan2(a,b)/all;return v<0?v+1:v};
  const skin=BODY.human({skin:SKIN,fore:WR,glove:0x131317,top:null,sleeve:.8,pants:null,pants_len:1,shoe:0x121216,sole:0x0a0a0c,boot:.17,shoeK:.84,jaw:.9,arm:.9,neck:1,hand:.97});
  for(const q of skin)if(q.pid===5)q.line=false; // all of it lies behind the mask
  for(const q of skin)if(q.pid===5&&!q.dy){const f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),1.6-y,hyp(x,z-.008)-.083)} // no more neck than the collar shows

  // ----- the jacket: crossed, tucked into the belt and blousing over it; sleeves in one even line from the shoulder to the wrist, tied in below the elbow -----
  const A=[.62,-.785],TIE=.432,WT=[[1.03,.162,.113],[1.16,.164,.113],[1.205,.17,.118],[1.262,.19,.134],[1.34,.19,.128],[1.48,.204,.121],[1.62,.206,.114],[1.8,.195,.114]],body=tube(WT,2.6);
  const core=(x,y,z)=>{const s=(y-(1.734-.4*Math.abs(x)-.42*mx(0,-z)-.14*mx(0,z)))*.957,d=body(x,y,z),h=clamp(.5+.5*(s-d)/.05,0,1);return d+(s-d)*h+.05*h*(1-h)};
  const arm=s=>{const p=(t,q=0)=>[s*(.245+A[0]*t-.785*q),1.61+A[1]*t-.62*q,0];return U(.05,O([s*.232,1.6,0],[.071,.064,.07]),C(p(.01),p(.26),.0625,.0565),C(p(.26),p(TIE),.0565,.0475))};
  const along=(x,y)=>(Math.abs(x)-.245)*A[0]+(y-1.61)*A[1],across=(x,y)=>(Math.abs(x)-.245)*.785+(y-1.61)*.62,fold=(x,y,z)=>{const t=along(x,y),s=smooth((Math.abs(x)-.27)/.08),q=Math.atan2(z,across(x,y)),L=x<0?1:0;
   // sleeves: long folds that gather into the tie, and slack rings under the arm. Body: gathers that rise out of the belt and die out on the chest
   return s*(.006*(Math.abs(Math.sin(q*4.5+.7*Math.sin(q*2+L)+t*3))-.6)*smooth((t-.17)/.14)+.0035*Math.sin(t*52+Math.sin(q)*1.6+L)*smooth((t-.02)/.08)*smooth((.3-t)/.1))+(1-s)*(.0125*(Math.abs(Math.sin(Math.atan2(x,z)*8.5+.8*Math.sin(x*16+L*2)+y*3.5))-.6)*smooth((1.4-y)/.14)*smooth((y-1.15)/.07)+.0042*Math.sin(y*30-x*26+z*12)*smooth((y-1.3)/.1))};
  const a1=arm(1),a2=arm(-1),pit=(x,y,z)=>{const a=core(x,y,z),b=x>0?a1(x,y,z):a2(x,y,z),k=.014+.066*smooth((y-1.43)/.1),h=mx(k-Math.abs(a-b),0)/k;return mn(a,b)-h*h*k*.25},raw=U(.055,pit,O([.085,1.505,-.07],[.086,.07,.056]),O([-.085,1.505,-.07],[.086,.07,.056]),O([.09,1.53,.054],[.09,.11,.06]),O([-.09,1.53,.054],[.09,.11,.06])),coat=(x,y,z)=>{const d=raw(x,y,z);return Math.abs(d)>.05?d:d-fold(x,y,z)},out=(x,y,z)=>smooth((core(x,y,z)-.002)/.095)*smooth((Math.abs(x)-.14)/.085); // the chest never goes with the arms
  const four=L=>{L=L.filter(q=>q[1]>.004).sort((p,q)=>q[1]-p[1]).slice(0,4);const m=L.reduce((a,e)=>a+e[1],0);return L.map(q=>[q[0],q[1]/m])};
  const coatW=(x,y,z)=>{const a=out(x,y,z),s=x>0?'R':'L',c=smooth((Math.abs(x)-.07)/.17)*smooth((y-1.44)/.14)*.55,t=smooth((1.5-y)/.35),h=smooth((1.2-y)/.16),b=(1-a)*(1-c),fo=smooth((along(x,y)-.28)/.12);
   return four([[ID['uarm'+s],a*(1-fo)],[ID['farm'+s],a*fo],[ID['clav'+s],(1-a)*c],[ID.chest,b*(1-t)],[ID.spine,b*t*(1-h*.7)],[ID.hips,b*t*h*.7]])};
  // the belly of each sleeve swings by itself: a ring of points at its widest, tied to the upper arm above and to the forearm below
  const T0=.07,T1=.25,CR=[.062,.057],cuffNet=s=>({skirt:true,free:true,cols:6,ys:[1.5,1.38],shell:.007,w:coatW,k:60,soft:[330,330],damp:7,fall:.9,slack:.85,give:1.04,reach:.03,round_:.04,ring:(u,r)=>{const a=u*all,t=r?T1:T0,q=CR[r]*Math.cos(a);return[s*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,CR[r]*Math.sin(a)]},round:(x,y,z)=>turn(z,across(x,y)),down:()=>0}),NS={1:cuffNet(1),'-1':cuffNet(-1)};
  const sleeveW=(x,y,z)=>{const w=coatW(x,y,z),t=along(x,y),k=(t<T1?smooth((t-T0)/(T1-T0)):smooth((TIE-.02-t)/(TIE-.02-T1)))*smooth((core(x,y,z)-.03)/.08);if(k<.01)return w;const d=NS[x>0?1:-1],q=d.round(x,y,z)*d.cols,c=Math.floor(q),u=q-c,o=d.start+d.cols;return four([[o+c%d.cols,(1-u)*k],[o+(c+1)%d.cols,u*k],...w.slice(0,2).map(e=>[e[0],e[1]*(1-k)])])};
  skin.push({f:(x,y,z)=>mx(coat(x,y,z),Math.abs(x)>.3?along(x,y)-TIE:-1,1.045-y,hyp(x,z-.008)<.083?y-1.66:-1),lo:[-.72,1.03,-.24],hi:[.72,1.8,.24],s:.0192,bones:['chest'],w:sleeveW,nets:[NS[1],NS[-1]],c:JK,pid:1});
  // the ties: a cord of cloth wound twice under each elbow, and a fitted cuff down to the wrist
  for(const s of[1,-1]){const S=s>0?'R':'L',p=(t,q=0,z=0)=>[s*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,z],fw=(x,y)=>{const k=smooth((along(x,y)-.3)/.08);return[[ID['farm'+S],k],[ID['uarm'+S],1-k]].filter(e=>e[1]>.004)};
   skin.push({f:(x,y,z)=>{const t=along(x,y),r=hyp(across(x,y),z),a=Math.atan2(z,across(x,y)),R=.0485-.02*(t-.42);return mx(r-R-.0022*Math.sin(t*70+Math.sin(a*2)*1.4)-.0016*Math.sin(a*7+t*30),.40-t,t-.652)},lo:[s>0?.46:-.72,1.06,-.09],hi:[s>0?.72:-.46,1.36,.09],s:.0165,bones:['farm'+S],w:fw,c:WR,pid:21});
   skin.push({f:(x,y,z)=>{const t=along(x,y),a=Math.atan2(z,across(x,y)),r=hyp(across(x,y),z),b=(c,w,R)=>hyp(mx(0,Math.abs(t-c-.004*Math.sin(a+1))-w),r-R)-.0115;return mn(b(.415,.005,.0505),b(.445,.004,.049),b(.626,.007,.045))},lo:[s>0?.46:-.72,1.06,-.1],hi:[s>0?.72:-.46,1.36,.1],s:.0128,bones:['farm'+S],w:fw,c:0x131318,pid:22})}
  const under=(x,y,z)=>{const a=Math.atan2(x/1.25,-z+.006);return y-(1.672-(Math.abs(a)<1.57?.105:.19)*Math.pow(Math.abs(Math.cos(a)),1.6)-.075*Math.exp(-Math.pow((a-.6)/.34,2))+.028)};
  // the crossed edge: wearer's left over right, down into the sash, and a stand-up collar round the back of the neck
  const ln=(x,y,s)=>{const ax=s*.083,ay=1.715,bx=-s*.085,by=1.1,dx=bx-ax,dy=by-ay,l=hyp(dx,dy);return((x-ax)*dy-(y-ay)*dx)/l};
  const edge=(x,y,z,s)=>mx(Math.abs(ln(x,y,s))-.031,z+.02,1.115-y,y-1.73);
  const even=(x,y,z)=>{const d=coat(x,y,z),e=.004;if(Math.abs(d)>.06)return d;const g=hyp(raw(x+e,y,z)-raw(x-e,y,z),raw(x,y+e,z)-raw(x,y-e,z),raw(x,y,z+e)-raw(x,y,z-e))/(2*e);return d/mx(.35,g)};
  // and it is carried by the very cloth it lies on: the weights are read at the nearest point of the coat
  const onCoat=(x,y,z)=>{const e=.004,a=(raw(x+e,y,z)-raw(x-e,y,z))/(2*e),b=(raw(x,y+e,z)-raw(x,y-e,z))/(2*e),c=(raw(x,y,z+e)-raw(x,y,z-e))/(2*e),q=coat(x,y,z)/(a*a+b*b+c*c||1);return coatW(x-a*q,y-b*q,z-c*q)};
  const putOn=(t,reg,c,pid,lo,hi,o={})=>skin.push({f:(x,y,z)=>{const r=mx(reg(x,y,z),under(x,y,z)+(z>0?.05:.018));if(r>.03)return r;const e=even(x,y,z);return mx(e-t,-.02-e,r)},lo,hi,s:.0135,bones:['chest'],w:onCoat,c,pid,worn:o.worn,line:o.line});
  putOn(.013,(x,y,z)=>mx(edge(x,y,z,1),ln(x,y,-1)+.004),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  putOn(.02,(x,y,z)=>edge(x,y,z,-1),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  // ----- the belt: three lengths of cloth wound one over the other. Each is a ring of eight points of its own, hung from the middle of the waist: it lags, bounces and settles by itself, the lowest one heaviest -----
  const BAND=[{y:1.17,h:.031,w:.196,d:.142,k:3200,t:.008,p:.6,c:0x24252c,pid:15,wt:.45},{y:1.109,h:.034,w:.209,d:.155,k:2200,t:-.011,p:1.9,c:0x15151b,pid:23,wt:.65},{y:1.046,h:.033,w:.204,d:.15,k:1600,t:.012,p:-.5,c:0x2b2c34,pid:24,wt:.9}];
  const bandNet=b=>({skirt:true,free:true,cols:6,ys:[b.y,b.y],w:()=>[[ID.hips,b.wt],[ID.spine,1-b.wt]],soft:[b.k,b.k],damp:8,fall:.1,stir:1,air:1,reach:.055,round_:.055,ring:(u,r)=>{const a=u*all,q=r?1:.06;return[Math.sin(a)*b.w*q,b.y,-Math.cos(a)*b.d*q]},round:(x,y,z)=>turn(x/b.w,-z/b.d),down:()=>1});
  for(const b of BAND){const e=tube([[0,b.w,b.d],[9,b.w,b.d]],2.35);skin.push({f:(x,y,z)=>{const a=Math.atan2(x,-z),v=y-b.y-b.t*Math.sin(a+b.p),q=e(x,1,z)-.0036*Math.sin(v*175+Math.sin(a*2+b.p)*1.5+a)-.003*Math.sin(a*5+b.p*3),i=mx(q+.008,0),j=mx(Math.abs(v)-b.h+.009,0);return hyp(i,j)-.009},lo:[-.28,b.y-.065,-.215],hi:[.28,b.y+.065,.215],s:.0158,bones:['hips'],w:()=>[[ID.hips,1]],nets:[bandNet(b)],c:b.c,pid:b.pid})}
  // the strap that carries the swords: over the right shoulder, across the chest
  putOn(.025,(x,y,z)=>mx(Math.abs((x-.0)*.79+(y-1.41)*-.61)-.0155,1.13-y,y-1.74,Math.abs(x)-.24),0x1d1a1a,16,[-.27,1.1,-.25],[.27,1.76,0]);
  putOn(.026,(x,y,z)=>mx(mn(Math.abs(x*.79+(y-1.41)*-.61),Math.abs(x*-.79+(y-1.41)*-.61))-.0155,1.13-y,y-1.72,Math.abs(x)-.24,-z),0x1d1a1a,16,[-.27,1.1,0],[.27,1.76,.25]);

  // a thin sheet of cloth: P(u,v) is its middle, 3 mm of cloth either side. It has real edges, so it reads as light
  const sheet=(P,nu,nv,out_,th=.003)=>res=>{const M=Math.max(2,Math.round(nu/Math.min(res,3))),V=Math.max(2,Math.round(nv/Math.min(res,3))),pos=[],nor=[],ao=[],idx=[],e=.004,W=M+1;for(const sd of[1,-1])for(let j=0;j<=V;j++)for(let i=0;i<=M;i++){const u=i/M,v=j/V,p=P(u,v),a=P(mn(1,u+e),v),b=P(mx(0,u-e),v),c=P(u,mn(1,v+e)),d=P(u,mx(0,v-e)),A_=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],B_=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[A_[1]*B_[2]-A_[2]*B_[1],A_[2]*B_[0]-A_[0]*B_[2],A_[0]*B_[1]-A_[1]*B_[0]];const l=hyp(...n)||1,o=out_(p),f=(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0?-1:1)*sd/l;n=n.map(q=>q*f);pos.push(p[0]+n[0]*th,p[1]+n[1]*th,p[2]+n[2]*th);nor.push(...n);ao.push(sd>0?1:.62)}
   const tri=(a,b,c)=>{const q=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],A_=q(a),B_=q(b),C_=q(c),u=B_.map((v,k)=>v-A_[k]),w=C_.map((v,k)=>v-A_[k]),d=(u[1]*w[2]-u[2]*w[1])*nor[a*3]+(u[2]*w[0]-u[0]*w[2])*nor[a*3+1]+(u[0]*w[1]-u[1]*w[0])*nor[a*3+2];d<0?idx.push(a,c,b):idx.push(a,b,c)},K_=W*(V+1);
   for(let s_=0;s_<2;s_++)for(let j=0;j<V;j++)for(let i=0;i<M;i++){const a=s_*K_+j*W+i;tri(a,a+1,a+W+1);tri(a,a+W+1,a+W)}
   const rim=(a,b)=>{idx.push(a,b,b+K_,a,b+K_,a+K_,b,a,b+K_,b+K_,a,a+K_)};for(let j=0;j<V;j++){rim(j*W,j*W+W);rim(j*W+M,j*W+W+M)}for(let i=0;i<M;i++)rim(V*W+i,V*W+i+1);return{pos,nor,ao,idx}};

  // ----- trousers: loose at the hip, tapering to the knee and gathered into the boots. Thin cloth: sharp narrow ridges with shallow slack between them, never rolls. The two legs hang differently -----
  const KN=.452,CX=y=>.146-.064*smooth((y-.6)/.45),PRS={1:[[.4,.086,.088],[.45,.092,.096],[.5,.109,.113],[.56,.116,.121],[.68,.122,.126],[.8,.127,.134],[.92,.12,.132],[1.02,.1,.115],[1.1,.09,.1]],'-1':[[.38,.084,.086],[.425,.097,.096],[.47,.113,.12],[.53,.113,.126],[.66,.118,.122],[.8,.125,.131],[.92,.12,.132],[1.02,.1,.115],[1.1,.09,.1]]},LT={1:tube(PRS[1],2.15),'-1':tube(PRS[-1],2.15)},
  // how far the outer side hangs out beyond that, after the user's drawing of 2027-01-01: a straight line from the hip to a low heavy corner just over the boot, then sharply back in. His right corner is lower and sharper, his left one higher and rounder
  OUT={1:[[.42,0,0],[.45,.055,0],[.478,.1,0],[.53,.098,0],[.6,.083,0],[.7,.058,0],[.8,.032,0],[.9,.01,0],[1.0,0,0]],'-1':[[.42,0,0],[.455,.035,0],[.5,.08,0],[.55,.1,0],[.61,.095,0],[.7,.068,0],[.8,.036,0],[.9,.01,0],[1.0,0,0]]},line=(R,y)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const a=R[i-1],b=R[i];return a[1]+(b[1]-a[1])*clamp((y-a[0])/(b[0]-a[0]),0,1)},
  legs=Object.fromEntries([1,-1].map(s=>[s,(x,y,z)=>{let X=s*x-CX(y);if(X>0){const w=lerp(PRS[s],y)[0];X*=w/(w+line(OUT[s],y))}return LT[s](X,y,z)}]));
  // ridge: a fold pulled tight. drape: the long ones run from hip to knee, across the leg one way on the right and the other way on the left (the paint uses the same sum)
  const ridge=t=>Math.pow(Math.abs(Math.cos(t)),5),drape=(a,y,L)=>{const hi=smooth((y-.84)/.14),lo=smooth((.57-y)/.1),kn=Math.exp(-Math.pow((y-(L?.535:.56))/.07,2));return L?.0135*(1-.6*hi)*ridge(1.5*a-5.2*y+.7*Math.sin(a+2.2))+.007*ridge(4.5*a+3.4*y+.8*Math.sin(a*2+y*6))*(1-.5*lo)+.0085*kn*ridge(25*y+1.5*Math.sin(a-.6)+1)+.0065*hi*ridge(7.5*a+.6)+.0075*lo*ridge(7*a+1.1)
   :.0145*(1-.6*hi)*ridge(2*a+6.1*y+.6*Math.sin(a+.5)+.9)+.006*ridge(5*a-4.1*y+.9*Math.sin(a*2-y*5+1))*(1-.5*lo)+.007*kn*ridge(29*y-1.7*Math.sin(a+.8))+.0065*hi*ridge(8*a)+.0075*lo*ridge(6.5*a+.3)};
  const sm=(a,b,k)=>{const h=mx(k-Math.abs(a-b),0)/k;return mx(a,b)+h*h*k*.25};
  // two legs, each a closed piece of its own that reaches a little past the middle: they part and meet without ever tearing open
  const pants=s=>{const T_=legs[s],L=s>0?0:1;return(x,y,z)=>{const a=T_(x,y,z),q=x*s>0?x:s*.0001,v=Math.abs(a)>.07?a:a-(drape(Math.atan2(Math.abs(q)-CX(y),-z),y,L)-.0035)*smooth((Math.abs(q)-.01)/.05),X=s*(x-s*CX(y)),rr=hyp(X,z),fl=KN-(L?.03:.016)*smooth((rr-.06)/.05)-.01*Math.sin(Math.atan2(X,z)+(L?1:-1.2));return sm(sm(sm(v,-.028-s*x,.03),fl-y,.03),y-1.075,.02)}};
  const pantsW=s=>(x,y,z)=>{const h=smooth((y-.82)/.22),S=s>0?'R':'L',O_=s>0?'L':'R',c=mx(clamp(.5+s*x/.17,0,1),smooth((.84-y)/.14)),k=smooth((.66-y)/.19)*(1-.25*smooth((hyp(x-s*CX(y),z)-.08)/.06));return four([[ID.hips,h],[ID['thigh'+S],(1-h)*c*(1-k)],[ID['shin'+S],(1-h)*c*k],[ID['thigh'+O_],(1-h)*(1-c)]])};
  // light cloth: the slack between hip and knee swings and ripples, the gathered end stays in the boot
  const LY=[.9,.72,.55],legNet=s=>({skirt:true,cols:8,ys:LY,w:pantsW(s),pad:.028,soft:[230,150],damp:4.2,fall:.6,stir:1.25,air:1,own:s>0?0:1,slack:.55,give:1.1,reach:.1,round_:.07,ring:(u,q)=>{const a=u*all,[w,d]=lerp(PRS[s],LY[q]);const S=Math.sin(a);return[s*CX(LY[q])+S*(w+(S*s>0?line(OUT[s],LY[q]):0)),LY[q],Math.cos(a)*d]},round:(x,y,z)=>turn(x-s*CX(y),z),down:()=>0}),LN={1:legNet(1),'-1':legNet(-1)};
  const legW=s=>(x,y,z)=>{const w=pantsW(s)(x,y,z);if(y>=LY[0]||y<=KN)return w;const d=LN[s],q=d.round(x,y,z)*8,c=Math.floor(q),u=q-c,v=y>LY[1]?(LY[0]-y)/(LY[0]-LY[1]):1+(LY[1]-y)/(LY[1]-LY[2]),R_=(k,m)=>[[d.start+k*8+c%8,(1-u)*m],[d.start+k*8+(c+1)%8,u*m]];if(v<=1)return four([...R_(1,v),...w.slice(0,2).map(e=>[e[0],e[1]*(1-v)])]);if(v<=2)return four([...R_(1,2-v),...R_(2,v-1)]);const k=clamp((y-KN)/(LY[2]-KN),0,1);return four([...R_(2,k),...w.slice(0,2).map(e=>[e[0],e[1]*(1-k)])])};
  for(const s of[1,-1])skin.push({f:pants(s),lo:[s>0?-.05:-.46,KN-.09,-.21],hi:[s>0?.46:.05,1.1,.21],s:.0165,bones:['hips'],w:legW(s),nets:[LN[s]],c:PT,pid:6});

  // ----- the coat's flaps: one over each hip, open in front, and a longer tail behind, slit from each other and each cut to a different length. One ring of points, slit where the cloth is, so every flap lifts and turns by itself -----
  const CA=[.14,.56,.98,1.38,1.56,2.24,2.94,3.16,3.92,4.72,4.92,5.34,5.72,6.04],FLAP=[{a0:.09,a1:1.43,c0:0,c1:3},{a0:1.5,a1:3.02,c0:4,c1:6},{a0:3.07,a1:4.79,c0:7,c1:9},{a0:4.86,a1:6.1,c0:10,c1:13}],hemY=a=>a<1.47?.735+.085*smooth((a-.09)/1.3):a<3.045?.66+.075*smooth((3.02-a)/1.5):a<4.82?.545+.12*smooth((a-3.07)/1.7):.69+.1*smooth((a-4.86)/1.2);
  const SK=[[.5,.385,.262],[.62,.362,.242],[.72,.332,.22],[.82,.29,.198],[.92,.24,.176],[1.04,.2,.147]],flapAt=(a,v)=>{const y=1.045-(1.045-hemY(a))*v,[w,d]=lerp(SK,y),S=Math.sin(a),C_=-Math.cos(a),q=1/Math.pow(Math.pow(Math.abs(S)/w,2.25)+Math.pow(Math.abs(C_)/d,2.25),1/2.25),f=1+v*(.055*ridge(a*3.5+.5+.5*Math.sin(a*2))-.02+.018*Math.sin(a*9+v*3));return[S*q*f,y,C_*q*f]};
  const COAT={skirt:true,cols:14,ys:[1.04,.87,.7],soft:[95,42],damp:2.8,fall:.5,stir:1.15,air:.9,slack:.72,give:1.04,pad:.04,reach:.27,round_:.25,nl:CA.map((_,i)=>FLAP.some(f=>f.c0===i)?i:i-1),nr:CA.map((_,i)=>FLAP.some(f=>f.c1===i)?i:i+1),w:(x,y)=>{const k=.45*smooth((1.0-y)/.3);return[[ID.hips,1-k],[ID[x>0?'thighR':'thighL'],k]].filter(e=>e[1]>.004)},ring:(u,q)=>flapAt(CA[Math.round(u*14)],q/2),round:()=>0,down:()=>0};
  for(const F of FLAP){const P=(u,v)=>flapAt(F.a0+(F.a1-F.a0)*u,v);skin.push({made:sheet(P,Math.round((F.a1-F.a0)*13),13,p=>[p[0],0,p[2]]),lo:[0,0,0],hi:[1,1,1],s:.02,bones:['hips'],w:(x,y,z)=>{let a=Math.atan2(x,-z);if(a<0)a+=all;if(a<F.a0-.5)a+=0;a=clamp(a,F.a0,F.a1);const v=clamp((1.045-y)/(1.045-hemY(a)),0,1)*1.9999,q=Math.floor(v),t=v-q;let c=F.c0;while(c<F.c1-1&&a>CA[c+1])c++;const u=clamp((a-CA[c])/(CA[c+1]-CA[c]),0,1),o=COAT.start;return four([[o+q*14+c,(1-u)*(1-t)],[o+q*14+c+1,u*(1-t)],[o+q*14+14+c,(1-u)*t],[o+q*14+15+c,u*t]])},nets:[COAT],c:0x3a3b45,pid:27})}

  // ----- the boots: one piece with the foot, close to the leg all the way to the top of the shin. Laced crosswise, a leather strap with a buckle under the knee and another above the ankle -----
  const SX=(k,y)=>k*(.14-.004*(y-.1)),SR=y=>.0545+.014*smooth((y-.17)/.16)-.0025*smooth((y-.36)/.08);
  for(const[s,k]of[['R',1],['L',-1]]){
   skin.push({f:(x,y,z)=>{const X=x-SX(k,y),a=Math.atan2(X,z),q=hyp(X*1.03,(z-.006*smooth((y-.2)/.12))*.97);return mx(q-SR(y)-.0022*Math.sin(y*92+Math.sin(a*2+k)*2.2+k)*(smooth((.27-y)/.06)+.35)-.0014*Math.sin(a*5+y*30),.09-y,y-.53)},lo:[k*.14-.1,.07,-.1],hi:[k*.14+.1,.55,.1],s:.0155,bones:['shin'+s,'foot'+s],soft:.028,c:0x24252b,pid:13});
   const bands=k>0?[[.418,.012,.05],[.212,.0105,-.04]]:[[.408,.012,-.03],[.232,.0105,.06]];
   skin.push({f:(x,y,z)=>{const X=x-SX(k,y),a=Math.atan2(X,z),q=hyp(X*1.03,(z-.006*smooth((y-.2)/.12))*.97);let d=9;for(const[c,h,t]of bands)d=mn(d,hyp(mx(Math.abs(y-c-t*.12*Math.sin(a))-h+.004,0),mx(Math.abs(q-SR(c)-.004)-.003,0))-.0045);return d},lo:[k*.14-.11,.17,-.11],hi:[k*.14+.11,.46,.11],s:.0118,bones:['shin'+s],c:0x131316,pid:16})}

  // ----- the hood's tail: a cape of cloth that falls from under the chin over the shoulders, longer at the back and on one side in front; its edge is free -----
  const SMX=(a,b,k)=>{const h=mx(k-Math.abs(a-b),0)/k;return mx(a,b)+h*h*k*.25};
  const yh=a=>1.672-(Math.abs(a)<1.57?.105:.19)*Math.pow(Math.abs(Math.cos(a)),1.6)-.075*Math.exp(-Math.pow((a-.6)/.34,2))-.02*smooth((Math.abs(a)-2.4)/.5)+.004*Math.sin(a*3+1),ang=(x,z)=>Math.atan2(x/1.25,-z+.006),capeF=(x,y,z)=>{const a=ang(x,z),h=yh(a),t=smooth((1.74-y)/(1.74-h)),c=coat(x,y,z);return Math.abs(c)>.1?c-.04:SMX(even(x,y,z)-.021-.006*t-.0085*(ridge(a*2.5+.6*Math.sin(a*2+.5)+(1.7-y)*9)-.3)*t,h-y,.024)};
  const roll=(x,y,z)=>{const a=Math.atan2(x,-z),r=hyp(x,z-.004);return hyp((r-.11)*.9,y-1.735+.02*Math.cos(a))-.029-.005*Math.sin(a*6+(y-1.74)*70+(r-.11)*50)};
  const edgeAt=(a,y)=>{const X=Math.sin(a)*1.25,Z=-Math.cos(a),l=hyp(X,Z);let r=.05;while(r<.27&&coat(X/l*r,y,Z/l*r+.006)<.024)r+=.006;return[X/l*r,y,Z/l*r+.006]},CY=[0,.5,1],capeNet={skirt:true,free:true,cols:9,ys:[1.7,1.6,1.5],w:(x,y,z)=>coatW(clamp(x,-.15,.15),y,z),soft:[330,230],damp:6,fall:.6,slack:.7,give:1.05,shell:true,reach:.07,round_:.05,ring:(u,r)=>{const a=u>.5?(u-1)*all:u*all;return edgeAt(a,1.7-mx(.09,1.7-yh(a))*CY[r])},round:(x,y,z)=>{const a=ang(x,z)/all;return a<0?a+1:a},down:(x,y,z)=>{const L=1.7-yh(ang(x,z));return y>=1.7?0:(1.7-y)/L*2*smooth((L-.04)/.08)*smooth((1.95-Math.abs(ang(x,z)))/.5)} /* behind, it is pinned to the jacket */};
  skin.push({f:(x,y,z)=>{const a=mx(capeF(x,y,z),y-1.745,Math.abs(x)-.2),b=roll(x,y,z),k=mx(.03-Math.abs(a-b),0)/.03;return mn(a,b)-k*k*.0075},lo:[-.3,1.4,-.27],hi:[.3,1.8,.27],s:.0165,bones:['chest','neck'],w:(x,y,z)=>{const q=mn(1,.15/mx(.001,Math.abs(x))),w=onCoat(x*q,y+Math.abs(x)*(1-q)*.3,z),k=smooth((y-1.71)/.05)*.45;return four([...w.map(e=>[e[0],e[1]*(1-k)]),[ID.neck,k]])},nets:[capeNet],c:HD_,pid:25});

  // ----- hood and mask in one, cut from the head itself, open only across the eyes; the cloth is gathered round the neck -----
  const head=U(.045,O([0,1.988,.006],[.15,.15,.155]),O([0,1.905,-.022],[.124,.098,.118]),O([0,1.862,-.068],[.07,.052,.064]),C([0,1.95,-.14],[0,1.932,-.155],.014,.019)),slot=(x,y)=>rnd2(x,y-1.979-.3*x*x,.106,.0335,.028),hood=(x,y,z)=>{const a=Math.atan2(x,-z+.02),low=smooth((1.9-y)/.08),d=head(x,y,z)-.0175,n=O([0,1.795,.012],[.112+.004*Math.sin(a*5),.075,.112])(x,y,z),k=clamp(.5+.5*(n-d)/.05,0,1),v=n+(d-n)*k-.05*k*(1-k),e=slot(x,y);
   return v-low*.0045*Math.sin(y*92+Math.sin(a*2)*1.9+a)-.0022*Math.sin(y*46+a*3)*smooth((z+.02)/.06)-(z<-.02?.0065*Math.exp(-Math.pow((e-.007)/.0062,2)):0)};
  skin.push({f:(x,y,z)=>{const a=hood(x,y,z),c=z<-.03?-slot(x,y):-1,k=mx(.014-Math.abs(a-c),0)/.014;return mx(a,c)+k*k*.0035},lo:[-.2,1.7,-.23],hi:[.2,2.18,.21],s:.0128,bones:['head','neck'],w:(x,y)=>{const k=smooth((1.86-DROP-y)/.07)*.6;return[[ID.head,1-k],[ID.neck,k]]},c:HD_,dy:DROP,pid:11,plain:(x,y,z)=>z<-.03&&slot(x,y)<.026});
  // the red bandana: folded flat, round the forehead, a little lower at the back where it is tied
  skin.push({f:(x,y,z)=>{const a=Math.atan2(x,-z),m=2.046-.16*(z+.13)-.0;return mx(hood(x,y,z)-.011-.0028*Math.sin((y-m)*210+Math.sin(a*3)*1.5),Math.abs(y-m)-.027+.006*smooth((z-.08)/.08))},lo:[-.21,1.94,-.22],hi:[.21,2.12,.22],s:.0118,bones:['head'],c:RED,dy:DROP,pid:12});

  // ----- hard and hanging pieces -----
  const SW=.66,sword=(s,z)=>{const d=[Math.sin(SW)*s,Math.cos(SW)],P=t=>[d[0]*t,.27+d[1]*t,z],rot=[0,0,-SW*s],cyl=(c,w,h,t0,t1,bend=0)=>ch({c,at:P((t0+t1)/2),rot,size:.16,far:true,geo:n=>{const g=new THREE.CylinderGeometry(1,1,t1-t0,n>7?12:7,bend?(n>7?9:4):1),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)+(t0+t1)/2;a.setX(i,a.getX(i)*w+bend*Math.pow(y-.2,2)*s);a.setZ(i,a.getZ(i)*h)}g.type='BufferGeometry';g.parameters=undefined;g.computeVertexNormals();return g}});
   return[T(18,cyl(0x0c0c10,.0235,.0165,-.50,.2,.07)),T(14,cyl(0x8a6a34,.0255,.0185,-.515,-.478,.07),cyl(0x8a6a34,.026,.0185,.176,.2),cyl(0x6f5630,.043,.034,.2,.209)),T(17,cyl(0x16161a,.0185,.0145,.209,.455)),T(14,cyl(0x8a6a34,.0195,.0155,.452,.472)),T(19,cyl(0x0a0a0c,.0285,.0215,.085,.125))]};
  const ribbon=(P,r,o)=>strand(o.c,P,[r*.8,r,r,r*.94,r*.5],{m:14,s:6,size:.3,flat:.13,keep:true,line:true,...o}),H=1.14+DROP,up=L=>L.map(([x,y,z])=>[x,y+H,z]),hw=()=>[[ID.hips,1]],cw=()=>[[ID.chest,1]];
  // the belt's knot, a little to his left, and two long flat ends, one longer than the other, cut slantwise. Each hangs on a string of points and folds like a ribbon
  const END=[{P:[[-.098,1.06,-.178],[-.118,.95,-.226],[-.138,.76,-.262],[-.15,.515,-.275]],w:.05,n:6,k:15,g:15,ph:1.1,cut:.05},{P:[[-.026,1.06,-.182],[.004,.95,-.228],[.024,.8,-.262],[.034,.625,-.275]],w:.046,n:5,k:19,g:15,ph:3.2,cut:-.045}];
  for(const E of END){E.net=rope(E.P,{n:E.n,far:.9,k:E.k,damp:2.2,g:E.g+9,a:.45,fr:5.5,ph:E.ph,w:()=>[[ID.hips,1]],pad:.055,face:[0,0,-1,.008]});const C_=new THREE.CatmullRomCurve3(E.P.map(p=>new THREE.Vector3(...p)));
   skin.push({made:sheet((u,v)=>{const p=C_.getPoint(mn(1,v*(1+E.cut*(u-.5)*2-Math.abs(E.cut)))),t=u*2-1,o=.55+.45*smooth(v/.16);return[p.x+t*E.w*o,p.y,p.z+.006*t*t-.005*Math.sin(v*11+E.ph+t*.8)*v-.004*(1-t*t)]},6,20,()=>[0,0,-1],.0035),lo:[0,0,0],hi:[1,1,1],s:.02,bones:['hips'],w:()=>[[ID.hips,1]],nets:[E.net],c:0x1c1c23,pid:26})}
  const KNOT=()=>[hp({...ball(0x15151b,.05,.036,.026,-.06,-.042,-.172),rot:[0,0,.1],size:.16,far:true}),hp({...ball(0x1f2026,.02,.044,.021,-.062,-.044,-.19),rot:[0,0,.14],size:.12,far:true})];
  // the boots' buckles, and the loose ends of their straps
  const BK=()=>[['R',1,.418,.2],['R',1,.212,-.1],['L',-1,.408,-.15],['L',-1,.232,.25]].flatMap(([s,k,y,a],i)=>{const q=SR(y)+.0125,X=SX(k,y)+k*Math.cos(a)*q,Z=Math.sin(a)*q,sh='shin'+s,w=()=>[[ID[sh],1]];
   const fr=(W_,H_,t,c)=>({c,at:[X,y-1.14,Z],on:sh,size:.14,far:true,rot:[0,k>0?Math.PI/2-a:-Math.PI/2+a,0],geo:()=>new THREE.BoxGeometry(W_,H_,t)});
   return[{...fr(.034,.031,.006,0x8f8f96),pid:14},{...fr(.022,.0185,.0085,0x0d0d10),pid:16},{...strand(0x17171b,[[X+k*.003,y-.008,Z+.022],[X+k*.012,y-.045,Z+.027],[X+k*.013,y-.07-.016*(i&1)-.01*(i>1),Z+.027]],[.0075,.008,.008,.0065],{n:3,far:.9,k:30,damp:1.6,g:17,a:.5,ph:i*1.9,w,pad:0,free:true,m:5,s:5,flat:.32,size:.16,keep:true,line:false}),pid:16}]});
  const body_=()=>[sword(1,.196),sword(-1,.236),
   // the knot and the two tails: long, light cloth that streams when he runs and falls when he stops
   T(12,hd({...ball(RED,.034,.027,.022,0,.868,.196),size:.14,far:true}),hd({...ball(RED,.027,.02,.016,.034,.874,.19),rot:[0,0,.5]}),hd({...ball(RED,.027,.02,.016,-.034,.862,.19),rot:[0,0,-.5]})),
   T(12,ribbon(up([[.006,.866,.205],[.035,.8,.262],[.062,.63,.3],[.085,.43,.312],[.1,.24,.318]]),.036,{c:RED,n:7,far:.95,k:15,damp:1.15,g:9.5,a:1.15,gf:1.3,fr:6.2,ph:.4,pad:.115,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]}),
    ribbon(up([[-.006,.862,.205],[-.04,.79,.258],[-.075,.64,.292],[-.1,.48,.302],[-.112,.345,.306]]),.034,{c:0xa00f18,n:6,far:.95,k:18,damp:1.25,g:10.5,a:1.05,gf:1.7,fr:7.1,ph:2.3,pad:.105,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]})),
   // the belt's knot on the left hip, a loop, and its two long ends, each with a bronze weight sewn into the tip
   T(26,...KNOT()),...BK(),
   // a cord from each scabbard, with a small weight of knotted silk
   T(19,...[1,-1].map(s=>strand(0x0b0b0e,[[s*.075,1.485,s>0?.222:.262],[s*.1,1.38,.274],[s*.085,1.25,.279]],[.0065,.0065,.015,.004],{n:3,far:.85,k:26,damp:1.6,g:17,a:.5,ph:s*2,w:cw,m:7,s:5,size:.2,keep:true,line:false})))];
  const TUCK='pid==1.0?.045*smoothstep(.0,.05,position.z)*smoothstep(1.36,1.42,position.y)*(1.-smoothstep(.2,.26,abs(position.x))):pid==13.0?.03+.09*smoothstep(.43,.48,position.y):pid==3.0?.045:pid==21.0?.03*(1.-smoothstep(.425,.45,(abs(position.x)-.245)*.62-(position.y-1.61)*.785)):pid==6.0?mix(.1*smoothstep(.56,.66,position.y),.05*smoothstep(.56,.68,position.y),smoothstep(-.05,.0,position.z)):pid==27.0&&position.z<0.?.03:0.0';
  const paint=HEADER.replace('//FX',`//FX
/*TOP*/float nRg(float t){float c=abs(cos(t));return c*c*c*c*c;}
float nDr(float a,float y,float L){float hi=smoothstep(.84,.98,y),lo=1.-smoothstep(.47,.57,y);
 if(L>.5){float q=(y-.535)/.07;return .0135*(1.-.6*hi)*nRg(1.5*a-5.2*y+.7*sin(a+2.2))+.007*nRg(4.5*a+3.4*y+.8*sin(a*2.+y*6.))*(1.-.5*lo)+.0085*exp(-q*q)*nRg(25.*y+1.5*sin(a-.6)+1.)+.0065*hi*nRg(7.5*a+.6)+.0075*lo*nRg(7.*a+1.1);}
 float q=(y-.56)/.07;return .0145*(1.-.6*hi)*nRg(2.*a+6.1*y+.6*sin(a+.5)+.9)+.006*nRg(5.*a-4.1*y+.9*sin(a*2.-y*5.+1.))*(1.-.5*lo)+.007*exp(-q*q)*nRg(29.*y-1.7*sin(a+.8))+.0065*hi*nRg(8.*a)+.0075*lo*nRg(6.5*a+.3);}
// cord wound crosswise round a limb: a angle, t along it. x: how dark, y: how light
vec2 nLace(float a,float t,float n){float u=a/6.28319*3.,p=min(abs(fract(u+t*n)-.5),abs(fract(u-t*n+.25)-.5));return vec2(smoothstep(.10,.05,p),smoothstep(.045,.0,p));}
/*END*/`)+`float vw=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));vec3 sheen=vec3(.05,.055,.07)*vw*vw;
  if(pid==1.0){b=fWool(b,210.);float tw=sin((vBind.x+vBind.y*1.6)*520.);b*=1.+.07*tw*fNear(600.);
   // inside the crossing: a fine net shirt
   float l1=((vBind.x-.083)*-.615+(Y-1.715)*.168)/.6375,l2=((vBind.x+.083)*-.615-(Y-1.715)*.168)/.6375;
   if(FR>.5&&!SL&&Y>1.42&&l1>.0&&l2<.0){vec2 q=vec2(vBind.x+Y,vBind.x-Y)*62.;vec2 g=abs(fract(q)-.5);b=mix(vec3(.03,.03,.036),vec3(.13,.13,.15),smoothstep(.40,.47,max(g.x,g.y))*fNear(90.)+.25*(1.-fNear(90.)));}
   else{float q=SL?0.:abs(sin(atan(vBind.x,vBind.z)*8.5+.8*sin(vBind.x*16.+(vBind.x<0.?2.:0.))+Y*3.5));if(!SL)b*=mix(1.,.55+.55*smoothstep(0.,.42,q),smoothstep(1.37,1.2,Y));}
   b+=sheen;}
  else if(pid==6.0){b=fWool(b,430.);
   // the same folds as the cloth, lit from his upper left: a light edge and a soft shadow beside each ridge, nothing in the slack between
   float L=vBind.x<0.?1.:0.,cx=.146-.064*smoothstep(.6,1.05,Y),a=atan(AX-cx,-vBind.z),k=smoothstep(.01,.06,AX),f=nDr(a,Y,L),e=nDr(a+.055,Y-.006,L);
   b*=.84+k*(f*24.+(f-e)*85.);b*=1.-.3*smoothstep(.5,.44,Y);float sm=abs(AX-cx-.006)+step(vBind.x*0.+AX,cx)*9.;if(sm<.0022&&vBind.z>-.05)b*=.7;b+=sheen*1.3;}
  else if(pid==10.0){b=fWool(b,420.);float l1=abs(((vBind.x-.083)*-.615+(Y-1.715)*.168)/.6375),l2=abs(((vBind.x+.083)*-.615-(Y-1.715)*.168)/.6375),e=min(abs(l1-.0255),abs(l2-.0255));b=mix(b,b*1.8+.02,.7*(1.-smoothstep(.0007,.0017,e))*step(.35,fract(Y*85.)));b+=sheen*1.4;}
  else if(pid==11.0){b=fWool(b,230.);float e=Y-1.9;b*=.92+.1*sin(Y*330.)*fNear(400.);
   // a turned and stitched hem round the opening, a seam down the middle of the crown, and a pressed fold where the mask is wound over the hood
   if(vBind.z<-.02){float hy=Y-${(1.979+DROP).toFixed(4)}-.3*vBind.x*vBind.x;vec2 q=abs(vec2(vBind.x,hy))-vec2(.078,.0055);float r=length(max(q,0.))+min(max(q.x,q.y),0.)-.028;b*=1.-.35*(1.-smoothstep(.0,.010,abs(r-.004)));b=mix(b,b*2.1+.02,.8*(1.-smoothstep(.0007,.0016,abs(r-.0125)))*step(.4,fract(atan(hy,vBind.x)*17.)));b*=1.-.3*(1.-smoothstep(.001,.003,abs(hy+.062+.35*vBind.x*vBind.x)));}
   if(Y>${(2.05+DROP).toFixed(3)})b*=1.-.4*(1.-smoothstep(.0008,.0022,abs(vBind.x)));b+=sheen;}
  else if(pid==12.0){b=fWool(b,240.);float an=atan(vBind.x,-vBind.z);b*=.86+.22*fn3(vec3(vBind.x*30.,Y*55.,vBind.z*30.));b*=.93+.1*sin((vBind.x+Y*2.)*420.)*fNear(480.);b+=vec3(.20,.03,.03)*vw*vw;}
  else if(pid==15.0){b=fWool(b,230.);b*=.84+.28*smoothstep(-.3,.6,sin(Y*205.+vBind.x*6.));b+=sheen*1.5;}
  // the belt: plain weave with a pressed crease, a small woven lattice, a ribbed cord weave; red thread along the edges
  else if(pid==23.0){vec2 q=vec2(atan(vBind.x,-vBind.z)*.2+vBind.x*.0,Y)*vec2(64.,64.);if(vBind.z<-.158&&Y<1.03)q=vec2(vBind.x,Y)*64.;vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y))-.5);float l=smoothstep(.36,.46,max(g.x,g.y));b=fHide(b,.3);b*=1.-.25*l*0.;if(Y>1.0&&vBind.z>-.168){float e=abs(abs(Y-1.108-(-.011)*sin(atan(vBind.x,-vBind.z)+1.9))-.024);b=mix(b,vec3(.52,.02,.035),.85*(1.-smoothstep(.0012,.0026,e))*step(.35,fract(atan(vBind.x,-vBind.z)*26.)));}b+=sheen*1.5;}
  else if(pid==24.0){b=fWool(b,420.);b*=.88+.2*smoothstep(-.3,.6,sin(Y*205.+vBind.x*6.));b+=sheen*1.4;}
  else if(pid==25.0){b=fWool(b,220.);float a=atan(vBind.x/1.25,-vBind.z+.006),q=a*2.5+.6*sin(a*2.+.5)+(1.7-Y)*9.,t=1.-smoothstep(1.62,1.72,Y);b*=1.+t*(.3*nRg(q)+.6*(nRg(q)-nRg(q+.28))-.08);b+=sheen*1.2;}
  else if(pid==21.0){b=fHide(b,.2);vec2 l=nLace(AP+SX,AT,8.);b*=1.-.5*l.x;b+=vec3(.045,.047,.055)*l.y;b+=sheen*1.4;}
  else if(pid==26.0){b=fWool(b,420.);if(Y<1.04){float c=vBind.x<mix(-.06,-.05,0.)?-.102-.01*(.95-Y):0.,tv=clamp((1.06-Y)/.54,0.,1.),t=vBind.x<-.058?vBind.x+.098+.052*pow(tv,.8):vBind.x+.026-.06*pow(tv,.6),e=abs(abs(t)-.04);b=mix(b,vec3(.52,.02,.035),.85*(1.-smoothstep(.0010,.0022,e))*step(.35,fract(Y*85.)));b*=1.-.25*smoothstep(.002,.0,abs(abs(t)-.0435));}b+=sheen*1.6;}
  else if(pid==27.0){b=fWool(b,420.);float a=atan(vBind.x,-vBind.z);if(a<0.)a+=6.28319;float h=a<1.47?.735+.085*smoothstep(.09,1.39,a):a<3.045?.66+.075*(1.-smoothstep(1.52,3.02,a)):a<4.82?.545+.12*smoothstep(3.07,4.77,a):.69+.1*smoothstep(4.86,6.06,a),d=Y-h;
   float f=nRg(a*3.5+.5+.5*sin(a*2.)),g=nRg((a+.07)*3.5+.5+.5*sin(a*2.+.14));b*=.95+.18*f+.55*(f-g)*smoothstep(1.04,.85,Y);b=mix(b,b*2.+.05,.8*(1.-smoothstep(.001,.0024,abs(d-.017)))*step(.35,fract(a*13.)));b*=1.-.3*(1.-smoothstep(.001,.003,abs(d-.021)));
   float s1=min(min(abs(a-.09),abs(a-1.43)),min(min(min(abs(a-1.5),abs(a-4.79)),min(abs(a-3.02),abs(a-3.07))),min(abs(a-4.86),abs(a-6.1))));b=mix(b,b*2.+.05,.7*(1.-smoothstep(.004,.010,abs(s1-.055)))*step(.35,fract(Y*85.)));b+=sheen*1.5;}
  else if(pid==22.0){b=fWool(b,260.);b*=1.05+.12*sin(Y*900.)*fNear(300.);b+=sheen*1.6;}
  else if(pid==16.0){b=fHide(b,.3);b+=sheen;}
  else if(pid==13.0){b=fHide(b,.25);float a=atan(vBind.x-SX*.139,vBind.z);vec2 l=nLace(a+SX*.4,Y,7.5);b*=1.-.55*l.x;b+=vec3(.085,.088,.1)*l.y*(.6+.4*step(.5,fract(Y*260.+a*9.)));b*=1.+.1*sin(Y*92.+sin(a*2.+SX)*2.2+SX);b+=sheen*1.5;}
  else if(pid==3.0){float u=pid==3.0?AT*15.5+AP*.16:Y*22.+atan(vBind.x-SX*.139,vBind.z)*.159;if(pid==3.0)b=vec3(.016,.016,.021);float f=fract(u);b=fWool(b,240.);b*=.62+.5*smoothstep(.0,.16,f)-.16*smoothstep(.7,1.,f);b*=.9+.2*fh(vec2(floor(u),3.));b+=sheen;}
  else if(pid==4.0){b=fWool(b,300.);b+=sheen*1.3;}
  else if(pid==17.0){float t=vBind.x*SX*${Math.sin(SW).toFixed(4)}+(Y-1.41)*${Math.cos(SW).toFixed(4)},x=(vBind.x*SX*${Math.cos(SW).toFixed(4)}-(Y-1.41)*${Math.sin(SW).toFixed(4)})/.0185;
   // silk wound crosswise over pale ray skin: a row of diamonds
   float k=fract(t*31.)-.5,d=abs(k)+abs(x)*.42;b=mix(vec3(.80,.74,.62)*(.82+.2*fh(floor(vec2(t,x*.02)*900.))),vec3(.045,.045,.055),smoothstep(.17,.215,d));b*=.8+.3*smoothstep(0.,.5,abs(k));b+=sheen;}
  else if(pid==18.0){vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal));b=vec3(.03,.03,.038)+vec3(.34,.37,.44)*smoothstep(.45,.8,r.y)*smoothstep(1.,.85,r.y)+vec3(.16,.05,.04)*smoothstep(.5,.9,-r.x)*.5;}
  else if(pid==14.0){b=fMetal(b,.9);}
  else if(pid==19.0){b*=.8+.5*step(.5,fract((Y*1.3+vBind.x)*80.));b+=sheen;}
  else if(pid==8.0){b=fHide(b,.25);float X=vBind.x-SX*.14;if(vBind.z<-.1&&abs(X+SX*.021)<.0042&&Y<.15)b*=.12;if(Y>.13&&vBind.z>-.05){float u=Y*34.;b*=.72+.4*smoothstep(0.,.2,fract(u));}
   float c=min(abs(X-(Y-.075)*.75-.004),abs(X+(Y-.075)*.75+.004));c=min(c,vBind.z>-.05?abs(Y-.112-.02*vBind.z):9.);if(Y>.05&&vBind.z>-.13)b=mix(b,vec3(.075,.077,.09)*(.75+.5*step(.5,fract((vBind.x+Y+vBind.z)*150.))),1.-smoothstep(.0042,.0056,c));b+=sheen;}
  else if(pid==9.0){b*=.8+.4*step(.5,fract(vBind.z*52.));}
  else if(pid==5.0){b=fSkin(b,0.);b=fFace(b,.35,0.,vec3(.2),0.);b*=.8+.2*smoothstep(1.89,1.9,Y)*smoothstep(1.948,1.935,Y);}if(pid!=12.0&&pid!=5.0&&pid!=14.0&&pid!=17.0&&pid!=18.0)b*=vec3(.68,.76,.80);`+FOOT;
  return{tag:-1,skin,wear:skin,slim:true,body:[...body_().flat(9),...BODY.face({skin:SKIN,iris:0x3a2415,brow:HAIR,lid:0xb07f5b,scowl:.2,mouth:null})],paint,longSleeve:{c:WR,pid:21,r:.042,off:0},tuck:TUCK,inkTuck:'pid==1.0?(position.z>.02&&abs(position.x)<.26?.1:.035):'+TUCK}}
 // yours once you have collected NEED fossils, whatever they are: about an hour and a quarter of play (a boss every 42 s in a real run, every third one drops). The account on the server counts them (ft); cfg.ninja only remembers it between visits
 const NEED=25,has=()=>!!cfg.ninja,sync=u=>{const y=!!(u&&(u.ft||0)>=NEED);if(y!==has()){cfg.ninja=y?1:0;saveCfg()}if(!y&&cfg.character==='ninja'){cfg.character='potsticker';saveCfg();if(typeof setCharacter==='function'&&typeof me!=='undefined')setCharacter()}};
 return{spec:()=>S||(S=make()),has,sync,NEED,HOW:`Collect ${NEED} fossils. Every third boss drops one.`,
  // the line that announces him, for the end screen
  won:`<div class="fosprize got"><img src="face-ninja.webp" alt=""><div><b>YOUNG NINJA UNLOCKED</b><span>${NEED} fossils collected. He is a new survivor, yours to keep.</span></div><button data-ros="ninja">WEAR HIM</button></div>`}})();
