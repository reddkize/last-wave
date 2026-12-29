// which build is this page running, and is there a newer one? (only on the live server, where `npm run dist` stamps LW_BUILD)
(()=>{const B=window.LW_BUILD;if(!B)return;
 const el=document.createElement('div');el.id='build';el.textContent='BUILD '+B;el.style.cssText='position:fixed;left:10px;bottom:6px;z-index:60;font:11px/1 monospace;letter-spacing:.08em;color:#e8dcc4;opacity:.55;pointer-events:none;display:none';document.body.appendChild(el);
 let last=0;async function check(){if(performance.now()-last<20000&&last)return;last=performance.now()||1;
  try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();if(!/^[0-9a-f]{7,12}$/.test(v)||v===B)return;
   let tried='';try{tried=sessionStorage.getItem('lw-upd')||''}catch(e){}
   if(state!=='menu'||net.lobby||busy)return;if(tried===v){el.textContent='BUILD '+B+' · NEW VERSION OUT, REFRESH THE PAGE';el.style.opacity=1;return}
   try{sessionStorage.setItem('lw-upd',v)}catch(e){return}location.reload()}catch(e){}}
 setInterval(()=>{const on=state==='menu'&&screen_==='main';el.style.display=on?'':'none';if(on&&!document.hidden)check()},1000)})();
