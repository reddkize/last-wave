// ---------- the twelve fossils and the stone they come in ----------
// Every shape is worked out here from a few formulas (nothing to download). One letter each, three to a rarity, the same letters the server deals out.
// Small enough to build on the spot: the match only ever shows the stone; the fossils themselves are built when one is opened in the store.
const FOSM=(()=>{
 const T=THREE,LIST={
  a:['Ammonite','c'],b:['Trilobite','c'],c:['Fern Frond','c'],d:['Giant Shark Tooth','u'],e:['Raptor Claw','u'],f:['Sea Star','u'],
  g:['Dinosaur Egg','r'],h:['Bug in Amber','r'],i:['Mammoth Tusk','r'],j:['Rex Skull','m'],k:['Opal Ammonite','m'],l:['Six-Fingered Hand','m']},
  KIND={c:['Common','#d9c7a3',0xd0a860],u:['Uncommon','#6fdc7c',0x4fd464],r:['Rare','#58aaff',0x3d96ff],m:['Mystical','#ff6fe0',0xff4fd8]},ORDER='abcdefghijkl';
 const h=(x,y=0,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},
  ns=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-a),v=s(y-b),w=s(z-c),l=(p,q,t)=>p+(q-p)*t,g=(i,j,k)=>h(a+i,b+j,c+k);return l(l(l(g(0,0,0),g(1,0,0),u),l(g(0,1,0),g(1,1,0),u),v),l(l(g(0,0,1),g(1,0,1),u),l(g(0,1,1),g(1,1,1),u),v),w)},
  C=x=>new T.Color(x),mixC=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(1,t))),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 // a grid of points i,j -> [position, colour], joined into a skin
 const grid=(n,m,f)=>{const P=[],K=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const[p,c]=f(i/n,j/m);P.push(...p);K.push(c.r,c.g,c.b);if(i<n&&j<m){const a=i*(m+1)+j;I.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}}return{P,K,I}};
 const tube=(n,m,path,rad,col,flat=1)=>{const pt=t=>new T.Vector3(...path(t));return grid(n,m,(u,v)=>{const p=pt(u),d=pt(Math.min(1,u+.01)).sub(pt(Math.max(0,u-.01))).normalize(),s=new T.Vector3().crossVectors(d,new T.Vector3(0,0,1)).normalize(),b=new T.Vector3().crossVectors(s,d),a=v*6.28319,r=Math.max(.0005,rad(u,a));p.addScaledVector(s,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r*flat);return[[p.x,p.y,p.z],col(u,a)]})};
 const ball=(x,y,z,a,b,c,col,n=14)=>grid(n,n,(u,v)=>{const t=u*Math.PI,f=v*6.28319;return[[x+Math.sin(t)*Math.cos(f)*a,y+Math.cos(t)*b,z+Math.sin(t)*Math.sin(f)*c],col]});
 const join=(...L)=>{const P=[],K=[],I=[];for(const g of L.flat(9)){const o=P.length/3;for(const v of g.P)P.push(v);for(const v of g.K)K.push(v);for(const v of g.I)I.push(v+o)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(K,3));q.setIndex(I);q.computeVertexNormals();return q};
 const conv=(g,col)=>{const a=g.attributes.position,P=[...a.array],K=[],I=g.index?[...g.index.array]:[...Array(a.count).keys()];for(let i=0;i<a.count;i++){const c=col(a.getX(i),a.getY(i),a.getZ(i));K.push(c.r,c.g,c.b)}g.dispose();return{P,K,I}};
 const BONE=C(0xd8c39a),DARK=C(0x6b4a2c),IV=C(0xeadcb8),STONE=C(0x9a7f5e);
 // the coil of an ammonite: a tube that grows as it winds outward, ribbed all the way
 const coil=(turns,ribs,col)=>tube(260,12,t=>{const a=t*turns*6.28319,R=.60*Math.exp((t-1)*2.35);return[Math.cos(a)*R*.94+.02,Math.sin(a)*R*.94,.05*(1-t)]},(t,a)=>{const th=t*turns*6.28319;return .60*Math.exp((t-1)*2.35)*.335*(1+.085*Math.cos(th*ribs))*(t>.985?(1-t)/.015*.5+.5:1)},col,.82);
 const MAKE={
  a:()=>join(coil(3.3,9,(t,a)=>mixC(mixC(DARK,BONE,.35+.65*(.5+.5*Math.cos(t*3.3*6.28319*9))),C(0xb98a55),.35*ns(t*30,a,1)))),
  k:()=>join(coil(3.3,7,(t,a)=>{const c=C(0);c.setHSL((t*2.6+.09*Math.sin(a*2)+.12*ns(t*40,a*2,3))%1,.95,.5+.12*Math.cos(t*3.3*6.28319*7));return c})),
  // three lobes side to side, a ridge for every segment, a wide shield of a head and a fan of a tail
  b:()=>{const wd=v=>v<.3?.40*Math.sqrt(Math.max(0,1-Math.pow((.3-v)/.3,2.4)))+.0005:.36*Math.pow(Math.max(0,1-Math.pow((v-.3)/.7,2.6)),.62)+.0005;
   return join(grid(150,40,(v,u)=>{const x=(u*2-1),w=wd(v),seg=v>.3&&v<.86,ph=(v-.3)/.56*11,rid=seg?Math.pow(Math.abs(Math.sin(ph*Math.PI)),.6):v>=.86?.5+.5*Math.pow(Math.abs(Math.sin((v-.86)/.14*Math.PI*3)),.7):1,ax=Math.abs(x),mid=Math.sqrt(Math.max(0,1-Math.pow(x/.34,2)))*.13,side=ax>.3?Math.sqrt(Math.max(0,1-Math.pow((ax-.64)/.37,2)))*.1:0,z=Math.max(mid,side)*(v<.3?sm(0,.14,v)*1.05:1)*(.62+.38*rid)*(1-.5*sm(.7,1,v)),jag=seg&&ax>.86?.035*(rid-.5):0;
     return[[x*(w+jag),.58-v*1.16,z],mixC(C(0x3d2a1c),C(0xa67a4c),.15+.85*rid*(.45+z*5))]}),[-1,1].map(s=>ball(s*.2,.33,.1,.055,.085,.055,C(0x2a1a12))),[-1,1].map(s=>tube(24,6,t=>[s*(.37-.06*t+.05*Math.sin(t*3)),.24-.42*t,.02],t=>.028*(1-t)+.002,()=>C(0x7d5a38))))},
  c:()=>{const stem=t=>[.16*Math.sin(t*2.2)-.08,-.6+1.2*t,.02],L=[tube(40,6,stem,t=>.02*(1-t*.8),()=>C(0x35261a))];for(let i=0;i<17;i++)for(const s of[-1,1]){const t=.1+i*.054,p=stem(t),len=.40*Math.pow(Math.sin(Math.PI*Math.min(1,.2+t*.82)),.8)+.02,up=.35+.5*t;
    L.push(grid(14,6,(u,v)=>{const w=.047*Math.sin(Math.PI*Math.min(1,u*.93+.07))*(1+.22*Math.sin(u*34))*(len/.4+.25),q=v*2-1,X=u*len,Y=q*w+.06*u*u;return[[p[0]+s*(X*Math.cos(up)-Y*Math.sin(up)*.4),p[1]+X*Math.sin(up)+Y*Math.cos(up),.03+.022*(1-q*q)],mixC(C(0x2c1e14),C(0x7a5836),.25+.75*Math.abs(q))]}))}
   const slab=new T.CylinderGeometry(.70,.74,.1,13,1);slab.rotateX(Math.PI/2);slab.scale(.86,1.02,1);slab.translate(0,0,-.045);return join(conv(slab,(x,y)=>mixC(C(0xcbb184),C(0xe6d3a8),ns(x*5,y*12,1))),L)},
  d:()=>join([1,-1].map(s=>grid(70,36,(v,u)=>{const x=u*2-1,ax=Math.abs(x),root=v<.27,k=root?v/.27:(v-.27)/.73,w=root?.47-.05*Math.cos(k*3.1):.44*Math.pow(1-k,.78)*(1+.028*Math.sin(k*150)),y=root?.56-.3*k-.16*(1-ax)*(1-k):.26-.84*k+.10*(1-ax)*(1-k),z=(root?.14*Math.sqrt(1-x*x*.98):.13*Math.sqrt(Math.max(0,1-x*x))*(1-k*.75));
     return[[x*w+.10*k*k*(root?0:1),y,s*z],root?mixC(C(0x4b3525),C(0x94704a),ns(x*9,v*50,2)):mixC(C(0x2f4145),C(0x9fb3ad),.15+.6*ax*ax+.3*ns(x*3,k*24,5))]}))),
  e:()=>{const pa=t=>{const a=-.5+t*2.5;return[.12-.52*Math.cos(a)+.24,.46*Math.sin(a)-.06+(t<.12?0:0),0]};return join(tube(90,18,pa,(t,a)=>t<.14?.155+.05*Math.sin(t/.14*Math.PI)*(1+.25*Math.sin(a*2)):.168*Math.pow(1-(t-.14)/.86,.82)*(1-.1*sm(.9,1,Math.abs(Math.sin(a)))),(t,a)=>t<.15?mixC(C(0x8a6a46),C(0xcbb083),ns(a*3,t*60,1)):mixC(C(0x1e1512),C(0x86623a),.15+.5*Math.pow(ns(a*5,t*7,2),2)+.55*Math.pow(1-t,3)),.62),ball(pa(0)[0],pa(0)[1],0,.16,.13,.11,C(0xa88760)))},
  f:()=>join(grid(44,150,(u,v)=>{const a=v*6.28319,arm=Math.pow(.5+.5*Math.cos(a*5-Math.PI/2*5),1.7),R=.16+.46*arm,r=u*R,x=Math.cos(a)*r,y=Math.sin(a)*r,z=.17*Math.pow(Math.max(0,1-u*u),.6)*(1-.62*u*arm)+.014*Math.pow(ns(x*26,y*26,1),3)*4*(1-u);return[[x,y,z],mixC(mixC(C(0x7e3f28),C(0xd99a62),ns(x*24,y*24,1)),C(0xf0d4a0),.8*Math.pow(Math.max(0,Math.cos(a*5-Math.PI/2*5)),18)*(1-u*.5))]})),
  g:()=>join(grid(46,60,(u,v)=>{const t=u*Math.PI,f=v*6.28319,y=Math.cos(t),r=Math.sin(t)*(1-.13*y),b=Math.pow(ns(f*7+(v>.5?0:0),t*9,2),2),e=1+.03*b;const top=y>.47+.13*Math.sin(f*6)+.06*Math.sin(f*13);return[[Math.cos(f)*r*.43*e,y*.57*e+(top?.055:0),Math.sin(f)*r*.43*e],top&&y<.66+.1*Math.sin(f*6)?mixC(C(0x3b2a22),C(0xb39d80),sm(.5,.66,y)):mixC(mixC(C(0x59788a),C(0xb9cdc9),b+.2),C(0x3a2c26),ns(f*6,t*8,9)>.72?.75:0)]})),
  h:()=>{const Bk=C(0x140c08),br=C(0x3a2212),L=[ball(0,-.13,.0,.085,.2,.075,Bk),ball(0,.1,.02,.085,.095,.085,br),ball(0,.235,.02,.065,.06,.06,Bk),...[-1,1].map(s=>ball(s*.05,.255,.055,.034,.036,.03,C(0x8a1c12),8))];
   for(const s of[-1,1]){for(let i=0;i<3;i++){const y=.14-.07*i,d=.75-.75*i;L.push(tube(16,5,t=>[s*(.06+.29*t),y+d*.22*t+(t>.5?-(t-.5)*.34:t*.16),.03],t=>.011*(1-.6*t),()=>Bk))}L.push(tube(10,5,t=>[s*(.02+.1*t),.28+.17*t-.06*t*t,.03],t=>.006,()=>Bk));
    L.push(grid(14,6,(u,v)=>{const q=v*2-1,w=.085*Math.sin(Math.PI*Math.pow(u,.7));return[[s*(.03+.13*u+q*w*.9),.1-.40*u+q*w*.3,.085+.004*q],mixC(C(0xd6a85e),C(0x8a5a26),Math.abs(q)*.8)]}))}return join(L)},
  i:()=>join(tube(120,20,t=>{const a=-1.15+t*3.5;return[-.50*Math.cos(a)*(1-.12*t)+.02,.50*Math.sin(a)*(1-.08*t)-.02,.34*t-.17]},(t,a)=>.118*Math.pow(1-t*.985,.55)*(t<.02?.72:1)*(1+.025*Math.sin(t*120)),(t,a)=>t<.03?C(0x5a3a22):mixC(mixC(IV,C(0xb07a44),Math.pow(ns(a*2.2,t*4,4),2)+(t<.2?.35*(1-t/.2):0)),C(0x6a4526),ns(a*7,t*3,7)>.74?.5:0))),
  // the skull: two cheek plates cut from a side view with real openings, drawn together towards the snout, a roof between them, and a jaw full of teeth
  j:()=>{const col=(x,y,z)=>mixC(mixC(C(0x7a5836),C(0xe3cfa2),.3+.8*ns(x*7,y*9,z*7)),C(0x54381f),ns(x*15,y*15,3)>.78?.45:0),sh=(pts,holes)=>{const c=new T.CatmullRomCurve3(pts.slice(0,-1).map(p=>new T.Vector3(p[0],p[1],0)),true,'centripetal'),s=new T.Shape(c.getPoints(72).slice(0,-1).map(p=>new T.Vector2(p.x,p.y)));
     for(const[x,y,a,b,r]of holes||[])s.holes.push(new T.Path([...Array(18).keys()].map(i=>{const t=-i/18*6.2832,X=Math.cos(t)*a,Y=Math.sin(t)*b,q=r||0;return new T.Vector2(x+X*Math.cos(q)-Y*Math.sin(q),y+X*Math.sin(q)+Y*Math.cos(q))})));return s},
    nar=x=>.25-.155*(x+.55),bend=(g,s,k)=>{const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,s*(a.getZ(i)+nar(a.getX(i))*k-.03));if(s<0){const I=g.index;if(!I){for(let i=0;i<a.count;i+=3)for(const q of['X','Y','Z']){const t=a['get'+q](i);a['set'+q](i,a['get'+q](i+1));a['set'+q](i+1,t)}}}return g},
    ex=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.016,bevelSize:.014,bevelSegments:2,curveSegments:14}),
    up=()=>sh([[-.52,.02],[-.56,.22],[-.47,.37],[-.28,.41],[-.08,.385],[.14,.33],[.4,.29],[.57,.20],[.615,.07],[.56,-.01],[.34,.0],[.08,-.035],[-.16,-.05],[-.34,-.1],[-.50,-.12],[-.52,.02]],[[-.19,.25,.073,.088,.2],[.06,.165,.112,.085,-.2],[-.40,.14,.062,.12,.15],[.475,.17,.045,.028,-.4]]),lo=()=>sh([[-.53,-.13],[-.38,-.16],[-.14,-.16],[.16,-.165],[.42,-.16],[.55,-.135],[.565,-.20],[.46,-.28],[.2,-.30],[-.06,-.33],[-.28,-.345],[-.47,-.27],[-.53,-.13]],[[-.27,-.245,.055,.03,0]]);
    const L=[ball(-.2,.15,0,.31,.2,.15,C(0x1c110b)),ball(.28,.12,0,.27,.1,.1,C(0x1c110b))];for(const s of[1,-1]){L.push(conv(bend(ex(up(),.05),s,1),col),conv(bend(ex(lo(),.045),s,.9),col));
     for(let i=0;i<13;i++){const x=.56-i*.054,z=s*(nar(x)-.012),l=(.075+.06*Math.sin(i*.55+.6))*(i%2?.8:1);L.push(tube(7,7,t=>[x-.03*t*t,-.008-.035*sm(.3,-.2,x)-l*t,z],t=>.019*Math.pow(1-t,.7)+.001,t=>mixC(C(0xf7ebcb),C(0xa97b46),1-t)));if(i<11)L.push(tube(6,6,t=>[x-.045-.02*t,-.165+l*.72*t,z*.9],t=>.016*Math.pow(1-t,.7)+.001,t=>mixC(C(0xf7ebcb),C(0xa97b46),1-t)))}
     L.push(ball(-.2,.345,s*.19,.1,.04,.05,C(0xc7a878),8))}
    L.push(grid(34,12,(u,v)=>{const x=-.5+1.09*u,q=v*2-1,y=.385-.02*Math.cos(u*3)-.17*Math.pow(u,2.6)-.02*q*q+.012*ns(x*14,q*4,1)-(u<.06?.05:0);return[[x,y,-q*(nar(x)+.015)],col(x,y,q)]}),grid(8,10,(u,v)=>{const q=v*2-1;return[[-.52-.02*Math.sin(u*3),.34-.42*u,q*.24*(1-.2*u)],col(u,q,2)]}));return join(L)},
  // bones of a hand, one finger too many
  l:()=>{const L=[],bone=(a,b,r)=>L.push(tube(16,9,t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+.02*Math.sin(t*Math.PI)],t=>r*(.62+.5*Math.pow(Math.abs(t*2-1),2.4))*(t<.03||t>.97?.5:1),(t,a_)=>mixC(C(0x7c5a38),C(0xf0e0b8),.35+.5*Math.abs(Math.cos(t*Math.PI))+.25*ns(t*9,a_,r*99))));
   for(let i=0;i<7;i++)L.push(ball(-.15+.1*(i%4)+(i>3?.05:0),-.40-.085*(i>3?1:0),.01,.056,.05,.045,mixC(BONE,DARK,.25*h(i))));
   const F=[[-.66,.50,.30],[-.24,.17,.40],[-.09,.09,.47],[.06,.02,.49],[.21,-.06,.44],[.37,-.14,.34]];F.forEach(([an,x0,len],i)=>{const x=-(.02)-x0*1.0+.02,dir=i?[Math.sin(an),Math.cos(an)]:[-.78,.62],p=[i?-.18+.072*i:-.2,-.34+(i?.01:0),.02],q=[p[0]+dir[0]*.25,p[1]+dir[1]*(i?.29:.2),.06];bone(p,q,.036);let c=q,n=i?3:2;for(let k=0;k<n;k++){const l=len*(k?k>1?.25:.33:.46)*(i?1:1.15),b=an*(1+.06*k),d2=i?[Math.sin(b),Math.cos(b)]:[-.6+.16*k,.8],e=[c[0]+d2[0]*l,c[1]+d2[1]*l,c[2]-.035*k];bone([c[0]+d2[0]*.012,c[1]+d2[1]*.012,c[2]],e,.032-.005*k);c=e}L.push(tube(6,6,t=>[c[0]+.04*Math.sin(an)*t,c[1]+.06*t,c[2]-.02*t],t=>.018*(1-t)+.001,()=>C(0x6a4a2c)))});return join(L)}};
 const mats={};let amberMat=null;
 const mat=k=>mats[k]||(mats[k]=new T.MeshPhongMaterial({vertexColors:true,specular:k==='k'?0xffffff:0x3a3026,shininess:k==='k'?90:22,emissive:k==='k'?0x2a1030:0x120c08,side:T.DoubleSide}));
 const cache={};
 function fossil(k){const g=new T.Group(),geo=cache[k]||(cache[k]=MAKE[k]());g.add(new T.Mesh(geo,mat(k)));
  if(k==='h'){amberMat=amberMat||new T.MeshPhongMaterial({color:0xff8a14,specular:0xffe6a0,shininess:120,emissive:0x3a1400,transparent:true,opacity:.4,depthWrite:false});const a=join(grid(26,36,(u,v)=>{const t=u*Math.PI,f=v*6.28319,x=Math.sin(t)*Math.cos(f)*.56,y=Math.cos(t)*.56,z=Math.sin(t)*Math.sin(f)*.56,n=1+.1*ns(x*3+5,y*3+5,z*3+5);return[[x*n*.86,y*n*1.04,z*n*.55],C(0xffffff)]}));g.add(new T.Mesh(a,amberMat))}
  return g}
 // the stone: a round nodule in two halves that fit together along a broken edge, with the coil of an ammonite showing on its face
 let halves=null;
 function stone(){if(!halves){const one=s=>grid(26,48,(u,v)=>{const t=u*Math.PI/2,f=v*6.28319,cx=Math.sin(t)*Math.cos(f),cy=Math.sin(t)*Math.sin(f),cz=Math.cos(t),n=1+.16*(ns(cx*2.4+9,cy*2.4+9,cz*2.4*s+9)-.5)+.05*(ns(cx*9+3,cy*9+3,cz*9*s+3)-.5),edge=.06*(ns(cx*6+4,cy*6+4,1)-.5)+.03*(ns(cx*19,cy*19,2)-.5),c=mixC(C(0x6e5a48),C(0xa98d6c),ns(cx*8+2,cy*8+2,cz*8*s+2));return[[cx*.5*n,s*cy*.44*n*s,s*cz*.34*n+edge*(u>.0?u*u*u:0)],mixC(c,C(0x3c2e26),sm(.93,1,u)*.9)]});
    const fix=(g,s)=>{if(s<0)for(let i=0;i<g.I.length;i+=3){const t=g.I[i];g.I[i]=g.I[i+1];g.I[i+1]=t}return g};
    const sp=tube(110,8,t=>{const a=t*2.4*6.28319,R=.27*Math.exp((t-1)*2),x=Math.cos(a)*R,y=Math.sin(a)*R;return[x,y,.335*Math.sqrt(Math.max(.1,1-(x*x/.25+y*y/.2)))+.0]},t=>.27*Math.exp((t-1)*2)*.27*(1+.1*Math.cos(t*2.4*6.28319*8)),t=>mixC(C(0x8a6238),C(0xf2dcae),.5+.5*Math.cos(t*2.4*6.28319*8)),.8);
    halves=[join(fix(one(1),1),sp),join(fix(one(-1),-1))]}
  const g=new T.Group(),A=new T.Mesh(halves[0],mat('a')),B=new T.Mesh(halves[1],mat('a'));g.add(A,B);
  // the light in the crack between them
  const m=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),c=new T.Mesh(new T.TorusGeometry(.485,.014,5,60),m);c.scale.set(1.02,.9,2.2);g.add(c);return Object.assign(g,{front:A,back:B,seam:c})}
 const name=k=>LIST[k]?LIST[k][0]:'Fossil',kind=k=>LIST[k]?LIST[k][1]:'c';
 return{LIST,KIND,ORDER,fossil,stone,name,kind,word:k=>KIND[kind(k)][0],css:k=>KIND[kind(k)][1],hex:k=>KIND[kind(k)][2]}})();

// ---------- the sound of a fossil ----------
// One tune for the smoke in a match and for the shaking stone in the store: a low rumble, and a run of bone-and-wood notes that climbs faster and faster without ever landing.
// The landing is `reveal`, and it is longer and richer the rarer the fossil. So the ear knows in the match what is coming in the store.
const FOSSND=(()=>{
 const RUN=[147,175,196,220,262,294,349,392,440,523,587,698],LAND=[[294,440],[294,370,440,587],[294,370,440,587,740,880],[294,370,440,587,740,880,1175,1480,1760]];
 const bone=(t,f,v)=>{tone(prioIn,f,t,.32,'triangle',.3*v,f*.995);tone(prioIn,f*2.76,t,.09,'sine',.13*v,f*2.7);burst_(prioIn,t,.03,.22*v,'bandpass',2400,1500,4)};
 // grows until the moment of the beam, then cuts
 const swell=(t,len,v,src)=>{const g=ac.createGain();g.gain.setValueAtTime(.012,t);g.gain.exponentialRampToValueAtTime(v,t+len-.05);g.gain.linearRampToValueAtTime(0,t+len);g.connect(prioIn);const q=src(g);q.start(t);q.stop(t+len)};
 function build(len){if(!kit())return;const t=ac.currentTime+.02;spotlight(len+.6);
swell(t,len,.5,o=>{const q=ac.createOscillator();q.frequency.setValueAtTime(38,t);q.frequency.exponentialRampToValueAtTime(64,t+len);q.connect(o);return q});swell(t,len,.34,o=>{const q=ac.createBufferSource(),f=ac.createBiquadFilter();q.buffer=noiseBuf;q.loop=true;f.type='lowpass';f.Q.value=.8;f.frequency.setValueAtTime(130,t);f.frequency.exponentialRampToValueAtTime(1900,t+len);q.connect(f);f.connect(o);return q});
  let x=.08,i=0;while(x<len-.04){const k=x/len;bone(t+x,RUN[Math.min(RUN.length-1,Math.floor(k*k*9)+(i%3))],.45+.55*k);x+=(.33-.265*k)*Math.min(1,len/2.2+.15);i++}}
 function reveal(r){if(!kit())return;const t=ac.currentTime+.01,L=LAND[r];spotlight(1.6);
  tone(prioIn,110,t,1.1,'sine',1,27);burst_(prioIn,t,.5,.75,'lowpass',3200,160);burst_(prioIn,t+.02,1.3,.28,'bandpass',900,240,.6);tone(prioIn,147,t,1.1+.4*r,'sawtooth',.07,146);tone(prioIn,73.5,t,1.1+.4*r,'triangle',.4,73);
  L.forEach((f,i)=>{const d=.05+i*.075;bone(t+d,f,1);tone(prioIn,f,t+d,.9+.3*r,'triangle',.15,f)});if(r>1)for(let i=0;i<8*r;i++)tone(prioIn,2100+((i*733)%1900),t+.45+i*.055,.12,'sine',.06,2000)}
 const take=r=>{if(!kit())return;const t=ac.currentTime+.01;burst_(prioIn,t,.1,.35,'bandpass',900,300);LAND[r].slice(0,3).forEach((f,i)=>bone(t+.04+i*.07,f*2,.8))};
 return{build,reveal,take}})();
