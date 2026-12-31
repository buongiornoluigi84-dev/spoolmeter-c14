/* PictoPrint Filamenti v1.2 - telefono: vibrazione al tocco, nome dei pulsanti tenendo premuto, scelta della vista */
(()=>{
 const tapSel='button,.t,.e,.tpo,.s,.co,.c';
 document.addEventListener('pointerdown',e=>{if(e.target.closest(tapSel)&&navigator.vibrate)try{navigator.vibrate(10)}catch(_){}} ,{passive:true});
 // tieni premuto un pulsante con l'icona: compare il suo nome
 let tm=null,tipEl=null;const hide=()=>{clearTimeout(tm);if(tipEl){tipEl.remove();tipEl=null}};
 document.addEventListener('touchstart',e=>{const b=e.target.closest('[data-tip]');if(!b)return;tm=setTimeout(()=>{tipEl=document.createElement('div');tipEl.className='tip';tipEl.textContent=b.dataset.tip;document.body.appendChild(tipEl);setTimeout(hide,1500)},450)},{passive:true});
 ['touchend','touchmove','touchcancel'].forEach(t=>document.addEventListener(t,()=>clearTimeout(tm),{passive:true}));
 document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-tip]'))e.preventDefault()});
 // un solo pulsante per le viste (2, 3, Elenco, Minimal, Schede e ordinamento)
 const vb=document.getElementById('vb'),vr=document.getElementById('vr');
 const N={g2:'▦ 2 per riga',g3:'▦ 3 per riga',el:'☰ Elenco',mi:'≡ Minimal',s:'▭ Schede'};
 const lab=()=>{vb.textContent=(N[localStorage.vw]||N[vw]||'Vista')+(vr.classList.contains('open')?' ▴':' ▾')};
 vb.onclick=()=>{vr.classList.toggle('open');lab()};
 vr.addEventListener('click',e=>{if(e.target.dataset.v){setTimeout(()=>{vr.classList.remove('open');lab()},0)}});
 lab();
})();
