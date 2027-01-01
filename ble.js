/* PictoPrint Filamenti v1.3-1.4 - collegamento Bluetooth con la bilancia SpooLMeter_c14 (Chrome su Android/PC) */
(()=>{
 const SVC='8b1e0001-5c3a-4f2e-9d6b-6a7c2f1e0c14',STATE='8b1e0002-5c3a-4f2e-9d6b-6a7c2f1e0c14',CMD='8b1e0003-5c3a-4f2e-9d6b-6a7c2f1e0c14',EVT='8b1e0004-5c3a-4f2e-9d6b-6a7c2f1e0c14';
 const $=id=>document.getElementById(id),te=new TextEncoder(),td=new TextDecoder();
 let dev=null,chCmd=null,chain=Promise.resolve(),qBuf=[],qShown=[],cerca={},st={};
 const BL=window.BLE={get on(){return !!(dev&&dev.gatt&&dev.gatt.connected)},get g(){return st&&st.cal?+st.g:0},elenco:()=>mandaElenco()};
 const pulito=x=>String(x??'').replace(/[|"\\\n]/g,' ').trim();
 const rigaId=id=>R.find(r=>id&&String(g(r,'id'))===String(id));
 const rigaTag=u=>R.find(r=>u&&String(g(r,'tag nfc')).toUpperCase()===String(u).toUpperCase());
 const taraR=r=>taraBobina(r);   // v1.4: con "+ cartone"
 const matR=r=>[g(r,'materiale'),String(g(r,'tipo')).trim()].filter(Boolean).join(' ');
 const nomeR=r=>`${g(r,'id')} · ${g(r,'marca')} · ${matR(r)} ${g(r,'colore')}`;
 function invia(o){const t=JSON.stringify(o);chain=chain.then(()=>chCmd.writeValueWithResponse(te.encode(t))).then(()=>new Promise(r=>setTimeout(r,25))).catch(e=>console.warn('invio',e));return chain}
 function stato(){ $('bbl').classList.toggle('con',BL.on);$('bll').hidden=!BL.on;if(BL.on)$('blc').hidden=true;vivo()}
 // ---- bobine senza ID: si assegnano, con conferma ----
 function chiedi(testo,si){return new Promise(res=>{$('qt').style.whiteSpace='pre-line';$('qt').textContent=testo;$('qy').textContent=si||'Sì';dq.showModal();
  const fine=v=>{dq.close();$('qy').textContent='Sì';$('qt').style.whiteSpace='';res(v)};$('qy').onclick=()=>fine(true);$('qn').onclick=()=>fine(false)})}
 async function idMancanti(){const ci=col('id');if(ci<0){avviso('Nel foglio manca la colonna ID: usa "Prepara foglio"');return}
  const senza=R.filter(r=>String(g(r,'id')).trim()===''&&num(r,'filamento rimasto g')>0);if(!senza.length)return;
  let max=0;R.forEach(r=>{const m=/^B(\d+)$/i.exec(String(g(r,'id')).trim());if(m)max=Math.max(max,+m[1])});
  const nuovi=senza.map((r,k)=>'B'+String(max+1+k).padStart(3,'0'));
  const es=nuovi.slice(0,2).join(', ')+(nuovi.length>2?'…':'');
  if(!await chiedi(`${senza.length} bobin${senza.length>1?'e non hanno':'a non ha'} un ID. Assegnarlo adesso? (${es})\n\nSenza ID una bobina non va alla bilancia.`))return;
  await commit(senza.map((r,k)=>({r,i:ci,val:nuovi[k]})));avviso(`ID assegnati: ${senza.length}`)}
 // ---- elenco delle bobine verso la bilancia ----
 async function mandaElenco(){const l=R.filter(r=>String(g(r,'id')).trim()!==''&&num(r,'filamento rimasto g')>0);
  await invia({c:'lb'});
  for(const r of l){const t=taraR(r);await invia({c:'li',d:[g(r,'id'),String(g(r,'tag nfc')).toUpperCase(),g(r,'marca'),matR(r),g(r,'colore'),dc(r),t,num(r,'peso bobina g')||1000,g(r,'tipo bobina')].map(pulito).join('|')})}
  await invia({c:'le'});avviso(`Elenco mandato alla bilancia: ${l.length} bobine`)}
 function ora(){return invia({c:'time',t:Math.floor(Date.now()/1000)-new Date().getTimezoneOffset()*60})}
 // ---- collegamento ----
 async function collega(){if(!navigator.bluetooth){avviso('Il Bluetooth funziona con Chrome (Android o PC), dal sito');return}
  if(BL.on){if(await chiedi('Scollegare la bilancia?'))dev.gatt.disconnect();return}
  try{dev=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'SpooLMeter'}],optionalServices:[SVC]});
   dev.addEventListener('gattserverdisconnected',()=>{stato();avviso('Bilancia scollegata')});
   $('st').textContent='collego la bilancia…';
   const sv=await (await dev.gatt.connect()).getPrimaryService(SVC);
   chCmd=await sv.getCharacteristic(CMD);const cs=await sv.getCharacteristic(STATE),ce=await sv.getCharacteristic(EVT);
   cs.addEventListener('characteristicvaluechanged',e=>{try{st=JSON.parse(td.decode(e.target.value));vivo();sconosciuta()}catch(_){}});
   ce.addEventListener('characteristicvaluechanged',e=>{try{evento(JSON.parse(td.decode(e.target.value)))}catch(_){}});
   await cs.startNotifications();await ce.startNotifications();chain=Promise.resolve();cerca={};
   stato();$('st').textContent='bilancia collegata ✓';
   await ora();await idMancanti();await mandaElenco();qBuf=[];await invia({c:'getq'});
  }catch(e){if(e&&e.name!=='NotFoundError')avviso('Collegamento non riuscito: '+(e.message||e));stato()}}
 // ---- peso dal vivo ----
 function vivo(){const el=$('bll');if(!BL.on||!el)return;
  if(!st||st.g===undefined){el.innerHTML='⚖ collegata · aspetto il peso…';return}
  if(!st.cal){el.innerHTML='⚖ <b>Bilancia non calibrata</b>';return}
  const q=st.q>0?` <span class="dim">· ${st.q} in coda</span>`:'';
  if(st.g<20){el.innerHTML='⚖ <b>Piatto vuoto</b>'+q;return}
  const r=rigaId(st.id)||rigaTag(st.uid),gt=Math.round(st.g);
  el.dataset.act=r?'r'+r.row:'';
  if(!r){const tr=+st.tr;
   if(st.tp&&tr>=0){el.dataset.act='n';el.innerHTML=`⚖ <b>${Math.max(0,gt-tr)} g netti</b> <span class="dim">(${gt} − ${tr}) · ${st.tp}${st.ca?' + cartone':''} · <u>tocca per aggiungerla</u></span>`+q;return}
   el.dataset.act='n';el.innerHTML=`⚖ <b>${gt} g</b> <span class="dim">totali · bobina non riconosciuta · <u>tocca per aggiungerla</u></span>`+q;return}
  const t=taraR(r);el.innerHTML=`⚖ <b>${t>=0?Math.max(0,gt-t)+' g netti':gt+' g totali'}</b> · ${nomeR(r)}`+q}
 // ---- tag che la bilancia non conosce: la bobina la cerco nel foglio ----
 function sconosciuta(){if(!st.uid||st.id||cerca[st.uid])return;cerca[st.uid]=1;const r=rigaTag(st.uid);if(!r||!String(g(r,'id')).trim())return;
  invia({c:'spool',id:pulito(g(r,'id')),uid:st.uid,brand:pulito(g(r,'marca')),mat:pulito(matR(r)),col:pulito(g(r,'colore')),hex:dc(r),tare:taraR(r),nom:num(r,'peso bobina g')||1000,tb:pulito(g(r,'tipo bobina'))})}
 // ---- eventi dalla bilancia ----
 async function evento(m){
  if(m.e==='q'){qBuf[m.i]=m.d;return}
  if(m.e==='qend'){const l=qBuf.slice(0,m.n).filter(Boolean);qBuf=[];if(l.length)mostraPesate(l);return}
  if(m.e==='pair'){const r=rigaId(m.id);if(!r){avviso(`Tag abbinato a ${m.id}, ma la bobina non è nel foglio`);return}
   const ci=col('tag nfc');if(ci<0)return;const cells=R.filter(x=>x!==r&&String(g(x,'tag nfc')).toUpperCase()===m.uid.toUpperCase()).map(x=>({r:x,i:ci,val:''}));
   if(String(g(r,'tag nfc')).toUpperCase()!==m.uid.toUpperCase())cells.push({r,i:ci,val:m.uid});
   if(cells.length)await commit(cells);avviso(`Tag ${m.uid} abbinato a ${m.id}`);return}
  if(m.e==='unpair'){const r=rigaId(m.id),ci=col('tag nfc');if(r&&ci>=0&&String(g(r,'tag nfc')).toUpperCase()===m.uid.toUpperCase()){await commit([{r,i:ci,val:''}]);avviso(`Tag tolto da ${m.id}`)}return}}
 // ---- pesate da confermare ----
 function riga(d){const [id,uid,gr,ts]=d.split(';');const r=(id&&id!=='-'&&rigaId(id))||(uid&&uid!=='-'&&rigaTag(uid))||null;const gg=+gr||0,t=r?taraR(r):-1;
  const quando=+ts>1600000000?new Date(+ts*1000).toLocaleString('it-IT',{timeZone:'UTC',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'ora non nota';
  return {id,uid,g:gg,ts,r,net:r&&t>=0?Math.max(0,gg-t):null,quando}}
 function mostraPesate(l){qShown=l.map(riga);
  $('pql').innerHTML=qShown.map((p,k)=>`<div class="pq"><input type="checkbox" data-k="${k}" ${p.r?'checked':''}><div class="pqt"><b>${p.r?nomeR(p.r):'Bobina non riconosciuta'}</b><div class="m">${p.quando} · ${p.g} g totali${p.r?'':' · va solo nello storico'}</div></div><div class="pqn">${p.net!==null?p.net+' g':'—'}</div></div>`).join('');
  $('pql').querySelectorAll('.pqt,.pqn').forEach(x=>x.onclick=()=>{const i=x.parentNode.querySelector('input');i.checked=!i.checked});
  if(!dpq.open)dpq.showModal()}
 $('pqs').onclick=async()=>{const n=qShown.length,scelte=[...document.querySelectorAll('#pql input:checked')].map(i=>qShown[+i.dataset.k]);
  dpq.close();
  try{if(scelte.length){
    if(cfg.u){$('st').textContent='salvo le pesate…';const res=await api({action:'pesate',list:scelte.map(p=>({id:p.id,uid:p.uid,g:p.g,ts:p.ts}))});if(res&&res.error)throw new Error(res.error);await refresh(true)}
    else{const ci=col('filamento rimasto g');const cells=scelte.filter(p=>p.r&&p.net!==null).map(p=>({r:p.r,i:ci,val:p.net}));if(cells.length)await commit(cells)}}
   await invia({c:'ack',n});avviso(`${scelte.length} pesat${scelte.length===1?'a salvata':'e salvate'} nel foglio`)}
  catch(e){avviso('Salvataggio non riuscito: le pesate restano sulla bilancia');$('st').textContent='errore ✗'}};
 $('pqx').onclick=async()=>{if(!confirm(`Scartare ${qShown.length} pesat${qShown.length===1?'a':'e'}? Non andranno nel foglio.`))return;dpq.close();await invia({c:'ack',n:qShown.length});avviso('Pesate scartate')};
 // ---- pulsanti ----
 $('bll').onclick=()=>{const a=$('bll').dataset.act||'';if(!a||!st||st.g<20)return;
  if(a==='n'){if(window.nuovaDaBilancia)nuovaDaBilancia(st);return}
  const r=byRow(+a.slice(1));if(!r)return;const k=gk(r);if(GM[k]){dk=k;$('db').innerHTML=CARD([k,GM[k]]);dd.showModal()}else{form(r);suggerimenti()}};
 $('bbl').onclick=collega;$('blcb').onclick=collega;$('blcx').onclick=()=>{$('blc').hidden=true};
 if(navigator.bluetooth)$('blc').hidden=false;
 stato();
})();
