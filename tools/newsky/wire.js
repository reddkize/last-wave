
// ---- in the game: the characters that have the new body (Sky Shred's hockey outfit, Pot). A test: open the game once with ?newsky to switch it on, ?newsky=0 to switch it off
const NEWSKY=(()=>{const q=new URLSearchParams(location.search);try{if(q.has('newsky'))localStorage.setItem('lastwave-newsky',q.get('newsky')==='0'?'0':'1')}catch(e){}let on=false;try{on=localStorage.getItem('lastwave-newsky')==='1'}catch(e){}if(q.has('newsky'))on=q.get('newsky')!=='0';
 const WHO={skyshredH:'newsky',tallboy:'newpot'},api={on,ready:false,all:new Set(),face:c=>on&&WHO[c]?WHO[c]+'-face':null,has:c=>!!(SETS[c]&&SETS[c].ok)},SETS={};if(!on)return api;const v=window.LW_BUILD?'?v='+LW_BUILD:'',get=(u,k)=>fetch(u+v).then(r=>{if(!r.ok)throw Error(u);return r[k]()});
 const tex=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const t=new THREE.Texture(i);t.anisotropy=8;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=u+v});
 // everyone runs on the same recordings, which travel with the first of them
 let sky=null,clips=null,line=null;const J0=()=>sky||(sky=get('newsky.json','json').then(J=>{clips=HERO.clips(J.clips);return J}));
 // fetched the first time somebody wears it; until then, and if it fails, he keeps the old body
 const load=ch=>{let k=SETS[ch];if(k)return k.ok?k:null;const f=WHO[ch];if(!f)return null;k=SETS[ch]={ok:false};Promise.all([J0(),f==='newsky'?J0():get(f+'.json','json'),get(f+'0.bin','arrayBuffer'),get(f+'1.bin','arrayBuffer'),get(f+'2.bin','arrayBuffer'),tex(f+'-color.webp'),tex(f+'-bump.webp')]).then(([,J,a,b,c,col,nor])=>{Object.assign(k,{J,g:[a,b,c].map((x,i)=>HERO.make(J,x,i)),mat:HERO.look(col,nor),far:HERO.look(col,null),line:line||(line=HERO.inkLine()),C:clips,ok:true});api.ready=true}).catch(e=>console.warn(f,e));return null};
 // only his old skin is put away, on a layer no camera looks at. It is still posed, so what a bullet can hit, and how he moves, do not change
 const GONE=31,hide=(o,p,off)=>{o.g.traverse(m=>{if(!(m.isMesh||m.isLine))return;let q=m;while(q&&q!==o.g){if(q===o.gun||q===o.slung||q===p.g||p.arms&&q===p.arms.g)return;q=q.parent}if(off)m.layers.set(GONE);else m.layers.set(0)})};
 const pose0=BODY.pose;BODY.pose=(o,dt,st,x={})=>{pose0(o,dt,st,x);if(!o.body||!o.hero&&!WHO[o.char])return;const K=o.hero?o.hero.K:load(o.char);if(!K)return;let p=o.hero;if(!p){p=o.hero=HERO.person(K.J,K.g[0],K.mat,K.line);p.K=K;p.host=o.g;p.real=true;p.m.castShadow=true;p.m.receiveShadow=true;o.g.add(p.g);for(const q of api.all)if(!q.g.parent&&q.hero){q.hero.sk.dispose();api.all.delete(q)}api.all.add(o)}
  const fp=typeof me!=='undefined'&&o===me&&cfg.fp&&!CINE.on&&!(typeof FOSSIL!=='undefined'&&FOSSIL.cine),want=!fp,L=Math.min(2,o.body.lod||0);
  // first person: the same pose, but only his hands and sleeves are drawn here, and his legs and jersey by fpbody.js
  if(fp&&!p.arms){const g=K.ag||(K.ag=HERO.armGeo(K.g[0],K.J));p.arms=HERO.arms(K.J,g,K.mat,K.line);o.g.add(p.arms.g)}
  if(want!==p.shown||p.n!==o.g.children.length){p.shown=want;p.n=o.g.children.length;p.g.visible=want;hide(o,p,true);if(!want)o.gun.matrixAutoUpdate=true}if(p.arms)p.arms.g.visible=!!fp;
  if(p.lod!==L&&want){p.lod=L;p.m.geometry=p.ol.geometry=K.g[L];p.m.material=L<2?K.mat:K.far}p.ol.visible=o.body.line.visible;
  const s=o.body.mesh.scale.x;const rg=o.rig&&o.rig[o.wi||0];p.g.scale.setScalar(s);HERO.pose(p,o,st,Math.hypot(o.body.vx,o.body.vz),Math.min(.1,Math.max(1e-3,dt)),K.C,{fp,nb:59,hands:x.hands||BODY.GRIP[0],rel:rg&&rg.live.visible?rg:null,wi:o.wi||0,tac:o.tac||0,pitch:x.pitch||0,look:x.look||0,dead:x.dead||0,act:x.act,still:L>1,relax:!!x.menu})};
 // for the first-person camera (game.js): where his wrist is, and the sleeve behind it
 api.wrist=(o,k)=>{const h=o.hero;return h&&h.arms&&h.fw&&!h.shown?h.fw[k].w:null};// how far each hand is off the gun (0 to 1) and where its arm is in the swing (-1 back, 1 forward), and putting it there
 api.free=(o,k)=>{const h=o.hero;return h&&h.fw&&h.fw[k]&&h.fw[k].w0?h.fw[k].free||0:0};api.swingOf=o=>o.hero.swg*o.hero.run;api.blade=(o,k,at,hf,hp)=>HERO.blade(o.hero,k,at,hf,hp);
 api.sleeve=(o,k,back)=>HERO.arm(o.hero.arms,o.hero,k,back);
 // and for fpbody.js: his legs and jersey, moved by the same skeleton but drawn wherever that file hangs them
 api.legs=o=>{const K=o.hero&&o.hero.K;return K?K.bg||(K.bg=HERO.bodyGeo(K.g[0],K.J)):null};
 api.legsMesh=(o,wrap)=>{const h=o.hero,K=h.K,q=new THREE.SkinnedMesh(K.bg,wrap(K.mat));q.bindMode='detached';q.bind(h.sk,new THREE.Matrix4());q.frustumCulled=false;q.updateMatrixWorld=function(f){THREE.Mesh.prototype.updateMatrixWorld.call(this,f);h.g.updateWorldMatrix(true,false);this.bindMatrixInverse.copy(h.g.matrixWorld).invert()};return q};
 const free0=BODY.free;BODY.free=o=>{if(o.hero){o.hero.sk.dispose();api.all.delete(o);o.hero=null}free0(o)};return api})();
