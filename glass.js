// ---------- magnifying glass in the rifle's window and the long rifle's ring ----------
// First person only (and the kill cam's first-person part). The patch of screen behind the lens is copied and drawn back POWER times larger about the exact aim point,
// so the middle never moves and shots land where they always did. Seen at an angle (from the hip, mid-swap, mid-reload) the picture slides, smears and fringes like real glass.
// Cost: one small copy and one small shape a frame, only while the lens is on screen. Third person never draws it.
const OPTIC=(()=>{const POWER=1.25,api={POWER,on:true};let mesh=null,tex=null,tw=0,th=0,want=null;const geo={},move=new THREE.Matrix4(),c=new THREE.Vector3(),n=new THREE.Vector3(),r=new THREE.Vector3(),v=new THREE.Vector3(),box=[0,0,0,0];
 // lens outline in the gun's own space: half width, half height up and down, corner radius at the bottom; z: where it sits along the gun
 const LENS={0:{w:.0402,h:.0533,r:.034,z:-.046},7:{w:.0275,h:.0275,r:.0275,z:.012,round:true}};
 function shape(g){if(geo[g])return geo[g];const L=LENS[g],s=new THREE.Shape(),N=14;if(L.round)s.absarc(0,0,L.r,0,Math.PI*2);else{s.moveTo(-L.w,L.h);s.lineTo(-L.w,-L.h+L.r);for(let i=1;i<=N;i++){const a=Math.PI+i/N*Math.PI/2;s.lineTo(-L.w+L.r+Math.cos(a)*L.r,-L.h+L.r+Math.sin(a)*L.r)}for(let i=0;i<=N;i++){const a=-Math.PI/2+i/N*Math.PI/2;s.lineTo(L.w-L.r+Math.cos(a)*L.r,-L.h+L.r+Math.sin(a)*L.r)}s.lineTo(L.w,L.h)}
  const q=new THREE.ShapeGeometry(s,24);q.computeBoundingBox();return geo[g]=q}
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{shot:{value:null},org:{value:new THREE.Vector2()},size:{value:new THREE.Vector2(1,1)},lim:{value:new THREE.Vector4()},mid:{value:new THREE.Vector2()},half_:{value:new THREE.Vector2(1,1)},tilt:{value:new THREE.Vector2()},off:{value:0},rad:{value:1}},
  vertexShader:'uniform vec2 half_;varying vec2 q;void main(){q=position.xy/half_;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D shot;uniform vec2 org,size,mid,tilt;uniform vec4 lim;uniform float off,rad;varying vec2 q;
   vec3 at(vec2 p){return texture2D(shot,(clamp(p,lim.xy,lim.zw)-org)/size).rgb;}
   void main(){vec2 p=gl_FragCoord.xy,d=p-mid,s=mid+d/${POWER.toFixed(3)}+tilt*off*rad*.16;float rim=dot(d,d)/(rad*rad);vec3 col;
    if(off<.01)col=at(s);
    else{float b=rad*off*(.035+.075*min(rim,1.));vec2 f=tilt*off*rad*.03;col=vec3(0.);float w=0.;
     for(int i=0;i<12;i++){float k=float(i)+.5,a=k*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(k/12.)*b;col+=vec3(at(s+o+f).r,at(s+o).g,at(s+o-f).b);w+=1.;}col/=w;}
    float streak=smoothstep(.16,.0,abs(q.x*.8+q.y*.6-.45+.5*dot(tilt,vec2(.7,.7))*off));
    col=mix(col,vec3(.72,.86,1.),off*(.07+.13*streak));
    col*=1.-.1*smoothstep(.72,1.05,max(abs(q.x),abs(q.y)));
    gl_FragColor=vec4(col,1.);}`});
 // just before the lens is drawn (last of all): take the picture behind it
 function grab(){const gl=R.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,x=Math.max(0,Math.floor((box[0]*.5+.5)*W)-2),y=Math.max(0,Math.floor((box[1]*.5+.5)*H)-2),x2=Math.min(W,Math.ceil((box[2]*.5+.5)*W)+2),y2=Math.min(H,Math.ceil((box[3]*.5+.5)*H)+2),w=x2-x,h=y2-y,u=mat.uniforms;if(w<1||h<1)return;
  if(!tex||w>tw||h>th){tw=Math.min(W,Math.max(tw,Math.ceil(w/128)*128));th=Math.min(H,Math.max(th,Math.ceil(h/128)*128));if(tex)tex.dispose();tex=new THREE.DataTexture(null,tw,th,THREE.RGBFormat);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;R.initTexture(tex)}
  R.state.bindTexture(gl.TEXTURE_2D,R.properties.get(tex).__webglTexture);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,x,y,w,h);R.state.unbindTexture();
  u.shot.value=tex;u.org.value.set(x,y);u.size.value.set(tw,th);u.lim.value.set(x+.5,y+.5,x2-.5,y2-.5);u.mid.value.set((c.x*.5+.5)*W,(c.y*.5+.5)*H);u.rad.value=Math.max((box[2]-box[0])*W,(box[3]-box[1])*H)*.25;mat.uniformsNeedUpdate=true}
 // whoever is seen in first person this frame, and the gun in his hands
 api.show=(o,gun)=>{want=LENS[gun]&&o.models&&o.models[gun]&&o.models[gun].visible&&o.g.visible?[o,gun]:null};
 api.step=()=>{const w=want;want=null;if(!w||!cfg.glass){if(mesh)mesh.visible=false;return}
  const[o,g]=w,L=LENS[g],src=o.models[g].children[1];if(!src){if(mesh)mesh.visible=false;return}
  if(!mesh){mesh=new THREE.Mesh(shape(g),mat);mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.renderOrder=60;mesh.onBeforeRender=grab;scene.add(mesh)}
  mesh.geometry=shape(g);mat.uniforms.half_.value.set(L.w,L.h);src.updateWorldMatrix(true,false);mesh.matrix.copy(src.matrixWorld).multiply(move.makeTranslation(0,SIGHT[g][0],L.z));mesh.matrixWorld.copy(mesh.matrix);
  box[0]=box[1]=9;box[2]=box[3]=-9;mesh.visible=true;for(let i=0;i<4;i++){v.set(i&1?L.w:-L.w,i&2?L.h:-L.h,0).applyMatrix4(mesh.matrixWorld);r.copy(v).applyMatrix4(cam.matrixWorldInverse);if(r.z>-.06){mesh.visible=false;return}v.project(cam);box[0]=Math.min(box[0],v.x);box[1]=Math.min(box[1],v.y);box[2]=Math.max(box[2],v.x);box[3]=Math.max(box[3],v.y)}
  if(box[2]<-1||box[0]>1||box[3]<-1||box[1]>1){mesh.visible=false;return}
  // how far off its axis you are looking through it
  c.set(0,0,0).applyMatrix4(mesh.matrixWorld);r.copy(c).applyMatrix4(cam.matrixWorldInverse).normalize();n.set(0,0,-1).transformDirection(mesh.matrixWorld).transformDirection(cam.matrixWorldInverse);const k=n.dot(r),a=Math.acos(Math.min(1,Math.abs(k))),t=Math.min(1,Math.max(0,(a-.05)/.4));
  mat.uniforms.off.value=t*t*(3-2*t);api.off=mat.uniforms.off.value;n.addScaledVector(r,-k);const l=Math.hypot(n.x,n.y)||1;mat.uniforms.tilt.value.set(n.x/l,n.y/l);c.project(cam)};
 api.mesh=()=>mesh;return api})();
