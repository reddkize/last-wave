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
 // ----- flat cartoon surfaces: plain colour, a few shapes, black ink. Shading comes from the lights and the black edges from the mesh (geo.js) -----
 let qs=91;const q_=()=>(qs=(qs*16807)%2147483647)/2147483647,INKC='#1c0b08';
 const inkline=(g,pts,lw,close)=>{g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));if(close)g.closePath();g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.strokeStyle=INKC;g.stroke()};
 const flatcrack=(g,w,x,y,n,step,lw)=>{let a=q_()*6.28;const p=[[x,y]];for(let i=0;i<n;i++){a+=(q_()-.5)*1.5;x+=Math.cos(a)*step;y+=Math.sin(a)*step;p.push([x,y])}for(let i=1;i<p.length;i++)inkline(g,[p[i-1],p[i]],lw*(1-.75*i/p.length));if(n>4)inkline(g,[p[2],[p[2][0]+step*(q_()-.5)*2.4,p[2][1]+step*1.1]],lw*.5)};
 const splat=(g,x,y,r0,col,lw,sq=.8)=>{const n=9,p=[];for(let k=0;k<n;k++){const a=k/n*6.283,d=r0*(.68+q_()*.42);p.push([x+Math.cos(a)*d,y+Math.sin(a)*d*sq])}g.beginPath();p.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](u,v));g.closePath();g.fillStyle=col;g.fill();if(lw)inkline(g,p,lw,true)};
 // concrete, 6.4 m to a repeat: big panels in three close greys, tie holes, a few chips and cracks
 const concrete=make(1024,(g,w)=>{g.fillStyle='#c6c1ba';g.fillRect(0,0,w,w);for(let y=0;y<w;y+=256)for(let x=(y/256%2)*128-128;x<w;x+=256){g.fillStyle=['#c6c1ba','#bdb7af','#cfcac2'][(q_()*3)|0];g.fillRect(x,y,256,256);inkline(g,[[x,y],[x+256,y]],4.5);inkline(g,[[x,y],[x,y+256]],4.5);for(const hx of[34,222])for(const hy of[40,216]){g.beginPath();g.arc(x+hx,y+hy,6,0,7);g.fillStyle=INKC;g.fill()}}
  for(let i=0;i<7;i++)splat(g,90+q_()*(w-180),90+q_()*(w-180),16+q_()*26,q_()<.5?'#a39b92':'#ddd8cf',4.5);for(let i=0;i<13;i++)flatcrack(g,w,80+q_()*(w-160),80+q_()*(w-160),4+(q_()*5|0),24,6);
  for(let i=0;i<26;i++){g.beginPath();g.arc(q_()*w,q_()*w,2.5+q_()*3,0,7);g.fillStyle='#948c83';g.fill()}});
 // steel plate, 2.4 m: flat ribs and round rivets
 const metal=make(1024,(g,w)=>{g.fillStyle='#c0bcb7';g.fillRect(0,0,w,w);for(let x=0;x<w;x+=128){g.fillStyle='#d2cec8';g.fillRect(x+14,0,34,w);g.fillStyle='#a49f99';g.fillRect(x+92,0,24,w);inkline(g,[[x,0],[x,w]],7)}for(let y=0;y<w;y+=512){g.fillStyle='#aca7a1';g.fillRect(0,y,w,34);inkline(g,[[0,y],[w,y]],10);inkline(g,[[0,y+36],[w,y+36]],7);for(let x=64;x<w;x+=128){g.beginPath();g.arc(x,y+18,8,0,7);g.fillStyle='#d8d4cd';g.fill();g.lineWidth=5;g.strokeStyle=INKC;g.stroke()}}
  for(let i=0;i<7;i++)splat(g,70+q_()*(w-140),70+q_()*(w-140),18+q_()*30,'#a5603a',7,.7)});
 const wood=make(256,(g,w)=>{for(let y=0,i=0;y<w;y+=43,i++){g.fillStyle=['#d8c4a2','#c9b38f','#e0cdac'][i%3];g.fillRect(0,y,w,43);inkline(g,[[0,y],[w,y]],4);for(let k=0;k<3;k++){const x=q_()*w*.7,yy=y+10+k*10;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+34,yy-4,x+58+q_()*20,yy);g.lineWidth=2.2;g.strokeStyle='#8a6a44';g.stroke()}for(const x of[10,w-12]){g.beginPath();g.arc(x,y+21,3.6,0,7);g.fillStyle=INKC;g.fill()}}});
 // asphalt: one flat grey, darker patches, inked cracks and stones
 const ground=make(1024,(g,w)=>{g.fillStyle='#5a534e';g.fillRect(0,0,w,w);for(let i=0;i<9;i++)splat(g,q_()*w,q_()*w,60+q_()*90,q_()<.6?'#4f4844':'#655d56',0,.75);for(let i=0;i<7;i++)splat(g,110+q_()*(w-220),110+q_()*(w-220),28+q_()*40,'#443e3b',4,.7);
  for(let i=0;i<20;i++)flatcrack(g,w,90+q_()*(w-180),90+q_()*(w-180),5+(q_()*6|0),26,6.5);
  for(let i=0;i<120;i++){const x=20+q_()*(w-40),y=20+q_()*(w-40),z=4+q_()*q_()*14;splat(g,x,y,z,['#8d847b','#a39a8f','#766d66'][(q_()*3)|0],z>7?3.2:2.2)}});
 // grime for clothes and skin: near white so it only breaks up the flat colour
 const cloth=make(256,(g,w)=>{g.fillStyle='#e9e6e2';g.fillRect(0,0,w,w);blot(g,w,45,'70,56,46',.5,6,42);blot(g,w,20,'255,255,255',.5,8,30);for(let y=0;y<w;y+=5){g.fillStyle='rgba(60,50,44,.16)';g.fillRect(0,y,w,2)}for(let i=0;i<40;i++)crack(g,w,r()*w,r()*w,2+r()*5,'rgba(40,30,24,.45)',1);grain(g,w,46)});
 s=1570593056; // the dice as the first painting left them: the sky and the rubble are rolled from here, so both stay as they were
 return{make,concrete,metal,wood,ground,cloth,rand:r}})();
