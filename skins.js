// ---------- the three playable characters: Potsticker (ghillie), No Robo (iron war bot), Dune Nomad ----------
// Each is a smooth body (body.js) wearing its own gear.
// the eight wave bosses as playable skins, in boss order. Same model as the boss (BM.spec), at a player's height. Unlocked in solo Boss Battle on Hardcore (bossbattle.js)
const BOSS_SKINS=['johnny','doug','phylis','niner','eugene','expell','shaman','bandit'],hasBossSkin=id=>!!(cfg.bossSkins&&cfg.bossSkins[id]);
const SKINS=(()=>{
const{ball,box,cone,lathe,ring,limb,build,gunGeo,gunMat}=CHARS.kit;
const{sheet,strap,drape,paint}=BODY;let seed=3;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const glow=new THREE.MeshBasicMaterial({vertexColors:true});
// a box, ball or limb turned any way we like
const rbox=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>box(c,w,h,d,x,y,z,[rx,ry,rz]);
const leaf=(c,x,y,z,rx,ry,rz,s=1)=>({c,at:[x,y,z],rot:[rx,ry,rz],size:1,line:false,scale:[.03*s,.09*s,.01],geo:()=>new THREE.OctahedronGeometry(1,0)});
const stud=(c,x,y,z,r=.014)=>ball(c,r,r,r,x,y,z);
const cyl=(c,r0,r1,h,x,y,z,rot)=>lathe(c,[[.001,-h/2],[r0,-h/2],[r1,h/2],[.001,h/2]],x,y,z,1,rot);
const tube=(c,pts,r)=>pts.slice(1).map((p,i)=>limb(c,pts[i],p,r,r));
const torusV=(c,r,t,x,y,z,rot=[0,0,0])=>({c,at:[x,y,z],rot,size:r,geo:n=>new THREE.TorusGeometry(r,t,6,n+4)});

const potsticker=(()=>{
const SKIN=0xb97a52,HAIR=0x20150f,BOOT=0x3a281a,SOLE=0x17120e,LEATHER=0x5a3a22,BRASS=0xd8a63c,STEEL=0x9a9ea0,TAG=0x2f9d98,BLK=0x141214;
const beard=0x2c2216,face=()=>[box(beard,.15,.03,.03,0,.776,-.135),ball(beard,.1,.06,.085,0,.725,-.055),box(beard,.035,.08,.06,-.1,.755,-.075),box(beard,.035,.08,.06,.1,.755,-.075)];
const belt=()=>[ring(LEATHER,.21,.034,0,-.05,0,.68),box(BRASS,.08,.06,.025,0,-.05,-.175)];
const boot=(o,wrap)=>[...[-.3,-.36,-.42].map(y=>box(0xb89a66,.085,.013,.014,0,y,-.088)),ring(wrap,.094,.015,0,-.24,0)];
const pantLeg=(c,pocket,o,r=.14)=>[box(pocket,.07,.17,.15,o*(r-.02),-.26,0),box(0x59683a,.08,.035,.16,o*(r-.016),-.17,0),stud(BRASS,o*(r+.026),-.175,0)];
// B — Ghillie Stalker: leaf cloak and hood, vine wraps
const POTSTICKER={tag:0x2f9d98,base:{skin:SKIN,top:0x49552c,glove:0x2a2a18,pants:0x434f28,shoe:BOOT,sole:SOLE,wide:1.08,loose:.034,arm:1.1,leg:1.06,iris:0x2c3a1a,brow:HAIR,scowl:.26},
 thigh:o=>[...pantLeg(0x49552c,0x3a4422,o,.135),...tube(0x6a8a2a,[[.14,-.02,-.02],[.02,-.14,-.14],[-.13,-.24,-.02],[0,-.34,.13],[.12,-.42,.02]],.012),...Array.from({length:14},(_,i)=>{const a=rnd()*6.28;return leaf([0x4f7a24,0x6f9430,0x34581c][i%3],Math.cos(a)*.14,-.05-rnd()*.3,Math.sin(a)*.14,.3,-a,(rnd()-.5)*1.2,.9)})],
 shin:o=>[ball(0x4a5a28,.1,.11,.08,0,-.02,-.08),...[-.08,-.15,-.22,-.29].map(y=>ring(0x7a6a42,.1,.014,0,y,0)),...boot(o,0x6a8a2a),...Array.from({length:7},(_,i)=>leaf(0x4f7a24,(rnd()-.5)*.18,.02-rnd()*.08,-.13,-.3,0,(rnd()-.5),.75))],
 body:()=>{const p=[...belt(),strap(LEATHER,[[-.2,.55],[-.12,.4],[0,.2],[.13,.0]],.05),
   box(0x6a5a34,.11,.15,.08,-.2,-.09,-.1),box(0x6a5a34,.11,.15,.08,.2,-.09,-.1),box(0x4c5428,.14,.16,.07,-.09,.2,-.225),box(0x4c5428,.14,.16,.07,.09,.2,-.225),
   cyl(0x39401f,.05,.05,.15,.27,.0,.12),cyl(BRASS,.02,.02,.03,.27,.09,.12),
   torusV(TAG,.105,.036,0,.65,0,[Math.PI/2,0,0]),
   // hood
   ball(0x46542a,.19,.15,.19,0,.925,.035),ball(0x46542a,.185,.2,.1,0,.82,.115),ball(0x46542a,.06,.14,.11,-.155,.8,.02),ball(0x46542a,.06,.14,.11,.155,.8,.02),...Array.from({length:9},(_,i)=>leaf(i%2?0x54802a:0x34581c,(i-4)*.032,.965,-.14,-1.1,0,(i-4)*.2,.6)),
   // cloak
   drape(0x3f4a24,[[.56,.17,.8],[.5,.25,.76],[.36,.29,.76],[.12,.315,.78],[-.14,.345,.8],[-.4,.38,.82]],3.14-1.5,3.14+1.5,{fold:9,torn:.02,cols:20,net:[5,[.36,.17,-.02,-.21,-.4]]})];
  const G=[0x54802a,0x76a034,0x34581c,0x8a8a30,0x45701f];
  for(let i=0;i<150;i++){const a=(rnd()-.5)*3.0,y=.52-rnd()*.9,r=.27+(.56-y)*.115,q=.79/Math.hypot(Math.sin(a)*.79,Math.cos(a));p.push({...leaf(G[i%5],Math.sin(a)*r*q,y,Math.cos(a)*r*q,.25+rnd()*.5,a,(rnd()-.5)*1.4,.8+rnd()*.6),sway:0})}
  for(let i=0;i<60;i++){const s=i%2?1:-1;p.push(leaf(G[i%5],s*(.24+rnd()*.17),.48+rnd()*.13,(rnd()-.55)*.32,(rnd()-.5)*1.6,rnd()*6,s*(.6+rnd()*.8),.85))}
  for(let i=0;i<44;i++){const a=rnd()*6.28,u=rnd()*.9;if(Math.cos(a)<-.55&&u<.55){continue}p.push(leaf(G[i%5],Math.sin(a)*.18*Math.sin(.4+u),.9+Math.cos(.4+u*1.3)*.13,.035+Math.cos(a)*.19*Math.sin(.4+u),.6,a,(rnd()-.5)*1.5,.7))}
  return p},
 skin:()=>[...face(),...[-1,1].flatMap(s=>[paint(0x2f5a1e,[[s*.05,.8],[s*.115,.83]],.03),paint(0x141a0c,[[s*.045,.775],[s*.11,.795]],.014)]),paint(0x3f6a22,[[-.05,.905],[.05,.905]],.026)],
 arm:(a,e,h)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[...[.25,.45,.65].map(t=>torusV(0x6a8a2a,.07-t*.016,.011,...f(e,h,t),[1.2,0,.5])),...Array.from({length:18},(_,i)=>{const q=f(a,e,rnd());return leaf([0x54802a,0x76a034,0x34581c][i%3],q[0]+(rnd()-.5)*.16,q[1]+(rnd()-.3)*.12,(rnd()-.5)*.18,rnd()*2,rnd()*6,rnd()*2,.8)})]}};
return POTSTICKER})();
const norobo={slung:.49}; // his body is built by roboSpec
// ---------- No Robo: a war machine. Bevelled armour bolted to real joints: every part rides one bone whole, so nothing on him ever bends like skin ----------
const ROBO=(()=>{const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 // flat faces with their own normals, joined by thin bevels that carry the light round the edge. `F` is a list of loops of points; `J` joins them
 const solid=(pos,nor,quads)=>{const idx=[],P=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]),N=i=>V(nor[i*3],nor[i*3+1],nor[i*3+2]),T=(a,b,c)=>{const A=P(a),n=P(b).sub(A).cross(P(c).sub(A));if(n.lengthSq()<1e-14)return;if(n.dot(N(a).add(N(b)).add(N(c)))<0)idx.push(a,c,b);else idx.push(a,b,c)};for(const q of quads){T(q[0],q[1],q[2]);if(q.length>3)T(q[0],q[2],q[3])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g};
 // a block: w,h,d, how much its top and bottom shrink [x,z], how far the top leans [x,z], bevel
 const block=(w,h,d,o={})=>()=>{const t=o.top||[1,1],u=o.bot||[1,1],l=o.lean||[0,0],e=Math.min(o.r||.018,Math.min(w,h,d)*.34),H=[w/2,h/2,d/2],pos=[],nor=[],q=[],at={},S=[-1,1];
  const warp=p=>{const k=p[1]/h+.5,sx=u[0]+(t[0]-u[0])*k,sz=u[1]+(t[1]-u[1])*k;return[p[0]*sx+l[0]*k,p[1],p[2]*sz+l[1]*k]};
  for(let a=0;a<3;a++)for(const s of S){const b=(a+1)%3,c=(a+2)%3,v=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],k=[0,0,0];p[a]=s*H[a];p[b]=i*(H[b]-e);p[c]=j*(H[c]-e);k[a]=s;k[b]=i;k[c]=j;at[a+':'+k]=pos.length/3+v.length;v.push(V(...warp(p)))}
   const n=v[2].clone().sub(v[0]).cross(v[3].clone().sub(v[1])).normalize(),f=V(0,0,0);f.setComponent(a,s);if(n.dot(f)<0)n.negate();for(const p of v){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z)}const m=pos.length/3-4;q.push([m,m+1,m+2,m+3])}
  const K=(a,k)=>at[a+':'+k];for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,k=(s,i,j)=>{const z=[0,0,0];z[a]=s;z[b]=i;z[c]=j;return z};for(const s of S)for(const i of S)q.push([K(a,k(s,i,-1)),K(a,k(s,i,1)),K(b,k(s,i,1)),K(b,k(s,i,-1))])}
  for(const x of S)for(const y of S)for(const z of S)q.push([K(0,[x,y,z]),K(1,[x,y,z]),K(2,[x,y,z])]);return solid(pos,nor,q)};
 // a turned part: [radius,height] from the bottom of the axis to the top, crisp steps
 const lathe_=(pr,e=.007)=>n=>{const N=n>8?20:n>5?12:8,pos=[],nor=[],q=[],R=[];for(let i=0;i<pr.length-1;i++){const[a,b]=[pr[i],pr[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(e,l*.35)/l,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;
   for(const[t,cut]of[[a[0]<1e-4?0:k],[b[0]<1e-4?1:1-k]].map(v=>[v[0]])){R.push(pos.length/3);const rr=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;for(let j=0;j<N;j++){const s=j/N*6.28319;pos.push(Math.cos(s)*rr,y,Math.sin(s)*rr);nor.push(Math.cos(s)*nx,ny,Math.sin(s)*nx)}}}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++)q.push([R[i]+j,R[i]+(j+1)%N,R[i+1]+(j+1)%N,R[i+1]+j]);return solid(pos,nor,q)};
 const orb=(r,sy=1)=>n=>new THREE.SphereGeometry(r,n>8?18:n>5?12:8,n>8?12:8).scale(1,sy,1);
 return{block,lathe:lathe_,orb}})();
function roboSpec(){const{block:B,lathe:L,orb:O}=ROBO,{cone:C,join:U}=BODY.sdf,J=BODY.J,hyp=Math.hypot,STEEL=0x687382,PLATE=0x3d4553,DARK=0x1a1d24,BRIGHT=0xa3adbc,BRONZE=0x9a6c3a,RUST=0x7c4628,BLUE=0x3f86f0,AMBER=0xffa12a,X90=[0,0,Math.PI/2],Z90=[Math.PI/2,0,0];
 // shine by part: 1 steel, 2 dark plate, 4 bright steel, 6 bronze; 3 is rubber and shadow
 const PID={[STEEL]:1,[PLATE]:2,[BRIGHT]:4,[BRONZE]:6,[RUST]:7,[DARK]:3},out=[];
 const put=(on,c,geo,at,size,rot,o={})=>out.push({on,c,geo,at:[at[0],at[1]-1.14,at[2]],rot,size,pid:PID[c]||0,...o});
 const bolt=(on,x,y,z,rot=Z90,r=.013)=>put(on,BRIGHT,L([[0,-.006],[r,-.006],[r*.8,.007],[0,.007]],.003),[x,y,z],r*2,rot,{line:false});
 // ----- head: one hard helmet, visor sunk under a brow, grille below -----
 const H='head';
 put(H,STEEL,B(.325,.23,.305,{top:[.97,.97],bot:[.9,.94],r:.026}),[0,1.95,.004],.33);
 put(H,PLATE,B(.365,.07,.35,{top:[.8,.8],r:.02}),[0,2.092,.002],.36);
 put(H,PLATE,B(.335,.034,.07,{bot:[.96,.7],r:.012}),[0,2.043,-.152],.33);
 put(H,DARK,B(.292,.08,.03,{r:.012}),[0,1.985,-.146],.29,[0,0,0],{line:false});
 put(H,PLATE,B(.27,.095,.12,{bot:[.8,.8],r:.018}),[0,1.866,-.108],.27);
 put(H,DARK,B(.212,.062,.02,{r:.006}),[0,1.872,-.166],.21,[0,0,0],{line:false});
 for(const x of[-.08,-.04,0,.04,.08])put(H,BRIGHT,B(.017,.066,.022,{r:.006}),[x,1.872,-.176],.06,[0,0,0],{far:true,line:false});
 for(const s of[-1,1]){put(H,BRIGHT,L([[0,-.036],[.074,-.036],[.074,.004],[.052,.016],[.052,.036],[0,.036]]),[s*.186,1.968,.012],.15,[0,0,-s*Math.PI/2]);put(H,DARK,L([[0,-.006],[.03,-.006],[.03,.008],[0,.008]],.003),[s*.224,1.968,.012],.06,[0,0,-s*Math.PI/2],{line:false});
  put(H,PLATE,B(.022,.05,.12,{r:.008}),[s*.166,1.875,.02],.12)}
 put(H,BRONZE,B(.042,.105,.235,{top:[.7,.62],lean:[0,.05],r:.012}),[0,2.158,.005],.23);
 put(H,DARK,L([[0,-.02],[.02,-.02],[.02,.02],[.007,.03],[.0045,.2],[0,.2]],.003),[.176,2.13,.09],.2);put(H,AMBER,O(.012),[.176,2.335,.09],.06,undefined,{glow:1,line:false});
 put(H,DARK,B(.2,.1,.02,{r:.008}),[0,1.95,.156],.2,[0,0,0],{line:false});for(const y of[1.925,1.95,1.975])put(H,PLATE,B(.17,.012,.02,{r:.004}),[0,y,.166],.17,[.3,0,0],{line:false});
 put(H,AMBER,B(.236,.026,.012,{r:.005}),[0,1.985,-.163],.24,[0,0,0],{glow:1,pid:24,line:false,far:true});
 // ----- neck: rubber bellows -----
 put('neck',DARK,L([[0,1.62],[.09,1.62],[.09,1.655],[.072,1.665],[.09,1.675],[.09,1.705],[.072,1.715],[.088,1.725],[.088,1.75],[.07,1.76],[.084,1.77],[.084,1.8],[0,1.8]].map(([r,y])=>[r,y-1.71]),.005),[0,1.71,.004],.2);
 // ----- chest -----
 const K='chest';
 put(K,PLATE,B(.5,.35,.29,{bot:[.72,.82],top:[.94,.86],r:.03}),[0,1.525,.004],.5);
 put(K,STEEL,B(.33,.05,.25,{top:[.8,.8],r:.014}),[0,1.7,.004],.33);
 for(const s of[-1,1]){put(K,STEEL,B(.222,.2,.055,{bot:[.84,.8],top:[.97,.8],r:.016}),[s*.123,1.588,-.158],.24,[-.05,s*-.16,0]);
  for(const[x,y]of[[.045,1.662],[.2,1.662],[.055,1.512],[.186,1.512]])bolt(K,s*x,y,-.187+x*.17-(y<1.6?-.004:0));
  put(K,DARK,B(.04,.13,.16,{r:.01}),[s*.226,1.5,.005],.16,[0,0,s*-.16]);for(const y of[1.465,1.5,1.535])put(K,STEEL,B(.026,.016,.14,{r:.005}),[s*(.243+(y-1.5)*.16),y,.005],.14,[0,0,0],{line:false})}
 put(K,DARK,B(.032,.22,.03,{r:.008}),[0,1.58,-.158],.22,[0,0,0],{line:false});
 put(K,PLATE,B(.262,.105,.05,{bot:[.82,1],r:.014}),[0,1.415,-.136],.26);put(K,DARK,B(.2,.062,.02,{r:.006}),[0,1.417,-.158],.2,[0,0,0],{line:false});
 for(const x of[-.075,-.045,-.015,.015,.045,.075])put(K,BRIGHT,B(.013,.066,.02,{r:.004}),[x,1.417,-.166],.06,[0,0,0],{line:false});
 put(K,BRIGHT,L([[0,-.012],[.034,-.012],[.034,.01],[0,.01]],.004),[-.128,1.578,-.19],.07,[-Math.PI/2-.05,0,-.16]);put(K,AMBER,L([[0,-.004],[.021,-.004],[.021,.006],[0,.006]],.002),[-.13,1.578,-.2],.06,[-Math.PI/2-.05,0,-.16],{glow:1,line:false,far:true,pid:25});
 // painted-on tally: a hundred years of kills, struck on the other plate
 for(let i=0;i<4;i++)put(K,BRIGHT,B(.009,.062,.006,{r:.002}),[.088+i*.022,1.585,-.1865+(.088+i*.022)*.055],.05,[0,-.16,0],{line:false});put(K,BRIGHT,B(.095,.009,.006,{r:.002}),[.121,1.585,-.183],.09,[0,-.16,.5],{line:false});
 // ----- back: pack, vents, twin stacks -----
 put(K,PLATE,B(.42,.4,.17,{top:[.9,.75],bot:[.86,.8],r:.028}),[0,1.5,.215],.42);
 put(K,DARK,B(.24,.2,.02,{r:.01}),[0,1.45,.297],.24,[-.0,0,0],{line:false});for(const y of[1.385,1.43,1.475,1.52])put(K,STEEL,B(.225,.02,.034,{r:.007}),[0,y,.303],.22,[-.5,0,0],{line:false});
 put(K,STEEL,B(.36,.055,.12,{r:.014}),[0,1.665,.255],.36);
 for(const s of[-1,1]){put(K,STEEL,L([[0,-.24],[.05,-.24],[.062,-.22],[.062,.2],[0,.2]]),[s*.152,1.79,.29],.44);put(K,RUST,L([[0,-.02],[.069,-.02],[.069,.02],[0,.02]],.005),[s*.152,1.755,.29],.14);
  put(K,DARK,L([[0,-.03],[.074,-.03],[.074,.03],[.056,.03],[.05,.016],[0,.016]],.006),[s*.152,2.012,.29],.15);put(K,0xff6a14,L([[0,-.004],[.048,-.004],[.048,.004],[0,.004]],.002),[s*.152,2.03,.29],.1,undefined,{glow:1,line:false,pid:25});
  for(const y of[1.85,1.89,1.93])put(K,DARK,B(.05,.014,.02,{r:.004}),[s*.152,y,.346],.05,[0,0,0],{line:false});
  bolt(K,s*.15,1.36,.296);bolt(K,s*.165,1.6,.29);
  for(const q of tube(DARK,[[s*.19,.22,.25],[s*.245,.1,.19],[s*.2,.02,.08]],.024))out.push({...q,on:'spine',pid:3})}
 // ----- waist: rubber bellows down to an armoured pelvis -----
 put('spine',DARK,L([[0,0],[.128,0],[.14,.012],[.14,.03],[.12,.042],[.14,.054],[.14,.074],[.12,.086],[.14,.098],[.14,.118],[.12,.13],[.138,.142],[.138,.17],[0,.17]].map(([r,y])=>[r,y-.085]),.006),[0,1.27,.004],.28);
 const P='hips';
 put(P,PLATE,B(.32,.15,.225,{bot:[.56,.72],top:[.98,.96],r:.024}),[0,1.075,.004],.32);
 put(P,STEEL,B(.335,.05,.25,{r:.014}),[0,1.162,.004],.33);put(P,BRONZE,B(.085,.06,.03,{r:.01}),[0,1.162,-.127],.09);
 put(P,STEEL,B(.17,.15,.045,{bot:[.7,.8],r:.014}),[0,1.045,.128],.17,[.12,0,0]);
 for(const s of[-1,1]){put(P,BRIGHT,L([[0,-.045],[.068,-.045],[.068,.02],[.046,.034],[.046,.044],[0,.044]]),[s*.172,1.07,.004],.14,[0,0,-s*Math.PI/2]);bolt(P,s*.125,1.162,-.126)}
 // ----- legs -----
 for(const[S,s]of[['R',1],['L',-1]]){const T='thigh'+S,N='shin'+S,F='foot'+S,A_=s>0?STEEL:PLATE,B_=s>0?PLATE:STEEL,X=s*.138;
  put(T,DARK,L([[0,-.2],[.06,-.2],[.072,.2],[0,.2]]),[s*.133,.8,0],.4);
  put(T,A_,B(.2,.31,.235,{top:[.94,.92],bot:[.86,.86],r:.026}),[X,.845,-.002],.31);
  put(T,B_,B(.034,.21,.15,{top:[1,.86],bot:[1,.8],r:.012}),[X+s*.105,.85,0],.21,[0,0,s*.02]);bolt(T,X+s*.124,.92,0,[0,0,-s*Math.PI/2]);bolt(T,X+s*.12,.78,0,[0,0,-s*Math.PI/2]);
  put(T,B_,B(.13,.2,.024,{bot:[.8,1],r:.009}),[X,.855,-.119],.2,[.03,0,0]);for(const[x,y]of[[-.045,.93],[.045,.93],[-.036,.785],[.036,.785]])bolt(T,X+x,y,-.133);
  put(T,DARK,B(.184,.028,.215,{r:.008}),[X,.683,-.002],.2);
  // knee: a drum hinge with a cap over it
  put(N,BRIGHT,L([[0,-.092],[.05,-.092],[.05,-.076],[.074,-.066],[.074,.066],[.05,.076],[.05,.092],[0,.092]]),[s*.135,.55,0],.18,X90);
  put(N,s>0?BRONZE:PLATE,B(.148,.135,.052,{top:[.78,.8],bot:[.84,.8],r:.016}),[s*.135,.562,-.093],.15,[.06,0,0]);bolt(N,s*.135,.565,-.122);
  // shin: flared greave with a front plate, a calf housing and a working piston down the outside
  put(N,DARK,L([[0,-.06],[.05,-.06],[.056,.06],[0,.06]]),[s*.136,.49,0],.12);
  put(N,B_,B(.245,.33,.27,{top:[.66,.62],r:.028}),[s*.139,.31,.008],.33);
  put(N,A_,B(.13,.27,.03,{top:[.74,1],r:.011}),[s*.138,.312,-.107],.27,[.153,0,0]);for(const y of[.215,.41])bolt(N,s*.138,y,-.146+(y-.215)*.1545);
  put(N,DARK,B(.252,.03,.278,{r:.01}),[s*.139,.158,.008],.27);
  const p0=[s*.236,.505,.03],p1=[s*.277,.2,.03];for(const q of[limb(DARK,p0,[s*.255,.36,.03],.024,.024),limb(BRIGHT,[s*.254,.37,.03],p1,.0125,.0125)])out.push({...q,on:N,at:[q.at[0],q.at[1]-1.14,q.at[2]],pid:q.c===DARK?3:4,size:.2});put(N,BRIGHT,O(.03),p0,.08);put(N,BRIGHT,O(.024),p1,.08);
  // foot: ankle ball, armoured upper, bright toe cap, a thick treaded sole
  const f=s*.142;put(F,DARK,O(.066),[s*.14,.125,.01],.13);
  put(F,A_,B(.182,.1,.3,{top:[.78,.66],lean:[0,.03],r:.022}),[f,.098,-.035],.3);
  put(F,BRIGHT,B(.186,.066,.1,{top:[.84,.6],lean:[0,.022],r:.018}),[f,.078,-.192],.19);
  put(F,DARK,B(.202,.046,.392,{bot:[.96,.97],r:.012}),[f,.027,-.046],.39);for(const z of[-.2,-.13,-.06,.01,.08])put(F,PLATE,B(.21,.018,.028,{r:.005}),[f,.02,z],.2,[0,0,0],{line:false})}
 // ----- arms -----
 const mid=BODY.sdf.mid;for(const[S,s]of[['R',1],['L',-1]]){const a=J['uarm'+S],e=J['farm'+S],h=J['hand'+S],t=J['tip'+S],A_=s>0?PLATE:STEEL,B_=s>0?STEEL:PLATE,rz=[0,0,s*.6686],U_='uarm'+S,W='farm'+S,side=(p,d,z=0)=>[p[0]+s*.785*d,p[1]+.62*d,p[2]+z],c=mid;
  put(U_,BRIGHT,O(.078),a,.16);put(U_,DARK,L([[0,-.15],[.046,-.15],[.052,.15],[0,.15]]),c(a,e,.55),.3,rz);
  put(U_,B_,B(.142,.17,.15,{bot:[.84,.86],r:.02}),c(a,e,.56),.17,rz);put(U_,DARK,B(.128,.022,.138,{r:.007}),c(a,e,.83),.14,rz);
  // elbow drum, then the forearm housing
  put(W,BRIGHT,L([[0,-.066],[.036,-.066],[.036,-.054],[.054,-.046],[.054,.046],[.036,.054],[.036,.066],[0,.066]]),e,.13,Z90);
  put(W,A_,B(.142,.22,.148,{bot:[.76,.78],top:[.9,.9],r:.02}),c(e,h,.52),.22,rz);
  put(W,B_,B(.022,.15,.09,{bot:[1,.8],r:.008}),side(c(e,h,.5),.067),.15,[0,0,s*.6686-s*.09]);for(const k of[.36,.62])bolt(W,...side(c(e,h,k),.084-(k-.36)*.06),[0,0,s*(.6686-Math.PI/2-.09)],.011);
  put('hand'+S,BRONZE,B(.112,.03,.118,{r:.009}),c(e,h,.93),.13,rz);
  put('hand'+S,PLATE,B(.02,.075,.07,{r:.008}),side(c(h,t,.3),.05),.08,[0,0,s*.6686]);}
 // ----- shoulders: a spiked dome on the left, layered bronze plate on the right -----
 {const c='clavL',z=[0,0,.42];put(c,STEEL,L([[0,-.05],[.13,-.05],[.152,-.03],[.15,.02],[.128,.075],[.086,.115],[.036,.134],[0,.134]],.02),[-.318,1.675,0],.3,z);put(c,PLATE,L([[0,-.02],[.162,-.02],[.162,.016],[0,.016]],.006),[-.306,1.634,0],.32,z);
  for(const[u,w]of[[-.5,0],[.02,-.52],[.02,.52]]){const q=new THREE.Vector3(Math.sin(u),Math.cos(u)*Math.cos(w),Math.sin(w)).normalize(),m=new THREE.Vector3(-.318,1.675,0).add(q.clone().multiplyScalar(.122).applyAxisAngle(new THREE.Vector3(0,0,1),.42));const d=q.clone().applyAxisAngle(new THREE.Vector3(0,0,1),.42),E_=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d));put(c,BRIGHT,L([[0,-.01],[.026,-.01],[.024,.012],[.0015,.085],[0,.085]],.003),m.toArray(),.1,[E_.x,E_.y,E_.z])}
  const k='clavR',y=[0,0,-.3];put(k,PLATE,B(.22,.045,.27,{r:.013}),[.35,1.63,0],.27,[0,0,-.42]);put(k,BRONZE,B(.24,.095,.3,{top:[.8,.82],r:.024}),[.322,1.7,0],.3,y);put(k,BRONZE,B(.05,.05,.24,{top:[.6,.9],r:.012}),[.25,1.755,0],.24,y);
  for(const z of[-.115,.115])for(const x of[.27,.39])bolt(k,x,1.748-(x-.322)*.31+.002,z*.88,[0,0,-.3],.014)}
 // ----- hands, scarf and cloth are the only soft shapes on him -----
 const skin=BODY.human({skin:DARK,top:null,sleeve:0,pants:null,pants_len:1,head:false,glove:0x363d4a,hand:1.06}).filter(q=>q.pid===4).map(q=>({...q,pid:26}));
 const wrap=(x,y,z)=>{const a=Math.atan2(x,z),q=hyp(x,z*1.04)-.122-.006*Math.sin(a*3+1),v=y-1.758-.014*Math.cos(a)+.006*Math.sin(a*2);return hyp(q,v*.86)-.04-.0055*Math.sin(v*150+a*3)};
 skin.push({f:wrap,lo:[-.19,1.69,-.19],hi:[.19,1.83,.19],s:.0135,bones:['neck'],c:BLUE,pid:8});
 const cl=(x,y,z)=>Math.max(Math.abs(z+.155+.012*Math.sin(x*42+y*9)*Math.min(1,(1.13-y)*5))-.0145,Math.abs(x-.002)-.066-.02*(1.12-y),y-1.135,.66+.028*Math.abs(Math.sin(x*48+.6))-y);
 skin.push({f:cl,lo:[-.1,.65,-.19],hi:[.1,1.14,-.115],s:.0128,bones:['hips'],w:()=>[[BODY.ID.hips,1]],nets:[{strip:[0,-.155],ys:[1.1,.94,.8,.67],pad:.085}],c:BLUE,pid:9});
 const paint=`//GLOSS //METAL
 if(pid==24.0){float x=vBind.x/.118,s=sin(uT*1.7);diffuseColor.rgb*=.72+.75*exp(-pow((x-s*.8)/.3,2.));}
 else if(pid==26.0){if(abs(fract((vBind.z+.0525)/.026)-.5)>.42)diffuseColor.rgb*=.5;}
 else if(pid==25.0)diffuseColor.rgb*=.8+.2*sin(uT*5.+vBind.x*20.)*sin(uT*3.1);
 else if(pid==9.0){if(vBind.y<.735&&vBind.y>.718||abs(abs(vBind.x-.002)-.056-.02*(1.12-vBind.y))<.003)diffuseColor.rgb*=.62;if(!gl_FrontFacing)diffuseColor.rgb*=.7;}
 else if(pid==1.0||pid==2.0||pid==6.0){vec3 q=vBind*vec3(1.,.35,1.);float n=sin(q.x*61.+sin(q.y*47.)*2.)*sin(q.z*57.+q.y*31.)*.5+.5;diffuseColor.rgb*=.93+.1*n;}`;
 return{tag:BLUE,skin,body:out,paint}}
const nomad=(()=>{
const DARK=0x302c2a,STEEL=0x8c847a,SAND=0xd0b282,TAN=0xa88654,RUST=0x9a4e22,BONE=0xded0ae,CLOTH=0x8a6e48,BLUE=0x3f86f0,EYE=0x6fd8ff,AMBER=0xffa12a;
const rivets=(c,pts,r=.012)=>pts.map(([x,y,z])=>stud(c,x,y,z,r));
const hipBlock=c=>[box(c,.34,.14,.22,0,-.07,0),cyl(STEEL,.07,.07,.42,0,-.1,0,[0,0,1.5708])];
const spine=(n=6)=>Array.from({length:n},(_,i)=>[cyl(STEEL,.055,.055,.04,0,i*.06,.02),cyl(DARK,.035,.035,.03,0,i*.06+.033,.02)]).flat();
const piston=(a,b,r=.022)=>{const m=a.map((x,i)=>x+(b[i]-x)*.55);return[limb(DARK,a,m,r*1.5,r*1.5),limb(0xc8c4bc,m,b,r*.75,r*.75),ball(STEEL,r*1.7,r*1.7,r*1.7,...a),ball(STEEL,r*1.4,r*1.4,r*1.4,...b)]};
// ---- Wild Side dreadlocks (concept): each lock is a few tapered pieces from the scalp to shoulder length, all riding the head
const SHELL_DARK=0x0b0605,HAIR_DARK=0x1c130e,HAIR_TIP=0x7a5a34,GOLD=0xd8a63c,WRAP=0x9a4e22;
const dread=(c,pts,r0,r1,extra={})=>pts.slice(1).map((p,i)=>({...limb(c,pts[i],p,r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*(i+1)/(pts.length-1)),on:'head',...extra}));
const hair=V=>{let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647,out=[],cx=0,cy=.865,cz=.012,HR=.118;
 const root=(az,el)=>[cx+Math.sin(az)*Math.cos(el)*HR,cy+Math.sin(el)*HR*1.02,cz+Math.cos(az)*Math.cos(el)*HR*.95]; // az 0 = back of head (+z), PI = face
 const lock=(az,el,len,r,opt={})=>{const p0=root(az,el),dir=[Math.sin(az),0,Math.cos(az)],n=5,pts=[p0],hang=opt.hang||0;let y=p0[1],o=0;
  for(let i=1;i<=n;i++){const t=i/n;o=opt.out!==undefined?opt.out:.07;pts.push([p0[0]+dir[0]*o*(1-Math.pow(1-t,2))*1.4+(R()-.5)*.02,p0[1]+(opt.up||0)*(1-t)-len*t,p0[2]+dir[2]*o*(1-Math.pow(1-t,2))*1.4+(R()-.5)*.02+hang*t])}
  const col=opt.col||HAIR_DARK,L=opt.lg?{lg:opt.lg}:{};const parts=dread(col,pts,r,r*.62,L);
  if(opt.tip){parts.push(...dread(opt.tip,[pts[n-1],pts[n]],r*.7,r*.6,L))}
  if(opt.bead){const q=pts[opt.bead];parts.push({...torusV(opt.beadCol||GOLD,r*1.3,r*.32,q[0],q[1],q[2],[1.57,0,0]),on:'head',...L})}
  return parts};
 // Wild Side locks sway on their own small nets, each group with its own spring, damping, wave speed and phase, so the hair never swings in step with the cape
 const LGS=[[-1.55,34,3.2,9,.75,1.7,0],[-.66,48,4.2,11.5,.5,2.3,1.7],[0,40,3.6,10,.65,1.9,3.1],[.66,52,4.4,12.5,.55,2.6,4.6],[1.55,38,3.0,8.5,.75,2.1,5.9]].map(([az,k,damp,fr,a,gf,ph],i)=>({id:'s'+i,at:[Math.sin(az)*.13,cz+Math.cos(az)*.13],ys:[2.1,1.9,1.68],k,damp,g:11+i%3,fr,a,gf,ph})),
  TAIL={id:'t',at:[0,.215],ys:[2.1,2.0,1.89,1.77,1.63],k:30,damp:2.6,g:11,fr:7.5,a:.9,gf:1.5,ph:2.2},
  grp=az=>{const a=az%6.28319,n=a>3.14159?a-6.28319:a;return LGS[n<-1?0:n<-.33?1:n<.33?2:n<1?3:4]};
 const cap=(rx,ry,rz,y,z)=>out.push({...ball(HAIR_DARK,rx,ry,rz,0,y,z),on:'head'});
 out.push({...ball(SHELL_DARK,.136,.15,.122,0,.845,.035),on:'head'},{...ball(SHELL_DARK,.105,.1,.085,0,.745,.07),on:'head'}); // dark scalp shell over the back, sides and top of the skull, so the bare head never shows through moving locks
 {cap(.122,.085,.126,.95,.04); // half-up: crown locks gathered into one tail through a gold ring, sides and nape hang free, cloth headband
  const knot=[cx,.985,cz+.125];
  for(let i=0;i<22;i++){const az=(i/22)*6.283,el=.9+R()*.25;if(Math.cos(az+3.14159)>.3)continue;const p0=root(az,el),sx=(R()-.5)*.05;const end=[knot[0]+sx,knot[1]-.03-(i%5)*.05,knot[2]+.06+R()*.04];
   out.push(...dread(HAIR_DARK,[p0,[p0[0]*.4+knot[0]*.6,p0[1]+.03,p0[2]*.4+knot[2]*.6],[knot[0]+sx*.5,knot[1]+.01,knot[2]+.01],[end[0],end[1]-.1,end[2]+.05],[end[0]+(R()-.5)*.05,end[1]-.26-R()*.1,end[2]+.09]],.02,.012,{lg:TAIL}))}
  out.push({...torusV(GOLD,.055,.014,knot[0],knot[1]-.005,knot[2]+.025,[1.9,0,0]),on:'head'},{...torusV(WRAP,.058,.016,knot[0],knot[1]-.15,knot[2]+.09,[1.9,0,0]),on:'head',lg:TAIL});
  for(let ring=0;ring<4;ring++){const el=[.62,.42,.2,-.1][ring],n=[20,22,24,22][ring];for(let i=0;i<n;i++){const az=i/n*6.283+(R()-.5)*.14;if(Math.cos(az+3.14159)>(ring>1?-.15:.12))continue;out.push(...lock(az,el,.17+R()*.12,.017,{out:.04+ring*.004,bead:R()<.25?3:undefined,lg:grp(az)}))}}
  for(let i=0;i<90;i++){const t=i/90*6.2832,x=Math.sin(t)*.127,z=-.004-Math.cos(t)*.156,y=.918+Math.max(0,Math.cos(t))*.004;out.push({...ball(0xeadfc4,.016,.019,.016,x,y,z),on:'head'});out.push({...ball(0x3f86f0,.0165,.005,.0165,x,y+.003,z),on:'head'})}}
 return out};
// A — Dune Nomad: sand-blasted plating, hooded poncho, one big optic
const NOMAD={tag:0x3f86f0,slung:.5,plates:true,base:{head:false,skin:DARK,top:DARK,glove:0x4a423c,pants:0x3a332e,shoe:TAN,sole:0x241f1c,wide:.95,waist:.7,arm:.66,leg:.66,folds:0},
 thigh:o=>[rbox(SAND,.19,.34,.2,0,-.23,0),rbox(TAN,.195,.05,.205,0,-.09,0),...piston([o*.11,-.04,.06],[o*.09,-.48,.03]),ball(STEEL,.08,.08,.08,0,-.52,0),...rivets(DARK,[[-.06,-.14,-.11],[.06,-.14,-.11],[0,-.34,-.11]]),torusV(CLOTH,.11,.022,0,-.4,0,[1.45,0,.15])],
 shin:o=>[rbox(SAND,.18,.3,.18,0,-.25,-.01),rbox(TAN,.13,.13,.08,0,-.01,-.09,-.2),...piston([0,-.04,.11],[0,-.44,.07]),...[-.36,-.4,-.44].map(y=>torusV(CLOTH,.085,.018,0,y,0,[1.57,.2,0]))],
 body:(W)=>{const p=[...hipBlock(TAN),...spine(4),rbox(SAND,.4,.3,.26,0,.34,0),rbox(TAN,.3,.11,.04,0,.28,-.145),...[.22,.19,.16].map(y=>box(DARK,.2,.012,.02,0,y,-.135)),...rivets(DARK,[[-.16,.44,-.135],[.16,.44,-.135],[-.16,.23,-.135],[.16,.23,-.135]]),
   box(RUST,.09,.12,.03,-.12,.36,-.15),...piston([-.13,.0,-.06],[-.15,.22,-.08]),...piston([.13,.0,-.06],[.15,.22,-.08]),
   // neck and head (W = Wild Side: helmet off, bare head and dreadlocks)
   cyl(DARK,.06,.06,.14,0,.66,0),torusV(STEEL,.065,.012,0,.66,0,[1.57,0,0]),
   ...(W?[]:[lathe(SAND,[[.001,.7],[.12,.71],[.15,.8],[.15,.9],[.11,.98],[.001,1.01]],0,0,0),
   torusV(DARK,.062,.022,0,.85,-.148),box(TAN,.06,.05,.06,-.155,.84,0),box(TAN,.06,.05,.06,.155,.84,0),box(DARK,.11,.035,.03,0,.755,-.135)]),
   // hood and poncho, torn at the hem
   ...(W?[]:[ball(CLOTH,.19,.14,.19,0,.93,.045),ball(CLOTH,.18,.19,.1,0,.81,.12),ball(CLOTH,.055,.14,.1,-.165,.81,.03),ball(CLOTH,.055,.14,.1,.165,.81,.03)]),
   {c:CLOTH,at:[0,.5,0],size:1,scale:[1,1,.72],geo:n=>new THREE.CylinderGeometry(.13,.37,.22,16,1,true)},
   drape(0x75593a,[[.52,.24,.74],[.4,.3,.72],[.2,.32,.7],[0,.345,.7],[-.32,.39,.7]],3.14-1.5,3.14+1.5,{fold:8,torn:.03,cols:20,free:9,net:[5,[.28,.13,-.02,-.17,-.32]]}),
   torusV(BLUE,.13,.028,0,.625,0,[1.57,0,0]),rbox(BLUE,.075,.2,.016,.09,.5,-.245,-.25,0,.12),
   // gear on the back: canteen, bedroll, whip antenna
   {...cyl(0x6a7a5a,.11,.11,.07,.1,.1,.262,[1.5708,0,0]),sway:0},...[limb(CLOTH,[-.24,.41,.27],[.24,.41,.27],.075,.075),torusV(DARK,.078,.013,-.13,.41,.27,[0,1.57,0]),torusV(DARK,.078,.013,.13,.41,.27,[0,1.57,0])].map(q=>({...q,on:'chest'})),
   ...(W?[]:[cyl(DARK,.012,.008,.36,-.14,.98,.14),stud(RUST,-.14,1.14,.14,.022)]),...(W?hair(W):[])];
  return p},
 glow:(W)=>[...(W?[]:[cyl(EYE,.046,.046,.02,0,.85,-.155,[1.5708,0,0])]),stud(AMBER,.14,.36,-.15,.016)],
 arm:(a,e,h,o)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[{...ball(o<0?RUST:TAN,.13,.08,.13,a[0]+.02*o,a[1]+.06,0),on:o<0?'clavL':'clavR'},limb(SAND,f(a,e,.32),f(a,e,.82),.074,.068),ball(STEEL,.064,.064,.064,...e),limb(SAND,f(e,h,.15),f(e,h,.78),.077,.058),...[.82,.9].map(t=>torusV(CLOTH,.05,.015,...f(e,h,t),[1.57,-.9*o,0])),...piston([a[0]+.03*o,a[1]-.08,.07],[f(a,e,.92)[0],f(a,e,.92)[1]-.03,.075],.013)]}};
return NOMAD})();
// ----- the cape: its own painted design, curved round the back, and it lifts when you run -----
let capeKit=null;
const capeZ=(x,y)=>.185+(.57-y)/1.37*.17-x*x*.62,capeWide=y=>y>.36?.2+(.57-y)/.21*.07:Math.min(.4,.27+(.36-y)/.83*.13);
// the net it hangs from: 5 across, 6 down
const CAPE={cols:5,ys:[.42,.2,-.03,-.26,-.5,-.8].map(y=>y+1.14),uv:(x,y)=>x/capeWide(y-1.14)*.5+.5,at:(u,y)=>{const x=(u*2-1)*capeWide(y-1.14);return[x,y,capeZ(x,y-1.14)]}};
function capeParts(){if(capeKit)return capeKit;const W=.82,TOP=.57,H=1.37;
 const OUT=[[-.2,.57],[.2,.57],[.27,.36],[.4,-.47],[0,-.8],[-.4,-.47],[-.27,.36]];
 const paint=inner=>{const c=document.createElement('canvas');c.width=512;c.height=856;const g=c.getContext('2d'),S=c.width/W,pt=([x,y])=>[(x+W/2)*S,(TOP-y)*S];
  const poly=(pts,fill)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...pt(p)));g.closePath();g.fillStyle=fill;g.fill()};
  const line=(pts,col,w,close)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...pt(p)));if(close)g.closePath();g.strokeStyle=col;g.lineWidth=w;g.lineJoin='miter';g.stroke()};
  const fade=g.createLinearGradient(0,0,0,c.height);fade.addColorStop(0,inner?'#2c0608':'#171314');fade.addColorStop(1,inner?'#5c0e12':'#1e191a');g.fillStyle=fade;g.fillRect(0,0,c.width,c.height);
  if(!inner){line(OUT,'#62121a',84,true);line(OUT.map(([x,y])=>[x*.8,y*.9-.012]),'#8e1c22',6,true);
   line([[-.215,.24],[0,-.12],[.215,.24]],'#701419',17);line([[-.19,.25],[0,-.065],[.19,.25]],'#3a0c10',6);
   for(const s of[-1,1]){poly([[s*.33,-.04],[s*.355,-.43],[s*.07,-.68],[s*.2,-.4],[s*.235,-.27]],'#6c1216');poly([[s*.105,-.42],[s*.085,-.6],[s*.02,-.72],[s*.05,-.55]],'#6c1216');line([[s*.33,-.04],[s*.235,-.27],[s*.2,-.4],[s*.07,-.68]],'#96242a',4)}
   line([[0,.5],[0,-.7]],'rgba(0,0,0,.35)',3)}
  else line(OUT,'#2a0507',60,true);
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,190,190'},${Math.random()*.09})`;g.fillRect(Math.random()*c.width,Math.random()*c.height,2,3)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
 // a grid across the outline, so it can curve round the shoulders
 const sides=y=>{const L=[[.57,.2],[.36,.27],[-.47,.4],[-.8,0]];for(let i=1;i<L.length;i++)if(y>=L[i][0]){const[a,wa]=L[i-1],[b,wb]=L[i];return wa+(wb-wa)*(a-y)/(a-b)}return 0};
 const rows=[...new Set([.57,.5,.43,.36,.25,.14,.03,-.08,-.19,-.3,-.4,-.47,-.55,-.63,-.71,-.8])],cols=14,pos=[],uv=[],idx=[];
 for(const y of rows)for(let i=0;i<=cols;i++){const u=i/cols*2-1,x=u*sides(y),drop=(.57-y)/1.37,fold=Math.sin(u*9)*.012*drop;
  pos.push(x,y+1.14,capeZ(x,y)+fold+(Math.abs(u)<.01?.012:0));uv.push((x+W/2)/W,1-(TOP-y)/H)}
 for(let r=0;r<rows.length-1;r++)for(let i=0;i<cols;i++){const a=r*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 // which side faces out depends on winding: rows run downward, so the front face points to +z
 const m=(side,map)=>new THREE.MeshLambertMaterial({map,side,skinning:true,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.1});
 const net=BODY.panelsOf(spec('redskies')).slice(-1)[0],si=[],sw=[];for(let i=0;i<pos.length;i+=3){const w=BODY.swayW(net,pos[i],pos[i+1],pos[i+2])||BODY.capeW(pos[i],pos[i+1]);for(let k=0;k<4;k++){si.push(w[k]?w[k][0]:0);sw.push(w[k]?w[k][1]:0)}}
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(si),4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.9);
 return capeKit={geo,mats:[m(THREE.FrontSide,paint(false)),m(THREE.BackSide,paint(true))]}}
function halo(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
 for(const x of[34,94]){const q=g.createRadialGradient(x,32,0,x,32,30);q.addColorStop(0,'rgba(255,60,30,.95)');q.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,64)}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.23,.115),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.62}));
 m.position.set(0,.8,-.152);m.rotation.y=Math.PI;return m}
let glowGun=null;
function gunAccent(){if(!glowGun){const list=[];for(const s of[-1,1]){for(let u=.255;u<.48;u+=.028)list.push(box(0xff3424,.004,.014,.015,s*.0445,.012,-u));list.push(box(0x9a1218,.004,.008,.2,s*.043,.062,-.34))}glowGun=build(list,0)}return new THREE.Mesh(glowGun,glow)}
function dressUp(o){
 const{geo,mats}=capeParts(),b=o.body;
 for(const m of mats){const q=new THREE.SkinnedMesh(geo,m);q.bindMode='detached';q.bind(b.rig,new THREE.Matrix4());q.castShadow=true;q.userData.cloth=true;o.g.add(q)}
 o.body.hook.add(halo());o.models[0].children[1].add(gunAccent())}
// ---------- Red Skies: the creator's character. Black armour, crimson edges, hood, burning eyes, long cape ----------
const redskies=(()=>{
const SUIT=0x1b1a1b,PLATE=0x252223,DEEP=0x100f10,TRIM=0x8c171b,DARKRED=0x5a0e11,CLASP=0xa8222a,EYE=0xff2a1e,
 f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t),path=(c,pts,r=.008)=>pts.slice(1).map((p,i)=>limb(c,pts[i],p,r*.72,r*.72));
// a flat shape pushed out to a thin plate: points are [x,y], placed at depth z
const shape=(c,pts,z,d=.02,rot,at=[0,0,0])=>({c,at:[at[0],at[1],at[2]+z],rot,size:1,geo:()=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false}).translate(0,0,-d/2)});
const outline=(c,pts,z,r=.008)=>path(c,[...pts,pts[0]].map(([x,y])=>[x,y,z]),r);
const hex=(c,r,h,x,y,z)=>({c,at:[x,y,z],rot:[Math.PI/2,0,0],size:r,scale:[1,1,1.25],geo:()=>new THREE.CylinderGeometry(r*.78,r,h,6)});
const hexRing=(c,r,t,x,y,z)=>({c,at:[x,y,z],size:r,scale:[1,1.25,1],geo:()=>new THREE.TorusGeometry(r,t,4,6).rotateZ(Math.PI/6)});
// hood: faceted shell, open over the face, rising to a soft point
const shell=(c,prof,gap,seg)=>({c,at:[0,0,0],size:1,scale:[1,1,1.06],geo:()=>new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(...p)),seg,Math.PI+gap/2,Math.PI*2-gap)});
const G=1.75,hoodLow=[[.13,.66],[.175,.74],[.19,.84],[.182,.93]],edge=(s,[r,y])=>{const a=Math.PI+s*G/2;return[Math.sin(a)*r,y,Math.cos(a)*r*1.06]};
const TAS=o=>[[-.55,-.0],[.95,-.0],[.95,-.22],[.25,-.38],[-.45,-.2]].map(([a,y])=>[o*a,y]);
const thigh=o=>[
 // hip tasset: a long pointed panel that swings with the leg
 sheet(PLATE,TAS(o),{round:true,up:.014,mid:[o*.2,-.17]}),strap(TRIM,TAS(o),.014,{round:true,up:.02,shut:true}),strap(TRIM,[[o*-.15,-.05],[o*.25,-.19],[o*.6,-.05]],.011,{round:true,up:.019}),
 sheet(PLATE,[[1.15,-.02],[2.2,-.02],[2.0,-.32],[1.35,-.32]].map(([a,y])=>[o*a,y]),{round:true,up:.012}),strap(TRIM,[[1.2,-.04],[1.65,-.3],[2.15,-.04]].map(([a,y])=>[o*a,y]),.013,{round:true,up:.018}),
 strap(TRIM,[[o*-.75,-.32],[0,-.455],[o*.75,-.32]],.011,{round:true,up:.006})];
const shin=o=>[
 hex(PLATE,.092,.06,0,-.005,-.07),hexRing(TRIM,.078,.008,0,-.005,-.108),hex(DEEP,.045,.02,0,-.005,-.103),
 sheet(PLATE,[[-.85,-.06],[.85,-.06],[.55,-.21],[-.55,-.21]],{round:true}),strap(TRIM,[[-.75,-.075],[0,-.195],[.75,-.075]],.012,{round:true,up:.018}),
 ring(TRIM,.083,.01,0,-.39,0),ring(DARKRED,.086,.01,0,-.46,0),...path(TRIM,[[-.05,-.49,-.2],[0,-.53,-.25],[.05,-.49,-.2]],.006)];
const body=()=>{const p=[
 // fitted chest and stomach plates
 sheet(PLATE,[[-.21,.5],[0,.44],[.21,.5],[.17,.27],[0,.19],[-.17,.27]],{up:.022,mid:[0,.34]}),strap(TRIM,[[-.18,.54],[-.06,.39],[0,.3],[.06,.39],[.18,.54]],.017,{up:.009}),strap(TRIM,[[-.17,.27],[0,.19],[.17,.27]],.014,{up:.007}),...[-1,1].map(s=>strap(DARKRED,[[s*.205,.5],[s*.17,.27]],.012,{up:.007})),
 sheet(TRIM,[[0,.37],[.032,.33],[0,.27],[-.032,.33]],{up:.012,line:false}),
 ...[.14,.07].map((y,i)=>sheet(DEEP,[[-.11+i*.01,y],[0,y-.025],[.11-i*.01,y],[.1-i*.01,y+.045],[0,y+.022],[-.1+i*.01,y+.045]],{mid:[0,y+.005]})),strap(TRIM,[[-.13,.19],[-.075,.02],[0,.05],[.075,.02],[.13,.19]],.012,{up:.006}),
 // belt, buckle, pouches, and the front tail of the coat
 ring(DEEP,.182,.036,0,-.045,0,.7),ring(TRIM,.19,.007,0,-.012,0,.7),ring(TRIM,.19,.007,0,-.08,0,.7),hex(PLATE,.05,.04,0,-.045,-.155),hexRing(CLASP,.034,.007,0,-.045,-.18),
 rbox(DEEP,.075,.1,.06,-.17,-.09,-.08),rbox(DEEP,.075,.1,.06,.17,-.09,-.08),rbox(TRIM,.08,.012,.065,-.17,-.045,-.08),rbox(TRIM,.08,.012,.065,.17,-.045,-.08),
 // cowl and high collar, two round clasps
 lathe(DEEP,[[.09,.53],[.245,.54],[.21,.63],[.135,.695],[.1,.685]],0,0,0,.82),ring(TRIM,.235,.006,0,.547,0,.82),ring(DARKRED,.13,.007,0,.672,0,.82),
 ...[-1,1].flatMap(s=>[{...cyl(CLASP,.026,.026,.016,s*.105,.56,-.178,[1.45,0,0]),free:true,on:'chest'},{...ball(DEEP,.011,.011,.006,s*.105,.56,-.188),free:true,on:'chest'}]),strap(TRIM,[[-.1,.53],[0,.475],[.1,.53]],.012,{up:.01}),
 // back: spine plate under the cape
 rbox(PLATE,.26,.32,.06,0,.3,.17),
 // head, mask, hood
 limb(DEEP,[0,.6,0],[0,.76,0],.08,.072),ball(DEEP,.13,.155,.135,0,.83,.005),
 shape(SUIT,[[-.1,.805],[0,.83],[.1,.805],[.075,.73],[0,.69],[-.075,.73]],-.128,.03),
 shell(SUIT,hoodLow,G,9),shell(SUIT,[[.182,.93],[.158,.99],[.092,1.05],[.03,1.11],[.001,1.125]],0,8),
 shell(DARKRED,hoodLow.map(([r,y])=>[r*.95,y]),G+.06,9),
 ...[-1,1].flatMap(s=>[...path(TRIM,hoodLow.map(q=>edge(s,q)),.011),...path(TRIM,[edge(s,hoodLow[3]),[s*.07,.975,-.165],[0,.955,-.19]],.011),...path(TRIM,[edge(s,hoodLow[0]),[s*.03,.6,-.185]],.009)]),
 shape(SUIT,[[-.21,.66],[0,.72],[.21,.66],[.12,.5],[0,.33],[-.12,.5]],.205,.03),...path(TRIM,[[-.21,.66,.222],[-.12,.5,.222],[0,.33,.222],[.12,.5,.222],[.21,.66,.222]],.008),
 ball(SUIT,.13,.075,.11,0,.685,.14)];
 // three layered, pointed shoulder plates per side, each with a red edge
 for(const s of[-1,1])for(const[k,x,y,w]of[[0,.285,.55,.21],[1,.335,.485,.18],[2,.368,.42,.145]]){const tilt=-s*(.32+k*.2),c=Math.cos(tilt),n=Math.sin(tilt),to=(u,v,z)=>[s*x+u*c-v*n,y+u*n+v*c,z];
  p.push(rbox(k?SUIT:PLATE,w,.052,.27-k*.045,s*x,y,0,0,0,tilt),...path(TRIM,[to(-s*w/2,.028,-(.135-k*.022)),to(s*w*.2,.006,-(.15-k*.022)),to(s*w/2+s*.012,.028,-(.135-k*.022))],.0085),
   ...path(TRIM,[to(s*w/2,.022,-(.135-k*.022)),to(s*w/2,.022,.135-k*.022)],.0075))}
 return p};
const glows=()=>[...[-1,1].flatMap(s=>[rbox(EYE,.07,.021,.012,s*.052,.853,-.146,0,s*-.22,s*.3),rbox(0xffc0a0,.032,.007,.014,s*.048,.852,-.149,0,s*-.22,s*.3)])];
const arm=(a,e,h,s)=>{const up=t=>f(a,e,t),fo=t=>f(e,h,t),o=(q,dx,dy,dz)=>[q[0]+dx,q[1]+dy,q[2]+dz];
 return[...path(TRIM,[o(up(.35),.062*s,.045,-.02),o(up(.6),.06*s,.03,-.045),o(up(.85),.05*s,.03,-.02)],.008),ball(PLATE,.066,.066,.066,...e),limb(PLATE,fo(.18),fo(.76),.074,.056),torusV(TRIM,.076,.009,...fo(.2),[1.57,-.9*s,0]),torusV(TRIM,.06,.009,...fo(.76),[1.57,-.9*s,0]),
  ...path(TRIM,[o(fo(.25),.055*s,.05,0),o(fo(.7),.045*s,.043,0)],.006)]};
return{tag:CLASP,cape:CAPE,base:{head:false,skin:DEEP,top:SUIT,glove:0x171314,pants:SUIT,shoe:DEEP,sole:0x3a0d10,wide:1.02,leg:.96},thigh,shin,body,glow:glows,arm,extra:dressUp}})();
// ---------- PJ: basketball jersey, jean shorts, high-tops ----------
const KICKFIT=[1,1.04,1.21,1.08]; // the new shoes' size on PJ and Pot: all over, length, width, height
const FIT={'pj':{jersey:0xf5b51b,trim:0x55259a,edge:0xf2efe8,num:'#55259a',ring:'#f2efe8',band:0x55259a,kick:KICKFIT,acc:{tab:0x55259a,toe:0x55259a,strap:0xf5b51b,wave:0xf5b51b}},
 pjB:{jersey:0x55259a,trim:0xf5b51b,edge:0xf2efe8,num:'#f5b51b',ring:'#f2efe8',band:0xf5b51b,kick:KICKFIT,acc:{tab:0xf5b51b,toe:0xf5b51b,strap:0x3a2f48,wave:0x3a2f48}},
 pjC:{jersey:0x1e1922,trim:0xf5b51b,edge:0x7a4cc4,num:'#f5b51b',ring:'#7a4cc4',band:0x7a4cc4,cords:true,kick:KICKFIT,acc:{tab:0x1e1922,toe:0x1e1922,strap:0x7a4cc4,wave:0xf5b51b}}};

// ---------- PJ's white leather low-tops ----------
// drawn on a plan 1048 units long (toe 78, heel 1126), heights up from the ground. `sz`: how big they are on the foot: all over, then length, width and height on their own. PJ's were set by eye on the sizing page
const KICK=(()=>{const{cone:C,join:U}=BODY.sdf,{smooth,clamp}=BODY,L=.36,u=L/1048,ZT=-.272,W=1.18;
 const at=(T,x)=>{let i=1;while(i<T.length-1&&x>T[i][0])i++;const a=T[i-1],b=T[i],t=clamp((x-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*t};
 const top=[[96,120],[112,190],[140,240],[180,268],[230,286],[300,300],[370,316],[430,344],[490,392],[550,462],[610,545],[650,588],[690,602],[722,586],[752,532],[790,480],[830,460],[870,456],[912,464],[950,492],[985,534],[1020,556],[1062,552],[1090,520],[1120,470]];
 const sole=X=>152+64*smooth((X-740)/250),sx=z=>78+(z-ZT)/u;
 const plan=(lx,z,r)=>{const zz=X=>ZT+(X-78)*u,q=C([0,0,zz(958)],[0,0,zz(700)],.0555*W,.0505*W),b=C([0,0,zz(620)],[-.002,0,zz(360)],.0515*W,.0615*W),t=C([-.002,0,zz(360)],[-.005,0,zz(248)],.0615*W,.0575*W);return U(.03,q,b,t)(lx,0,z)-r};
 const smax=(a,b,k)=>{const h=clamp(.5+.5*(a-b)/k,0,1);return b+(a-b)*h+k*h*(1-h)};
 const upper=(lx,y,z)=>{const X=sx(z),h=y/u,ton=smooth((760-X)/50)*smooth((X-430)/120),a=plan(lx,z,-.009)+Math.max(0,y-.05)*(.13+.1*smooth((620-X)/200)-.085*smooth((X-690)/80))+ton*Math.max(0,h-400)*u*.3,b=(y-at(top,X)*u+(X<470?lx*lx*3.2:0))*(X>440&&X<700?.66:.85),cav=Math.max(-(a+.0125),760-X>0?(760-X)*u:-1,X>1030?(X-1030)*u:-1,(405-h)*u);return Math.max(smax(a,b,.022),-cav,.03-y)};
 // how far round the shoe a point is, and the top edge of the long panel there
 const round=(lx,X)=>X>968?968+158*Math.atan2(X-968,Math.max(1,Math.abs(lx)/u)):X<240?240-160*Math.atan2(240-X,Math.max(1,Math.abs(lx)/u)):X,panel=p=>210+192*smooth((p-585)/390)-62*smooth((p-1010)/180);
 const mid=[[753,491],[704,402],[640,328],[566,278]],band=(X,h)=>{let d=1e9;for(let i=1;i<mid.length;i++){const a=mid[i-1],b=mid[i],ex=b[0]-a[0],ey=b[1]-a[1],t=clamp(((X-a[0])*ex+(h-a[1])*ey)/(ex*ex+ey*ey),0,1);d=Math.min(d,Math.hypot(X-a[0]-ex*t,h-a[1]-ey*t))}return d-47};
 function add(skin,s,k,sz){const X0=k*.14,K=sz[0],kx=K*sz[2],ky=K*sz[3],kz=K*sz[1],m=Math.min(kx,ky,kz),P=(f,lo,hi,st,c,pid,extra)=>skin.push({f:(x,y,z)=>m*f((x-X0)/kx*k,y/ky,z/kz),lo:[X0-hi[0]*kx,lo[1]*ky,lo[2]*kz],hi:[X0+hi[0]*kx,hi[1]*ky,hi[2]*kz],s:st*Math.sqrt(m),bones:['foot'+s],c,pid,...extra});
  const z0=ZT-.012,z1=ZT+L+.012;
  const full=(x,y,z)=>{const f=upper(x,y,z);if(f>.03||f<-.03)return f;const X=sx(z),h=y/u,ax=Math.abs(x)/u,ps=clamp((panel(round(x,X))-h)/9+.5,0,1)*.003,st=clamp(.5-band(X,h)/11,0,1)*clamp((ax-46)/12,0,1)*.0062,tb=X>968?clamp(.5-Math.max(ax-(88+18*smooth((h-330)/190)),322-h)/11,0,1)*.0048:0;return f-Math.max(ps,st,tb)};
  P(full,[0,.02,z0],[.088,.222,z1],.0104,0xd3d3d8,8);
  P((x,y,z)=>{const X=sx(z),e=Math.max(0,190-X)/112;return smax(smax(plan(x,z,.0035),y-sole(X)*u,.008),62*e*e*u-y,.006)},[0,-.006,z0],[.095,.09,z1],.0125,0xcfcfd5,9);
  // laces: four flat-ended cords over the tongue
  skin.push({made:res=>{const N=res>2.5?3:res>2?4:6,R=res>2.5?2:4,pos=[],nor=[],ao=[],idx=[];[500,549,597,643].forEach((X,i)=>{const w=.037-i*.003,b0=pos.length/3;for(let a=0;a<=R*2;a++){const t=a/R-1,lx=t*w,XX=X+Math.abs(t)*10;let y=.2;for(let q=0;q<26&&upper(lx,y,ZT+(XX-78)*u)>.0022;q++)y-=Math.max(.0004,upper(lx,y,ZT+(XX-78)*u)*.8);const z=ZT+(XX-78)*u;
     const nx=t*.9,ny=1,l=Math.hypot(nx,ny);for(let e=0;e<N;e++){const g=e/N*6.28319,c=Math.cos(g),d=Math.sin(g),r=.0068;pos.push(X0+k*(lx+d*nx/l*r)*kx,(y+d*ny/l*r)*ky,(z+c*r*1.05)*kz);nor.push(k*d*nx/l,d*ny/l,c);ao.push(1)}}
    for(let a=0;a<R*2;a++)for(let e=0;e<N;e++){const A=b0+a*N+e,B=b0+a*N+(e+1)%N;idx.push(...(k<0?[A,B,A+N,B,B+N,A+N]:[A,A+N,B,B,A+N,B+N]))}});return{pos,nor,ao,idx}},lo:[0,0,0],hi:[1,1,1],s:.01,bones:['foot'+s],c:0xe2e2e6,pid:23})}
 // seams, stitching and the punched holes, drawn on every pixel so they stay sharp
 const paint=(sz,ac)=>{const col=c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`},[K,l,w,h]=sz,F=v=>v.toFixed(5);return`
 else if(pid==8.0||pid==9.0||pid==23.0){vec3 b=diffuseColor.rgb;float lx=(vBind.x-sign(vBind.x)*.14)/${F(K*w)},X=78.+(vBind.z/${F(K*l)}-(${F(ZT)}))/${F(u)},H=vBind.y/${F(K*h)}/${F(u)},ax=abs(lx)/${F(u)};
  float px=max(fwidth(X)+fwidth(H)+fwidth(ax),1.)*.5;
  float p=X;if(X>968.)p=968.+158.*atan(X-968.,max(ax,.01));else if(X<240.)p=240.-160.*atan(240.-X,max(ax,.01));
  vec3 ink=vec3(.13,.115,.125),gr=vec3(.55,.55,.6);
  #define LN(d,w) (1.-smoothstep((w)-px,(w)+px,abs(d)))
  if(pid==8.0){float T=210.+192.*smoothstep(585.,975.,p)-62.*smoothstep(1010.,1190.,p);
   float low=smoothstep(-2.,2.,T-H);b*=mix(1.,.925,low);${ac?`if(H<T&&p<372.)b=${col(ac.toe)};`:''}
   float cap=424.-76.*pow(max(0.,H-210.)/106.,2.);
   if(H>T){if(X<cap)b*=1.02;b=mix(b,ink,LN(X-cap,3.6));}
   // the heel tab, and the wave on it
   if(X>1046.){float e=ax-(88.+18.*smoothstep(330.,520.,H)),q=max(e,322.+.0016*ax*ax-H);if(q<4.){b=q<0.?${ac?col(ac.tab):'diffuseColor.rgb*.97'}:b;b=mix(b,ink,LN(q,3.6)*(1.-smoothstep(500.,530.,H)));}
    if(q<-8.){vec2 v=vec2(lx/${F(u)},H-404.);float o=max(length(v-vec2(-6.,2.))-54.,-18.-v.y),n=length(v-vec2(34.,4.))-29.,c=length(v-vec2(33.,32.))-17.,wv=min(max(o,-n),c);b=mix(b,${ac?col(ac.wave):'vec3(.76,.76,.81)'},1.-smoothstep(-px,px,wv));b=mix(b,ink,LN(wv,2.6));}
    if(q>-1.)b=mix(b,ink,LN(H-T,3.6));}
   else b=mix(b,ink,LN(H-T,3.6));
   ${ac?'if(H<T)b=mix(b,ink,LN(p-372.,3.6));':''}
   // one line of stitching under the edge of the long panel, toe to heel and round the back
   if(X<968.||ax>84.||H<318.)b=mix(b,gr,LN(H-T+17.,2.1)*step(.42,fract(p/21.)));
   // holes: three rows riding the wave of the panel, growing toward the heel
   float hole=0.;for(int i=0;i<3;i++){float o=64.+36.*float(i),c0=(floor(p/27.)+.5)*27.,T2=210.+192.*smoothstep(585.,975.,c0)-62.*smoothstep(1010.,1190.,c0)-o,r=3.2+5.*smoothstep(735.,1000.,c0);
     if(c0>742.+34.*float(i)&&T2>172.+64.*smoothstep(740.,990.,c0)&&c0<1200.)hole=max(hole,1.-smoothstep(r-px,r+px,length(vec2(p-c0,H-T2))));}
   // and on the toe: bowed rows across the top
   if(X<cap-14.&&H>T+16.)for(int i=0;i<4;i++){float s=lx/${F(u)},c0=(floor(s/25.+.5))*25.,X2=196.+37.*float(i)+.0042*c0*c0,r=6.8-.95*float(i);if(abs(c0)<118.-8.*float(i))hole=max(hole,1.-smoothstep(r-px,r+px,length(vec2(s-c0,X-X2))));}
   b=mix(b,ink,hole);
   // tongue and lining
   if(X>462.&&X<745.&&ax<66.&&H>330.){float e=max(ax-60.,466.-X);if(e<0.)b*=.78;b=mix(b,ink,LN(e,3.));}
   {vec2 q=vec2(X,H),A[4];A[0]=vec2(753.,491.);A[1]=vec2(704.,402.);A[2]=vec2(640.,328.);A[3]=vec2(566.,278.);float bd=1e9,sd=0.,al=0.,run=0.;
   for(int i=0;i<3;i++){vec2 e=A[i+1]-A[i],r=q-A[i];float n=length(e),t=clamp(dot(r,e)/(n*n),0.,1.),d=length(r-e*t);if(d<bd){bd=d;sd=sign(e.x*r.y-e.y*r.x)*d;al=run+t*n;}run+=n;}
   if(ax>48.&&bd<50.){b=${ac?col(ac.strap):'diffuseColor.rgb*1.03'};b=mix(b,ink,LN(bd-46.,3.6));float c0=(floor(al/23.)+.5)*23.;b=mix(b,ink,1.-smoothstep(4.6-px,4.6+px,length(vec2(al-c0,sd-SGN*17.))));b=mix(b,gr,LN(sd+SGN*30.,2.)*step(.42,fract(al/21.)));}}
   if(X>748.&&X<1034.&&ax<104.&&H>398.&&H<450.)b*=.55;}
  else if(pid==9.0){float S=152.+64.*smoothstep(740.,990.,X);b=mix(b,gr,LN(H-S+27.,2.2));b=mix(b,ink,LN(H-70.,4.2));if(H<66.)b*=.93;}
  diffuseColor.rgb=b;}`.replaceAll('SGN','(-1.)')};
 return{add,paint,L,u,ZT}})();
// ---------- PJ's tattoo sleeve: an astronaut in a glass globe, smoke, a wolf looking at you and one howling at the moon ----------
// drawn unrolled: across is once round the arm (the middle faces outward), down is shoulder to wrist. Old ink: a soft blue-grey, never black
const SLEEVE=(()=>{const W=1024,H=1755,INK='rgb(38,45,54)',ink=a=>`rgba(38,45,54,${a})`;
 function draw(x){let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,TAU=Math.PI*2;x.lineCap=x.lineJoin='round';
  const wipe=f=>{x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';f();x.restore()},poly=p=>{x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.closePath()};
  // smoke: a bank of billows with one outline round the lot, soft shading underneath and a few lobes drawn inside
  const smoke=(list,k=1)=>{const L=[];for(const[a,b,r]of list){const own=[[a,b,r]];for(let i=0;i<5;i++){const t=rnd()*TAU,q=r*(.35+rnd()*.3);own.push([a+Math.cos(t)*r*.72,b+Math.sin(t)*r*.55,q])}for(const[p,q,w]of own)for(const o of[-W,0,W])if(p+o>-w-9&&p+o<W+w+9)L.push([p+o,q,w])}
   const disc=(p,q,w)=>{x.beginPath();x.arc(p,q,w,0,TAU);x.fill()};x.fillStyle=ink(.92);for(const[p,q,w]of L)disc(p,q,w+5);wipe(()=>{for(const[p,q,w]of L)disc(p,q,w)});
   x.save();x.beginPath();for(const[p,q,w]of L){x.moveTo(p+w,q);x.arc(p,q,w,0,TAU)}x.clip();
   for(const[p,q,w]of L){wipe(()=>{const g=x.createRadialGradient(p-w*.2,q-w*.3,w*.3,p,q,w);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;disc(p,q,w)});const g=x.createRadialGradient(p-w*.3,q-w*.45,w*.45,p,q,w*1.04);g.addColorStop(0,ink(0));g.addColorStop(.6,ink(.1*k));g.addColorStop(1,ink(.42*k));x.fillStyle=g;disc(p,q,w);
    if(w>20){const t=3.3+rnd()*.7;x.strokeStyle=ink(.6);x.lineWidth=3.6;x.beginPath();x.arc(p,q,w*.93,t,t+1.1+rnd()*.7);x.stroke()}}x.restore()};
  // fur: many short strokes, each running the way `dir` says, darker where `dark` says
  const fur=(shape,box,n,dir,dark,len=24)=>{x.save();shape();x.clip();for(let i=0;i<n;i++){const a=box[0]+rnd()*box[2],b=box[1]+rnd()*box[3],d=dark(a,b);if(rnd()>d*1.15)continue;const t=dir(a,b)+(rnd()-.5)*.55,l=len*(.6+rnd()*.8);x.strokeStyle=ink(.25+.6*d*rnd());x.lineWidth=1.4+rnd()*2.6;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(t+.25)*l*.5,b+Math.sin(t+.25)*l*.5,a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}x.restore()};
  // ----- behind everything: a soft night wash, so the pictures sit in shade and the skin between them is not bare -----
  for(let i=0;i<230;i++){const a=rnd()*W,b=60+rnd()*(H-120),r=50+rnd()*110,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,ink(.11));g.addColorStop(1,ink(0));for(const o of[-W,0,W]){x.save();x.translate(o,0);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2);x.restore()}}
  // ----- the howling wolf and his moon, on the inside of the arm (drawn across the join) -----
  const howl=ox=>{x.save();x.translate(ox,560);
   const M=[30,-150,205];wipe(()=>{x.beginPath();x.arc(M[0],M[1],M[2],0,TAU);x.fill()});const g=x.createRadialGradient(M[0]-60,M[1]-70,30,...M);g.addColorStop(0,ink(.03));g.addColorStop(.8,ink(.16));g.addColorStop(1,ink(.42));x.fillStyle=g;x.beginPath();x.arc(...M,0,TAU);x.fill();x.strokeStyle=ink(.7);x.lineWidth=5;x.stroke();
   for(const[a,b,r]of[[-60,-230,30],[110,-270,22],[150,-120,34],[-100,-110,20],[60,-40,18],[-10,-300,14]]){x.fillStyle=ink(.14);x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.strokeStyle=ink(.35);x.lineWidth=3;x.beginPath();x.arc(a,b,r,.3,3.2);x.stroke()}
   const P=[[70,330],[58,250],[74,190],[48,150],[62,90],[60,30],[92,-30],[150,-128],[160,-152],[146,-166],[126,-150],[88,-86],[62,-52],[56,-66],[74,-120],[100,-196],[112,-236],[104,-262],[80,-268],[58,-250],[22,-176],[-14,-124],[-44,-98],[-92,-104],[-168,-128],[-136,-84],[-98,-46],[-116,-20],[-146,0],[-128,18],[-168,58],[-142,70],[-190,124],[-160,134],[-206,196],[-174,204],[-214,270],[-186,276],[-214,335]],S=()=>poly(P);
   wipe(()=>{S();x.fill()});x.fillStyle=ink(.16);S();x.fill();fur(S,[-215,-270,380,610],2300,(a,b)=>b<-40?2.25+.2*(a/100):1.75+(a+40)*-.0018,(a,b)=>Math.min(1,.38+.55*Math.max(0,(-a-10)/150)+(b>150?.25:0)),30);
   x.strokeStyle=ink(.95);x.lineWidth=6;S();x.stroke();x.fillStyle=ink(.92);x.beginPath();x.ellipse(94,-256,17,12,.5,0,TAU);x.fill();x.lineWidth=6;x.beginPath();x.moveTo(-6,-92);x.quadraticCurveTo(14,-92,28,-116);x.stroke();
   x.fillStyle=ink(.55);poly([[-92,-94],[-146,-116],[-98,-62]]);x.fill();x.fillStyle=ink(.85);poly([[60,-50],[86,-92],[70,-108],[58,-68]]);x.fill();
   // teeth
   wipe(()=>{for(const[a,b,c,d]of[[78,-140,90,-128],[128,-150,118,-132]]){poly([[a,b],[c,d],[a+3,d+10]]);x.fill()}});x.restore()};
  howl(0);howl(W);
  // ----- the globe: glass, stars and an astronaut from the waist up -----
  {const CX=512,CY=372,R=262;wipe(()=>{x.beginPath();x.arc(CX,CY,R+16,0,TAU);x.fill()});x.save();x.beginPath();x.arc(CX,CY,R,0,TAU);x.clip();
   const g=x.createRadialGradient(CX-40,CY-60,60,CX,CY,R);g.addColorStop(0,ink(.38));g.addColorStop(.65,ink(.66));g.addColorStop(1,ink(.9));x.fillStyle=g;x.fillRect(CX-R,CY-R,R*2,R*2);
   wipe(()=>{for(let i=0;i<120;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*R,s=.8+rnd()*2.2;x.globalAlpha=.5+rnd()*.5;x.beginPath();x.arc(CX+Math.cos(a)*q,CY+Math.sin(a)*q,s,0,TAU);x.fill()}x.globalAlpha=1;for(const[a,b,s]of[[-170,-90,13],[168,-120,16],[120,-196,10],[-120,-182,9]]){x.beginPath();for(let i=0;i<8;i++){const q=i&1?s*.22:s,t=i*TAU/8;x.lineTo(CX+a+Math.cos(t)*q,CY+b+Math.sin(t)*q)}x.closePath();x.fill()}});
   // a ringed planet over his shoulder
   wipe(()=>{x.beginPath();x.arc(CX+176,CY-34,34,0,TAU);x.fill()});x.fillStyle=ink(.3);x.beginPath();x.arc(CX+176,CY-34,34,0,TAU);x.fill();x.save();x.globalCompositeOperation='destination-out';x.lineWidth=7;x.beginPath();x.ellipse(CX+176,CY-34,58,14,-.35,0,TAU);x.stroke();x.restore();
   x.translate(CX-14,CY+34);
   const part=(f,sh=.12)=>{wipe(()=>{f();x.fill()});x.fillStyle=ink(sh);f();x.fill();x.strokeStyle=ink(.95);x.lineWidth=6;f();x.stroke()};
   // pack, body, arms, helmet
   part(()=>{x.beginPath();x.roundRect?x.roundRect(-112,-40,224,190,26):x.rect(-112,-40,224,190)},.55);
   part(()=>{x.beginPath();x.moveTo(-86,-8);x.bezierCurveTo(-150,4,-172,70,-176,190);x.lineTo(-176,260);x.lineTo(176,260);x.lineTo(176,190);x.bezierCurveTo(172,70,150,4,86,-8);x.closePath()},.1);
   const sh=x.createLinearGradient(-176,0,176,0);sh.addColorStop(0,ink(.42));sh.addColorStop(.3,ink(.04));sh.addColorStop(.62,ink(.06));sh.addColorStop(1,ink(.6));x.fillStyle=sh;x.beginPath();x.moveTo(-86,-8);x.bezierCurveTo(-150,4,-172,70,-176,190);x.lineTo(-176,260);x.lineTo(176,260);x.lineTo(176,190);x.bezierCurveTo(172,70,150,4,86,-8);x.fill();
   x.strokeStyle=ink(.8);x.lineWidth=4.5;for(const s of[-1,1]){x.beginPath();x.moveTo(s*104,90);x.quadraticCurveTo(s*98,150,s*108,250);x.stroke();for(const q of[70,92,170,190]){x.beginPath();x.moveTo(s*(q>120?172:166),q);x.quadraticCurveTo(s*140,q+16,s*108,q+4);x.stroke()}}
   part(()=>{x.beginPath();x.rect(-56,66,112,74)},.22);x.fillStyle=ink(.9);for(const[a,b,w,h]of[[-44,78,34,20],[8,78,38,8],[8,94,38,8]])x.fillRect(a,b,w,h);for(const a of[-34,-8,18,40]){x.beginPath();x.arc(a,122,6.5,0,TAU);x.fill()}
   x.lineWidth=13;x.strokeStyle=ink(.92);for(const s of[-1,1]){x.beginPath();x.moveTo(s*48,100);x.bezierCurveTo(s*96,96,s*98,40,s*70,14);x.stroke()}x.save();x.globalCompositeOperation='destination-out';x.lineWidth=4;x.setLineDash([5,7]);for(const s of[-1,1]){x.beginPath();x.moveTo(s*48,100);x.bezierCurveTo(s*96,96,s*98,40,s*70,14);x.stroke()}x.restore();
   part(()=>{x.beginPath();x.ellipse(0,0,92,24,0,0,TAU)},.35);part(()=>{x.beginPath();x.ellipse(0,-92,112,108,0,0,TAU)},.06);
   {const h=x.createRadialGradient(-34,-128,20,0,-92,112);h.addColorStop(0,ink(0));h.addColorStop(.7,ink(.12));h.addColorStop(1,ink(.6));x.fillStyle=h;x.beginPath();x.ellipse(0,-92,112,108,0,0,TAU);x.fill()}
   part(()=>{x.beginPath();x.ellipse(4,-88,84,70,0,0,TAU)},.2);{const v=x.createLinearGradient(-60,-150,70,-20);v.addColorStop(0,ink(.95));v.addColorStop(.55,ink(.78));v.addColorStop(1,ink(.5));x.fillStyle=v;x.beginPath();x.ellipse(4,-88,78,64,0,0,TAU);x.fill()}
   // what he sees, in the visor: a moon and a line of hills
   wipe(()=>{x.beginPath();x.arc(34,-112,13,0,TAU);x.fill();x.globalAlpha=.75;x.beginPath();x.moveTo(-62,-66);x.quadraticCurveTo(-30,-92,-4,-66);x.quadraticCurveTo(22,-84,66,-60);x.quadraticCurveTo(20,-52,-62,-66);x.fill();x.globalAlpha=1;x.lineWidth=8;x.strokeStyle='#000';x.beginPath();x.ellipse(4,-88,62,49,0,3.35,4.3);x.stroke();x.lineWidth=5;x.beginPath();x.ellipse(4,-88,62,49,0,4.45,4.62);x.stroke()});
   part(()=>{x.beginPath();x.arc(-112,-88,20,0,TAU)},.5);part(()=>{x.beginPath();x.arc(112,-88,20,0,TAU)},.7);x.restore();
   // glass: rim and highlights
   x.strokeStyle=ink(.95);x.lineWidth=10;x.beginPath();x.arc(CX,CY,R,0,TAU);x.stroke();x.lineWidth=4;x.beginPath();x.arc(CX,CY,R+15,0,TAU);x.stroke();wipe(()=>{x.strokeStyle='#000';x.lineWidth=13;x.beginPath();x.arc(CX,CY,R-30,3.5,4.35);x.stroke();x.lineWidth=8;x.beginPath();x.arc(CX,CY,R-30,4.48,4.62);x.stroke();x.lineWidth=6;x.globalAlpha=.7;x.beginPath();x.arc(CX,CY,R-24,.35,.95);x.stroke()});}
  // ----- smoke rolling out of the globe, over the shoulder and down to the elbow -----
  smoke([[60,60,74],[190,34,66],[320,50,60],[450,26,56],[590,34,58],[720,52,64],[850,34,70],[960,66,70],[250,120,40],[800,126,44]],.9);
  smoke([[246,560,54],[318,622,62],[404,664,58],[492,690,64],[584,682,60],[668,650,62],[750,596,58],[806,530,42],[214,496,36],[360,560,46],[640,574,48],[446,606,50],[552,616,54]],1);
  smoke([[180,700,60],[270,740,66],[372,772,58],[470,790,62],[576,790,66],[680,764,60],[776,724,66],[858,680,50],[320,836,44],[650,850,46],[720,824,40],[250,820,36]],.95);
  smoke([[70,900,58],[160,880,52],[940,900,60],[850,850,52],[0,960,48],[892,960,44],[120,968,46]],.9);
  // ----- the wolf that looks at you, filling the outside of the forearm -----
  {x.save();x.translate(512,1240);x.scale(1.42,1.42);
   const half=[[0,-112],[34,-146],[58,-196],[112,-286],[140,-206],[150,-128],[184,-74],[158,-62],[204,-6],[170,2],[206,66],[166,66],[188,122],[146,114],[156,170],[114,152],[110,204],[78,182],[62,226],[34,214],[0,246]],P=[...half,...half.slice(1,-1).reverse().map(([a,b])=>[-a,b])],S=()=>poly(P);
   wipe(()=>{S();x.fill()});x.fillStyle=ink(.1);S();x.fill();
   const mask=(a,b)=>{const q=Math.abs(a),face=Math.exp(-Math.pow((q-72)/40,2)-Math.pow((b-70)/46,2)),muz=q<40&&b>-10&&b<130?.55:0,br=Math.exp(-Math.pow(a/20,2))*(b<20?.6:0);return Math.max(.08,Math.min(1,.3+.62*Math.max(0,(q-70)/110)+(b<-70?.3:0)+(b>150?.3:0)+br-face*.75-muz*.5))};
   fur(S,[-206,-290,412,540],5200,(a,b)=>b<-120?-1.57+a*.004:Math.atan2(b-(-30)+(b>40?60:20),a*1.35||.01),mask,24);
   for(const s of[-1,1]){x.save();x.scale(s,1);
    // inside of the ear, brow, eye, the edge of the muzzle
    x.fillStyle=ink(.72);poly([[66,-168],[110,-256],[126,-196],[128,-140],[96,-138]]);x.fill();
    x.fillStyle=ink(.82);x.beginPath();x.moveTo(20,-4);x.quadraticCurveTo(46,-46,112,-58);x.quadraticCurveTo(98,-34,96,-26);x.quadraticCurveTo(62,-28,34,10);x.quadraticCurveTo(26,20,20,-4);x.fill();
    wipe(()=>{x.beginPath();x.moveTo(36,2);x.quadraticCurveTo(58,-26,92,-22);x.quadraticCurveTo(76,6,36,2);x.fill()});x.strokeStyle=ink(.97);x.lineWidth=6;x.beginPath();x.moveTo(34,3);x.quadraticCurveTo(58,-27,95,-23);x.quadraticCurveTo(76,8,34,3);x.stroke();x.fillStyle=ink(.42);x.beginPath();x.arc(65,-10,10.5,0,TAU);x.fill();x.fillStyle=ink(1);x.beginPath();x.arc(65,-10,5.4,0,TAU);x.fill();wipe(()=>{x.beginPath();x.arc(69,-14,2.6,0,TAU);x.fill()});
    x.strokeStyle=ink(.6);x.lineWidth=4;x.beginPath();x.moveTo(26,14);x.bezierCurveTo(30,56,40,84,48,116);x.stroke();
    const g=x.createLinearGradient(20,0,66,0);g.addColorStop(0,ink(0));g.addColorStop(1,ink(.16));x.fillStyle=g;x.beginPath();x.moveTo(26,20);x.bezierCurveTo(32,60,44,86,52,120);x.lineTo(70,112);x.bezierCurveTo(60,70,50,40,40,14);x.fill();
    x.strokeStyle=ink(.95);x.lineWidth=6;x.beginPath();x.moveTo(0,173);x.bezierCurveTo(16,184,34,176,48,178);x.quadraticCurveTo(60,180,68,190);x.stroke();x.fillStyle=ink(.8);for(const[a,b]of[[34,140],[46,146],[42,130]]){x.beginPath();x.arc(a,b,2.4,0,TAU);x.fill()}x.restore()}
   x.fillStyle=ink(.96);x.beginPath();x.moveTo(-33,112);x.quadraticCurveTo(0,98,33,112);x.quadraticCurveTo(34,132,14,146);x.lineTo(0,154);x.lineTo(-14,146);x.quadraticCurveTo(-34,132,-33,112);x.fill();x.strokeStyle=ink(.96);x.lineWidth=6;x.beginPath();x.moveTo(0,150);x.lineTo(0,174);x.stroke();wipe(()=>{x.globalAlpha=.6;x.beginPath();x.ellipse(-9,113,12,4,-.12,0,TAU);x.fill()});
   x.strokeStyle=ink(.9);x.lineWidth=5;S();x.stroke();x.restore()}
  // ----- pines round the wrist, and smoke at their feet -----
  for(let i=0;i<15;i++){const a=(i+.5)*W/15+(rnd()-.5)*26,h=170+rnd()*150,b=1700;if(Math.abs(a-512)<175)continue;for(const o of[-W,0,W]){x.fillStyle=ink(.62+.25*(i&1));x.beginPath();x.moveTo(a+o,b-h);for(let q=1;q<=6;q++){const y=b-h+h*q/6,w=q*7.5;x.lineTo(a+o+w,y);x.lineTo(a+o+w*.45,y-3)}for(let q=6;q>=1;q--){const y=b-h+h*q/6,w=q*7.5;x.lineTo(a+o-w*.45,y-3);x.lineTo(a+o-w,y)}x.closePath();x.fill()}}
  smoke(Array.from({length:14},(_,i)=>[i*W/14+20,1706+(i%3)*14,48+(i*7%5)*4]),.85);
  // ----- years of sun: the ink has lifted in specks -----
  wipe(()=>{for(let i=0;i<5200;i++){x.globalAlpha=.1+rnd()*.3;x.beginPath();x.arc(rnd()*W,rnd()*H,.7+rnd()*2.1,0,TAU);x.fill()}for(let i=0;i<60;i++){const a=rnd()*W,b=rnd()*H,r=30+rnd()*70,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(0,0,0,.22)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}})}
 let m=null;const mat=()=>{if(m)return m;const c=document.createElement('canvas');c.width=1024;c.height=2048;const x=c.getContext('2d');x.scale(1,2048/H);draw(x);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,opacity:.84,depthWrite:false,skinning:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,shininess:4,specular:0x000000})};
 return{draw,mat,W,H}})();

const glsl=c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`};
// a loose basketball jersey: athletic chest, narrower waist, hanging free over the hips with long soft folds
function jerseyTop(c){const{cone:C,oval:O,block:B,join:U,cut:X,wrinkle:W}=BODY.sdf;
 const shell=U(.07,O([0,1.52,0],[.245,.165,.15]),O([0,1.34,.005],[.2,.2,.135]),C([0,1.3,0],[0,1.0,0],.18,.236),O([0,1.62,0],[.265,.07,.11]),O([0,1.6,.04],[.14,.1,.115]));
 const holes=U(.001,O([0,1.74,-.01],[.105,.13,.14]),O([.3,1.56,0],[.085,.145,.14]),O([-.3,1.56,0],[.085,.145,.14]),B([0,.82,0],[.5,.165,.4],.01));
 const hang=(x,y,z)=>{const a=Math.atan2(x,z),k=Math.max(0,Math.min(1,(1.45-y)/.35));return Math.sin(a*9+y*5)*k+Math.sin(y*34+x*22)*.35*(1-k)};
 return{f:X(W(shell,.0065,hang),holes),lo:[-.38,.94,-.3],hi:[.38,1.78,.3],s:.0215,bones:['hips','spine','chest','clavR','clavL','thighR','thighL'],soft:.06,c,pid:11}}
const jerseyPaint=(P,E)=>`if(pid==11.0){float nk=length(vec3(vBind.x/.105,(vBind.y-1.74)/.13,(vBind.z+.01)/.14)),ah=length(vec3((abs(vBind.x)-.3)/.085,(vBind.y-1.56)/.145,vBind.z/.14)),sd=abs(vBind.z);
  if(nk<1.24||ah<1.26||vBind.y<1.028||(sd<.03&&vBind.y<1.45))diffuseColor.rgb=${P};else if(nk<1.33||ah<1.35||vBind.y<1.042||(sd<.041&&vBind.y<1.45))diffuseColor.rgb=${E};}`;
// a tattoo right round one arm: the arm's own triangles, a hair above the skin, with the drawing wrapped from shoulder to wrist
function armWrap(geo){const P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]},a0=BODY.J.uarmL,h=BODY.J.handL,l=Math.hypot(h[0]-a0[0],h[1]-a0[1]),ux=(h[0]-a0[0])/l,uy=(h[1]-a0[1])/l,
  at=i=>{const x=P.getX(i)-a0[0],y=P.getY(i)-a0[1];return[.5+Math.atan2(P.getZ(i),x*uy-y*ux)/6.28319,1-(x*ux+y*uy+.05)/.72]};
 for(let t=0;t<ix.length;t+=3){const T=[ix[t],ix[t+1],ix[t+2]];if(!T.every(i=>Math.round(A.getZ(i)*32)===3&&P.getX(i)<0))continue;const q=T.map(at);if(q.every(v=>v[1]<0)||q.every(v=>v[1]>1))continue;for(const v of q)if(v[0]-q[0][0]>.5)v[0]-=1;else if(v[0]-q[0][0]<-.5)v[0]+=1;
  T.forEach((i,n)=>{for(let k=0;k<3;k++){out.position.push(P.array[i*3+k]+N.array[i*3+k]*.0025);out.normal.push(N.array[i*3+k])}out.uv.push(...q[n]);for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}})}
 const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(out[k],4):new THREE.Float32BufferAttribute(out[k],k==='uv'?2:k==='skinWeight'?4:3));return g}
// ---------- the baggy pants: enormous from the hip down, cloth stacked in ruffles at the knee, then gathered into a soft cuff on top of the shoe. Pot, and PJ's black outfit ----------
const CORD=0x25130b,WASHED=0x34588f;
// denim: the same pair in Pot's old washed blue jean cloth (PJ's black outfit)
// jorts: cut off open under the knee, from {colour, fade, thread, black} (Sky Shred), with the pocket higher and 10% smaller
function cords(skin,denim,jorts){const{ID,smooth,clamp}=BODY,hyp=Math.hypot,HEM=.445,CUFF=jorts?HEM:.158,TOP=.212,PY=jorts?.665:.56,PK=jorts?.9:1;
 const lerp=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
 const tube=(T,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(T,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))};
 const CX=y=>.176-.066*clamp((y-.55)/.45,0,1)-.034*smooth((.48-y)/.28),hips=tube([[.84,.214,.16],[.95,.202,.144],[1.03,.18,.115],[1.2,.15,.08]].map(q=>jorts?[q[0],q[1]*.965,q[2]*.88]:q),2.5);
 const pant=sx=>tube(jorts?[[.3,.152,.156],[.45,.158,.162],[.6,.152,.158],[.78,.13,.142],[.93,.106,.122],[1.02,.09,.1]]:[[.1,.073,.078],[TOP-.012,.077,.082],[TOP+.004,.074,.079],[.262,.108,.112],[.33,.136,.138],[.46,.15,.154],[.58,.15,.158],[.8,.13,.148],[.95,.112,.131],[1.02,.09,.1]],2.35,y=>sx*CX(y)),pl=pant(1),pr=pant(-1);
 // the ruffles: soft rolls that go most of the way round, set differently on each leg, strongest at the knee, a second set where the leg gathers over the cuff
 const fold=(x,y,z)=>{const a=Math.atan2(Math.abs(x)-CX(y),z),L=x<0,Y=jorts?y-.115:y,knee=(jorts?.8:1)*Math.exp(-Math.pow((Y-(L?.5:.455))/(L?.1:.12),2))*(.8+.2*Math.sin(a*(L?1:2)+(L?2.4:.5))),low=jorts?0:Math.exp(-Math.pow((y-.27)/.04,2)),rim=jorts?.55*smooth((.56-y)/.12)*Math.sin(a*(L?4:3)+(L?.6:1.9)):0,up=smooth((y-.6)/.1);
  return rim+knee*smooth((Math.abs(x)-.02)/.055)*((L?.68:.8)*Math.sin(y*(L?77:86)+(L?2.3:0)+Math.sin(a+x*2)*(L?-1.9:1.5)+Math.sin(a*2)*.6)+.2*Math.sin(a*(L?4:5)+y*(L?-17:20)))+low*(.36*Math.sin(a*(L?8:9)+(L?1.3:0))+.4*Math.sin(y*95+(L?2-a:a)))+up*.35*Math.sin(a*4+y*9)};
 const f=(x,y,z)=>{const h=Math.max(hips(x,y,z),.85-y,y-1.04),l=Math.max(Math.min(pl(x,y,z),pr(x,y,z)),y-.98,(y<.8?.02:.02-(y-.8)*.4)-Math.abs(x)),k=Math.max(.035-Math.abs(h-l),0)/.035,d=Math.min(h,l)-k*k*.035*.25;if(Math.abs(d)>.06)return d;
  // a cargo pocket stands off the outside of the left knee, with a flap over its top. The ruffles run up to it, not across it
  const pk=-x-CX(y)>.05?smooth((.1*PK-Math.abs(z))/.014)*smooth((.126*PK-Math.abs(y-PY))/.014):0,flap=pk*smooth((y-PY-.044*PK)/.012);return d-.0105*fold(x,y,z)*(1-.85*pk)-.019*pk-.007*flap};
 const w=(x,y,z)=>{const h=smooth((y-.84)/.18),S=x>0?'R':'L',T=x>0?'L':'R',c=Math.max(clamp(.5+Math.abs(x)/.05,0,1),smooth((.87-y)/.07)),k=jorts?.5*smooth((.64-y)/.2):smooth((.74-y)/.36),q=smooth((.2-y)/.17)*.4;return[[ID.hips,h],[ID['thigh'+S],(1-h)*c*(1-k)],[ID['shin'+S],(1-h)*c*k*(1-q)],[ID['foot'+S],(1-h)*c*k*q],[ID['thigh'+T],(1-h)*(1-c)]].filter(v=>v[1]>.004).slice(0,4)};
 skin.push({f,lo:[-.4,CUFF-.05,-.21],hi:[.36,1.2,.21],s:.0185,bones:['hips'],w,c:jorts?jorts.colour:denim?WASHED:CORD,pid:6,split:.8,trim:[(x,y)=>y<CUFF?[0,y-CUFF,0]:null]});
 const cx_=`.176-.066*clamp((y-.55)/.45,0.,1.)-.034*smoothstep(0.,1.,(.48-y)/.28)`;
 const pocket=`if(vBind.x<0.&&lx>.05){vec2 q=vec2(vBind.z,y-${PY.toFixed(3)})/${PK.toFixed(2)};float bx=max(abs(q.x)-.094,abs(q.y)-.12),fl=q.y-.042-.024*abs(q.x)/.094;if(bx<.012){if(abs(bx-.003)<.005)b*=.42;else if(bx<0.){
   if(abs(fl)<.0045)b*=.38;else if(fl<0.&&fl>-.02)b*=.72;else if(abs(bx+.009)<.0019||abs(fl-.01)<.0017)b=mix(b,th,.75);
   if(length(vec2(abs(q.x)-.06,q.y-.074))<.0105)b=vec3(.62,.55,.42)*(.7+.5*step(q.y-.075,0.));}}}`;
 if(jorts)return` else if(pid==6.0){vec3 b=diffuseColor.rgb,wash=${jorts.fade},th=${jorts.thread};float x_=abs(vBind.x),y=vBind.y,cx=${cx_},lx=x_-cx,an=atan(lx,vBind.z),far=length(fwidth(vBind))*1.;
  // the weave: fine slanted twill with uneven yarns, lost far away
  float near=1.-smoothstep(.0011,.0034,far),yarn=fract(sin(floor(an*62.)*12.98)*437.5),tw=sin((an*.15*1050.)+y*1050.);b*=1.+near*(.085*tw+.13*(yarn-.5));
  // cloudy wear, a strong fade down the front and back of the thighs, whiskers at the hip and honeycombs behind the knee
  float cl=sin(vBind.x*37.+y*15.+sin(vBind.z*23.))*sin(y*31.+vBind.z*27.+sin(vBind.x*19.)*1.3);b*=1.+.1*cl;
  float fade=exp(-pow(lx/.07,2.)-pow((y-.68)/.18,2.));b=mix(b,wash,fade*${jorts.black?'.42':'.5'}*(.86+.14*cl));
  float whisk=smoothstep(.5,1.,sin(y*78.+lx*30.+sin(lx*40.)*.6))*smoothstep(.13,.04,abs(y-.86))*step(vBind.z,-.02);b=mix(b,wash,whisk*.3);
  float L=step(vBind.x,0.),wv=sin(mix(y*86.-9.9+sin(an+vBind.x*2.)*1.5,y*77.-6.6-sin(an+vBind.x*2.)*1.9,L)),st=smoothstep(.76,.62,y)*smoothstep(.44,.5,y);b=mix(b,wash,.2*st*smoothstep(.45,1.,wv));b*=1.-.14*st*smoothstep(-.1,.9,-wv);
  // side seam: a raised fold with puckers and two rows of stitching
  float dash=step(.28,fract(y*62.));if(lx>.03&&!(vBind.x<0.&&abs(y-${PY.toFixed(3)})<${(.124*PK).toFixed(3)})){float z_=abs(vBind.z);if(z_<.012)b*=.84+.1*sin(y*190.);b=mix(b,wash,.3*smoothstep(.012,.016,z_)*smoothstep(.026,.018,z_)*(.5+.5*sin(y*150.)));if(abs(z_-.0135)<.0018)b=mix(b,th,.8*mix(1.,dash,near));}
  // the hem: roped where it was turned, one row of stitching, and a frayed edge
  float h=y-${HEM.toFixed(3)},rope=.5+.5*sin(an*46.+h*160.),fz=fract(sin(floor(an*70.)*91.7)*437.6);if(h<.03){b=mix(b*.86,wash,.42*rope*smoothstep(.03,.02,h));if(abs(h-.03)<.0022)b*=.6;}if(abs(h-.0245)<.0018)b=mix(b,th,.85*mix(1.,step(.28,fract(an*24.)),near));if(h<.004+.007*fz)b=mix(b,wash*1.25+.08,.75);
  if(x_<.004&&y>.84)b*=.6;if(vBind.z<-.05&&y>.84&&abs(vBind.x-.022)<.0018)b=mix(b,th,.7);
  // front pockets: a curved edge with a rivet at each end
  if(vBind.z<-.02&&y>.8){float pc=length(vec2(lx-.075,(y-1.0)*.62))-.092;if(abs(pc)<.003)b*=.6;else if(abs(pc-.008)<.0018||abs(pc-.014)<.0016)b=mix(b,th,.75);}
  if(vBind.z>.07){vec2 q=vec2(lx,y-.875);float bx=max(abs(q.x)-.06,max(q.y-.06,-q.y-.06-.35*(.06-abs(q.x))));if(abs(bx-.004)<.0035)b*=.66;if(abs(bx+.002)<.0018||abs(bx+.009)<.0016)b=mix(b,th,.8);if(bx<0.&&abs(q.y-.012-.3*abs(q.x))<.0018)b=mix(b,th,.7);if(bx<-.01)b=mix(b,wash,.16*(.5+.5*cl));if(length(vec2(abs(q.x)-.055,q.y-.055))<.006)b=vec3(.62,.42,.22);}
  ${pocket}
  if(!gl_FrontFacing)b*=.36;diffuseColor.rgb=b;}`;
 if(denim)return` else if(pid==6.0){vec3 b=diffuseColor.rgb;float x_=abs(vBind.x),y=vBind.y,cx=${cx_},lx=x_-cx,an=atan(lx,vBind.z);
  float gr=sin(vBind.x*41.+y*13.)*sin(y*37.+vBind.z*29.)*.5+.5;b*=.92+.11*gr;
  float fade=exp(-pow(lx/.075,2.)-pow((y-.66)/.26,2.));b=mix(b,vec3(.56,.68,.82),fade*.5);
  float whisk=smoothstep(.55,1.,sin(y*70.+lx*24.))*smoothstep(.14,.05,abs(y-.86))*step(vBind.z,-.02);b=mix(b,vec3(.62,.73,.85),whisk*.16);
  float st=smoothstep(.62,.36,y);b*=1.-.15*st*smoothstep(-.2,.9,-sin(vBind.x<0.?y*77.+2.3-sin(an+vBind.x*2.)*1.9:y*86.+sin(an+vBind.x*2.)*1.5));
  vec3 th=vec3(.72,.53,.27);if(lx>.03&&y>.25&&!(vBind.x<0.&&abs(y-${PY.toFixed(3)})<${(.124*PK).toFixed(3)})){if(abs(vBind.z)<.012)b*=.84;if(abs(abs(vBind.z)-.014)<.0017)b=mix(b,th,.65);}
  if(y<${TOP.toFixed(3)})b*=.86;if(abs(y-${TOP.toFixed(3)})<.004)b*=.5;else if(abs(y-${(CUFF+.012).toFixed(3)})<.0022)b=mix(b,th,.8);
  if(x_<.004&&y>.84)b*=.6;
  if(vBind.z>.08){vec2 q=vec2(lx,y-.86);float bx=max(abs(q.x)-.062,max(q.y-.062,-q.y-.062-.35*(.062-abs(q.x))));if(abs(bx)<.0021)b=mix(b,th,.85);if(bx<0.&&abs(q.y-.012-.3*abs(q.x))<.0019)b=mix(b,th,.7);}
  ${pocket}
  if(!gl_FrontFacing)b*=.35;diffuseColor.rgb=b;}`;
 // the cloth: raised cords running down the leg with a dark groove between, and the nap rubbed lighter in patches
 return` else if(pid==6.0){vec3 b=diffuseColor.rgb;float x_=abs(vBind.x),y=vBind.y,cx=.176-.066*clamp((y-.55)/.45,0.,1.)-.034*smoothstep(0.,1.,(.48-y)/.28),lx=x_-cx,an=atan(lx,vBind.z);
  float nap=sin(vBind.x*23.+y*9.+sin(vBind.z*17.))*sin(y*21.+vBind.z*19.+sin(vBind.x*13.)*1.4),fz=fract(sin(dot(floor(vBind*420.),vec3(12.9,78.2,37.7)))*4375.5);
  float cuff=step(y,${TOP.toFixed(3)}),u=an*14.+.12*sin(y*60.),g=fract(u),rib=smoothstep(.0,.26,g)*smoothstep(1.,.62,g),wide=length(fwidth(vBind.xz))*110.,near=1.-smoothstep(.45,1.3,wide);
  b*=1.+.26*nap+.1*(fz-.5)*near;b=mix(b,b*mix(.34,1.22+.26*smoothstep(.3,.5,g)*smoothstep(.72,.5,g),rib),near);
  float st=smoothstep(.62,.36,y)*smoothstep(.3,.36,y);b*=1.-.12*st*smoothstep(-.2,.9,-sin(vBind.x<0.?y*77.+2.3-sin(an+vBind.x*2.)*1.9:y*86.+sin(an+vBind.x*2.)*1.5));
  vec3 th=vec3(.24,.14,.085);if(lx>.03&&abs(vBind.z)<.007&&y>.25&&!(vBind.x<0.&&abs(y-${PY.toFixed(3)})<${(.124*PK).toFixed(3)}))b*=.6;
  if(abs(y-${TOP.toFixed(3)})<.004)b*=.42;else if(cuff>.5&&abs(y-${(CUFF+.012).toFixed(3)})<.0022)b=mix(b,th,.7);
  if(x_<.004&&y>.84)b*=.55;
  if(vBind.z>.08){vec2 q=vec2(lx,y-.86);float bx=max(abs(q.x)-.062,max(q.y-.062,-q.y-.062-.35*(.062-abs(q.x))));if(abs(bx)<.0021)b=mix(b,th,.8);else if(abs(bx-.004)<.003)b*=.7;}
  ${pocket}
  if(!gl_FrontFacing)b*=.35;diffuseColor.rgb=b;}`}
// ---------- terry sweatband: a thick, straight tube with soft rolled ends ----------
function sweatband(e,h){const l=Math.hypot(h[0]-e[0],h[1]-e[1],h[2]-e[2]),d=[0,1,2].map(i=>(h[i]-e[i])/l);return(x,y,z)=>{const p=[x-e[0],y-e[1],z-e[2]],t=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],r=Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t),a=r-.044,b=Math.abs(t-l*.885)-.032;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-.018}}
// its cloth: rows of little loops in wavering ribs along the arm, dark between them. Far off it fades to the plain colour so it never shimmers
const TERRY=()=>{const e=BODY.J.farmR,h=BODY.J.handR,l=Math.hypot(h[0]-e[0],h[1]-e[1],h[2]-e[2]),v=[0,1,2].map(i=>((h[i]-e[i])/l).toFixed(4));return` else if(pid==18.0){
  vec3 q=vec3(abs(vBind.x)-${e[0].toFixed(4)},vBind.y-${e[1].toFixed(4)},vBind.z-${e[2].toFixed(4)}),d=vec3(${v});float t=dot(q,d);q-=d*t;float an=atan(q.z,dot(q,vec3(d.y,-d.x,0.)));
  float u=an*7.64+.22*sin(t*230.+an*3.),c=floor(u),j=fract(sin(c*91.7)*437.6),w=t*215.+j*7.+.5*sin(t*90.+c*2.1),n=fract(sin(dot(vec2(c,floor(w)),vec2(12.99,78.23)))*4375.5);
  vec2 g=vec2(fract(u)-.5,fract(w)-.5);float loop=smoothstep(.62,.12,length(g*vec2(1.05,1.15))),near=1.-smoothstep(.35,1.1,max(fwidth(t*215.),fwidth(q.x*170.)+fwidth(q.z*170.)));
  diffuseColor.rgb*=mix(1.,mix(.42,1.3+.28*n,loop),near);}`};
function pjSpec(name){const o=FIT[name],{cone:C,oval:O,block:B,join:U,cut:X,wrinkle:W,carve:V}=BODY.sdf,SKIN=0xe0a47a,HAIR=0x2b1a12,DENIM=0x3f6db3,base=BODY.human({skin:SKIN,top:null,sleeve:0,pants:null,pants_len:.58,shoe:o.shoe,sole:0xe9e4da,boot:.2,shoeK:1.06,arm:1.02,neck:1.04}),skin=o.kick?base.filter(q=>q.pid!==8&&q.pid!==9).map(q=>q.pid===7?{...q,f:(x,y,z)=>Math.max(q.f(x,y,z),.24-y)}:q):[...base];if(o.kick){KICK.add(skin,'R',1,o.kick);KICK.add(skin,'L',-1,o.kick)}
 skin.push(jerseyTop(o.jersey));
 // very baggy denim shorts: wide straight legs that end just under the knee, open at the hem
 // each leg of the shorts belongs to its own thigh, so the wide inner sides never pull at each other
 const shortsW=(x,y,z)=>{const{ID,smooth,clamp}=BODY,h=smooth((y-.84)/.18),S=x>0?'R':'L',T=x>0?'L':'R',c=y<.8?1:clamp(.5+Math.abs(x)/.05,0,1),k=.55*smooth((.66-y)/.22);return[[ID.hips,h],[ID['thigh'+S],(1-h)*c*(1-k)],[ID['shin'+S],(1-h)*c*k],[ID['thigh'+T],(1-h)*(1-c)]].filter(q=>q[1]>.004)};
 const HEM=.465,leg0=s=>C([s*.1,1.0,.004],[s*.184,.4,.004],.12,.17),leg=s=>{const f=leg0(s);return(x,y,z)=>Math.max(f(x,y,z),(y<.84?.034:.034-(y-.84)*.6)-s*x)},crease=(x,y,z)=>Math.sin(Math.atan2(x-Math.sign(x)*.17,z)*5+y*9)*.9+Math.sin(y*30+z*16+x*8)*.55*Math.max(0,Math.min(1,(.95-y)/.2));
 const cordPaint=o.cords?cords(skin,true):'';if(!o.cords)skin.push({f:X(W(U(.045,C([-.055,1.02,0],[.055,1.02,0],.135,.135),leg(1),leg(-1)),.0085,crease),B([0,1.3,0],[.5,.21,.4],.005)),lo:[-.44,HEM-.05,-.28],hi:[.44,1.2,.28],s:.0225,bones:['hips','thighR','thighL','shinR','shinL'],soft:.036,c:DENIM,pid:12,split:.8,w:shortsW,trim:[(x,y)=>y<HEM?[0,y-HEM,0]:null]});
 for(const s of['R','L']){const X0=(s==='R'?1:-1)*.14;skin.push({f:o.kick?U(.02,C([X0,.25,.002],[X0,.15,.01],.069,.049),C([X0,.15,.01],[X0,.12,.01],.047,.03)):C([X0,.25,0],[X0,.14,0],.066,.06),lo:[X0-.1,.06,-.1],hi:[X0+.1,.34,.1],s:o.kick?.0165:.02,bones:o.kick?['shin'+s,'foot'+s]:['shin'+s],soft:.03,c:o.kick?0xdedee2:0xf2efe8});
  const e=BODY.J['farm'+s],h=BODY.J['hand'+s];skin.push({f:sweatband(e,h),lo:[Math.min(e[0],h[0])-.09,h[1]-.06,-.09],hi:[Math.max(e[0],h[0])+.09,h[1]+.16,.09],s:.0125,bones:['farm'+s],c:o.band,pid:18})}
 // dark hair: short sides, fuller swept top with a few chunky locks
 const cap=X(U(.03,O([0,1.99,.014],[.146,.15,.155]),O([.015,2.085,-.045],[.108,.052,.1])),U(.02,B([0,1.86,-.15],[.22,.135,.1],.04),O([0,1.79,0],[.2,.12,.22]),O([.15,1.95,-.012],[.05,.062,.05]),O([-.15,1.95,-.012],[.05,.062,.05])));
 const locks=[[-.085,2.075,-.09,.034,-.03],[-.035,2.1,-.115,.04,-.02],[.025,2.112,-.12,.042,.012],[.08,2.09,-.1,.036,.03]].map(([x,y,z,r,d])=>C([x-d*1.5,y+.012,z+.13],[x+d,y-.012,z-.02],r,r*.72));
 skin.push({f:U(.012,cap,...locks),lo:[-.19,1.82,-.2],hi:[.19,2.18,.2],s:.0165,bones:['head'],c:HAIR,dy:BODY.HEAD_DROP});
 const P=glsl(o.trim),E=glsl(o.edge),paint=`${jerseyPaint(P,E)}
 else if(pid==12.0){if(vBind.y>1.05)diffuseColor.rgb=${P};else{float seam=abs(vBind.z),hem=abs(vBind.y-${(HEM+.04).toFixed(3)}),pk=abs(length(vec2(seam*.9,vBind.y-1.03))-.115);diffuseColor.rgb*=1.0-.16*smoothstep(.5,.0,abs(vBind.y-.75));
   if(vBind.y<${(HEM+.018).toFixed(3)})diffuseColor.rgb*=1.18;if(abs(vBind.x)>.12&&(seam<.004||(pk<.0035&&vBind.y<1.03&&vBind.y>.92)))diffuseColor.rgb=vec3(.72,.55,.27);else if(hem<.004)diffuseColor.rgb=vec3(.72,.55,.27);}if(!gl_FrontFacing)diffuseColor.rgb*=.4;}
 else if(pid==5.0){float st=smoothstep(1.813,1.801,vBind.y)*smoothstep(1.72,1.74,vBind.y)*smoothstep(.0,-.04,vBind.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.2,.15),st*.5);}
${TERRY()}${cordPaint}
${o.kick?KICK.paint(o.kick,o.acc):` else if(pid==8.0){if(vBind.z>.052||(vBind.y<.078&&vBind.z<-.17))diffuseColor.rgb=${glsl(o.heel)};else if(abs(vBind.y-.1+vBind.z*.12)<.013&&abs(vBind.z+.03)<.08)diffuseColor.rgb=${glsl(o.flash)};}`}`;
 // the number, pressed onto the jersey front and back
 const decal=geo=>{const P_=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]};
  for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]];if(!tri.every(i=>Math.round(A.getZ(i)*32)===11&&Math.abs(P_.getX(i))<.16&&P_.getY(i)>1.22&&P_.getY(i)<1.58&&Math.abs(N.getZ(i))>.2))continue;const f=N.getZ(ix[t])<0?-1:1;
   for(const i of tri){for(let k=0;k<3;k++){out.position.push(P_.array[i*3+k]+N.array[i*3+k]*.004);out.normal.push(N.array[i*3+k])}out.uv.push(.5+f*P_.getX(i)/.25,(P_.getY(i)-1.265)/.25);for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}}}
  const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(out[k],4):new THREE.Float32BufferAttribute(out[k],k==='uv'?2:k==='skinWeight'?4:3));return g};
 let dm=null;const decalMat=()=>{if(dm)return dm;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='900 210px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle=o.ring;x.strokeText('8',128,138);x.fillStyle=o.num;x.fillText('8',128,138);
  return dm=new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(c),transparent:true,alphaTest:.4,skinning:true,polygonOffset:true,polygonOffsetFactor:-2,emissive:0x202020,shininess:8})};
 return{tag:-1,skin,body:BODY.face({skin:SKIN,iris:0x3a2417,brow:HAIR,scowl:.12}),paint,decal,decalMat,tuck:'pid==12.0?.12*smoothstep(.86,.97,position.y):0.0',print:armWrap,printMat:SLEEVE.mat,sleeveArt:SLEEVE.mat,sleeveFull:true,longSleeve:{c:SKIN,pid:3,r:.04,off:0,cuff:o.band,cuffPid:18}}}
// ---------- the flame beanie: a knitted shell shaped on the skull, with the flames worked stitch by stitch ----------
// each row of stitches from the hem up: where the flame starts and stops, for one half of the hat (86 stitches); the back repeats the front
const KNIT="(~|(~|(~|(~|(~|(~|(~|(~|(~|(~|(IO~|(HP~|(GQ~|(FR~|(8;FRlqz|,9<ES]^jqz|.:<ES\\_irz|/;=ES[_hrz|0;=ES[^grz|0<>FSZ]frz|0=?FRZ\\er{|0>AFRY[fr{|19<?BGQXZer{|18BGQV^er{|18CGPV^es{|18DHPU^es{|18DHPU_ds{|28CHPU_ds{|38DHQU^dsz|38CHQV^csz|38CGQV^csz|4:CGQV^bsy|4:CGRV]asy|4:SV[asx|4:[asx|5;[asx|5;[asw|5<Zasw|6=Y`sv|6=Zasv|7>Y`|8>Y_|9>Z_|9>Z_|:>Z^|||||||||||||||||||";
const BEANIE=(()=>{const{oval:O,join:U,cut:X}=BODY.sdf,cy=1.985,W=172,H=64;
 const shell=U(.045,O([0,1.985,.01],[.158,.17,.17]),O([0,2.035,.018],[.15,.158,.163]),O([0,2.115,.034],[.125,.1,.128])),rim=z=>1.995-.2*z;
 const f=(x,y,z)=>Math.max(shell(x,y,z),(rim(z)-y)*.98);
 // rings of points marched out to the shell, hem to crown
 function geo(N=56,R=18,up=.004){const pos=[],uv=[],idx=[],at=(a,e)=>{ // e 0 hem .. 1 crown
   const s=Math.sin(a),c=-Math.cos(a),z0=.012;if(e>=.999){let t=0;for(let q=.1;q<.4;q+=.002)if(shell(0,cy+q,z0+.02)<0)t=q;return[0,cy+t+up,z0+.02]}
   const yh=rim(z0+c*.165),el=Math.asin(BODY.clamp((yh-cy)/.17,-1,1)),ph=el+(Math.PI/2-el)*e,cp=Math.cos(ph),sp=Math.sin(ph);let lo=.05,hi=.3;for(let i=0;i<18;i++){const m=(lo+hi)/2;if(shell(s*cp*m,cy+sp*m,z0+c*cp*m)<0)lo=m;else hi=m}
   // gathers where the crown is sewn shut, and a soft rolled hem
   const g=-.0035*Math.pow(Math.abs(Math.cos(a*2)),14)*BODY.smooth((e-.55)/.4),r=lo+up+g-(e<.02?.0045:0)+.003*Math.exp(-Math.pow((e-.09)/.06,2));return[s*cp*r,cy+sp*r,z0+c*cp*r]};
  for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){const e=j/R;pos.push(...at(i/N*Math.PI*2,e));uv.push(1+34.5/W-i/N,e)}
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<=R;j++){const p=j*(N+1),q=p+N;for(let c=0;c<3;c++){const v=(n.array[p*3+c]+n.array[q*3+c])/2;n.array[p*3+c]=n.array[q*3+c]=v}}
  let c=V_(0,0,0);for(let i=0;i<=N;i++)n.setXYZ(R*(N+1)+i,0,1,0);return g}
 const V_=(x,y,z)=>new THREE.Vector3(x,y,z);
 // 0 black, 1 yellow edge, 2 red
 function stitches(){const m=[],rows=KNIT.split('|');for(let j=0;j<H;j++){const r=new Uint8Array(W),q=rows[j]||'';for(let i=0;i<q.length;i+=2)for(let c=q.charCodeAt(i)-40;c<q.charCodeAt(i+1)-40;c++)r[c]=r[c+86]=1;m.push(r)}
  return m.map((r,j)=>r.map((v,i)=>!v?0:(j&&!m[j-1][i])||(j<H-1&&!m[j+1][i])||!r[(i+1)%W]||!r[(i+W-1)%W]?1:2))}
 // every stitch is a small V of yarn. `px` is its size in pixels
 function paint(px=8,height=false,ink,art){const S=art||stitches(),c=document.createElement('canvas');c.width=W*px;c.height=H*px;const x=c.getContext('2d'),C=[['#17161a','#26242b'],['#e8b422','#ffd84a'],['#b3141a','#d8262a']];if(ink)C.splice(0,3,...ink);x.fillStyle=height?'#000':'#0b0a0c';x.fillRect(0,0,c.width,c.height);x.lineCap='round';
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=S[j][i],X0=i*px,Y0=c.height-(j+1)*px;for(const s of[0,1]){const xa=X0+px*(s?.93:.07),xb=X0+px*.5;for(let q=0;q<2;q++){x.strokeStyle=height?(q?'#fff':'#777'):C[v][q];x.lineWidth=px*(q?.2:.46);x.beginPath();x.moveTo(xa+(s?-1:1)*px*.05,Y0+px*.02);x.lineTo(xb+(s?1:-1)*px*.14,Y0+px*1.0);x.stroke()}}}
  return c}
 // Pot's own art: a throw, drawn in a few loose, broken strokes that run right round the hat. An open ring with three dabs, long trails behind it,
 // and leaning shapes of two lines each that never close. Points are in cm: across from the middle of the forehead, up from the hem
 function throwArt(){const m=Array.from({length:H},()=>new Uint8Array(W));let s=77;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const dab=(x,y,r)=>{for(let j=0;j<H;j++)for(let q=-4;q<=4;q++){const i=Math.round(34.5+x/.59)+q,dx=(i-34.5)*.59-x,dy=(j+.5)*.39-y;if(dx*dx+dy*dy<r*r*(.8+rnd()*.4))m[j][((i%W)+W)%W]=1}};
  // a stroke through the points: pressed in the middle, lifted at both ends
  const line=(p,w=.55)=>{const C=[];for(let k=0;k<p.length-1;k++){const a=p[Math.max(0,k-1)],b=p[k],c=p[k+1],d=p[Math.min(p.length-1,k+2)];for(let t=0;t<1;t+=.03){const h=[0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t));C.push(h)}}
   C.forEach((q,n)=>{const u=n/(C.length-1);dab(q[0],q[1],w*(.62+.38*Math.sin(Math.PI*Math.min(1,u*1.15))))})};
  const arc=(x,y,R,a,b,w)=>line(Array.from({length:14},(_,k)=>{const t=a+(b-a)*k/13;return[x+Math.cos(t)*R*1.04,y+Math.sin(t)*R]}),w);
  const PIN=[[0,.07],[.13,.13],[.32,.165],[.52,.105],[.66,.06],[.8,.088],[.93,.062],[1,.012]];
  const lean=(x,y,h,a,from,to)=>{const c=Math.cos(a),n=Math.sin(a),P=(t,q)=>[x+n*t*h+c*q*h,y+c*t*h-n*q*h],side=(k,lo,hi)=>line(PIN.filter(v=>v[0]>=lo&&v[0]<=hi).map(v=>P(v[0],k*v[1])),.5);side(-1,from[0],from[1]);side(1,to[0],to[1])};
  arc(-6.6,8.2,5.6,-.35,3.7,.85);arc(-6.4,8,5.4,4.1,5.35,.7);dab(-5.6,11,.8);dab(-3.5,9.7,.75);dab(-5.2,8.3,.75);
  line([[-13.6,11.4],[-18,14.6],[-24,15.2],[-31,12.4],[-36,12.8]],.8);line([[-14,7.2],[-20,8.6],[-27,7]],.72);line([[-10.6,2.6],[-16,2.2],[-22,3.6],[-30,2.4]],.75);
  lean(4.6,1.8,14.5,.2,[0,1],[.13,.8]);lean(13.4,8.6,12.5,.95,[.13,1],[0,.66]);lean(13,3.3,12.5,1.62,[0,.8],[.32,1]);
  line([[.6,17.6],[2.4,15.6],[3,13.2]],.6);lean(31.5,2.6,13.5,-.35,[0,1],[.3,1]);line([[36.5,13.8],[41,15],[46,12.6]],.75);arc(45,6,4.2,1.9,5.2,.7);return m}
 let mat=null,mat2=null,mat3=null;
 const dye=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return new THREE.MeshPhongMaterial({map:t,skinning:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.13,specular:0x0c0a0a,shininess:6})};
 return{f,shell,geo,paint,stitches,throwArt,rim,bone:()=>mat3||(mat3=dye(paint(8,false,[['#141316','#232228'],['#aaa69f','#dcd8d0']],throwArt()))),violet:()=>mat2||(mat2=dye(paint(8,false,[['#17161a','#26242b'],['#a9adb8','#d3d6de'],['#2b2566','#3a3285']]))),
  worn:()=>{const g=geo(),n=g.attributes.position.count,p=g.attributes.position;for(let i=0;i<n;i++)p.setY(i,p.getY(i)+BODY.HEAD_DROP);const si=new Uint8Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=BODY.ID.head;sw[i*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return g},
  mat:()=>{if(mat)return mat;const t=new THREE.CanvasTexture(paint(8));t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return mat=new THREE.MeshPhongMaterial({map:t,skinning:true,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.13,specular:0x0c0a0a,shininess:6})}}})();
// a slim, low slip-on on a flat sole
function slipOn(skin_,s,sx,upper,sole,k=1){const skin={push:q=>{const f=q.f,X=sx*.14,g=v=>[X+(v[0]-X)*k,v[1]*k,v[2]*k];skin_.push(k===1?q:{...q,f:(x,y,z)=>k*f(X+(x-X)/k,y/k,z/k),lo:g(q.lo),hi:g(q.hi)})}};const{cone:C,join:U}=BODY.sdf,{smooth,clamp}=BODY,X0=sx*.14;
  const plan=(x,z)=>{const a=C([X0,0,.055],[X0+sx*.004,0,-.05],.05,.054),b=C([X0+sx*.004,0,-.05],[X0+sx*.002,0,-.168],.054,.05);return U(.02,a,b)(x,0,z)};
  const top=z=>.05+.062*smooth((z+.2)/.17),up=(x,y,z)=>{const a=plan(x,z)+.003+Math.max(0,y-.045)*.24,b=y-top(z),h=clamp(.5+.5*(b-a)/.035,0,1);return a+(b-a)*h+.035*h*(1-h)};
  skin.push({f:(x,y,z)=>Math.max(up(x,y,z),.02-y),lo:[X0-.08,.015,-.24],hi:[X0+.08,.135,.13],s:.0125,bones:['foot'+s],c:upper,pid:8});
  skin.push({f:(x,y,z)=>{const a=plan(x,z)-.006,b=Math.abs(y-.021)-.021;return Math.max(a,b)},lo:[X0-.085,-.005,-.245],hi:[X0+.085,.05,.135],s:.0145,bones:['foot'+s],c:sole,pid:9})}
// ---------- Sky Shred: surfer-skater, lean and square-shouldered. Oversized tee, wide jorts, tube socks, checkered slip-ons, flame beanie ----------
const SKY={skyshred:{tee:0x586a82,pants:0x5b81a8,black:0},skyshredB:{tee:0x1c1d22,pants:0x5e6066,black:1},skyshredH:{tee:0x247a1e,pants:0x5b81a8,black:0,hockey:1}};
// the hockey jersey's own artwork: a crest for the chest, a name and number for the back
const HKY={P:'#322a78',L:'#6a60c0',S:'#f3b322',G:'#b98a2a',K:'#131217'};
const jerseyMat=(draw,W=1024)=>{let m=null;return()=>{if(m)return m;const c=document.createElement('canvas');c.width=W;c.height=1024;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,alphaTest:.3,skinning:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:0x161616,shininess:5,specular:0x000000})}};
const crestMat=jerseyMat(x=>{const{P,L,S,G,K}=HKY;x.lineJoin=x.lineCap='round';
 // a burning puck
 const fl=(k,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(512-262*k,470);x.bezierCurveTo(512-300*k,330,512-200*k,300,512-236*k,300-190*k);x.bezierCurveTo(512-120*k,300-90*k,512-150*k,250,512-92*k,268);x.bezierCurveTo(512-104*k,170,512-40*k,300-190*k,512+22*k,300-262*k);x.bezierCurveTo(512+16*k,300-120*k,512+96*k,220,512+88*k,280);x.bezierCurveTo(512+150*k,240,512+130*k,300-100*k,512+216*k,300-176*k);x.bezierCurveTo(512+196*k,310,512+308*k,350,512+262*k,470);x.closePath();x.fill()};
 const stick=(a,f)=>{x.save();x.translate(512,520);x.rotate(a);f();x.restore()};
 // stick one way, skateboard the other
 stick(-.78,()=>{for(const[w,c]of[[62,K],[46,S],[26,K]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-500,0);x.lineTo(400,0);x.quadraticCurveTo(446,0,458,-44);x.lineTo(476,-130);x.stroke()}x.strokeStyle=S;x.lineWidth=20;for(const q of[-488,-456,-424]){x.beginPath();x.moveTo(q,-14);x.lineTo(q+14,14);x.stroke()}});
 stick(.78,()=>{const deck=g=>{x.beginPath();x.moveTo(-400,-44-g);x.lineTo(400,-44-g);x.arc(400,0,44+g,-Math.PI/2,Math.PI/2);x.lineTo(-400,44+g);x.arc(-400,0,44+g,Math.PI/2,Math.PI*1.5);x.closePath()};deck(24);x.fillStyle=K;x.fill();deck(12);x.fillStyle=S;x.fill();deck(0);x.fillStyle=P;x.fill();x.fillStyle=S;for(const q of[-345,345])for(const u of[-22,22])for(const v of[-20,20]){x.beginPath();x.arc(q+u,v,7,0,7);x.fill()}});
 x.save();x.translate(512,500);x.scale(.74,.74);x.translate(-512,-470);fl(1.12,K);fl(1.04,S);fl(.95,P);fl(.62,L);
 const puck=(g,c,d)=>{x.fillStyle=c;x.beginPath();x.ellipse(512,470,262+g,92+g,0,Math.PI,0);x.lineTo(774+g,590);x.ellipse(512,590,262+g,92+g,0,0,Math.PI);x.closePath();x.fill()};puck(26,K);puck(14,S);puck(0,'#26242d');x.fillStyle='#3a3745';x.beginPath();x.ellipse(512,470,262,92,0,0,7);x.fill();x.strokeStyle=G;x.lineWidth=7;x.beginPath();x.ellipse(512,470,196,62,0,0,7);x.stroke();
 // angry eyes and a grin on the rim
 x.fillStyle=S;for(const q of[-1,1]){x.beginPath();x.moveTo(512+q*36,590);x.lineTo(512+q*166,548);x.quadraticCurveTo(512+q*150,622,512+q*72,618);x.closePath();x.fill();x.save();x.fillStyle=K;x.beginPath();x.arc(512+q*96,596,15,0,7);x.fill();x.restore()}
 x.strokeStyle=S;x.lineWidth=13;x.beginPath();x.moveTo(420,642);x.quadraticCurveTo(512,672,604,642);x.stroke();x.restore();
 // lettering
 x.textAlign='center';x.font='italic 900 176px Impact,"Arial Black","Liberation Sans",sans-serif';x.save();x.translate(512,900);x.transform(1,-.07,0,1,0,0);for(const[w,c]of[[46,K],[28,P]]){x.lineWidth=w;x.strokeStyle=c;x.strokeText('SHRED',0,0)}x.fillStyle=S;x.fillText('SHRED',0,0);x.restore()});
const nameMat=jerseyMat(x=>{const{P,S,K}=HKY;x.textAlign='center';x.lineJoin='miter';x.miterLimit=3;
 // block digits, drawn as cut corners rather than a font so they look the same everywhere
 const poly=(pts,X,Y,k)=>{x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](X+a*k,Y+b*k));x.closePath()};
 const six=[[.8,0],[3.2,0],[4,.8],[4,2.1],[2.7,2.1],[2.7,1.35],[1.3,1.35],[1.3,2.75],[3.2,2.75],[4,3.55],[4,6.2],[3.2,7],[.8,7],[0,6.2],[0,.8]],hole=[[1.3,4.05],[2.7,4.05],[2.7,5.65],[1.3,5.65]],seven=[[0,0],[4,0],[4,1.5],[2.35,7],[.85,7],[2.45,1.55],[1.2,1.55],[1.2,2.2],[0,2.2]];
 const num=()=>{const k=82,Y=370,A=150,B=546;for(const[w,c]of[[52,K],[34,P]]){x.lineWidth=w;x.strokeStyle=c;poly(six,A,Y,k);x.stroke();poly(seven,B,Y,k);x.stroke()}
 x.fillStyle=S;poly(six,A,Y,k);x.fill();poly(seven,B,Y,k);x.fill();poly(hole,A,Y,k);x.save();x.globalCompositeOperation='destination-out';x.fill();x.restore();x.lineWidth=17;x.strokeStyle=P;poly(hole,A,Y,k);x.stroke();};
 // the same number again, smaller, on the right half: that one goes on both upper arms
 x.save();x.translate(1536,512);x.scale(.8,.8);x.translate(-512,-657);num();x.restore();
 // the back: tall, thick digits and the name above them. The gaps to the shoulder band, between name and number, and to the hem rings are the same
 const tall=(pts,X)=>{x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](X+a*76,245+b*100.7));x.closePath()},L=190,Q=530,hol=[[1.5,3.8],[2.5,3.8],[2.5,5.95],[1.5,5.95]],
  six_=[[.8,0],[3.2,0],[4,.55],[4,2],[2.5,2],[2.5,1.05],[1.5,1.05],[1.5,2.75],[3.2,2.75],[4,3.3],[4,6.45],[3.2,7],[.8,7],[0,6.45],[0,.55]],sev=[[0,0],[4,0],[4,1.2],[2.5,7],[.75,7],[2.3,1.15],[1.2,1.15],[1.2,1.8],[0,1.8]];
 for(const[w,c]of[[44,K],[29,P]]){x.lineWidth=w;x.strokeStyle=c;tall(six_,L);x.stroke();tall(sev,Q);x.stroke()}
 x.fillStyle=S;tall(six_,L);x.fill();tall(sev,Q);x.fill();tall(hol,L);x.save();x.globalCompositeOperation='destination-out';x.fill();x.restore();x.lineWidth=14;x.strokeStyle=P;tall(hol,L);x.stroke();
 x.font='900 100px Impact,"Arial Black","Liberation Sans",sans-serif';x.textAlign='left';const M=x.measureText('SKY SHRED'),lx=M.actualBoundingBoxLeft||0,wd=lx+(M.actualBoundingBoxRight||M.width),up=M.actualBoundingBoxAscent||72; // the same size whatever font the computer has
 // exactly as wide as the two digits together, filling the space up to the gold band: its top edge follows the band down toward the shoulders,
 // with the same gap above it as below it (band: the lower edge of the gold, in this picture's pixels)
 const X0=175,WD=674,GAP=29,BOT=223-GAP,HT=190,e=11,t=document.createElement('canvas'),q=t.getContext('2d');t.width=WD;t.height=HT;const kx=(WD-2*e)/wd,ky=(HT-2*e)/up;
 q.font=x.font;q.textAlign='left';q.lineJoin='round';q.translate(e,HT-e);q.scale(kx,ky);q.translate(lx,0);q.lineWidth=4*e/(kx+ky);q.strokeStyle=P;q.strokeText('SKY SHRED',0,0);q.fillStyle=S;q.fillText('SKY SHRED',0,0);
 const band=X=>-50+.36*Math.max(0,Math.abs(X-512)*.5/1024-.09)*2048;for(let i=0;i<WD;i++){const y=Math.max(5,band(X0+i)+GAP);x.drawImage(t,i,0,1,HT,X0+i,y,1.6,BOT-y)}},2048);
// Sky Shred's back print, in the style of an old surf-resort tee: arched varsity lettering over a wave, a sun and a deck. Both outfits, back only
const shredMat=(()=>{let m=null;const draw=c=>{const x=c.getContext('2d'),W=1024,H=1152;x.clearRect(0,0,W,H);x.lineJoin=x.lineCap='round';x.textBaseline='alphabetic';x.textAlign='center';
 const RED='#e0483f',CREAM='#f6e9c8',GOLD='#f0b23c',TEAL='#2fa39a',DEEP='#17665f',INK='#121216';
 // lettering on an arch: tall slab capitals with a cream edge, growing toward the ends
 {const T='SKY SHRED',R=900,cy=1130;x.font='900 190px "Rockwell","Roboto Slab",Georgia,"Times New Roman",serif';const w=[...T].map(q=>q===' '?64:x.measureText(q).width*.84+9),full=w.reduce((a,b)=>a+b,0),tot=880,k=tot/full;w.forEach((v,i)=>w[i]=v*k);let at=-tot/2;[...T].forEach((q,i)=>{const mid=at+w[i]/2,a=mid/R,g=1+.34*Math.pow(Math.abs(mid)/(tot/2),1.6);at+=w[i];x.save();x.translate(W/2+Math.sin(a)*R,cy-Math.cos(a)*R+56*g-26);x.rotate(a*.5);x.scale(.84*k,g);x.lineWidth=24;x.strokeStyle=INK;x.strokeText(q,0,0);x.lineWidth=13;x.strokeStyle=CREAM;x.strokeText(q,0,0);x.fillStyle=RED;x.fillText(q,0,0);x.restore()})}
 const X=512,Y=640,R=262;
 // sun with rays, set in a round badge
 x.save();x.beginPath();x.arc(X,Y,R,0,7);x.clip();x.fillStyle='#232a44';x.fillRect(0,0,W,H);x.fillStyle=GOLD;for(let i=0;i<22;i++){const a=i/22*6.2832;x.beginPath();x.moveTo(X-20,Y+30);x.arc(X-20,Y+30,560,a,a+.13);x.fill()}x.fillStyle=CREAM;x.beginPath();x.arc(X-20,Y+30,122,0,7);x.fill();x.fillStyle=RED;x.beginPath();x.arc(X-20,Y+30,104,0,7);x.fill();
 // the wave: swell from the left, lip curling over to the right
 x.fillStyle=DEEP;x.beginPath();x.moveTo(X-300,Y+120);x.bezierCurveTo(X-190,Y+100,X-120,Y-60,X+20,Y-120);x.bezierCurveTo(X+130,Y-160,X+226,Y-86,X+206,Y+14);x.bezierCurveTo(X+176,Y-52,X+96,Y-52,X+66,Y+16);x.bezierCurveTo(X+42,Y+90,X+110,Y+150,X+300,Y+140);x.lineTo(X+300,Y+300);x.lineTo(X-300,Y+300);x.fill();
 x.fillStyle=TEAL;x.beginPath();x.moveTo(X-300,Y+170);x.bezierCurveTo(X-170,Y+150,X-90,Y+20,X+16,Y-50);x.bezierCurveTo(X-20,Y+60,X+40,Y+190,X+300,Y+196);x.lineTo(X+300,Y+300);x.lineTo(X-300,Y+300);x.fill();
 x.strokeStyle=CREAM;x.lineWidth=13;for(const d of[0,38,78]){x.beginPath();x.moveTo(X-210+d*.9,Y+190+d*.5);x.bezierCurveTo(X-120+d*.8,Y+140+d*.4,X-64+d*.6,Y+66+d*.5,X-14+d*.35,Y+12+d*.75);x.stroke()}
 x.lineWidth=20;x.beginPath();x.moveTo(X-120,Y+2);x.bezierCurveTo(X-60,Y-70,X+10,Y-122,X+60,Y-130);x.bezierCurveTo(X+146,Y-140,X+220,Y-80,X+206,Y+14);x.stroke();x.fillStyle=CREAM;for(const[a,b,r]of[[206,18,17],[184,-14,15],[226,46,10],[150,-36,13],[236,-10,8],[196,64,8]]){x.beginPath();x.arc(X+a,Y+b,r,0,7);x.fill()}x.restore();
 x.lineWidth=16;x.strokeStyle=CREAM;x.beginPath();x.arc(X,Y,R,0,7);x.stroke();x.lineWidth=7;x.strokeStyle=RED;x.beginPath();x.arc(X,Y,R+21,0,7);x.stroke();
 // the deck across the bottom of the badge, with a checker grip like his shoes
 x.save();x.translate(X,Y+232);x.rotate(-.07);const deck=()=>{x.beginPath();x.moveTo(-330,-30);x.quadraticCurveTo(-392,-32,-404,-66);x.quadraticCurveTo(-424,6,-330,30);x.lineTo(330,30);x.quadraticCurveTo(424,6,404,-66);x.quadraticCurveTo(392,-32,330,-30);x.closePath()};x.fillStyle=INK;for(const q of[-232,232]){x.fillRect(q-42,24,84,26);for(const e of[-34,34]){x.fillStyle=GOLD;x.beginPath();x.arc(q+e,62,27,0,7);x.fill();x.lineWidth=8;x.strokeStyle=INK;x.stroke();x.fillStyle=INK;x.beginPath();x.arc(q+e,62,8,0,7);x.fill()}}
 deck();x.fillStyle=CREAM;x.fill();x.save();deck();x.clip();x.fillStyle=INK;for(let i=-15;i<15;i++)for(let j=0;j<2;j++)if((i+j)&1)x.fillRect(i*30,-30+j*30,30,30);x.restore();deck();x.lineWidth=12;x.strokeStyle=INK;x.stroke();x.lineWidth=5;x.strokeStyle=CREAM;x.stroke();x.restore();
 x.fillStyle=CREAM;x.font='italic 700 112px "Brush Script MT","Segoe Script","Snell Roundhand",Georgia,cursive';x.fillText('Drop In Club',X,1062);x.font='800 46px "Trebuchet MS",Arial,sans-serif';x.fillStyle=GOLD;x.fillText('S U R F   +   S K A T E',X,1130)};
 return()=>{if(m)return m;const c=document.createElement('canvas');c.width=1024;c.height=1152;draw(c);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,alphaTest:.3,skinning:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:0x161616,shininess:5,specular:0x000000})}})();
// the small chest patch: a surf van parked on a coast road at sundown, in faded screen-print inks
const chestMat=(()=>{let m=null;const draw=c=>{const x=c.getContext('2d'),W=768,H=1024,SAND='#f6e9c8',RUST='#e0483f',PLUM='#121216',SLATE='#2fa39a',MUS='#f0b23c',NAVY='#232a44',DEEP='#17665f';let sd=9;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;x.clearRect(0,0,W,H);x.lineJoin=x.lineCap='round';
 const L=84,R_=684,T=40,B=826,win=()=>{x.beginPath();x.moveTo(L,B);x.lineTo(L,T+300);x.arc(384,T+300,300,Math.PI,0);x.lineTo(R_,B);x.closePath()}; // an arched window
 win();x.fillStyle=NAVY;x.fill();x.save();win();x.clip();
 // low sun cut into bands
 x.fillStyle=MUS;for(let i=0;i<20;i++){const a=i/20*6.2832;x.beginPath();x.moveTo(384,430);x.arc(384,430,620,a,a+.14);x.fill()}x.fillStyle=SAND;x.beginPath();x.arc(384,430,204,0,7);x.fill();x.fillStyle=RUST;x.beginPath();x.arc(384,430,184,0,7);x.fill();x.fillStyle=NAVY;[[446,9],[482,13],[520,17],[560,21]].forEach(([y,h])=>x.fillRect(150,y,470,h));
 // headlands and sea
 x.fillStyle=DEEP;x.beginPath();x.moveTo(60,560);x.lineTo(150,470);x.lineTo(214,508);x.lineTo(300,584);x.lineTo(60,600);x.fill();x.fillStyle=DEEP;x.beginPath();x.moveTo(710,480);x.lineTo(620,452);x.lineTo(560,520);x.lineTo(500,548);x.lineTo(440,590);x.lineTo(710,600);x.fill();
 x.fillStyle=SLATE;x.fillRect(60,582,660,120);x.strokeStyle=SAND;x.lineWidth=8;for(const[a,b,y]of[[120,250,612],[300,420,606],[470,640,622],[180,330,642],[390,520,650]]){x.beginPath();x.moveTo(a,y);x.quadraticCurveTo((a+b)/2,y-9,b,y);x.stroke()}
 // road
 x.fillStyle=PLUM;x.fillRect(60,696,660,150);x.fillStyle=MUS;for(let i=0;i<5;i++)x.fillRect(110+i*124,782,70,11);
 // the van, side on, with two boards on the roof
 x.fillStyle=SAND;x.beginPath();x.ellipse(372,486,214,17,-.02,0,7);x.fill();x.lineWidth=9;x.strokeStyle=PLUM;x.stroke();x.fillStyle=SLATE;x.beginPath();x.ellipse(392,512,196,15,.01,0,7);x.fill();x.stroke();x.fillStyle=PLUM;x.fillRect(270,520,14,22);x.fillRect(474,520,14,22);
 const body=()=>{x.beginPath();x.moveTo(196,726);x.lineTo(196,590);x.quadraticCurveTo(198,540,250,538);x.lineTo(500,538);x.quadraticCurveTo(548,540,566,592);x.lineTo(582,640);x.lineTo(582,726);x.closePath()};body();x.fillStyle=SAND;x.fill();x.save();body();x.clip();x.fillStyle=RUST;x.beginPath();x.moveTo(180,640);x.lineTo(480,640);x.quadraticCurveTo(560,650,600,690);x.lineTo(600,740);x.lineTo(180,740);x.fill();x.restore();x.lineWidth=11;body();x.stroke();
 x.fillStyle=PLUM;for(const[a,w]of[[222,82],[318,82],[414,72]]){x.beginPath();x.rect(a,566,w,54);x.fill()}x.beginPath();x.moveTo(502,566);x.lineTo(532,566);x.lineTo(552,620);x.lineTo(502,620);x.fill();x.fillStyle=MUS;x.beginPath();x.arc(568,672,12,0,7);x.fill();
 for(const q of[276,502]){x.fillStyle=PLUM;x.beginPath();x.arc(q,728,45,0,7);x.fill();x.fillStyle=SAND;x.beginPath();x.arc(q,728,21,0,7);x.fill()}
 // worn ink
 x.fillStyle=SAND;for(let i=0;i<420;i++){const q=1+rn()*3.4;x.globalAlpha=.28;x.fillRect(L+rn()*600,T+200+rn()*600,q*1.6,q)}x.globalAlpha=1;x.restore();win();x.lineWidth=26;x.strokeStyle=SAND;x.stroke();
 x.fillStyle=SAND;x.textAlign='center';x.textBaseline='alphabetic';x.font='800 104px "Cooper Black","Arial Rounded MT Bold","Trebuchet MS",sans-serif';x.lineWidth=5;x.fillText('LAST LIGHT',384,952,600)};
 return()=>{if(m)return m;const c=document.createElement('canvas');c.width=768;c.height=1024;draw(c);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,alphaTest:.3,skinning:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,emissive:0x141414,shininess:5,specular:0x000000})}})();
// a copy of the shirt's own triangles on one side (1 back, -1 front), a hair above the cloth, moving with the same bones
function shirtPrint(geo,side,w,h,top,arms){const P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]},y0=top-h,uv=i=>[.5+side*P.getX(i)/w,(P.getY(i)-y0)/h];
 for(let t=0;t<ix.length;t+=3){const T=[ix[t],ix[t+1],ix[t+2]];if(!T.every(i=>Math.round(A.getZ(i)*32)===1&&P.getZ(i)*side>.02&&N.getZ(i)*side>.12&&Math.abs(P.getX(i))<.29))continue;const q=T.map(uv);if([0,1].some(k=>q.every(u=>u[k]<0)||q.every(u=>u[k]>1)))continue;
  T.forEach((i,n)=>{for(let k=0;k<3;k++){out.position.push(P.array[i*3+k]+N.array[i*3+k]*.0025);out.normal.push(N.array[i*3+k])}out.uv.push(...q[n]);for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}})}
 // the number again on both upper arms, .12 m tall, centred on the outer side between the shoulder band and the elbow. Same mesh, so nothing extra to draw
 if(arms){for(let i=0;i<out.uv.length;i+=2)out.uv[i]*=.5;const S=.12/(574*.8/1024),mid=.243,R=.088,at=i=>{const x=P.getX(i),sx=x<0?-1:1,ax=Math.abs(x)-.245,y=P.getY(i)-1.61;return[sx,ax*.62-y*.785,Math.atan2(P.getZ(i),ax*.785+y*.62)]};
  for(let t=0;t<ix.length;t+=3){const T=[ix[t],ix[t+1],ix[t+2]];if(!T.every(i=>Math.round(A.getZ(i)*32)===1&&Math.abs(P.getX(i))>.24))continue;const q=T.map(at);if(!q.every(a=>a[1]>.1&&a[1]<.4&&Math.abs(a[2])<1.75))continue;
   T.forEach((i,n)=>{for(let k=0;k<3;k++){out.position.push(P.array[i*3+k]+N.array[i*3+k]*.0025);out.normal.push(N.array[i*3+k])}const[sx,ct,a]=q[n];out.uv.push(.5+.5*Math.max(0,Math.min(1,.5-sx*a*R/S)),Math.max(0,Math.min(1,.5-(ct-mid)/S)));for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}})}}
 const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(out[k],4):new THREE.Float32BufferAttribute(out[k],k==='uv'?2:k==='skinWeight'?4:3));return g}
const SHOE=1.07; // Sky Shred's slip-ons, 7% bigger all round from the floor up
function skySpec(name){const o=SKY[name],{cone:C,oval:O,join:U,cut:X}=BODY.sdf,{smooth,clamp,ID,J}=BODY,SKIN=0xdba57c,HAIR=0x2c1d14,hyp=Math.hypot;
 const lerp=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
 // a tube with squared-off sides: half width and half depth by height
 const tube=(T,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(T,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))};
 const skin=[...BODY.human({skin:SKIN,top:null,sleeve:.8,pants:null,pants_len:.5,shinC:SKIN,jaw:.92,arm:.84,leg:.86,neck:.98,hand:.96})].filter(q=>q.pid!==8&&q.pid!==9);
 for(const q of skin){const f=q.f;if(q.pid===5&&!q.dy)q.f=(x,y,z)=>Math.max(f(x,y,z),1.63-y,Math.hypot(x,z-.008)-.083);else if(q.pid===7)q.f=(x,y,z)=>Math.max(f(x,y,z),.3-y,y-.64)} // nothing kept under the clothes
 // ----- the tee: one piece of cloth from collar to hem to cuffs, so there is no seam to open at the shoulder -----
 const HK=!!o.hockey,HEM=HK?.9:.93,CUFF=HK?.635:.3,A=[.62,-.785],WT=HK?[[.8,.268,.212],[.93,.264,.202],[1.12,.252,.176],[1.32,.246,.15],[1.48,.262,.152],[1.62,.264,.142],[1.8,.25,.142]]:[[.8,.25,.178],[.93,.245,.172],[1.12,.23,.152],[1.32,.23,.138],[1.48,.255,.146],[1.62,.262,.14],[1.8,.25,.142]],body=tube(WT,2.7);
 if(HK)for(const q of skin)if(q.pid===3||q.pid===4){const f=q.f;q.f=(x,y,z)=>Math.max(f(x,y,z),.55-(Math.abs(x)-.245)*.62+(y-1.61)*.785)} // bare arm only from just inside the cuff
 const core=(x,y,z)=>{const s=(y-(1.752-.3*Math.abs(x)-.42*Math.max(0,-z)-.1*Math.max(0,z)))*.957,d=body(x,y,z),h=clamp(.5+.5*(s-d)/.05,0,1);return d+(s-d)*h+.05*h*(1-h)};
 const arm=sx=>{const p=t=>[sx*(.245+A[0]*t),1.61+A[1]*t,0];return U(.05,O([sx*.25,1.606,0],[.098,.09,.098]),C(p(.02),p(.17),.092,.104),...(HK?[C(p(.12),p(.38),.102,.078),C(p(.36),p(.72),.079,.066)]:[C(p(.15),p(.5),.103,.137)]))};
 const tee=U(.055,U(.075,core,arm(1),arm(-1)),O([.1,1.5,-.088],[.105,.085,.07]),O([-.1,1.5,-.088],[.105,.085,.07]),O([.11,1.52,.07],[.105,.12,.075]),O([-.11,1.52,.07],[.105,.12,.075]));
 const along=(x,y)=>(Math.abs(x)-.245)*A[0]+(y-1.61)*A[1],out=(x,y,z)=>smooth((core(x,y,z)-.002)/.115);
 // who carries it: chest and spine for the body, collarbone over the top, the upper arm for everything outside the body line
 const teeW=(x,y,z)=>{const a=out(x,y,z),S=x>0?'R':'L',c=smooth((Math.abs(x)-.07)/.17)*smooth((y-1.44)/.14)*.55,t=smooth((1.5-y)/.35),h=smooth((1.0-y)/.6)*.35,b=(1-a)*(1-c),g=smooth((1.12-y)/.2)*(HK?.62:.45);
  const fo=HK?smooth((along(x,y)-.35)/.16+.5):0;return[[ID['uarm'+S],a*(1-fo)],[ID['farm'+S],a*fo],[ID['clav'+S],(1-a)*c],[ID.chest,b*(1-t)],[ID.spine,b*t*.6*(1-h)],[ID.hips,b*t*(.4+.6*h)*(1-g)],[ID['thigh'+S],b*t*(.4+.6*h)*g*(.5+Math.min(.5,Math.abs(x)*4))],[ID['thigh'+(x>0?'L':'R')],b*t*(.4+.6*h)*g*(.5-Math.min(.5,Math.abs(x)*4))]].filter(q=>q[1]>.004).sort((p,q)=>q[1]-p[1]).slice(0,4).map((q,i,l)=>[q[0],q[1]/l.reduce((m,e)=>m+e[1],0)])};
 const turn=(a,b)=>{const v=Math.atan2(a,b)/6.28319;return v<0?v+1:v},HY=[1.25,1.09,HEM];
 const hemNet={skirt:true,pad:HK?.036:.024,cols:8,ys:HY,w:teeW,k:150,round_:HK?.08:.05,ring:(u,r)=>{const a=u*6.28319,[w,d]=lerp(WT,HY[r]);return[Math.sin(a)*w,HY[r],Math.cos(a)*d]},round:(x,y,z)=>turn(x/.24,z/.15),down:(x,y,z)=>y>=HY[0]||out(x,y,z)>.5?0:y>HY[1]?(HY[0]-y)/(HY[0]-HY[1]):1+(HY[1]-y)/(HY[1]-HY[2])};
 const T0=HK?.5:.1,CR=HK?[.075,.07]:[.1,.12],cuffNet=sx=>({skirt:true,free:true,cols:5,ys:HK?[1.22,1.112]:[1.53,1.36],w:teeW,k:110,reach:.03,round_:HK?.034:.026, // the cuff may swing, but never further than the gap between sleeve and arm
 
  ring:(u,r)=>{const a=u*6.28319,t=r?CUFF:T0,q=CR[r]*Math.cos(a);return[sx*(.245+A[0]*t+.785*q),1.61+A[1]*t+.62*q,CR[r]*Math.sin(a)]},
  round:(x,y,z)=>turn(z,(Math.abs(x)-.245)*.785+(y-1.61)*.62),down:(x,y,z)=>x*sx<=0?0:Math.min((along(x,y)-T0)/(CUFF-T0),(core(x,y,z)-.04)/.09)});
 // crew neck: the cloth is cut on a true circle and finished with a ribbed band that follows the cut
 const NR=.0875,NZ=.008,cutAt=a=>{let lo=1.55,hi=1.85;const x=Math.sin(a)*NR,z=NZ+Math.cos(a)*NR;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(tee(x,m,z)<0)lo=m;else hi=m}return lo},NC=(()=>{const c=[0,0,0];for(let i=0;i<48;i++){const a=i/48*6.28319,y=cutAt(a)/48;c[0]+=y;c[1]+=2*y*Math.cos(a);c[2]+=2*y*Math.cos(2*a)}return c})(),neckY=a=>NC[0]+NC[1]*Math.cos(a)+NC[2]*Math.cos(2*a);
 // the band itself: a rounded strip swept round the neck, standing on the cut and leaning in with the shoulders
 const rib=res=>{const N=res>3?20:res>2?36:72,M=res>2?6:10,pos=[],nor=[],ao=[],idx=[],ux=-.5,uy=.866,L=.0115,W=.0048;
  for(let i=0;i<=N;i++){const a=i/N*6.28319,s=Math.sin(a),c=Math.cos(a),y0=neckY(a)+.0055;for(let e=0;e<M;e++){const t=e/M*6.28319,p=Math.cos(t),q=Math.sin(t),P=Math.sign(p)*Math.pow(Math.abs(p),.6)*L,Q=Math.sign(q)*Math.pow(Math.abs(q),.6)*W,r=NR-.0015+P*ux+Q*uy,dn=p*W,qn=q*L,l=hyp(dn,qn),nr=(dn*ux+qn*uy)/l,ny=(dn*uy-qn*ux)/l;
   pos.push(s*r,y0+P*uy-Q*ux,NZ+c*r);nor.push(s*nr,ny,c*nr);ao.push(1)}}
  for(let i=0;i<N;i++)for(let e=0;e<M;e++){const A=i*M+e,B=i*M+(e+1)%M;idx.push(A,A+M,B,B,A+M,B+M)}
  // face the triangles the way the normals point
  const P=n=>[pos[n*3],pos[n*3+1],pos[n*3+2]],[p,q,r]=[P(idx[0]),P(idx[1]),P(idx[2])],u=q.map((v,n)=>v-p[n]),v=r.map((w,n)=>w-p[n]),d=(u[1]*v[2]-u[2]*v[1])*nor[idx[0]*3]+(u[2]*v[0]-u[0]*v[2])*nor[idx[0]*3+1]+(u[0]*v[1]-u[1]*v[0])*nor[idx[0]*3+2];
  if(d<0)for(let n=0;n<idx.length;n+=3)[idx[n],idx[n+1]]=[idx[n+1],idx[n]];return{pos,nor,ao,idx}};
 // the hockey jersey has a V neck instead: the band runs round the back of the neck, then down both sides to a point below the shoulder stripes
 const VN=HK?(()=>{const e=.002,grad=p=>{const f=tee(...p);return[f,(tee(p[0]+e,p[1],p[2])-f)/e,(tee(p[0],p[1]+e,p[2])-f)/e,(tee(p[0],p[1],p[2]+e)-f)/e]},proj=p=>{p=[...p];for(let i=0;i<9;i++){const[f,a,b,c]=grad(p),q=.8*f/(a*a+b*b+c*c||1);p[0]-=a*q;p[1]-=b*q;p[2]-=c*q}return p},norm=p=>{const[,a,b,c]=grad(p),l=hyp(a,b,c)||1;return[a/l,b/l,c/l]};
  const A0=1.28,TIP=1.612,S0=[Math.sin(A0)*NR,neckY(Math.PI-A0),NZ-Math.cos(A0)*NR],P1=[0,TIP,-.14],Cc=[.062,1.672,-.112],NV=16,NB=22,half=[];
  for(let i=0;i<=NV;i++){const t=i/NV,u=1-t;half.push(proj([0,1,2].map(k=>u*u*P1[k]+2*u*t*Cc[k]+t*t*S0[k])))}half[0][0]=0;
  for(let i=1;i<=NB;i++){const a=A0+(Math.PI-A0)*i/NB;half.push([Math.sin(a)*NR,neckY(Math.PI-a),NZ-Math.cos(a)*NR])}
  const n=half.length,fr=half.map((p,i)=>{const N=norm(p);if(i===n-1)return{p,N,B:[0,0,1],k:1};const a=half[Math.max(0,i-1)],b=half[i+1],T=[0,1,2].map(k=>b[k]-a[k]),B=[T[1]*N[2]-T[2]*N[1],T[2]*N[0]-T[0]*N[2],T[0]*N[1]-T[1]*N[0]],l=hyp(...B)||1;if(!i){const l2=hyp(...T);return{p,N,B:[0,-1,0],k:Math.min(1.7,l2/hyp(T[0],0,0))}}return{p,N,B:B.map(v=>v/l),k:1}});
  // B must point away from the neck
  const m=fr[4];if(m.B[0]*1+m.B[1]*-1<0)for(let i=1;i<n-1;i++)fr[i].B=fr[i].B.map(v=>-v);
  const strip=(w0,w1,H)=>res=>{const st=res>2?2:1,M=6,ring=[],pos=[],nor=[],ao=[],idx=[],half_=fr.filter((q,i)=>i%st===0||i===n-1),all=[...half_.map(q=>[q,1]),...half_.slice(1,-1).reverse().map(q=>[q,-1])],Nn=all.length;
   for(const[q,sx]of all){const wm=(w0+w1)/2,ww=(w1-w0)/2;for(let e=0;e<M;e++){const t=(e+.5)/M*6.28319,c=Math.cos(t),s_=Math.sin(t),P=wm+ww*Math.sign(c)*Math.pow(Math.abs(c),.35),b=q.p.map((v,k)=>v+q.B[k]*P*q.k),o=proj(b),h=s_>0?H*(.55+.45*Math.pow(s_,.5)):-.006,N=norm(o);let v=o.map((a,k)=>a+N[k]*h),nn=[0,1,2].map(k=>N[k]*(s_>0?1:-.6)+q.B[k]*c*.7),l=hyp(...nn);pos.push(sx*v[0],v[1],v[2]);nor.push(sx*nn[0]/l,nn[1]/l,nn[2]/l);ao.push(1)}}
   for(let i=0;i<Nn;i++)for(let e=0;e<M;e++){const j=(i+1)%Nn,a=i*M+e,b=i*M+(e+1)%M,c=j*M+e,d=j*M+(e+1)%M;for(const T of[[a,c,b],[b,c,d]]){const[p,q,r]=T.map(n=>pos.slice(n*3,n*3+3)),u=q.map((v,k)=>v-p[k]),v=r.map((w,k)=>w-p[k]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],D=T.reduce((s,n)=>s+x[0]*nor[n*3]+x[1]*nor[n*3+1]+x[2]*nor[n*3+2],0);idx.push(...(D<0?[T[0],T[2],T[1]]:T))}}
   return{pos,nor,ao,idx}};
  const K=[0,4,8,12,16].map(i=>[fr[i].p[1]-(i?.004:.012),fr[i].p[0]+(i?.006:0)]),lim=y=>{if(y<=K[0][0])return-1;for(let i=1;i<5;i++)if(y<K[i][0])return K[i-1][1]+(K[i][1]-K[i-1][1])*(y-K[i-1][0])/(K[i][0]-K[i-1][0]);return K[4][1]};
  return{strip,K,sink:(x,y,z)=>z>-.02||y<TIP-.02?0:.009*smooth((lim(y)-Math.abs(x))/.012)}})():null;
 skin.push({f:(x,y,z)=>Math.max(tee(x,y,z)+(VN?VN.sink(x,y,z):0),Math.abs(x)>.3?along(x,y)-CUFF-.045:-1),lo:[HK?-.82:-.6,HEM-.06,-.24],hi:[HK?.82:.6,1.8,.24],s:HK?.0195:.0205,bones:['chest'],w:teeW,nets:[hemNet,cuffNet(1),cuffNet(-1)],c:o.tee,pid:1,
  trim:[(x,y,z)=>{const r=hyp(x,z-NZ);if(y<1.6||r>=NR)return null;const q=(NR-r)/(r||1e-6);return[-x*q,y-neckY(Math.atan2(x,z-NZ))+.001,-(z-NZ)*q]},(x,y)=>y<HEM&&Math.abs(x)<.32?[0,y-HEM,0]:null,(x,y)=>{const t=along(x,y)-CUFF;return t>0&&Math.abs(x)>(HK?.42:.32)&&y>(HK?.9:1.12)?[Math.sign(x)*A[0]*t,A[1]*t,0]:null}]});
 if(VN){skin.push({made:VN.strip(-.002,.0165,.0065),line:false,lo:[0,0,0],hi:[1,1,1],s:.02,bones:['chest'],w:teeW,c:0xedab1a,pid:21});skin.push({made:VN.strip(.0165,.029,.0045),line:false,lo:[0,0,0],hi:[1,1,1],s:.02,bones:['chest'],w:teeW,c:0x2b2566,pid:21})}
 else skin.push({made:rib,line:false,lo:[-.115,1.64,-.105],hi:[.115,1.78,.12],s:.02,bones:['chest'],w:teeW,c:o.tee,pid:21});
 // ----- jorts: straight wide legs to the knee, cut square, with daylight between them -----
 const jortPaint=cords(skin,true,{colour:o.pants,black:o.black,fade:o.black?'vec3(.3,.3,.31)':'vec3(.66,.69,.62)',thread:o.black?'vec3(.55,.55,.56)':'vec3(.62,.42,.2)'});
 // ----- ribbed tube socks to mid shin, and low slip-ons on a flat white sole -----
 for(const[s,sx]of[['R',1],['L',-1]]){const X0=sx*.14;
  skin.push({f:C([X0,.1,.004],[sx*.1385,.4,-.002],.05,.0685),trim:[(x,y)=>y>.335?[0,y-.335,0]:null],lo:[X0-.09,.06,-.09],hi:[X0+.09,.38,.09],s:.0175,bones:['shin'+s,'foot'+s],soft:.03,c:0xf4f3ef,pid:13});
  slipOn(skin,s,sx,0xf1ece0,0xf7f5f0,SHOE)}
 // ----- hair curling out from under the beanie, and the beanie itself -----
 // each lock is its own piece on its own short string of points, so it swings by itself: light and quick at the temples, heavy and slow at the nape
 const HD=BODY.HEAD_DROP,lock=(a,y0,l,r,k,W)=>{const s=Math.sin(a),c=-Math.cos(a),y=y0+HD,p=[s*.135,y,.012+c*.14],q=[s*(.15+k),y-l,.014+c*(.155+k)],n=W.n||3,f=C(p,q,r,r*.42),top=y-.012,low=y-l-r*.3;
  const path=Y=>{const t=(y-Y)/l;return[p[0]+(q[0]-p[0])*t,Y,p[2]+(q[2]-p[2])*t]},b=r+.012;
  skin.push({f,lo:[Math.min(p[0],q[0])-b,y-l-b,Math.min(p[2],q[2])-b],hi:[Math.max(p[0],q[0])+b,y+b,Math.max(p[2],q[2])+b],s:.0125,bones:['head'],w:()=>[[ID.head,1]],c:HAIR,
   nets:[{strip:[p[0],p[2]],path,ys:Array.from({length:n},(_,i)=>top+(low-top)*i/(n-1)),reach:l*W.far,lock:{...W,skull:[0,1.95+HD,.012,.128,.17,.136]}}]})};
 for(const q of[1,-1]){const v=q>0?1:1.13; // the two sides never keep time with each other
  lock(q*1.28,1.985,.07,.022,0,{far:.42,k:230*v,damp:7.5,g:9,fr:12,a:.5,gf:2.6,ph:q});lock(q*1.95,1.965,.075,.03,.008,{far:.46,k:175/v,damp:6,g:12,fr:10.5,a:.55,gf:2.1,ph:2+q});
  lock(q*2.3,1.955,.1,.034,.012,{far:.52,n:4,k:128*v,damp:4.6,g:15,fr:9,a:.5,gf:1.8,ph:4+q*1.4});lock(q*2.7,1.945,.105,.035,.008,{far:.55,n:4,k:104/v,damp:4,g:17,fr:8,a:.45,gf:1.6,ph:5.5+q*.8})}
 lock(3.14,1.94,.11,.036,.014,{far:.58,n:4,k:88,damp:3.4,g:19,fr:7.2,a:.45,gf:1.4,ph:.6});
 // the hair they grow from, which stays put: the scalp under the hat and down the nape
 skin.push({f:U(.02,O([0,1.95,.05],[.13,.06,.115]),O([0,1.9,.058],[.112,.07,.094])),lo:[-.17,1.8,-.1],hi:[.17,2.03,.2],s:.0135,bones:['head'],c:HAIR,dy:HD});
 skin.push({f:BEANIE.f,lo:[-.19,1.93,-.2],hi:[.19,2.21,.22],s:.0165,bones:['head'],c:0x17161a,dy:BODY.HEAD_DROP,pid:10});
 const paint=`if(pid==10.0){if(vBind.y<1.965-.2*vBind.z)diffuseColor.rgb=${HK?'vec3(.17,.145,.4)':'vec3(.62,.05,.05)'};}
 else if(pid==1.0){float ct=(abs(vBind.x)-.245)*.62-(vBind.y-1.61)*.785;vec3 b=diffuseColor.rgb;${HK?`
  {vec3 PU=vec3(.152,.136,.374),SI=vec3(.93,.67,.1);float X=abs(vBind.x),kn=sin(vBind.x*430.)*sin(vBind.y*430.);bool slv=X>.3&&ct>.12;
   // rings round the hem and both cuffs, from the top: gold, a strip of green, purple, gold
   float h=slv?${CUFF.toFixed(3)}-ct:vBind.y-${HEM.toFixed(3)};if(h>.03&&h<.2075){h=mod(h-.03,.13);if(h<.0475)b=SI;else if(h<.095)b=PU;}
   // shoulder yoke
   if(!slv||ct<.2){float yk=vBind.y-(1.655-.36*max(0.,X-.09)-.25*max(0.,-vBind.z-.04));yk=min(yk+.0055,.14-ct);if(yk>0.)b=yk>.043?PU:SI;}
   b*=.95+.07*kn;
   // bare chest inside the V, darker where the band throws its shadow
   if(vBind.z<-.005&&vBind.y>${VN.K[0][0].toFixed(4)}){float vy=vBind.y,vl=${VN.K.slice(1).reduceRight((r,q,i)=>`(vy<${q[0].toFixed(4)}?mix(${VN.K[i][1].toFixed(4)},${q[1].toFixed(4)},(vy-${VN.K[i][0].toFixed(4)})/${(q[0]-VN.K[i][0]).toFixed(4)}):${r})`,VN.K[4][1].toFixed(4))};if(X<vl)b=vec3(.735,.535,.39)*(.78+.22*smoothstep(.004,.022,vl-X));}}`:''}
  if(abs(vBind.x)<.3&&vBind.y<1.2){if(abs(vBind.y-${(HEM+.028).toFixed(3)})<.0022)b*=.74;}
  else if(abs(ct-${(CUFF-.026).toFixed(3)})<.0022&&abs(vBind.x)>.32)b*=.74;
  if(!gl_FrontFacing)b*=.5;diffuseColor.rgb=b;}
 else if(pid==21.0){diffuseColor.rgb*=.8+.1*sin(atan(vBind.x,vBind.z-.008)*110.);}
${jortPaint}
 else if(pid==13.0){float an=atan(vBind.x-sign(vBind.x)*.14,vBind.z);diffuseColor.rgb*=.88+.12*smoothstep(-.3,.5,sin(an*30.));if(vBind.y>.318)diffuseColor.rgb*=.95;}
 else if(pid==8.0){vec3 s_=vec3(vBind.x-sign(vBind.x)*.142,vBind.yz)/${SHOE};float X=s_.x,tp=.05+.062*smoothstep(0.,1.,(s_.z+.2)/.17);float u=abs(X)+max(0.,tp-s_.y)*1.1,c=.0165;
  float ck=mod(floor(u/c+.5)+floor((s_.z+.3)/c),2.);diffuseColor.rgb=mix(vec3(.93,.9,.82),vec3(.055,.055,.06),ck);}
 else if(pid==9.0){if(abs(vBind.y/${SHOE}-.034)<.0022)diffuseColor.rgb=vec3(.08);}`;
 return{tag:-1,skin,chain:true,longSleeve:HK?{c:o.tee,pid:1,r:.06,off:.67-CUFF}:null,tuck:HK?'pid==6.0?.17*smoothstep(.7,.88,position.y):0.0':'',body:[...BODY.face({skin:SKIN,iris:0x4a3524,brow:HAIR,scowl:.07})],paint,decal:()=>BEANIE.worn(),decalMat:HK?BEANIE.violet:BEANIE.mat,print:geo=>HK?shirtPrint(geo,1,.5,.5,1.625,true):shirtPrint(geo,1,.425,.425*1.125,1.635),printMat:HK?nameMat:shredMat,patch:geo=>HK?shirtPrint(geo,-1,.37,.37,1.585):shirtPrint(geo,-1,.135,.18,1.525),patchMat:HK?crestMat:chestMat}}
// ---------- the tall one: a lean ballplayer's build. Black ribbed tank, huge 90s jeans stacking on two-tone slip-ons, choppy dark fringe, stubble ----------
const TALL={tallboy:{jersey:0x16161a,trim:0x0c0c0f,edge:0x24242a,kick:KICKFIT}};
const tattooMat=(()=>{let m=null;return()=>{if(m)return m;const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.strokeStyle='#262d36';x.lineCap=x.lineJoin='round';
 x.fillStyle='#262d36';
 // a pin, tilted: outline, neck stripes and a dot of a face-on belly line. h = height
 const pin=(px,py,h,a)=>{x.save();x.translate(px,py);x.rotate(a);x.scale(h/200,h/200);x.beginPath();x.moveTo(-24,100);x.bezierCurveTo(-34,70,-50,44,-42,8);x.bezierCurveTo(-36,-20,-17,-30,-17,-50);x.bezierCurveTo(-17,-62,-25,-66,-25,-80);x.bezierCurveTo(-25,-108,25,-108,25,-80);x.bezierCurveTo(25,-66,17,-62,17,-50);x.bezierCurveTo(17,-30,36,-20,42,8);x.bezierCurveTo(50,44,34,70,24,100);x.closePath();
  x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';x.lineWidth=17;x.stroke();x.lineWidth=14;for(const q of[-56,-32]){x.beginPath();x.moveTo(q<-40?-15:-21,q);x.quadraticCurveTo(0,q+9,q<-40?15:21,q);x.stroke()}x.lineWidth=7;x.beginPath();x.moveTo(27,22);x.quadraticCurveTo(31,48,20,72);x.stroke();x.restore()};
 // the hit: short sharp lines bursting out between ball and pins
 const BX=300,BY=262;x.lineWidth=13;for(const[a,p,q]of[[-1.25,118,166],[-.88,122,196],[.92,122,190],[1.28,118,160]]){x.beginPath();x.moveTo(BX+Math.cos(a)*p,BY+Math.sin(a)*p*.95);x.lineTo(BX+Math.cos(a)*q,BY+Math.sin(a)*q*.72);x.stroke()}
 // pins flying: the back ones first
 pin(880,248,206,1.75);pin(716,336,206,2.25);pin(726,176,206,.95);pin(556,262,226,.3);
 // the ball: solid ink, three finger holes and a shine
 x.beginPath();x.arc(BX,BY,104,0,7);x.fill();x.globalCompositeOperation='destination-out';for(const[a,b,q]of[[18,-50,15],[56,-30,15],[24,-8,18]]){x.beginPath();x.arc(BX+a,BY+b,q,0,7);x.fill()}x.lineWidth=11;x.beginPath();x.arc(BX,BY,80,2.5,3.9);x.stroke();x.globalCompositeOperation='source-over';
 // speed lines behind it
 x.lineWidth=14;for(const[y,a,b]of[[186,96,208],[232,40,176],[284,70,176],[334,112,212]]){x.beginPath();x.moveTo(a,y);x.lineTo(b,y);x.stroke()}
 // years of sun: the ink has lifted in specks and patches
 {let q=11;const r=()=>(q=(q*16807)%2147483647)/2147483647;x.globalCompositeOperation='destination-out';for(let i=0;i<2600;i++){x.globalAlpha=.15+r()*.4;x.beginPath();x.arc(r()*1024,r()*512,.8+r()*2.4,0,7);x.fill()}for(let i=0;i<26;i++){const a=r()*1024,b=r()*512,w=40+r()*70,g=x.createRadialGradient(a,b,0,a,b,w);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(a-w,b-w,w*2,w*2)}}
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,opacity:.84,depthWrite:false,skinning:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,shininess:4,specular:0x000000})}})();
function tallSpec(name){const o=TALL[name],{cone:C,oval:O,join:U,cut:X}=BODY.sdf,{smooth,clamp,ID}=BODY,SKIN=0xdba382,HAIR=0x20150f,hyp=Math.hypot,HD=BODY.HEAD_DROP;
 const lerp=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
 const tube=(T,n,cx=()=>0)=>(x,y,z)=>{const[w,d]=lerp(T,y),X_=x-cx(y),q=Math.pow(Math.pow(Math.abs(X_)/w,n)+Math.pow(Math.abs(z)/d,n),1/n),r=hyp(X_,z);return r<1e-4?-d:r*(1-1/(q||1e-6))};
 // PJ's build from the waist up, in Pot's own skin, under an all-black jersey
 const skin=BODY.human({skin:SKIN,top:null,sleeve:0,pants:null,pants_len:1,arm:1.02,neck:1.04,jaw:.86,nose:1.04}).filter(q=>q.pid!==8&&q.pid!==9);skin.push(jerseyTop(o.jersey));
 const turn=(a,b)=>{const v=Math.atan2(a,b)/6.28319;return v<0?v+1:v};
 const cordPaint=cords(skin);
 for(const[s,sx]of[['R',1],['L',-1]]){const X0=sx*.14;skin.push({f:C([X0,.1,.004],[sx*.1385,.27,0],.05,.058),lo:[X0-.08,.05,-.08],hi:[X0+.08,.33,.08],s:.02,bones:['shin'+s,'foot'+s],soft:.03,c:0xf4f3ef,pid:13});KICK.add(skin,s,sx,o.kick)}
 // ----- hair: thick and choppy, pushed forward into a broken fringe, ears out, longer at the nape -----
 const cap=X(U(.03,O([0,2.0,.018],[.157,.152,.163]),O([0,2.075,-.03],[.125,.07,.125])),U(.018,O([0,1.915,-.16],[.125,.108,.12]),O([0,1.78,-.02],[.2,.13,.15]),O([.155,1.945,-.004],[.05,.062,.046]),O([-.155,1.945,-.004],[.05,.062,.046])));
 const lock=(a,b,c,r0,r1)=>U(.012,C(a,b,r0,r0*.95),C(b,c,r0*.95,r1)),L=[];
 for(let i=-4;i<=4;i++){const x=i*.029,j=[.004,.022,-.006,.026,.006,-.008,.022,.0,.02][i+4],a=Math.abs(i)/4;L.push(lock([x*.7-.01,2.12-.012*a,-.03],[x*1.02,2.085-.02*a,-.137+.03*a*a],[x*1.1+.014,2.004+j,-.168+.05*a*a],.024,.006))}
 for(const q of[1,-1]){L.push(lock([q*.08,2.11,.0],[q*.142,2.05,-.045],[q*.143,1.955,-.056],.026,.009),lock([q*.09,2.1,.05],[q*.145,2.04,.03],[q*.15,1.995,.02],.027,.011),lock([q*.08,2.09,.1],[q*.134,2.0,.085],[q*.122,1.9,.082],.03,.01));
  for(const[a,y]of[[.38,1.848],[.85,1.862]])L.push(lock([Math.sin(a)*q*.09,2.05,.12],[Math.sin(a)*q*.135,1.95,.02+Math.cos(a)*.136],[Math.sin(a)*q*.115,y,.015+Math.cos(a)*.098],.031,.01))}
 L.push(lock([0,2.06,.12],[0,1.95,.158],[.006,1.84,.11],.032,.011),lock([.05,2.115,.06],[-.02,2.145,-.02],[-.085,2.115,-.1],.022,.007),lock([-.06,2.11,.06],[.03,2.146,-.01],[.1,2.105,-.075],.022,.007),lock([.01,2.11,.1],[.05,2.14,.0],[.045,2.12,-.115],.022,.007),lock([-.02,2.11,.1],[-.055,2.138,.01],[-.03,2.12,-.12],.022,.007));
 for(const i of[-3,-2,-1,0,1,2,3])L.push(lock([i*.034,2.05,-.12],[i*.036+.004,2.012,-.158+.004*i*i],[i*.037+.01,1.987+.014*(i&1),-.156+.006*i*i],.02,.007)); // the fringe that shows under the hat
 const hair=U(.01,cap,...L);skin.push({f:(x,y,z)=>{const h=hair(x,y,z);return h>.06?h:Math.max(h,Math.min(y-BEANIE.rim(z)+.012,BEANIE.shell(x,y,z)+.012),z<-.06&&y>1.93?BEANIE.shell(x,y,z)-.004-.03*(1-smooth((-.06-z)/.04)):-1)},lo:[-.21,1.79,-.21],hi:[.21,2.2,.23],s:.0128,bones:['head'],c:HAIR,dy:HD,pid:22});
 skin.push({f:BEANIE.f,lo:[-.19,1.93,-.2],hi:[.19,2.21,.22],s:.0165,bones:['head'],c:0x17161a,dy:HD,pid:10});
 const paint=`${jerseyPaint(glsl(o.trim),glsl(o.edge))}
 else if(pid==5.0){float X=abs(vBind.x),Y=vBind.y,fr=smoothstep(.012,-.012,vBind.z);
  float jaw=smoothstep(1.838,1.808,Y)*smoothstep(1.735,1.75,Y),side=smoothstep(.082,.102,X-.25*max(0.,Y-1.87))*smoothstep(1.9,1.86,Y),mu=smoothstep(.054,.03,X)*smoothstep(1.849+.0-X*.12,1.854-X*.12,Y)*smoothstep(1.871-X*.12,1.862-X*.12,Y)*smoothstep(-.095,-.115,vBind.z),cor=.8*smoothstep(.024,.006,abs(X-.054))*smoothstep(1.862,1.835,Y);
  float gn=.86+.14*sin(vBind.x*310.)*sin(Y*330.+vBind.z*290.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.18,.12),clamp(max(max(jaw,side),max(mu,cor)),0.,1.)*fr*.56*gn);}
${cordPaint}
 else if(pid==22.0){float an=atan(vBind.x,vBind.z-.03);diffuseColor.rgb*=.86+.3*smoothstep(.1,1.,sin(an*26.+vBind.y*20.+sin(vBind.y*31.+an*5.)*1.3));}${KICK.paint(o.kick)}`;
 // ----- tattoo on the left forearm: a bowling ball smashing into pins -----
 const E_=BODY.J.farmL,H_=BODY.J.handL,ax_=[H_[0]-E_[0],H_[1]-E_[1]],al=hyp(...ax_),ux=ax_[0]/al,uy=ax_[1]/al;
 const decal=geo=>{const P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]},uvOf=i=>{const x=P.getX(i)-E_[0],y=P.getY(i)-E_[1],t=(x*ux+y*uy)/al,s=x*-uy+y*ux,a=Math.atan2(P.getZ(i),-s);let d=a-TA;d=Math.atan2(Math.sin(d),Math.cos(d));return[(t-.01)/.93,.5+d*.062/.128]};
  for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]];if(!tri.every(i=>Math.round(A.getZ(i)*32)===3&&P.getX(i)<-.4))continue;const uv=tri.map(uvOf);if(uv.every(q=>q[0]<0)||uv.every(q=>q[0]>1)||uv.every(q=>q[1]<0)||uv.every(q=>q[1]>1)||Math.max(...uv.map(q=>q[1]))-Math.min(...uv.map(q=>q[1]))>1.2)continue;
   tri.forEach((i,n)=>{for(let k=0;k<3;k++){out.position.push(P.array[i*3+k]+N.array[i*3+k]*.003);out.normal.push(N.array[i*3+k])}out.uv.push(...uv[n]);for(let k=0;k<4;k++){out.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);out.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}})}
  const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(out[k],4):new THREE.Float32BufferAttribute(out[k],k==='uv'?2:k==='skinWeight'?4:3));return g},TA=-.25;
 return{tag:-1,tall:.13,decal,decalMat:tattooMat,print:()=>BEANIE.worn(),printMat:BEANIE.bone,sleeveArt:tattooMat,skin,body:BODY.face({skin:SKIN,iris:0x6f93ab,brow:0x24170f,scowl:.05,mouth:0x9c4f46,lip:0xc27d6b}),paint}}
const potstickerG=(()=>{
const SKIN=0x30221a,HAIR=0x20150f,BOOT=0x0a0b10,SOLE=0x17120e,LEATHER=0xd8a63c,BRASS=0xd8a63c,STEEL=0x9a9ea0,TAG=0xf0c85a,BLK=0x141214;
const beard=0x0a0a0e,face=()=>[box(beard,.15,.03,.03,0,.776,-.135),ball(beard,.1,.06,.085,0,.725,-.055),box(beard,.035,.08,.06,-.1,.755,-.075),box(beard,.035,.08,.06,.1,.755,-.075)];
const belt=()=>[ring(LEATHER,.21,.034,0,-.05,0,.68),box(BRASS,.08,.06,.025,0,-.05,-.175)];
const boot=(o,wrap)=>[...[-.3,-.36,-.42].map(y=>box(0xf0c85a,.085,.013,.014,0,y,-.088)),ring(wrap,.094,.015,0,-.24,0)];
const pantLeg=(c,pocket,o,r=.14)=>[box(pocket,.07,.17,.15,o*(r-.02),-.26,0),box(0xd8a63c,.08,.035,.16,o*(r-.016),-.17,0),stud(BRASS,o*(r+.026),-.175,0)];
// B — Ghillie Stalker: leaf cloak and hood, vine wraps
const POTSTICKER={paint:'float gd=step(.55,diffuseColor.r)*step(diffuseColor.g,.8)*step(diffuseColor.b,.5)*step(.38,diffuseColor.g);\n if(gd>.5){float cx=abs(vBind.x)>.06?sign(vBind.x)*.125:0.0;float ph=atan(vBind.z,vBind.x-cx)*.15915+vBind.y*1.7+pid*.173;\n  float hd=fract(uT*.42);float d=fract(hd-ph);float g=pow(1.0-d,7.0)*smoothstep(.0,.02,d);\n  float hd2=fract(uT*.27+.5);float d2=fract(hd2-ph*1.0-.31);float g2=pow(1.0-d2,9.0)*smoothstep(.0,.02,d2);\n  float gl=clamp(g+g2*.8,0.0,1.0);diffuseColor.rgb=diffuseColor.rgb*(.62+.1*sin(uT*2.0+ph*6.2831))+vec3(1.0,.8,.34)*gl*1.5;}',tag:0xf0c85a,base:{skin:SKIN,top:0x11131a,glove:0x0b0c11,pants:0x0f1016,shoe:BOOT,sole:SOLE,wide:1.08,loose:.034,arm:1.1,leg:1.06,iris:0xf0c85a,brow:HAIR,scowl:.26},
 thigh:o=>[...pantLeg(0x11131a,0xd8a63c,o,.135),...tube(0xd8a63c,[[.14,-.02,-.02],[.02,-.14,-.14],[-.13,-.24,-.02],[0,-.34,.13],[.12,-.42,.02]],.012),...Array.from({length:14},(_,i)=>{const a=rnd()*6.28;return leaf([0x161824,0xd8a63c,0xf0c85a][i%3],Math.cos(a)*.14,-.05-rnd()*.3,Math.sin(a)*.14,.3,-a,(rnd()-.5)*1.2,.9)})],
 shin:o=>[ball(0x181a24,.1,.11,.08,0,-.02,-.08),...[-.08,-.15,-.22,-.29].map(y=>ring(0xd8a63c,.1,.014,0,y,0)),...boot(o,0xd8a63c),...Array.from({length:7},(_,i)=>leaf(0x161824,(rnd()-.5)*.18,.02-rnd()*.08,-.13,-.3,0,(rnd()-.5),.75))],
 body:()=>{const p=[...belt(),strap(LEATHER,[[-.2,.55],[-.12,.4],[0,.2],[.13,.0]],.05),
   box(0xe6b84a,.11,.15,.08,-.2,-.09,-.1),box(0xe6b84a,.11,.15,.08,.2,-.09,-.1),box(0xd8a63c,.14,.16,.07,-.09,.2,-.225),box(0xd8a63c,.14,.16,.07,.09,.2,-.225),
   cyl(0xe6b84a,.05,.05,.15,.27,.0,.12),cyl(BRASS,.02,.02,.03,.27,.09,.12),
   torusV(TAG,.105,.036,0,.65,0,[Math.PI/2,0,0]),
   // hood
   ball(0x0f1118,.19,.15,.19,0,.925,.035),ball(0x0f1118,.185,.2,.1,0,.82,.115),ball(0x0f1118,.06,.14,.11,-.155,.8,.02),ball(0x0f1118,.06,.14,.11,.155,.8,.02),...Array.from({length:9},(_,i)=>leaf(i%2?0x161824:0xf0c85a,(i-4)*.032,.965,-.14,-1.1,0,(i-4)*.2,.6)),
   // cloak
   drape(0x151720,[[.56,.17,.8],[.5,.25,.76],[.36,.29,.76],[.12,.315,.78],[-.14,.345,.8],[-.4,.38,.82]],3.14-1.5,3.14+1.5,{fold:9,torn:.02,cols:20,net:[5,[.36,.17,-.02,-.21,-.4]]})];
  const G=[0x161824,0x1a1c28,0xf0c85a,0xf0c85a,0x161824];
  for(let i=0;i<150;i++){const a=(rnd()-.5)*3.0,y=.52-rnd()*.9,r=.27+(.56-y)*.115,q=.79/Math.hypot(Math.sin(a)*.79,Math.cos(a));p.push({...leaf(G[i%5],Math.sin(a)*r*q,y,Math.cos(a)*r*q,.25+rnd()*.5,a,(rnd()-.5)*1.4,.8+rnd()*.6),sway:0})}
  for(let i=0;i<60;i++){const s=i%2?1:-1;p.push(leaf(G[i%5],s*(.24+rnd()*.17),.48+rnd()*.13,(rnd()-.55)*.32,(rnd()-.5)*1.6,rnd()*6,s*(.6+rnd()*.8),.85))}
  for(let i=0;i<44;i++){const a=rnd()*6.28,u=rnd()*.9;if(Math.cos(a)<-.55&&u<.55){continue}p.push(leaf(G[i%5],Math.sin(a)*.18*Math.sin(.4+u),.9+Math.cos(.4+u*1.3)*.13,.035+Math.cos(a)*.19*Math.sin(.4+u),.6,a,(rnd()-.5)*1.5,.7))}
  return p},
 skin:()=>[...face(),...[-1,1].flatMap(s=>[paint(0xf0c85a,[[s*.05,.8],[s*.115,.83]],.03),paint(0x0a0a0e,[[s*.045,.775],[s*.11,.795]],.014)]),paint(0xd8a63c,[[-.05,.905],[.05,.905]],.026)],
 arm:(a,e,h)=>{const f=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);return[...[.25,.45,.65].map(t=>torusV(0xd8a63c,.07-t*.016,.011,...f(e,h,t),[1.2,0,.5])),...Array.from({length:18},(_,i)=>{const q=f(a,e,rnd());return leaf([0x161824,0x1a1c28,0xf0c85a][i%3],q[0]+(rnd()-.5)*.16,q[1]+(rnd()-.3)*.12,(rnd()-.5)*.18,rnd()*2,rnd()*6,rnd()*2,.8)})]}};
return POTSTICKER})();
const WILD_PAINT='float tn=step(.38,diffuseColor.r)*step(diffuseColor.g,diffuseColor.r*.9)*step(.65,diffuseColor.g/max(diffuseColor.r,.01))*step(diffuseColor.b/max(diffuseColor.r,.01),.75)*step(.44,diffuseColor.b/max(diffuseColor.r,.01));\n if(tn>.5){vec3 q=vBind;float lum=.82+diffuseColor.r*.35;vec3 cc;\n  vec3 c1=floor(q*11.0);float h1=fract(sin(dot(c1,vec3(12.9898,78.233,37.719)))*43758.5453);float v=h1+sin(uT*.4+q.y*3.0+q.x*2.0)*.07;\n  cc=v<.4?vec3(.04,.07,.13):v<.7?vec3(.08,.15,.27):vec3(.13,.25,.42);\n  vec3 g=abs(fract(q*22.0)-.5);float ln=step(.455,max(max(g.x,g.y),g.z));float pulse=smoothstep(.55,1.0,sin(uT*1.1-q.y*9.0+h1*3.0)*.5+.5);\n  cc=mix(cc,vec3(.22,.46,.74)*(.45+.9*pulse),ln*.85);\n  diffuseColor.rgb=cc*lum;}';
const wildW=V=>({...nomad,paint:WILD_PAINT,base:{...nomad.base,head:true,skin:0x7b4a2f,lid:0x6e4029,brow:0x1c130e,iris:0x2a1a10,scowl:.12},body:()=>[...nomad.body(V),{...ball(0x2a110d,.036,.008,.012,0,.757,-.152),on:'head'},{...ball(0x9a5a3a,.03,.01,.012,0,.742,-.148),on:'head'}],glow:()=>nomad.glow(V)});
// ---------- Amethyst (Chief): one sleek glossy suit from collar to boot, everything else matte. Fitted harness, thigh holsters, platform boots, dark wavy bob, shades slid down her nose ----------
function amySpec(){const{cone:C,oval:O,block:B,join:U,cut:X}=BODY.sdf,{smooth,clamp,ID}=BODY,hyp=Math.hypot,SK=0xb27b56,SUIT=0x0d0c12,LEATH=0x1f1b1e,HD=BODY.HEAD_DROP;
 const lerp=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return a.map((v,j)=>j?v+(b[j]-v)*t:0)};
 const tube=(T,n)=>(x,y,z)=>{const[,w,d,zc]=lerp(T,y),Z=z-(zc||0),q=Math.pow(Math.pow(Math.abs(x)/w,n)+Math.pow(Math.abs(Z)/d,n),1/n),r=hyp(x,Z);return r<1e-4?-d:r*(1-1/(q||1e-6))};
 const skin=BODY.human({skin:SK,top:null,sleeve:1.9,pants:null,pants_len:1,glove:0x0f0e14,arm:.6,armLin:1,neck:.6,hand:.86}).filter(q=>q.pid===4||(q.pid===5&&!q.dy));
 for(const q of skin)if(q.pid===5){const f=q.f;q.f=(x,y,z)=>Math.max(f(x,y,z),1.7-y)}
 // ----- the suit: torso, collar and arms in one surface -----
 const T=[[.9,.178,.118,.012],[1.0,.18,.122,.012],[1.1,.15,.104,.004],[1.235,.108,.085,0],[1.36,.138,.1,0],[1.48,.158,.108,.004],[1.6,.166,.09,.012],[1.68,.1,.075,.016]],body=tube(T,2.2);
 const J=BODY.J,arm=S=>{const a=J['uarm'+S],e=J['farm'+S],h=J['hand'+S],q=S==='R'?1:-1;return U(.05,C([q*.12,1.622,.008],[a[0]*.93,a[1]-.004,0],.05,.056),C(a,e,.054,.043),C(e,h,.043,.03))};
 const torso=U(.045,U(.05,(x,y,z)=>Math.max(body(x,y,z),y-1.67),arm('R'),arm('L')),O([.074,1.468,-.074],[.074,.07,.066]),O([-.074,1.468,-.074],[.074,.07,.066]),C([0,1.62,.02],[0,1.8,.017],.068,.058));
 skin.push({f:(x,y,z)=>Math.max(torso(x,y,z),1.035-y),lo:[-.72,1.0,-.24],hi:[.72,1.8,.22],s:.0205,bones:['hips','spine','chest','neck',...['R','L'].flatMap(s=>['clav'+s,'uarm'+s,'farm'+s])],soft:.045,c:SUIT,pid:1,trim:[(x,y)=>y>1.722&&Math.abs(x)<.12?[0,y-1.722,0]:null,(x,y)=>{const h=J.handR,t=(Math.abs(x)-h[0])*.62-(y-h[1])*.785-.004;return t>0&&Math.abs(x)>.35?[Math.sign(x)*.62*t,-.785*t,0]:null}]});
 // ----- legs: straight taper from hip to ankle -----
 const leg=q=>U(.03,C([q*.09,1.0,.006],[q*.135,.56,-.004],.1,.062),C([q*.135,.56,-.004],[q*.14,.2,0],.062,.046)),legs=U(.035,(x,y,z)=>Math.max(body(x,y,z),.93-y,y-1.13),O([.078,.985,.052],[.092,.1,.085]),O([-.078,.985,.052],[.092,.1,.085]),leg(1),leg(-1));
 skin.push({f:(x,y,z)=>Math.max(legs(x,y,z),y-1.1),lo:[-.24,.25,-.17],hi:[.24,1.11,.18],s:.0195,bones:['hips','thighR','thighL','shinR','shinL'],soft:.04,c:SUIT,pid:6});
 // ----- belts, cut from the body's own shape so they lie flat all the way round -----
 const band=(f,y0,h,up,tilt=0)=>(x,y,z)=>Math.max(f(x,y,z)-up,Math.abs(y-y0-tilt*z)-h,-(f(x,y,z)+.02));
 skin.push({f:band(U(.045,body,legs),1.045,.021,.013,.12),lo:[-.23,.99,-.19],hi:[.23,1.1,.2],s:.0125,bones:['hips'],c:LEATH,pid:14});
 skin.push({f:band(body,1.225,.036,.008),lo:[-.15,1.17,-.13],hi:[.15,1.28,.13],s:.0135,bones:['hips','spine','chest'],soft:.05,c:LEATH,pid:15});
 const zAt=(f,x,y,sg)=>{let t=.3;while(t>0&&f(x,y,sg*t)>0)t-=.003;return sg*t};
 const zb=zAt(U(.045,body,legs),0,1.045,-1),zf=zAt(torso,0,1.372,-1),zr=zAt(torso,0,1.372,1),zn=zAt(torso,0,1.575,-1);
 skin.push({f:B([0,1.045+.12*zb,zb-.016],[.032,.021,.008],.006),lo:[-.045,1.0,zb-.04],hi:[.045,1.07,zb+.01],s:.0085,bones:['hips'],c:0x9aa0ac,pid:16});
 // ----- thigh holsters: strapped to the leg, hung from the belt, a pistol grip showing -----
 for(const[s,q]of[['R',1],['L',-1]]){const lx=y=>q*(.09+.045*(1.0-y)/.44),rr=y=>.1-.038*(1-y)/.44,hx=y=>lx(y)+q*(rr(y)+.021),b=['thigh'+s],L=leg(q);
  for(const y0 of[.845,.735])skin.push({f:(x,y,z)=>Math.max(L(x,y,z)-.008,Math.abs(y-y0)-.0125,-(L(x,y,z)+.02)),lo:[lx(y0)-.12,y0-.03,-.12],hi:[lx(y0)+.12,y0+.03,.12],s:.013,bones:b,c:LEATH,pid:14});
  const cs=(x,y,z)=>{const k=clamp((.9-y)/.22,0,1),X0=hx(y),qx=Math.abs(x-X0)-.0185,qz=Math.abs(z-.004)-(.043-.014*k),qy=Math.abs(y-.79)-.105;const a=Math.max(qx,qz,qy);return hyp(Math.max(qx+.012,0),Math.max(qy+.012,0),Math.max(qz+.012,0))+Math.min(Math.max(a+.012,0)-0,0)-.012+(a<-.012?a+.012:0)};
  skin.push({f:cs,lo:[Math.min(hx(.9),hx(.68))-.035,.665,-.055],hi:[Math.max(hx(.9),hx(.68))+.035,.91,.065],s:.0125,bones:b,c:0x262124,pid:17});
  skin.push({f:U(.006,C([hx(.9),.885,.004],[hx(.9),.945,.03],.0165,.0175),C([hx(.9),.9,-.022],[hx(.9),.912,.02],.012,.013)),lo:[hx(.9)-.035,.86,-.045],hi:[hx(.9)+.035,.975,.06],s:.0115,bones:b,c:0x16161b,pid:18});
  skin.push({f:(x,y,z)=>Math.max(Math.abs(x-(q*(.187+(1.03-y)*.13)))-.007,Math.abs(z+.032)-.0125,Math.abs(y-.955)-.085),lo:[q*.2-.05,.86,-.055],hi:[q*.2+.05,1.05,-.01],s:.0105,bones:['hips','thigh'+s],soft:.05,c:LEATH,pid:14});
  // ----- platform boots -----
  const X0=q*.14,plan=(x,z,g=0)=>U(.02,C([X0,0,.048],[X0+q*.003,0,-.05],.05+g,.05+g),C([X0+q*.003,0,-.05],[X0+q*.002,0,-.142],.05+g,.05+g))(x,0,z);
  const shaft=C([X0,.13,.012],[q*.1375,.46,.002],.058,.072),toe=z=>.112+.075*smooth((z+.15)/.15),foot=(x,y,z)=>{const a=plan(x,z)+.002+Math.max(0,y-.09)*.22,b=y-toe(z),h=clamp(.5+.5*(b-a)/.05,0,1);return a+(b-a)*h+.05*h*(1-h)};
  skin.push({f:(x,y,z)=>Math.max(U(.03,shaft,foot)(x,y,z),.066-y),lo:[X0-.095,.06,-.215],hi:[X0+.095,.455,.12],s:.0165,bones:['shin'+s,'foot'+s],w:(x,y,z)=>{const k=smooth((y-.1)/.11);return[[ID['shin'+s],k],[ID['foot'+s],1-k]].filter(e=>e[1]>.004)},c:0x17161b,pid:8,trim:[(x,y,z)=>{const t=.4+(z<0?.012:0);return y>t?[0,y-t,0]:null}]});
  skin.push({f:(x,y,z)=>{const a=plan(x,z,.007+.07*(.075-y)*.6),v=Math.max(a,Math.abs(y-.036)-.038);const arch=.03-hyp((z+.028)*.8,y+.012);return Math.max(v,arch)},lo:[X0-.095,-.005,-.225],hi:[X0+.095,.08,.13],s:.0135,bones:['foot'+s],c:0x131216,pid:9})}
 // ----- head: soft oval face, small nose, full lips; eyes, brows, lashes and lips are painted on so they stay crisp -----
 let H=U(.05,O([0,1.985,.004],[.134,.14,.144]),O([0,1.915,-.03],[.108,.085,.1]),O([0,1.866,-.066],[.044,.036,.044]));
 H=U(.012,H,O([0,1.9305,-.1395],[.0125,.0105,.0155]),C([0,1.962,-.131],[0,1.936,-.14],.007,.009));H=U(.01,H,O([0,1.9,-.1225],[.023,.0075,.0125]),O([0,1.8895,-.1195],[.0195,.0085,.0125]));
 skin.push({f:H,lo:[-.17,1.8,-.19],hi:[.17,2.15,.17],s:.0125,bones:['head'],c:SK,pid:5,dy:HD});
 // ----- hair: a centre-parted bob with body and a loose wave, swinging on its own ring of points -----
 const wv=(a,y)=>.011*Math.sin(y*46+a*2.3)*clamp((1.95-y)/.1,0,1),shell=U(.05,O([0,2.0,.016],[.158,.158,.166]),(x,y,z)=>{const r=.15+.034*smooth((1.98-y)/.13)-.03*smooth((1.845-y)/.05),Z=z-.03,a=Math.atan2(x,Z);return Math.max((hyp(x,Z*.97)-r-wv(a,y))*.93,y-1.99)});
 const part=(x,y,z)=>.012*Math.exp(-x*x/.00022)*clamp((y-2.05)/.06,0,1),tress=(x,y,z)=>{const a=Math.atan2(x,z-.03);return(Math.sin(a*17+Math.sin(y*30)*.9)*.0042+Math.sin(a*41+y*22)*.0016)*clamp((2.1-y)/.08,0,1)};
 const face=(x,y,z)=>{const t=clamp((y-1.83)/.225,0,1),w=.088*Math.pow(Math.max(0,1-Math.pow(t,2.6)),.62)+.012-.02*smooth((1.9-y)/.07);return Math.max(Math.abs(x)-w,z+.03,y-2.052,1.72-y)};
 const hair=(x,y,z)=>{const a=Math.atan2(x,z-.03),bt=1.812+.012*Math.sin(a*7+1)+.006*Math.sin(a*15)+(z<-.02?.012:0);const h=shell(x,y,z)+part(x,y,z)-tress(x,y,z);const g=-face(x,y,z),v=Math.max(h,bt-y),q=clamp(.5+.5*(g-v)/.02,0,1);return v+(g-v)*q+.02*q*(1-q)};
 const hy=[1.93+HD,1.81+HD],hNet={skirt:true,free:true,cols:7,ys:hy,k:120,reach:.055,w:()=>[[ID.head,1]],ring:(u,r)=>[Math.sin(u*6.28319)*.165,hy[r],.03+Math.cos(u*6.28319)*.165],round:(x,y,z)=>{const v=Math.atan2(x,z-.03)/6.28319;return v<0?v+1:v},down:(x,y)=>(1.93-y)/.12};
 skin.push({f:hair,lo:[-.23,1.78,-.19],hi:[.23,2.19,.24],s:.0155,bones:['head'],w:()=>[[ID.head,1]],nets:[{...hNet,down:(x,y)=>(1.93-y)/.12}],c:0x20130e,dy:HD,pid:12});
 // ----- black rectangular shades, low on the nose -----
 const lensGeo=()=>{const w=.0365,h=.0155,r=.008,s=new THREE.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);const g=new THREE.ExtrudeGeometry(s,{depth:.003,bevelEnabled:true,bevelThickness:.003,bevelSize:.0025,bevelSegments:2,curveSegments:5});g.translate(0,0,-.0015);return g};
 const GY=.804,shades=[...[-1,1].flatMap(s=>[{c:0x08080b,geo:lensGeo,at:[s*.0455,GY,-.1585],rot:[0,-s*.3,s*.07],size:.2,far:true,line:false,pid:2},
  {...limb(0x0b0b0f,[s*.081,GY+.007,-.146],[s*.138,GY+.022,.005],.0036,.0036),size:.2,line:false,pid:2}]),{...limb(0x0b0b0f,[-.012,GY+.005,-.1625],[.012,GY+.005,-.1625],.0036,.0036),size:.2,line:false,pid:2}].map(p=>({...p,on:'head'}));
 // ----- jewels: gold collar ring, amethyst drop, harness buckles with a stone -----
 const gem=(x,y,z,r)=>O([x,y,z],[r,r*1.35,r*.7]),tor=(y0,R,r)=>(x,y,z)=>hyp(hyp(x,(z-.018)*1.0)-R,y-y0)-r;
 skin.push({f:tor(1.702,.0665,.0052),lo:[-.08,1.69,-.065],hi:[.08,1.714,.1],s:.0048,bones:['neck'],c:0xd9a93e,pid:19});
 skin.push({f:gem(0,1.575,zn-.004,.0125),lo:[-.03,1.545,zn-.03],hi:[.03,1.605,zn+.02],s:.0075,bones:['chest'],c:0x9b4fe0,pid:20});
 for(const zz of[zf,zr])skin.push({f:O([0,1.372,zz],[.027,.027,.009]),lo:[-.04,1.335,zz-.025],hi:[.04,1.41,zz+.025],s:.0085,bones:['spine','chest'],c:0x9aa0ac,pid:16},{f:O([0,1.372,zz+Math.sign(zz)*.006],[.013,.016,.009]),lo:[-.03,1.345,zz-.03],hi:[.03,1.4,zz+.03],s:.0075,bones:['spine','chest'],c:0x9b4fe0,pid:20});
 const P5=`else if(pid==5.0&&vBind.y>1.76&&vBind.z<-.03){vec2 p=vec2(abs(vBind.x),vBind.y);vec3 b=diffuseColor.rgb;float sx=sign(vBind.x);
  b=mix(b,vec3(.80,.30,.24),.34*exp(-dot((p-vec2(.072,1.872))/vec2(.024,.016),(p-vec2(.072,1.872))/vec2(.024,.016))));
  // eyelid shade, eye, iris, lashes
  vec2 e=p-vec2(.0495,1.9255);float tl=e.x*.16;e.y-=tl;float up=.0158*sqrt(max(0.,1.-pow(e.x/.0285,2.))),lo_=-.0165*sqrt(max(0.,1.-pow(e.x/.0285,2.)));
  float lid=.028*sqrt(max(0.,1.-pow(e.x/.036,2.)));if(e.y>0.&&e.y<lid)b=mix(b,vec3(.34,.13,.38),.62*(1.-e.y/.034));
  if(abs(e.x)<.0285&&e.y<up&&e.y>lo_){b=vec3(.95,.92,.9)*(1.-.3*smoothstep(up-.008,up,e.y));vec2 i=e-vec2(-.001,-.0005);float r=length(i);if(r<.0142)b=mix(vec3(.33,.17,.075),vec3(.13,.06,.03),smoothstep(.006,.0142,r)+smoothstep(-.004,.012,i.y)*.5);if(r<.0066)b=vec3(.02);
   vec2 g=vec2(vBind.x-sx*.0495,e.y)-vec2(-.0045,.0045);if(length(g)<.0036)b=vec3(1.);if(length(g-vec2(.0085,-.0105))<.0017)b=vec3(.85);}
  if(abs(e.x)<.0305){float w=.0026+.0032*smoothstep(-.02,.03,e.x);if(abs(e.y-up)<w&&e.y>-.004)b=vec3(.025,.015,.02);}
  vec2 k=e-vec2(.0285,.004);if(k.x>-.004&&k.x<.0135&&abs(k.y-k.x*.75)<.0034*(1.-k.x/.0135))b=vec3(.025,.015,.02);
  for(int n=0;n<3;n++){float fn=float(n);vec2 q=e-vec2(.006+fn*.0085,.0168-fn*.003);q.x-=q.y*(.35+fn*.28);if(q.y>0.&&q.y<.0085&&abs(q.x)<.0015*(1.-q.y/.0085))b=vec3(.025,.015,.02);}
  // brows
  vec2 w_=p-vec2(.052,1.9635);float ar=.006*(1.-pow((w_.x-.01)/.034,2.))+w_.x*.13;if(abs(w_.x)<.0315&&abs(w_.y-ar)<.0036*(1.-.62*smoothstep(-.005,.0315,w_.x)))b=vec3(.10,.05,.035);
  // lips
  vec2 m=p-vec2(0.,1.8395);float hw=.0255,t_=clamp(1.-pow(m.x/hw,2.),0.,1.),cu=.0088*pow(t_,.7)-.0028*exp(-m.x*m.x/.000028),cl=-.0125*pow(t_,.62),mid=.0008-.0022*exp(-m.x*m.x/.00012)+.0016*smoothstep(.012,.0255,m.x);
  if(m.x<hw&&m.y<cu&&m.y>cl){b=mix(vec3(.60,.17,.20),vec3(.74,.27,.28),smoothstep(mid,cl,m.y));if(length((vec2(vBind.x,m.y)-vec2(-.006,-.0058))/vec2(.0075,.0018))<1.)b=mix(b,vec3(1.,.8,.78),.55);if(abs(m.y-mid)<.0011)b=vec3(.24,.05,.07);}
  if(length(vec2(vBind.x-.0125,vBind.y-1.8765))<.0026)b=vec3(1.,.82,.38);
  diffuseColor.rgb=b;}`;
 const paint=`//GLOSS
 if(pid==1.0){float yy=vBind.y,ax=abs(vBind.x);vec3 b=diffuseColor.rgb;float st=yy>1.372?abs(ax-(yy-1.372)*.56):abs(ax-(1.372-yy)*.42);
  if(ax<.2&&yy<1.69&&yy>1.05&&st<.0195){pid=0.;b=vec3(.036,.03,.034);if(abs(st-.0155)<.0016)b=vec3(.12,.1,.11);}
  else if(st<.0215&&ax<.2&&yy<1.69)b*=.3;
  else{if(vBind.z<0.&&ax<.0032)b=vec3(.30,.31,.35)*(.6+.4*step(.5,fract(yy*150.)));else if(vBind.z<0.&&ax<.0062&&yy<1.72)b*=.35;
   float sm=abs(ax-(.073+.02*smoothstep(1.3,1.5,yy)-.018*smoothstep(1.32,1.2,yy)));if(sm<.0021&&yy<1.6&&yy>1.25)b=vec3(.16,.06,.26);
   if(yy>1.708)b=vec3(.16,.06,.26);}
  diffuseColor.rgb=b;}
 else if(pid==6.0){float cx=.09+.045*clamp((1.-vBind.y)/.44,0.,1.),lx=abs(vBind.x)-cx;if(lx>.02&&abs(vBind.z)<.0026)diffuseColor.rgb=vec3(.16,.06,.26);}
 else if(pid==12.0){float a=atan(vBind.x,vBind.z-.03),y=vBind.y;float top=smoothstep(2.02,2.09,y);float c=mix(a*15.,sign(vBind.x)*(1.5708-(vBind.z-.03)*6.25)*15.,top)+sin(y*30.+1.6)*.9*(1.-top);float s=sin(c)*.5+sin(c*2.7+1.)*.3+sin(c*6.1)*.2;
  vec3 b=diffuseColor.rgb*(1.+.42*s);float band=exp(-pow((y-2.005-.012*sin(a*9.))/.03,2.));b+=vec3(.075,.045,.03)*band*(.35+.65*smoothstep(-.1,.8,s));b=mix(b,vec3(.17,.095,.06),.4*smoothstep(1.86,1.75,y)*(.5+.5*s));if(abs(vBind.x)<.0028&&y>2.06)b=vec3(.3,.2,.15)*.6;diffuseColor.rgb=b;}
 else if(pid==8.0){float X=vBind.x-sign(vBind.x)*.139,y=vBind.y;vec3 b=diffuseColor.rgb;
  if(vBind.z<-.02&&y>.15){float ln=(y-.165)/.034,fr=fract(ln),u=abs(X);
   if(u<.0235)b*=.55;if(ln>0.&&ln<7.){float d1=abs(X-(fr-.5)*.036),d2=abs(X+(fr-.5)*.036);if(u<.021&&min(d1,d2)<.0032)b=vec3(.16,.15,.17);if(length(vec2((u-.0225),(fr-.5)*.034))<.0042)b=vec3(.62,.64,.69);if(length(vec2((u-.0225),(fr-.5)*.034))<.0019)b=vec3(.03);}
   if(abs(u-.031)<.0011)b=vec3(.2,.19,.22);}
  if(y>.385)b*=.6;if(abs(y-.383)<.0014)b=vec3(.2,.19,.22);if(abs(y-.079)<.0014&&fract(vBind.z*75.)>.35)b=vec3(.26,.25,.28);
  if(abs(y-.132-.1*max(0.,-.09-vBind.z))<.0012&&vBind.z<-.095)b=vec3(.17,.16,.19);if(vBind.z>.055&&abs(vBind.z-.058-.02*sin(y*30.))<.0013&&y<.2)b=vec3(.17,.16,.19);
  if(!gl_FrontFacing)b*=.4;diffuseColor.rgb=b;}
 else if(pid==9.0){if(vBind.y<.014&&fract(vBind.z*42.)<.3)diffuseColor.rgb*=.35;if(abs(vBind.y-.066)<.0018)diffuseColor.rgb=vec3(.16,.15,.18);}
 else if(pid==14.0||pid==17.0){diffuseColor.rgb*=.94+.06*sin(vBind.y*160.);}
 else if(pid==15.0){float y=vBind.y;if(abs(abs(y-1.225)-.03)<.0014)diffuseColor.rgb*=1.9;float a=atan(vBind.x,vBind.z);if(vBind.z<0.&&abs(vBind.x)<.03){float f=fract((y-1.19)/.0235);if(abs(abs(vBind.x)-abs(f-.5)*.044)<.0026)diffuseColor.rgb=vec3(.3,.12,.46);}}
 else if(pid==20.0){diffuseColor.rgb*=.8+.5*smoothstep(-.004,.01,fract(vBind.y*40.)-.5);}
 ${P5}`;
 return{tag:-1,skin,body:shades,paint}}
const CAST={potsticker,potstickerG,robo:norobo,nomad,redskies,nomadW:wildW('B')};
const C=new THREE.Color(),specs={};
const dyed=hex=>{const h={};C.setHex(hex).getHSL(h);return C.setHSL(h.h,h.s*.55,h.l*.62).getHex()};
function spec(name){if(BOSS_SKINS.includes(name))return BM.spec(BOSS_SKINS.indexOf(name));return specs[name]||(specs[name]=FIT[name]?pjSpec(name):SKY[name]?skySpec(name):TALL[name]?tallSpec(name):name==='amethyst'?amySpec():name==='ninja'?NINJA.spec():name==='robo'?roboSpec():(S=>{const skin=BODY.human(S.base);seed=11;const once=f=>{const m={};return(...a)=>{const k=JSON.stringify(a);return m[k]||(m[k]=f(...a))}};
 return{paint:S.paint,tag:S.tag,cape:S.cape,skin,wear:skin,hard:S.plates,thigh:once(S.thigh),shin:once(S.shin),arm:S.arm&&once(S.arm),body:[...S.body(),...(S.skin?S.skin():[]),...(S.base.head===false?[]:BODY.face(S.base)),...(S.glow?S.glow().map(p=>({...p,glow:1,on:'head',far:true,size:.2,y:p.at[1]})).map(p=>p.ride?{...p,on:p.ride}:p.y<.7?{...p,on:'chest'}:p):[])]}})(CAST[name]))}
function make(name,colour){const bk=BOSS_SKINS.indexOf(name);if(bk<0&&!CAST[name]&&!FIT[name]&&!SKY[name]&&!TALL[name]&&name!=='amethyst'&&name!=='ninja')name='potsticker';const S=CAST[name]||{},tag=colour&&colour!==0x22e6ff?dyed(colour):0,o=BODY.actor(bk<0?name:'boss'+bk,()=>spec(name),bk<0?tag:0,[0,1,2,3,4,5,6,7,8]);
 // the bots carry the rifle on their back when it isn't in their hands
 if(S.slung){const s=o.slung=new THREE.Mesh(gunGeo(0),gunMat);s.castShadow=true;s.scale.setScalar(.85);s.position.set(-.14,.25,S.slung);s.rotation.order='ZYX';s.rotation.set(0,Math.PI/2,.95);s.visible=false;o.body.hook.add(s)}
 o.char=name;if(S.extra)S.extra(o);BODY.pose(o,.016,0,{hands:BODY.GRIP[0]});return o}
return{make,spec,BEANIE,KICK,KICKFIT,names:{potsticker:'Chumlee',potstickerG:'Chumlee',robo:'No Robo',nomad:'Dune Nomad',nomadW:'Dune Nomad',amethyst:'Amethyst',redskies:'Red Skies',pj:'PJ',pjB:'PJ',pjC:'PJ',skyshred:'Sky Shred',skyshredB:'Sky Shred',skyshredH:'Sky Shred',tallboy:'Pot',ninja:'Young Ninja',johnny:'Johnny',doug:'Officer Doug',phylis:'Granny Phylis',niner:'Niner',eugene:'Eugene',expell:'Expell A’ Milli',shaman:'Shroom Shaman',bandit:'DeBandit'}}})();
