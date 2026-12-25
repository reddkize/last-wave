// ---------- melee looks: the ring that fills while you hold the draw button, and the steel arc behind the blade ----------
const ringEl=document.createElement('div');ringEl.id='draw';ringEl.innerHTML='<i></i><span>MELEE</span>';document.getElementById('hud').appendChild(ringEl);let ringAt=-1;
function drawRing(k){k=Math.max(0,Math.min(1,k));const v=k?Math.round(k*60):0;if(v===ringAt)return;ringAt=v;ringEl.style.display=v?'block':'none';ringEl.style.setProperty('--k',v*6+'deg')}
// a short ribbon between the last few places the blade has been. One small mesh, only drawn during a strike
const TRAIL=(()=>{const N=12,g=new THREE.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return{N,g,pos,col,m,n:0,age:0}})();
const TA=new THREE.Vector3(),TB=new THREE.Vector3();
function bladeTrail(o,dt){const q=o.strike||0,on=o.knife&&q>.15&&q<.52&&o.blade&&o.g.visible,T=TRAIL;
 if(on){o.g.updateMatrixWorld();TA.set(0,.02,-.38).applyMatrix4(o.blade).applyMatrix4(o.g.matrixWorld);TB.set(0,0,-.12).applyMatrix4(o.blade).applyMatrix4(o.g.matrixWorld);
  if(!T.n)for(let i=0;i<T.N;i++)T.pos.set([TA.x,TA.y,TA.z,TB.x,TB.y,TB.z],i*6);T.n=1;T.age=0;T.pos.copyWithin(6,0,(T.N-1)*6);T.pos.set([TA.x,TA.y,TA.z,TB.x,TB.y,TB.z],0)}
 else if(T.n){T.age+=dt;if(T.age>.12)T.n=0}
 T.m.visible=!!T.n;if(!T.n)return;const a=on?1:1-T.age/.12;
 for(let i=0;i<T.N;i++){const f=Math.pow(1-i/(T.N-1),1.6)*a*.5;T.col.set([f,f*.95,f*.86,f*.25,f*.23,f*.2],i*6)}
 T.g.attributes.position.needsUpdate=T.g.attributes.color.needsUpdate=true}
