// Magma Vein rifle skin (store item). One shared material for every rifle wearing it: scorched dark metal with
// glowing cracks (an emissive texture) that drift along the gun and pulse. Per frame it moves one texture offset
// and one number; no extra lights or geometry. Own rifle also gets a few dozen embers.
const MAGMA=(()=>{
 let tex=null,mat=null;const geos={},embers=[];let T=0;
 const loadTex=()=>{if(tex)return;tex=new THREE.TextureLoader().load('magma-crack.jpg',t=>{mat.emissiveMap=t;mat.needsUpdate=true});tex.wrapS=tex.wrapT=THREE.RepeatWrapping}
 const material=()=>{if(!mat){mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0xffffff,emissiveIntensity:1.1});loadTex();mat.emissiveMap=tex}return mat};
 // same rifle, vertex colours scorched, plus side-on texture coordinates (u along the barrel, v up)
 function geo(noMag){const key=noMag?1:0;if(geos[key])return geos[key];const g=rifleGeo(noMag),c=g.attributes.color,p=g.attributes.position;
  for(let i=0;i<c.count;i++){const l=(c.getX(i)+c.getY(i)+c.getZ(i))/3;c.setXYZ(i,l*.62+.05,l*.54+.045,l*.5+.04)}
  g.computeBoundingBox();const b=g.boundingBox,L=b.max.z-b.min.z,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[i*2]=(p.getZ(i)-b.min.z)/L*2.4;uv[i*2+1]=(p.getY(i)-b.min.y)/L*2.4}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geos[key]=g}
 function magGeo(){if(geos.mag)return geos.mag;const g=rifleMag(Kit()).geo(),c=g.attributes.color,p=g.attributes.position;
  for(let i=0;i<c.count;i++){const l=(c.getX(i)+c.getY(i)+c.getZ(i))/3;c.setXYZ(i,l*.62+.05,l*.54+.045,l*.5+.04)}
  const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=(p.getZ(i)+.69)/1.15*2.4;uv[i*2+1]=(p.getY(i)+.29)/1.15*2.4}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geos.mag=g}
 function addEmbers(w){if(w.userData.embers)return;const N=36,pos=new Float32Array(N*3),seed=[];for(let i=0;i<N;i++)seed.push([Math.random(),Math.random(),Math.random()]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xff8a2a,size:.012,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;w.add(pts);w.userData.embers=pts;embers.push({pts,seed})}
 function dropEmbers(w){const e=w.userData.embers;if(!e)return;w.remove(e);e.geometry.dispose();e.material.dispose();w.userData.embers=null;const i=embers.findIndex(x=>x.pts===e);if(i>=0)embers.splice(i,1)}
 function step(dt){if(!mat)return;T+=dt;if(tex)tex.offset.x=-T*.06;mat.emissiveIntensity=1.05+.4*Math.sin(T*2.6)+.15*Math.sin(T*7.3);
  for(const{pts,seed}of embers){if(!pts.visible||!pts.parent||!pts.parent.visible)continue;const pa=pts.geometry.attributes.position;
   for(let i=0;i<seed.length;i++){const v=seed[i],k=(T*.25*(.5+v[2])+v[0])%1;pa.setXYZ(i,(v[0]-.5)*.14,.04+k*.55,(v[1]-.5)*1.0+Math.sin(T*2+i)*.02)}pa.needsUpdate=true}}
 return{material,geo,magGeo,addEmbers,dropEmbers,step}})();
