// ---------- Day/night in the game (Car Park only): the clock moves the lights, fog and sky tint; nothing else ----------
// Settings > View > Day/night: Off puts the original sunset look back exactly. Not tied to hit boxes, bullets, enemies or the network.
const DNG=(()=>{
 const dn=DayNight.create({THREE,scene,hemi,sun,fill,fog:scene.fog,startHour:18.8,multiplier:60,fixedDir:true});
 const WHITE=new THREE.Color(1,1,1),gameFog=new THREE.Color(),sunset=new THREE.Color(0xff8a50),tint=new THREE.Color(),SUNSET=18.8;let was=false,last=performance.now(),skyMat=null;
 const circ=(a,b)=>{const d=Math.abs(a-b)%24;return Math.min(d,24-d)};
 function step(){const on=cfg.dn>0&&mapId==='carpark',now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  if(!on){if(was){was=false;ART.light();applyGraphics();ART.sky.material.color.setRGB(1,1,1);ART.embers.material.opacity=.85}return}
  was=true;dn.multiplier=cfg.dn;dn.bright=cfg.bright;gameFog.copy(scene.fog.color);
  dn.update(state==='play'||state==='dead'||state==='menu'?dt:0);
  // the game's own view-dependent haze counts near sunset, the table's fog colour elsewhere
  const w=Math.min(1,circ(dn.hour,SUNSET)/2.5),k=w*w*(3-2*w);scene.fog.color.lerp(gameFog,1-k);scene.background.copy(scene.fog.color);
  // the painted sky is a sunset: tint it by how far the table's horizon is from that
  tint.setRGB(Math.min(3,dn.skyHorizon.r/sunset.r),Math.min(3,dn.skyHorizon.g/sunset.g),Math.min(3,dn.skyHorizon.b/sunset.b));
  ART.sky.material.color.copy(WHITE).lerp(tint,Math.min(1,circ(dn.hour,SUNSET)/1.2));
  ART.embers.material.opacity=.85*(.35+.65*dn.night)}
 const tick=ART.tick;ART.tick=function(){tick();step()};
 return{dn,step}})();
