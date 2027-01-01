// ---------- Young Ninja: the reward for collecting 25 fossils ----------
// Same build, face and baggy cut as Sky Shred, PJ and Pot. Everything black, in five different blacks: after the user's picture of 2027-01-01: a crossed jacket tucked in over the belt, sleeves that balloon to the elbow, a belt of three windings, pleated trousers that balloon over the knee, close-wrapped shins, split-toe shoes with straw cords, and a hood whose tail lies over the shoulders.
// What moves by itself, each on its own points with weight (body.js nets): each of the belt's three windings, its loop and its two weighted ends, both trouser balloons, both sleeves, the hood's tail, the two cords on the scabbards, and the long tails of the red bandana.
const NINJA=(()=>{let S=null;
 const JK=0x33343c,HD_=0x292a31,PT=0x383943,WR=0x26272e,TRIM=0x17181d,RED=0xa30f18,SKIN=0xd6a079,HAIR=0x17110e;
 function make(){const{cone:C,oval:O,join:U}=BODY.sdf,{smooth,clamp,ID}=BODY,{T,hd,ch,hp,layer,rnd2,strand,rope,hang,HEADER,FOOT}=BLOOK,{ball}=CHARS.kit,hyp=Math.hypot,mx=Math.max,mn=Math.min,DROP=BODY.HEAD_DROP,all=6.28319;
  const lerp=(R,y)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const a=R[i-1],b=R[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]},
   tube=(R,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(R,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))},turn=(a,b)=>{const v=Math.atan2(a,b)/all;return v<0?v+1:v};
  const skin=BODY.human({skin:SKIN,fore:WR,glove:0x131317,top:null,sleeve:.8,pants:null,pants_len:1,shoe:0x121216,sole:0x0a0a0c,boot:.23,shoeK:.94,jaw:.9,arm:.9,neck:1,hand:.97});
  for(const q of skin)if(q.pid===5)q.line=false; // all of it lies behind the mask
  for(const q of skin)if(q.pid===5&&!q.dy){const f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),1.6-y,hyp(x,z-.008)-.083)} // no more neck than the collar shows

  // ----- the jacket: crossed, tucked into the belt and blousing over it; sleeves that balloon to the elbow and are tied in below it -----
  const A=[.62,-.785],TIE=.432,WT=[[1.03,.162,.113],[1.16,.164,.113],[1.205,.17,.118],[1.262,.19,.134],[1.34,.19,.128],[1.48,.204,.121],[1.62,.206,.114],[1.8,.195,.114]],body=tube(WT,2.6);
  const core=(x,y,z)=>{const s=(y-(1.734-.4*Math.abs(x)-.42*mx(0,-z)-.14*mx(0,z)))*.957,d=body(x,y,z),h=clamp(.5+.5*(s-d)/.05,0,1);return d+(s-d)*h+.05*h*(1-h)};
  const arm=s=>{const p=(t,q=0)=>[s*(.245+A[0]*t-.785*q),1.61+A[1]*t-.62*q,0];return U(.05,O([s*.232,1.6,0],[.071,.064,.07]),C(p(.01),p(.26),.062,.077),C(p(.26),p(TIE),.077,.046))};
  const along=(x,y)=>(Math.abs(x)-.245)*A[0]+(y-1.61)*A[1],across=(x,y)=>(Math.abs(x)-.245)*.785+(y-1.61)*.62,fold=(x,y,z)=>{const t=along(x,y),s=smooth((Math.abs(x)-.27)/.08),q=Math.atan2(z,across(x,y)),L=x<0?1:0;
   // sleeves: long folds that gather into the tie, and slack rings under the arm. Body: gathers that rise out of the belt and die out on the chest
   return s*(.0095*(Math.abs(Math.sin(q*4.5+.7*Math.sin(q*2+L)+t*3))-.6)*smooth((t-.17)/.14)+.005*Math.sin(t*52+Math.sin(q)*1.6+L)*smooth((t-.02)/.08)*smooth((.3-t)/.1))+(1-s)*(.0125*(Math.abs(Math.sin(Math.atan2(x,z)*8.5+.8*Math.sin(x*16+L*2)+y*3.5))-.6)*smooth((1.4-y)/.14)*smooth((y-1.15)/.07)+.0042*Math.sin(y*30-x*26+z*12)*smooth((y-1.3)/.1))};
  const a1=arm(1),a2=arm(-1),pit=(x,y,z)=>{const a=core(x,y,z),b=x>0?a1(x,y,z):a2(x,y,z),k=.014+.066*smooth((y-1.43)/.1),h=mx(k-Math.abs(a-b),0)/k;return mn(a,b)-h*h*k*.25},raw=U(.055,pit,O([.085,1.505,-.07],[.086,.07,.056]),O([-.085,1.505,-.07],[.086,.07,.056]),O([.09,1.53,.054],[.09,.11,.06]),O([-.09,1.53,.054],[.09,.11,.06])),coat=(x,y,z)=>{const d=raw(x,y,z);return Math.abs(d)>.05?d:d-fold(x,y,z)},out=(x,y,z)=>smooth((core(x,y,z)-.002)/.095)*smooth((Math.abs(x)-.14)/.085); // the chest never goes with the arms
  const four=L=>{L=L.filter(q=>q[1]>.004).sort((p,q)=>q[1]-p[1]).slice(0,4);const m=L.reduce((a,e)=>a+e[1],0);return L.map(q=>[q[0],q[1]/m])};
  const coatW=(x,y,z)=>{const a=out(x,y,z),s=x>0?'R':'L',c=smooth((Math.abs(x)-.07)/.17)*smooth((y-1.44)/.14)*.55,t=smooth((1.5-y)/.35),h=smooth((1.2-y)/.16),b=(1-a)*(1-c),fo=smooth((along(x,y)-.28)/.12);
   return four([[ID['uarm'+s],a*(1-fo)],[ID['farm'+s],a*fo],[ID['clav'+s],(1-a)*c],[ID.chest,b*(1-t)],[ID.spine,b*t*(1-h*.7)],[ID.hips,b*t*h*.7]])};
  // the belly of each sleeve swings by itself: a ring of points at its widest, tied to the upper arm above and to the forearm below
  const T0=.07,T1=.25,CR=[.066,.08],cuffNet=s=>({skirt:true,free:true,cols:6,ys:[1.5,1.38],w:coatW,k:60,soft:[330,330],damp:7,fall:.9,slack:.6,give:1.08,reach:.062,round_:.055,ring:(u,r)=>{const a=u*all,t=r?T1:T0,q=CR[r]*Math.cos(a);return[s*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,CR[r]*Math.sin(a)]},round:(x,y,z)=>turn(z,across(x,y)),down:()=>0}),NS={1:cuffNet(1),'-1':cuffNet(-1)};
  const sleeveW=(x,y,z)=>{const w=coatW(x,y,z),t=along(x,y),k=(t<T1?smooth((t-T0)/(T1-T0)):smooth((TIE-.02-t)/(TIE-.02-T1)))*smooth((core(x,y,z)-.03)/.08);if(k<.01)return w;const d=NS[x>0?1:-1],q=d.round(x,y,z)*d.cols,c=Math.floor(q),u=q-c,o=d.start+d.cols;return four([[o+c%d.cols,(1-u)*k],[o+(c+1)%d.cols,u*k],...w.slice(0,2).map(e=>[e[0],e[1]*(1-k)])])};
  skin.push({f:(x,y,z)=>mx(coat(x,y,z),Math.abs(x)>.3?along(x,y)-TIE:-1,1.045-y,hyp(x,z-.008)<.083?y-1.66:-1),lo:[-.72,1.03,-.24],hi:[.72,1.8,.24],s:.0192,bones:['chest'],w:sleeveW,nets:[NS[1],NS[-1]],c:JK,pid:1});
  // the ties: a cord of cloth wound twice under each elbow, and a fitted cuff down to the wrist
  for(const s of[1,-1]){const S=s>0?'R':'L',p=(t,q=0,z=0)=>[s*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,z],fw=(x,y)=>{const k=smooth((along(x,y)-.3)/.08);return[[ID['farm'+S],k],[ID['uarm'+S],1-k]].filter(e=>e[1]>.004)};
   skin.push({f:(x,y,z)=>{const t=along(x,y),r=hyp(across(x,y),z),a=Math.atan2(z,across(x,y)),R=.0485-.02*(t-.42);return mx(r-R-.0022*Math.sin(t*70+Math.sin(a*2)*1.4)-.0016*Math.sin(a*7+t*30),.40-t,t-.652)},lo:[s>0?.46:-.72,1.06,-.09],hi:[s>0?.72:-.46,1.36,.09],s:.0165,bones:['farm'+S],w:fw,c:WR,pid:21});
   skin.push({f:(x,y,z)=>{const t=along(x,y),a=Math.atan2(z,across(x,y)),r=hyp(across(x,y),z),b=(c,w,R)=>hyp(mx(0,Math.abs(t-c-.004*Math.sin(a+1))-w),r-R)-.0115;return mn(b(.415,.005,.0505),b(.445,.004,.049),b(.626,.007,.045))},lo:[s>0?.46:-.72,1.06,-.1],hi:[s>0?.72:-.46,1.36,.1],s:.0128,bones:['farm'+S],w:fw,c:0x131318,pid:22})}
  const under=(x,y,z)=>{const a=Math.atan2(x/1.25,-z+.006);return y-(1.672-(Math.abs(a)<1.57?.105:.19)*Math.pow(Math.abs(Math.cos(a)),1.6)-.125*Math.exp(-Math.pow((a-.52)/.36,2))+.028)};
  // the crossed edge: wearer's left over right, down into the sash, and a stand-up collar round the back of the neck
  const ln=(x,y,s)=>{const ax=s*.083,ay=1.715,bx=-s*.085,by=1.1,dx=bx-ax,dy=by-ay,l=hyp(dx,dy);return((x-ax)*dy-(y-ay)*dx)/l};
  const edge=(x,y,z,s)=>mx(Math.abs(ln(x,y,s))-.021,z+.02,1.115-y,y-1.73);
  const even=(x,y,z)=>{const d=coat(x,y,z),e=.004;if(Math.abs(d)>.06)return d;const g=hyp(raw(x+e,y,z)-raw(x-e,y,z),raw(x,y+e,z)-raw(x,y-e,z),raw(x,y,z+e)-raw(x,y,z-e))/(2*e);return d/mx(.35,g)};
  // and it is carried by the very cloth it lies on: the weights are read at the nearest point of the coat
  const onCoat=(x,y,z)=>{const e=.004,a=(raw(x+e,y,z)-raw(x-e,y,z))/(2*e),b=(raw(x,y+e,z)-raw(x,y-e,z))/(2*e),c=(raw(x,y,z+e)-raw(x,y,z-e))/(2*e),q=coat(x,y,z)/(a*a+b*b+c*c||1);return coatW(x-a*q,y-b*q,z-c*q)};
  const putOn=(t,reg,c,pid,lo,hi,o={})=>skin.push({f:(x,y,z)=>{const r=mx(reg(x,y,z),under(x,y,z)+(z>0?.05:.018));if(r>.03)return r;const e=even(x,y,z);return mx(e-t,-.02-e,r)},lo,hi,s:.0135,bones:['chest'],w:onCoat,c,pid,worn:o.worn,line:o.line});
  putOn(.013,(x,y,z)=>mx(edge(x,y,z,1),ln(x,y,-1)+.004),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  putOn(.02,(x,y,z)=>edge(x,y,z,-1),TRIM,10,[-.14,1.06,-.24],[.14,1.76,0]);
  // ----- the belt: three lengths of cloth wound one over the other. Each is a ring of eight points of its own, hung from the middle of the waist: it lags, bounces and settles by itself, the lowest one heaviest -----
  const BAND=[{y:1.17,h:.031,w:.196,d:.142,k:3200,t:.008,p:.6,c:0x24252c,pid:15,wt:.45},{y:1.109,h:.034,w:.209,d:.155,k:2200,t:-.011,p:1.9,c:0x15151b,pid:23,wt:.65},{y:1.046,h:.033,w:.204,d:.15,k:1600,t:.012,p:-.5,c:0x2b2c34,pid:24,wt:.9}];
  const bandNet=b=>({skirt:true,free:true,cols:8,ys:[b.y,b.y],w:()=>[[ID.hips,b.wt],[ID.spine,1-b.wt]],soft:[b.k,b.k],damp:8,fall:.1,stir:1,air:1,reach:.055,round_:.055,ring:(u,r)=>{const a=u*all,q=r?1:.06;return[Math.sin(a)*b.w*q,b.y,-Math.cos(a)*b.d*q]},round:(x,y,z)=>turn(x/b.w,-z/b.d),down:()=>1});
  for(const b of BAND){const e=tube([[0,b.w,b.d],[9,b.w,b.d]],2.35);skin.push({f:(x,y,z)=>{const a=Math.atan2(x,-z),v=y-b.y-b.t*Math.sin(a+b.p),q=e(x,1,z)-.0036*Math.sin(v*175+Math.sin(a*2+b.p)*1.5+a)-.003*Math.sin(a*5+b.p*3),i=mx(q+.008,0),j=mx(Math.abs(v)-b.h+.009,0);return hyp(i,j)-.009},lo:[-.28,b.y-.065,-.215],hi:[.28,b.y+.065,.215],s:.0158,bones:['hips'],w:()=>[[ID.hips,1]],nets:[bandNet(b)],c:b.c,pid:b.pid})}
  // the strap that carries the swords: over the right shoulder, across the chest
  putOn(.025,(x,y,z)=>mx(Math.abs((x-.0)*.79+(y-1.41)*-.61)-.0155,1.13-y,y-1.74,Math.abs(x)-.24),0x1d1a1a,16,[-.27,1.1,-.25],[.27,1.76,0]);
  putOn(.026,(x,y,z)=>mx(mn(Math.abs(x*.79+(y-1.41)*-.61),Math.abs(x*-.79+(y-1.41)*-.61))-.0155,1.13-y,y-1.72,Math.abs(x)-.24,-z),0x1d1a1a,16,[-.27,1.1,0],[.27,1.76,.25]);

  // ----- trousers: deep pleats fall from the belt and open into a great balloon that overhangs the knee; from the top of the shin down he is wrapped tight -----
  const KN=.5,CX=y=>.178-.098*smooth((y-.6)/.45),PR=[[.42,.198,.2],[.5,.222,.22],[.58,.232,.228],[.68,.22,.214],[.8,.19,.184],[.92,.152,.145],[1.02,.106,.12],[1.1,.092,.1]],leg=s=>tube(PR,2.25,y=>s*CX(y)),pl=leg(1),pr=leg(-1);
  // the pleats: narrow sharp valleys, wide round backs, no two alike. `pleat` is 0 in a valley and 1 on a back (the paint uses the same sum)
  const PL=10,wide=(a,L)=>a+.22*Math.sin(a*2+L*1.9+.4)+.09*Math.sin(a*5+L*2.7),pleat=(x,y,z)=>{const L=x<0?1:0,a=Math.atan2(Math.abs(x)-CX(y),-z);return Math.abs(Math.sin(wide(a,L)*PL*.5+.75*Math.sin(y*4.2+a*1.3+L*2.4)*smooth((1-y)/.4)+L*.8))};
  const crease=(x,y,z)=>{const L=x<0?1:0,a=Math.atan2(Math.abs(x)-CX(y),-z),lo=smooth((.8-y)/.2),hi=smooth((y-.9)/.14),own=.72+.28*Math.sin(a*3+L*2+1);return((.033-.023*hi-.02*lo)*own*(pleat(x,y,z)-.66)+lo*(.0105*Math.sin(a*3.5+y*13+L*2.2+.8*Math.sin(a*2))+.0065*Math.sin(y*41+Math.sin(a*2+L)*2.4+a)*smooth((.68-y)/.08)))*smooth((Math.abs(x)-.015)/.07)};
  const sm=(a,b,k)=>{const h=mx(k-Math.abs(a-b),0)/k;return mx(a,b)+h*h*k*.25};
  // two legs, each a closed piece of its own that reaches a little past the middle: they part and meet without ever tearing open
  const pants=s=>{const tube_=s>0?pl:pr;return(x,y,z)=>{const a=tube_(x,y,z),v=Math.abs(a)>.07?a:a-crease(x*s>0?x:s*.0001,y,z),X=s*(x-s*CX(y)),rr=hyp(X,z),an=Math.atan2(X,z),fl=KN-.068*smooth((rr-.07)/.12)+.014*Math.sin(an*3+s)-.018*Math.sin(an)*smooth((rr-.1)/.1);return sm(sm(sm(v,-.028-s*x,.03),fl-y,.07),y-1.075,.02)}}; // the bottom is closed: it hangs lower at the rim than where it meets the shin
  const pantsW=s=>(x,y,z)=>{const h=smooth((y-.82)/.22),S=s>0?'R':'L',O_=s>0?'L':'R',c=mx(clamp(.5+s*x/.17,0,1),smooth((.84-y)/.14)),k=smooth((.68-y)/.24)*(1-.72*smooth((hyp(x-s*CX(y),z)-.09)/.09));return four([[ID.hips,h],[ID['thigh'+S],(1-h)*c*(1-k)],[ID['shin'+S],(1-h)*c*k],[ID['thigh'+O_],(1-h)*(1-c)]])};
  const LY=[.86,.69,.51],legNet=s=>({skirt:true,cols:9,ys:LY,w:pantsW(s),pad:.055,soft:[330,210],damp:6.5,fall:.9,stir:1,air:1,own:s>0?0:1,slack:.55,give:1.1,reach:.11,round_:.08,ring:(u,r)=>{const a=u*all,[w,d]=lerp(PR,LY[r]);return[s*CX(LY[r])+Math.sin(a)*w,LY[r],Math.cos(a)*d]},round:(x,y,z)=>turn(x-s*CX(y),z),down:(x,y)=>y>=LY[0]?0:y>LY[1]?(LY[0]-y)/(LY[0]-LY[1]):1+(LY[1]-y)/(LY[1]-LY[2])});
  for(const s of[1,-1])skin.push({f:pants(s),lo:[s>0?-.05:-.47,KN-.13,-.28],hi:[s>0?.47:.05,1.1,.28],s:.0192,bones:['hips'],w:pantsW(s),nets:[legNet(s)],c:PT,pid:6});
  // the shins: one close wrap from knee to shoe, pulled in by a tie under the knee and another above the ankle, its end flaring over the shoe
  for(const[s,k]of[['R',1],['L',-1]]){const cx=y=>k*(.14-.004*(y-.1)),R=y=>.057+.026*smooth((y-.15)/.3)-.006*smooth((y-.44)/.06)+.012*smooth((.155-y)/.05);
   skin.push({f:(x,y,z)=>{const X=x-cx(y),a=Math.atan2(X,z),r=hyp(X,z*.97);return mx(r-R(y)-.0036*Math.sin(a*6+Math.sin(y*16+k)*1.3)*smooth((y-.17)/.06)-.0026*Math.sin(y*78+Math.sin(a*2+k)*2)*(smooth((.25-y)/.07)+smooth((y-.38)/.06))-(y<.16?.005*Math.sin(a*9):0),.1-y,y-.56)},lo:[k*.14-.11,.08,-.11],hi:[k*.14+.11,.58,.11],s:.0165,bones:['shin'+s,'foot'+s],soft:.03,c:WR,pid:13});
   skin.push({f:(x,y,z)=>{const X=x-cx(y),a=Math.atan2(X,z),r=hyp(X,z*.97),b=(c,w,q)=>hyp(mx(0,Math.abs(y-c-.006*Math.sin(a+k))-w),r-R(c)-q)-.0125;return mn(b(.432,.008,.001),b(.4,.005,.001),b(.17,.008,0),b(.2,.004,0))},lo:[k*.14-.12,.14,-.12],hi:[k*.14+.12,.49,.12],s:.0135,bones:['shin'+s],c:0x131318,pid:22})}

  // ----- the hood's tail: a cape of cloth that falls from under the chin over the shoulders, longer at the back and on one side in front; its edge is free -----
  const SMX=(a,b,k)=>{const h=mx(k-Math.abs(a-b),0)/k;return mx(a,b)+h*h*k*.25};
  const yh=a=>1.672-(Math.abs(a)<1.57?.105:.19)*Math.pow(Math.abs(Math.cos(a)),1.6)-.125*Math.exp(-Math.pow((a-.52)/.36,2))-.02*smooth((Math.abs(a)-2.4)/.5)+.009*Math.sin(a*7+1),ang=(x,z)=>Math.atan2(x/1.25,-z+.006),capeF=(x,y,z)=>{const a=ang(x,z),h=yh(a),t=smooth((1.74-y)/(1.74-h)),c=coat(x,y,z);return Math.abs(c)>.1?c-.04:SMX(even(x,y,z)-.026-.011*t-.0165*(Math.abs(Math.sin(a*4.5+.8*Math.sin(a*2+.5)+(1.7-y)*2.5))-.45)*t,h-y,.024)};
  const roll=(x,y,z)=>{const a=Math.atan2(x,-z),r=hyp(x,z-.004);return hyp((r-.11)*.9,y-1.735+.02*Math.cos(a))-.029-.005*Math.sin(a*6+(y-1.74)*70+(r-.11)*50)};
  const edgeAt=(a,y)=>{const X=Math.sin(a)*1.25,Z=-Math.cos(a),l=hyp(X,Z);let r=.05;while(r<.27&&coat(X/l*r,y,Z/l*r+.006)<.024)r+=.006;return[X/l*r,y,Z/l*r+.006]},CY=[0,.5,1],capeNet={skirt:true,free:true,cols:9,ys:[1.7,1.6,1.5],w:(x,y,z)=>coatW(clamp(x,-.15,.15),y,z),soft:[330,230],damp:6,fall:.6,slack:.7,give:1.05,shell:true,reach:.07,round_:.05,ring:(u,r)=>{const a=u>.5?(u-1)*all:u*all;return edgeAt(a,1.7-mx(.09,1.7-yh(a))*CY[r])},round:(x,y,z)=>{const a=ang(x,z)/all;return a<0?a+1:a},down:(x,y,z)=>{const L=1.7-yh(ang(x,z));return y>=1.7?0:(1.7-y)/L*2*smooth((L-.04)/.08)}};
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
  const PA=[[-.108,1.06,-.176],[-.112,.93,-.228],[-.112,.74,-.285],[-.108,.56,-.302]],PB=[[-.136,1.06,-.166],[-.162,.95,-.22],[-.186,.8,-.272],[-.194,.66,-.29]],lie=(x,y)=>{const k=smooth((1.02-y)/.25)*.9;return k>.5?[[ID.thighL,k],[ID.hips,1-k]]:[[ID.hips,1-k],[ID.thighL,k]].filter(e=>e[1]>.004)}; // the ends lie on his left thigh and can swing off it, never into it
  const KNOT=()=>{const a=rope(PA,{n:5,far:.85,k:20,damp:1.5,g:22,a:.5,ph:1.1,w:lie,pad:.1,face:[0,0,-1,.006]}),b=rope(PB,{n:5,far:.85,k:25,damp:1.7,g:22,a:.5,ph:3,w:lie,pad:.1,face:[0,0,-1,.006]}),l=rope([[-.088,1.07,-.172],[-.045,1.0,-.2],[-.04,.95,-.21]],{n:3,far:.5,k:60,damp:2.4,g:16,a:.4,ph:2,w:hw,face:[0,0,-1,.01]});
   const end=(n,P,y,x,z)=>[strand(0x1b1b22,P,[.03,.034,.036,.037,.035],{net:n,m:13,s:8,flat:.2,size:.3,keep:true,line:true}),hang({...ball(0x6f5630,.0385,.017,.0115,x,y-1.14,z),size:.14,far:true,pid:14},n,true)];
   return[hp({...ball(0x17171d,.042,.036,.03,-.116,-.068,-.172),size:.14,far:true}),hp({...ball(0x101014,.022,.04,.024,-.12,-.07,-.192),size:.1,far:true}),strand(0x1c1c23,[[-.098,1.075,-.181],[-.048,1.03,-.202],[-.036,.965,-.212]],[.022,.03,.026,.012],{net:l,m:8,s:7,flat:.34,size:.2,keep:true,line:true}),
    ...end(a,PA,.545,-.108,-.303),...end(b,PB,.645,-.194,-.291)]};
  const body_=()=>[sword(1,.196),sword(-1,.236),
   // the knot and the two tails: long, light cloth that streams when he runs and falls when he stops
   T(12,hd({...ball(RED,.034,.027,.022,0,.868,.196),size:.14,far:true}),hd({...ball(RED,.027,.02,.016,.034,.874,.19),rot:[0,0,.5]}),hd({...ball(RED,.027,.02,.016,-.034,.862,.19),rot:[0,0,-.5]})),
   T(12,ribbon(up([[.006,.866,.205],[.035,.8,.262],[.062,.63,.3],[.085,.43,.312],[.1,.24,.318]]),.036,{c:RED,n:7,far:.95,k:15,damp:1.15,g:9.5,a:1.15,gf:1.3,fr:6.2,ph:.4,pad:.115,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]}),
    ribbon(up([[-.006,.862,.205],[-.04,.79,.258],[-.075,.64,.292],[-.1,.48,.302],[-.112,.345,.306]]),.034,{c:0xa00f18,n:6,far:.95,k:18,damp:1.25,g:10.5,a:1.05,gf:1.7,fr:7.1,ph:2.3,pad:.105,face:[0,0,1,.05],skull:[0,1.95+DROP,.012,.15,.19,.165]})),
   // the belt's knot on the left hip, a loop, and its two long ends, each with a bronze weight sewn into the tip
   T(23,...KNOT()),
   // a cord from each scabbard, with a small weight of knotted silk
   T(19,...[1,-1].map(s=>strand(0x0b0b0e,[[s*.075,1.485,s>0?.222:.262],[s*.1,1.38,.274],[s*.085,1.25,.279]],[.0065,.0065,.015,.004],{n:3,far:.85,k:26,damp:1.6,g:17,a:.5,ph:s*2,w:cw,m:7,s:5,size:.2,keep:true,line:false})))];
  const paint=HEADER+`float vw=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));vec3 sheen=vec3(.05,.055,.07)*vw*vw;
  if(pid==1.0){b=fWool(b,210.);float tw=sin((vBind.x+vBind.y*1.6)*520.);b*=1.+.07*tw*fNear(600.);
   // inside the crossing: a fine net shirt
   float l1=((vBind.x-.083)*-.615+(Y-1.715)*.168)/.6375,l2=((vBind.x+.083)*-.615-(Y-1.715)*.168)/.6375;
   if(FR>.5&&!SL&&Y>1.42&&l1>.0&&l2<.0){vec2 q=vec2(vBind.x+Y,vBind.x-Y)*62.;vec2 g=abs(fract(q)-.5);b=mix(vec3(.03,.03,.036),vec3(.13,.13,.15),smoothstep(.40,.47,max(g.x,g.y))*fNear(90.)+.25*(1.-fNear(90.)));}
   else{float q=SL?0.:abs(sin(atan(vBind.x,vBind.z)*8.5+.8*sin(vBind.x*16.+(vBind.x<0.?2.:0.))+Y*3.5));if(!SL)b*=mix(1.,.55+.55*smoothstep(0.,.42,q),smoothstep(1.37,1.2,Y));}
   b+=sheen;}
  else if(pid==6.0){b=fWool(b,190.);float tw=sin((vBind.x-vBind.y*1.5)*480.);b*=1.+.06*tw*fNear(560.);
   // the same pleats as the cloth: dark in the valleys, pressed light along the backs
   float L=vBind.x<0.?1.:0.,cx=.178-.098*smoothstep(.6,1.05,Y),a=atan(AX-cx,-vBind.z),wa=a+.22*sin(a*2.+L*1.9+.4)+.09*sin(a*5.+L*2.7),q=abs(sin(wa*5.+.75*sin(Y*4.2+a*1.3+L*2.4)*smoothstep(0.,1.,(1.-Y)/.4)+L*.8)),k=smoothstep(.015,.085,AX)*mix(.45,1.,smoothstep(.6,.82,Y));
   b*=mix(1.,.42+.66*smoothstep(0.,.42,q),k);b+=vec3(.022,.024,.03)*smoothstep(.93,1.,q)*k;b*=1.-.4*smoothstep(.52,.43,Y);b+=sheen*1.3;}
  else if(pid==10.0){b=fWool(b,260.);b*=.9+.2*step(.5,fract((vBind.x*.9+Y)*55.));b+=sheen*1.4;}
  else if(pid==11.0){b=fWool(b,230.);float e=Y-1.9;b*=.92+.1*sin(Y*330.)*fNear(400.);
   // a turned and stitched hem round the opening, a seam down the middle of the crown, and a pressed fold where the mask is wound over the hood
   if(vBind.z<-.02){float hy=Y-${(1.979+DROP).toFixed(4)}-.3*vBind.x*vBind.x;vec2 q=abs(vec2(vBind.x,hy))-vec2(.078,.0055);float r=length(max(q,0.))+min(max(q.x,q.y),0.)-.028;b*=1.-.35*(1.-smoothstep(.0,.010,abs(r-.004)));b=mix(b,b*2.1+.02,.8*(1.-smoothstep(.0007,.0016,abs(r-.0125)))*step(.4,fract(atan(hy,vBind.x)*17.)));b*=1.-.3*(1.-smoothstep(.001,.003,abs(hy+.062+.35*vBind.x*vBind.x)));}
   if(Y>${(2.05+DROP).toFixed(3)})b*=1.-.4*(1.-smoothstep(.0008,.0022,abs(vBind.x)));b+=sheen;}
  else if(pid==12.0){b=fWool(b,240.);float an=atan(vBind.x,-vBind.z);b*=.86+.22*fn3(vec3(vBind.x*30.,Y*55.,vBind.z*30.));b*=.93+.1*sin((vBind.x+Y*2.)*420.)*fNear(480.);b+=vec3(.20,.03,.03)*vw*vw;}
  else if(pid==15.0){b=fWool(b,230.);b*=.84+.28*smoothstep(-.3,.6,sin(Y*205.+vBind.x*6.));b+=sheen*1.5;}
  // the belt: plain weave with a pressed crease, a small woven lattice, a ribbed cord weave; red thread along the edges
  else if(pid==23.0){vec2 q=vec2(atan(vBind.x,-vBind.z)*.2+vBind.x*.0,Y)*vec2(64.,64.);if(vBind.z<-.158&&Y<1.03)q=vec2(vBind.x,Y)*64.;vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y))-.5);float l=smoothstep(.36,.46,max(g.x,g.y));b=fWool(b,230.);b+=vec3(.05,.05,.06)*l*(.25+.75*fNear(70.));if(Y>1.0&&vBind.z>-.168){float e=abs(abs(Y-1.108-(-.011)*sin(atan(vBind.x,-vBind.z)+1.9))-.024);b=mix(b,vec3(.52,.02,.035),.85*(1.-smoothstep(.0012,.0026,e))*step(.35,fract(atan(vBind.x,-vBind.z)*26.)));}b+=sheen*1.5;}
  else if(pid==24.0){b=fWool(b,230.);b*=.62+.55*abs(sin(Y*300.));b*=.9+.2*step(.5,fract(atan(vBind.x,-vBind.z)*34.));b+=sheen*1.5;}
  else if(pid==25.0){b=fWool(b,220.);float a=atan(vBind.x/1.25,-vBind.z+.006),q=abs(sin(a*4.5+.8*sin(a*2.+.5)+(1.7-Y)*2.5));b*=mix(1.,.5+.6*smoothstep(0.,.45,q),smoothstep(1.72,1.62,Y));b+=sheen*1.2;}
  else if(pid==21.0){b=fWool(b,240.);b*=.86+.2*sin(AT*70.);b+=sheen;}
  else if(pid==22.0){b=fWool(b,260.);b*=1.05+.12*sin(Y*900.)*fNear(300.);b+=sheen*1.6;}
  else if(pid==16.0){b=fHide(b,.3);b+=sheen;}
  else if(pid==13.0){b=fWool(b,240.);float a=atan(vBind.x-SX*.139,vBind.z);b*=.8+.3*smoothstep(-.9,.6,sin(a*6.+sin(Y*16.+SX)*1.3));if(abs(a-SX*1.45)<.03&&Y<.42&&Y>.2)b*=.45;b+=sheen;}
  else if(pid==3.0){float u=pid==3.0?AT*15.5+AP*.16:Y*22.+atan(vBind.x-SX*.139,vBind.z)*.159;if(pid==3.0)b=vec3(.016,.016,.021);float f=fract(u);b=fWool(b,240.);b*=.62+.5*smoothstep(.0,.16,f)-.16*smoothstep(.7,1.,f);b*=.9+.2*fh(vec2(floor(u),3.));b+=sheen;}
  else if(pid==4.0){b=fWool(b,300.);b+=sheen*1.3;}
  else if(pid==17.0){float t=vBind.x*SX*${Math.sin(SW).toFixed(4)}+(Y-1.41)*${Math.cos(SW).toFixed(4)},x=(vBind.x*SX*${Math.cos(SW).toFixed(4)}-(Y-1.41)*${Math.sin(SW).toFixed(4)})/.0185;
   // silk wound crosswise over pale ray skin: a row of diamonds
   float k=fract(t*31.)-.5,d=abs(k)+abs(x)*.42;b=mix(vec3(.80,.74,.62)*(.82+.2*fh(floor(vec2(t,x*.02)*900.))),vec3(.045,.045,.055),smoothstep(.17,.215,d));b*=.8+.3*smoothstep(0.,.5,abs(k));b+=sheen;}
  else if(pid==18.0){vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal));b=vec3(.03,.03,.038)+vec3(.34,.37,.44)*smoothstep(.45,.8,r.y)*smoothstep(1.,.85,r.y)+vec3(.16,.05,.04)*smoothstep(.5,.9,-r.x)*.5;}
  else if(pid==14.0){b=fMetal(b,.9);}
  else if(pid==19.0){b*=.8+.5*step(.5,fract((Y*1.3+vBind.x)*80.));b+=sheen;}
  else if(pid==8.0){b=fWool(b,220.);float X=vBind.x-SX*.14;if(vBind.z<-.1&&abs(X+SX*.021)<.0042&&Y<.15)b*=.12;if(Y>.13&&vBind.z>-.05){float u=Y*34.;b*=.72+.4*smoothstep(0.,.2,fract(u));}
   float c=min(abs(X-(Y-.075)*.75-.004),abs(X+(Y-.075)*.75+.004));c=min(c,vBind.z>-.05?abs(Y-.112-.02*vBind.z):9.);if(Y>.05&&vBind.z>-.13)b=mix(b,vec3(.42,.34,.20)*(.75+.5*step(.5,fract((vBind.x+Y+vBind.z)*150.))),1.-smoothstep(.0042,.0056,c));b+=sheen;}
  else if(pid==9.0){b*=.8+.4*step(.5,fract(vBind.z*52.));}
  else if(pid==5.0){b=fSkin(b,0.);b=fFace(b,.35,0.,vec3(.2),0.);b*=.8+.2*smoothstep(1.89,1.9,Y)*smoothstep(1.948,1.935,Y);}if(pid!=12.0&&pid!=5.0&&pid!=14.0&&pid!=17.0&&pid!=18.0)b*=vec3(.68,.76,.80);`+FOOT;
  return{tag:-1,skin,wear:skin,slim:true,body:[...body_().flat(9),...BODY.face({skin:SKIN,iris:0x3a2415,brow:HAIR,lid:0xb07f5b,scowl:.2,mouth:null})],paint,tuck:'(pid==13.0||pid==3.0)?.03:0.0'}}
 // yours once you have collected NEED fossils, whatever they are: about an hour and a quarter of play (a boss every 42 s in a real run, every third one drops). The account on the server counts them (ft); cfg.ninja only remembers it between visits
 const NEED=25,has=()=>!!cfg.ninja,sync=u=>{const y=!!(u&&(u.ft||0)>=NEED);if(y!==has()){cfg.ninja=y?1:0;saveCfg()}if(!y&&cfg.character==='ninja'){cfg.character='potsticker';saveCfg();if(typeof setCharacter==='function'&&typeof me!=='undefined')setCharacter()}};
 return{spec:()=>S||(S=make()),has,sync,NEED,HOW:`Collect ${NEED} fossils. Every third boss drops one.`,
  // the line that announces him, for the end screen
  won:`<div class="fosprize got"><img src="face-ninja.webp" alt=""><div><b>YOUNG NINJA UNLOCKED</b><span>${NEED} fossils collected. He is a new survivor, yours to keep.</span></div><button data-ros="ninja">WEAR HIM</button></div>`}})();
