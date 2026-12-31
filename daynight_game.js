// ---------- Day/night in the game (Car Park, Canal and SouthWood): the clock moves the lights, fog and sky tint; nothing else ----------
// Settings > View > Day/night: Off puts the original sunset look back exactly. Not tied to hit boxes, bullets, enemies or the network.
const DNG=(()=>{
 const dn=DayNight.create({THREE,scene,hemi,sun,fill,fog:scene.fog,startHour:18.8,multiplier:60,fixedDir:true});
 const WHITE=new THREE.Color(1,1,1),gameFog=new THREE.Color(),sunset=new THREE.Color(0xff8a50),tint=new THREE.Color(),SUNSET=18.8;let was=false,last=performance.now(),skyMat=null;
 const circ=(a,b)=>{const d=Math.abs(a-b)%24;return Math.min(d,24-d)};
 function step(){const on=cfg.dn>0&&mapId==='carpark',now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  // on the range the lamps are dark and out of sight but still count as lights: a different number of lights would make the browser rebuild every shader, twice per visit
  if(mapId==='range'){if(was)for(const l of lamps){l.pl.intensity=0;l.g.visible=true;l.po.visible=l.head.visible=false}return}
  // Canal and SouthWood: the same clock and the same six lamps, moved to its own posts. Off is a fixed night on Canal, a fixed sunset on SouthWood
  const cm=codeMap();if(cm){const go=cfg.dn>0;if(go){was=true;lampsOn(true);place(cm.LAMPS,19);dn.multiplier=cfg.dn;dn.bright=cfg.bright;dn.update(state==='play'||state==='dead'||state==='menu'?dt:0);lampLevel(.34)}else if(was){was=false;lampsOn(false)}
   cm.look(go?dn.hour:cm.NIGHT,go?lk_:cm===CANAL?1:0);return}
  if(!on){if(was){was=false;lampsOn(false);ART.light();applyGraphics();ART.sky.material.color.setRGB(1,1,1);ART.embers.material.opacity=.85}return}
  was=true;lampsOn(true);place(SPOTS);dn.multiplier=cfg.dn;dn.bright=cfg.bright;gameFog.copy(scene.fog.color);
  dn.update(state==='play'||state==='dead'||state==='menu'?dt:0);
  // the game's own view-dependent haze counts near sunset, the table's fog colour elsewhere
  const w=Math.min(1,circ(dn.hour,SUNSET)/2.5),k=w*w*(3-2*w);scene.fog.color.lerp(gameFog,1-k);scene.background.copy(scene.fog.color);
  // the painted sky is a sunset: tint it by how far the table's horizon is from that
  tint.setRGB(Math.min(3,dn.skyHorizon.r/sunset.r),Math.min(3,dn.skyHorizon.g/sunset.g),Math.min(3,dn.skyHorizon.b/sunset.b));
  ART.sky.material.color.copy(WHITE).lerp(tint,Math.min(1,circ(dn.hour,SUNSET)/1.2));
  ART.embers.material.opacity=.85*(.35+.65*dn.night);
  lampLevel(1)}
 function lampLevel(k){const lk=Math.max(0,Math.min(1,(dn.night-.25)/.4));lk_=lk*lk*(3-2*lk);for(const l of lamps){l.pl.intensity=lk_*2.2*k;l.head.material.color.setRGB(.25+.75*lk_,.2+.55*lk_,.12+.2*lk_)}}

 // street lamps: six warm lights on poles in open ground (checked free of walls and cover). They stay at zero by day and fade up as the clock gets dark, so Day/night and the lamps are one setting
 const SPOTS=[[-24,-24],[24,-24],[-21,24],[28,16],[1,2],[-34,0]],lamps=[];let lk_=0,lampMade=false;
 let spotsNow=null;function place(sp,reach=48){if(spotsNow===sp)return;spotsNow=sp;lamps.forEach((l,i)=>{l.g.position.set(sp[i][0],0,sp[i][1]);l.pl.distance=reach})}
 function lampsOn(on){if(on&&!lampMade){lampMade=true;const pole=new THREE.CylinderGeometry(.09,.12,7,6),headG=new THREE.SphereGeometry(.34,8,6),poleM=new THREE.MeshLambertMaterial({color:0x2a2622});
  for(const[x,z]of SPOTS){const g=new THREE.Group();g.position.set(x,0,z);const po=new THREE.Mesh(pole,poleM);po.position.y=3.5;g.add(po);
   const head=new THREE.Mesh(headG,new THREE.MeshBasicMaterial({color:0x403020}));head.position.y=7.1;g.add(head);
   const pl=new THREE.PointLight(0xffb066,0,48,1.3);pl.position.y=6.9;g.add(pl);scene.add(g);lamps.push({g,pl,head,po})}}
  for(const l of lamps){l.g.visible=on;l.po.visible=l.head.visible=true}}
 const tick=ART.tick;ART.tick=function(){tick();step()};
 return{dn,step}})();
