// ---------- characters: rounded, layered bodies. One merged mesh per joint, simpler far versions ----------
// Everything on the body stays inside the hit boxes: head ±.25 wide up to 2.2, body ±.45 up to 1.75.
const CHARS=(()=>{
 const gunMat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x1c1a1c});
 const C=new THREE.Color(),Q=new THREE.Quaternion(),E=new THREE.Euler(),M=new THREE.Matrix4(),P=new THREE.Vector3(),S=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
 // shapes, described as data so near and far versions come from one list
 const keep=p=>(p.far=true,p); // heads stay on the far model, or raiders look headless at range
 const ball=(c,rx,ry,rz,x,y,z)=>({c,at:[x,y,z],size:Math.max(rx,ry,rz),geo:n=>new THREE.SphereGeometry(1,n,Math.max(3,n*.7|0)),scale:[rx,ry,rz]});
 const box=(c,w,h,d,x,y,z,rot)=>({c,at:[x,y,z],rot,size:Math.max(w,h,d),geo:()=>new THREE.BoxGeometry(w,h,d)});
 const cone=(c,rad,len,x,y,z,rot)=>({c,at:[x,y,z],rot,size:len,geo:n=>new THREE.ConeGeometry(rad,len,Math.max(3,n-4))});
 // profile: [radius,height] pairs from bottom to top
 const lathe=(c,prof,x,y,z,squash=1,rot)=>({c,at:[x,y,z],rot,size:1,scale:[1,1,squash],geo:n=>new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),n)});
 const ring=(c,rad,tube,x,y,z,squash=1)=>({far:false,c,at:[x,y,z],rot:[Math.PI/2,0,0],size:rad,scale:[1,squash,1],geo:n=>new THREE.TorusGeometry(rad,tube,Math.max(3,n-5),n+2)});
 // a limb segment from a to b, fatter at the muscle
 const limb=(c,a,b,r0,r1)=>{const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),len=d.length();d.normalize();
  return{c,at:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],quat:new THREE.Quaternion().setFromUnitVectors(UP,d),size:len,geo:n=>new THREE.LatheGeometry((n<6?[[r0*.5,-len/2-r0*.3],[r0,-len*.2],[r1,len/2+r1*.3]]:[[.001,-len/2-r0*.5],[r0*.85,-len/2],[(r0+r1)*.56,-len*.12],[r1*.85,len/2],[.001,len/2+r1*.5]]).map(p=>new THREE.Vector2(...p)),n)}};
 function build(parts,lod){const pos=[],nor=[],uv=[],col=[],n=lod?4:8;
  for(const p of parts){if(lod&&(p.far===false||(p.size<.19&&!p.far)))continue;let g=p.geo(n);
   if(p.quat)Q.copy(p.quat);else Q.setFromEuler(E.set(...(p.rot||[0,0,0])));M.compose(P.set(...p.at),Q,S.set(...(p.scale||[1,1,1])));
   if(g.index)g=g.toNonIndexed();g.applyMatrix4(M);C.setHex(p.c);const a=g.attributes;
   for(let i=0;i<a.position.count;i++){pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));nor.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));uv.push(a.uv?a.uv.getX(i)*2:0,a.uv?a.uv.getY(i)*2:0);col.push(C.r,C.g,C.b)}}
  const out=new THREE.BufferGeometry();for(const[k,v,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])out.setAttribute(k,new THREE.Float32BufferAttribute(v,s));return out}

 // ----- soles cut to the shoe: seen from above, the outline of its round heel and toe, a hair inside so nothing pokes out -----
 const outline=(...ovals)=>{const pts=[];for(const[cx,cz,rx,rz=rx]of ovals)for(let i=0;i<12;i++){const a=i*Math.PI/6;pts.push([cx+Math.cos(a)*rx*.92,cz+Math.sin(a)*rz*.92])}
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=list=>{const h=[];for(const p of list){while(h.length>1&&turn(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h};return[...half(pts),...half(pts.slice().reverse())]};
 // y is the middle of the slab, like a box
 const sole=(c,y,h,pts)=>({c,at:[0,y-h/2,0],size:1,geo:()=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2)});
 // weapons sit where the old blocks did; arms are part of the weapon group so they mirror on a shoulder swap
 // long guns sit close in, with the stock passing between the ribs and an elbow held out; the pistol is out front in both hands
 const HOLD=[{at:[.265,.25,-.37],size:.85},{at:[.2,.33,-.45],size:.95},{at:[.36,.25,-.38],size:.92},{at:[.255,.26,-.4],size:.95},{at:[.265,.25,-.36],size:.85},{at:[.265,.26,-.37],size:.85},{at:[.27,.2,-.37],size:.8},{at:[.265,.25,-.36],size:.85},{at:[.2,.33,-.45],size:.95}];
 // firing-arm posture: shoulder set up and back, elbow out, so the arm passes behind the stock. Upper arm and
 // forearm are each one straight piece. r = thickness of the upper arm (thicker arms sit a little further out)
 const firing=(r,s=1)=>{const d=Math.max(0,r-.078);return{sh:[s*(.34+d),.54,.1+d/2],el:[s*(.58+d),.22,.08+d/2]}};
 const guns={},lite={},skinned={};const gunGeo=i=>guns[i]||(guns[i]=WEAPON_GEO[i]()),liteGeo=i=>lite[i]||(lite[i]=WEAPON_LITE(i)),skinGeo=(i,sk)=>sk?(skinned[i+sk]||(skinned[i+sk]=WEAPON_GEO[i](false,sk))):gunGeo(i); // lite: cheaper copy for the raider crowd
 const scrap=build([box(0x2a2628,.07,.1,.5,0,0,-.2),box(0x70503a,.08,.13,.22,0,-.02,.1),box(0x55504e,.035,.035,.36,0,.02,-.6),box(0x2a2628,.05,.16,.08,0,-.12,-.2)],0);

 return{kit:{ball,box,cone,lathe,ring,limb,build,gunGeo,liteGeo,skinGeo,gunMat,HOLD,firing,scrap,sole,outline}}})();
const soldier=(body,accent,glow,bandana,who)=>SKINS.make(who,glow);
// further away: simpler shapes, then simpler still. The gap between the numbers stops flicker at the edge
function detail(o,d){const b=o.body;if(!b)return;const many=b.crowd&&foes.length>14?.6:1,near=(b.crowd?6.5:14)*many,far=(b.crowd?13:26)*many;let l=d<near?0:d<far?1:2;if(l<b.lod&&d>(b.lod===1?near:far)-1)l=b.lod;BODY.setLod(o,l)}
