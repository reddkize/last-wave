// ---------- the map: textured, shaded once at load, one draw call per surface type ----------
const GEO=(()=>{
 const SUN=new THREE.Vector3(-.5,.6,-.62).normalize();
 function Mesher(tile){const pos=[],nor=[],col=[],uv=[],idx=[],ed=[],C=new THREE.Color(),a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3();
  function face(pts,mid,y0,h,UV){const[p,q,r]=pts;let flip=false;a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);n.crossVectors(a,b).normalize();
   if(n.x*(p[0]-mid[0])+n.y*(p[1]-mid[1])+n.z*(p[2]-mid[2])<0){flip=true;n.negate()}
   // never draw a face the camera cannot get in front of (backs of the far towers, outsides of the boundary, undersides on the floor)
   {const ex=AX+.5,ez=AZ+.5,best=Math.max(n.x*(-ex-p[0]),n.x*(ex-p[0]))+Math.max(n.y*(.1-p[1]),n.y*(26-p[1]))+Math.max(n.z*(-ez-p[2]),n.z*(ez-p[2]));if(best<=0||(n.y<-.3&&Math.max(p[1],q[1],r[1])<.35))return}
   const N_=pts.length,edge=(v,i)=>{if(i>=N_||N_>4)return 99;const A=pts[i],B=pts[(i+1)%N_],dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1,far=u=>{const X=u[0]-A[0],Y=u[1]-A[1],Z=u[2]-A[2],k=(X*dx+Y*dy+Z*dz)/L;return Math.sqrt(Math.max(0,X*X+Y*Y+Z*Z-k*k))};let w=0;for(const u of pts)w=Math.max(w,far(u));return w<.1?99:far(v)}; // how far each corner is from each hard edge; slivers get none
   const at=pos.length/3,ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
   for(let vi=0;vi<pts.length;vi++){const v=pts[vi];pos.push(v[0],v[1],v[2]);nor.push(n.x,n.y,n.z);ed.push(edge(v,0),edge(v,1),edge(v,2),edge(v,3));
    // darken where walls meet the ground: the cheap stand-in for ambient occlusion
    const ao=ay>.5?1:.9; // flat: no painted gradient up the walls
    const up=Math.max(0,n.y),lit=Math.max(0,n.x*SUN.x+n.y*SUN.y+n.z*SUN.z),k=ao*(.9+.14*up+.12*lit);const t=Math.min(1,lit*1.5+up*.35);col.push(C.r*k*(.9+.28*t),C.g*k*(.89+.14*t),C.b*k*(1.14-.29*t));
    if(UV)uv.push(UV[vi][0],UV[vi][1]);else if(ay>=ax&&ay>=az)uv.push(v[0]/tile,v[2]/tile);else if(ax>=az)uv.push(v[2]/tile,v[1]/tile);else uv.push(v[0]/tile,v[1]/tile)}
   for(let i=1;i<pts.length-1;i++)idx.push(at,at+(flip?i+1:i),at+(flip?i:i+1))}
  const m={
   // lets a caller draw something, look at it, and take it back out
   mark(){return[pos.length,nor.length,col.length,uv.length,idx.length,ed.length]},rewind(k){ed.length=k[5];pos.length=k[0];nor.length=k[1];col.length=k[2];uv.length=k[3];idx.length=k[4]},
   // a face with a painted panel on it
   card(color,pts,uvs,mid,y0,h){C.setHex(color);face(pts,mid,y0,h,uvs);return m},
   box(color,w,h,d,x,y,z,bev=0,rot){C.setHex(color);const H=[w/2,h/2,d/2],mid=[x,y,z],e=rot?new THREE.Euler(...rot):null,t=new THREE.Vector3(),y0=y-h/2;
    const P=(k)=>{t.set(k[0]*H[0],k[1]*H[1],k[2]*H[2]);if(e)t.applyEuler(e);return[t.x+x,t.y+y,t.z+z]};
    for(let f=0;f<3;f++)for(const s of[-1,1]){const u=(f+1)%3,v=(f+2)%3;if(!rot&&(H[u]*H[v]<.008||(f===1&&s<0&&y0<.05)))continue;
     const at=(i,j)=>{const k=[0,0,0];k[f]=s;k[u]=i;k[v]=j;return P(k)};face([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],mid,y0,h)}return m},
   quad(color,w,h,x,y,z,dir,roll=0){C.setHex(color);const nx=[0,1,0,-1][dir],nz=[1,0,-1,0][dir],ux=nz,uz=-nx,cr=Math.cos(roll),sr=Math.sin(roll);
    face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const u=i*w/2*cr-j*h/2*sr,v=i*w/2*sr+j*h/2*cr;return[x+ux*u,y+v,z+uz*u]}),[x-nx,y,z-nz],y-h,h);return m},
   // any other shape (rocks, rubble)
   shape(color,geo,x,y,z,sx,sy,sz,ry){C.setHex(color);const g=geo.clone();g.scale(sx,sy,sz);g.rotateY(ry);g.translate(x,y,z);const p=g.attributes.position;for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]);face(t,[x,y,z],y-sy,sy*2)}return m},
   mesh(mat){const g=new THREE.BufferGeometry();for(const[k,v,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2],['ed',ed,4]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));g.setIndex(idx);
    const o=new THREE.Mesh(g,mat);o.matrixAutoUpdate=false;o.frustumCulled=false;scene.add(o);return o}};
  return m}
 // light falls in three flat steps, and every hard edge gets a black line. The line is worked out from the face itself, so it adds no triangles; far away it fades before it can shimmer
 const steps=new THREE.DataTexture(new Uint8Array([135,195,232]),3,1,THREE.LuminanceFormat);steps.minFilter=steps.magFilter=THREE.NearestFilter;steps.needsUpdate=true;
 const LB=THREE.ShaderChunk.lights_fragment_begin,cheap=(f,g='d<.33333?.52941:d<.66667?.76471:.90980')=>f.replace('#include <gradientmap_pars_fragment>','vec3 getGradientIrradiance(vec3 n,vec3 l){float d=dot(n,l)*.5+.5;return vec3('+g+');}').replace('#include <lights_fragment_begin>',LB.replace(/pointLight = pointLights\[ i \];([\s\S]*?RE_Direct\([^;]*;)/,'pointLight = pointLights[ i ];if(pointLight.color.r>0.&&distance(pointLight.position,geometry.position)<pointLight.distance){$1}'));
 function ink(m,w=.022){m.extensions={derivatives:true};m.onBeforeCompile=s=>{s.vertexShader='attribute vec4 ed;varying vec4 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=ed;');
  s.fragmentShader='varying vec4 vE;\n'+cheap(s.fragmentShader).replace('#include <fog_fragment>','float eD=min(min(vE.x,vE.y),min(vE.z,vE.w)),wD=fwidth(eD),lw=max('+w.toFixed(3)+',wD*.8);gl_FragColor.rgb=mix(mix(vec3(.07,.03,.03),gl_FragColor.rgb,.86*smoothstep(.07,.3,wD)),gl_FragColor.rgb,smoothstep(lw-wD*.7,lw+wD*.7,eD));\n#include <fog_fragment>')};m.customProgramCacheKey=()=>'ink'+w;return m}
 const lit=map=>ink(new THREE.MeshToonMaterial({map,vertexColors:true,gradientMap:steps}));
 const mats={concrete:lit(TEX.concrete),metal:lit(TEX.metal),wood:lit(TEX.wood),trim:lit(TEX.concrete)};
 // old arcade colours to weathered ones
 const RE={0x474458:0xb9ada0,0x5b5a6b:0x9a918a,0x23212d:0x716a68,0x3f4a58:0xa8a6a2,0x4d4050:0xb4a08c,0x6b5846:0xb08a5c,0x8a4a32:0xb46a44,0x2f6f73:0x6f8f8a,0x5d3f7a:0x8a7a86,
  0x8b7a2e:0xc69a3c,0x3d5570:0x74879a,0x6d3545:0xa25c4c,0x6a667a:0xc4bcb0,0x34313f:0x8e8580,0x343142:0x857a70,0x3a3749:0x948878,0x413e51:0xa29686,0x8c8da0:0xc8c4bc,0x7d2f4a:0xb0643a,0x5a3d63:0x8c7a70,0x55606a:0x8a8884,0x4a545e:0x76726e};
 const METAL=new Set([0x8a4a32,0x2f6f73,0x5d3f7a,0x8b7a2e,0x3d5570,0x6d3545,0x8c8da0,0x7d2f4a,0x55606a,0x4a545e]);
 const ROCK=new THREE.OctahedronGeometry(1,0);
 // ----- map -----
 function buildWorld(looks){const props=PROPS.build(Mesher,ink,steps),concrete=Mesher(6.4),metal=Mesher(2.4),wood=Mesher(1.5),tr=Mesher(6.4);let s;
  const shade=(c,k)=>new THREE.Color(RE[c]||c).multiplyScalar(k).getHex();
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(const[x,y,z,w,h,d,c]of looks){const y0=y-h/2,y1=y+h/2;
   if(w>100||c===0x191724)continue; // ground and skyline are built in art.js
   if(props.take(x,y,z,w,h,d,c))continue; // containers, vehicles, crates and cover are built in props.js
   s=c===0x6b5846?wood:METAL.has(c)?metal:concrete;
   const edge=h===8&&(w>80||d>80);
   s.box(RE[c]||c,w,h,d,x,y,z);
   // detail stays within a few cm of the solid it decorates, so what you see is still what stops a bullet.
   // Trim is single flat panels (2 triangles) wherever that reads the same as a solid piece.
   if(c===0x6b5846){const t=Math.min(.12,h*.12),diag=Math.atan2(h-t,w-t),len=Math.hypot(h-t,w-t); // crates: iron corners and a brace
    for(const[sx,sz]of[[-1,-1],[1,1],[-1,1],[1,-1]])tr.box(shade(c,.6),t,h,t,x+sx*(w/2-t/2+.02),y,z+sz*(d/2-t/2+.02));
    for(const k of[-1,1])wood.quad(shade(c,.72),len,t,x,y,z+k*(d/2+.012),k<0?2:0,k*diag);continue}
      if(edge){const along=w>d,L=along?w:d,inx=along?0:-Math.sign(x),inz=along?-Math.sign(z):0; // boundary: ribs and a broken crown
    for(let p=-L/2+5;p<L/2-4;p+=10){const px=along?x+p:x+inx*(w/2+.06),pz=along?z+inz*(d/2+.06):z+p;
     tr.box(shade(c,.8),along?.7:.12,h,along?.12:.7,px,y,pz);
     const hh=.3+rnd()*1.2,q=p+4;tr.box(shade(c,.9),along?1.5+rnd()*2.5:w,hh,along?d:1.5+rnd()*2.5,along?x+q:x,y1+hh/2,along?z:z+q)}
    continue}
   if(h>=3&&h<4){ // building walls: a lintel band and dark window holes
    for(const[W,o,turn]of[[w,d/2,0],[d,w/2,1]])for(const k of[-1,1]){if(W<2)continue;const dir=turn?(k>0?1:3):(k>0?0:2),
      put=(col,pw,ph,p,py,out)=>tr.quad(col,pw,ph,turn?x+k*(o+out):x+p,py,turn?z+p:z+k*(o+out),dir);
     put(shade(c,1.18),W,.16,0,y1-.09,.012);put(shade(c,.7),W,.3,0,y0+.16,.012);
     for(let p=-W/2+1.5;p<W/2-.9;p+=3.2)put(0x1e1712,1,.85,p,y+.2,.012)}continue}
   if(h===2.2&&Math.max(w,d)===11){const along=w>d; // buses: wheels in the gap under the body, window posts
    for(const a of[-3.6,3.6])for(const k of[-1,1])tr.box(0x121118,along?.9:.34,.7,along?.34:.9,along?x+a:x+k*(w/2-.18),.35,along?z+k*(d/2-.18):z+a);
    for(let p=-4.4;p<=4.5;p+=2.2)for(const k of[-1,1])tr.quad(shade(c,.75),.14,.74,along?x+p:x+k*(w/2+.045),1.75,along?z+k*(d/2+.045):z+p,along?(k>0?0:2):(k>0?1:3));continue}
   if(c===0x6a667a){const along=w>d; // barriers: end posts
    for(const k of[-1,1])tr.box(shade(c,.7),along?.3:w+.06,h+.02,along?d+.06:.3,along?x+k*(w/2-.15):x,y,along?z:z+k*(d/2-.15));continue}
   if(h>=.9&&h<=1.3&&w<=3.5&&d<=3.5)tr.box(shade(c,1.25),w+.05,.09,d+.05,x,y1-.045,z) // low cover: a cap
  }
  // rubble: ankle-high chips on open ground, taller heaps only against the boundary where nobody can walk
  const rr=TEX.rand;for(let i=0;i<240;i++){const x=(rr()-.5)*AX*2,z=(rr()-.5)*AZ*2;if(floorAt({x,y:.1,z},0)>0)continue;const k=.05+rr()*rr()*.17,ry=rr()*6;if(x>-9&&x<10&&z>5&&z<19)continue; // the spawn area stays clear, so the character screen never has a rock between the camera and your feet
   concrete.shape([0xa8998a,0x8a7a70,0xb8aa98,0x946a52][i%4],ROCK,x,k*.3,z,k*1.4,k*.6,k,ry)}
  for(let i=0;i<120;i++){const side=i%4,t=(rr()-.5)*2,x=side<2?t*AX:(side===2?-1:1)*(AX-.1),z=side<2?(side?1:-1)*(AZ-.1):t*AZ;if(floorAt({x,y:.1,z},0)>0)continue;const k=.2+rr()*.45;concrete.shape([0xa8998a,0x7e706a,0x946a52][i%3],ROCK,x,k*.35,z,k,k*.8,k,rr()*6)}
  const out=[concrete.mesh(mats.concrete),metal.mesh(mats.metal),wood.mesh(mats.wood),tr.mesh(mats.trim),...props.finish()];return{parts:out,trim:out[3]}}
 return{Mesher,buildWorld,mats,SUN,ink,steps,cheap}})();
