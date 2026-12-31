// ---------- the ten footstep sounds, drawn from maths (nothing is downloaded). The same file plays them on the picking page ----------
// FOOTSND.make(id, sampleRate, take) gives one step as samples. Takes differ slightly, so a run never sounds like one sample on repeat
const FOOTSND=(()=>{
 const LIST=[['sneaker','Sneakers','Soft rubber thud with a gritty scuff'],['skate','Skate shoes','Flat, tight rubber slap'],['boot','Combat boots','Heel, then toe, with a buckle rattle'],['spur','Cowboy boots','Hard wooden heel and a spur jingle'],['gravel','Gravel','Loose stones crunching'],
  ['boards','Wooden boards','Hollow plank knock with a creak'],['stomp','Heavy stomp','Deep boom and falling grit'],['iron','Iron boots','Clanking metal plates'],['wet','Wet street','Splash and a squelch'],['rags','Rag wraps','Muffled cloth dragging along']];
 function make(id,sr,take=0){let s=(id.charCodeAt(0)*7919+id.charCodeAt(1)*104729+take*15485863+1)>>>0;const rnd=()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296},j=(a=.06)=>1+(rnd()-.5)*2*a;
  const N=Math.round(sr*({spur:.5,stomp:.5,iron:.42,boards:.36,rags:.36,gravel:.32,wet:.32}[id]||.26)),out=new Float32Array(N),at=t=>Math.max(0,Math.round(t*sr));
  // a filter over a run of samples: 'l' low, 'h' high, 'b' band
  const filt=(x,ty,f,q=.8)=>{const w=2*Math.PI*Math.min(f,sr*.45)/sr,c=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al,b=ty==='b'?[al,0,-al]:ty==='l'?[(1-c)/2,1-c,(1-c)/2]:[(1+c)/2,-1-c,(1+c)/2];let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b[0]*v+b[1]*x1+b[2]*x2+2*c*y1-(1-al)*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}return x};
  const put=(x,t,g)=>{const o=at(t);for(let i=0;i<x.length&&o+i<N;i++)out[o+i]+=x[i]*g};
  // noise that rises in `up` s and dies away with time constant `dec`
  const nz=(t,up,dec,ty,f,q,g)=>{const x=new Float32Array(Math.round(sr*(up+dec*6)));for(let i=0;i<x.length;i++){const k=i/sr;x[i]=(rnd()*2-1)*(k<up?k/up:Math.exp(-(k-up)/dec))}put(filt(x,ty,f*j(),q),t,g)};
  const tn=(t,f0,f1,dec,g)=>{const n=Math.round(sr*dec*6),x=new Float32Array(n);f0*=j(.04);f1*=j(.04);let p=0;for(let i=0;i<n;i++){const k=i/sr;p+=2*Math.PI*(f1+(f0-f1)*Math.exp(-k/(dec*.5)))/sr;x[i]=Math.sin(p)*Math.exp(-k/dec)*Math.min(1,k/.0012)}put(x,t,g)};
  const grit=(t0,t1,n,f0,f1,q,dec,g)=>{for(let i=0;i<n;i++){const u=rnd();nz(t0+(t1-t0)*u,.0006,dec*(.6+rnd()*.8),'b',f0+(f1-f0)*rnd(),q,g*(.35+rnd()*.65)*(1-.5*u))}};
  if(id==='sneaker'){tn(0,150,82,.026,.75);nz(0,.002,.016,'l',900,.7,1.5);nz(.03,.018,.03,'b',2300,.7,.62);grit(.02,.1,7,2500,5200,2,.004,.5)}
  else if(id==='skate'){nz(0,.0008,.012,'b',1150,.9,2.6);nz(.001,.001,.007,'h',3200,.7,.5);tn(0,230,120,.018,.7);nz(.05*j(.2),.001,.009,'b',1700,1.2,.9)}
  else if(id==='boot'){tn(0,120,62,.036,1);nz(0,.001,.02,'l',620,.8,2);nz(.002,.001,.008,'b',2100,1,.7);const q=.075*j(.12);tn(q,165,95,.02,.45);nz(q,.001,.016,'b',900,.8,1);for(let i=0;i<3;i++)tn(q+.012+i*.017*j(.3),3100+i*420,3080+i*420,.011,.05)}
  else if(id==='spur'){tn(0,410,330,.017,.85);tn(0,190,120,.024,.8);nz(0,.0006,.006,'b',2300,1.2,1.3);const q=.085*j(.1);tn(q,300,250,.012,.35);nz(q,.001,.01,'b',1300,1,.7);for(let i=0;i<5;i++){const f=[4180,5230,6120,4760,5630][i];tn(.03+i*.034*j(.25),f,f*.998,.045-.004*i,.085-.01*i)}}
  else if(id==='gravel'){tn(0,115,70,.022,.4);nz(0,.012,.045,'b',1500,.6,.7);grit(0,.15,34,900,5200,2.4,.005,1.15);grit(.12,.26,8,1800,5600,3,.003,.45)}
  else if(id==='boards'){tn(0,172,158,.05,.9);tn(0,331,322,.034,.5);tn(0,523,515,.02,.25);nz(0,.001,.011,'b',820,1,1.4);const q=.07*j(.12);tn(q,205,196,.03,.32);nz(q,.001,.008,'b',1100,1,.5);if(take%2)for(let i=0;i<9;i++)tn(.13+i*.011,620+i*26,615+i*26,.007,.075)}
  else if(id==='stomp'){tn(0,96,38,.1,1.5);tn(0,190,84,.045,.95);nz(0,.002,.04,'l',420,.8,2.6);nz(0,.001,.014,'b',1300,.8,1.1);grit(.06,.32,13,1100,3800,2,.005,.42)}
  else if(id==='iron'){tn(0,110,60,.045,1);nz(0,.0008,.008,'b',2600,1,1.2);for(const[f,g]of[[487,.3],[811,.26],[1277,.2],[1931,.15],[2743,.09]])tn(0,f,f*.997,.05+30/f*.6,g);const q=.08*j(.15);for(const[f,g]of[[1013,.12],[1610,.12],[2390,.09],[3310,.05]])tn(q,f,f,.032,g);nz(q,.001,.006,'b',3300,1.5,.55)}
  else if(id==='wet'){tn(0,130,75,.022,.55);nz(0,.002,.018,'b',1000,.7,1.5);nz(.008,.014,.05,'h',2600,.7,.42);grit(.03,.2,9,1500,4200,4,.007,.7);for(let i=0;i<4;i++){const f=700+rnd()*900;tn(.06+i*.034*j(.3),f*.7,f*1.5,.009,.14)}}
  else if(id==='rags'){tn(0,105,66,.026,.8);nz(0,.004,.026,'l',480,.7,2);nz(.045,.05,.055,'b',950,.6,.95);nz(.06,.045,.04,'b',2100,.7,.26)}
  // the low ones get their upper half lifted, so they still read as steps on small speakers
  const up={sneaker:1.6,boot:3,stomp:4,iron:1.2,rags:1}[id];if(up){const hi=filt(Float32Array.from(out),'h',380,.6);for(let i=0;i<N;i++)out[i]+=hi[i]*up}
  // trim the rumble no speaker plays, then bring every sound to the same loudness (weighted roughly the way ears hear)
  filt(out,'h',id==='stomp'?34:55,.7);const e=filt(filt(Float32Array.from(out),'h',180,.6),'l',7000,.7),W=Math.round(sr*.05);let run=0,mx=0,pk=0;for(let i=0;i<N;i++){run+=e[i]*e[i];if(i>=W)run-=e[i-W]*e[i-W];mx=Math.max(mx,run)}
  let g=.13/Math.sqrt(mx/W||1);for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(out[i]));if(pk*g>1.6)g=1.6/pk;const F=Math.round(sr*.03);
  for(let i=0;i<N;i++){const y=out[i]*g*(i>N-F?(N-i)/F:1);out[i]=Math.tanh(y*1.05)/1.05}return out}
 return{LIST,make}})();
