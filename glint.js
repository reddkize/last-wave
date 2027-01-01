// ---------- sniper glint ----------
// An enemy player or bot looking through the sniper's scope gives himself away: light flares off his front lens for as long as he stays scoped in.
// It flashes up as he raises the scope, is brightest when he points it at you, and keeps its size on the screen at any distance and zoom. Walls hide it; you never see it from behind or on a teammate.
const GLINT=(()=>{const LENS=[0,.128,-.31],SIZE=.34,all=new Map(),d=new THREE.Vector3(),p=new THREE.Vector3(),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};let tex=null;
 function face(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),glow=(r,s)=>{const q=g.createRadialGradient(128,128,0,128,128,r);for(const[t,k]of s)q.addColorStop(t,k);g.fillStyle=q;g.fillRect(0,0,256,256)};
  glow(74,[[0,'rgba(120,205,255,.75)'],[.45,'rgba(70,160,255,.34)'],[1,'rgba(60,140,255,0)']]); // cold blue halo, so it also stands out on a pale sky
  const ray=(a,L,w,k)=>{g.save();g.translate(128,128);g.rotate(a);const q=g.createLinearGradient(-L,0,L,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,`rgba(255,255,255,${k})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-w*.35,0,-w);g.quadraticCurveTo(0,-w*.35,L,0);g.quadraticCurveTo(0,w*.35,0,w);g.quadraticCurveTo(0,w*.35,-L,0);g.fill();g.restore()};
  ray(0,126,17,1);ray(Math.PI/2,92,14,1);ray(Math.PI/4,50,9,.8);ray(-Math.PI/4,50,9,.8);
  glow(30,[[0,'rgba(255,255,255,1)'],[.45,'rgba(255,252,240,.95)'],[1,'rgba(255,240,205,0)']]);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return t}
 function lens(o){let m=o.lensM;if(!m||!m.parent||!m.visible){m=null;o.gun.traverse(q=>{if(q.isMesh&&q.visible&&q.geometry.attributes.position&&(!m||q.geometry.attributes.position.count>m.geometry.attributes.position.count)){let v=true,r=q;while(r&&r!==o.gun){if(!r.visible)v=false;r=r.parent}if(v)m=q}});o.lensM=m}return m}
 // how strongly this player's scope shines at the camera, 0 to 1
 function shine(m){if(!m.alive||m.gone||m.foe===false||!m.vw||!m.vw[1]||m.a[5]!==SNIPER||!m.o.g.visible||!m.o.gun)return 0;const l=lens(m.o);if(l){l.updateWorldMatrix(true,false);l.localToWorld(p.set(...LENS))}else p.set(m.p.x,m.p.y+1.6,m.p.z);
  d.copy(p).sub(cam.position);const L=d.length()||1;d.divideScalar(L);const a=+m.vw[0]||0,c=-(-Math.sin(m.yaw)*Math.cos(a)*d.x+Math.sin(a)*d.y-Math.cos(m.yaw)*Math.cos(a)*d.z);if(c<.2)return 0;
  return rayWorld(cam.position,d,L)<L-.45?0:.6+.4*sm((c-.55)/.43)}
 function step(dt){const on=state==='play'&&!KC.busy&&(net.mode==='ffa'||net.mode==='duel');
  for(const[id,g]of all)if(!net.mates.has(id)||!on){scene.remove(g.sp);g.sp.material.dispose();all.delete(id)}if(!on)return;
  for(const[id,m]of net.mates){const k=shine(m);let g=all.get(id);if(!k&&!g)continue;
   if(!g){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex||(tex=face()),transparent:true,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false}));sp.renderOrder=22;scene.add(sp);all.set(id,g={sp,k:0,t:0})}
   if(k){g.sp.position.copy(p);g.t+=dt}g.k+=(k-g.k)*(1-Math.exp(-(k?22:14)*dt));if(!k&&g.k<.02){g.sp.visible=false;g.k=g.t=0;continue}
   const s=SIZE*(.45+.55*g.k)*(1+.45*Math.exp(-g.t*7))*(1+.09*Math.sin(g.t*9.5))*2*Math.tan(cam.fov*Math.PI/360);g.sp.visible=true;g.sp.scale.set(s,s,1);g.sp.material.opacity=Math.min(1,g.k*1.15);g.sp.material.rotation=.07*Math.sin(g.t*2.3)}}
 return{step,all,shine}})();
