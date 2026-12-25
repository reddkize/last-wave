// ---------- Ciao Cellars in the game: unpacks the finished map and draws only the parts that can be seen ----------
// Geometry and lamp light are worked out ahead of time (ciao_map.js), so nothing about the night lighting is computed while playing.
(()=>{const D=CIAO.data,GX=40,GZ=38,TOP=[2.9,5.2,8.2,1e9],group=new THREE.Group(),meshes=[],mats={},GLOSS={emerald:.2,burgundy:.2,gold:.34,parquet:.13,med:.12};const FLAT={cobble:2,plaster:1,stone:1,brick:2,emerald:1,burgundy:1,ivory:1,parquet:2,gold:1,damask:1,wood:1,metal:1,cloth:1,tile:1,leaf:1};// people first, then big walls, then floors and small things, the sky last: what is hidden never gets painted
 const ORDER=['damask','plaster','stone','brick','burgundy','ivory','emerald','wood','parquet','cobble','tile','cloth','gold','metal','leaf','sheet','med'];let vis=null,at=-2,glow=[],built=null,index=null,W=0,pieces=[];const seenNow=[];
 async function unpack(){const raw=Uint8Array.from(atob(CIAO.bin),c=>c.charCodeAt(0));CIAO.bin='';for(const k in FLAT)CTEX[k].anisotropy=FLAT[k];return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
// The cellar ceiling was baked as one brick sheet under the whole ballroom floor, which also covered the open stairwell: the stairs
 // were walkable but looked bricked over. Triangles inside the opening are taken out, and the ones across its edge are cut to fit
 const HOLE=[8,14.3,15.2,16.8];
 function openStair(M,all,p,uv,col){const q=D.q,[x0,z0,x1,z1]=HOLE,Y=3.19,fresh={p:[],uv:[],c:[]};
  const P=i=>[p[i*3]/q,p[i*3+1]/q,p[i*3+2]/q];
  for(let t=0;t<all.length;t+=3){const a=all[t],b=all[t+1],c=all[t+2],V=[P(a),P(b),P(c)];
   if(V.some(v=>Math.abs(v[1]-Y)>.02))continue;
   const lo=[Math.min(V[0][0],V[1][0],V[2][0]),Math.min(V[0][2],V[1][2],V[2][2])],hi=[Math.max(V[0][0],V[1][0],V[2][0]),Math.max(V[0][2],V[1][2],V[2][2])];
   if(hi[0]<=x0||lo[0]>=x1||hi[1]<=z0||lo[1]>=z1)continue; // nowhere near the opening
   all[t+1]=all[t+2]=a; // this one is gone
   const inside=V.every(v=>v[0]>=x0&&v[0]<=x1&&v[2]>=z0&&v[2]<=z1);if(inside)continue;
   // keep what lies outside the opening: four convex strips (left, right, and above and below the part between)
   const idx=[a,b,c],W=[[1,0,0],[0,1,0],[0,0,1]],keep=(planes)=>{let poly=V.map((v,i)=>({x:v[0],z:v[2],w:W[i]}));
    for(const[ax,sg,lim]of planes){const out=[];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],da=sg*(A[ax]-lim),db=sg*(B[ax]-lim);
      if(da>=0)out.push(A);if((da>=0)!==(db>=0)){const k=da/(da-db);out.push({x:A.x+(B.x-A.x)*k,z:A.z+(B.z-A.z)*k,w:A.w.map((w,j)=>w+(B.w[j]-w)*k)})}}poly=out;if(!poly.length)return}
    for(let i=1;i<poly.length-1;i++){const tri=[poly[0],poly[i],poly[i+1]],ar=(tri[1].x-tri[0].x)*(tri[2].z-tri[0].z)-(tri[2].x-tri[0].x)*(tri[1].z-tri[0].z);if(Math.abs(ar)<1e-5)continue;
     for(const v of tri){fresh.p.push(Math.round(v.x*q),Math.round(Y*q),Math.round(v.z*q));
      for(let k=0;k<2;k++)fresh.uv.push(v.w[0]*uv[a*2+k]+v.w[1]*uv[b*2+k]+v.w[2]*uv[c*2+k]);
      for(let k=0;k<3;k++)fresh.c.push(Math.round(v.w[0]*col[a*3+k]+v.w[1]*col[b*3+k]+v.w[2]*col[c*3+k]))}}};
   keep([['x',-1,x0]]);keep([['x',1,x1]]);keep([['x',1,x0],['x',-1,x1],['z',-1,z0]]);keep([['x',1,x0],['x',-1,x1],['z',1,z1]])}
  if(!fresh.p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Int16Array(fresh.p),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(fresh.uv),2));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(fresh.c),3,true));
  const E=new THREE.Mesh(g,M.material);E.scale.setScalar(1/q);E.updateMatrix();E.matrixAutoUpdate=false;E.frustumCulled=false;E.renderOrder=M.renderOrder;group.add(E);CIAO.stairCap=E}
 async function make(){const u=await unpack();let o=0;
  // numbers are stored as byte planes of differences: put the bytes side by side again, then add up
  const read=(T,n,step)=>{const w=T.BYTES_PER_ELEMENT,b=new Uint8Array(n*w);if(w===1){b.set(u.subarray(o,o+n))}else for(let k=0;k<w;k++)for(let i=0,p=o+k*n;i<n;i++)b[i*w+k]=u[p+i];o+=n*w;const a=new T(b.buffer);if(step)for(let i=step;i<n;i++)a[i]+=a[i-step];return a};
 const ec=document.createElement('canvas');ec.width=512;ec.height=256;{const g=ec.getContext('2d'),q=g.createLinearGradient(0,0,0,256);[[0,'#5a3418'],[.3,'#a8682c'],[.47,'#ffd894'],[.54,'#3a1a14'],[1,'#140a0a']].forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(0,0,512,256);for(let i=0;i<44;i++){const x=CTEX.rand()*512,y=30+CTEX.rand()*90,R=4+CTEX.rand()*13,z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'#fff8e0');z.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=z;g.fillRect(x-R,y-R,R*2,R*2)}}
  const env=new THREE.CanvasTexture(ec);env.mapping=THREE.EquirectangularReflectionMapping;
  const mat=m=>mats[m]||(mats[m]=new THREE.MeshBasicMaterial({map:m==='sheet'?CTEX.sheet:CTEX[m],vertexColors:true,transparent:m==='med',...(GLOSS[m]?{envMap:env,combine:THREE.AddOperation,reflectivity:GLOSS[m]}:{})}));
  for(const[m,nv,ni,gl,u0,v0,ur,vr]of D.meshes){const g=new THREE.BufferGeometry(),p=read(Int16Array,nv*3,3),n=gl?read(Int8Array,nv*3,3):null,uq=read(Uint16Array,nv*2,2),col=read(Uint8Array,nv*3,3),ix=read(Int32Array,ni,1);
   const uv=new Float32Array(nv*2);for(let i=0;i<nv;i++){uv[i*2]=u0+uq[i*2]/65535*ur;uv[i*2+1]=v0+uq[i*2+1]/65535*vr}
   g.setAttribute('position',new THREE.BufferAttribute(p,3));if(n)g.setAttribute('normal',new THREE.BufferAttribute(n,3,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3,true));const all=nv<65536?new Uint16Array(ix):new Uint32Array(ix),live=new THREE.BufferAttribute(all.slice(),1);live.usage=THREE.DynamicDrawUsage;g.setIndex(live);
   const M=new THREE.Mesh(g,mat(m));M.scale.setScalar(1/D.q);M.updateMatrix();M.matrixAutoUpdate=false;M.frustumCulled=false;M.renderOrder=.1+ORDER.indexOf(m)/100;M.userData={m,all,live,n:0};group.add(M);meshes.push(M);if(m==='brick')openStair(M,all,p,uv,col)}
  for(let i=0;i<D.pieces.length;i+=6){const q=D.pieces;pieces.push({id:i/6,mesh:q[i],at:q[i+1],n:q[i+2],x:q[i+3],y:q[i+4],z:q[i+5],d:0})}
  W=(pieces.length+7)>>3;index=read(Int16Array,GX*GZ*4,0);vis=u.slice(o,o+D.rows*W);
  const dot=TEX.make(64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,255,255,.7)');q.addColorStop(.35,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)},false);
  for(const[lo,hi,size]of[[0,.7,.75],[.7,1.2,1.7],[1.2,9,3.6]]){const L=D.glows.filter(g=>g[3]>=lo&&g[3]<hi);if(!L.length)continue;const p=[],c=[],C=new THREE.Color();for(const g of L){p.push(g[0],g[1],g[2]);C.setHex(g[4]).multiplyScalar(size>3?.55:.6);c.push(C.r,C.g,C.b)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const P=new THREE.Points(q,new THREE.PointsMaterial({map:dot,size,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));glow.push(P);group.add(P)}
 const sky=TEX.make(2048,(g,w)=>{const r=CTEX.rand,q=g.createLinearGradient(0,0,0,w*.52);[[0,'#080c24'],[.4,'#1c1a48'],[.68,'#4a2458'],[.86,'#a04454'],[1,'#e88848']].forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<1300;i++){const y=r()*w*.42,a=(1-y/(w*.42));g.fillStyle=`rgba(255,244,224,${a*r()})`;const z=r()<.95?1.6:3;g.fillRect(r()*w,y,z,z)}
   
   for(let i=0;i<60;i++){const x=r()*w,y=w*(.22+r()*.24),W=80+r()*260;g.fillStyle=`rgba(${r()<.5?'40,24,58':'190,90,90'},${.06+r()*.12})`;g.beginPath();g.ellipse(x,y,W,8+r()*16,0,0,7);g.fill()}
   // roofs, domes and bell towers, some of them broken
   for(const[col,base,hh]of[['#5a2c4e',.505,60],['#33193c',.52,80],['#1a0f26',.54,70]]){g.fillStyle=col;for(let x=-20;x<w;){const W=30+r()*70,h=hh*(.4+r()*.8),y=w*base-h,k=r();g.beginPath();if(k<.1){g.rect(x,y-h*1.6,W*.4,h*2.6+90);g.fill();g.beginPath();g.moveTo(x-3,y-h*1.6);g.lineTo(x+W*.2,y-h*2.3);g.lineTo(x+W*.4+3,y-h*1.6);g.fill()}else if(k<.16){g.rect(x,y,W,h+90);g.fill();g.beginPath();g.ellipse(x+W/2,y,W*.42,W*.5,0,Math.PI,0);g.fill();g.fillRect(x+W/2-2,y-W*.72,4,W*.3)}else{g.moveTo(x,w*base+90);g.lineTo(x,y+r()*10);g.lineTo(x+W/2,y-14-r()*8);g.lineTo(x+W,y+r()*24);g.lineTo(x+W,w*base+90);g.fill()}
     for(let q=0;q<5;q++)if(r()<.4){g.fillStyle='rgba(255,190,100,.75)';g.fillRect(x+4+r()*(W-10),y+16+r()*h*.6,3,5);g.fillStyle=col}x+=W*(.7+r()*.4)}}
   for(let i=0;i<4;i++){let x=r()*w,y=w*.5;for(let k=0;k<34;k++){const R=8+k*2.4,z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'rgba(44,26,48,.3)');z.addColorStop(1,'rgba(44,26,48,0)');g.fillStyle=z;g.fillRect(x-R,y-R,R*2,R*2);x+=4+r()*8;y-=9+r()*6}}
   const mx=w*.615,my=w*.262;g.save();g.translate(mx,my);g.scale(.68,1);let z=g.createRadialGradient(0,0,20,0,0,240);z.addColorStop(0,'rgba(255,236,200,.5)');z.addColorStop(1,'rgba(255,200,160,0)');g.fillStyle=z;g.fillRect(-240,-240,480,480);g.fillStyle='#fff2d4';g.beginPath();g.arc(0,0,42,0,7);g.fill();g.fillStyle='rgba(190,160,130,.35)';for(const[a,b,c]of[[-12,-8,10],[10,10,14],[14,-16,6]]){g.beginPath();g.arc(a,b,c,0,7);g.fill()}g.restore();},false);
  sky.wrapS=THREE.RepeatWrapping;const S=new THREE.Mesh(new THREE.SphereGeometry(320,28,18),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false,depthWrite:false}));S.renderOrder=.5;S.frustumCulled=false;group.add(S);CIAO.sky=S}
 // the light on the characters, by place: lanes, ballroom, cellar, nightclub
 const LIT=[[0xd2b4c8,0x74462e,0xffc070,0x9a6aff,1],[0xffe0b0,0x8a4a28,0xffd090,0xff5a60,1.05],[0xffd0a0,0x6a3a20,0xffc070,0xff8a4a,.95],[0xf098b0,0x603038,0xffb8a0,0x40e0a0,1]].map(a=>[...a.slice(0,4).map(c=>new THREE.Color(c)),a[4]]);let level=1;
 const place=c=>c.x>-21&&c.x<21&&c.z>-10&&c.z<18?(c.y<3.3?2:1):Math.abs(c.x)<12&&c.z>-32&&c.z<-20&&c.y<4.7?3:0;
 function lights(k){const L=LIT[place(cam.position)];hemi.color.lerp(L[0],k);hemi.groundColor.lerp(L[1],k);sun.color.lerp(L[2],k);fill.color.lerp(L[3],k);level+=(L[4]-level)*k;hemi.intensity=.95*level*cfg.bright;sun.intensity=.95*cfg.bright;fill.intensity=.55*cfg.bright}
 // Which pieces can be seen from each 2 m square was measured ahead of time. When the camera enters a new square,
 // each surface gets a fresh list of only those pieces, nearest first, so hidden ones cost nothing and little is painted twice
 // Near the stairwell the lists were measured with the ceiling closed, so there the stairs and cellar (seen from the ballroom side), or everything
 // (inside the stair), are added
 function stairZone(k){if(k<0)return 0;const i=k%GX,j=(k/GX|0)%GZ,lv=k/(GX*GZ)|0;if(lv>2)return 0;let z=0;
  if(lv>=1&&i>=20&&i<=28&&j>=23&&j<=28)z|=1; // above: looking down into the stair
  if(lv===0&&i>=20&&i<=32&&j>=23&&j<=28||lv===1&&i>=24&&i<=28&&j>=26&&j<=27)z|=2; // below, or inside it: looking up through the opening
  if(lv===1&&i>=24&&i<=28&&j>=26&&j<=27)z|=1;return z}
 function gather(k){const row=k<0?-1:index[k],c=cam.position,zone=stairZone(k);seenNow.length=0;for(const q of pieces)if(row<0||vis[row*W+(q.id>>3)]>>(q.id&7)&1||(zone&1&&q.y<3.6&&q.x>6&&q.x<22&&q.z>11&&q.z<19.5)||(zone&2&&q.y>3&&q.x>-22&&q.x<22&&q.z>-11&&q.z<19)){q.d=(q.x-c.x)**2+(q.y-c.y)**2+(q.z-c.z)**2;seenNow.push(q)}
  seenNow.sort((a,b)=>a.d-b.d);for(const M of meshes)M.userData.n=0;
  for(const q of seenNow){const m=meshes[q.mesh].userData;m.live.array.set(m.all.subarray(q.at,q.at+q.n),m.n);m.n+=q.n}
  for(const M of meshes){const m=M.userData;M.visible=m.n>0&&(cfg.foliage||m.m!=='leaf');M.geometry.setDrawRange(0,m.n);if(m.n){m.live.updateRange.offset=0;m.live.updateRange.count=m.n;m.live.needsUpdate=true}}}
 const square=c=>{const i=Math.floor((c.x+40)/2),j=Math.floor((c.z+38)/2);return i<0||j<0||i>=GX||j>=GZ||c.y>13?-1:((c.y<TOP[0]?0:c.y<TOP[1]?1:c.y<TOP[2]?2:3)*GZ+j)*GX+i};
 function tick(){CIAO.sky.position.copy(cam.position);const k=square(cam.position);if(k!==at){at=k;gather(k)}lights(.08)}
 function graphics(){at=-2;scene.fog.near=cfg.view*.22;scene.fog.far=cfg.view*.85;for(const g of glow)g.visible=cfg.detail;for(const k in mats){const m=mats[k];m.color.setScalar(1.3*cfg.bright);if(!m.userData.map)m.userData.map=m.map;const want=cfg.tex||k==='sheet'||k==='med'?m.userData.map:null;if(m.map!==want){m.map=want;m.needsUpdate=true}const shine=cfg.detail?m.userData.env||(m.userData.env=m.envMap):null;if(m.envMap!==shine&&(m.userData.env||m.envMap)){m.userData.env=m.userData.env||m.envMap;m.envMap=shine;m.needsUpdate=true}}}
 function enter(){cam.near=.05;cam.updateProjectionMatrix();scene.fog.color.setHex(0x4a2848);sun.position.set(-4,7,3);fill.position.set(4,3,-3);graphics();lights(1)}
 Object.assign(CIAO,{group,meshes,mats,tick,square,gather,pieces,graphics,enter,build:()=>built||(built=make())})})();
