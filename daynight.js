// ---------- Last Wave day/night: standalone time-of-day lighting ----------
// Drives the lights and fog the game already has (hemisphere, sun, fill, fog, background). It adds no lights, no shadows, no
// render passes and does no allocation per frame: one update is a few colour blends and three light writes (measured by the demo).
// It changes only how things look. Nothing in it touches collision, aiming, bullets or the raiders' behaviour.
//   const dn=DayNight.create({scene,hemi,sun,fill,fog:scene.fog,startHour:18.8,multiplier:30});
//   each frame:  dn.update(dt)          dn.setMultiplier(60)      dn.setHour(21.5)      dn.paused=true
//   read:        dn.hour  dn.night (0 day .. 1 full night)  dn.lamps (0 off .. 1 on)  dn.skyTop/skyHorizon (THREE.Color, to tint a sky)
(function(g){
 const SPEEDS=[1,10,15,30,60,120,360,720],DAY=86400;
 // hour, hemisphere sky, hemisphere ground, hemisphere intensity, sun colour, sun intensity, fill colour, fill intensity, fog, sky top, sky horizon
 const K=[
  [0,   0x1a2250,0x080810,.40, 0x7f9bff,.30, 0x2a3a80,.24, 0x0b0f22, 0x04061a,0x141c3c],
  [4.8, 0x2a3066,0x0c0c18,.42, 0x8aa0ff,.28, 0x30407a,.20, 0x141a34, 0x080c28,0x2a2c52],
  [5.8, 0x6a5088,0x2a1a24,.45, 0xff9a70,.35, 0x5a4a90,.28, 0x7a4a64, 0x28306a,0xe08a70],
  [6.8, 0xffa878,0x4a2a30,.70, 0xffb070,.80, 0x7a8aff,.30, 0xe89a70, 0x5a78c0,0xffc090],
  [9,   0xbfd8ff,0x6a5a4a,.95, 0xfff0d0,1.00,0x9ab0ff,.35, 0xcfd8e8, 0x4a86e0,0xcfe0f4],
  [13,  0xd8ecff,0x7a6a58,1.05,0xfffbe8,1.10,0xa8c0ff,.35, 0xd8e4f0, 0x3c7ede,0xd0e6fa],
  [16.5,0xffe0b0,0x7a5a40,1.00,0xffd090,1.00,0xff9a70,.40, 0xe6c8a0, 0x4a78c0,0xf4d4a0],
  [18.8,0xd2bce8,0x5c3e32,1.05,0xff9a48,1.15, 0x7c80e4,.34, 0xc47858, 0x3a3a78,0xff8a50],
  [20,  0x7a5090,0x2a2038,.55,0xc86a70,.45, 0x6a50c0,.40, 0x4a2c58, 0x1a2050,0x8a4a70],
  [21.5,0x2a3070,0x0c0c18,.44,0x8aa0ff,.30, 0x30407a,.22, 0x141a38, 0x080c2c,0x2a3060],
  [24,  0x1a2250,0x080810,.40, 0x7f9bff,.30, 0x2a3a80,.24, 0x0b0f22, 0x04061a,0x141c3c]];
 const C=(THREE)=>K.map(k=>({h:k[0],hs:new THREE.Color(k[1]),hg:new THREE.Color(k[2]),hi:k[3],sc:new THREE.Color(k[4]),si:k[5],fc:new THREE.Color(k[6]),fi:k[7],fog:new THREE.Color(k[8]),top:new THREE.Color(k[9]),hor:new THREE.Color(k[10])}));
 const sm=t=>t*t*(3-2*t);
 function create(o){
  const THREE=o.THREE||g.THREE,keys=C(THREE),d={hour:o.startHour??18.8,multiplier:o.multiplier??30,paused:false,night:0,lamps:0,
   skyTop:new THREE.Color(),skyHorizon:new THREE.Color(),sunDir:new THREE.Vector3(),speeds:SPEEDS,onLamps:o.onLamps||null,bright:o.bright??1};
  let lastLamp=-1,seg=0;const tmp=new THREE.Color(),sunDist=o.sunDistance??120,az=o.azimuth??-0.9,tilt=o.tilt??0.35;
  d.setMultiplier=m=>{d.multiplier=m};
  d.setHour=h=>{d.hour=((h%24)+24)%24;apply()};
  d.dayLength=()=>DAY/d.multiplier; // real seconds for one full day
  function apply(){
   const h=d.hour;while(seg<keys.length-2&&h>=keys[seg+1].h)seg++;while(seg>0&&h<keys[seg].h)seg--;
   const a=keys[seg],b=keys[seg+1],t=sm((h-a.h)/(b.h-a.h));
   const L=(x,y)=>x+(y-x)*t,bright=d.bright;
   if(o.hemi){o.hemi.color.copy(a.hs).lerp(b.hs,t);o.hemi.groundColor.copy(a.hg).lerp(b.hg,t);o.hemi.intensity=L(a.hi,b.hi)*bright}
   // sun by day, moon by night: one light, colour and strength from the table, direction follows the clock
   const sunUp=Math.sin((h-6.3)/12.7*Math.PI),moonUp=Math.sin((h<6.3?h+24-18.9:h-18.9)/11.4*Math.PI);
   const el=h>=6.3&&h<=19?Math.max(.05,sunUp):Math.max(.25,moonUp*.7),ph=((h-12)/24)*Math.PI*2+az;
   d.sunDir.set(Math.sin(ph)*Math.cos(el),el+tilt*.2,Math.cos(ph)*Math.cos(el)).normalize();
   if(o.sun){o.sun.color.copy(a.sc).lerp(b.sc,t);o.sun.intensity=L(a.si,b.si)*bright;if(!o.fixedDir)o.sun.position.copy(d.sunDir).multiplyScalar(sunDist)}
   if(o.fill){o.fill.color.copy(a.fc).lerp(b.fc,t);o.fill.intensity=L(a.fi,b.fi)*bright}
   tmp.copy(a.fog).lerp(b.fog,t);if(o.fog)o.fog.color.copy(tmp);if(o.scene&&o.scene.background&&o.scene.background.isColor)o.scene.background.copy(tmp);
   d.skyTop.copy(a.top).lerp(b.top,t);d.skyHorizon.copy(a.hor).lerp(b.hor,t);
   // 0 in daylight, 1 deep in the night; street lamps and window glow follow it
   d.night=h>=20.2||h<5?1:h>=19?(h-19)/1.2:h>=5&&h<6.2?1-(h-5)/1.2:0;d.lamps=Math.min(1,d.night*1.6);
   if(d.onLamps&&Math.abs(d.lamps-lastLamp)>.01){lastLamp=d.lamps;d.onLamps(d.lamps)}
   if(d.sky)d.sky.update()}
  // optional gradient dome: one draw call, two colours updated each frame
  d.makeSky=(radius=300)=>{const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:d.skyTop},hor:{value:d.skyHorizon}},
    vertexShader:'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top;uniform vec3 hor;varying float y;void main(){gl_FragColor=vec4(mix(hor,top,pow(clamp(y,0.,1.),.55)),1.);}'});
   const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,24,14),m);mesh.frustumCulled=false;mesh.renderOrder=-10;d.sky={mesh,update(){}};return mesh};
  // optional stars: one Points draw, fade in with the night
  d.makeStars=(n=360,radius=290)=>{const p=new Float32Array(n*3);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const u=r()*6.2832,v=.08+r()*.92,q=Math.sqrt(1-v*v);p.set([Math.cos(u)*q*radius,v*radius,Math.sin(u)*q*radius],i*3)}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));const mat=new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}),pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=-9;
   const prev=d.sky?d.sky.update:null;d.stars=pts;const u=()=>{mat.opacity=Math.max(0,d.night-.15)*.9;pts.visible=mat.opacity>.01};d.sky=d.sky||{};const old=d.sky.update||(()=>{});d.sky.update=()=>{old();u()};return pts};
  d.update=dt=>{if(!d.paused)d.hour=(d.hour+dt*d.multiplier/3600)%24;apply()};
  d.clock=()=>{const h=Math.floor(d.hour),m=Math.floor((d.hour-h)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
  apply();return d}
 g.DayNight={create,SPEEDS};
})(typeof window!=='undefined'?window:globalThis);
