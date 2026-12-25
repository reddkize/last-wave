// ---------- textures, painted once at load (nothing to download) ----------
const TEX=(()=>{let s=5;const r=()=>(s=(s*48271)%2147483647)/2147483647;
 // raised cracks, chips and seams: lit from the upper left and written into the pixels, so it costs nothing while playing
 function relief(g,w,k){const d=g.getImageData(0,0,w,w),p=d.data,L=new Float32Array(w*w),B=new Float32Array(w*w),T=new Float32Array(w*w),R=6;
  for(let i=0;i<w*w;i++)L[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){let s=0;for(let o=-R;o<=R;o++)s+=L[y*w+((x+o+w)%w)];T[y*w+x]=s/(2*R+1)}
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){let s=0;for(let o=-R;o<=R;o++)s+=T[((y+o+w)%w)*w+x];B[y*w+x]=s/(2*R+1)}
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const i=y*w+x,u=((y-2+w)%w)*w+((x-2+w)%w),v=((L[i]-L[u])*.55+(L[i]-B[i])*.3)*k;p[i*4]+=v*1.06;p[i*4+1]+=v;p[i*4+2]+=v*.92}
  g.putImageData(d,0,0)}
 function make(size,draw,rep=true,bump=0){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);if(bump)relief(c.getContext('2d'),size,bump);const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapNearestFilter}else{t.minFilter=THREE.LinearFilter;t.generateMipmaps=false}return t}
 // soft stains that wrap round the edges
 function blot(g,w,n,col,a,r0,r1){for(let i=0;i<n;i++){const x=r()*w,y=r()*w,R0=r0+r()*(r1-r0);for(const ox of[-w,0,w])for(const oy of[-w,0,w]){if(x+ox<-R0||x+ox>w+R0||y+oy<-R0||y+oy>w+R0)continue;const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,R0);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x+ox-R0,y+oy-R0,R0*2,R0*2)}}}
 function grain(g,w,amt){const d=g.getImageData(0,0,w,w),p=d.data;for(let i=0;i<p.length;i+=4){const n=(r()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n}g.putImageData(d,0,0)}
 function crack(g,w,x,y,len,col,lw){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);let a=r()*7;for(let i=0;i<len;i++){a+=(r()-.5)*1.1;x+=Math.cos(a)*9;y+=Math.sin(a)*9;g.lineTo(x,y)}g.stroke()}
 const streaks=(g,w,n,col)=>{for(let i=0;i<n;i++){const x=r()*w,y=r()*w,h=20+r()*130,q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,`rgba(${col},${.25+r()*.45})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x,y,1+r()*6,h)}};
 // poured concrete, 6.4 m to a repeat: formwork panels with tie holes, repairs, bare rebar, water stains and a little growth
 const concrete=make(1024,(g,w)=>{g.fillStyle='#c4c0ba';g.fillRect(0,0,w,w);
  for(let y=0;y<w;y+=256)for(let x=(y/256%2)*128-128;x<w;x+=256){const k=(r()-.5)*.22;g.fillStyle=k>0?`rgba(245,238,226,${k})`:`rgba(60,52,46,${-k})`;g.fillRect(x,y,256,256);
   g.fillStyle='rgba(46,40,36,.7)';g.fillRect(x,y,256,3.5);g.fillRect(x,y,3.5,256);g.fillStyle='rgba(248,240,226,.55)';g.fillRect(x,y+4,256,2);g.fillRect(x+4,y,2,256);
   for(const hx of[34,222])for(const hy of[40,216]){g.fillStyle='rgba(34,28,24,.8)';g.beginPath();g.arc(x+hx,y+hy,6,0,7);g.fill();g.fillStyle='rgba(248,240,226,.5)';g.beginPath();g.arc(x+hx+1,y+hy+5,3,0,7);g.fill();if(r()<.35){const q=g.createLinearGradient(0,y+hy,0,y+hy+90);q.addColorStop(0,'rgba(120,62,28,.55)');q.addColorStop(1,'rgba(120,62,28,0)');g.fillStyle=q;g.fillRect(x+hx-4,y+hy,8,90)}}}
  blot(g,w,110,'90,82,74',.3,20,130);blot(g,w,60,'238,232,222',.3,16,90);blot(g,w,18,'110,70,44',.28,20,70);streaks(g,w,150,'55,45,38');
  // patched repairs and broken-out patches showing rusty bar
  for(let i=0;i<9;i++){const x=r()*(w-180),y=r()*(w-140),pw=50+r()*120,ph=36+r()*80;g.fillStyle=`rgba(${r()<.5?'216,208,196':'128,120,112'},.55)`;g.fillRect(x,y,pw,ph);g.strokeStyle='rgba(60,52,46,.5)';g.lineWidth=2;g.strokeRect(x,y,pw,ph)}
  for(let i=0;i<6;i++){const x=60+r()*(w-120),y=60+r()*(w-120),R0=18+r()*30,p=new Path2D();for(let k=0;k<9;k++){const a=k/9*6.28,d=R0*(.6+r()*.7);p[k?'lineTo':'moveTo'](x+Math.cos(a)*d*1.4,y+Math.sin(a)*d*.8)}p.closePath();g.fillStyle='#736a62';g.fill(p);g.save();g.clip(p);for(let k=-2;k<3;k++){g.fillStyle='#8a4a28';g.fillRect(x-R0*2,y+k*15,R0*4,4);g.fillStyle='rgba(20,12,8,.6)';g.fillRect(x-R0*2,y+k*15+4,R0*4,3)}g.restore();g.strokeStyle='rgba(245,238,226,.6)';g.lineWidth=3;g.stroke(p)}
  for(let i=0;i<46;i++)crack(g,w,r()*w,r()*w,5+r()*22,'rgba(40,32,28,.65)',.8+r()*1.8);
  for(let i=0;i<420;i++){g.fillStyle=`rgba(52,44,38,${.2+r()*.5})`;g.beginPath();g.arc(r()*w,r()*w,.8+r()*r()*5,0,7);g.fill()}grain(g,w,34);
  for(let i=0;i<9;i++){let x=r()*w,y=r()*w;const n=10+r()*26;for(let k=0;k<n;k++){x+=(r()-.5)*11;y+=3+r()*5;for(let j=0;j<3;j++){g.fillStyle=['rgba(74,84,44,.8)','rgba(98,104,56,.7)','rgba(50,58,32,.8)'][(r()*3)|0];g.beginPath();g.ellipse((x+(r()-.5)*14+w)%w,(y+(r()-.5)*8)%w,1.8+r()*3,1.4+r()*1.8,r()*3,0,7);g.fill()}}}},true,1.3);
 // ribbed, riveted steel plate with flaking paint and rust
 const metal=make(1024,(g,w)=>{g.fillStyle='#bdbab6';g.fillRect(0,0,w,w);for(let x=0;x<w;x+=64){const q=g.createLinearGradient(x,0,x+64,0);[[0,'rgba(0,0,0,.34)'],[.22,'rgba(255,255,255,.24)'],[.5,'rgba(0,0,0,0)'],[.78,'rgba(0,0,0,.12)'],[1,'rgba(0,0,0,.36)']].forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(x,0,64,w)}
  for(let y=0;y<w;y+=512){g.fillStyle='rgba(30,24,22,.75)';g.fillRect(0,y,w,5);g.fillStyle='rgba(250,242,228,.5)';g.fillRect(0,y+5,w,2.5)}
  blot(g,w,110,'122,58,24',.6,8,62);blot(g,w,190,'70,34,18',.7,3,18);streaks(g,w,240,'110,52,22');streaks(g,w,90,'30,24,22');
  // paint flaked back to bare metal
  for(let i=0;i<60;i++){const x=r()*w,y=r()*w,R0=5+r()*18;g.fillStyle='#6e5648';g.beginPath();for(let k=0;k<8;k++){const a=k/8*6.28,d=R0*(.5+r()*.8);g[k?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d*.7)}g.fill();g.strokeStyle='rgba(240,232,218,.55)';g.lineWidth=1.4;g.stroke()}
  for(let i=0;i<700;i++){g.strokeStyle=`rgba(${r()<.5?'240,236,228':'40,34,30'},${.15+r()*.5})`;g.lineWidth=.8;const x=r()*w,y=r()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*48-24,y+r()*12-6);g.stroke()}
  for(let x=10;x<w;x+=64)for(const y0 of[16,496])for(let y=y0;y<w;y+=512){g.fillStyle='rgba(50,40,34,.85)';g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.fillStyle='rgba(240,232,218,.6)';g.beginPath();g.arc(x-1.3,y-1.5,2,0,7);g.fill()}grain(g,w,28)},true,1.1);
 const wood=make(256,(g,w)=>{for(let y=0;y<w;y+=43){const k=170+r()*60;g.fillStyle=`rgb(${k},${k*.9},${k*.76})`;g.fillRect(0,y,w,43);for(let i=0;i<60;i++){g.strokeStyle=`rgba(70,46,24,${.15+r()*.35})`;g.lineWidth=.6+r()*1.4;const yy=y+r()*43,x=r()*w;g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+30,yy+r()*5-2.5,x+60,yy+r()*5-2.5,x+40+r()*80,yy);g.stroke()}
   g.fillStyle='rgba(35,22,12,.85)';g.fillRect(0,y,w,2.5);for(const x of[8,w-10]){g.beginPath();g.arc(x,y+21,3,0,7);g.fill()}}blot(g,w,16,'50,34,20',.4,10,50);grain(g,w,34)},true,1.15);
 const ground=make(1024,(g,w)=>{g.fillStyle='#57504b';g.fillRect(0,0,w,w);blot(g,w,80,'34,28,28',.55,30,140);blot(g,w,50,'122,104,88',.45,25,100);blot(g,w,20,'130,74,46',.3,20,70);
  for(let i=0;i<60;i++)crack(g,w,r()*w,r()*w,10+r()*30,'rgba(16,12,12,.75)',1+r()*2.5);
  for(let i=0;i<2600;i++){const x=r()*w,y=r()*w,z=2+r()*r()*r()*22,k=60+r()*110,n=3+(r()*4|0),a0=r()*7;const poly=(ox,oy,f)=>{g.fillStyle=f;g.beginPath();for(let j=0;j<n;j++){const a=a0+j/n*6.28;g[j?'lineTo':'moveTo'](x+ox+Math.cos(a)*z*(.6+((j*7)%5)/10),y+oy+Math.sin(a)*z*.7)}g.fill()};
   poly(2.5,3,'rgba(8,6,8,.55)');poly(0,0,`rgb(${k},${k*.93},${k*.87})`)}grain(g,w,36)},true,1.4);
 // grime for clothes and skin: near white so it only breaks up the flat colour
 const cloth=make(256,(g,w)=>{g.fillStyle='#e9e6e2';g.fillRect(0,0,w,w);blot(g,w,45,'70,56,46',.5,6,42);blot(g,w,20,'255,255,255',.5,8,30);for(let y=0;y<w;y+=5){g.fillStyle='rgba(60,50,44,.16)';g.fillRect(0,y,w,2)}for(let i=0;i<40;i++)crack(g,w,r()*w,r()*w,2+r()*5,'rgba(40,30,24,.45)',1);grain(g,w,46)});
 return{make,concrete,metal,wood,ground,cloth,rand:r}})();
