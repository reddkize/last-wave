// ---------- sunset over a dead city: sky, ruins, ground, signs, fires ----------
const ART=(()=>{const r=TEX.rand,HAZE=0x8d6670,WARM=[196,120,88],COOL=[112,90,128];
 scene.background=new THREE.Color(HAZE);scene.fog=new THREE.Fog(HAZE,45,200);
 const light=()=>{hemi.color.set(0xd2bce8);hemi.groundColor.set(0x5c3e32);sun.color.set(0xff9a48);sun.position.set(-26,22,-34);fill.color.set(0x7c80e4);fill.position.set(5,4,6)};light();
 // sky, painted once. The canvas covers the dome from the zenith to just under the horizon
 const skyCv=document.createElement('canvas');skyCv.width=2048;skyCv.height=1024;{const g=skyCv.getContext('2d'),w=2048,H=1024;g.scale(1,H/(H*1.06));
  const bg=g.createLinearGradient(0,0,0,H);
  [[0,'#2b2348'],[.32,'#5a3a66'],[.58,'#b05560'],[.79,'#f58a3c'],[.93,'#ffc862'],[1,'#8d6670']].forEach(a=>bg.addColorStop(...a));g.fillStyle=bg;g.fillRect(0,0,w,H);g.fillStyle='#8d6670';g.fillRect(0,H,w,H*.07);
  const puff=(x,y,rx,ry,col,a)=>{for(const o of[-w,0,w]){if(x+o<-rx||x+o>w+rx)continue;g.save();g.translate(x+o,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(.6,`rgba(${col},${a*.55})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}};
  // low sun, on the side the floor shadows come from
  const sx=w*.853,sy=H*.8;puff(sx,sy+30,700,330,'255,150,60',.5);puff(sx,sy+40,520,240,'255,170,80',.8);puff(sx,sy,190,190,'255,222,150',.9);puff(sx,sy,38,58,'255,248,222',1);puff(w*.3,H*.95,400,130,'255,210,150',.7);
  // broken overcast: dark bellies, lit rims underneath
  for(let i=0;i<150;i++){const cx=r()*w,cy=H*(.04+r()*.72),sz=.35+r()*1.2,low=cy/H;for(let k=0;k<12;k++){const x=cx+(r()-.5)*250*sz,y=cy+(r()-.5)*40*sz;puff(x,y,46*sz,18*sz,'58,36,60',.42);puff(x,y+11*sz,36*sz,7*sz,low>.45?'255,184,104':'214,118,122',.6)}}
  // three depths of gutted towers: the far ones melt into the haze
  const city=(col,lo,hi,n,floor,fire,lean)=>{for(let i=0;i<n;i++){const x=(i+r()*.8)/n*w,bw=15+r()*34,bh=lo+r()*r()*r()*(hi-lo),y=H+4-bh,tilt=(r()-.5)*lean*bh;
    const shape=()=>{g.beginPath();g.moveTo(x-3,H+30);g.lineTo(x+tilt,y+r()*26);g.lineTo(x+tilt+bw*.22,y+r()*6);g.lineTo(x+tilt+bw*.22,y-6);g.lineTo(x+tilt+bw*.48,y-6);g.lineTo(x+tilt+bw*.48,y+16+r()*26);g.lineTo(x+tilt+bw*.76,y+4);g.lineTo(x+tilt+bw*.76,y+22+r()*20);g.lineTo(x+tilt+bw,y+26+r()*40);g.lineTo(x+bw+3,H+30);g.fill()};
    g.fillStyle=col;shape();
    g.save();g.beginPath();g.rect(x-20,y+16,bw+40,H-y);g.clip();
    for(let yy=y+24;yy<H-8;yy+=floor){const t=(H-yy)/bh,x0=x+tilt*t;g.fillStyle='rgba(255,176,128,.13)';g.fillRect(x0+1,yy,bw-2,1.5);
     for(let xx=x0+3;xx<x0+bw-4;xx+=6){const k=r();if(k<.2){g.fillStyle='rgba(24,12,26,.42)';g.fillRect(xx,yy+3,4,floor-4)}else if(k<.2+fire){g.fillStyle='rgba(255,176,84,.85)';g.fillRect(xx,yy+4,3,floor-6)}}}
    g.restore();
    g.strokeStyle=col;g.lineWidth=1.3;for(let k=0;k<3;k++){if(r()<.55){const px=x+tilt+r()*bw;g.beginPath();g.moveTo(px,y+22);g.lineTo(px+r()*14-7,y-8-r()*30);if(r()<.4)g.lineTo(px+r()*30-15,y-6-r()*20);g.stroke()}}
    if(r()<fire*5){puff(x+bw/2,y+bh*r()*.6,26,20,'255,132,40',.55)}}};
  const haze=(y,a)=>{const q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,'rgba(214,128,104,0)');q.addColorStop(1,`rgba(214,128,104,${a})`);g.fillStyle=q;g.fillRect(0,y,w,H-y)};
  const smoke=(n,a,col)=>{for(let i=0;i<n;i++){let x=r()*w,y=H-20;const drift=3+r()*9,len=24+(r()*18|0);puff(x,H-6,60,26,'255,128,40',.5);for(let k=0;k<len;k++){const R0=9+k*2.3;puff(x+(r()-.5)*R0*.6,y,R0,R0*.9,col,a);if(k<len*.6)puff(x+R0*.45,y+R0*.2,R0*.5,R0*.5,'240,140,90',.13);x+=drift+(r()-.5)*10;y-=12+r()*7}}};
  city('#a5666e',150,430,30,13,.008,.04);haze(H-190,.55);smoke(4,.24,'92,62,76');
  city('#6f4258',140,470,22,14,.016,.07);haze(H-120,.45);smoke(5,.36,'50,34,46');
  city('#432c41',90,330,38,15,.022,.1);
  // ash and circling birds
  g.fillStyle='rgba(32,20,30,.7)';for(let i=0;i<420;i++){const x=r()*w,y=H*(.45+r()*.52),z=r()<.93?1.5:3;g.fillRect(x,y,z,z)}
  g.strokeStyle='rgba(32,20,32,.75)';g.lineWidth=1.6;for(let f=0;f<9;f++){const cx=r()*w,cy=H*(.45+r()*.25);for(let i=0;i<7;i++){const x=cx+(r()-.5)*120,y=cy+(r()-.5)*50,z=3+r()*4;g.beginPath();g.moveTo(x-z,y-z*.5);g.lineTo(x,y);g.lineTo(x+z,y-z*.6);g.stroke()}}
  // light shafts fanning out from the sun across the towers and the cloud, painted once
  g.save();g.globalCompositeOperation='lighter';g.filter='blur(7px)';let ss=29;const q2=()=>(ss=(ss*16807)%2147483647)/2147483647;
  for(let i=0;i<13;i++){const a=Math.PI*(.96+i/12*1.08)+(q2()-.5)*.1,sp=.022+q2()*.04,len=380+q2()*380,al=.11+q2()*.11;
   const q=g.createRadialGradient(sx,sy,20,sx,sy,len);q.addColorStop(0,`rgba(255,176,96,${al})`);q.addColorStop(1,'rgba(255,150,80,0)');g.fillStyle=q;
   g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a-sp)*len,sy+Math.sin(a-sp)*len);g.lineTo(sx+Math.cos(a+sp)*len,sy+Math.sin(a+sp)*len);g.fill()}
  g.restore();puff(sx,sy,42,62,'255,246,214',1);
  // the horizon melts into haze: orange under the sun, violet on the far side
  for(let x=0;x<w;x+=8){const k=(1+Math.cos((x/w-.853)*Math.PI*2))/2,c=[0,1,2].map(i=>Math.round(COOL[i]+(WARM[i]-COOL[i])*k*k)),f=g.createLinearGradient(0,H-95,0,H+12);
   f.addColorStop(0,`rgba(${c},0)`);f.addColorStop(1,`rgb(${c})`);g.fillStyle=f;g.fillRect(x,H-95,8,H*.06+95)}}
 const skyTex=new THREE.CanvasTexture(skyCv);skyTex.minFilter=THREE.LinearFilter;skyTex.generateMipmaps=false;
 const sg=new THREE.SphereGeometry(330,24,8,0,Math.PI*2,0,Math.PI*.53);
 const sky=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=2;sky.frustumCulled=false;scene.add(sky);
 // ground
 const gt=TEX.ground;gt.repeat.set(44,44);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(440,440),new THREE.MeshBasicMaterial({map:gt}));ground.rotation.x=-Math.PI/2;ground.renderOrder=1;scene.add(ground);
 // arena floor with the sun's shadows and corner darkening painted once into a light map: nothing is computed per frame
 const lm=document.createElement('canvas');lm.width=lm.height=512;{const g=lm.getContext('2d');g.fillStyle='#d2c0b6';g.fillRect(0,0,512,512);{const q=g.createRadialGradient(150,120,20,150,120,460);q.addColorStop(0,'rgba(255,224,152,1)');q.addColorStop(.45,'rgba(255,212,150,.55)');q.addColorStop(1,'rgba(255,218,150,0)');g.fillStyle=q;g.fillRect(0,0,512,512)}
  const px=x=>(x+AX)/(2*AX)*512,pz=z=>(z+AZ)/(2*AZ)*512,S=GEO.SUN,dx=-S.x/S.y*.8,dz=-S.z/S.y*.8;
  const hull=p=>{p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=q=>{const h=[];for(const v of q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],v)<=0)h.pop();h.push(v)}h.pop();return h};return half(p).concat(half(p.slice().reverse()))};
  const layer=document.createElement('canvas');layer.width=layer.height=512;const l=layer.getContext('2d');l.fillStyle='#2e1c6a';
  for(const b of solids){const pts=[];for(const y of[b.y0,b.y1])for(const x of[b.x0,b.x1])for(const z of[b.z0,b.z1])pts.push([px(x+dx*y),pz(z+dz*y)]);l.beginPath();hull(pts).forEach(([x,y],i)=>l[i?'lineTo':'moveTo'](x,y));l.fill()}
  g.globalAlpha=.52;g.filter='blur(2px)';g.drawImage(layer,0,0);g.filter='none';g.globalAlpha=1;
  for(const b of solids)if(b.y0<.3){g.shadowColor='rgba(20,8,40,.75)';g.shadowBlur=11;g.fillStyle='rgba(20,8,40,.35)';g.fillRect(px(b.x0),pz(b.z0),px(b.x1)-px(b.x0),pz(b.z1)-pz(b.z0))}g.shadowBlur=0}
 const fg=new THREE.PlaneGeometry(AX*2,AZ*2);{const u=fg.attributes.uv;fg.setAttribute('uv2',u.clone());for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)-.5)*AX*2/10/gt.repeat.x,(u.getY(i)-.5)*AZ*2/10/gt.repeat.y)}
 const shadeTex=new THREE.CanvasTexture(lm);shadeTex.generateMipmaps=false;shadeTex.minFilter=THREE.LinearFilter;
 const floor=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:gt,aoMap:shadeTex}));floor.rotation.x=-Math.PI/2;floor.position.y=.004;floor.renderOrder=.5;scene.add(floor);
 floor.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=texture2D(aoMap,vUv2).rgb*1.24;')};
 ground.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vec3(1.04,0.92,0.84);')};
 floor.material.customProgramCacheKey=()=>'floorlight';ground.material.customProgramCacheKey=()=>'groundtint';
 ground.position.y=-.02;const grounds=[floor,ground];
 // soft contact shadow under every body
 const disc=document.createElement('canvas');disc.width=disc.height=64;{const g=disc.getContext('2d'),q=g.createRadialGradient(32,32,3,32,32,31);q.addColorStop(0,'rgba(0,0,0,.72)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}
 const dg=new THREE.PlaneGeometry(1.35,1.35);dg.rotateX(-Math.PI/2);
 const blobs=new THREE.InstancedMesh(dg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(disc),transparent:true,depthWrite:false}),44);blobs.frustumCulled=false;blobs.renderOrder=3;scene.add(blobs);
 const at=new THREE.Object3D();
 function blobShadows(){let n=0;const put=p=>{if(n>=44)return;const y=floorAt(p,.2),h=Math.max(0,p.y-y);at.position.set(p.x,y+.02,p.z);at.scale.setScalar(1/(1+h*.45));at.updateMatrix();blobs.setMatrixAt(n++,at.matrix)};
  if(state!=='menu'&&me.g.visible)put(P.p);for(const f of foes)put(f.g.position);blobs.count=n;blobs.instanceMatrix.needsUpdate=true}
 // (far: pushed out until the whole tower stands outside the wall; two used to reach in through the corners)
 // gutted towers beyond the boundary: floor slabs on bare columns, broken off unevenly
 const towers=GEO.Mesher(4);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2+r()*.14,d=58+r()*26,x0=Math.cos(a)*d*1.02,z0=Math.sin(a)*d,W=7+r()*6,far=Math.max(1,Math.min((AX+3+W/2)/Math.abs(x0),(AZ+3+W/2)/Math.abs(z0))),x=x0*far,z=z0*far,floors=3+(r()*9|0),tint=[0x8d7c78,0x756668,0x9a8478][i%3];
  for(let f=0;f<floors;f++){const y=f*3.4,top=f>floors-3,sw=W*(top?.4+r()*.6:1),off=(W-sw)*(r()<.5?-.5:.5);
   towers.box(tint,sw,.45,W*(top?.6+r()*.4:1),x+off,y+3.4,z,0,top&&r()<.5?[0,0,(r()-.5)*.35]:undefined);
   for(const[cx,cz]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(!top||r()<.55)towers.box(tint,.6,3.4,.6,x+cx*(W/2-.4),y+1.7,z+cz*(W/2-.4));
   for(const dir of[0,1,2,3]){if(r()<(top?.7:.25))continue;const s=dir<2?1:-1,pw=W*(top?.2+r()*.3:.5+r()*.5),o=(r()<.5?-1:1)*(W-pw)/2,ph=top?1+r()*2:3;
    towers.quad([0x7c686a,0x8e766c,0x6a585e][(r()*3)|0],pw,ph,dir%2?x+s*(W/2-.15):x+o,y+.4+ph/2,dir%2?z+o:z+s*(W/2-.15),dir);
    for(let q=-pw/2+1;q<pw/2-.7;q+=1.9)if(!top)towers.quad(r()<.07?0xffa850:0x241a20,.9,1.4,dir%2?x+s*(W/2-.12):x+o+q,y+2,dir%2?z+o+q:z+s*(W/2-.12),dir)}}
  for(let k=0;k<3;k++)towers.box(0x3a2c30,.14,2+r()*3,.14,x+(r()-.5)*W,floors*3.4+1,z+(r()-.5)*W,0,[(r()-.5)*.6,0,(r()-.5)*.6])}
 const ruins=towers.mesh(GEO.mats.concrete);
 // weathered billboards
 const sign=(lines,color,w,h,x,y,z,ry)=>{const t=TEX.make(512,g=>{g.fillStyle=color[0];g.fillRect(0,0,512,512);g.textAlign='center';g.textBaseline='middle';
   lines.forEach(([txt,size,at])=>{g.font=`900 ${size}px Impact,system-ui`;g.save();g.translate(256,at);g.scale(1,w/h);g.fillStyle=color[1];g.fillText(txt,0,0,450);g.restore()});g.strokeStyle='#1c0b08';g.lineWidth=16;g.strokeRect(8,8,496,496);
   // flaked paint, rust runs and missing panels
   for(let i=0;i<5;i++){g.fillStyle='#1c0b08';g.fillRect(r()*440,r()*440,16+r()*40,12+r()*26)}},false);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:0xb8a89c}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 const signs=[sign([['LAST',88,148],['WAVE',88,372]],['#5e2a22','#d9c7a4'],20,9,-12,13,-AZ-1,0),sign([['EVAC PROTOCOL',62,190],['FAILED',110,330]],['#b08a36','#2a1c14'],14,8,AX+1,12,6,-Math.PI/2)];
 // fires: billboards that turn to face you
 const fires=[[-44,3,-20,4],[44,3,24,5],[-20,3,-45,4],[30,3,44,3.5],[46,9,-30,4],[-46,9,28,4],[10,3,-46,3]];
 const ft=TEX.make(128,g=>{for(const[y,rx,ry,c]of[[78,60,48,'255,80,16'],[86,36,36,'255,160,36'],[96,18,22,'255,236,170']]){g.save();g.translate(64,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${c},.95)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}},false);
 const flames=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1.5),new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),fires.length);flames.frustumCulled=false;scene.add(flames);
 const dummy=new THREE.Object3D();
 // a few dozen embers drifting around the camera: one draw call
 let es=53;const er=()=>(es=(es*16807)%2147483647)/2147483647;
 const EN=90,ep=new Float32Array(EN*3),eg=new THREE.BufferGeometry();for(let i=0;i<EN*3;i++)ep[i]=er()*28;eg.setAttribute('position',new THREE.BufferAttribute(ep,3));
 const dot=TEX.make(32,g=>{const q=g.createRadialGradient(16,16,0,16,16,15);q.addColorStop(0,'#fff');q.addColorStop(.5,'rgba(255,255,255,.7)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32)},false);
 const embers=new THREE.Points(eg,new THREE.PointsMaterial({map:dot,color:0xffa04a,size:.075,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));embers.frustumCulled=false;scene.add(embers);
 const eb=eg.attributes.position,wrap=(v,c)=>c-14+((v-c+14)%28+28)%28;
 function drift(t){const c=cam.position;for(let i=0;i<EN;i++){const x=ep[i*3]+t*(.5+(i%5)*.12),z=ep[i*3+2]+Math.sin(t*.7+i)*.6,y=(ep[i*3+1]+t*(.18+(i%7)*.04))%7;const X=wrap(x,c.x),Z=wrap(z,c.z);eb.setXYZ(i,X,(X-c.x)**2+(Z-c.z)**2<16?-9:y+.15,Z)}eb.needsUpdate=true}
 // haze colour follows the view: orange looking into the sun, violet looking away
 const warm=new THREE.Color(`rgb(${WARM})`),cool=new THREE.Color(`rgb(${COOL})`),look=new THREE.Vector3(),sunFlat=new THREE.Vector3(GEO.SUN.x,0,GEO.SUN.z).normalize();
 function tick(){if(mapId==='range'){RANGE.look();return blobShadows()}if(mapId==='ciao'){CIAO.tick();return blobShadows()}if(mapId==='canal'){CANAL.tick();return blobShadows()}const t=performance.now()/1000;sky.position.copy(cam.position);
  fires.forEach(([x,y,z,s],i)=>{const f=1+Math.sin(t*11+i*5)*.14+Math.sin(t*23+i)*.08;dummy.position.set(x,y+s*(f-1)*.4,z);dummy.rotation.set(0,Math.atan2(cam.position.x-x,cam.position.z-z),0);dummy.scale.set(s*(2-f),s*f,1);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix)});flames.instanceMatrix.needsUpdate=true;
  cam.getWorldDirection(look);look.y=0;const k=(1+look.normalize().dot(sunFlat))/2;scene.fog.color.copy(cool).lerp(warm,k*k);
  if(embers.visible)drift(t);
  blobShadows()}
 return{tick,light,blobs,ground,grounds,sky,ruins,flames,signs,embers,HAZE}})();
// everything built so far, except the lights and the shadow blobs under people, belongs to Car Park
for(const o of scene.children.filter(o=>!o.isLight&&o!==ART.blobs))carPark.add(o);scene.add(carPark);
applyGraphics();
