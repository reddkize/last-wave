// ---------- dust and grit thrown up by a slide (yours and your teammates'). Visual only; two draw calls, nothing when idle ----------
const SLIDEFX=(()=>{const N=40,G=36;
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);
 q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.6,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
 const dust=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:0xc9a884,transparent:true,opacity:.48,depthWrite:false}),N);
 const grit=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.055),new THREE.MeshBasicMaterial({color:0x8d7664}),G);
 const pool=n=>Array.from({length:n},()=>({t:0,life:1,p:new THREE.Vector3(),v:new THREE.Vector3(),k:1}));
 const D=pool(N),S=pool(G),o3=new THREE.Object3D(),zero=new THREE.Matrix4().makeScale(0,0,0);
 for(const[m,n]of[[dust,N],[grit,G]]){for(let i=0;i<n;i++)m.setMatrixAt(i,zero);m.frustumCulled=false;m.visible=false;scene.add(m)}
 let di=0,gi=0;
 const rnd=a=>(Math.random()-.5)*a;
 function emit(o,vx,vz,speed,dt){const len=Math.hypot(vx,vz)||1,x=vx/len,z=vz/len,hard=Math.min(1,(speed-5)/11),p=o.g.position;
  o.dustAcc=(o.dustAcc||0)+dt*(14+34*hard);
  while(o.dustAcc>=1){o.dustAcc--;const d=D[di++%N];d.t=d.life=.34+Math.random()*.22;d.k=.34+Math.random()*.3+.2*hard;
   d.p.set(p.x+x*.25+rnd(.5),p.y+.18+Math.random()*.1,p.z+z*.25+rnd(.5));d.v.set(x*speed*.12+rnd(1.2),.5+Math.random()*.5,z*speed*.12+rnd(1.2));
   if(Math.random()<.7){const s=S[gi++%G];s.t=s.life=.25+Math.random()*.2;s.k=.6+Math.random();s.p.set(p.x+x*.55+rnd(.3),p.y+.05,p.z+z*.55+rnd(.3));s.v.set(x*speed*.35+rnd(2.4),1.1+Math.random()*1.6,z*speed*.35+rnd(2.4))}}}
 function step(dt){let any=false,anyG=false;
  for(let i=0;i<N;i++){const d=D[i];if(d.t<=0)continue;d.t-=dt;if(d.t<=0){dust.setMatrixAt(i,zero);dust.instanceMatrix.needsUpdate=true;continue}
   any=true;const k=1-d.t/d.life;d.v.multiplyScalar(Math.exp(-4*dt));d.p.addScaledVector(d.v,dt);
   // grows fast, then thins away by shrinking
   o3.position.copy(d.p);o3.quaternion.copy(cam.quaternion);o3.scale.setScalar(d.k*(.5+k*1.3)*(k>.65?(1-k)/.35:1));o3.scale.y*=.7;o3.updateMatrix();dust.setMatrixAt(i,o3.matrix);dust.instanceMatrix.needsUpdate=true}
  for(let i=0;i<G;i++){const s=S[i];if(s.t<=0)continue;s.t-=dt;if(s.t<=0){grit.setMatrixAt(i,zero);grit.instanceMatrix.needsUpdate=true;continue}
   anyG=true;s.v.y-=12*dt;s.p.addScaledVector(s.v,dt);o3.position.copy(s.p);o3.rotation.set(s.t*19,s.t*13,0);o3.scale.setScalar(s.k);o3.updateMatrix();grit.setMatrixAt(i,o3.matrix);grit.instanceMatrix.needsUpdate=true}
  dust.visible=any;grit.visible=anyG}
 return{emit,step}})();
