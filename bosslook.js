// ---------- what the eight wave bosses wear ----------
// Same people, same colours, same silhouettes as before, run through one set of cloth, leather, metal, hair and skin finishes (FXGLSL) and dressed with real layers:
// vests, coats, pockets and belts are cut from the body's own shape (`layer`), so they bend with it and never poke through. Looks only: hit boxes and rules never read this.
// Each surface has a number (pid); `paint` finishes it by that number, in the resting body's own metres (vBind).
const FXGLSL=`
float fh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float fn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=i.xy+i.z*vec2(37.,17.),b=a+vec2(37.,17.);
 return mix(mix(mix(fh(a),fh(a+vec2(1,0)),f.x),mix(fh(a+vec2(0,1)),fh(a+vec2(1,1)),f.x),f.y),mix(mix(fh(b),fh(b+vec2(1,0)),f.x),mix(fh(b+vec2(0,1)),fh(b+vec2(1,1)),f.x),f.y),f.z);}
float fNear(float s){return 1.-smoothstep(.35,1.1,length(fwidth(vBind))*s);} // 1 close up, 0 once a pattern s times a metre would shimmer
float fLine(float d,float w){return 1.-smoothstep(w*.7,w*1.3+fwidth(d),abs(d));}
float fDash(float d,float w,float u){return fLine(d,w)*mix(.7,step(.3,fract(u)),fNear(260.));}
vec3 fDenim(vec3 b,vec3 wash,float an,float lx,float y,float k){vec3 p=vBind;float n=fNear(900.),yarn=fh(vec2(floor(an*60.),3.)),cl=fn3(p*19.)*2.-1.;b*=1.+n*(.1*sin(an*150.+y*1000.)+.14*(yarn-.5));b*=1.+.13*cl;
 b=mix(b,wash,clamp(k*exp(-pow(lx/.075,2.)-pow((y-.72)/.17,2.))*(.8+.3*cl)+.22*k*exp(-pow(lx/.06,2.)-pow((y-.5)/.07,2.)),0.,1.));
 float wh=smoothstep(.5,1.,sin(y*76.+lx*30.+sin(lx*40.)*.6))*smoothstep(.13,.04,abs(y-.9))*step(p.z,-.02);b=mix(b,wash,wh*.32*k);
 float hc=smoothstep(.55,1.,sin(y*92.+sin(an*2.)*1.6))*smoothstep(.12,.04,abs(y-.5));return mix(b,wash,hc*.22*k);}
vec3 fSeam(vec3 b,vec3 th,float lx,float y){float z=abs(vBind.z);if(lx>.03){b*=1.-.22*(1.-smoothstep(.006,.012,z))*(.7+.3*sin(y*190.));b=mix(b,th,.75*fDash(z-.0135,.0016,y*62.));}return b;}
vec3 fPocket(vec3 b,vec3 th,vec2 q,vec2 h){float x=max(abs(q.x)-h.x,max(q.y-h.y,-q.y-h.y-.3*(h.x-abs(q.x))));if(abs(x-.004)<.0035)b*=.6;b=mix(b,th,.8*fDash(x+.003,.0015,(q.x+q.y)*70.));b=mix(b,th,.6*fDash(x+.0095,.0014,(q.x+q.y)*70.));return b;}
vec3 fHide(vec3 b,float wear){vec3 p=vBind;float n=fNear(420.),g=fn3(p*230.),c=fn3(p*26.),f=fn3(p*vec3(9.,30.,9.));b*=.95+.18*(c-.5)+n*.34*(g-.5);b*=1.-.14*smoothstep(.62,.7,f)*smoothstep(.8,.7,f);return mix(b,b*1.6+.05,wear*smoothstep(.6,.86,c));}
vec3 fWool(vec3 b,float s){vec3 p=vBind;float n=fNear(s*2.2),c=fn3(p*13.);b*=.9+.2*c;return b*(1.+n*(.34*(fn3(p*s)-.5)+.1*sin(p.y*s*2.+p.x*s*2.)));}
vec3 fKnit(vec3 b,float an,float y,float k){float n=fNear(k*7.),u=an*k*.16,v=y*k,c=abs(fract(u)-.5)*2.,s=abs(fract(v+c*.55)-.5)*2.;return b*mix(1.,.62+.5*smoothstep(.05,.7,s)*smoothstep(.02,.3,1.-c)+.16*c,n);}
vec3 fMetal(vec3 b,float sh){vec3 v=normalize(vViewPosition),r=reflect(-v,normalize(vNormal));float t=smoothstep(-.25,.25,r.y),k=smoothstep(.3,.62,r.y)*smoothstep(1.,.72,r.y),d=smoothstep(.5,.7,abs(r.x))*smoothstep(.95,.8,abs(r.x));return b*(.42+.62*t+.35*d)+sh*k*(b*.6+.4);}
vec3 fHair(vec3 b,float a,float y,float f){float n=fNear(230.),w=a*f+sin(y*22.+a*3.)*1.2,s=sin(w)*.5+sin(w*2.7+1.)*.3+sin(w*6.1)*.2;b*=1.+mix(.18,.42,n)*s;return b+b*.7*exp(-pow((fract(y*4.2+.05*sin(a*7.))-.5)/.12,2.))*(.3+.7*smoothstep(0.,.8,s))*.4;}
vec3 fSkin(vec3 b,float age){vec3 p=vBind;float n=fNear(330.),m=fn3(p*21.);b*=1.+.09*(m-.5)+n*.09*(fn3(p*170.)-.5);b.r*=1.+.05*smoothstep(.55,.8,fn3(p*11.+4.));return b*(1.-age*.1*smoothstep(.6,.75,fn3(p*vec3(30.,90.,30.))));}
// the face, in the resting body: eyes at 1.917. blush, stubble (0 to 1, and its colour), lines
vec3 fFace(vec3 b,float blush,float stub,vec3 sc,float lines){vec2 p=vec2(abs(vBind.x),vBind.y);float f=step(vBind.z,-.02);
 b=mix(b,b*vec3(1.05,.72,.66),f*blush*exp(-dot((p-vec2(.07,1.873))/vec2(.03,.02),(p-vec2(.07,1.873))/vec2(.03,.02))));b=mix(b,b*vec3(1.06,.74,.68),f*blush*.7*exp(-dot(vec2(p.x/.016,(p.y-1.883)/.012),vec2(p.x/.016,(p.y-1.883)/.012))));
 b*=1.-f*.26*exp(-dot((p-vec2(.054,1.893))/vec2(.03,.0065),(p-vec2(.054,1.893))/vec2(.03,.0065)))*(.4+lines);
 if(lines>0.){float nl=abs(p.x-.03-(1.885-p.y)*.55);b*=1.-f*lines*.17*(1.-smoothstep(.0005,.006,nl))*step(1.83,p.y)*step(p.y,1.885);float fr=abs(fract((p.y-1.985)*62.+sin(vBind.x*40.)*.12)-.5);b*=1.-f*lines*.2*smoothstep(.12,.02,fr)*step(1.985,p.y)*step(p.y,2.035)*step(p.x,.07);float cr=abs(fract(atan(p.y-1.915,p.x-.084)*2.6)-.5);b*=1.-f*lines*.2*smoothstep(.13,.03,cr)*smoothstep(.009,.004,abs(length(p-vec2(.084,1.915))-.012));}
 float jaw=smoothstep(1.905,1.865,p.y-.5*max(0.,p.x-.07))*(1.-.9*exp(-pow(p.x/.034,2.)-pow((p.y-1.853)/.008,2.)));b=mix(b,sc,f*stub*jaw*(.55+.45*mix(.6,step(.42,fh(floor(vBind.xy*620.))),fNear(500.))));
 return b;}
`;
const BLOOK=(()=>{const{ball,box,cone,lathe,ring,limb}=CHARS.kit,{drape,glasses,ID,J}=BODY,{oval:O,block:B,cone:C,join:U}=BODY.sdf,all=6.2832,hyp=Math.hypot,mx=Math.max,mn=Math.min;
 const BLK=0x17151a,WHITE=0xd9d5cc,GOLD=0xe2b23a,GREY=0x9a9894,RED=0xb02c24;
 const T=(pid,...L)=>L.flat(4).map(p=>({...p,pid})); // give pieces a surface number
 const cyl=(c,r0,r1,h,x,y,z,sq=1,rot)=>lathe(c,[[.001,-h/2],[r0,-h/2],[r1,h/2],[.001,h/2]],x,y,z,sq,rot);
 const tor=(c,r,t,x,y,z,rot=[0,0,0],n=14)=>({c,at:[x,y,z],rot,size:r,line:false,geo:q=>new THREE.TorusGeometry(r,t,q>8?8:5,q>8?n+4:n-4)});
 const hd=p=>({...p,on:'head'}),ch=p=>({...p,on:'chest'}),hp=p=>({...p,on:'hips'});
 const tube=(c,pts,r)=>pts.slice(1).map((p,i)=>limb(c,pts[i],p,r,r));
 const band=(a,b)=>Math.abs(a)-b,rnd2=(x,y,w,h,r=.012)=>{const qx=Math.abs(x)-w+r,qy=Math.abs(y)-h+r;return hyp(mx(qx,0),mx(qy,0))+mn(mx(qx,qy),0)-r};
 // clothes cut from the body: everything within `t` metres of surface `of`, where `region` is negative
 const layer=(skin,of,t,region,c,pid,lo,hi,o={})=>{const q=skin.find(s=>s.pid===of);skin.push({f:(x,y,z)=>mx(q.f(x,y,z)-(typeof t==='function'?t(x,y,z):t),region(x,y,z)),lo,hi,s:o.s||.0165,bones:o.bones||q.bones,soft:q.soft,c,pid,split:o.split,worn:o.worn===undefined?of===1?'body':'':o.worn,line:o.line})};
 const armhole=(x,y,z,k=1)=>1-hyp((Math.abs(x)-.31)/(.092*k),(y-1.55)/(.16*k),z/.2);
 const vestOf=(skin,c,pid,o={})=>layer(skin,1,o.t||.014,(x,y,z)=>{const a=Math.abs(x),g=(o.open===undefined?.055:o.open)+mx(0,y-1.42)*.1+mx(0,1.25-y)*(o.flare===undefined?.12:o.flare),n=z<.02?g-a:-1;return mx(n,(o.hem||1.09)-(z<0?.16*mx(0,.12-a):0)-y,y-1.665+a*.05,armhole(x,y,z)*.07,a-.3)},c,pid,[-.34,(o.hem||1.09)-.04,-.34],[.34,1.72,.34]);
 const beltOf=(skin,y,h,t,c,pid,tilt=0)=>{const a=skin.find(s=>s.pid===1),q=skin.find(s=>s.pid===6),r=(x,z)=>.0;skin.push({f:(x,Y,z)=>mx(mn(a.f(x,Y,z),q?q.f(x,Y,z):9)-t,band(Y-y-tilt*x,h),Math.abs(x)-.4),lo:[-.36,y-.1,-.36],hi:[.36,y+.1,.36],s:.0145,bones:['hips','spine'],soft:.05,c,pid,worn:'body'})};
 // a pocket standing off the cloth: centre, half width, half height, front (-1) or back (1)
 const pocket=(skin,of,x0,y0,w,h,t,c,pid,sg=-1,o={})=>layer(skin,of,(x,y)=>t+(o.flap&&y>y0+h*.42?.006:0),(x,y,z)=>mx(rnd2(x-x0,y-y0,w,h),-z*sg+.02),c,pid,[x0-w-.03,y0-h-.03,sg<0?-.36:0],[x0+w+.03,y0+h+.03,sg<0?0:.36],{s:.0135,...o});
 // a pocket on the outside of a leg: centre height, half depth (front to back), half height
 const cargo=(skin,s,y0,w,h,t,c,pid)=>layer(skin,6,(x,y)=>t+(y>y0+h*.45?.006:0),(x,y,z)=>mx(rnd2(z,y-y0,w,h),.09-s*x),c,pid,[s>0?.08:-.34,y0-h-.03,-w-.03],[s>0?.34:-.08,y0+h+.03,w+.03],{s:.0135});
 // a picture pressed onto the cloth: canvas drawn once, laid over the triangles of the given surfaces in a window, front (-1) or back (1)
 const press=(pids,x0,x1,y0,y1,sg)=>geo=>{const P=geo.attributes.position,N=geo.attributes.normal,A=geo.attributes.aux,ix=geo.index.array,o={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]};
  for(let t=0;t<ix.length;t+=3){const q=[ix[t],ix[t+1],ix[t+2]];if(!q.every(i=>pids.includes(Math.round(A.getZ(i)*32))&&N.getZ(i)*sg>.12&&P.getZ(i)*sg>0))continue;const X=q.map(i=>P.getX(i)),Y=q.map(i=>P.getY(i));if(mx(...X)<x0||mn(...X)>x1||mx(...Y)<y0||mn(...Y)>y1)continue;
   for(const i of q){for(let k=0;k<3;k++){o.position.push(P.array[i*3+k]+N.array[i*3+k]*.0035);o.normal.push(N.array[i*3+k])}const u=(P.getX(i)-x0)/(x1-x0);o.uv.push(sg>0?1-(1-u):1-u,(P.getY(i)-y0)/(y1-y0));for(let k=0;k<4;k++){o.skinIndex.push(geo.attributes.skinIndex.array[i*4+k]);o.skinWeight.push(geo.attributes.skinWeight.array[i*4+k])}}}
  const g=new THREE.BufferGeometry();for(const k in o)g.setAttribute(k,k==='skinIndex'?new THREE.Uint8BufferAttribute(o[k],4):new THREE.Float32BufferAttribute(o[k],k==='uv'?2:k==='skinWeight'?4:3));return g};
 const pic=(w,h,draw)=>{let m=null;return()=>{if(m)return m;const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return m=new THREE.MeshPhongMaterial({map:t,transparent:true,depthWrite:false,skinning:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,emissive:0x161412,shininess:6,specular:0x0a0808})}};
 // where on the body each surface is measured from
 const HEADER=`//FX
 vec3 b=diffuseColor.rgb;float Y=vBind.y,AX=abs(vBind.x),SX=sign(vBind.x),FR=step(vBind.z,0.),CX=Y>.56?mix(.135,.098,clamp((Y-.56)/.47,0.,1.)):.139,LX=AX-CX,AN=atan(LX,vBind.z),BA=atan(vBind.x,-vBind.z),AT=(AX-.245)*.62-(Y-1.61)*.785,AP=atan(vBind.z,(AX-.245)*.785+(Y-1.61)*.62);
 bool SL=AX>.27&&Y>1.04&&AT>.02;`;
 const FOOT=`if(!gl_FrontFacing)b*=.4;diffuseColor.rgb=b;`;
 // shoes: welt, laces, heel and toe seams
 const SHOE=(lace,extra='')=>`else if(pid==8.0){float X=vBind.x-SX*.14;b=fHide(b,.35);if(vBind.z<-.03&&Y>.12){float ln=(Y-.13)/.026,fr=fract(ln);if(abs(X)<.03)b*=.72;if(abs(X)<.026&&min(abs(X-(fr-.5)*.04),abs(X+(fr-.5)*.04))<.0034&&ln>0.)b=${lace};}
  b=mix(b,b*1.7+.05,.6*fDash(Y-.066,.0016,(vBind.x+vBind.z)*80.));b=mix(b,b*.5,fLine(vBind.z+.135+.4*(Y-.1),.0022)*step(Y,.13));if(vBind.z>.05)b=mix(b,b*.55,fLine(vBind.z-.06,.002));${extra}}
 else if(pid==9.0){b*=.8+.3*step(.4,fract(vBind.z*46.));if(Y>.036)b*=1.15;}`;
 const freed=g=>{g.type='BufferGeometry';g.parameters=undefined;g.computeVertexNormals();return g}; // reshaped by hand: the fitter must not swap it for a plain box
 const HAND=`else if(pid==4.0){b=fSkin(b,.2);}`;
 const LK=[];
 // ----- things with weight: a string of points (in the resting body's metres), each a bone of its own. Hair, beards, thongs of leather, the point of a hat -----
 const HY=1.14+BODY.HEAD_DROP,up=(...P)=>P.map(([x,y,z])=>[x,y+HY,z]); // head pieces are written from the neck up
 // n points evenly along a line of corners
 const evenly=(P,n)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));return Array.from({length:n},(_,k)=>{const d=L[L.length-1]*k/(n-1);let i=1;while(i<P.length-1&&d>L[i])i++;const t=mn(1,mx(0,(d-L[i-1])/(L[i]-L[i-1]||1)));return P[i-1].map((v,q)=>v+(P[i][q]-v)*t)})};
 // o: n points, far = how far it may swing (share of its length), k stiffness, damp, g weight, fr and gf how quickly it stirs, a how much, ph its own beat, face = the way out it may never swing back through, w = the bones it hangs from (the head if left out)
 let beat=0;const rope=(P,o={})=>{const pts=evenly(P,o.n||4),l=P.slice(1).reduce((a,p,i)=>a+hyp(p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2]),0);return{strip:[pts[0][0],pts[0][2]],pts,ys:pts.map(p=>p[1]),ring:true,reach:l*(o.far||.5),w:o.w,pad:o.pad,free:o.free,lock:{k:o.k||85,damp:o.damp||3.4,g:o.g===undefined?16:o.g,fr:o.fr||7.4,a:o.a||.45,gf:o.gf||1.5,ph:o.ph===undefined?beat+=1.7:o.ph,skull:o.skull,face:o.face}}};
 const SKULL=[0,1.95+BODY.HEAD_DROP,.012,.13,.17,.14];
 // a tapering lock along those corners: radii at even steps, `flat` squashes it front to back
 const strand=(c,P,rad,o={})=>{const net=o.net||rope(P,o),flat=o.flat||1,C=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)));return{c,at:[0,-1.14,0],on:'hips',size:mx(o.size||0,rad[0]*2,.13),far:o.keep,line:o.line,net,geo:n=>{const M=n>9?(o.m||9):n>5?5:3,S=n>9?(o.s||8):n>5?5:4,pos=[],idx=[],X=new THREE.Vector3(),Y=new THREE.Vector3(),D=new THREE.Vector3();
   for(let i=0;i<=M;i++){const t=i/M,p=C.getPoint(t),q=t*(rad.length-1),k=mn(rad.length-2,q|0),r=(rad[k]+(rad[k+1]-rad[k])*(q-k))*(o.wave?1+o.wave*Math.sin(t*15+P[0][0]*40):1);C.getTangent(t,D).normalize();X.set(1,0,0).addScaledVector(D,-D.x);if(X.lengthSq()<.02)X.set(0,0,1);X.normalize();Y.crossVectors(D,X);for(let e=0;e<S;e++){const a=e/S*all;pos.push(p.x+X.x*Math.cos(a)*r+Y.x*Math.sin(a)*r*flat,p.y+X.y*Math.cos(a)*r+Y.y*Math.sin(a)*r*flat,p.z+X.z*Math.cos(a)*r+Y.z*Math.sin(a)*r*flat)}}
   for(let i=0;i<M;i++)for(let e=0;e<S;e++){const a=i*S+e,b=i*S+(e+1)%S;idx.push(a,b,b+S,a,b+S,a+S)}for(const[o_,sg]of[[0,-1],[M*S,1]]){const p=C.getPoint(sg<0?0:1);C.getTangent(sg<0?0:1,D);const r=rad[sg<0?0:rad.length-1]*.6;pos.push(p.x+D.x*r*sg,p.y+D.y*r*sg,p.z+D.z*r*sg);const m=pos.length/3-1;for(let e=0;e<S;e++)sg<0?idx.push(m,o_+(e+1)%S,o_+e):idx.push(m,o_+e,o_+(e+1)%S)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const N=g.attributes.normal,p=C.getPoint(.5);const q=(M>>1)*S*3,dt=(pos[q]-p.x)*N.array[q]+(pos[q+1]-p.y)*N.array[q+1]+(pos[q+2]-p.z)*N.array[q+2];if(dt<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.setIndex(idx);for(let i=0;i<N.array.length;i++)N.array[i]*=-1}return g}}};
 const hang=(p,net,whole)=>({...p,net,whole,drop:undefined}); // a ready piece that rides such a string

 // ===== Cowboy "Johnny": felt hat with a rolled brim, paisley bandana, tooled vest, western shirt, long fringed chaps that drape over the boots, silver conchos, rounds round the back of the belt =====
 const SAD=0x68402a,SILVER=0xc4c8cf,CHAP=(()=>{const smooth=BODY.smooth,R=[[.1,.12,.136],[.2,.11,.124],[.34,.102,.11],[.46,.106,.114],[.58,.11,.114],[.74,.124,.127],[.9,.133,.137],[1.09,.13,.142]],OW=[[.785,-.02],[.83,.05],[.88,.095],[.95,.124],[1.03,.137],[1.2,.137]],BK=[[.8,-.02],[.85,.05],[.93,.09],[1.05,.1],[1.2,.1]],YS=[.74,.55,.34,.145],HEM=.135;
  const at=(T,y,k)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i],t=smooth((y-a[0])/(b[0]-a[0]));return a[k]+(b[k]-a[k])*t},cx=y=>.1+mx(0,mn(1,(1.03-y)/.47))*.037;
  // thigh, shin and a little of the foot carry it; the net below the knee does the swinging
  const w=s=>(x,y,z)=>{const S=s>0?'R':'L',h=smooth((y-.88)/.16),k=smooth((.72-y)/.32),q=smooth((.2-y)/.15)*.25;return[[ID.hips,h],[ID['thigh'+S],(1-h)*(1-k)],[ID['shin'+S],(1-h)*k*(1-q)],[ID['foot'+S],(1-h)*k*q]].filter(v=>v[1]>.004)};
  const leg=(S,s)=>{const p=S.find(q=>q.pid===6).f;S.push({f:(x,y,z)=>{const X=s*x-cx(y),W=at(R,y,1),D=at(R,y,2),q=hyp(X/W,z/D),r=hyp(X,z),a=Math.atan2(X,z),lo=smooth((.62-y)/.14);
    const fold=lo*(.0065*Math.sin(y*58+Math.sin(a+s)*1.7+s)+.0045*Math.sin(y*31+a*2+s*2))+.004*Math.sin(a*3+y*7+s);const g=mn(r*(1-1/(q||1e-6))-fold,y>.3?p(x,y,z)-.013:9);
    return mx(g,(z<.015?at(OW,y,1):at(BK,y,1))-s*x,.007-s*x,y-1.085,HEM-.05-y)},lo:[s>0?0:-.31,HEM-.05,-.2],hi:[s>0?.31:0,1.11,.2],s:.0172,bones:['thigh'+(s>0?'R':'L')],w:w(s),c:SAD,pid:11,trim:[(x,y)=>y<HEM?[0,y-HEM,0]:null],
    nets:[{skirt:true,cols:7,ys:YS,w:w(s),pad:.018,soft:[95,30],damp:3.6,fall:.55,reach:.13,round_:.085,ring:(u,r)=>{const a=u*all,y=YS[r];return[s*cx(y)+Math.sin(a)*at(R,y,1),y,Math.cos(a)*at(R,y,2)]},round:(x,y,z)=>{const v=Math.atan2(x-s*cx(y),z)/all;return v<0?v+1:v},down:(x,y)=>{if(y>=YS[0])return 0;let i=1;while(i<3&&y<YS[i])i++;return i-1+(YS[i-1]-y)/(YS[i-1]-YS[i])}}]})};
  // the fringe: layers of long thongs down the outside seam, each bunch on its own string
  const fringe=s=>[[1.0,.31],[.89,.31],[.78,.31],[.66,.31],[.54,.31],[.42,.28]].slice(s>0?2:0).flatMap(([y,l],k)=>{const X=s*(cx(y)+at(R,y,1)-.004),v=w(s)(X,y,0),n_=rope([[X,y,0],[X+s*.045,y-l*.45,0],[X+s*.05,y-l,0]],{n:3,far:.62,k:34+(k%3)*7,damp:2+.2*(k%2),g:19,w:()=>v,pad:.03});
    return[-2,-1,0,1,2].map(i=>{const z=i*.0165+(k%2?.006:-.004),L=l*(1-.09*((i*i+k)%3));return strand([0x68402a,0x7a4d33,0x5a3421][(i+k+9)%3],[[X,y+.004,z],[X+s*(.043+.006*(i&1)),y-L*.45,z*1.2],[X+s*(.05+.012*(i&1)),y-L,z*1.5]],[.0125,.0125,.011,.004],{net:n_,m:5,s:4,flat:.45,line:false,size:.14})})});
  return{leg,fringe,cx,at,R}})();
 LK[0]={skin:0xc68a66,sleeve:0xd8cdb4,base:{top:0xd8cdb4,pants:0x35405c,shoe:0x5a3418,boot:.36,iris:0x3a2a18,brow:0x4a2c18,scowl:.2},
  cut:S=>{vestOf(S,0x6a3a1c,10,{open:.07,hem:1.15});
   for(const s of[-1,1]){pocket(S,1,s*.155,1.3,.05,.032,.022,0x5a3016,10);CHAP.leg(S,s)}
   {const q=S.find(k=>k.pid===1),f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),1.068-y)} // shirt tucked in
   beltOf(S,1.085,.025,.03,SAD,16);
   // the tabs that carry the lower conchos
   for(const s of[-1,1])layer(S,6,.036,(x,y,z)=>mx(rnd2(x-s*.118,y-1.02,.029,.075,.026),z+.02),SAD,16,[s*.118-.05,.92,-.36],[s*.118+.05,1.12,0],{s:.0125,worn:'body',bones:['hips']});
   // holster, on the right hip
   S.push({f:(x,y,z)=>{const u=.9-y,w=.05-.016*mn(1,mx(0,u/.2));return hyp(mx(Math.abs(x-.256-u*.05)-.02,0),mx(Math.abs(z-.01)-w,0),mx(Math.abs(u-.03)-.13,0))-.012},lo:[.18,.72,-.09],hi:[.34,1.04,.11],s:.0145,bones:['thighR'],c:0x4a2814,pid:10});
   // bandana: rolled round the neck, then a kerchief that hangs in cowl folds over the chest and swings
   S.push({f:(x,y,z)=>{const a=Math.atan2(x,z),q=hyp(x,(z-.0)*1.02)-.118-.007*Math.sin(a*4.+1),v=y-1.725+.02*Math.cos(a);return hyp(q,v*.8)-.036-.005*Math.sin(v*120+a*5)},lo:[-.18,1.65,-.18],hi:[.18,1.8,.18],s:.0135,bones:['neck','chest'],soft:.03,c:RED,pid:12});
   {const Y=[1.7,1.6,1.5,1.4],half=y=>.02+.135*mx(0,(y-1.4)/.3),q=S.find(k=>k.pid===1).f,front=(x,y)=>{let z=-.12;while(q(x,y,z)<.032&&z>-.4)z-=.006;return z},wc=[[ID.chest,.85],[ID.neck,.15]];
    layer(S,1,(x,y)=>.034+.011*Math.sin((y+x*x*3.4)*78)*mn(1,(1.72-y)/.08)+.05*mx(0,(1.7-y)/.3)*(1-Math.abs(x)/.16),(x,y,z)=>mx(Math.abs(x)-half(y),z+.02,1.4-y,y-1.715,-.05+.07*mn(1,mx(0,(1.71-y)/.15))+.012*mx(0,(1.55-y)/.15)-q(x,y,z)),RED,12,[-.18,1.37,-.4],[.18,1.74,0],{s:.0125,bones:['chest']});
    const K=S[S.length-1],pts=Y.flatMap(y=>[-1,0,1].map(c=>[c*half(y)*.8,y,front(c*half(y)*.8,y)]));K.w=()=>wc;K.nets=[{strip:[0,-.2],cols:3,pts,ys:Y,ring:true,w:()=>wc,reach:.17,down:(x,y)=>(1.7-y)/.1,round:(x,y)=>mx(0,mn(1,x/(half(y)*1.6)+.5))*.6667,lock:{k:48,damp:2.6,g:12,fr:6.5,a:.6,gf:1.6,ph:1,face:[0,0,-1,.004]}}]}},
  body:()=>[...CHAP.fringe(1).map(p=>({...p,pid:21})),...CHAP.fringe(-1).map(p=>({...p,pid:21})),
   T(14,[-.1,.1].map(x=>ball(GOLD,.017,.017,.011,x,.17,-.19)),
    // rounds in loops round the back of the belt
    ...[1.75,2.05,2.35,2.65,2.95,3.25,3.55,3.85,4.15,4.45].map(a=>{const s=Math.sin(a),k=-Math.cos(a);return hp({...cyl(GOLD,.011,.0095,.062,s*.226,-.055,k*.186),size:.08,line:false})})),
   // a square silver buckle and four engraved conchos
   T(20,hp(box(SILVER,.092,.013,.016,0,-.022,-.2)),hp(box(SILVER,.092,.013,.016,0,-.084,-.2)),hp(box(SILVER,.013,.07,.016,-.042,-.053,-.2)),hp(box(SILVER,.013,.07,.016,.042,-.053,-.2)),hp(box(SILVER,.046,.008,.014,.018,-.053,-.203))),
   T(20,...[-1,1].flatMap(s=>[[1.083,-.188],[.978,-.185]].map(([y,z])=>hp({...lathe(SILVER,[[.001,-.008],[.031,-.008],[.032,-.001],[.026,.006],[.012,.011],[.001,.013]],s*.118,y-1.14,z,1,[-Math.PI/2+.12,0,s*.3]),size:.1,far:true})))),
   T(17,ball(0xb9b2a4,.034,.036,.012,-.155,.34,-.24)), // tin star
   T(18,...[-1,1].map(s=>limb(0x4a2c18,[s*.008,.783,-.16],[s*.075,.752,-.128],.016,.008)).map(hd)), // moustache
   T(18,hd(ball(0x4a2c18,.146,.12,.12,0,.845,.045)),...[-1,1].map(s=>hd(ball(0x4a2c18,.03,.07,.05,s*.13,.85,.01)))),
   // the hat: brim rolled up at the sides, a pinched crown, a braided band
   T(13,hd({c:0x7a4a24,at:[0,.945,.005],size:1,geo:n=>{const g=new THREE.LatheGeometry([[.12,-.012],[.2,-.014],[.3,-.006],[.335,.004],[.338,.013],[.3,.008],[.2,.004],[.12,.008]].map(p=>new THREE.Vector2(...p)),n>7?30:16),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,a.getY(i)+1.05*x*x*Math.min(1,Math.abs(x)/.2)-.42*z*z);a.setX(i,x*.94);a.setZ(i,z*1.08)}g.computeVertexNormals();return g}}),
    hd({c:0x7a4a24,at:[0,1.03,.012],size:1,geo:n=>{const g=new THREE.LatheGeometry([[.168,-.09],[.166,-.03],[.156,.04],[.142,.085],[.1,.105],[.04,.1],[.001,.092]].map(p=>new THREE.Vector2(...p)),n>7?26:14),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.max(0,(y+.02)/.12);a.setY(i,y-.045*Math.exp(-x*x/.0016)*t);const f=z<0?Math.exp(-Math.pow((Math.abs(x)-.085)/.04,2))*t:0;a.setZ(i,z*(1.05-.16*f))}g.computeVertexNormals();return g}})),
   T(19,hd({...tor(0x2a160c,.166,.014,0,.965,.012,[Math.PI/2,0,0],22),scale:[1,1.05,1.5]})),T(14,hd(ball(GOLD,.022,.022,.01,0,.968,-.178)))],
  // jeans and boot shafts lie under the leather, however it swings
  more:{tuck:'pid==6.0||(pid==8.0&&position.y>.17)?.05:0.0'},
  thigh:()=>[],
  shin:()=>T(14,tor(GOLD,.034,.0065,0,-.48,.15,[0,Math.PI/2,0]),[0,1,2,3,4,5].map(i=>({...cone(GOLD,.009,.026,0,-.48+Math.sin(i*1.047)*.042,.15+Math.cos(i*1.047)*.042,[Math.PI/2-i*1.047,0,0]),far:false}))),
  paint:`if(pid==1.0){if(SL){float s=fract(AP*3.2);b=fWool(b,200.);b=mix(b,vec3(.62,.13,.1),.85*step(s,.2)*step(AT,.57));if(AT>.575){b=vec3(.62,.13,.1);b=mix(b,vec3(.95,.9,.8),fDash(AT-.585,.0018,AP*9.));if(length(vec2(fract(AT*22.)-.5,(AP+1.2)*1.4))<.26)b=fMetal(vec3(.95,.92,.86),.8);}if(AT<.1)b=mix(b,vec3(.95,.9,.8),fDash(AT-.09,.002,AP*9.));}
   else{b=fWool(b,200.);b=mix(b,vec3(.62,.13,.1),.85*step(fract(vBind.x*23.+.5),.24));float pk=abs(vBind.x);if(FR>.5&&pk<.017){b=vec3(.8,.75,.64);b=mix(b,vec3(.5,.12,.1),fLine(pk-.0145,.0014));if(length(vec2(vBind.x,(fract(Y*13.)-.5)/13.))<.0088)b=fMetal(vec3(.95,.92,.86),.9);}}}
  else if(pid==10.0){b=fHide(b,.5);float g=.07+max(0.,Y-1.42)*.1+max(0.,1.25-Y)*.12;float e=vBind.z<.02?AX-g:1.;vec3 th=vec3(.86,.62,.32);b=mix(b,th,.8*fDash(e-.012,.0018,Y*60.));b=mix(b,th,.6*fDash(e-.02,.0016,Y*60.+.5));
   if(vBind.z>.05&&Y>1.0){float q=Y-1.45+.16*AX-.6*AX*AX;b=mix(b,th,.8*fDash(q,.002,vBind.x*60.));b=mix(b,b*.6,fLine(q+.008,.003));vec2 w=vec2(AX,Y-1.31);float sc=sin(length(w-vec2(.045,.0))*150.)*smoothstep(.1,.02,length(w));b*=1.+.3*sc;}
   else if(FR>.5&&Y>1.33&&Y<1.6){vec2 w=vec2(AX-.16,Y-1.47);float r=length(w),a=atan(w.y,w.x);b*=1.-.4*fLine(r-.028-.014*cos(a*5.),.0025)*step(r,.05);}}
  else if(pid==11.0){float c=fn3(vBind*vec3(7.,5.,7.));b=fHide(b,.18);b*=.9+.22*c;b=mix(b,b*vec3(1.1,1.07,1.05),.6*exp(-pow(LX/.07,2.)-pow((Y-.72)/.2,2.))*FR);b*=1.-.16*smoothstep(.62,.7,fn3(vBind*vec3(12.,46.,12.)))*step(Y,.62);
   float z=abs(vBind.z);if(LX>.06){b*=1.-.3*(1.-smoothstep(.02,.034,z));b=mix(b,vec3(.86,.6,.34),.6*fDash(z-.04,.0015,Y*60.));}b=mix(b,vec3(.86,.6,.34),.7*fDash(Y-.155,.0016,AN*16.));if(!gl_FrontFacing)b*=.8;}
  else if(pid==21.0){b=fHide(b,.2);b*=.72+.45*smoothstep(.0,.3,fract(Y*3.));}
  else if(pid==20.0){b=fMetal(b,1.);if(AX>.07){vec2 q=vec2(AX-.118,Y-(Y>1.03?1.083:.978));float d=length(q),a=atan(q.y,q.x);b*=1.-.42*step(.0125,d)*step(d,.0255)*step(.55,abs(sin(a*7.)));b*=1.-.5*(fLine(d-.0118,.0014)+fLine(d-.0268,.0014));}}
  else if(pid==6.0){vec3 th=vec3(.78,.55,.26);b=fDenim(b,vec3(.42,.52,.66),AN,LX,Y,.8);b=fSeam(b,th,LX,Y);if(AX<.004&&Y>.84)b*=.6;if(vBind.z>.06)b=fPocket(b,th,vec2(LX,Y-.92),vec2(.055,.055));}
  else if(pid==8.0){b=fHide(b,.45);float X=vBind.x-SX*.14;vec3 th=vec3(.95,.72,.36);if(Y>.14){float f=abs(X)-.02-.022*abs(sin((Y-.13)*34.))*smoothstep(.36,.2,Y);b=mix(b,th,.85*fDash(f,.0019,Y*70.));b=mix(b,vec3(.62,.13,.1),.7*fDash(f-.009,.0018,Y*70.));}else{b=mix(b,b*.55,fLine(vBind.z+.12+.5*abs(X),.0025));b=mix(b,th,.6*fDash(Y-.066,.0015,(vBind.x+vBind.z)*80.));}}
  else if(pid==9.0){b*=.85;}
  else if(pid==12.0){vec2 q=vec2(BA*3.4,Y*22.);vec2 g=fract(q)-.5;float r=length(g),c=fh(floor(q));if(Y>1.66||AX<.2){b=fWool(b,180.);float t=length(g-vec2(.1*cos(c*6.),.1*sin(c*6.)));b=mix(b,vec3(.96,.9,.8),.85*(1.-smoothstep(.02,.05,abs(t-.2)))*step(.25,c));if(r<.09)b=vec3(.96,.9,.8);}}
  else if(pid==13.0){b=fWool(b,240.);b*=1.-.3*smoothstep(1.985,1.955,Y)*step(length(vBind.xz),.2);float R=length(vBind.xz*vec2(1.06,.93));if(R>.3)b=mix(b,vec3(.85,.6,.34),.7*fDash(R-.322,.0022,atan(vBind.x,vBind.z)*24.));if(fn3(vBind*26.)>.74)b*=.82;}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==16.0){b=fHide(b,.2);b*=.92;vec3 th=vec3(.86,.6,.34);b=mix(b,th,.65*fDash(abs(Y-1.085)-.019,.0014,BA*16.)*step(1.06,Y));if(vBind.z>.0&&Y>1.05)b*=.75+.35*step(.32,fract(BA*3.18+.1));}
  else if(pid==17.0){vec2 q=vec2(vBind.x+.155,Y-1.48);float a=atan(q.x,q.y),r=length(q),st=r-.0215-.011*cos(a*5.);b=fMetal(b,.7);if(st>0.)b*=.42;}
  else if(pid==18.0){b=fHair(b,vBind.x*7.+vBind.z*5.,Y,20.);}
  else if(pid==19.0){b=vec3(.62,.13,.1);b=mix(b,vec3(.92,.72,.36),step(.5,fract(atan(vBind.x,vBind.z)*7.+Y*30.)));}
  else if(pid==5.0){b=fSkin(b,.5);b=fFace(b,.7,.42,vec3(.3,.19,.13),.7);}
  ${HAND}`};

 // ===== Officer Doug: wool tunic with a double front, brass buttons, rank braid, radio, duty belt, checkered helmet band, polished boots =====
 LK[1]={skin:0xc99271,sleeve:0x1e2c52,base:{top:0x1e2c52,pants:0x18213e,shoe:0x0e0d10,boot:.3,belly:1.22,waist:1.1,wide:1.1,arm:1.1,jaw:1.1,neck:1.15,brow:0x3a2416,scowl:.3},
  cut:S=>{layer(S,1,.013,(x,y,z)=>mx(Math.abs(x)-.085-.075*mx(0,mn(1,(y-1.2)/.34)),z+.03,1.12-y,y-1.62),0x1a274a,11,[-.22,1.08,-.4],[.22,1.66,0]);
   layer(S,1,.02,(x,y,z)=>mx(band(y-1.655,.026),-1),0x16203e,11,[-.2,1.6,-.24],[.2,1.71,.24],{s:.014});
   for(const s of[-1,1]){pocket(S,1,s*.2,1.45,.045,.045,.02,0x1a274a,16,-1,{flap:1});pocket(S,1,s*.205,1.19,.05,.05,.02,0x1a274a,16,-1,{flap:1});cargo(S,s,.74,.055,.07,.02,0x141c36,16)}
   beltOf(S,1.09,.034,.026,BLK,15);layer(S,2-1,.018,(x,y,z)=>{const t=(Math.abs(x)-.245)*.62-(y-1.61)*.785;return mx(band(t-.61,.045),.3-Math.abs(x))},0x16203e,17,[-.76,1.0,-.12],[.76,1.26,.12],{s:.0145,worn:''});
   // cross strap from the shoulder to the belt
   layer(S,1,.029,(x,y,z)=>mx(band((x+(y-1.36)*.55*(z<0?1:1)),.022),1.1-y,y-1.67),BLK,15,[-.3,1.07,-.4],[.3,1.7,.34],{s:.0145})},
  body:()=>[T(14,...[1.18,1.27,1.36,1.45,1.54].flatMap((y,i)=>[-1,1].map(s=>ball(GOLD,.0155,.0155,.012,s*(.045+.055*mx(0,mn(1,(y-1.2)/.34))),y-1.14,-.27))),box(GOLD,.09,.066,.02,0,-.05,-.27),
     [-1,1].flatMap(s=>[ball(GOLD,.011,.011,.01,s*.2,.335,-.27),ball(GOLD,.011,.011,.01,s*.205,.075,-.27)]),
     // epaulettes: braid board and fringe
     ...[-1,1].flatMap(s=>[{...box(GOLD,.13,.02,.105,s*.225,.575,0,[0,0,s*-.32]),drop:.006},...[-2,-1,0,1,2].map(i=>({...limb(GOLD,[s*.292,.55,i*.022],[s*.3,.505,i*.024],.008,.008),on:s>0?'clavR':'clavL',line:false}))])),
   // shield badge
   T(23,{...lathe(GOLD,[[.001,-.008],[.05,-.008],[.05,.004],[.03,.012],[.001,.014]],-.155,.4,-.27,1,[-Math.PI/2,0,0]),scale:[.85,1,1.12]}),
   // shoulder radio and its curly lead
   T(18,ch(box(BLK,.05,.085,.035,.155,.5,-.235,[-.25,0,0])),ch(cyl(BLK,.007,.005,.09,.172,.575,-.215))),T(18,...Array.from({length:9},(_,i)=>ch(ball(BLK,.012,.012,.012,.17+.045*Math.sin(i*.35),.44-i*.045,-.262+.004*i+(i>5?.012:0))))),
   // pouches, cuffs, torch on the belt
   T(15,hp(box(BLK,.075,.1,.05,-.17,-.055,-.205)),hp(box(BLK,.075,.1,.05,.17,-.055,-.205)),hp(box(BLK,.06,.17,.085,.285,-.1,0)),hp(box(BLK,.1,.075,.05,0,-.05,.235))),T(19,hp(cyl(BLK,.02,.02,.17,-.285,-.09,.02)),hp(cyl(GREY,.026,.026,.04,-.285,0,.02)),...[-1,1].map(s=>hp(tor(GREY,.032,.006,s*.03-.12,-.1,.235,[0,0,0])))),
   T(13,hd(ball(0x3a2416,.146,.12,.12,0,.845,.045)),...[-1,1].map(s=>hd(ball(0x3a2416,.03,.075,.05,s*.13,.85,.01))),
     // the moustache: two heavy waxed wings
     ...[-1,1].flatMap(s=>[limb(0x3a2416,[s*.005,.782,-.166],[s*.07,.758,-.15],.026,.023),limb(0x3a2416,[s*.066,.762,-.15],[s*.108,.705,-.118],.024,.012)]).map(hd)),
   // helmet: seamed felt, checked band, star plate, chin strap
   T(20,hd({...cyl(0x14203c,.198,.186,.022,0,.915,.0),scale:[1,1,1.1]}),hd(ball(0x14203c,.166,.205,.176,0,.955,.004))),T(21,hd({...cyl(WHITE,.174,.172,.036,0,.948,.003),scale:[1,1,1.05]})),
   T(22,hd({c:GOLD,at:[0,1.035,-.165],rot:[-.25,0,0],size:.12,geo:()=>{const s=new THREE.Shape();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?.032:.058;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r*1.1)}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelThickness:.004,bevelSize:.003,bevelSegments:1}).rotateY(Math.PI)}})),T(14,hd(ball(GOLD,.02,.034,.02,0,1.175,.004)),hd(cyl(GOLD,.032,.024,.018,0,1.148,.004)),hd(tor(GOLD,.175,.005,0,.929,.003,[Math.PI/2,0,0],22))),
   T(15,...[-1,1].flatMap(s=>tube(BLK,[[s*.15,.92,-.05],[s*.128,.8,-.085],[s*.07,.705,-.13]],.0065).map(hd)),...tube(BLK,[[-.07,.705,-.13],[0,.69,-.145],[.07,.705,-.13]],.0065).map(hd))],
  thigh:()=>[],shin:o=>T(19,box(GREY,.03,.018,.02,o*.075,-.23,-.03)),
  paint:`vec3 GD=vec3(.92,.68,.2);if(pid==1.0){b=fWool(b,230.);if(SL){if(AT>.44&&AT<.565){float r=abs(fract((AT-.44)/.031)-.5);if(r<.23&&AT<.533)b=fMetal(GD*(.75+.25*step(.5,fract(AP*7.+AT*60.))),.5);}vec2 q=vec2(AT-.17,AP*.09+.06*0.);if(vBind.x<0.&&length(vec2(q.x/.05,AP/.62))<1.){float r=length(vec2(q.x/.05,AP/.62));b=r>.84?GD:r>.72?vec3(.1,.13,.26):vec3(.72,.12,.12);if(r<.6&&(abs(q.x)<.007||abs(AP)<.09))b=GD;}}
    else{b=mix(b,b*.55,fLine(AX-.2,.002)*step(Y,1.5)*(1.-FR));b=mix(b,b*.55,fLine(vBind.x,.0022)*(1.-FR));if(FR<.5)b=mix(b,b*.55,fLine(Y-1.52+.3*AX*AX,.0022));}}
  else if(pid==11.0||pid==16.0||pid==17.0){b=fWool(b,230.);if(pid<11.5&&Y<1.62){float e=AX-.085-.075*clamp((Y-1.2)/.34,0.,1.);b=mix(b,vec3(.75,.16,.14),fLine(e+.0035,.003));b=mix(b,b*.5,fLine(e+.012,.002));}else if(pid<11.5){b=mix(b,GD,fLine(abs(Y-1.655)-.018,.0028)*step(AX,.2));}
   else if(pid>16.5){b=vec3(.55,.1,.1);if(abs(AT-.6)<.02)b=fMetal(GD*(.75+.25*step(.5,fract(AP*7.+AT*60.))),.5);}else b=mix(b,b*1.9+.03,.6*fDash(fract(Y*0.)+AX-.2,.0*AX,Y));}
  else if(pid==6.0){b=fWool(b,230.);float z=abs(vBind.z);if(LX>.02&&z<.017){b=vec3(.64,.67,.74);b*=.88+.16*sin(Y*420.)*fNear(420.);}else if(LX>.02&&z<.022)b=vec3(.72,.14,.13);if(FR>.5)b*=1.+.3*fLine(LX,.003)*step(Y,.93);if(AX<.004&&Y>.84)b*=.6;}
  else if(pid==8.0){float X=vBind.x-SX*.14;b=fHide(b,.0);b=fMetal(b+.03,.55);if(vBind.z<-.02&&Y>.12){float ln=(Y-.125)/.026,fr=fract(ln);if(abs(X)<.026&&min(abs(X-(fr-.5)*.044),abs(X+(fr-.5)*.044))<.0036)b=vec3(.2,.2,.23);}b=mix(b,b*.3,fLine(vBind.z+.13+.5*abs(X),.0025)*step(Y,.13));b=mix(b,vec3(.35,.34,.36),.7*fDash(Y-.064,.0015,(vBind.x+vBind.z)*80.));}
  else if(pid==9.0){b*=.6+.5*step(.4,fract(vBind.z*46.));}
  else if(pid==13.0){b=fHair(b,vBind.x*7.+vBind.z*5.,Y,18.);}
  else if(pid==14.0){b=fMetal(b,1.);if(Y>1.68&&Y<1.76&&AX>.12)b*=.75+.35*step(.5,fract(vBind.z*46.+AX*30.));}
  else if(pid==15.0){b=fHide(b,.12);b=mix(b,vec3(.42,.41,.43),.55*fDash(abs(Y-1.09)-.027,.0014,BA*17.)*step(AX,.33)*step(Y,1.13));}
  else if(pid==23.0){b=fMetal(b,1.);}
  else if(pid==18.0){b*=1.+.6*step(.5,fract(Y*70.))*step(1.6,Y)*step(Y,1.66);if(Y>1.665&&Y<1.675&&vBind.z<-.2)b=vec3(.9,.12,.08);}
  else if(pid==19.0){b=fMetal(b,.8);}
  else if(pid==20.0){b=fWool(b,210.);float a=atan(vBind.x,vBind.z);b=mix(b,b*.45,fLine(sin(a*2.)*length(vBind.xz),.0035)*step(2.03,Y));}
  else if(pid==21.0){float a=atan(vBind.x,vBind.z)*7.64;float c=mod(floor(a)+floor((Y-2.015)/.0121),2.);b=mix(vec3(.12,.16,.32),vec3(.92,.9,.86),c);}
  else if(pid==22.0){b=fMetal(b,1.);if(length(vec2(vBind.x,Y-2.12))<.018)b=vec3(.62,.1,.1);}
  else if(pid==5.0){b=fSkin(b,.5);b=fFace(b,1.,.3,vec3(.3,.2,.16),.7);}
  ${HAND}`.replace(/else b=mix\(b,b\*1\.9\+\.03,[^;]*;/,`else{vec2 c=Y>1.32?vec2(.2,1.45):Y>1.0?vec2(.205,1.19):vec2(0.);if(Y>1.){vec2 q=vec2(AX,Y)-c;b=mix(b,b*.45,fLine(q.y-.022-.18*abs(q.x),.003));b=mix(b,b*1.9+.04,.6*fDash(max(abs(q.x)-.038,abs(q.y)-.04),.0014,(q.x+q.y)*70.));}else{vec2 q=vec2(vBind.z,Y-.74);b=mix(b,b*.4,fLine(q.y-.034,.003));b=mix(b,b*1.9+.04,.6*fDash(max(abs(q.x)-.046,abs(q.y)-.062),.0014,(q.x+q.y)*70.));}}`)};

 // ===== Granny Phylis: rose-print dress, crocheted shawl with a scalloped edge, lace collar, pearls, cameo, knitting needles in the bun, rolled stockings =====
 LK[2]={skin:0xd8a88c,sleeve:0x7a3f94,base:{top:0x7a3f94,pants:0xc59a84,shoe:0x3a2630,boot:.2,pants_top:.76,belly:1.32,waist:1.22,arm:.98,chest:1.25,brow:0x8a8884,eyes:true,scowl:.12,mouth:0x9a3a48,nose:1.1},
  cut:S=>{// shawl: over the shoulders, longest down the back, tied at the front
   layer(S,1,.021,(x,y,z)=>{const q=Math.abs(x),e=(z>.0?1.27+q*.62:1.405+.05*Math.cos(q*9))+.013*Math.abs(Math.sin((q+z*.6)*38));return mx((e-y)*.8,y-1.76,q-.4,z<.03?(.05+mx(0,1.6-y)*.42-q)*.8:-1)},0xb291cf,10,[-.46,1.24,-.4],[.46,1.74,.36],{s:.0165,worn:'body'});
   layer(S,1,.02,(x,y,z)=>mx(1.655+.012*Math.sin(Math.atan2(x,z)*12)-y,y-1.79,hyp(x,z*1.05)-.188),0xefe6f2,11,[-.2,1.6,-.24],[.2,1.8,.22],{s:.0135,bones:['chest','neck']});
   beltOf(S,1.115,.022,.018,0x5a2c70,15);
   for(const s of['R','L']){const q=S.find(k=>k.pid===8),X=s==='R'?.14:-.14;S.push({f:(x,y,z)=>hyp(hyp(x-X*.985,z+.002)-.083,(y-.44)*.9)-.0135,lo:[X-.12,.4,-.13],hi:[X+.12,.48,.13],s:.0125,bones:['shin'+s],c:0xb98a78,pid:12})}},
  body:()=>[T(16,drape(0x7a3f94,[[.03,0,1],[-.04,0,1],[-.13,.27,.88],[-.3,.325,.88],[-.5,.375,.88]],0,all,{skirt:true,fold:7,gap:.007,cols:40,net:[10,[-.1,-.23,-.37,-.51]]})),T(17,drape(0xe8dcef,[[-.45,.372,.88],[-.525,.392,.88]],0,all,{skirt:true,fold:7,cols:48,on:0})),
   // pearls, two rows, and a cameo
   T(18,...[[.105,.505,11],[.14,.44,15]].flatMap(([r,y,n])=>Array.from({length:n},(_,i)=>{const a=-1.25+2.5*i/(n-1);return ch(ball(0xf2ebe2,.0115,.0115,.0115,Math.sin(a)*r,y+.075*(1-Math.cos(a))*1.35,-.262+.05*Math.abs(a)*Math.abs(a)*.55))}))),
   T(14,ch({...ball(GOLD,.036,.044,.016,0,.545,-.232)})),T(19,ch(ball(0xc4707a,.026,.034,.012,0,.545,-.244))),
   T(18,...[.2,.3].map(y=>ball(WHITE,.02,.02,.016,0,y,-.27))),
   // hair: swept back in waves to a bun on top, held by two needles
   T(13,hd(ball(GREY,.172,.138,.172,0,.9,.04)),hd(ball(GREY,.098,.088,.098,0,1.03,.08)),...[-1,1].map(s=>hd(ball(GREY,.066,.1,.07,s*.13,.83,.05))),...Array.from({length:7},(_,i)=>hd(tor(0x8a8884,.066,.013,0,1.0+i*.0001,.08,[Math.PI/2,0,0],16))).slice(0,1),...[-1,1].map(s=>({...hd(limb(0xa9a7a1,[s*.02,.972,-.1],[s*.122,.905,-.066],.028,.022)),line:false}))),
   T(20,...[[1,0xd4588a],[-1,0x3fa9b8]].flatMap(([s,c])=>[hd(limb(0xe8d9b0,[s*-.13,1.0,.09],[s*.15,1.13,.03],.007,.005)),hd(ball(c,.017,.017,.017,s*.155,1.133,.029))])),
   // pearl earrings
   T(18,...[-1,1].map(s=>hd(ball(0xf2ebe2,.013,.013,.013,s*.15,.775,.0)))),T(14,...glasses(0xc8a040,.037)),
   T(14,...[-1,1].flatMap(s=>Array.from({length:6},(_,i)=>hd(ball(GOLD,.005,.005,.005,s*(.152+.004*Math.sin(i)),.83-i*.018,.03+i*.012)))))],
  thigh:()=>[],shin:()=>[],
  paint:`vec3 RS=vec3(.86,.34,.5),LF=vec3(.3,.55,.42);
  if(pid==1.0||pid==16.0){b=fWool(b,220.);float ha=pid>15.5||!SL?BA:AP;vec2 q=vec2(ha*(pid>15.5?2.9:2.2),(SL?AT:Y)*9.);q.x+=.5*mod(floor(q.y),2.);vec2 c=floor(q),g=fract(q)-.5;float r0=fh(c);vec2 o=vec2(fh(c+3.)-.5,fh(c+7.)-.5)*.3;vec2 p=g-o;float r=length(p),a=atan(p.y,p.x)+r0*6.;
    vec3 rc=mix(RS,vec3(.95,.8,.55),step(.62,r0));if(r0>.2){vec2 l=vec2(abs(p.x)-.23,p.y+.1);float lf=length(vec2(l.x+l.y*.4,l.y)/vec2(.11,.06));if(lf<1.)b=mix(LF,LF*1.4,step(abs(l.y+l.x*.2),.012));float R=.2+.022*sin(a*5.);if(r<R){float sp=sin(r*52.-a*1.);b=rc*(.78+.3*smoothstep(-.3,.6,sp)-.18*smoothstep(.12,.0,r));}else if(r<R+.018)b*=.55;}else{if(r<.05)b=vec3(.93,.86,.96);}
    if(pid<1.5){if(SL&&AT>.6){b=vec3(.93,.88,.95)*(.8+.25*step(.3,length(fract(vec2(AP*5.,AT*42.))-.5)));}else if(!SL&&FR>.5&&AX<.02){b*=.7;}if(SL)b*=1.-.25*fLine(AT-.6,.003);}}
  else if(pid==17.0||pid==11.0){float y=pid<11.5?(1.79-Y):(Y-.615);vec2 g=vec2(BA*6.,y*34.);float r=length(fract(g)-.5);b*=mix(1.,.62+.45*smoothstep(.2,.34,r),fNear(300.));if(pid>16.5)b*=1.-.4*fLine(Y-.685,.003);}
  else if(pid==10.0){float a=atan(vBind.x,vBind.z);vec2 g=vec2(a*7.,Y*34.);g.x+=.5*mod(floor(g.y),2.);vec2 h=fract(g)-.5;float r=length(h);float n=fNear(190.);b*=mix(.95,.55+.6*smoothstep(.46,.3,r)*smoothstep(.08,.2,r),n);b=mix(b,vec3(.6,.38,.72),step(.72,fract(Y*8.5+.0))*.55);}
  else if(pid==6.0||pid==7.0){b=fSkin(b,.4);b=mix(b,vec3(.72,.52,.42),.55);b*=1.+.1*sin(AN*120.)*fNear(700.);if(vBind.z>.02)b*=1.-.3*fLine(LX,.0022);b*=1.-.12*smoothstep(.3,.8,sin(Y*60.+LX*20.));}
  else if(pid==12.0){b=fKnit(b,AN,Y,60.);}
  ${SHOE('vec3(.75,.6,.68)')}
  else if(pid==13.0){float a=Y>2.03?atan(vBind.x,vBind.z-.08)*1.+Y*9.:vBind.x*9.;b=fHair(b,a,Y+vBind.z*.6,16.);b*=1.08;}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==15.0){b=fHide(b,.2);}
  else if(pid==18.0){vec3 v=normalize(vViewPosition);float f=dot(v,normalize(vNormal));b*=.72+.4*f;b+=vec3(.12,.05,.1)*(1.-f);}
  else if(pid==19.0){vec2 q=vec2(vBind.x,Y-1.69);b=length((q-vec2(-.002,.004))/vec2(.011,.016))<1.?vec3(.97,.92,.86):b*.85;}
  else if(pid==20.0){b*=.85+.2*step(.5,fract(Y*60.));}
  else if(pid==5.0){b=fSkin(b,1.);b=fFace(b,1.4,0.,vec3(0.),1.5);}
  ${HAND}`};

 // ===== Niner: battered leather cut with a skull on the back, club patches, studs, ink up both arms, wallet chain, buckled boots =====
 const skull=pic(512,512,(x)=>{const t=Math.PI*2,f=(c,g)=>{x.fillStyle=c;x.beginPath();g();x.fill()},cx=256;
  // flames behind, skull, crossed pistons, rockers
  for(let i=0;i<17;i++){const a=-Math.PI*(.06+.88*i/16),r=150+(i%3)*34;f(i%2?'#e8842a':'#c8321e',()=>{x.moveTo(cx+Math.cos(a-.15)*90,250+Math.sin(a-.15)*90);x.quadraticCurveTo(cx+Math.cos(a+.06)*r*.8,250+Math.sin(a+.06)*r*.8,cx+Math.cos(a)*r,250+Math.sin(a)*r);x.quadraticCurveTo(cx+Math.cos(a-.1)*r*.7,250+Math.sin(a-.1)*r*.7,cx+Math.cos(a+.15)*90,250+Math.sin(a+.15)*90)})}
  x.lineCap='round';for(const s of[-1,1]){x.strokeStyle='#17110e';x.lineWidth=46;x.beginPath();x.moveTo(cx-s*130,350);x.lineTo(cx+s*130,190);x.stroke();x.strokeStyle='#b9b4a8';x.lineWidth=32;x.stroke();for(const k of[-1,1]){f('#d9d4c6',()=>{x.arc(cx+s*k*134,270-k*82,25,0,t)});f('#17110e',()=>{x.arc(cx+s*k*134,270-k*82,10,0,t)})}}
  f('#17110e',()=>{x.ellipse(cx,232,100,96,0,0,t)});f('#e9e2d0',()=>{x.ellipse(cx,230,90,86,0,0,t)});f('#17110e',()=>{x.roundRect(cx-62,276,124,74,18)});f('#e9e2d0',()=>{x.roundRect(cx-53,270,106,70,14)});
  for(const s of[-1,1]){f('#17110e',()=>{x.ellipse(cx+s*37,240,25,28,s*.25,0,t)});f('#e23a22',()=>{x.arc(cx+s*35,243,8,0,t)})}f('#17110e',()=>{x.moveTo(cx,262);x.lineTo(cx-14,290);x.lineTo(cx+14,290)});x.strokeStyle='#17110e';x.lineWidth=5;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(cx+i*15,304);x.lineTo(cx+i*15,338);x.stroke()}x.beginPath();x.moveTo(cx-52,320);x.lineTo(cx+52,320);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(cx+30,160);x.lineTo(cx+14,186);x.lineTo(cx+28,196);x.lineTo(cx+18,214);x.stroke();
  // rockers: lettering on a curve
  const arc=(s,y,r,up)=>{const w=up?2.0:1.7;x.strokeStyle='#17110e';x.lineCap='butt';x.lineWidth=66;x.beginPath();up?x.arc(cx,y,r,-Math.PI/2-w/2,-Math.PI/2+w/2):x.arc(cx,y,r,Math.PI/2-w/2,Math.PI/2+w/2);x.stroke();x.strokeStyle='#e9e2d0';x.lineWidth=56;x.stroke();x.strokeStyle='#a8261c';x.lineWidth=48;x.stroke();x.fillStyle='#f3ead6';x.font="900 42px 'Black Ops One',Impact,sans-serif";x.textAlign='center';x.textBaseline='middle';const n=s.length;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(w*.82/n);x.save();x.translate(cx,y);x.rotate(up?a:-a);x.translate(0,up?-r:r);x.fillText(s[i],0,0);x.restore()}};
  arc('NINER',300,232,true);arc('LAST WAVE',210,232,false)});
 LK[3]={skin:0xb97e5c,sleeve:0xb97e5c,base:{top:0x2a2826,sleeve:0,pants:0x2f3a52,shoe:0x15110f,boot:.34,belly:1.14,wide:1.06,arm:1.16,jaw:1.08,neck:1.15,brow:0x4a2c18,scowl:.34},
  cut:S=>{vestOf(S,0x1c1310,10,{open:.075,hem:1.1,t:.019});for(const s of[-1,1]){pocket(S,1,s*.17,1.28,.055,.045,.028,0x1c1310,10,-1,{flap:1});
     // lapel
     layer(S,1,.03,(x,y,z)=>mx(.07+mx(0,y-1.42)*.1-s*x,s*x-.075-.1*mx(0,mn(1,(y-1.36)/.24)),1.36-y,y-1.65,z+.02),0x241814,11,[s>0?.04:-.24,1.33,-.4],[s>0?.24:-.04,1.68,0],{s:.0145});cargo(S,s,.7,.05,.06,.013,0x26304a,12)}
   beltOf(S,1.09,.026,.022,0x15100e,15);
   for(const[s,k]of[['R',1],['L',-1]]){const X=k*.14;S.push({f:(x,y,z)=>hyp(mx(Math.abs(hyp(x-X,z)-.092)-.006,0),mx(Math.abs(y-.29-.06*z)-.014,0))-.004,lo:[X-.13,.24,-.13],hi:[X+.13,.34,.13],s:.0135,bones:['shin'+s],c:0x15100e,pid:15});
     // studded wristband
     const e=J['farm'+s],h=J['hand'+s],l=hyp(h[0]-e[0],h[1]-e[1]),d=[(h[0]-e[0])/l,(h[1]-e[1])/l];S.push({f:(x,y,z)=>{const px=x-e[0],py=y-e[1],t=px*d[0]+py*d[1],r=hyp(px-d[0]*t,py-d[1]*t,z);return mx(Math.abs(r-.05)-.011,band(t-l*.86,.036))},lo:[mn(e[0],h[0])-.08,h[1]-.06,-.08],hi:[mx(e[0],h[0])+.08,h[1]+.14,.08],s:.012,bones:['farm'+s],c:0x15100e,pid:15})}},
  body:()=>[T(14,box(GREY,.09,.064,.02,0,-.05,-.215),...[-1,1].flatMap(s=>[0,1,2,3].map(i=>ball(GREY,.011,.011,.011,s*(.155+.012*i),.49-i*.035,-.262+i*.004))),...[-2.6,-2.1,-1.6,-1.1,-.6,.6,1.1,1.6,2.1,2.6].map(a=>hp(ball(GREY,.012,.012,.012,Math.sin(a)*.215,-.05,-Math.cos(a)*.17)))),
   T(18,box(WHITE,.095,.04,.012,-.16,.395,-.265)),T(19,box(RED,.075,.05,.012,.165,.395,-.265)),T(20,ch(ball(GOLD,.024,.024,.01,.155,.33,-.262))),
   // beard: a full wedge that hangs in locks, the middle one braided through a steel ring; the moustache over it; long hair down the back. Every lock swings by itself
   ...(()=>{const H=0x4a2c18,mid=rope(up([0,.7,-.1],[0,.6,-.135],[0,.48,-.172]),{n:4,far:.42,k:70,damp:3,g:18,face:[0,0,-1,.012]});return[
     T(13,...[ball(H,.128,.1,.088,0,.735,-.07),ball(H,.086,.075,.066,0,.68,-.088),...[-1,1].map(s=>limb(0x5a3820,[s*.006,.782,-.16],[s*.085,.748,-.13],.02,.012)),...[-1,1].map(s=>ball(H,.034,.085,.06,s*.128,.8,-.02)),ball(H,.158,.12,.14,0,.84,.08)].map(hd)),
     T(13,strand(H,up([0,.7,-.1],[0,.6,-.135],[0,.48,-.172]),[.056,.05,.036,.03,.014],{net:mid,m:11,wave:.06}),
       ...[-1,1].flatMap(s=>[strand(0x553319,up([s*.045,.71,-.095],[s*.05,.62,-.128],[s*.042,.53,-.155]),[.05,.045,.03,.01],{n:3,far:.4,k:90,damp:3.6,g:16,face:[0,0,-1,.012]}),strand(H,up([s*.092,.74,-.065],[s*.096,.655,-.092],[s*.085,.585,-.118]),[.044,.04,.026,.008],{n:3,far:.38,k:105,damp:4,g:15,face:[0,0,-1,.012]})]),
       ...[-3,-2,-1,0,1,2,3].map(i=>{const q=Math.abs(i);return strand(i&1?0x553319:H,up([i*.043,.87,.1],[i*.05,.7,.15+.006*(3-q)],[i*.053,.49+.035*q,.168+.01*(3-q)]),[.044,.047,.038,.03,.011],{n:4,far:.5,k:72+8*q,damp:3+.25*q,g:18-q,skull:SKULL})})),
     T(14,hang(hd(tor(GREY,.036,.009,0,.545,-.153,[1.2,0,0],10)),mid,true))]})(),
   // trucker cap: panels, mesh back, curved bill with stitching
   T(16,hd({c:RED,at:[0,.925,.006],size:1,geo:n=>{const g=new THREE.SphereGeometry(1,n>7?26:14,n>7?12:7,0,all,0,1.72);g.scale(.163,.128,.172);return g}})),
   T(17,hd({c:RED,at:[0,.918,-.135],size:.3,geo:n=>{const g=new THREE.BoxGeometry(.25,.013,.17,n>7?12:6,1,n>7?6:3),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=(.085-z)/.17;a.setX(i,x*(1-.42*k*k));a.setY(i,a.getY(i)-1.9*x*x-.012*k*k);a.setZ(i,z-(k>.7?-3.6*x*x*(k-.7):0))}return freed(g)}})),T(17,hd(ball(RED,.015,.01,.015,0,1.052,.006)))],
  thigh:()=>[],shin:o=>T(14,box(GREY,.05,.036,.014,0,-.262,-.105),box(GREY,.036,.03,.014,o*.05,-.41,-.075)),
  more:{decal:press([10],-.19,.19,1.2,1.58,1),decalMat:skull,chain:{a:[.155,1.045,-.135],b:[.15,1.03,.135],cx:y=>.098+.037*mx(0,mn(1,(1.03-y)/.47)),leg:[[.3,.088,.092],[.45,.09,.094],[.56,.098,.1],[.7,.122,.112],[.85,.124,.124],[1.02,.132,.134]]}},
  paint:`if(pid==1.0){b=fKnit(b*1.15,BA,Y,90.);}
  else if(pid==10.0||pid==11.0){b=fHide(b*1.25,.55);float g=.075+max(0.,Y-1.42)*.1+max(0.,1.25-Y)*.12,e=vBind.z<.02?AX-g:1.;vec3 th=vec3(.42,.34,.28);if(pid<10.5){b=mix(b,th,.7*fDash(e-.012,.0016,Y*60.));b=mix(b,th,.7*fDash(Y-1.115+(FR)*.16*max(0.,.12-AX),.0016,vBind.x*60.));b=mix(b,b*.35,fLine(vBind.z-.0,.0025)*step(.2,AX));vec2 q=vec2(AX-.17,Y-1.28);if(FR>.5&&abs(q.x)<.055&&abs(q.y)<.045){b=mix(b,vec3(.62,.6,.57),fLine(q.y-.02,.0035)*step(.4,fract(q.x*150.)));}}else b=mix(b,th,.6*fDash(AX-.075-.1*clamp((Y-1.36)/.24,0.,1.)+.012,.0015,Y*60.));}
  else if(pid==3.0){b=fSkin(b,.4);float n=0.;
    // left arm: flames climbing from the wrist; right arm: tribal bands. Old ink, gone green
    if(vBind.x<0.){float w=AP*2.;float fl=.2+.13*abs(sin(w*1.5+1.))+.07*sin(w*4.+2.);n=smoothstep(.006,-.006,fl-AT)*(1.-.8*smoothstep(.01,.0,fl+.05+.04*sin(w*3.)-AT)*smoothstep(-.2,-.0,fl-AT-.04));n*=step(AT,.62);n=max(n*.95,fLine(fl-AT,.004));float sk=length(vec2(AP-1.3+3.1416*0.,(AT-.1)*9.));if(sk<.45)n=max(n,step(.28,sk)*.9);}
    else{float z=AT*17.+.6*abs(fract(AP*1.6)-.5)*2.;float k=abs(fract(z)-.5);n=step(k,.2)*step(.16,AT)*step(AT,.33);n=max(n,step(abs(fract(AT*13.+.55*sin(AP*3.))-.5),.17)*step(.4,AT)*step(AT,.58));n=max(n,fLine(AT-.15,.005)+fLine(AT-.345,.004));}
    b=mix(b,vec3(.1,.17,.17),.8*clamp(n,0.,1.)*(.82+.25*fn3(vBind*90.)));if(vBind.x<0.&&n<.3&&AT>.33&&AT<.6)b=mix(b,vec3(.68,.24,.13),.45);}
  else if(pid==6.0||pid==12.0){vec3 th=vec3(.68,.5,.27);b=fDenim(b*1.1,vec3(.5,.58,.7),AN,LX,Y,.95);b=fSeam(b,th,LX,Y);if(AX<.004&&Y>.84)b*=.6;if(vBind.z>.06)b=fPocket(b,th,vec2(LX,Y-.92),vec2(.055,.055));if(pid>11.5)b=mix(b,b*.45,fLine(Y-.728,.003));
    // blown-out knee, held by a few white threads
    if(vBind.x>0.&&FR>.5){vec2 q=vec2(LX/.05,(Y-.56)/.045);float r=length(q)+.25*(fn3(vBind*70.)-.5);if(r<1.){b=mix(vec3(.62,.4,.29),vec3(.75,.78,.82),step(.62,fract(Y*95.))*.8);}else if(r<1.3)b=mix(b,vec3(.74,.8,.88),.7);}}
  else if(pid==8.0){b=fHide(b*1.5,.7);b=mix(b,b*.5,fLine(vBind.z+.13,.0025)*step(Y,.13));b=mix(b,vec3(.4,.36,.32),.6*fDash(Y-.066,.0015,(vBind.x+vBind.z)*80.));if(Y>.31)b*=.7;}
  else if(pid==9.0){b*=.7+.5*step(.4,fract(vBind.z*40.));}
  else if(pid==13.0){float a=vBind.z<0.&&AX<.05&&Y<1.72?sin(Y*75.)*1.4:vBind.x*9.;b=fHair(b,a,Y,16.);}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==15.0){b=fHide(b*1.3,.4);if(AX>.4){float s=length(vec2(fract(AP*2.4)-.5,(AT-.625)*32.));if(s<.3)b=fMetal(vec3(.7,.69,.67),1.);}}
  else if(pid==16.0){float a=atan(vBind.x,-vBind.z);b=vBind.z>.03?b*(.55+.5*step(.3,length(fract(vec2(a*14.,Y*90.))-.5))):fWool(b,230.);b=mix(b,b*.5,fLine(sin(a*3.)*length(vBind.xz),.0032));b=mix(b,vec3(.95,.8,.7),.5*fDash(abs(sin(a*3.)*length(vBind.xz))-.011,.0014,Y*80.));if(vBind.z<-.1&&abs(vBind.x)<.05&&abs(Y-2.055)<.026){b=vec3(.93,.9,.82);if(max(abs(vBind.x)-.042,abs(Y-2.055)-.018)<0.){b=vec3(.13,.1,.1);float w=abs(vBind.x);if(abs(Y-2.055+w*.35-.004)<.005)b=vec3(.93,.72,.25);}}}
  else if(pid==17.0){b=fWool(b,230.);b=mix(b,b*.55,.8*fLine(fract((vBind.z+.4*vBind.x*vBind.x)*55.)-.5,.09)*step(vBind.z,-.14));}
  else if(pid==18.0){vec2 q=vec2(vBind.x+.16,Y-1.535);if(max(abs(q.x)-.043,abs(q.y)-.0155)>0.)b=vec3(.65,.12,.1);else if(abs(q.y)<.008&&abs(q.x)<.036&&fract(q.x*72.)<.6)b=vec3(.1);}
  else if(pid==19.0){vec2 q=vec2(vBind.x-.165,Y-1.535);b=abs(q.y)<.006||abs(q.x)<.006?vec3(.92,.88,.8):b;if(max(abs(q.x)-.033,abs(q.y)-.02)>0.)b=vec3(.92,.88,.8);}
  else if(pid==20.0){b=fMetal(b,1.);}
  else if(pid==5.0){b=fSkin(b,.7);b=fFace(b,.9,.4,vec3(.3,.19,.12),.9);}
  ${HAND}`};

 // ===== Eugene: checked shirt, argyle sweater vest, striped tie, pens in the pocket, tape on his glasses, sharply pressed khakis, over-stuffed pack with badges =====
 LK[4]={skin:0xe0b295,sleeve:0xdfe4e6,base:{top:0xdfe4e6,sleeve:.62,pants:0x6b5a3c,shoe:0x4a2c1a,sole:0xd8cfb8,boot:.2,shoeK:1.1,shoeL:1.34,wide:.8,waist:.82,belly:.84,arm:.74,leg:.74,neck:.84,jaw:.92,nose:1.25,brow:0x8a4a22,scowl:-.12,glove:null},
  cut:S=>{layer(S,1,.014,(x,y,z)=>mx(1.1-y,armhole(x*1.22,y,z)*.07,Math.abs(x)-.25,y-1.63,z<.02?mx(0,1)*(y-1.42-Math.abs(x)*1.55):-1),0x2f6a48,10,[-.29,1.06,-.3],[.29,1.67,.28],{s:.0155,worn:'body'});
   layer(S,1,.02,(x,y,z)=>mx(Math.abs(x)-.017-.05*mx(0,1.6-y)-(y>1.61?.012:0),1.33-y,y-1.665,z+.02),RED,11,[-.07,1.33,-.3],[.07,1.7,0],{s:.0125});
   // collar points
   for(const s of[-1,1])layer(S,1,.02,(x,y,z)=>mx(.012-s*x+(1.665-y)*.35,s*x-.085,1.6+.6*(s*x-.02)-y,y-1.68,z-.05),0xeef2f3,12,[s>0?-.02:-.13,1.57,-.26],[s>0?.13:.02,1.72,.08],{s:.0115,worn:''});
   beltOf(S,1.095,.02,.016,0x3a2416,15);
   for(const s of['R','L']){const X=s==='R'?.14:-.14;S.push({f:(x,y,z)=>mx(hyp(x-X,z)-.054,.13-y,y-.26),lo:[X-.08,.1,-.08],hi:[X+.08,.28,.08],s:.0135,bones:['shin'+s,'foot'+s],soft:.03,c:WHITE,pid:12})}},
  body:()=>[T(14,box(GOLD,.05,.045,.016,0,-.045,-.13)),
   // pocket protector and pens
   T(18,ch(box(0xf2f2ee,.062,.05,.012,-.098,.365,-.19))),...[[0x2a5ca8,-.116],[RED,-.099],[BLK,-.082]].flatMap(([c,x])=>[ch({...cyl(c,.0055,.0055,.05,x,.405,-.196),size:.08,line:false}),ch({...ball(GOLD,.006,.006,.006,x,.433,-.196),size:.08,line:false})]),
   // the pack
   T(16,...[{...box(0x2a5ca8,.4,.5,.2,0,.3,.37),kind:'pack'},box(0x214a86,.3,.2,.07,0,.19,.5),box(0x214a86,.07,.24,.1,-.215,.2,.37),box(0x214a86,.07,.24,.1,.215,.2,.37),box(0x1a3a70,.41,.05,.21,0,.5,.37),box(0x1a3a70,.045,.5,.21,0,.3,.37),{...ring(0x214a86,.06,.018,0,.585,.37,1,[0,Math.PI/2,0])}].map(ch)),
   T(14,...[ball(GOLD,.018,.028,.012,-.1,.285,.545),ball(GOLD,.018,.028,.012,.0,.47,.482)].map(ch)),
   T(17,...[[-.1,.4,0xf0d23a],[-.13,.13,0xd63f7a],[.11,.42,0xe9e2d0],[.12,.2,0x2fb3a0]].map(([x,y,c])=>ch({...cyl(c,.032,.032,.012,x,y,y>.3?.476:.54,1,[Math.PI/2,0,0]),size:.1}))),
   // rolled papers and a ruler poking out of it, a water bottle at the side
   T(19,ch(cyl(0xf0ead8,.022,.022,.26,-.1,.62,.36,1,[.1,0,.14])),ch(cyl(0xf0ead8,.02,.02,.2,-.05,.6,.4,1,[.05,0,-.06]))),T(20,ch(box(0xe0b040,.036,.3,.008,.09,.64,.36,[0,0,-.12]))),T(21,ch(cyl(0x7fd0e8,.036,.036,.17,.235,.34,.37)),ch(cyl(WHITE,.026,.022,.04,.235,.445,.37))),
   T(15,...[-1,1].flatMap(s=>tube(BLK,[[s*.105,.545,.18],[s*.115,.575,.05],[s*.12,.53,-.1],[s*.125,.36,-.185],[s*.135,.2,-.15],[s*.17,.14,.02],[s*.17,.14,.2]],.0165).map(p=>ch({...p,line:false})))),
   // hair: carrot red, side parting, a cowlick that never lies down
   T(13,...[ball(0x8a4a22,.146,.12,.12,0,.845,.045),...[-1,1].map(s=>ball(0x8a4a22,.03,.07,.05,s*.13,.85,.01)),ball(0x8a4a22,.152,.085,.158,0,.95,.012),...[-.06,-.02,.02,.06,.1].map((x,i)=>limb(0x9a5428,[-.085,1.005-.004*i,-.03-.018*i],[x+.03,.955+.012*(i%2),-.14+.006*i],.04,.022)),limb(0x9a5428,[-.05,1.0,.06],[-.1,1.075,.12],.026,.006),limb(0x9a5428,[-.02,1.0,.07],[-.055,1.055,.145],.024,.006)].map(hd)),
   T(22,...glasses(0x2a2624,.05,true)),T(18,hd(box(0xf4f1e6,.03,.02,.018,0,.849,-.168))), // tape
   T(23,...[-1,1].map(s=>({c:0xcfe8f2,at:[s*.06,.838,-.1665],size:.2,far:true,on:'head',line:false,geo:()=>new THREE.PlaneGeometry(.108,.094)}))).slice(0,0)],
  thigh:()=>[],shin:()=>[],
  paint:`if(pid==1.0){b=fWool(b,220.);float u=SL?AP*7.:vBind.x*46.,v=SL?AT*46.:Y*46.;vec3 k=vec3(.42,.58,.8);b=mix(b,k,.5*step(fract(u),.16)+.4*step(fract(v),.16));if(Y>1.59&&!SL)b=mix(vec3(.93,.95,.95),b,.35);if(!SL&&FR>.5&&AX<.013)b*=.93;if(SL&&AT>.42){b*=.92;}}
  else if(pid==10.0){float rib=step(Y,1.145)+step(abs(AX*1.55-(Y-1.42)),.028)*FR+step(length(vec2((AX-.235)/.075,(Y-1.55)/.17)),1.24);if(rib>.5){b*=.62+.45*step(.45,fract(Y<1.145?BA*13.:(Y+AX)*60.));}
    else{vec2 q=vec2((FR>.5?vBind.x:vBind.x)*9.2,(Y-1.1)*5.6);vec2 g=vec2(q.x+q.y,q.x-q.y);vec2 c=floor(g);float o=mod(c.x+c.y,2.),o2=mod(c.x,2.);if(o<.5)b=o2>.5?vec3(.86,.8,.62):vec3(.13,.3,.22);float l=min(abs(fract(g.x+.5)-.5),abs(fract(g.y+.5)-.5));b=mix(b,vec3(.72,.2,.16),.9*step(l,.03)*step(.4,fract((g.x-g.y)*6.)));b=fKnit(b*1.12,BA,Y,95.);}}
  else if(pid==11.0){b=fWool(b,240.);float s=fract((Y+vBind.x*.8)*17.);b=mix(b,s<.2?vec3(.95,.86,.55):vec3(.13,.17,.4),step(s,.36)*step(.0,s));if(Y>1.6)b*=.8;}
  else if(pid==3.0){b=fSkin(b,.0);vec2 g=vec2(AP*9.,AT*44.);vec2 c=floor(g);float r=length(fract(g)-.5-.3*(vec2(fh(c),fh(c+5.))-.5));b=mix(b,vec3(.66,.36,.22),.5*step(.55,fh(c+9.))*(1.-smoothstep(.08,.18,r)));if(vBind.x<0.&&abs(AT-.615)<.02){b=vec3(.13,.13,.15);if(abs(AP-1.45)<.42&&abs(AT-.615)<.014)b=vec3(.55,.68,.5);}}
  else if(pid==6.0){vec3 th=vec3(.52,.44,.3);b=fWool(b*1.12,260.);b*=1.+.1*sin((AN*.15+Y)*700.)*fNear(700.);b*=1.+.34*fLine(LX,.0035)*step(Y,.96)*step(.03,abs(vBind.z));b*=1.-.2*smoothstep(.012,.0,abs(LX-.008))*step(Y,.96);b=fSeam(b,th,LX,Y);if(AX<.004&&Y>.84)b*=.6;if(vBind.z>.05)b=fPocket(b,th,vec2(LX,Y-.94),vec2(.045,.028));if(Y<.175){b*=.88;b=mix(b,th,.6*fDash(Y-.172,.0015,AN*12.));}}
  ${SHOE('vec3(.86,.8,.66)','if(vBind.z<-.1){vec2 q=vec2(X*60.,vBind.z*60.);if(length(fract(q)-.5)<.17&&Y>.1&&vBind.z>-.2)b*=.45;}')}
  else if(pid==12.0){if(Y>1.){b=fWool(b,220.);}else b=fKnit(b,AN,Y,70.);if(abs(Y-.225)<.007||abs(Y-.202)<.005)b=vec3(.75,.16,.13);}
  else if(pid==13.0){b=fHair(b*1.1,vBind.x*8.+vBind.z*6.,Y,17.);}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==15.0){b=vBind.z>-.3&&Y>1.14?fWool(b,240.):fHide(b,.3);}
  else if(pid==16.0){b=fWool(b,260.);b*=.92+.16*step(.5,fract(vBind.x*36.))*fNear(250.)*step(.45,vBind.z);if(Y>1.63&&vBind.z>.2)b=mix(b,vec3(.75,.8,.86),.8*fLine(Y-1.64,.004));if(abs(vBind.x)<.024&&Y<1.66)b=mix(b,vec3(.75,.78,.84),.6*step(.4,fract(Y*90.))*step(abs(vBind.x),.006));if(vBind.z>.5&&abs(Y-1.405)<.008)b=vec3(.88,.92,.95);if(vBind.z>.5)b=mix(b,vec3(.6,.72,.9),.6*fDash(max(abs(vBind.x)-.14,abs(Y-1.33)-.09),.0018,(vBind.x+Y)*70.));}
  else if(pid==17.0){vec2 c=Y>1.4?vec2(vBind.x<0.?-.1:.11,vBind.x<0.?1.54:1.56):vec2(vBind.x<0.?-.13:.12,vBind.x<0.?1.27:1.34),q=vec2(vBind.x,Y)-c;float r=length(q),a=atan(q.x,q.y);if(r>.027)b*=.5;else if(vBind.x<0.&&Y>1.4){if(length(vec2(abs(q.x)-.009,q.y-.007))<.0045||(abs(r-.016)<.0025&&q.y<-.002))b=vec3(.12);}else if(vBind.x<0.){if(r<.012+.007*cos(a*5.))b=vec3(1.,.95,.8);}else if(Y>1.4){if(abs(q.x)+abs(q.y)<.017&&abs(q.x)>.003)b=vec3(.8,.16,.13);}else if(abs(q.y-.35*abs(q.x)+.002)<.005)b=vec3(.97);}
  else if(pid==19.0){b*=.85+.2*step(.5,fract(Y*50.+vBind.x*6.));}else if(pid==20.0){if(fract(Y*48.)<.18)b*=.35;}
  else if(pid==21.0){b=fMetal(b,.8);}
  else if(pid==22.0){b*=1.;}
  else if(pid==5.0){b=fSkin(b,0.);b=fFace(b,1.5,0.,vec3(0.),0.);vec2 g=vBind.xy*150.,c=floor(g);float r=length(fract(g)-.5-.4*(vec2(fh(c),fh(c+5.))-.5));if(FR>.5&&Y<1.905&&Y>1.862&&AX<.095)b=mix(b,vec3(.7,.36,.2),.62*step(.45,fh(c+9.))*(1.-smoothstep(.12,.26,r)));}
  ${HAND}`};

 // ===== Expell A' Milli: velvet robe sewn with a night sky that glitters, brocade edges, a crooked patched hat, potions and rolled bills on the belt, a heavy chain =====
 LK[5]={skin:0x5a3a2b,sleeve:0x33286e,base:{top:0x33286e,pants:0x1d1840,pants_top:.64,shoe:0x2a1a4a,boot:.3,brow:0xcfcbc2,scowl:.22,nose:1.3},
  cut:S=>{layer(S,1,.017,(x,y,z)=>mx(.05-Math.abs(x)-mx(0,y-1.5)*.1,Math.abs(x)-.1-mx(0,y-1.5)*.1,1.1-y,y-1.67,z+.02),GOLD,10,[-.16,1.07,-.36],[.16,1.7,0],{s:.0135});
   layer(S,1,.024,(x,y,z)=>mx(1.6+.05*Math.cos(Math.atan2(x,-z))-y,y-1.79,hyp(x,z)-.215),0x40318c,11,[-.24,1.56,-.26],[.24,1.82,.24],{s:.015,bones:['chest','neck']});
   beltOf(S,1.1,.032,.022,0x5a2f86,15);
   // wide cuffs
   layer(S,1,(x,y,z)=>{const t=(Math.abs(x)-.245)*.62-(y-1.61)*.785;return .012+.05*mx(0,(t-.46)/.18)},(x,y,z)=>{const t=(Math.abs(x)-.245)*.62-(y-1.61)*.785;return mx(.44-t,t-.635,.3-Math.abs(x))},0x33286e,17,[-.78,.98,-.17],[.78,1.38,.17],{s:.017,worn:''})},
  body:()=>[...(()=>{const R=[[.03,0],[-.05,0],[-.14,.22,.86],[-.36,.29,.86],[-.56,.355,.86],[-.75,.415,.86]];return[T(16,drape(0x33286e,R,0,all,{skirt:true,fold:7,gap:.008,cols:46,net:[12,[-.1,-.27,-.44,-.61,-.77]],heavy:{soft:[70,16],damp:2.6,fall:.75,reach:.36,pad:.055}})),T(18,drape(GOLD,[[-.69,.407,.86],[-.77,.43,.86]],0,all,{skirt:true,fold:7,cols:46,on:0})),T(10,...[-1,1].map(s=>drape(GOLD,R.slice(1).map(([y,r,q])=>[y,r&&r+.012,q]),s>0?.32:-.48,s>0?.48:-.32,{skirt:true,fold:7,gap:.02,cols:5,line:false,on:0})))]})(),
   T(14,box(GOLD,.1,.08,.02,0,-.04,-.2),ch(ball(GOLD,.044,.05,.016,0,.18,-.235)),...Array.from({length:21},(_,i)=>{const a=-1.35+2.7*i/20;return ch(ball(GOLD,.016,.016,.013,Math.sin(a)*.155,.5-Math.cos(a)*.3+.02,-.218+.045*a*a*.6))})),
   T(19,ch(ball(0x9b5cff,.022,.026,.012,0,.18,-.25))),
   // potions and a money roll on the belt
   ...[[-1.05,0x5fe08a],[-1.4,0xff5fa8]].flatMap(([a,c])=>{const x=Math.sin(a)*.235,z=-Math.cos(a)*.185;return[T(20,hp({...ball(c,.034,.034,.034,x,-.125,z),size:.12})),T(21,hp({...cyl(0xcfe0e8,.013,.013,.045,x,-.082,z),size:.1,line:false}),hp({...cyl(0x9a6a3a,.014,.014,.018,x,-.054,z),size:.1,line:false}))]}),
   T(22,...[1.0,1.32].map((a,i)=>hp({...cyl(0x8fc79a,.03,.03,.1,Math.sin(a)*.24,-.1,-Math.cos(a)*.19,1,[0,0,.2-i*.3]),size:.12}))),
   // beard, moustache, brows, hair: long white locks, each with its own swing
   ...(()=>{const W1=0xcfcbc2,W2=0xe4e0d8,W3=0xb8b4ac,P=up([0,.715,-.105],[0,.62,-.2],[0,.45,-.24],[0,.29,-.245]),mid=rope(P,{n:5,far:.42,k:46,damp:2.4,g:19,face:[0,0,-1,.012]});return[
     T(13,...[...[-1,1].map(s=>limb(W2,[s*.008,.777,-.162],[s*.12,.715,-.122],.022,.008)),ball(W1,.115,.07,.085,0,.715,-.055),...[-1,1].map(s=>limb(W2,[s*.022,.866,-.152],[s*.098,.886,-.132],.015,.008)),ball(W3,.165,.19,.12,0,.76,.09)].map(hd)),
     T(13,strand(W1,P,[.07,.066,.052,.036,.01],{net:mid,m:13,flat:.62,wave:.05}),
       ...[-1,1].flatMap(s=>[strand(W2,up([s*.05,.72,-.105],[s*.06,.62,-.185],[s*.045,.41,-.232]),[.05,.05,.036,.009],{n:4,far:.42,k:58,damp:2.8,g:17,flat:.7,wave:.05,face:[0,0,-1,.012]}),strand(W1,up([s*.092,.735,-.08],[s*.102,.63,-.155],[s*.086,.5,-.205]),[.04,.038,.026,.007],{n:3,far:.42,k:80,damp:3.4,g:15,flat:.8,face:[0,0,-1,.012]})]),
       ...[-3,-2,-1,0,1,2,3].map(i=>{const q=Math.abs(i);return strand(i&1?W1:W3,up([i*.041,.83,.1],[i*.05,.63,.215+.008*(3-q)],[i*.054,.31+.04*q,.23+.008*(3-q)]),[.044,.048,.04,.03,.009],{n:4,far:.5,k:58+8*q,damp:2.8+.25*q,g:18-q,skull:SKULL})})),
     T(14,...[.5,.44].map((y,i)=>hang(hd(tor(GOLD,.042-.004*i,.008,0,y,-.236-.006*i,[1.35,0,0],12)),mid,true)))]})(),
   // the hat: wide floppy brim, a tall cone that folds over halfway up
   ...((...L)=>L.flat(4).map(p=>({pid:12,...p})))(hd({c:0x33286e,at:[0,.94,.005],size:1,geo:n=>{const g=new THREE.LatheGeometry([[.12,-.01],[.22,-.014],[.32,-.008],[.352,.004],[.32,.014],[.2,.012],[.12,.012]].map(p=>new THREE.Vector2(...p)),n>7?32:16),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),r=hyp(x,z),t=Math.atan2(x,z);a.setY(i,a.getY(i)+mx(0,r-.17)*.22*Math.sin(t*3+.6))}g.computeVertexNormals();return g}}),
     // the cone: a stiff foot, then soft felt that leans over and hangs by its point, with a gold bell to pull it about
     ...(()=>{const A=[[0,.93,.01],[0,1.03,.01],[.004,1.13,.012],[.016,1.225,.018],[.045,1.31,.03],[.095,1.375,.046],[.158,1.4,.062],[.212,1.375,.074],[.246,1.315,.08]],P=up(...A.slice(2)),n_=rope(P,{n:6,far:.75,k:30,damp:1.5,g:3,a:.9,gf:1.1,fr:4.6,free:true});
      return[strand(0x33286e,up(...A),[.178,.158,.136,.114,.09,.068,.049,.033,.012],{net:n_,m:20,s:18,size:1,wave:.0}),hang(T(14,hd({...ball(GOLD,.026,.03,.026,.253,1.292,.082),size:.14}))[0],n_,true)]})()),
   T(10,hd({...tor(GOLD,.172,.017,0,.972,.01,[Math.PI/2,0,0],24),scale:[1,1,1.6]})),T(19,hd(ball(0x9b5cff,.03,.036,.014,0,.985,-.182))),T(14,hd(tor(GOLD,.038,.007,0,.985,-.178,[-.1,0,0],14)))],
  thigh:()=>[],shin:o=>T(14,ball(GOLD,.026,.026,.018,0,-.42,-.115)),
  paint:`vec3 GD=vec3(.93,.7,.24);
  if(pid==1.0||pid==16.0||pid==17.0||pid==12.0||pid==11.0){float v=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));b=fWool(b,300.);b*=.8+1.1*pow(v,2.2); // velvet: bright at the edge of every fold
    float u=(SL&&pid<16.5||pid>16.5?AP*.16:BA*(pid>15.5?.36:pid>11.5?.2:.25)),w=SL&&pid<16.5||pid>16.5?AT:Y;vec2 q=vec2(u,w)*11.;vec2 c=floor(q),g=fract(q)-.5;float h=fh(c+pid);vec2 o=(vec2(fh(c+2.),fh(c+4.))-.5)*.5;g-=o;float r=length(g),a=atan(g.y,g.x);
    if(h>.52&&pid!=11.){float sz=.1+.13*fh(c+8.),pt=h>.8?4.:5.,st=sz*(.42+.58*pow(abs(cos(a*pt*.5+h*9.)),3.));float tw=.72+.5*sin(uT*2.2+h*40.);if(r<st)b=mix(h>.86?vec3(.55,.9,1.):GD,vec3(1.,.97,.85),smoothstep(st,.0,r))*tw;else if(r<st+.02)b*=.55;}
    else if(h<.06&&pid<16.5&&pid!=11.){float m=length(g)-.19,m2=length(g-vec2(.09,.03))-.16;if(m<0.&&m2>0.)b=GD;}
    else if(h<.3){if(r<.032)b=vec3(.75,.85,1.);}
    if(pid==17.0){if(AT>.6)b=fMetal(GD*(.7+.4*step(.5,fract(AP*5.+AT*40.))),.5);if(!gl_FrontFacing)b=vec3(.42,.12,.3);}
    if(pid==11.0){if(abs(fract(BA*3.)-.5)<.05)b*=.7;if(Y>1.76)b=GD;}
    if(pid==12.0){float R=length(vBind.xz);if(R>.325&&Y<2.1)b=mix(b,GD,.9*fDash(R-.338,.004,atan(vBind.x,vBind.z)*20.));vec2 p=vec2(atan(vBind.x,-vBind.z)-.7,(Y-2.2)*7.);if(max(abs(p.x)-.28,abs(p.y)-.3)<0.&&Y>2.1){b=fWool(vec3(.62,.2,.42),200.);b=mix(b,GD,fDash(max(abs(p.x)-.24,abs(p.y)-.26),.02,(p.x+p.y)*9.));}}}
  else if(pid==10.0||pid==18.0){float w=pid>17.5?BA*7.:Y*24.,s=pid>17.5?(Y-.41)*22.:AX*16.;float k=abs(sin(w*1.5708)*.36-(fract(s)-.5));b=fMetal(b*mix(.62,1.12,smoothstep(.04,.12,k)),.45);if(length(vec2(fract(w)-.5,fract(s)-.5))<.13)b=vec3(.42,.2,.62);}
  else if(pid==6.0){b=fWool(b,260.);b*=1.+.3*step(.5,fract(AN*4.));}
  else if(pid==8.0){b=fHide(b*1.2,.3);b=mix(b,GD,.8*fDash(abs(vBind.x-SX*.14)-.03-.02*sin(Y*30.),.002,Y*60.)*step(vBind.z,0.)*step(.11,Y));if(Y>.265)b=fMetal(GD,.5);b=mix(b,GD,.7*fLine(Y-.066,.002));}
  else if(pid==9.0){b*=.8;}
  else if(pid==13.0){b=fHair(b,vBind.x*10.+vBind.z*4.,Y,15.);}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==15.0){float w=abs(sin(BA*9.)*.016)-abs(Y-1.1);b=fHide(b,.2);b=mix(b,GD,fLine(w,.003));b=mix(b,GD,fLine(abs(Y-1.1)-.027,.0025));}
  else if(pid==19.0){float f=dot(normalize(vViewPosition),normalize(vNormal));b*=.55+.6*step(.5,fract(f*4.+vBind.x*30.));b+=pow(max(f,0.),14.)*.7+.15*sin(uT*3.);}
  else if(pid==20.0){float f=dot(normalize(vViewPosition),normalize(vNormal));float lv=Y-1.02-.004*sin(uT*4.+vBind.x*60.);b=lv<0.?b*(.8+.35*sin(uT*3.+Y*90.)*.4):b*.35+vec3(.45,.5,.55);b+=pow(max(f,0.),20.)*.8;}
  else if(pid==21.0){b=Y>1.068?fHide(b,.2):b*1.05;}
  else if(pid==22.0){b*=.85+.3*step(.5,fract(length(vBind.xz)*160.+Y*2.));if(abs(Y-1.04)<.016)b=vec3(.93,.9,.82);}
  else if(pid==5.0){b=fSkin(b,.9);b=fFace(b,.3,0.,vec3(0.),1.);}
  else if(pid==4.0){b=fSkin(b,.4);}`};

 // ===== Shroom Shaman: a real spiral tie-dye, hemp vest with painted vines, patchwork trousers, face paint, braids with beads, a crown of glowing spotted caps =====
 LK[6]={skin:0xc88a60,sleeve:0xc88a60,base:{top:0xe07b2a,sleeve:0,pants:0x6a3a86,shoe:0x8a6a40,boot:.2,arm:.94,baggy:.022,brow:0x6a4420,scowl:-.05,iris:0x2a5a3a},
  cut:S=>{vestOf(S,0xb08a52,10,{open:.115,hem:1.13,flare:.05,t:.014});beltOf(S,1.095,.026,.022,0x8a5a30,15);
   layer(S,6,.02,(x,y)=>band(y-.2,.026),0x2fb3a0,16,[-.32,.15,-.2],[.32,.25,.2],{s:.0135});
   for(const[s,k]of[['R',1],['L',-1]]){const e=J['farm'+s],h=J['hand'+s],l=hyp(h[0]-e[0],h[1]-e[1]),d=[(h[0]-e[0])/l,(h[1]-e[1])/l];S.push({f:(x,y,z)=>{const px=x-e[0],py=y-e[1],t=px*d[0]+py*d[1],r=hyp(px-d[0]*t,py-d[1]*t,z);let v=9;for(const c of[.72,.83,.94])v=mn(v,hyp(r-.046,t-l*c)-.0125);return v},lo:[mn(e[0],h[0])-.08,h[1]-.06,-.08],hi:[mx(e[0],h[0])+.08,h[1]+.16,.08],s:.0115,bones:['farm'+s],c:0xd63f7a,pid:17})}},
  body:()=>[...[-.2,-.07,.07,.2].map((x,i)=>T(16,{...box([0xd63f7a,0x2fb3a0][i%2],.09,.3,.022,x,-.2,-.17,[0,0,x*.5]),flap:true})),T(14,box(GOLD,.05,.05,.014,0,-.045,-.19)),
   // flower beads, and a wooden mushroom on a cord
   T(17,...[-.15,-.115,-.075,-.035,.0,.035,.075,.115,.15].map((x,i)=>ch(ball([RED,0xf0d23a,0x2fb3a0,WHITE,0xd63f7a][i%5],.021,.021,.021,x,.545-.12*(1-Math.pow(x/.16,2)),-.228+3.4*x*x)))),
   T(18,ch(cyl(0xe9dfc8,.012,.016,.04,0,.335,-.215)),ch({...ball(0xb02c24,.032,.022,.022,0,.362,-.218)})),
   // hair, beard and two beaded plaits: every lock hangs from its own string
   ...(()=>{const H=0x8a5a26,L=0x9a6a32,plait=s=>up([s*.15,.85,.015],[s*.172,.64,-.045],[s*.188,.4,-.095]),br={1:rope(plait(1),{n:5,far:.5,k:46,damp:2.3,g:20,face:[0,0,-1,.03]}),[-1]:rope(plait(-1),{n:5,far:.5,k:52,damp:2.6,g:19,face:[0,0,-1,.03]})};return[
     T(13,...[ball(H,.172,.128,.172,0,.89,.04),ball(H,.112,.085,.078,0,.725,-.085),...[-1,1].flatMap(s=>[limb(L,[s*.008,.783,-.16],[s*.075,.752,-.128],.017,.01),ball(H,.05,.1,.06,s*.128,.84,.0)])].map(hd)),
     T(13,...[-1,1].map(s=>strand(H,plait(s),[.044,.04,.034,.03,.026,.02],{net:br[s],m:14,wave:.1})),
       strand(H,up([0,.7,-.1],[0,.6,-.14],[0,.495,-.168]),[.07,.062,.044,.01],{n:4,far:.42,k:62,damp:2.8,g:18,wave:.05,face:[0,0,-1,.012]}),
       ...[-1,1].map(s=>strand(L,up([s*.058,.715,-.09],[s*.064,.625,-.12],[s*.05,.545,-.15]),[.05,.046,.03,.008],{n:3,far:.42,k:84,damp:3.5,g:16,face:[0,0,-1,.012]})),
       ...[-3,-2,-1,0,1,2,3].map(i=>{const q=Math.abs(i);return strand(i&1?L:H,up([i*.046,.88,.1],[i*.054,.65,.175],[i*.057,.38+.035*q,.195]),[.046,.05,.042,.032,.01],{n:4,far:.5,k:60+8*q,damp:2.8+.25*q,g:18-q,skull:SKULL})})),
     T(17,...[-1,1].flatMap(s=>[[.54,0x2fb3a0],[.49,0xf0d23a],[.445,0xd63f7a]].map(([y,c],i)=>hang(hd(tor(c,.034-.002*i,.0095,s*(.18+.003*i),y,-.069-.01*i,[1.3,0,0],10)),br[s],true))))]})(),
   T(19,hd({...tor(0x2fb3a0,.166,.018,0,.918,.004,[Math.PI/2,0,0],24),scale:[1,1,1.3]})),
   // the crown: caps with gills and spots, stems out of a bed of moss, little ones round the sides
   T(21,...Array.from({length:12},(_,i)=>{const a=i*.5236;return hd(ball(i%2?0x5f8a34:0x476f2a,.042,.026,.042,Math.sin(a)*.085,1.0,Math.cos(a)*.085+.01))})),
   // each cap nods on its own soft stem: the big one slow, the little ones quick
   ...[[0,1.0,.0,.165,.045,0,0,.155,.1,RED],[-.14,.965,-.02,.075,.02,-.35,0,.064,.044,0x2fb3a0],[.14,.965,-.02,.075,.02,.35,0,.064,.044,0x2fb3a0],[-.075,.985,-.1,.06,.016,-.15,.35,.048,.034,0xe07b2a],[.085,.99,.1,.08,.018,.2,-.3,.058,.04,0xd63f7a],[-.08,.99,.1,.068,.018,-.2,-.3,.052,.036,0xf0d23a]].flatMap(([x,y,z,h,r,tz,tx,R,H,c],i)=>{const dx=Math.sin(tz),dz=-Math.sin(tx),P=up([x,y-.01,z],[x+dx*h*.55,y+h*.5,z+dz*h*.55],[x+dx*h*1.1,y+h*1.02,z+dz*h*1.1]),n_=rope(P,{n:3,far:i?.62:.5,k:i?95:62,damp:i?2.2:1.9,g:2,a:.5,fr:i?8:5.4,gf:1.3,free:true});
     return[...T(18,strand(0xe9dfc8,P,[r*1.2,r,r*.85],{net:n_,m:6,size:.13,keep:true})),...T(20,hang(hd({c,at:[x+dx*h*1.1,y+h*1.02,z+dz*h*1.1],rot:[-tx,0,-tz],size:R*1.4,far:true,geo:n=>new THREE.LatheGeometry([[.001,-H*.12],[R*.5,-H*.2],[R*.9,-H*.3],[R,-H*.12],[R*.93,H*.25],[R*.7,H*.66],[R*.36,H*.92],[.001,H]].map(p=>new THREE.Vector2(...p)),n>7?20:10)}),n_,true))]})],
  thigh:()=>[],shin:()=>[],
  paint:`vec3 PK=vec3(.86,.24,.48),TL=vec3(.16,.68,.62),YL=vec3(.96,.8,.2),OR=vec3(.92,.45,.13),VI=vec3(.42,.2,.6);
  if(pid==1.0){vec2 q=vec2(vBind.x,Y-1.42);if(FR<.5)q=vec2(vBind.x,Y-1.45);float r=length(q),a=atan(q.y,q.x),n=fn3(vBind*16.)-.5,m=fn3(vBind*46.)-.5;float s=fract(a*.7958+r*7.5+n*.24+m*.1)*5.;vec3 c=s<1.?PK:s<2.?OR:s<3.?YL:s<4.?TL:VI;float e=min(fract(s),1.-fract(s));b=mix(vec3(.97,.93,.84),c,smoothstep(.0,.2,e+.1*m));b*=.92+.2*fn3(vBind*vec3(60.,60.,60.));b=fWool(b,220.);}
  else if(pid==10.0){float n=fNear(260.);b=fWool(b,120.);b*=mix(1.,.78+.34*step(.5,fract(BA*20.))*step(.5,fract(Y*70.))+.12,n);float e=vBind.z<.02?AX-.115-max(0.,Y-1.42)*.1-max(0.,1.25-Y)*.05:9.;b=mix(b,TL,fLine(e-.013,.005));b=mix(b,PK,step(length(vec2((e-.032)*44.,fract(Y*16.)-.5)),.24));
    if(FR<.5){float w=AX-.09-.03*sin(Y*24.);b=mix(b,vec3(.2,.42,.2),fLine(w,.0045));vec2 l=vec2((w+.02*sign(sin(Y*48.)))*36.,fract(Y*15.3)-.5);if(length(l*vec2(1.,1.5))<.42)b=vec3(.32,.58,.24);vec2 f=vec2(vBind.x,Y-1.44);float r=length(f),a=atan(f.y,f.x);if(r<.05+.018*cos(a*8.))b=r<.02?YL:PK*(.8+.4*r*14.);}}
  else if(pid==6.0){vec2 q=vec2(AN*.85+.3*SX,Y*7.6);q.x+=.35*floor(q.y);vec2 c=floor(q),g=fract(q);float h=fh(c+SX*3.);vec3 k=h<.2?VI:h<.38?PK:h<.55?TL:h<.72?OR:h<.86?vec3(.3,.38,.62):YL;float p=fh(c+9.);b=fWool(k*.9,210.);
    if(p<.25)b=mix(b,vec3(.97,.93,.84),step(length(fract(g*4.)-.5),.2));else if(p<.45)b=mix(b,b*.55,step(.5,fract(g.x*6.)));else if(p<.62)b=mix(b,vec3(.97,.93,.84),step(abs(fract(g.y*4.+abs(fract(g.x*3.)-.5))-.5),.12));else if(p<.75){float r=length(g-.5),a=atan(g.y-.5,g.x-.5);if(r<.2+.1*cos(a*5.))b=r<.09?YL:vec3(.97,.93,.84);}
    vec2 e=min(g,1.-g);float d=min(e.x/.85*.12,e.y/7.6);b=mix(b,b*.45,fLine(d,.0016));b=mix(b,vec3(.97,.9,.7),.85*fDash(d-.006,.0014,(g.x*6.+g.y*9.)));if(AX<.004&&Y>.84)b*=.6;}
  else if(pid==15.0){float a=BA*11.;b=fHide(b,.3);b*=.7+.55*smoothstep(.1,.45,abs(fract(a+(Y-1.095)*20.)-.5));}
  else if(pid==16.0){b=fWool(b,200.);float z=abs(fract(vBind.x*18.)-.5)*.03;if(Y<.3)z=abs(fract(AN*5.)-.5)*.02-.0;b=mix(b,YL,fLine((Y<.3?Y-.2:fract(Y*11.)*.09-.045)-z,.004));}
  else if(pid==17.0){float f=dot(normalize(vViewPosition),normalize(vNormal));if(AT>.4&&AX>.4){float s=fract(AP*3.8);float k=floor(AP*3.8);b=mod(k,3.)<1.?PK:mod(k,3.)<2.?YL:TL;b*=.6+.5*smoothstep(.0,.25,min(s,1.-s));}b*=.75+.35*f;b+=pow(max(f,0.),18.)*.45;}
  else if(pid==18.0){b*=.8+.3*fn3(vBind*vec3(90.,14.,90.));}
  ${SHOE('vec3(.86,.75,.5)','if(Y>.17)b*=.7+.5*step(.5,fract(AN*9.));')}
  else if(pid==13.0){float br=AX>.14&&Y<1.92&&vBind.z<.06?1.:0.;if(br>.5){float w=abs(fract(Y*17.+abs(fract((AX+vBind.z)*14.)-.5)*.9)-.5);b*=.62+.75*smoothstep(.04,.3,w);}else b=fHair(b,vBind.x*9.+vBind.z*5.,Y,15.);}
  else if(pid==14.0){b=fMetal(b,1.);}
  else if(pid==19.0){float a=atan(vBind.x,vBind.z)*5.1;float z=abs(fract(a)-.5)*.022;b=fWool(b,200.);b=mix(b,YL,fLine(Y-1.993-z,.004));b=mix(b,PK,step(length(vec2(fract(a+.5)-.5,(Y-2.0)*26.)),.16));}
  else if(pid==20.0){vec3 p=vBind;float up=normalize(vNormal).y;vec3 g=p*30.;vec3 c=floor(g);vec3 o=vec3(fh(c.xy+c.z),fh(c.yz+c.x),fh(c.zx+c.y))-.5;float r=length(fract(g)-.5-.35*o);float gl=.75+.35*sin(uT*1.6+c.x+c.y*2.);if(!gl_FrontFacing||dot(normalize(vViewPosition),normalize(vNormal))<-.2){b=vec3(.9,.82,.66)*(.6+.5*step(.5,fract(atan(p.x,p.z)*12.)));}else{b*=.86+.24*fn3(p*40.);if(r<.27&&fh(c.xy*1.3+c.z)>.35)b=vec3(1.,.96,.82)*gl;else if(r<.33&&fh(c.xy*1.3+c.z)>.35)b*=.55;}}
  else if(pid==21.0){b*=.6+.8*fn3(vBind*150.);}
  else if(pid==3.0){b=fSkin(b,.4);float w=AT*20.;if(AT>.14&&AT<.24){float k=abs(fract(w+abs(fract(AP*2.)-.5)*1.2)-.5);if(k<.12)b=mix(b,TL,.75);}if(AT>.262&&AT<.275)b=mix(b,OR,.75);}
  else if(pid==5.0){b=fSkin(b,.4);b=fFace(b,1.,.25,vec3(.4,.26,.14),.4);if(FR>.5&&vBind.z<-.06){vec2 p=vec2(AX,Y);if(AX>.03&&AX<.098&&abs(Y-1.887+.12*(AX-.06))<.0042)b=TL;if(AX>.036&&AX<.092&&abs(Y-1.875+.12*(AX-.06))<.0036)b=vec3(.97,.93,.85);if(length(p-vec2(0.,1.977))<.0085)b=PK;if(length(p-vec2(.02,1.983))<.0045||length(p-vec2(.036,1.985))<.0035)b=vec3(.97,.93,.85);}}
  ${HAND}`};

 // ===== DeBandit: ribbed tank, worn-out jorts over checked boxers, big combed-out Afro with a pick, mirrored shades, gold everywhere, inked shoulders, high-tops =====
 LK[7]={skin:0x7a4a30,sleeve:0x7a4a30,base:{top:0xe8e5dc,sleeve:0,pants:0x3f62a0,pants_len:.7,baggy:.034,shoe:0xe4e0d6,sole:0xb02c24,boot:.24,arm:1.14,wide:1.04,brow:0x120e0c,scowl:.24},
  more:{neck:true},
  cut:S=>{const{smooth,clamp,ID}=BODY,jort=S.find(q=>q.pid===6);
   // two real trouser legs: open between them below the crotch, each one on its own thigh and shin (the same way as Sky Shred's shorts), open at the hem
   {const f=jort.f;Object.assign(jort,{f:(x,y,z)=>mx(f(x,y,z),(y<.8?.017:.017-(y-.8)*.42)-Math.abs(x)),s:.0185,split:.8,trim:[(x,y)=>y<.413?[0,y-.413,0]:null]})}
   const legs=(x,y,z)=>{const h=smooth((y-.84)/.18),s=x>0?'R':'L',t=x>0?'L':'R',c=mx(clamp(.5+Math.abs(x)/.05,0,1),smooth((.87-y)/.07)),k=.5*smooth((.64-y)/.2);return[[ID.hips,h],[ID['thigh'+s],(1-h)*c*(1-k)],[ID['shin'+s],(1-h)*c*k],[ID['thigh'+t],(1-h)*(1-c)]].filter(v=>v[1]>.004)};
   // Pot and PJ's low-tops: white leather above, red sole
   for(let i=S.length-1;i>=0;i--)if(S[i].pid===8||S[i].pid===9)S.splice(i,1);for(const q of S)if(q.pid===7){const f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),.24-y)}for(const[s,k]of[['R',1],['L',-1]])SKINS.KICK.add(S,s,k,SKINS.KICKFIT);beltOf(S,1.12,.03,.014,0xe9e4d8,10);beltOf(S,1.068,.022,.024,BLK,15);
   for(const s of[-1,1]){cargo(S,s,.7,.075,.085,.02,0x3a5b96,6);layer(S,6,.013,(x,y)=>band(y-.418,.02),0x86a3cc,12,[-.34,.37,-.24],[.34,.47,.24],{s:.0145});}
   for(const q of S)if(q.pid===6||q.pid===12){q.w=legs;if(q.pid===12){const f=q.f;q.f=(x,y,z)=>mx(f(x,y,z),-jort.f(x,mx(y,.43),z)-.008,.0105-Math.abs(x));q.split=.8;q.trim=[(x,y)=>y<.406?[0,y-.406,0]:null]}} // the frayed hem: a ring round each leg, never across the two
   for(const s of['R','L']){const X=s==='R'?.14:-.14;const sh=S.filter(q=>q.pid===7&&q.bones.includes('shin'+s)).map(q=>q.f);S.push({f:(x,y,z)=>mx(mn(hyp(x-X,z-.002)-.069+.012*mx(0,(.2-y)/.12),...sh.map(f=>f(x,y,z)-.007)),.08-y,y-.375),lo:[X-.1,.06,-.1],hi:[X+.1,.4,.1],s:.0145,bones:['shin'+s],c:0xeceae2,pid:16})}
   // gold watch
   {const e=J.farmL,h=J.handL,l=hyp(h[0]-e[0],h[1]-e[1]),d=[(h[0]-e[0])/l,(h[1]-e[1])/l];S.push({f:(x,y,z)=>{const px=x-e[0],py=y-e[1],t=px*d[0]+py*d[1],r=hyp(px-d[0]*t,py-d[1]*t,z);return mn(mx(Math.abs(r-.047)-.009,band(t-l*.9,.016)),hyp(mx(hyp(t-l*.9,z+.0)-.026,0),mx(Math.abs(r-.055)-.01,0),(px*d[1]-py*d[0])>0?9:0)-.003)},lo:[mn(e[0],h[0])-.09,h[1]-.06,-.09],hi:[mx(e[0],h[0])+.09,h[1]+.12,.09],s:.0105,bones:['farmL'],c:GOLD,pid:14})}},
  body:()=>[T(14,box(GOLD,.07,.05,.016,0,-.072,-.19)),
   // the Afro: one great ball with a rough edge, and the pick still in it
   T(13,hd({c:0x17110e,at:[0,.985,.035],size:1,geo:n=>{const g=new THREE.SphereGeometry(1,n>7?34:16,n>7?24:12),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.032*Math.sin(x*17+z*9)*Math.sin(y*15+x*7)+.02*Math.sin(z*27+y*11);const face=z<-.35&&y<.0?1-.0*y:1;a.setXYZ(i,x*.256*k,y*.215*k,z*.24*k*face)}g.computeVertexNormals();return g}}),...[-1,1].map(s=>hd(ball(0x17110e,.1,.125,.135,s*.15,.86,.055)))),
   T(19,...[-3,-2,-1,0,1,2,3].map(i=>hd({...limb(0x2a2a30,[.16+i*.011,1.06-i*.007,.0],[.225+i*.011,1.165-i*.007,.0],.0032,.0032),size:.12,line:false})),hd({...box(RED,.1,.03,.016,.232,1.178,.0,[0,0,-.56]),size:.14}),hd({...ball(RED,.026,.034,.012,.256,1.216,.0),size:.12})),
   // shades: curved mirrored bar on gold arms
   T(20,hd({c:0x0d0c10,at:[0,.842,-.1],size:.22,far:true,geo:n=>{const g=new THREE.BoxGeometry(.226,.05,.02,n>7?14:6,2,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=Math.abs(x)<.018?.45:1-.25*Math.pow(Math.abs(x)/.113,4);a.setXYZ(i,x,y*k+(Math.abs(x)<.018?.008:0),z-.072+3.1*x*x)}return freed(g)}})),T(14,...[-1,1].map(s=>hd({...limb(GOLD,[s*.112,.848,-.13],[s*.15,.85,.0],.0055,.0055),size:.1,line:false}))),
   T(14,...[-1,1].map(s=>hd(tor(GOLD,.017,.005,s*.156,.772,-.01,[0,.4*s,0],10)))),T(21,hd(box(0x120e0c,.07,.018,.016,0,.752,-.146)),hd(box(0x120e0c,.022,.03,.014,0,.715,-.128)))],
  thigh:o=>o>0?[]:T(17,{...box(RED,.045,.17,.02,-.135,-.2,.1,[.1,0,.1]),line:true},{...box(RED,.05,.11,.02,-.1,-.17,.125,[.1,0,-.15]),line:true}),shin:()=>[],
  get paint(){return `if(pid==1.0){float n=fNear(330.),r=abs(fract(BA*17.)-.5)*2.;b=fWool(b,240.);b*=mix(.97,.72+.36*smoothstep(.1,.6,r),n);float ah=length(vec3((AX-.3)/.085,(Y-1.56)/.145,vBind.z/.16)),nk=length(vec3(vBind.x/.105,(Y-1.74)/.15,(vBind.z+.01)/.16));if(ah<1.32||nk<1.32){b=vec3(.93,.91,.87)*(.85+.15*step(.4,fract((AX+Y)*90.)));}if(abs(ah-1.35)<.03||abs(nk-1.35)<.03)b*=.7;
    if(nk<1.02||ah<1.0||(Y>1.66&&AX<.1&&nk<1.12))b=fSkin(vec3(.478,.29,.188),.3);b=mix(b,vec3(.72,.64,.5),.22*smoothstep(.55,.8,fn3(vBind*7.+3.))*step(Y,1.4));}
  else if(pid==6.0){vec3 th=vec3(.82,.6,.3);b=fDenim(b,vec3(.68,.78,.9),AN,LX,Y,.95);b=fSeam(b,th,LX,Y);if(AX<.004&&Y>.84)b*=.6;if(vBind.z>.08)b=fPocket(b,th,vec2(LX,Y-.9),vec2(.065,.065));if(LX>.075){vec2 q=vec2(vBind.z,Y-.7);b=mix(b,b*.42,fLine(q.y-.038-.02*abs(q.x)*8.,.003));b=mix(b,th,.75*fDash(max(abs(q.x)-.066,abs(q.y)-.076),.0016,(q.x+q.y)*66.));if(length(vec2(abs(q.x)-.045,q.y-.05))<.007)b=fMetal(vec3(.8,.6,.3),1.);}
    if(vBind.x<0.&&FR>.5){vec2 q=vec2((LX-.0)/.06,(Y-.62)/.035);float r=length(q)+.3*(fn3(vBind*60.)-.5);if(r<1.)b=mix(vec3(.36,.2,.13),vec3(.86,.9,.95),step(.5,fract(Y*85.+.1*sin(vBind.x*90.)))*.85);else if(r<1.35)b=mix(b,vec3(.8,.87,.95),.7);}if(!gl_FrontFacing)b*=.5;}
  else if(pid==12.0){float f=fh(floor(vec2(AN*70.,1.)));b=fWool(b,200.);b*=.8+.35*f;b=mix(b,vec3(.86,.9,.95),.5*step(.6,f));}
  else if(pid==10.0){vec2 c=floor(vec2(BA*9.5,Y*60.));float k=mod(c.x+c.y,2.);b=k<.5?vec3(.75,.16,.14):vec3(.93,.9,.84);if(Y>1.132){b=vec3(.93,.9,.86);if(abs(Y-1.14)<.0035)b=vec3(.75,.16,.14);}}
  else if(pid==15.0){b=fHide(b,.25);float s=length(vec2(fract(BA*6.5)-.5,(Y-1.068)*26.));if(s<.24)b=fMetal(vec3(.78,.76,.74),1.);}
  else if(pid==3.0){b=fSkin(b,.2);float v=dot(normalize(vViewPosition),normalize(vNormal));b+=vec3(.1,.06,.04)*pow(max(v,0.),8.);float n=0.;
    if(vBind.x>0.){float z=AT;n=step(abs(fract(z*22.+.5*sin(AP*2.))-.5),.16)*step(.12,z)*step(z,.2);vec2 q=vec2((AP-1.45)*.09,z-.02);float r=length(q),a=atan(q.y,q.x);n=max(n,step(abs(r-.045),.004));n=max(n,step(r,.018+.018*cos(a*5.+1.57)));}
    else{vec2 q=vec2((AP-1.45)*.095,AT-.06);float d=abs(q.x)+abs(q.y);n=step(abs(d-.055),.005);n=max(n,step(abs(q.x),.004)*step(abs(q.y),.04));float s=abs(q.x-.018*sin(q.y*90.));n=max(n,step(s,.006)*step(abs(q.y),.03));n=max(n,step(abs(AT-.43-.01*sin(AP*9.)),.006));n=max(n,step(abs(AT-.455-.01*sin(AP*9.+1.)),.004));}b=mix(b,vec3(.11,.09,.1),.78*n);}
  else if(pid==7.0){b=fSkin(b,.2);}
  else if(pid==16.0){b=fKnit(b,AN,Y,75.);if(abs(Y-.352)<.006||abs(Y-.335)<.0055)b=vec3(.75,.16,.14);}
  else if(pid==17.0){b=fWool(b,180.);vec2 q=vBind.xy*32.;float r=length(fract(q)-.5);if(abs(r-.24)<.07)b=vec3(.95,.9,.82);}
  ${SKINS.KICK.paint(SKINS.KICKFIT).replace('vec3 b=diffuseColor.rgb;','').replace('else if(pid==9.0){','else if(pid==9.0){b=vec3(.7,.075,.06);').replace('diffuseColor.rgb=b;}','}')}
  else if(pid==13.0){float n=fNear(120.);vec3 p=vBind*95.;float c=fn3(p)*.6+fn3(p*2.1)*.4;float v=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));b*=.62+1.5*mix(.5,smoothstep(.25,.75,c),n);b+=vec3(.12,.075,.05)*pow(v,2.)*(.5+c);b*=.85+.3*fn3(vBind*17.);}
  else if(pid==14.0){b=fMetal(b,1.1);}
  else if(pid==19.0){b=fMetal(b,.4);}
  else if(pid==20.0){vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal));float h=r.y*.5+.5+.06*sin(vBind.x*40.);vec3 k=mix(vec3(.12,.06,.1),vec3(.95,.45,.16),smoothstep(.35,.62,h));k=mix(k,vec3(1.,.85,.5),smoothstep(.6,.66,h)*smoothstep(.75,.68,h));b=vBind.z<-.1&&abs(Y-1.927)<.0205?k*.9+pow(max(r.y,0.),20.):vec3(.86,.64,.2);}
  else if(pid==21.0){b=fHair(b*1.4,vBind.x*9.,Y,18.);}
  else if(pid==5.0){b=fSkin(b,.2);b=fFace(b,.2,.3,vec3(.13,.08,.06),.2);}
  ${HAND}`}};
 return{strand,rope,hang,LK,HEADER,FOOT,SHOE,HAND,T,cyl,tor,hd,ch,hp,tube,band,rnd2,layer,vestOf,beltOf,pocket,cargo,press,pic,C:{BLK,WHITE,GOLD,GREY,RED},all,armhole}})();
