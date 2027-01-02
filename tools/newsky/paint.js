// draws the atlas: colour and height, in the game's page so its own crest, digits and knit are reused
const fs=require('fs'),{launch,open}=require('/home/claude/nhtest.js');(async()=>{const b=await launch(),p=await open(await b.newContext(),[],900);p.setDefaultTimeout(300000);await p.addInitScript(()=>localStorage.setItem('lastwave-cfg',JSON.stringify({map:'carpark',dn:0,scale:1})));await p.route('**/skins.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/home/claude/last-wave/skins.js','utf8').replace('const BEANIE=','const BEANIE=window.BEANIE=')}));await p.goto('file:///home/claude/last-wave/index.html');await p.waitForTimeout(3500);
const A=JSON.parse(fs.readFileSync('/home/claude/hg/atlas.json')),meta=JSON.parse(fs.readFileSync('/home/claude/hg/out/sky.json'));const eyes=(global.M_=meta.mouth,meta.bones).filter(b=>b.n.startsWith('eye_')).map(b=>b.h);
const r=await p.evaluate(({A,eyes,mouth})=>{window.requestAnimationFrame=()=>0;const P='#322a78',S='#f3b322',K='#131217',G='#1f8a1c',Z=4096;const mk=()=>{const c=document.createElement('canvas');c.width=c.height=Z;return c.getContext('2d')},C=mk(),H=mk();C.fillStyle='#fff';C.fillRect(0,0,Z,Z);H.fillStyle='#808080';H.fillRect(0,0,Z,Z);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const g=soldier(0x5f8799,0xffb340,undefined,undefined,'skyshredH');const maps=new Set;g.g.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.map&&m.map.image)maps.add(m.map.image)});let crest,nums;for(const i of maps){if(i.width===1024&&i.height===1024&&!crest)crest=i;if(i.width===2048&&i.height===1024)nums=i}
 const sizes=[...maps].map(i=>i.width+'x'+i.height);
 const noise=(n,a)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let i=0;i<n*n;i++){const v=Math.random()*255;d.data.set([v,v,v,a],i*4)}x.putImageData(d,0,0);return c};
 const inR=(x,k,f)=>{const[a,b,w,h]=A[k];x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.translate(a,b);f(x,w,h);x.restore()};
 // ---- jersey, in metres of cloth
 const sh=[.226,1.618],D=[.70,-.714],N=[.714,.70],at=(t,n)=>[sh[0]+D[0]*t+N[0]*n,sh[1]+D[1]*t+N[1]*n];
 const jersey=(k,dir)=>{const[, ,w,h]=A[k],sx=w/1.44,sy=h/.94,M=x=>x.transform(sx*dir,0,0,-sy,w/2,1.80*sy);
  const draw=(x,hi)=>{inR(x,k,()=>{M(x);const fill=(c,p)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath();x.fill()};
   if(!hi){x.fillStyle=G;x.fillRect(-1,.5,2,1.6);
    for(const s of[1,-1]){const m=q=>[q[0]*s,q[1]];
     // shoulder yoke: purple over gold, falling away toward the arm
     const y=x_=>(k==='jb'?1.665:1.60)-.30*Math.max(0,x_-.06);
     fill(S,[[0,1.9],[0,y(0)-.045],[.06,y(.06)-.045],[.185,y(.185)-.045],at(.238,-.105),at(.238,.2),[.3,1.95]].map(m));
     fill(P,[[0,1.9],[0,y(0)],[.06,y(.06)],[.20,y(.20)],at(.19,-.085),at(.19,.2),[.3,1.95]].map(m));
     // cuffs
     for(const[a,e,c]of[[.415,.455,S],[.455,.475,G],[.475,.515,P],[.515,.535,G],[.535,.575,S]])fill(c,[at(a,-.14),at(a,.3),at(e,.3),at(e,-.14)].map(m))}
    for(const[a,e,c]of[[1.105,1.069,S],[1.069,1.047,G],[1.047,1.008,P],[1.008,.986,G],[.986,.948,S]]){x.fillStyle=c;x.fillRect(-1,e,2,a-e)}}
   // stitching: seams at the yoke, sleeves, hem
   x.lineWidth=hi?.005:.0022;x.strokeStyle=hi?'#5a5a5a':'rgba(0,0,0,.28)';for(const s of[1,-1]){const m=q=>[q[0]*s,q[1]];const L=p=>{x.beginPath();p.map(m).forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.stroke()};L([at(-.02,.14),at(.03,.02),at(.10,-.10),at(.16,-.17)]);L([at(.585,-.2),at(.585,.2)]);L([[0,.939],[.5,.939]])}})};
  draw(C,0);draw(H,1);
  const art=(im,sx_,sy_,sw,shh,cx,cy,wd,ht,rot)=>{for(const[x,hi]of[[C,0],[H,1]])inR(x,k,()=>{M(x);x.translate(cx,cy);x.rotate(rot||0);x.scale(dir,-1);if(hi){x.globalAlpha=.5;x.filter='grayscale(1) brightness(0) invert(.62)'}x.drawImage(im,sx_,sy_,sw,shh,-wd/2,-ht/2,wd,ht);x.filter='none';x.globalAlpha=1})};
  if(k==='jf')art(crest,0,0,1024,1024,0,1.36,.33,.33);else art(nums,0,0,1024,1024,0,1.365,.405,.415);
  // sleeve number: centred on the top seam, so each panel carries half of it
  for(const s of[1,-1])for(const[x,hi]of[[C,0],[H,1]])inR(x,k,()=>{M(x);x.beginPath();x.rect(s>0?0:-2,-1,2,4);x.clip();const c=at(.325,.089);x.translate(c[0]*s,c[1]);
    // local axes: down the sleeve = image down; across = away from the seam
    const dn=[D[0]*s,D[1]],ac=[-N[0]*s,-N[1]];/* into this panel */const right=(k==='jf')===(s>0)?1:-1;x.transform(ac[0]*right,ac[1]*right,dn[0],dn[1],0,0);if(hi){x.globalAlpha=.5;x.filter='grayscale(1) brightness(0) invert(.62)'}x.drawImage(nums,1024,0,1024,1024,-.115,-.115,.23,.23);x.filter='none';x.globalAlpha=1})};
 jersey('jf',-1);jersey('jb',1);
 // pro mesh: rows of small holes
 {const c=document.createElement('canvas');c.width=14;c.height=14;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.30)';for(const[a,b]of[[3.5,3.5],[10.5,10.5]]){x.beginPath();x.arc(a,b,1.9,0,7);x.fill()}for(const k of['jf','jb']){inR(C,k,(x,w,h)=>{x.globalAlpha=.20;x.fillStyle=x.createPattern(c,'repeat');x.fillRect(0,0,w,h)});0&&inR(H,k,(x,w,h)=>{x.fillStyle=x.createPattern(c,'repeat');x.fillRect(0,0,w,h)})}}
 // ---- denim
 for(const k of['sf','sb']){const dir=k==='sf'?-1:1,[, ,w,h]=A[k],sx=w/.72,sy=h/.66,M=x=>x.transform(sx*dir,0,0,-sy,w/2,1.18*sy);
  inR(C,k,x=>{x.fillStyle='#5b86b6';x.fillRect(0,0,w,h);M(x);x.lineCap='round';const gl=(cx,cy,rx,ry,c,a)=>{x.save();x.translate(cx,cy);x.scale(rx,ry);const q=x.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c+a+')');q.addColorStop(.55,c+a*.8+')');q.addColorStop(1,c+'0)');x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()};
   for(const s of[1,-1]){gl(s*.165,.80,.10,.24,'rgba(150,186,220,','.85');x.filter='blur(4px)';for(let i=0;i<7;i++){const y=.985-i*.062+rn()*.012,d=.05+rn()*.03;x.strokeStyle=i%2?'rgba(190,216,238,.36)':'rgba(56,90,136,.24)';x.lineWidth=.011+rn()*.008;x.beginPath();x.moveTo(s*(.05+rn()*.03),y-.006);x.quadraticCurveTo(s*.16,y+.014,s*(.22+rn()*.04),y-.004);x.stroke()}x.filter='none'}});
  const st=(x,hi)=>inR(x,k,()=>{M(x);const L=(p,c,w_)=>{x.strokeStyle=c;x.lineWidth=w_;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.stroke()};const A1=hi?'#4a4a4a':'rgba(28,46,78,.85)',T1=hi?'#a8a8a8':'#c99a4e';
   const seam=p=>{L(p,A1,.006);if(!hi)x.setLineDash([.007,.003]);for(const o of[.006,.012])L(p.map(([a,b])=>[a+o*Math.sign(a||1),b]),T1,.0016);x.setLineDash([])};
   for(const s of[1,-1]){const m=p=>p.map(([a,b])=>[a*s,b]);
    if(k==='sb'){const q=m([[.06,1.05],[.19,1.06],[.195,.925],[.128,.895],[.062,.92],[.06,1.05]]);L(q,A1,.006);if(!hi)x.setLineDash([.007,.003]);L(q.map(([a,b])=>[s*.128+(a-s*.128)*.93,.975+(b-.975)*.93]),T1,.0016);x.setLineDash([]);if(hi){x.fillStyle='rgba(255,255,255,.18)';x.beginPath();q.forEach((a,i)=>x[i?'lineTo':'moveTo'](...a));x.fill()}}
    else{seam(m([[.10,1.15],[.13,1.06],[.24,1.02]]))}}
   L([[0,1.2],[0,.90]],A1,.004);if(k==='sf'&&!hi){x.setLineDash([.007,.003]);L([[.03,1.15],[.03,.99],[.0,.955]],T1,.0016);x.setLineDash([])}
   // cut hem: a worn band, then loose threads
   if(!hi){x.fillStyle='rgba(240,246,250,.55)';x.fillRect(-.5,.55,1,.012);for(let i=0;i<520;i++){x.strokeStyle=rn()<.6?'rgba(247,250,252,.9)':'rgba(140,170,200,.9)';x.lineWidth=.0011;const q=-.36+rn()*.72;x.beginPath();x.moveTo(q,.545);x.lineTo(q+(rn()-.5)*.008,.548+rn()*.016);x.stroke()}}else{x.fillStyle='#6a6a6a';x.fillRect(-.5,.572,1,.004)}});st(C,0);st(H,1);
  // twill
  const c=document.createElement('canvas');c.width=c.height=6;const x=c.getContext('2d');x.strokeStyle='rgba(20,40,75,.35)';x.lineWidth=1.6;for(const o of[-6,0,6]){x.beginPath();x.moveTo(o,6);x.lineTo(o+6,0);x.stroke()}inR(C,k,x=>{x.globalAlpha=.12;x.fillStyle=x.createPattern(c,'repeat');x.fillRect(0,0,w,h)})}
 for(const[k,bt]of[['cargo',0],['flap',1]]){inR(C,k,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#6b91ba');q.addColorStop(.5,'#8db0d2');q.addColorStop(1,'#6589b3');x.fillStyle=q;x.fillRect(0,0,w,h);x.strokeStyle='rgba(30,50,80,.6)';x.lineWidth=9;x.strokeRect(0,0,w,h);x.setLineDash([9,4]);x.strokeStyle='#c99a4e';x.lineWidth=2.4;x.strokeRect(14,14,w-28,h-28);x.setLineDash([]);if(!bt){x.fillStyle='rgba(40,66,104,.35)';x.fillRect(w*.44,16,w*.12,h-32);x.strokeStyle='#c99a4e';x.setLineDash([9,4]);x.strokeRect(w*.43,16,w*.14,h-32)}else{for(const u of[.2,.8]){x.fillStyle='#8a6a34';x.beginPath();x.arc(w*u,h*.6,11,0,7);x.fill();x.fillStyle='#e2b868';x.beginPath();x.arc(w*u-1,h*.6-2,8,0,7);x.fill()}}})}
 // ---- knit
 {const[a,bb,w,h]=A.knit,V=[['#17161a','#26242b'],['#a9adb8','#d3d6de'],['#2b2566','#3a3285']];C.drawImage(BEANIE.paint(8,false,V),a,bb);C.drawImage(BEANIE.paint(8,false,V),a+1376,bb);const k=BEANIE.paint(8,true);H.drawImage(k,a,bb);H.drawImage(k,a+1376,bb)}
 // ribbed collar
 inR(C,'rib',(x,w,h)=>{x.fillStyle=S;x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='rgba(110,66,0,.38)';x.fillRect(i,0,3,h)}x.fillStyle=P;x.fillRect(0,0,w,13)});inR(H,'rib',(x,w,h)=>{for(let i=0;i<w;i+=8){const q=x.createLinearGradient(i,0,i+8,0);q.addColorStop(0,'#303030');q.addColorStop(.5,'#e0e0e0');q.addColorStop(1,'#303030');x.fillStyle=q;x.fillRect(i,0,8,h)}});
 // hair strands: four different locks side by side
 inR(C,'hair',(x,w,h)=>{x.fillStyle='#b9b0a8';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){const X=rn()*w,c=rn();x.strokeStyle=c<.5?`rgba(40,26,18,${.15+rn()*.35})`:`rgba(255,236,214,${.1+rn()*.35})`;x.lineWidth=3+rn()*9;x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+(rn()-.5)*14,h*.3,X+(rn()-.5)*18,h*.7,X+(rn()-.5)*20,h);x.stroke()}});
 inR(H,'hair',(x,w,h)=>{for(let i=0;i<60;i++){const X=rn()*w,c=rn()*255|0;x.strokeStyle=`rgba(${c},${c},${c},.5)`;x.lineWidth=6+rn()*9;x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+(rn()-.5)*14,h*.3,X+(rn()-.5)*18,h*.7,X+(rn()-.5)*20,h);x.stroke()}});
 // checks: even squares over the toe and heel
 inR(C,'check',(x,w,h)=>{x.fillStyle='#f0ede4';x.fillRect(0,0,w,h);x.fillStyle='#151416';const nx=14,ny=22;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)if((i+j)&1)x.fillRect(i*w/nx,j*h/ny,w/nx,h/ny);x.globalCompositeOperation='overlay';x.globalAlpha=.12;x.fillStyle=x.createPattern(noise(128,255),'repeat');x.fillRect(0,0,w,h)});
 inR(H,'check',(x,w,h)=>{for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){x.fillStyle=(i+j)/4&1?'#8e8e8e':'#727272';x.fillRect(i,j,4,4)}});
 inR(C,'sock',(x,w,h)=>{x.fillStyle='#f4f1ea';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='rgba(120,112,100,.30)';x.fillRect(i,0,3,h)}x.fillStyle='rgba(120,112,100,.25)';x.fillRect(0,26,w,3)});inR(H,'sock',(x,w,h)=>{for(let i=0;i<w;i+=8){const q=x.createLinearGradient(i,0,i+8,0);q.addColorStop(0,'#404040');q.addColorStop(.5,'#d8d8d8');q.addColorStop(1,'#404040');x.fillStyle=q;x.fillRect(i,0,8,h)}});
 inR(C,'skin',(x,w,h)=>{x.fillStyle='#e0aa82';x.fillRect(0,0,w,h)});inR(C,'steel',(x,w,h)=>{x.fillStyle='#a9afb8';x.fillRect(0,0,w,h)});
 // ---- face, painted from the front: 1024 x 1687 px over .34 x .56 m
 inR(C,'face',(x,w,h)=>{const s=w/.34,X=v=>w/2-v*s,Y=v=>(2.16-v)*s*1;x.fillStyle='#e0aa82';x.fillRect(0,0,w,h);const k=h/.56,Yy=v=>(2.16-v)*k;const gl=(cx,cy,rx,ry,c,a)=>{x.save();x.translate(X(cx),Yy(cy));x.scale(rx*s,ry*k);const q=x.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c+a+')');q.addColorStop(.5,c+a*.55+')');q.addColorStop(1,c+'0)');x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()};
  const ey=eyes[0][1],ex=Math.abs(eyes[0][0]);window.FY={ey,ex};
  for(const q of[1,-1])gl(q*(ex+.022),ey-.062,.040,.030,'rgba(224,112,84,',.34);gl(0,ey-.056,.022,.020,'rgba(222,118,90,',.30);
  const[my,mw]=mouth;x.lineCap='round';x.strokeStyle='#7a3429';x.lineWidth=7;x.beginPath();x.moveTo(X(-mw*.96),Yy(my+.0015));x.quadraticCurveTo(X(0),Yy(my-.0035),X(mw*.96),Yy(my+.0035));x.stroke();x.strokeStyle='rgba(176,92,70,.55)';x.lineWidth=5;x.beginPath();x.moveTo(X(-mw*.4),Yy(my-.0165));x.quadraticCurveTo(X(0),Yy(my-.0195),X(mw*.4),Yy(my-.0165));x.stroke()});
 0&&inR(H,'face',(x,w,h)=>{x.globalAlpha=.10;x.fillStyle=x.createPattern(noise(512,255),'repeat');x.fillRect(0,0,w,h)});
 // ---- eye: brown, lit from above
 inR(C,'eye',(x,w,h)=>{x.fillStyle='#f8f3ea';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,84,76,.35)';x.beginPath();x.ellipse(128,40,140,46,0,0,7);x.fill();const R=46;x.fillStyle='#2b1709';x.beginPath();x.arc(128,128,R,0,7);x.fill();x.fillStyle='#6b3f1d';x.beginPath();x.arc(128,128,R-8,0,7);x.fill();x.fillStyle='#8f5a2a';x.beginPath();x.ellipse(128,146,R-17,17,0,0,7);x.fill();x.fillStyle='#120a06';x.beginPath();x.arc(128,126,21,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(111,110,11,0,7);x.fill()});
 // ---- height -> normal
 const d=H.getImageData(0,0,Z,Z).data,o=H.createImageData(Z,Z),q=o.data,hh=(x,y)=>d[(Math.min(Z-1,Math.max(0,y))*Z+Math.min(Z-1,Math.max(0,x)))*4];for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const a=(hh(x-1,y)-hh(x+1,y))/255*1.6,b_=-(hh(x,y-1)-hh(x,y+1))/255*1.6,l=Math.hypot(a,b_,1),i=(y*Z+x)*4;q[i]=(a/l*.5+.5)*255;q[i+1]=(b_/l*.5+.5)*255;q[i+2]=(1/l*.5+.5)*255;q[i+3]=255}H.putImageData(o,0,0);
 const half=c=>{const t=document.createElement('canvas');t.width=t.height=2048;const x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,2048,2048);return t};return{sizes,c:C.canvas.toDataURL('image/webp',.93),n:H.canvas.toDataURL('image/webp',.93),c2:half(C.canvas).toDataURL('image/webp',.9),n2:half(H.canvas).toDataURL('image/webp',.9)}},{A,eyes,mouth:meta.mouth});console.log(r.sizes);for(const[k,f]of[['c','col4'],['n','nor4'],['c2','col'],['n2','nor']])fs.writeFileSync('/home/claude/hg/out/'+f+'.webp',Buffer.from(r[k].split(',')[1],'base64'));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit()})
