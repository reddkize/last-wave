// iPhone and iPad (Safari): sound and full-screen fixes. Does nothing on other devices.
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches);
if(IOS){
 // 1. Web Audio is muted by the ringer switch unless the page asks for the "playback" audio session (Safari 16.4+), and a looping silent clip does the same on older ones
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 const silent=new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');silent.loop=true;silent.setAttribute('playsinline','');
 // 2. iOS ignores audio.volume, so the music and voice files are routed through the audio engine, where a gain node sets their level
 function gainOf(a){if(a._g!==undefined)return a._g;if(!ac)return null;try{const s=ac.createMediaElementSource(a),g=ac.createGain();g.gain.value=a._v===undefined?1:a._v;s.connect(g);g.connect(ac.destination);a._g=g}catch(e){a._g=null}return a._g}
 Object.defineProperty(HTMLMediaElement.prototype,'volume',{configurable:true,get(){return this._v===undefined?1:this._v},set(v){this._v=v;const g=this._g||(ac?gainOf(this):null);if(g)g.gain.value=v}});
 const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this!==silent)gainOf(this);return pl.apply(this,arguments)};
 // 3. every touch brings the audio engine back (it is suspended again after a call, a lock or a tab switch)
 const wake=()=>{try{startAudio();if(ac&&ac.state!=='running')ac.resume();if(silent.paused)silent.play().catch(()=>{})}catch(e){}};
 ['touchend','pointerup','click','keydown'].forEach(t=>addEventListener(t,wake,{passive:true}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(wake,200)});
 // 4. iPad can go full screen from a tap; an iPhone cannot, so it needs Add to Home Screen (the page is set up for it)
 if(!STANDALONE&&document.documentElement.webkitRequestFullscreen){let fs=false;addEventListener('touchend',()=>{if(fs)return;fs=true;try{document.documentElement.webkitRequestFullscreen()}catch(e){}},{once:true,passive:true})}
}
