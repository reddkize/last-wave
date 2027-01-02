var HILL=null; // sloping ground, see hillAt
const canvas=document.createElement('canvas');canvas.id='view';document.body.prepend(canvas);
const R=new THREE.WebGLRenderer({canvas,antialias:cfg.aa,desynchronized:cfg.lowlat,powerPreference:'high-performance'});
const scene=new THREE.Scene();scene.background=new THREE.Color(0x120e22);scene.fog=new THREE.Fog(0x120e22,55,cfg.view);
const cam=new THREE.PerspectiveCamera(70,1,0.1,400);cam.rotation.order='YXZ';
const hemi=new THREE.HemisphereLight(0xc8ccff,0x4a3458,1.1),sun=new THREE.DirectionalLight(0xff8ae0,.45),fill=new THREE.DirectionalLight(0x40d8ff,.4);
sun.position.set(-24,40,-18);fill.position.set(5,4,6);scene.add(hemi,sun,fill);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:120});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.002;
const cube=new THREE.BoxGeometry(1,1,1);
const lam=c=>new THREE.MeshLambertMaterial({color:c});

// ---------- map ----------
// LOW: the height of the lowest ground on this map (the Cellar's floor is dug .7 m down)
var LOW=0;
const AX=42,AZ=41,solids=[],looks=[],neons=[];
// the map's solid blocks, sorted into 4 m squares, so a check only looks at what is near it. Same answers as checking them all.
// Outer squares reach to infinity; the grid rebuilds itself if blocks are added
const CELL=4,GW=Math.ceil(AX*2/CELL),GH=Math.ceil(AZ*2/CELL),grid=[];let gridN=-1,stamp=0,seen=new Int32Array(0);
const gx=x=>{const i=Math.floor((x+AX)/CELL);return i<0?0:i>=GW?GW-1:i},gz=z=>{const i=Math.floor((z+AZ)/CELL);return i<0?0:i>=GH?GH-1:i};
function buildGrid(){gridN=solids.length;seen=new Int32Array(gridN);for(let i=0;i<GW*GH;i++)grid[i]=[];
 solids.forEach((b,n)=>{for(let j=gz(b.z0);j<=gz(b.z1);j++)for(let i=gx(b.x0);i<=gx(b.x1);i++)grid[j*GW+i].push(n)})}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function box(x,y,z,w,h,d,c,solid=true){looks.push([x,y+h/2,z,w,h,d,c]);if(solid)solids.push({x0:x-w/2,y0:y,z0:z-d/2,x1:x+w/2,y1:y+h,z1:z+d/2})}
const slab=(x0,z0,x1,z1,y,h,c,solid)=>box((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,c,solid);
const neon=(x,y,z,w,h,d,c)=>neons.push([x,y+h/2,z,w,h,d,c]);
const CYAN=0x22e6ff,PINK=0xff2bd6,LIME=0xb6ff3b,AMBER=0xffa31a,WALL=0x474458,STEEL=0x5b5a6b,DARK=0x23212d;
// stairs: each step is 1 deep and .35 high
function stairs(x,z,dx,dz,w,n,base=0){for(let i=0;i<n;i++){const a=dx?x+dx*i:x,b=dz?z+dz*i:z,x1=dx?a+dx:a+w,z1=dz?b+dz:b+w;
 slab(Math.min(a,x1),Math.min(b,z1),Math.max(a,x1),Math.max(b,z1),base,(i+1)*.35,STEEL);
 neon((a+x1)/2,base+(i+1)*.35,(b+z1)/2,dx?.1:w,.02,dz?.1:w,AMBER)}}
// a crate whose top is h above y: the stepping stones to higher ground
function crate(x,z,y=0,h=1.2,s=1.5){box(x,y,z,s,h,s,0x6b5846);neon(x,y+h,z,s*.7,.02,.12,AMBER)}
function rail(x0,z0,x1,z1,y,c){neon((x0+x1)/2,y,(z0+z1)/2,x1-x0||.08,.04,z1-z0||.08,c)}
// two-storey building: balcony at 4.2, roof at 8.4, two stair routes to each. Both floors have 3.85 m of headroom, so nobody hits a ceiling jumping.
// The ground floor is a proper room: wide doorways front and back, open to the street
function tower(x0,z0,col,glow){const x1=x0+16,z1=z0+14,G=4.2,H=3.85;
 for(const z of[z0,z1-1]){slab(x0,z,x0+5,z+1,0,H,col);slab(x0+11,z,x1,z+1,0,H,col)}
 slab(x0,z0+1,x0+1,z1-1,0,H,col);slab(x1-1,z0+1,x1,z1-1,0,H,col);
 slab(x0,z0,x1,z1,H,.35,DARK);
 for(const x of[x0+3,x0+12]){slab(x,z0+3,x+1,z0+5,G,H,col);slab(x,z0+9,x+1,z0+11,G,H,col)}
 for(const z of[z0+3,z0+10])slab(x0+4,z,x0+12,z+1,G,H,col);
 slab(x0+3,z0+3,x0+13,z0+11,G+H,.35,DARK);
 stairs(x0+2,z0+11,1,0,2,12,G);stairs(x0+14,z0+1,-1,0,2,12,G);
 stairs(x0-2,z0+12,0,-1,2,12);stairs(x1,z0,0,1,2,12);
 // street to balcony
 crate(x0+5,z0-1,0,1.2,2);crate(x0+7,z0-1,0,2.4,2);
 // balcony to roof
 crate(x0+15,z0+5,G);crate(x0+15,z0+6.5,G,2.4);
 // cover
 box(x0+1,G,z1-1,1.4,1.1,1.4,STEEL);box(x0+1,G,z0+1,1.4,1.1,1.4,STEEL);box(x0+8,2*G,z0+7,2.5,1.1,1,STEEL);
 crate(x0+3,z0+4);crate(x0+13,z0+10);box(x0+8,0,z0+7,3,1.2,1,0x5a3d63)}

box(0,-1,0,AX*2+90,1,AZ*2+90,0x2b2934,false);
for(let i=-36;i<=36;i+=6){neon(0,0,i,.12,.02,2.6,CYAN);neon(i,0,0,2.6,.02,.12,PINK)}
slab(-AX-2,-AZ-2,AX+2,-AZ,0,8,WALL);slab(-AX-2,AZ,AX+2,AZ+2,0,8,WALL);slab(-AX-2,-AZ,-AX,AZ,0,8,WALL);slab(AX,-AZ,AX+2,AZ,0,8,WALL);
for(const s of[-1,1]){neon(0,7.4,s*(AZ-.05),AX*2,.12,.05,s<0?CYAN:PINK);neon(s*(AX-.05),7.4,0,.05,.12,AZ*2,s<0?PINK:CYAN)}
for(let i=-5;i<=5;i++)for(const s of[-1,1])for(const flip of[0,1]){
 const h=14+rnd()*30,w=7+rnd()*3,p=i*11,q=s*((flip?AX:AZ)+10+rnd()*8),x=flip?q:p,z=flip?p:q;
 box(x,0,z,w,h,w,0x191724,false);const c=[CYAN,PINK,LIME,AMBER][Math.floor(rnd()*4)];
 for(let k=10;k<h-2;k+=3)if(rnd()<.4)neon(flip?x-s*(w/2+.05):x+rnd()*3-1.5,k,flip?z+rnd()*3-1.5:z-s*(w/2+.05),flip?.1:1.6,.35,flip?1.6:.1,c)}

tower(-32,-19,0x474458,CYAN);tower(14,-19,0x3f4a58,PINK);tower(13,20,0x4d4050,LIME);
// skybridge joins the two north balconies
slab(-16,-7,14,-5,3.85,.35,STEEL);rail(-16,-7,14,-7,3.5,CYAN);rail(-16,-5,14,-5,3.5,PINK);
for(const x of[-9,7])box(x,0,-6,.8,3.85,.8,DARK);box(-1,4.2,-6.5,1.6,1.1,.8,STEEL);
// stepped mounds in the open ground
function mound(x0,z0,x1,z1){for(let k=0;k<3;k++)slab(x0+k,z0+k,x1-k,z1-k,k*.35,.35,[0x343142,0x3a3749,0x413e51][k]);rail(x0+2,z0+2,x1-2,z0+2,1.05,CYAN);rail(x0+2,z1-2,x1-2,z1-2,1.05,PINK)}
mound(-9,-21,9,-9);mound(-7,28,9,40);
box(-3,1.05,-15,3,1.1,1,WALL);box(3,1.05,-14,1,1.1,3,WALL);box(1,1.05,34,4,1.1,1,WALL);
// north terrace with a crashed airliner
slab(-AX,-AZ,AX,-27,0,1.4,0x34313f);rail(-AX,-27,AX,-27,1.4,AMBER);
for(const x of[-36,-4,28])stairs(x,-23,0,-1,8,4);
const HULL=0x8c8da0;
slab(-12,-37,10,-36,1.4,3.85,HULL);slab(-12,-33,-3,-32,1.4,3.85,HULL);slab(1,-33,10,-32,1.4,3.85,HULL);slab(-12,-37,10,-32,5.25,.35,HULL);
for(let x=-10;x<=8;x+=3)neon(x,3.3,-37.03,.7,.6,.05,CYAN);
slab(10,-36,13,-33,1.4,2.8,HULL);slab(11,-35,13,-34,4.2,3,0x7d2f4a);slab(-3,-32,1,-29,2.4,.3,STEEL);crate(-4,-30,1.4);crate(3,-35,1.4,1.2,1.2);
for(const[x,z]of[[-30,-33],[-20,-31],[22,-34],[34,-31]])box(x,1.4,z,4,1.2,1,WALL);
// the two far corners: a raised lookout each, solid right into the corner so there is nowhere to slip in behind. Steps up along the back wall, a low wall to shoot over, a way down the front
for(const e of[-1,1]){const X=(a,b,z0,z1,y,h,c)=>slab(Math.min(e*a,e*b),z0,Math.max(e*a,e*b),z1,y,h,c);
 X(33,AX,-AZ,-33.5,1.4,1.4,0x34313f);stairs(e*29,-AZ+.5,e,0,3,4,1.4);X(33,33.7,-37,-33.5,2.8,1.1,WALL);X(35.4,AX,-34.2,-33.5,2.8,1.1,WALL);X(38,40.5,-38.6,-37.6,2.8,2.4,WALL)}
// south-west terrace
slab(-AX,21,-24,AZ,0,2.1,0x34313f);stairs(-18,29,-1,0,5,6);stairs(-37,15,0,1,5,6);rail(-24,21,-24,AZ,2.1,PINK);rail(-AX,21,-24,21,2.1,PINK);
function container(x,z,w,d,y,c){box(x,y,z,w,2.8,d,c);const long=w>d;
 for(let i=-2;i<=2;i++)box(long?x+i*w/5:x,y+.15,long?z:z+i*d/5,long?.15:w+.08,2.5,long?d+.08:.15,0x2a2833,false);
 neon(x,y+2.45,z,long?w:w+.1,.07,long?d+.1:d,c===0x2f6f73?CYAN:PINK)}
container(-36,36,6,3,2.1,0x8a4a32);crate(-32,36,2.1);crate(-30.5,36,2.1,.8);container(-28,27,3,6,2.1,0x2f6f73);crate(-28,31,2.1);
container(-13,22,3,6,0,0x5d3f7a);crate(-13,26,0,1.2);container(-20,4,6,3,0,0x2f6f73);crate(-16,4,0,1.2);
container(36,6,3,6,0,0x8a4a32);container(36,12,3,6,0,0x2f6f73);container(36,9,3,6,2.8,0x5d3f7a);crate(34,3,0,1.2);crate(36,17.3,0,1.2);crate(36,15.8,0,2.4);
function bus(x,z,turn,c){const w=turn?2.8:11,d=turn?11:2.8;box(x,.35,z,w,2.2,d,c);box(x,0,z,w*.85,.35,d*.85,DARK);
 box(x,1.4,z,w+.06,.7,d+.06,0x14131c,false);neon(x,2.55,z,turn?.2:9,.06,turn?9:.2,AMBER)}
bus(23,6,0,0x8b7a2e);crate(16.5,6,0,1.2);bus(-8,23,1,0x3d5570);crate(-8,30,0,1.2);bus(-34,7,0,0x6d3545);crate(-27.5,7,0,1.2);
for(const[x,z,t]of[[-4,3,0],[7,9,0],[-9,13,1],[10,-2,1],[-24,13,0],[24,15,0],[4,22,1],[38,28,1],[-18,37,0],[2,-1,0],[-38,-12,1],[38,-12,1]])
 {box(x,0,z,t?.8:4,1.2,t?4:.8,0x6a667a);neon(x,1.2,z,t?.15:3.4,.03,t?3.4:.15,CYAN)}
for(const[x,z]of[[12,9],[-15,13],[4,17],[-4,-24],[33,38],[-20,18],[39,0]]){crate(x,z);crate(x+1.5,z,0,.8)}

function instanced(list,mat){const m=new THREE.InstancedMesh(cube,mat,list.length),o=new THREE.Object3D(),c=new THREE.Color();
 list.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHex(b[6]))});m.frustumCulled=false;scene.add(m);return m}
const litMesh=GEO.buildWorld(looks);
// (the neon list above is no longer drawn)

// ---------- the two maps. Car Park is built here; the Cellar is fetched the first time someone picks it ----------
const MAPS={carpark:{name:'Car Park',note:'Dead city, open streets, towers and a crashed airliner',start:[0,0,14],top:2.2,drop:4.3},ciao:{name:'Cellar',note:'Italian alleys by night: Ballroom, Wine Cellar, Nightlife',start:[0,3.5,14.6],top:3.6,low:-.7,drop:4.15},canal:{name:'Canal',note:'Two houses, one street, wooden piers and two zip lines over the water, dressed for the Day of the Dead',start:[0,0,2],top:2.2,z:44},southwood:{name:'SouthWood',note:'A western town split by a dry riverbed, a zip line across it and a steam train circling the town',start:[0,0,-10.9],top:2.2,low:-2.4,drop:4.3,x:47},starlite:{name:'Starlite Plaza',note:'A strip mall at dusk: arcade, cinema, toys, sweets, a food court, and a zip line from roof to roof',start:[0,0,5.4],ref:[0,5],top:2.2,drop:4.5}};
// the maps built in code share one way in
const codeMap=()=>mapId==='canal'?CANAL:mapId==='southwood'?SOUTHWOOD:mapId==='starlite'?MALL:null;
let mapId='carpark',mapJob=null;const carSolids=solids.slice(),carPark=new THREE.Group();
const startAt=(x=0)=>{const s=MAPS[mapId].start;return V().set(s[0]+x,s[1],s[2])};
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Cellar could not be loaded. Check your connection and try again.'));document.head.appendChild(s)});
function fetchCiao(){return mapJob||(mapJob=(async()=>{for(const f of['ciao_tex.js','ciao_map.js','ciao.js'])await script(f);await CIAO.build()})().catch(e=>{mapJob=null;throw e}))}
// puts a map in place: its blocks, its walking tiles, its looks. Asking for the one already there does nothing
let mapWant=0;
async function setMap(id){if(!MAPS[id])id='carpark';const mine=++mapWant;if(id==='ciao')await fetchCiao();if(id==='southwood'&&!SOUTHWOOD.made)await SOUTHWOOD.font();if(id==='starlite'&&!MALL.made)await MALL.font();if(mine!==mapWant||id===mapId)return;mapId=id;const ciao=id==='ciao',rng=id==='range',cnl=codeMap();if(rng)RANGE.build();if(cnl)cnl.build();
 solids.length=0;for(const b of ciao?CIAO.data.solids:rng?RANGE.solids:cnl?cnl.solids:carSolids)solids.push(Array.isArray(b)?{x0:b[0],y0:b[1],z0:b[2],x1:b[3],y1:b[4],z1:b[5]}:b);gridN=-1;FENCE=cnl?cnl.edges:null;WINS=cnl?cnl.windows:null;HILL=cnl&&cnl.hill||null;ROUND=cnl&&cnl.round||null;RAMPS=cnl?cnl.ramps:ciao?CIAO.data.ramps.map(r=>({x0:r[0],z0:r[1],x1:r[2],z1:r[3],a:r[4]})):null;LOW=MAPS[id].low||0;LZ=MAPS[id].z||AZ;LX=MAPS[id].x||AX;SHORE=cnl&&cnl.shore||null;buildNav();
 carPark.visible=!ciao&&!rng&&!cnl;for(const m of[typeof CANAL!=='undefined'&&CANAL,typeof SOUTHWOOD!=='undefined'&&SOUTHWOOD,typeof MALL!=='undefined'&&MALL])if(m&&m!==cnl)m.leave();if(!rng&&typeof RANGE!=='undefined')RANGE.leaveMap();if(ciao&&!CIAO.group.parent)scene.add(CIAO.group);if(typeof CIAO!=='undefined'&&CIAO.group)CIAO.group.visible=ciao;
 if(ciao)CIAO.enter();else if(rng)RANGE.enterMap();else if(cnl)cnl.enter();else{cam.near=.1;ART.light()}applyGraphics();P.p.copy(startAt());camera(1);
 // the first time, draw every section once behind the menu, so nothing has to be sent to the graphics card mid-match
 if(ciao&&!CIAO.ready){CIAO.ready=true;CIAO.gather(-1);R.render(scene,cam);CIAO.graphics();camera(1)}}

function applyGraphics(){R.setPixelRatio(cfg.scale);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 if(mapId==='ciao')CIAO.graphics();if(codeMap())codeMap().graphics();litMesh.trim.visible=cfg.detail;for(const m of litMesh.parts){if(m.userData.extra)m.visible=cfg.detail;if(m.userData.foliage)m.visible=cfg.foliage}
 if(typeof ART!=='undefined'&&mapId==='carpark'){scene.fog.far=cfg.view*1.15;scene.fog.near=cfg.view*.22;hemi.intensity=1.05*cfg.bright;sun.intensity=1.15*cfg.bright;fill.intensity=.34*cfg.bright;
  for(const g of ART.grounds)g.material.color.setScalar(.95*cfg.bright);ART.flames.visible=ART.embers.visible=cfg.detail;
  // plain colours for weak machines
  for(const k in GEO.mats){const m=GEO.mats[k];if(!m.userData.map)m.userData.map=m.map;const want=cfg.tex?m.userData.map:null;if(m.map!==want){m.map=want;m.needsUpdate=true}}}
 if(R.shadowMap.enabled!==cfg.shadows){R.shadowMap.enabled=cfg.shadows;sun.castShadow=cfg.shadows;for(const m of litMesh.parts)m.castShadow=m.receiveShadow=cfg.shadows;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
addEventListener('resize',applyGraphics);

// ---------- collision ----------
// where a ray first enters a box (Infinity if not within max). Written out axis by axis so it creates nothing: it runs millions of times
function rayBox(o,d,b,max){let t0=0,t1=max,n,f,s;
 if(Math.abs(d.x)<1e-8){if(o.x<b.x0||o.x>b.x1)return Infinity}else{n=(b.x0-o.x)/d.x;f=(b.x1-o.x)/d.x;if(n>f){s=n;n=f;f=s}if(n>t0)t0=n;if(f<t1)t1=f;if(t0>t1)return Infinity}
 if(Math.abs(d.y)<1e-8){if(o.y<b.y0||o.y>b.y1)return Infinity}else{n=(b.y0-o.y)/d.y;f=(b.y1-o.y)/d.y;if(n>f){s=n;n=f;f=s}if(n>t0)t0=n;if(f<t1)t1=f;if(t0>t1)return Infinity}
 if(Math.abs(d.z)<1e-8){if(o.z<b.z0||o.z>b.z1)return Infinity}else{n=(b.z0-o.z)/d.z;f=(b.z1-o.z)/d.z;if(n>f){s=n;n=f;f=s}if(n>t0)t0=n;if(f<t1)t1=f;if(t0>t1)return Infinity}
 return t0}
function rayWorld(o,d,max){if(gridN!==solids.length)buildGrid();let best=max;stamp++;
 // walk the columns of squares the ray crosses, nearest first, and stop once something closer has been hit
 const flat=Math.abs(d.x)<1e-8,first=gx(flat||d.x>0?o.x:o.x+d.x*max),last=gx(flat||d.x<0?o.x:o.x+d.x*max),step=d.x<0?-1:1;
 for(let i=step>0?first:last;i>=first&&i<=last;i+=step){let ta=0,tb=best;
  if(!flat){let a=((i?i*CELL-AX:-1e9)-o.x)/d.x,b=((i<GW-1?(i+1)*CELL-AX:1e9)-o.x)/d.x;if(a>b){const s=a;a=b;b=s}if(a>ta)ta=a;if(b<tb)tb=b;if(ta>best)break;if(ta>tb+1e-6)continue}
  const za=o.z+d.z*ta,zb=o.z+d.z*tb,j1=gz(Math.max(za,zb)+1e-6);
  for(let j=gz(Math.min(za,zb)-1e-6);j<=j1;j++){const c=grid[j*GW+i];for(let k=0;k<c.length;k++){const n=c[k];if(seen[n]===stamp)continue;seen[n]=stamp;const t=rayBox(o,d,solids[n],best);if(t<best)best=t}}}
 if(d.y<0){const t=(LOW-o.y)/d.y;if(t>0&&t<best)best=t}return HILL===null?best:hillRay(o,d,best)}
// every block overlapping a standing space, in map order
// FENCE: a fence for bodies only, up to the sky (Canal's water). Bullets, sight and the camera go through it; it can't be climbed or kicked off
// ROUND: a town with rounded corners. Bodies are eased back along the curve, so you run round it without catching (x, z: where the curve begins, r: its radius)
const OUTSIDE={x0:-1e3,y0:-50,z0:-1e3,x1:1e3,y1:1e3,z1:1e3,edge:true};// SHORE: a curved edge on the north and south ends (Canal's quays): points from west to east along the north one, the south one is the same turned round. in_: how far inside it bodies stop
let SHORE=null,LZ=AZ,LX=AX;const SN={x:0,z:0};
function shoreOut(x,z,r){const s=z<0?1:-1,X=x*s,Z=z*s,L=SHORE.line;if(Z>SHORE.from||X<L[0][0]-1||X>L[L.length-1][0]+3)return 0;let bd=1e9,nx=0,nz=0,out=false;
 for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz))),px=X-a[0]-dx*t,pz=Z-a[1]-dz*t,d=Math.hypot(px,pz);if(dx*(Z-a[1])-dz*(X-a[0])<0&&Z<L[0][1])out=true;if(d<bd){bd=d;nx=px;nz=pz}}
 const q=(out?-1:1)*s/(bd||1);SN.x=nx*q;SN.z=nz*q;return SHORE.in_+r+(out?bd:-bd)}
function cornerOut(x,z,r){if(SHORE!==null)return shoreOut(x,z,r);if(ROUND===null)return 0;const a=Math.abs(x)-ROUND.x,b=Math.abs(z)-ROUND.z;return a>0&&b>0?Math.hypot(a,b)-(ROUND.r-r):0}
let FENCE=null,ROUND=null,RAMPS=null,WINS=null; // WINS: open windows you can climb through
// HILL: sloping ground (SouthWood's river banks). Its height is read at your middle; bullets, sight and the camera meet the same surface
function hillAt(x,z){return HILL===null?null:HILL.at(x,z)}
function hillRay(o,d,best){const H=HILL;let r=best;for(const s of[-1,1]){let a=0,b=r,p,q,k;
  for(const[c,v,lo,hi]of[[o.x,d.x,H.x0,H.x1],[o.z*s,d.z*s,H.z0,H.z1],[o.y,d.y,H.y0,H.y1]]){if(Math.abs(v)<1e-8){if(c<lo||c>hi)b=-1;continue}p=(lo-c)/v;q=(hi-c)/v;if(p>q){k=p;p=q;q=k}if(p>a)a=p;if(q<b)b=q}
  if(a>=b)continue;const under=t=>{const h=H.at(o.x+d.x*t,o.z+d.z*t);return h!==null&&o.y+d.y*t<h-.002},n=Math.min(60,Math.ceil((b-a)/.4));let t0=a;
  for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;if(under(t)){let lo=t0,hi=t;if(i)for(let e=0;e<9;e++){const m=(lo+hi)/2;under(m)?hi=m:lo=m}if(hi<r)r=hi;break}t0=t}}return r}
function hits(x,y,z,r,h){if(gridN!==solids.length)buildGrid();const found=[];stamp++;
 const i1=gx(x+r),j1=gz(z+r);for(let j=gz(z-r);j<=j1;j++)for(let i=gx(x-r);i<=i1;i++){const c=grid[j*GW+i];for(let k=0;k<c.length;k++){const n=c[k];if(seen[n]===stamp)continue;seen[n]=stamp;const b=solids[n];
  if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y<b.y1-.01&&y+h>b.y0)found.push(n)}}
 if(found.length>1)found.sort((a,b)=>a-b);for(let k=0;k<found.length;k++)found[k]=solids[found[k]];if(FENCE)for(const b of FENCE)if(y+h>b.y0&&y<b.y1-.01&&x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1)found.push(b);if(cornerOut(x,z,r)>.03)found.push(OUTSIDE);return found}
// already a little way inside something (you stood up under a lip, or a landing put you a few centimetres into a wall): a step that takes you no deeper is allowed, so you can always walk out
function easing(touch,p,ox,oz,r){const deep=(b,x,z)=>Math.min(b.x1+r-x,x-b.x0+r,b.z1+r-z,z-b.z0+r);for(const b of touch){const was=deep(b,ox,oz);if(was<=0||was>.3||deep(b,p.x,p.z)>was+1e-9)return false}return true}
function move(a,dx,dz,r,h){let blocked=false;for(const[k,v]of[['x',dx],['z',dz]]){if(!v)continue;const old=a.p[k],k2=k==='x'?'z':'x',old2=a.p[k2];a.p[k]+=v;const co=cornerOut(a.p.x,a.p.z,r);if(co>0&&SHORE!==null){a.p.x+=SN.x*co;a.p.z+=SN.z*co}else if(co>0){const s=1-co/(co+ROUND.r-r),X=Math.sign(a.p.x)*ROUND.x,Z=Math.sign(a.p.z)*ROUND.z;a.p.x=X+(a.p.x-X)*s;a.p.z=Z+(a.p.z-Z)*s}const touch=hits(a.p.x,a.p.y,a.p.z,r,h);
 if(touch.length){const top=Math.max(...touch.map(b=>b.y1));if(top-a.p.y<=.4&&!hits(a.p.x,top,a.p.z,r,h).length)a.p.y=top;else if(!easing(touch,a.p,k==='x'?old:old2,k==='x'?old2:old,r)){a.p[k]=old;a.p[k2]=old2;blocked=true;continue}}
  const up=hillAt(a.p.x,a.p.z);if(up!==null&&up>a.p.y){const q=up-a.p.y<=.75?hits(a.p.x,up,a.p.z,r,h):null,to=q&&q.length?Math.max(...q.map(b=>b.y1)):up;if(q&&(!q.length||to-up<=.4&&!hits(a.p.x,to,a.p.z,r,h).length))a.p.y=to;else{a.p[k]=old;a.p[k2]=old2;blocked=true}}}
 a.p.x=Math.max(-LX+r,Math.min(LX-r,a.p.x));a.p.z=Math.max(-LZ+r,Math.min(LZ-r,a.p.z));return blocked}
function floorAt(p,r){if(gridN!==solids.length)buildGrid();let f=LOW;const x0=p.x-r,x1=p.x+r,z0=p.z-r,z1=p.z+r,y=p.y+.05,i1=gx(x1),j1=gz(z1);
 for(let j=gz(z0);j<=j1;j++)for(let i=gx(x0);i<=i1;i++){const c=grid[j*GW+i];for(let k=0;k<c.length;k++){const b=solids[c[k]];if(b.y1>f&&b.y1<=y&&x1>b.x0&&x0<b.x1&&z1>b.z0&&z0<b.z1)f=b.y1}}const up=hillAt(p.x,p.z);return up!==null&&up>f&&up<=y+.3?up:f}

// ---------- navigation across levels ----------
const NAVZ=44,NAVX=48,NX=NAVX*2,NZ=NAVZ*2,nodes=[],cells=[];
let spawnNodes=[];
function buildNav(){nodes.length=cells.length=0;
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i-NAVX+.5,z=j-NAVZ+.5,here=[];if(Math.abs(z)>LZ||Math.abs(x)>LX){cells.push(here);continue}
 const tops=new Set([LOW]);for(const b of solids)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&(b.y1<8||b.y1>8.1&&b.y1<9))tops.add(Math.round(b.y1*100)/100);
 const up=hillAt(x,z);if(up!==null){for(const y of[...tops])if(y<up)tops.delete(y);tops.add(Math.round(up*100)/100)}
 for(const y of tops)if(!solids.some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y0<=y+.02&&b.y1>y+.02)&&!hits(x,y,z,.4,2.2).some(b=>b.y1>y+.4)){let top=99;for(const b of solids)if(b.y1>y+.02&&b.y0<top&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)top=b.y0;const n={x,y,z,i,j,top,from:[],d:1e9,hill:up!==null&&Math.abs(y-up)<.02};here.push(n);nodes.push(n)}
 cells.push(here)}
for(const n of nodes)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(const m of cellAt(n.i+a,n.j+b))if(walkable(n,m)){if(railed(n,m))(n.rail||(n.rail=new Set())).add(m);else m.from.push(n)}
// "home" is every tile you can walk to from the middle of the map AND walk back from. Enemies only ever appear there
{const c0=MAPS[mapId].ref||[0,0],ref=cellAt(NAVX+c0[0],NAVZ+c0[1])[0]||nodes[0],out=new Set([ref]),back=new Set([ref]),qo=[ref],qb=[ref];
 for(let h=0;h<qb.length;h++)for(const n of qb[h].from)if(!back.has(n)){back.add(n);qb.push(n)}
 const to=new Map();for(const m of nodes)for(const n of m.from){if(!to.has(n))to.set(n,[]);to.get(n).push(m)}
 for(let h=0;h<qo.length;h++)for(const m of to.get(qo[h])||[])if(!out.has(m)){out.add(m);qo.push(m)}
 for(const n of nodes){n.reach=out.has(n);n.home=out.has(n)&&back.has(n)}}
 spawnNodes=nodes.filter(n=>n.home&&n.y<=MAPS[mapId].top&&open4(n))}
const cellAt=(i,j)=>i<0||j<0||i>=NX||j>=NZ?[]:cells[j*NX+i];
// a step down only counts if nothing lies between: no dropping through a floor to the room below. top = the underside of whatever is overhead
// steep stairs climb two steps from one tile to the next; RAMPS says where those are
// (only along the flight, never from its side: a:0 runs along x, 1 along z)
const onRamp=(n,m)=>RAMPS!==null&&RAMPS.some(r=>(r.a===undefined?r.x1-r.x0>r.z1-r.z0+.05?m.z===n.z:r.z1-r.z0>r.x1-r.x0+.05?m.x===n.x:true:r.a?m.x===n.x:m.z===n.z)&&n.x>r.x0-1&&n.x<r.x1+1&&n.z>r.z0-1&&n.z<r.z1+1&&m.x>r.x0-1&&m.x<r.x1+1&&m.z>r.z0-1&&m.z<r.z1+1);
// on the maps built in code a railing between two tiles closes the way: nobody plans a route through it (they used to push against the bridge rail for good)
const railed=(n,m)=>{if(!codeMap())return false;const y=Math.max(n.y,m.y)+.42;for(let i=1;i<7;i++)if(hits(n.x+(m.x-n.x)*i/7,y,n.z+(m.z-n.z)*i/7,.05,1).length)return true;return false};
const walkable=(n,m)=>!(n.rail&&n.rail.has(m))&&(m.y-n.y<=.4||m.y-n.y<=.78&&onRamp(n,m)||m.y-n.y<=1.35&&(m.hill||n.hill&&m.y<.02))&&n.y-m.y<=(MAPS[mapId].drop||3.6)&&(n.y-m.y<=.4||n.y+1.9<m.top);
// an open, level tile: not a ledge, a railing top or the lid of a small block
const open4=n=>[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>cellAt(n.i+a,n.j+b).some(m=>m.home&&Math.abs(m.y-n.y)<=.4));
buildNav();
// a map may name its own starting places (`spawns`, [x, z]): here as tiles, or null where it names none
const allSpots=()=>spawnNodes;let nicheFor=null,niche=null;function niches(){const m=codeMap();if(nicheFor!==spawnNodes){nicheFor=spawnNodes;niche=m&&m.spawns?m.spawns.map(([x,z])=>{let b=null,bd=9;for(const n of nodes){if(!n.home||n.y>MAPS[mapId].top)continue;const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n}}return b}).filter((n,i,l)=>n&&l.indexOf(n)===i):null}return niche&&niche.length>7?niche:null}
// the best of them against these enemies: far away, and out of everyone's sight. One of the top few, so it cannot be guessed
const _so=new THREE.Vector3(),_sd=new THREE.Vector3();function nicheFrom(foes){const l=niches();if(!l)return null;const s=l.map(n=>{let d=1e9,seen=0;for(const p of foes){const q=Math.hypot(n.x-p.x,n.z-p.z)+Math.abs(n.y-p.y)*2;if(q<d)d=q;if(q<55){_so.set(p.x,p.y+1.7,p.z);_sd.set(n.x-p.x,n.y+1.3-p.y-1.7,n.z-p.z);const L=_sd.length();_sd.divideScalar(L||1);if(rayWorld(_so,_sd,L)>=L-.1)seen++}}return[Math.min(d,42)-(seen?30:0)+Math.random()*5,n]}).sort((a,b)=>b[0]-a[0]);return s[Math.random()*Math.min(4,s.length)|0][1]}
// a random tile between min and max metres from every player; if none qualifies, the next best real tile, never a fixed spot
function spawnPoint(targets,min,max){const far=n=>Math.min(...targets.map(p=>Math.hypot(n.x-p.x,n.z-p.z))),any=l=>l[Math.floor(Math.random()*l.length)];
 let l=spawnNodes.filter(n=>{const d=far(n);return d>min&&d<max});if(!l.length)l=spawnNodes.filter(n=>far(n)>min*.6);return any(l.length?l:spawnNodes)}
// anyone who ends up inside something solid is put back on the nearest open tile
const buried=(p,h)=>hits(p.x,p.y,p.z,.3,h).some(b=>b.y1>p.y+.45);
function unstick(f){if(!buried(f.p,1.4))return false;let best=null,bd=1e9;for(const n of spawnNodes){const d=(n.x-f.p.x)**2+(n.z-f.p.z)**2+(n.y-f.p.y)**2*4;if(d<bd){bd=d;best=n}}
 f.p.set(best.x,best.y,best.z);if(f.vy!==undefined)f.vy=0;return true}
function nodeAt(p){const i=Math.floor(p.x+NAVX),j=Math.floor(p.z+NAVZ);let best=null;
 for(let r=0;r<2&&!best;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(const n of cellAt(i+a,j+b))if(n.y<=p.y+(n.hill?1:.5)&&p.y<n.top&&(!best||n.y>best.y))best=n;return best}
function flow(targets,D='d'){for(const n of nodes)n[D]=1e9; // D: which distance field; Team Deathmatch keeps one for each team's bots
 const q=[];for(const p of targets){let s=nodeAt(p);
  // someone up where nobody can walk: head for the closest tile underneath instead of giving up
  if(!s||!s.reach){let bd=1e9;for(const n of nodes)if(n.home){const d=(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2;if(d<bd){bd=d;s=n}}}
  if(s){s[D]=0;q.push(s)}}
 for(let h=0;h<q.length;h++)for(const n of q[h].from)if(n[D]>1e8){n[D]=q[h][D]+1;q.push(n)}}
function nextStep(f,D='d'){const n=nodeAt(f.p);if(!n)return null;let best=null,bd=n[D]===undefined?1e9:n[D];
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
  if(a&&b&&!(cellAt(n.i+a,n.j).some(m=>Math.abs(m.y-n.y)<.4)&&cellAt(n.i,n.j+b).some(m=>Math.abs(m.y-n.y)<.4)))continue;
  for(const m of cellAt(n.i+a,n.j+b))if(m[D]<bd&&walkable(n,m)){bd=m[D];best=m}}
 return best}
