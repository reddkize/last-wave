// ---------- The Henchman: how he looks, his name card and his sting ----------
// One man, every time: a broad enforcer in a long moving coat, a steel half-mask and a sledgehammer with a forge-hot head. Armband, scarf and trim take the colour of the boss he works for.
const HENCH=(()=>{const{ball,box,cone,ring,limb}=CHARS.kit,{sheet,strap,drape,disc}=BODY;
 const COAT=0x2c2826,COAT2=0x3a3430,DARK=0x17140f,STEEL=0x55585c,STEEL2=0x4a4d51,LEATHER=0x4a3222,BRASS=0xa8843a,SKIN=0xa9785a,TAG=0x01fe02;
 const TRIM=[0xb23a2c,0x2f55b8,0xc65a96,0xd0641f,0x4fa85c,0x7a4bb0,0x3f9a62,0xc89a28,0x9040c0]; // muted boss colours: Johnny .. Amethyst
 const BOSS=['Johnny','Doug','Phylis','Niner','Eugene','Expell','the Shaman','DeBandit','Amethyst'];
 let S=null;const spec=()=>{if(S)return S;const B={skin:SKIN,top:COAT,sleeve:1.86,pants:0x24262a,shoe:0x14110f,sole:0x2a2522,boot:.4,glove:LEATHER,wide:1.14,arm:1.2,chest:1.2,belly:1.1,waist:1.08,neck:1.2,jaw:1.12,brow:0x1d1410,scowl:.42,iris:0x9a6a2a};const skin=BODY.human(B),l={},m={};
  const R=[[.05,.0,.74],[-.04,.0,.74],[-.14,.235,.8],[-.34,.29,.84],[-.56,.35,.86],[-.76,.405,.88]]; // the coat's skirt, open at the front
  return S={tag:TAG,res:1.9,skin,wear:skin,
   thigh:o=>l[o]||(l[o]=[]),
   shin:o=>m[o]||(m[o]=[ball(STEEL2,.082,.1,.052,0,-.03,-.062),box(STEEL2,.1,.2,.03,0,-.22,-.085),ring(DARK,.09,.012,0,-.16,0),ring(DARK,.09,.012,0,-.3,0),ball(STEEL2,.07,.045,.06,0,-.55,-.17)]),
   arm:(a,e,h)=>{const at=t=>e.map((v,k)=>v+(h[k]-v)*t),out=[limb(LEATHER,at(.4),at(.82),.07,.062),ring(BRASS,.066,.009,...at(.6))];if(a[0]<0){const q=t=>a.map((v,k)=>v+(e[k]-v)*t);out.push(limb(TAG,q(.42),q(.7),.098,.094))}return out}, // the armband
   body:[drape(COAT,R,.2,6.083,{skirt:true,fold:6,gap:.02,cols:38,torn:.012,net:[10,[-.12,-.33,-.54,-.75]]}),drape(TAG,[[-.7,.392,.88],[-.735,.402,.88]],.22,6.063,{skirt:true,fold:6,gap:.024,cols:38,on:0,line:false}),
    // breast of the coat: two crossed flaps, big lapels, brass buttons, a belt that means business
    sheet(COAT2,[[-.02,.02],[.17,.02],[.19,.3],[.13,.5],[.02,.4]],{up:.02}),sheet(COAT2,[[-.17,.02],[.03,.02],[.05,.4],[-.13,.5],[-.19,.3]],{up:.014}),
    sheet(0x4a423c,[[.03,.3],[.13,.42],[.15,.53],[.07,.55]],{up:.032}),sheet(0x4a423c,[[-.03,.3],[-.13,.42],[-.15,.53],[-.07,.55]],{up:.032}),
    ...[.08,.17,.26].flatMap(y=>[-.075,.095].map(x=>ball(BRASS,.018,.018,.014,x,y,-.232))),
    ring(LEATHER,.225,.045,0,-.02,0,.7),box(STEEL,.11,.085,.03,0,-.02,-.178),box(DARK,.06,.04,.034,0,-.02,-.182),box(LEATHER,.1,.12,.07,.2,-.08,-.06),box(LEATHER,.1,.12,.07,-.2,-.08,-.06),
    strap(LEATHER,[[.19,.56],[.08,.38],[-.06,.18],[-.17,.02]],.05,{up:.034}),
    // a high collar, the scarf in the boss's colour, one riveted shoulder plate
    ring(COAT2,.135,.05,0,.63,.02,.9),ring(TAG,.115,.036,0,.665,-.01,.9),box(TAG,.085,.17,.03,-.07,.52,-.235,[0,0,-.18]),
    {...ball(STEEL2,.15,.1,.15,.265,.545,0),free:true,on:'clavR'},{...ring(STEEL,.13,.014,.265,.53,0,1),free:true,on:'clavR'},...[-.07,.0,.07].map(z=>({...ball(BRASS,.014,.014,.014,.3,.625,z),free:true,on:'clavR'})),
    // cropped hair, steel half-mask with slits and rivets, a strap round the back
    ball(0x1c1512,.148,.118,.146,0,.892,.014),ball(0x1c1512,.12,.08,.09,0,.82,.075),
    {...ball(STEEL,.122,.088,.09,0,.748,-.078),on:'head',far:true},{...box(STEEL,.05,.075,.05,0,.765,-.15),on:'head'},...[-.045,-.015,.015,.045].map(x=>({...box(DARK,.012,.05,.012,x,.722,-.166+Math.abs(x)*.25),on:'head'})),...[-1,1].map(s=>({...ball(BRASS,.012,.012,.01,s*.088,.775,-.125),on:'head'})),...[-1,1].map(s=>({...box(LEATHER,.02,.035,.12,s*.132,.79,-.0),on:'head'})),
    ...BODY.face({...B,mouth:null})]}};
 // the forge glow: one soft sprite behind a hot steel head. No real light, so nothing else has to be redrawn
 const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,190,90,.95)');q.addColorStop(.35,'rgba(255,120,30,.45)');q.addColorStop(1,'rgba(200,50,10,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const steelMat=new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x1a1210,shininess:30,specular:0x3a3028}),hotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#ff9a34';g.fillRect(0,0,64,64);for(let i=0;i<70;i++){g.fillStyle=['#ffd27a','#ff6a14','#d8400c','#ffb850'][i&3];g.globalAlpha=.55;g.beginPath();g.arc((i*37)%64,(i*53)%64,2+i%6,0,7);g.fill()}return new THREE.CanvasTexture(c)})();
 let steelG=null,hotG=null;const hotMat=new THREE.MeshBasicMaterial({map:hotTex});
 function hammer(){if(!steelG){steelG=CHARS.kit.build(BODY.soften([limb(0x5a3a20,[0,-.5,0],[0,.62,0],.024,.028),limb(LEATHER,[0,-.48,0],[0,-.16,0],.031,.031),ball(STEEL2,.036,.03,.036,0,-.52,0),box(STEEL2,.15,.16,.2,0,.66,0),box(DARK,.158,.04,.21,0,.66,0),box(STEEL2,.165,.175,.04,0,.66,-.1),box(STEEL2,.165,.175,.04,0,.66,.1)]),0);
   const bits=[[.17,.18,.07,0,.66,-.165],[.17,.18,.07,0,.66,.165],[.162,.018,.12,0,.7,0],[.162,.018,.12,0,.62,0]].map(([w,h,d,x,y,z])=>new THREE.BoxGeometry(w,h,d).translate(x,y,z)),n=bits.reduce((a,b)=>a+b.index.count,0),p=[],u=[];for(const b of bits){const q=b.toNonIndexed();p.push(...q.attributes.position.array);u.push(...q.attributes.uv.array)}
   hotG=new THREE.BufferGeometry();hotG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));hotG.setAttribute('uv',new THREE.Float32BufferAttribute(u,2))}
  const h=new THREE.Group(),s=new THREE.Mesh(steelG,steelMat),t=new THREE.Mesh(hotG,hotMat),g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.castShadow=true;g.position.y=.66;g.scale.set(.95,.95,1);h.add(s,t,g);h.glow=g;return h}
 const AT=[.37,.29,-.42],GAT=[.3,.3,-.4]; // GAT: where his SMG sits; its pistol grip is .095 under and .071 behind that point
 function make(kind){const o=BODY.actor('hench',spec,TRIM[kind]||TRIM[0],[3],[GAT]);const act=new THREE.Group();act.position.set(0,0,0);act.hands=[new THREE.Vector3(),new THREE.Vector3()];const h=hammer();act.add(h);act.hammer=h;o.b.add(act);o.act_=act;o.grip=[new THREE.Vector3(GAT[0],GAT[1]-.095,GAT[2]+.071),new THREE.Vector3(-.3,.2,-.25)];
  o.ws=1.16;o.hy=1.05;o.g.scale.set(1.16,1.05,1.16);o.k=null;return o}
 const warm=(kind,now)=>BODY.prepare('hench',spec,TRIM[kind]||TRIM[0],now);
 // where the hammer and both hands are, for each thing he does. h: hammer grip point, r: hammer turn (x, z), two: both hands on it. Blended, so moves flow into each other
 const P={rest:{h:[-.33,.2,-.2],r:[.62,.16],two:0},up:{h:[-.02,.92,-.02],r:[.75,0],two:1},down:{h:[-.02,.02,-.55],r:[-1.75,0],two:1},ram:{h:[-.12,.3,-.42],r:[-.25,1.25],two:1},reach:{h:[-.42,.05,.1],r:[1.1,.2],two:0},wind:{h:[-.38,.5,-.12],r:[.35,.5],two:0}};
 const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
 function arms(o,want,dt,heat){const w=P[want],A=o.act_,H=A.hammer;if(!o.k)o.k={h:[...w.h],r:[...w.r],two:w.two};const k=o.k,s=1-Math.exp(-(want==='down'?34:14)*dt);for(let i=0;i<3;i++)k.h[i]+=(w.h[i]-k.h[i])*s;for(let i=0;i<2;i++)k.r[i]+=(w.r[i]-k.r[i])*s;k.two+=(w.two-k.two)*s;
  H.position.set(k.h[0],k.h[1],k.h[2]);H.rotation.set(k.r[0],0,k.r[1]);H.updateMatrix();q.setFromEuler(H.rotation);
  // left hand at the grip; the right one on his SMG, or further up the shaft when the hammer needs both
  A.hands[1].set(0,-.3,0).applyQuaternion(q).add(H.position);H.position.sub(v.set(0,-.3,0).applyQuaternion(q));H.position.x+=0;A.hands[1].set(0,-.3,0).applyQuaternion(q).add(H.position);
  const gun=o.grip[0].clone().applyQuaternion(o.gun.quaternion).add(o.gun.position);A.hands[0].set(0,.02,0).applyQuaternion(q).add(H.position).lerp(gun,1-k.two);o.gun.visible=k.two<.5;
  const f=.8+.1*Math.sin(T*7)+.06*Math.sin(T*17.3)+heat*.9;H.glow.scale.set(1.35*f,1.35*f,1);H.glow.material.opacity=Math.min(1,.88+heat*.12);return A}
 function drop(o){const H=o.act_&&o.act_.hammer;if(!H)return;H.glow.visible=false;H.position.set(.05,.2,-.3);H.rotation.set(0,0,1.25);o.gun.visible=true}
 // ----- his name card: stamped steel, half the size of a boss card -----
 const el=document.createElement('div');el.id='hcard';el.innerHTML='<b>THE HENCHMAN</b><small></small>';document.getElementById('hud').appendChild(el);let cardT=0;
 function card(kind){const n=BOSS[kind]||'the boss',s=el.querySelector('small');s.textContent=(n+(n.endsWith('s')?'’':'’s')+' right hand').toUpperCase();s.style.color='#'+new THREE.Color(TRIM[kind]||TRIM[0]).lerp(new THREE.Color(0xffffff),.5).getHexString();el.classList.toggle('two',dbl());el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(cardT);cardT=setTimeout(()=>el.classList.remove('on'),3200)}
 // ----- his sting: two hammer blows on an anvil, then a dirty low riff. Three seconds, made live, original -----
 let bus=null;const hush=()=>{if(bus){bus.disconnect();bus=null}el.className=''};
 let curve=null;function sting(){if(!kit())return;if(bus)bus.disconnect();const B=bus=ac.createGain();B.gain.value=cfg.bossMusic*.5;B.connect(mOut());const t0=ac.currentTime+.04;
  const anvil=(t,v)=>{for(const[f,d,k]of[[523,.9,.2],[1187,.7,.16],[1913,.5,.11],[2741,.32,.08],[3890,.2,.05]])tone(B,f,t,d,'sine',v*k,f*.997);burst_(B,t,.05,v*.5,'highpass',2600);tone(B,120,t,.35,'sine',v*.75,38);burst_(B,t,.3,v*.22,'lowpass',500,90)};
  const dist=ac.createWaveShaper(),lp=ac.createBiquadFilter();if(!curve){curve=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;curve[i]=Math.tanh(x*5)*.55}}dist.curve=curve;lp.type='lowpass';lp.Q.value=2.5;lp.frequency.setValueAtTime(420,t0+.9);lp.frequency.linearRampToValueAtTime(1500,t0+2.4);dist.connect(lp);lp.connect(B);
  const bass=(n,t,d)=>{const f=440*Math.pow(2,(n-69)/12);tone(dist,f,t,d,'sawtooth',.42,f*.995);tone(dist,f*1.006,t,d,'square',.2,f);tone(B,f/ (n>36?2:1),t,d,'sine',.26,f/(n>36?2:1)*.99)};
  anvil(t0,1);anvil(t0+.45,.85);const s=60/112/2; // eighths at 112
  [[0,33,.3],[1.5,33,.14],[2,36,.24],[3,35,.24],[4,33,.3],[5.5,31,.14],[6,28,.75]].forEach(([k,n,d])=>bass(n,t0+.9+k*s,d));for(const k of[0,4])tone(B,130,t0+.9+k*s,.2,'sine',.55,42);for(const k of[2,6])burst_(B,t0+.9+k*s,.14,.3,'highpass',1500);anvil(t0+.9+6*s,.6)}
 return{make,warm,arms,drop,card,sting,hush,TRIM,spec}})();
