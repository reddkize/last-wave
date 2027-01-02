// ---------- your reload: the gun comes out to the side, both arms move and the magazine is real.
// Visual only: the timing comes from P.reload, so gameplay is unchanged ----------
const RIG=(()=>{const{HOLD}=CHARS.kit;
 const UP=new THREE.Vector3(0,1,0),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const shellMat_=new THREE.MeshLambertMaterial({color:0xd9a441,emissive:0x6a4200});
 function setup(o){
  o.rig=o.models.map((m,i)=>{if(i===2)return null;const arm=m.children[0],w=m.children[1],h=HOLD[i];
   const live=new THREE.Group();live.visible=false;m.add(live);
   const bone=()=>new THREE.Object3D(),palm=bone; // never drawn: the skeleton reads the hands from here
   let mag=null;if(i===0||i===3||i===8){const sk=i===3?cfg.smgSkin||'':'';w.geometry=WEAPON_GEO[i](true,sk||undefined);mag=new THREE.Mesh(magGeoFor(i,sk),w.material);mag.castShadow=true;w.add(mag)}
   const shell=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.11,8),shellMat_);shell.visible=false;live.add(shell);
   return{arm,w,live,upperR:bone(.095,.072),foreR:bone(.075,.055),upperL:bone(.095,.072),foreL:bone(.075,.055),handR:palm(),handL:palm(),mag,shell,
    home:V3(...h.at),size:h.size,grip:BODY.GRIP[i][0].clone(),rest:BODY.GRIP[i][1].clone(),
    shR:V3(.34,.54,.1),shL:V3(-.32,.48,0)}})}
 const D=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),HR=new THREE.Vector3(),HL=new THREE.Vector3(),EL=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3();
 function span(mesh,a,b){D.subVectors(b,a);const len=D.length();mesh.position.copy(a).addScaledVector(D,.5);mesh.scale.set(1,Math.max(.05,len),1);mesh.quaternion.setFromUnitVectors(UP,D.normalize())}
 const ease=k=>k*k*(3-2*k),clamp=k=>Math.max(0,Math.min(1,k));
 // where your left hand goes: [time, point, what it holds]. Points on the gun move with the gun; the pouch is on your hip
 function keys(i,r,shells){const gun=(u,y,x=0)=>({g:true,v:V3(r.home.x+x,r.home.y+y*r.size,r.home.z-u*r.size)}),body=(x,y,z)=>({g:false,v:V3(x,y,z)});
  const R={g:true,v:r.rest},POUCH=body(-.23,-.05,-.2),AWAY=body(-.04,.1,-.38);
  if(i===0)return[[0,R],[.14,gun(.17,-.2)],[.27,gun(.19,-.46),'mag'],[.36,AWAY],[.5,POUCH],[.53,POUCH,'mag'],[.68,gun(.18,-.46),'mag'],[.75,gun(.17,-.19),'mag'],[.8,gun(-.02,.13,-.08)],[.89,gun(-.2,.13,-.08)],[1,R]];
  if(i===3)return[[0,R],[.11,gun(.13,-.18)],[.21,gun(.13,-.38),'mag'],[.32,AWAY],[.44,POUCH],[.47,POUCH,'mag'],[.58,gun(.13,-.38),'mag'],[.65,gun(.13,-.17),'mag'],[.73,gun(.38,.24,-.14)],[.8,gun(.34,.09,-.02)],[.87,gun(.36,.27,-.12)],[1,R]];
  if(false){const k=[[0,R]],n=Math.max(1,shells),each=.76/n;for(let s=0;s<n;s++){const t=.1+s*each;k.push([t,POUCH,'shell'],[t+each*.55,gun(.12,-.09),'shell'],[t+each*.75,gun(.14,-.01)])}k.push([.9,gun(.36,-.01)],[.95,gun(.22,-.01)],[1,R]);return k}
  if(i===8)return[[0,R],[.12,gun(-.09,-.2)],[.23,gun(-.13,-.42),'mag'],[.33,AWAY],[.45,POUCH],[.48,POUCH,'mag'],[.6,gun(-.13,-.38),'mag'],[.67,gun(-.09,-.19),'mag'],[.77,gun(-.06,.12,-.05)],[.86,gun(-.11,.11,-.05)],[1,R]];
  if(i===5||i===4||i===1||i===7)return[[0,R],[.22,POUCH,'shell'],[.62,gun(.06,.16,-.06),'shell'],[.78,gun(.04,.1,-.02)],[1,R]];
  return[[0,R],[.14,gun(.03,.05,-.08)],[.3,POUCH],[.34,POUCH,'shell'],[.52,gun(0,.07,-.1),'shell'],[.62,gun(.02,.05,-.05)],[.76,gun(0,.03,-.12)],[1,R]]}
 function plant(o,r,k){const side=o.shoulder||1,sd=o.braceSide,yw=o.g.rotation.y,
   lx=sd?-sd*.8:-side*.62,lz=sd?-.12:.28,c=Math.cos(yw),s=Math.sin(yw);
  B.set(o.g.position.x+lx*c+lz*s,o.g.position.y+.09,o.g.position.z-lx*s+lz*c);
  o.g.updateMatrixWorld(true);r.arm.parent.worldToLocal(B);
  // never stretch the arm past its own length
  B.sub(r.shL);if(B.length()>.74)B.setLength(.74);B.add(r.shL);
  HL.copy(r.rest).lerp(B,k);HR.copy(r.grip);
  EL.copy(r.shR).add(HR).multiplyScalar(.5);EL.x+=.1;EL.y-=.12;span(r.upperR,r.shR,EL);span(r.foreR,EL,HR);r.handR.position.copy(HR);
  EL.copy(r.shL).add(HL).multiplyScalar(.5);EL.x-=.09*k+.1*(1-k);EL.y-=.2-.12*k;EL.z+=.05*k-.06*(1-k);span(r.upperL,r.shL,EL);span(r.foreL,EL,HL);r.handL.position.copy(HL)}
 // both arms out straight with the weapon at eye level (the backward slide)
 const AIM=new THREE.Vector3(),aimHold=i=>AIM.set(.1,.72,i===1||i===8?-.7:-.56);
 function reach(r,i,k){const to=aimHold(i);r.w.position.copy(r.home).lerp(to,k);HR.copy(r.grip).sub(r.home).add(r.w.position);
  // support hand: under the barrel for long guns, cupped under the firing hand for the pistol
  if(i===1||i===8)HL.copy(r.rest).sub(r.home).add(r.w.position);else HL.set(r.w.position.x,r.w.position.y-.03*r.size,r.w.position.z-.2*r.size);
  EL.copy(r.shR).add(HR).multiplyScalar(.5);EL.x+=.07;EL.y-=.09;span(r.upperR,r.shR,EL);span(r.foreR,EL,HR);r.handR.position.copy(HR);
  EL.copy(r.shL).add(HL).multiplyScalar(.5);EL.x-=.08;EL.y-=.1;span(r.upperL,r.shL,EL);span(r.foreL,EL,HL);r.handL.position.copy(HL)}
 function step(o,dt,i){const r=o.rig&&o.rig[i];if(!r)return;const w=WEAPONS[i],on=o===me&&P.reload>0&&P.weapon===i;
  // sliding: the free hand leaves the gun and skims the ground, when it is on the low side
  const brace=!on&&o.brace>.05&&(!o.braceSide||o.braceSide===o.shoulder)?o.brace:0;
  const ext=!on&&o.extend>.03?o.extend:0;
  r.live.visible=on||brace>0||ext>0;r.hold=null;r.arm.visible=!r.live.visible;r.shell.visible=false;
  if(!on){r.w.position.copy(r.home);r.w.rotation.set(0,0,0);if(r.mag){r.mag.visible=true;r.mag.position.set(0,0,0)}
   if(ext){reach(r,i,ext);return}
   if(brace>0)plant(o,r,brace);return}
  const p=clamp(1-P.reload/w.reload),env=ease(clamp(Math.min(p/.11,(1-p)/.11)));
  // gun out past your shoulder, muzzle up and away, turned so you see its side
  const pistol=i===1||i===8;E.set((pistol?.45:.5)*env,(pistol?-.5:-.95)*env,(i===0||i===3?-.35:-.15)*env);
  r.w.rotation.copy(E);r.w.position.copy(r.home);const hu=o.hero&&o.hero.shown;r.w.position.x+=(hu?pistol?.06:.05:pistol?.24:.3)*env;r.w.position.y+=(hu?.06:.1)*env;r.w.position.z+=(hu?pistol?.04:.13:-.04)*env; // human arms: the gun stays within their reach
 
  const slap=i===3&&p>.8?clamp(1-(p-.8)/.09):0;r.w.rotation.x-=.35*slap;r.w.position.y-=.08*slap;
  const seat=i===0?.75:i===3?.65:i===8?.67:2;if(p>seat&&p<seat+.07)r.w.position.y+=.05*(1-(p-seat)/.07);
  Q.copy(r.w.quaternion);const onGun=(v,out)=>out.copy(v).sub(r.home).applyQuaternion(Q).add(r.w.position);
  const k=keys(i,r,P.shellsToLoad||1);let n=1;while(n<k.length-1&&k[n][0]<p)n++;const a=k[n-1],b=k[n],f=ease(clamp((p-a[0])/(b[0]-a[0]||1)));
  const at=(q,out)=>q.g?onGun(q.v,out):out.copy(q.v);at(a[1],A);at(b[1],B);HL.copy(A).lerp(B,f);
  const holds=b[2]||(f<.9&&a[2])||null;
  onGun(r.grip,HR);
  EL.copy(r.shR).add(HR).multiplyScalar(.5);EL.x+=.1;EL.y-=.12;span(r.upperR,r.shR,EL);span(r.foreR,EL,HR);r.handR.position.copy(HR);
  EL.copy(r.shL).add(HL).multiplyScalar(.5);EL.x-=.1;EL.y-=.2;EL.z-=.06;span(r.upperL,r.shL,EL);span(r.foreL,EL,HL);r.handL.position.copy(HL);
  r.hold=holds; // the new bodies close their fingers round it
  if(holds==='shell'){r.shell.visible=true;r.shell.position.set(HL.x+.01,HL.y+.052,HL.z-.03);r.shell.rotation.set(Math.PI/2,0,0)}
  if(r.mag){const out=i===0?.14:.11;r.mag.visible=p<out||p>=seat||holds==='mag';
   if(holds==='mag'&&p<seat){const home=i===0?[.17,-.19]:i===8?[-.09,-.17]:[.13,-.17];D.copy(HL).sub(r.w.position).applyQuaternion(Q.invert()).divideScalar(r.size);r.mag.position.set(D.x,D.y-home[1],D.z+home[0])}
   else r.mag.position.set(0,0,0)}}
 return{setup,step,aimHold}})();
