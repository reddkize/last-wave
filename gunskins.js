// ---------- store skins for the guns that had none ----------
// Every pattern is worked out in the pixel from the gun's own shape and a clock: no textures, no extra triangles, one shared material per skin.
// p: x across, y up, u forward (the gun's own measurements). c: the gun's plain colour there, l: how bright it is, so edges, screws and grips still read.
// Above `calm` the pattern goes dark and still: sights stay easy to look through. The red tip of a front post is never touched.
const GUNSKIN=(()=>{
 const LIST={
  sundown:{gun:4,calm:.089,glsl:`
   float v=clamp((y+.1)/.19,0.,1.);vec3 sky=mix(vec3(1.,.5,.16),vec3(.93,.3,.3),smoothstep(.25,.6,v));sky=mix(sky,vec3(.36,.17,.45),smoothstep(.6,1.,v));
   vec2 s=vec2(u-.05-.42*sin(t*.16),y-.035);float d=length(s);vec3 glow=vec3(1.,.72,.3)*exp(-d*17.);sky+=glow*.3;sky=mix(sky,vec3(1.,.9,.56),smoothstep(.034,.03,d));
   float cl=smoothstep(.5,.72,fb(vec2(u*9.-t*.22,y*42.)));sky=mix(sky,vec3(1.,.76,.58),cl*.75*smoothstep(.2,.7,v));
   // two rows of mesas sliding past at their own speeds
   float a=u*7.+t*.12,b=u*12.+t*.34+4.,ha=-.008+.03*step(.42,h1(floor(a)))*smoothstep(.0,.1,fract(a))*smoothstep(1.,.9,fract(a))+.012*h1(floor(a)+9.),hb=-.04+.034*step(.5,h1(floor(b)))*smoothstep(.0,.14,fract(b))*smoothstep(1.,.86,fract(b));
   col=mix(sky,mix(vec3(.66,.2,.13),vec3(.5,.13,.14),step(.5,fract(y*60.))),step(y,ha));col=mix(col,vec3(.27,.07,.11),step(y,hb));
   em=col*(.14+.3*exp(-d*12.))*step(ha,y)+glow*.1;col*=.6+.55*l;`},
  hightide:{gun:8,calm:.0895,to:.195,glsl:`
   vec2 q=vec2(u*1.1,y+x*.6)*15.;float w=caus(q+vec2(t*.22,t*.1),t*.55),w2=caus(q*1.7+vec2(-t*.3,t*.16)+7.,t*.7);float dp=clamp((y+.15)/.24,0.,1.);
   col=mix(vec3(.01,.13,.22),vec3(.03,.5,.56),dp);col+=vec3(.1,.34,.32)*w2*.5;em=vec3(.3,.95,.9)*(w*.5+w2*.16)*(.35+.65*dp);
   // the silencer is a mooring pole: red and white stripes winding along it
   if(u>.212){float a=atan(y-.062,x)/6.2832,k=fract(a+u*9.-t*.28),e=smoothstep(0.,.03,k)*smoothstep(.53,.5,k);col=mix(vec3(.93,.9,.82),vec3(.72,.07,.09),e);em=col*.12;
    float ring=smoothstep(.006,.003,abs(u-.47))+smoothstep(.006,.003,abs(u-.235));col=mix(col,vec3(.95,.68,.2),clamp(ring,0.,1.));em+=vec3(.3,.8,.8)*w*.14;}
   col*=.62+.62*l;`},
  midnight:{gun:5,calm:9.,glsl:`
   float g=smoothstep(.36,.46,l)*step(abs(c.r-c.b),.12);float cloth=fb(vec2(u*5.+t*.05,y*14.+x*9.));
   col=mix(vec3(.13,.05,.33),vec3(.3,.1,.52),cloth);em=vec3(.28,.08,.6)*smoothstep(.45,.8,fb(vec2(u*4.-t*.16,y*11.+t*.07)))*.55;
   // gold stars that twinkle one by one, and small crescent moons
   for(int i=0;i<2;i++){float S=i==0?12.5:25.;vec2 q=vec2(u,y+x*.5)*S+float(i)*5.3+vec2(t*.1,0.),id=floor(q),f=fract(q)-.5;float r=h2(id);f+=(vec2(h2(id+3.1),h2(id+7.7))-.5)*.4;
    if(r>.56){float tw=.35+.65*pow(.5+.5*sin(t*(1.4+r*2.6)+r*40.),2.);vec2 z=abs(f);float st=smoothstep(.2,.0,(z.x+z.y+min(z.x,z.y)*5.)*.72);vec3 k=r>.9&&i==0?vec3(.0):vec3(1.,.8,.32);col=mix(col,vec3(1.,.82,.35),st*.9);em+=k*st*tw*1.5;
     if(r>.9&&i==0){float m=smoothstep(.26,.22,length(f))*smoothstep(.2,.24,length(f-vec2(.11,.05)));col=mix(col,vec3(1.,.86,.45),m);em+=vec3(.9,.65,.2)*m*.6;}}}
   // now and then a shooting star runs up the barrel
   {float n=floor(t/3.2),k=fract(t/3.2)*2.2,hd=-.5+k*1.5,yy=.03+.05*h1(n);float tr=smoothstep(.34,0.,hd-u)*step(u,hd)*smoothstep(.006,.001,abs(y-yy-(u-.2)*.05));em+=vec3(.95,.9,1.)*tr*1.6;em+=vec3(1.,.95,.8)*exp(-length(vec2(u-hd,(y-yy-(u-.2)*.05)*1.6))*95.)*1.6;}
   col=mix(col,vec3(.93,.68,.24)*(.7+.5*l),g);em*=1.-g;if(c.b>c.r*1.7&&c.b>.12){col=vec3(.5,.2,.9);em=vec3(.45,.2,1.)*(.6+.3*sin(t*2.));}
   col*=.7+.5*l;`},
  bloom:{gun:7,calm:.0985,glsl:`
   float cap=step(c.b*1.35,c.r)*step(l,.3); // hide and bronze become mushroom
   float k=floor((u+.5)/.34),cu=(k+.5)*.34-.5;vec2 q=vec2(u-cu,(y-.03)*1.25+x*.4);float r=length(q),a=atan(q.y,q.x)*(mod(k,2.)<.5?1.:-1.);
   float sp=a*1.9099+r*34.-t*1.1+.55*fb(q*26.);float b=fract(sp/6.),e=b*6.,f=smoothstep(.0,.34,fract(e));int i=int(floor(e));
   vec3 A=i==0?vec3(.98,.24,.36):i==1?vec3(1.,.55,.13):i==2?vec3(1.,.86,.2):i==3?vec3(.28,.76,.36):i==4?vec3(.14,.62,.86):vec3(.6,.28,.82),P=i==1?vec3(.98,.24,.36):i==2?vec3(1.,.55,.13):i==3?vec3(1.,.86,.2):i==4?vec3(.28,.76,.36):i==5?vec3(.14,.62,.86):vec3(.6,.28,.82);
   col=mix(P,A,f);float cr=smoothstep(.16,.0,abs(fract(e)-.06))*(.35+.65*fb(q*60.));col=mix(col,vec3(1.,.96,.88),cr*.7);col*=.84+.3*fb(vec2(u,y)*85.);em=col*(.16+.12*sin(t*1.7+r*20.));col*=.62+.5*l;
   if(cap>.5){col=vec3(.74,.08,.07)*(.8+l*1.6);vec2 m=vec2(u,y*1.05+x*.5)*26.,id=floor(m),g=fract(m)-.5+(vec2(h2(id),h2(id+5.))-.5)*.35;float R=.17+.15*h2(id+9.),d=smoothstep(R,R-.06,length(g));float pu=.5+.5*sin(t*2.1+h2(id)*6.28);col=mix(col,vec3(1.,.95,.84),d);em=mix(vec3(.12,.0,.0),vec3(.55,.9,.62)*pu*.75,d);}`},
  dropin:{gun:1,calm:.0885,glsl:`
   float grip=step(c.b*1.5,c.r)*step(u,.0),steel=step(.42,l)*step(abs(c.r-c.b),.06);
   float bk=u-.33,T_=0.;vec2 q=vec2(u*17.+t*2.1,(y+x*.35)*30.);float n=fb(q*vec2(.55,1.)+vec2(0.,t*.3)),tg=.5+.5*sin((y+x*.3)*150.+n*5.+sin(t*1.3)*.8);
   T_=(u+.07)/.4+.34*(n-.5)+.3*(tg-.5)+.03*sin(t*5.+u*30.); // fire runs back from the muzzle in long tongues
   float fl=smoothstep(.5,.53,T_),in_=smoothstep(.6,.63,T_),hot=smoothstep(.82,1.05,T_+.12*n);
   col=vec3(.035,.03,.04)+l*.12;col=mix(col,vec3(1.,.68,.12),fl);col=mix(col,vec3(.9,.13,.06),in_);col=mix(col,vec3(1.,.45,.08),hot);em=col*(fl*.5+hot*.45);
   if(steel>.5){float a=atan(y-.036,x),z=fract(u*13.+.5*sin(a*3.+t*1.2)+t*.5);float s=smoothstep(.5,.54,z)*smoothstep(1.,.9,z);col=mix(vec3(.1,.08,.1),vec3(1.,.6,.1),s);col=mix(col,vec3(.9,.15,.05),smoothstep(.6,.64,z)*smoothstep(.94,.86,z));em=col*s*.5;}
   // the grip: his checkerboard, rolling by
   if(grip>.5){vec2 k=vec2(u*1.05+(y*.34),y)*62.+vec2(0.,t*.55);float ch=mod(floor(k.x)+floor(k.y),2.);col=mix(vec3(.035),vec3(.95,.93,.88),ch);em=col*.06;}
   else col*=.75+.5*l;`},
  // ----- found only in fossils -----
  amber:{gun:3,calm:.113,glsl:`
   // honey lit from inside, with bubbles drifting up it and small bugs that have been there a while
   float d=fb(vec2(u*9.+t*.05,y*11.+x*6.)),f2=fb(vec2(u*21.-t*.07,y*24.)+d*2.);col=mix(vec3(.34,.09,.01),vec3(1.,.56,.08),smoothstep(.25,.8,d*.75+f2*.35));em=vec3(1.,.42,.04)*(.10+.34*smoothstep(.45,.85,d))*(.8+.2*sin(t*1.3+u*9.));
   {vec2 q=vec2(u+x*.3,y)*34.-vec2(0.,t*.22),id=floor(q),g=fract(q)-.5+(vec2(h2(id),h2(id+4.))-.5)*.5;float R=.05+.13*h2(id+8.),r=length(g);if(h2(id+2.)>.55){float ring=smoothstep(.05,.0,abs(r-R));col=mix(col,vec3(1.,.88,.5),ring*.75);em+=vec3(1.,.7,.25)*(ring*.25+smoothstep(.04,.0,length(g-vec2(-.35,.35)*R))*.8);}}
   {vec2 q=vec2(u*1.+.02,y*1.1+x*.2)*13.5,id=floor(q),g=fract(q)-.5;float a=h2(id+1.)*6.28;g=mat2(cos(a),-sin(a),sin(a),cos(a))*g;if(h2(id+6.)>.62){float b=length(g*vec2(1.,2.3)-vec2(-.05,0.))-.11;b=min(b,length(g-vec2(.1,0.))-.05);float lg=abs(abs(g.y)-abs(g.x*1.2-.03*sin(g.x*60.))-.03);b=min(b,max(lg-.008,max(abs(g.x)-.1,abs(g.y)-.19)));float k=smoothstep(.014,.0,b);col=mix(col,vec3(.07,.025,.01),k);em*=1.-k;}}
   if(l<.12){col=mix(col,vec3(.1,.035,.01),.45);em*=.55;}else if(l>.4){col=vec3(1.,.74,.3)*(.55+l*.6);em=col*.1;}col*=.72+.7*l;`},
  bonebed:{gun:1,calm:.0885,glsl:`
   // layers of desert rock with bones in them; a slow lamp passes along and the bones answer it
   float w=y*64.+2.2*fb(vec2(u*8.,y*5.))+x*9.,s=fract(w),k=h1(floor(w));col=mix(vec3(.50,.24,.12),vec3(.80,.55,.30),k);col=mix(col,vec3(.34,.15,.09),smoothstep(.16,.0,s)*.8);col*=.8+.35*fb(vec2(u*90.,y*90.));
   float lamp=exp(-pow((u-(-.16+.56*(.5+.5*sin(t*.8))))*9.,2.)),bn=0.;
   {float z=u*30.,i=floor(z),c_=(fract(z)-.5),arc=.018+.018*sin(i*.55+1.);bn=max(bn,smoothstep(.17,.09,abs(c_+(y-.03)*7.*sin(i)))*step(abs(y-.028-arc*.3),.034+.006*sin(i*2.)));bn=max(bn,smoothstep(.008,.005,abs(y-.045-.006*sin(u*26.)))*(.75+.25*cos(u*190.)));}
   if(u<.0){vec2 q=vec2(u*1.1+y*.34,y)*30.,id=floor(q),g=fract(q)-.5;float a=h2(id)*3.14;g=mat2(cos(a),-sin(a),sin(a),cos(a))*g;float b=max(abs(g.x)-.26,abs(g.y)-.05);b=min(b,length(vec2(abs(g.x)-.26,abs(g.y)-.055))-.075);bn=smoothstep(.02,.0,b)*step(.3,h2(id+3.));}
   col=mix(col,vec3(.96,.89,.70)*(.8+.3*fb(vec2(u*70.,y*70.))),bn);em=vec3(1.,.62,.22)*lamp*(.08+.62*bn);if(l>.42&&bn<.3)col=mix(col,vec3(.86,.66,.38),.45);col*=.66+.65*l;`},
  ammolite:{gun:7,calm:.0985,glsl:`
   // opal shell: cracked plates whose colour runs round the rainbow as the gun turns and the light moves
   vec2 q=vec2(u*15.,y*19.+x*12.),ip=floor(q),fp=fract(q);float a=8.,b=8.;vec2 best=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=vec2(h2(ip+g),h2(ip+g+17.));float d=length(g+.15+.7*o-fp);if(d<a){b=a;a=d;best=ip+g;}else if(d<b)b=d;}
   float e=smoothstep(.02,.09,b-a),v=abs(dot(normalize(vNormal),normalize(vViewPosition))),hu=h2(best)*.45+v*.75+u*.55+t*.07+.25*fb(q*.7);vec3 rb=.5+.5*cos(6.2832*(hu+vec3(0.,.33,.67)));rb=pow(rb,vec3(1.35));
   col=mix(vec3(.10,.05,.035),rb*(.62+.5*fb(q*4.)),e);em=rb*e*(.16+.3*pow(v,3.)*(.6+.4*sin(t*1.6+h2(best)*6.28)));
   float wood=step(c.b*1.35,c.r)*step(l,.66);if(wood>.5&&c.r<.5){col=mix(vec3(.16,.09,.06),col,.35);em*=.35;}else if(c.r>.6&&c.b<.4&&c.g>.5){col=vec3(.95,.74,.34)*(.6+.5*l);em=vec3(0.);}col*=.7+.5*l;`}};
 const mats={},LIB=`varying vec3 vG;uniform float uT;
float h1(float n){return fract(sin(n*91.17+3.1)*4375.85);}float h2(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.58+ns(p*2.1+5.2)*.28+ns(p*4.3+1.7)*.14;}
float caus(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h2(i+g),h2(i+g+17.));o=.5+.42*sin(t+6.2832*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return pow(1.-smoothstep(0.,.3,b-a),2.);}
`;
 function material(id){if(mats[id])return mats[id];const S=LIST[id],m=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x2a2624,shininess:38,emissive:0x0c0a0c});
  m.onBeforeCompile=s=>{s.uniforms.uT=BODY.UT;s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vG=position;');
   s.fragmentShader=LIB+'vec3 gEm;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb,col=c,em=vec3(0.);float x=vG.x,y=vG.y,u=-vG.z,t=uT,l=max(c.r,max(c.g,c.b));
  if(c.r>.8&&c.g<.3){em=c*.5;}else{${S.glsl}
   float ck=smoothstep(${S.calm.toFixed(4)},${(S.calm+.004).toFixed(4)},y)*(1.-step(${(S.to||9).toFixed(3)},u));col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*.28+col*.1+.03,ck);em*=1.-ck;}
  diffuseColor.rgb=col;gEm=em;}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=gEm;')};
  m.customProgramCacheKey=()=>'gunskin-'+id;return mats[id]=m}
 // "id,id": one skin for each gun, anything unknown is ignored
 const read=s=>{const o={};for(const id of String(s||'').split(',').slice(0,8))if(Object.prototype.hasOwnProperty.call(LIST,id))o[LIST[id].gun]=id;return o};
 // puts them on any soldier: you, other players, the kill cam's double, the menu figure
 function wear(o,s){const want=read(s);o.gs=Object.values(want).join();for(const id in LIST){const i=LIST[id].gun,m=o.models&&o.models[i],w=m&&m.children[1];if(!w)continue;const mat=want[i]?material(want[i]):gunMatFor(i);w.material=mat;if(m.pump)m.pump.material=mat;if(m.lever)m.lever.material=mat;const r=o.rig&&o.rig[i];if(r&&r.mag)r.mag.material=mat}}
 return{LIST,material,read,wear}})();
