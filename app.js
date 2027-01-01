/* PictoPrint Filamenti v1.0-alpha - logica dell'app.
   Basata sull'app sorgente "App Filamenti" (vedi cartella originale/), stesso comportamento.
   Dati dei filamenti: Open Filament Database (licenza MIT), nel file ofd.js. */
const APP_VERSION='v1.9';
const $=id=>document.getElementById(id),LS=localStorage;
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const FIELDS=[['Marca','marca'],['Materiale','materiale'],['Tipo','tipo'],['Colore','colore'],['Ø diametro (mm)','ø'],['Peso bobina (g)','peso bobina g'],['Filamento rimasto (g)','filamento rimasto g'],['Tipo bobina','tipo bobina'],['Posizione magazzino','posizione magazzino'],['Note','note'],['Allarme sotto (g)','allarme g'],['Peso bobina vuota (g)','peso vuota g']];
const EXTRA=['Colore HEX','Allarme (g)','Peso vuota (g)'];
const DEMO=[["Marca", "Materiale", "Tipo", "Colore", "Ø", "Peso bobina (g)", "Filamento rimasto (g)", "Tipo bobina", "Note", "Posizione magazzino", "Colore HEX", "Allarme (g)", "Peso vuota (g)"]];
let H=[],R=[],mat='Tutti',cf='',trash=false,sel={},U=[],cfg={u:LS.u||'',t:LS.t||''};
const hk=h=>{const n=norm(h);return!n||/diam/.test(n)?'ø':n},col=k=>H.findIndex(h=>hk(h)===k),g=(r,k)=>{const i=col(k);return i<0?'':(r.v[i]??'')},num=(r,k)=>+g(r,k)||0;
(()=>{const m=location.hash.match(/u=([^&]+)&t=(.+)$/);if(m){LS.u=decodeURIComponent(m[1]);LS.t=decodeURIComponent(m[2]);cfg.u=LS.u;cfg.t=LS.t;history.replaceState(null,'',location.pathname)}})();
const TARE={"jessie": 182, "chckx": 145, "filacube": 250, "biqu": 250, "addnorth": 238, "isanmate": 143, "jayo": 250, "polylite": 140, "l3d": 210, "duramic3d": 145, "1233d": 216, "3dhojor": 250, "layerworkssolutions": 250, "anycubic": 125, "cookiecad": 250, "ameleis": 250, "lovoon": 200, "nexaforge": 250, "hobbylobby": 250, "smartprint": 180, "prusament": 200, "slic3d": 115, "iiidmax": 250, "sunlu": 250, "esun3d": 140, "marswork": 175, "panchroma": 145, "stronghero3d": 250, "siddament": 250, "kexcelled": 250, "professionallab": 180, "cc3d": 250, "ziro3d": 250, "3dfuel": 250, "3dfox": 250, "3do": 220, "voxelab": 250, "spectrum": 250, "smartmaterials3d": 250, "patroneg": 250, "printedsolid": 166, "iemai": 250, "giantarm": 250, "snapmaker": 148, "3de": 250, "3dprintingcanada": 149, "polymaker": 140, "ambrosia": 130, "bambulab": 250, "formfutura": 165, "rosa3dfilaments": 250, "kingroon": 250, "unitak3d": 217, "azurefilm": 164, "landu": 250, "elegoo": 250, "yoopai": 180, "geeetech": 250, "hatchbox": 244, "artillery": 155, "fremover": 250, "inland": 144, "creality": 250, "tecbears": 157, "fiberon": 250, "qiditech": 245, "renkforce": 126, "sakata3d": 250};const DM={pla:1.24,petg:1.27,abs:1.04,asa:1.07,tpu:1.21,pc:1.2,pp:.9,pmma:1.18,polyester:1.3};
const len=(r,l)=>{const d=+g(r,'ø')||1.75;return Math.round(l/(DM[norm(g(r,'materiale')).split(' ')[0]]||1.24)/(Math.PI*(d/2)**2))};
const TIPI_OLD=['Plastica grande','Cartone grande','Bambu grande','Altro'];
const tareBase=t=>{const x=(window.TIPI_L||[]).find(o=>o.nome===t);if(x&&x.peso!=='')return x.peso;return t==='Bambu grande'?(TARE.bambulab||250):t==='Plastica grande'?(LS.tp||''):t==='Cartone grande'?(LS.tc||''):''};
/* v1.4: "Inslogic + cartone" = peso del tipo + cartone refill */
const tareFor=t=>{const s=splitTb(t),b=tareBase(s.base);if(b===''||b==null)return '';return +b+(s.cart?cartPeso():0)};
const TH={PictoPrint:['#111111','#1c1c1c','#333333','#f2f2f2','#9a9a9a','#f5c400','#5a2420'],Verde:['#141a17','#1d2521','#2f3a35','#e6ebe7','#93a09a','#5fcf8f','#5a2420'],Blu:['#0f1520','#172131','#273449','#e4ebf7','#8a9ab5','#7fb0ff','#5a2a2a'],Ambra:['#1a150d','#241d12','#3a2f1c','#f3eadb','#b3a07e','#ffb43b','#5a2a1c'],Viola:['#17121f','#201a2c','#33294a','#ece6f6','#a396bd','#b99bff','#5a2438'],Grafite:['#131313','#1c1c1c','#2e2e2e','#e8e8e8','#9a9a9a','#e8e8e8','#5a2420']};
function theme(n){const t=TH[n]||TH.PictoPrint;['--bg','--card','--line','--ink','--mut','--acc','--red'].forEach((k,i)=>document.documentElement.style.setProperty(k,t[i]));document.querySelector('meta[name=theme-color]').content=t[0];LS.th=n;renderTh()}
function renderTh(){$('th').innerHTML=Object.entries(TH).map(([n,t])=>`<button class="co ${(LS.th||'PictoPrint')===n?'on':''}" data-th="${n}" title="${n}" style="background:linear-gradient(135deg,${t[0]} 50%,${t[5]} 50%)"></button>`).join('')}
const POS=()=>JSON.parse(LS.pos||'[]');
const allPos=()=>[...new Set([...POS(),...R.map(r=>String(g(r,'posizione magazzino')).trim()).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));
function rp(){const n=p=>R.filter(r=>String(g(r,'posizione magazzino')).trim()===p&&num(r,'filamento rimasto g')>0).length;
 $('pl').innerHTML=allPos().map(p=>`<div>${p} · ${n(p)} bobine ${n(p)?'':`<button data-dp="${p.replace(/"/g,'&quot;')}">✕</button>`}</div>`).join('')||'Nessuna posizione ancora.'}
/* colori */
const FAM={Rosso:'#c0392b',Giallo:'#f1c40f',Verde:'#2e9d57',Blu:'#2f6fd0',Viola:'#7b4bb7',Rosa:'#f08cb4',Marrone:'#7a5230',Bianco:'#f4f4f0',Grigio:'#9aa09c',Nero:'#1c1c1c'};
const KW=[['Nero','black|nero|charcoal'],['Bianco','white|bianc|ivory|cream|marble|transparent|crystal'],['Grigio','gr[ae]y|silver|alumin'],['Rosso','red|scarlet|rosso|orange|terracotta|clay|brick|copper'],['Giallo','yellow|gold|giallo'],['Verde','green|verde|lime'],['Blu','blue|blu|cyan|azzurr'],['Viola','purple|violet|magenta|viola'],['Rosa','pink'],['Marrone','brown|chocolate|ciliegio|mogano|wood']];
const okhex=h=>/^#[0-9a-f]{6}$/i.test(h);
function fam(hex,name){hex=String(Array.isArray(hex)?hex[0]:hex||'');if(okhex(hex)){let[r,g,b]=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,s=d?d/(1-Math.abs(2*l-1)):0;let h=0;
 if(d){h=mx==r?((g-b)/d+6)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60}
 if(l<.15)return'Nero';if(s<.12||l>.93)return l>.8?'Bianco':l<.25?'Nero':'Grigio';
 if(h>=10&&h<45&&l<.4&&s<.7)return'Marrone';if(h<35||h>=345)return'Rosso';if(h<70)return'Giallo';if(h<170)return'Verde';if(h<260)return'Blu';if(h<300)return'Viola';return l>.6?'Rosa':'Viola'}
 const n=norm(name);for(const[f,re]of KW)if(new RegExp(re).test(n))return f;return'Grigio'}
const fr=r=>fam(g(r,'colore hex'),g(r,'colore')),dc=r=>okhex(g(r,'colore hex'))?g(r,'colore hex'):FAM[fr(r)];
/* OFD */
function suggest(m,mt,ty,co){const bk=norm(m).replace(/ /g,''),ct=norm(co).split(' ').filter(Boolean),tt=norm(ty).split(' ').filter(Boolean),mm=norm(mt);
 if(!bk&&!ct.length)return[];
 let pool=bk?OFD.filter(o=>norm(o[0]).replace(/ /g,'')===bk):[];const ex=pool.length>0;if(!ex)pool=OFD;
 return pool.map(o=>{const n=norm(o[3]).split(' '),fn=norm(o[2]);let s=ex?4:0,tm=0;
  if(mm&&norm(o[1])===mm)s+=3;
  tt.forEach(t=>{if(fn.includes(t)){s+=6;tm++}});if(!tt.length&&fn===norm(o[1]))s+=1;
  const ov=ct.filter(t=>n.some(w=>w===t||(t.length>=3&&w.startsWith(t)))).length;s+=ov*3;if(norm(o[3])===ct.join(' '))s+=3;
  return{o,s,ov,tm}}).filter(x=>ct.length?x.ov>0:(ex&&(!mm||norm(x.o[1])===mm)&&(!tt.length||x.tm>0))).sort((a,b)=>b.s-a.s).slice(0,ct.length?5:8)}
/* dati */
async function api(b){const u=cfg.u;if(!b){return(await fetch(u+'?t='+encodeURIComponent(cfg.t))).json()}
 return(await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({...b,t:cfg.t})})).json()}
function ingest(v){H=v[0].map(String);R=v.slice(1).map((x,i)=>({v:x,row:i+2})).filter(r=>r.v.some(c=>c!==''));
 if(!cfg.u)EXTRA.forEach(e=>{if(col(norm(e))<0)H.push(e)});const hi=col('colore hex');if(hi>=0)R.forEach(r=>{let x=r.v[hi];if(Array.isArray(x))x=x[0];r.v[hi]=okhex(x)?x:''})}
const save=()=>{if(!cfg.u)LS.fil=JSON.stringify([H,...R.map(r=>r.v)])};
function autohex(){const i=col('colore hex'),bk=x=>norm(x).replace(/ /g,'');R.forEach(r=>{if(r.v[i])return;const s=suggest(g(r,'marca'),g(r,'materiale'),g(r,'tipo'),g(r,'colore'))[0];if(s&&s.s>=12&&s.o[4]&&bk(s.o[0])===bk(g(r,'marca')))r.v[i]=s.o[4]})}
async function load(){$('st').textContent='…';await loadTipi();
 try{ingest(cfg.u?(await api()).values:(JSON.parse(LS.fil||'null')||DEMO));if(!cfg.u&&!LS.fil){autohex();save()}$('st').textContent=cfg.u?'sync ✓':'sul telefono';const n=await fillBlanks();if(n)$('st').textContent+=' · '+n+' completate'}catch(e){ingest(DEMO);$('st').textContent='offline'}draw()}
async function fillBlanks(){const i=col('filamento rimasto g');if(i<0)return 0;let n=0;
 for(const r of R){const v=r.v[i],s=String(v??'').trim(),p=parseFloat(s.replace(',','.'));let nv=null;
  if(s===''&&(g(r,'marca')||g(r,'colore')))nv=num(r,'peso bobina g')||1000;
  else if(typeof v==='string'&&isNaN(+s.replace(',','.'))&&isFinite(p))nv=p;
  if(nv!==null){r.v[i]=nv;n++;if(cfg.u)try{await api({action:'set',row:r.row,col:i+1,value:nv})}catch(e){}}}
 if(n)save();return n}
async function refresh(manual){if(!cfg.u)return;if(!manual&&(dn.open||dq.open||ds.open||dps.open))return;
 try{ingest((await api()).values);const n=await fillBlanks();$('st').textContent='sync ✓ '+new Date().toLocaleTimeString('it',{hour:'2-digit',minute:'2-digit'})+(n?' · '+n+' completate':'');draw()}catch(e){$('st').textContent='offline'}}
async function backup(){if(Date.now()-(+LS.lb||0)<36e5)return;LS.lb=Date.now();
 if(cfg.u)try{await api({action:'backup'})}catch(e){}else{const b=JSON.parse(LS.bak||'[]');b.unshift({t:Date.now(),d:[H,...R.map(r=>r.v)]});LS.bak=JSON.stringify(b.slice(0,10))}}
async function apply(op,k){for(const c of op){const r=R.find(x=>x.row===c.row);if(r)r.v[c.i]=c[k];if(cfg.u)try{await api({action:'set',row:c.row,col:c.i+1,value:c[k]})}catch(e){}}save();draw();if(cfg.u)await refresh(true)}
async function commit(cells){await backup();const op=cells.map(c=>({row:c.r.row,i:c.i,old:c.r.v[c.i]??'',val:c.val}));U.push(op);U.splice(0,Math.max(0,U.length-30));await apply(op,'val');$('st').textContent=cfg.u?'salvato e riletto ✓':'salvato ✓'}
/* v1.2: conferma prima di annullare, con cosa viene annullato */
function avviso(t){const d=document.createElement('div');d.className='tip';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
function undoTxt(op){
 if(op.add!==undefined){const v=op.add.split('|'),hi=k=>H.findIndex(h=>hk(h)===k);return `Togliere la bobina appena aggiunta: ${v[hi('marca')]||'?'} · ${v[hi('colore')]||'?'}?`}
 const un=h=>/\(g\)/i.test(h)?' g':'',fv=(x,h)=>String(x??'')===''?'vuoto':x+un(h);
 const r=byRow(op[0].row),who=r?`${g(r,'marca')} · ${g(r,'colore')}`:'bobina';
 return who+':\n'+op.map(c=>`${H[c.i]}: torna da ${fv(c.val,H[c.i])} a ${fv(c.old,H[c.i])}`).join('\n')}
$('bu').onclick=()=>{const op=U[U.length-1];if(!op){avviso('Niente da annullare');return}
 $('qt').style.whiteSpace='pre-line';$('qt').textContent='Annullare l\'ultima modifica?\n\n'+undoTxt(op);$('qy').textContent='Sì, annulla';dq.showModal();
 const fine=()=>{$('qy').textContent='Sì';$('qt').style.whiteSpace=''};
 $('qy').onclick=()=>{dq.close();fine();undoNow()};$('qn').onclick=()=>{dq.close();fine()}};
const undoNow=async()=>{const op=U.pop();if(!op)return;
 if(op.add!==undefined){const l=R[R.length-1];if(!l||l.v.map(x=>String(x??'')).join('|')!==op.add){$('st').textContent='annullamento non possibile: lo Sheet è cambiato';return}
  R.pop();if(cfg.u)try{await api({action:'del'})}catch(e){}save();draw();if(cfg.u)await refresh(true);return}
 if(op.some(c=>{const r=R.find(x=>x.row===c.row);return !r||String(r.v[c.i]??'')!==String(c.val)})){$('st').textContent='annullamento non possibile: lo Sheet è cambiato';return}
 await apply(op,'old')};
/* gruppi */
const gk=r=>['marca','materiale','tipo','colore','ø','peso bobina g'].map(k=>norm(g(r,k))).join('|');
function groups(){const m={};R.forEach(r=>{(m[gk(r)]=m[gk(r)]||[]).push(r)});return m}
function spool(r,w,l){const p=Math.max(0,Math.min(1,l/w)),tb=norm(((window.TIPI_L||[]).find(o=>o.nome===g(r,'tipo bobina'))||{}).mat||'')+' '+norm(g(r,'tipo bobina')),
 fl=tb.includes('cartone')?'#b18a5c':tb.includes('plastica')?'#2c3330':tb.includes('bambu')?'#aeb4b1':'#8b948f',r0=16,R0=44,rr=Math.sqrt(r0*r0+p*(R0*R0-r0*r0));
 return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${fl}"/><circle cx="50" cy="50" r="${R0}" fill="#0002"/>${p>0?`<circle cx="50" cy="50" r="${rr}" fill="${dc(r)}" stroke="#0003"/>`:''}<circle cx="50" cy="50" r="${r0}" fill="${fl}"/><circle cx="50" cy="50" r="6" fill="var(--bg)"/></svg>`}
function draw(){const q=norm($('q').value),G=groups();
 const act=[],tr=[];Object.entries(G).forEach(([k,a])=>{const live=a.filter(r=>num(r,'filamento rimasto g')>0).sort((x,y)=>num(y,'filamento rimasto g')-num(x,'filamento rimasto g'));
  if(live.length)act.push([k,live]);a.filter(r=>num(r,'filamento rimasto g')<=0).forEach(r=>tr.push(r))});
 $('cf').innerHTML=Object.entries(FAM).map(([f,c])=>`<button class="co ${f===cf?'on':''}" data-f="${f}" title="${f}" style="background:${c}"></button>`).join('');
 const mats=['Tutti',...new Set(R.map(r=>g(r,'materiale')).filter(Boolean))];
 $('ch').innerHTML=mats.map(m=>`<button class="${m===mat&&!trash?'on':''}" data-m="${m}">${m}</button>`).join('')+`<button class="${trash?'on':''}" data-t="1">🗑 Cestino (${tr.length})</button>`;
 $('pr').innerHTML=allPos().length?['<button class="'+(!pf?'on':'')+'" data-pf="">📍 Tutte</button>',...allPos().map(p=>`<button class="${p===pf?'on':''}" data-pf="${p.replace(/"/g,'&quot;')}">${p}</button>`),'<button class="'+(pf==='__none'?'on':'')+'" data-pf="__none">Senza posizione</button>'].join(''):'';
 $('vr').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===vw));
 const tyOf=r=>String(g(r,'tipo')).trim()||'Standard';
 const tys=mat==='Tutti'||trash?[]:[...new Set(R.filter(r=>g(r,'materiale')===mat).map(tyOf))].sort();
 $('ty').innerHTML=tys.length>1?['<button class="'+(!ty?'on':'')+'" data-ty="">Tutti i tipi</button>',...tys.map(t=>`<button class="${t===ty?'on':''}" data-ty="${t}">${t}</button>`)].join(''):'';
 const ok=r=>(mat==='Tutti'||g(r,'materiale')===mat)&&(!ty||mat==='Tutti'||tyOf(r)===ty)&&(!cf||fr(r)===cf)&&(!q||q.split(' ').every(t=>norm(r.v.join(' ')).includes(t)));
 if(trash){$('g').className='s';$('g').innerHTML=tr.filter(ok).map(r=>`<div class="c" style="grid-template-columns:1fr auto"><div><b>${g(r,'marca')} - ${g(r,'colore')}</b><div class="m">${ml(r)} · bobina finita</div></div><button data-rs="${r.row}">Ripristina</button></div>`).join('')||'<p class="m">Cestino vuoto.</p>';return}
 const card=([k,a])=>{const r=a.find(x=>x.row===sel[k])||a[0],w=num(r,'peso bobina g')||1000,l=num(r,'filamento rimasto g'),thr=Math.max(...a.map(x=>num(x,'allarme g'))),red=thr>0&&num(a[0],'filamento rimasto g')<thr;
  return `<div class="c ${red?'red':''}" data-k="${k}">${a.length>1?`<span class="n">×${a.length}</span>`:''}<div class="sp">${spool(r,w,l)}</div><div><b>${g(r,'marca')} - ${g(r,'colore')}</b>
  <div class="m"><span class="sw" style="background:${dc(r)}"></span>${ml(r)} · ${g(r,'ø')} mm</div><div class="m">${g(r,'tipo bobina')}${g(r,'posizione magazzino')?' · '+g(r,'posizione magazzino'):''}${thr?' · ⏰ '+thr+' g':''}</div>${idTag(r)}
  ${a.length>1?a.map(x=>`<span class="ch ${x===r?'on':''}" data-sl="${x.row}">${num(x,'filamento rimasto g')} g${g(x,'posizione magazzino')?' · '+g(x,'posizione magazzino'):''}</span>`).join(''):''}
  ${a.length>1?`<div class="m"><b>${a.length} bobine</b> · ${a.reduce((t,x)=>t+num(x,'filamento rimasto g'),0)} g in tutto</div>`:''}<div><b class="l">${l}</b> / ${w} g (${Math.round(l/w*100)}%) · ≈ ${len(r,l)} m</div><input type="range" min="0" max="${w}" step="10" value="${l}" data-rg="${r.row}">
  ${g(r,'note')?`<div class="m">${g(r,'note')}</div>`:''}<button data-ed="${r.row}">Modifica</button> <button data-nt="${r.row}">📝 Scrivi tag</button></div></div>`};render(act.filter(([k,a])=>ok(a[0])&&posOk(a)),card,act)}
const MOB=matchMedia('(max-width:700px)').matches;if(MOB&&!LS.v12){LS.v12=1;LS.vw='el'}   // v1.2: sul telefono si parte da Elenco
let ty='',vw=LS.vw||(MOB?'el':'g2'),so=LS.so||'marca',pf='',dk=null,CARD,GM={};
const posS=a=>[...new Set(a.map(x=>String(g(x,'posizione magazzino')).trim()).filter(Boolean))].join(', ');
const posOk=a=>!pf||a.some(x=>{const p=String(g(x,'posizione magazzino')).trim();return pf==='__none'?!p:p===pf});
const ml=r=>`${g(r,'materiale')} · ${String(g(r,'tipo')).trim()||'Standard'}`,nm=r=>`${g(r,'marca')} - ${g(r,'colore')}`,tot=a=>a.reduce((t,x)=>t+num(x,'filamento rimasto g'),0);
function tileH(k,a){const r=a.find(x=>x.row===sel[k])||a[0],w=num(r,'peso bobina g')||1000,l=num(r,'filamento rimasto g'),thr=Math.max(...a.map(x=>num(x,'allarme g'))),red=thr>0&&num(a[0],'filamento rimasto g')<thr,T=tot(a),n=a.length>1,c=red?'red':'';
 if(vw==='mi')return `<div class="e ${c}" data-o="${k}"><i class="sw" style="background:${dc(r)}"></i><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nm(r)} <span class="m">${ml(r)}</span></span><b>${T} g${n?' ×'+a.length:''}</b></div>`;
 if(vw==='el')return `<div class="e ${c}" data-o="${k}">${spool(r,w,l)}<div style="min-width:0"><b>${nm(r)}</b><div class="m">${ml(r)}${posS(a)?' · '+posS(a):''}</div><div class="pb"><i style="width:${Math.min(100,Math.round(l/w*100))}%;background:${dc(r)}"></i></div></div><div style="text-align:right"><b>${T} g</b>${n?'<div class="m">×'+a.length+'</div>':''}</div></div>`;
 return `<div class="t ${c}" data-o="${k}">${n?`<span class="n">×${a.length}</span>`:''}${spool(r,w,l)}<b>${nm(r)}</b><span class="m">${T} g · ${ml(r)}</span></div>`}
function render(L,card,all){GM=Object.fromEntries(all);CARD=card;
 const LAB={},hl=(k,v)=>{const n=norm(v);if(!(n in LAB))LAB[n]=String(v??'').trim();return n};
 const hf=a=>{const r=a[0];return so==='marca'?hl('m',g(r,'marca')):so==='materiale'?hl('t',g(r,'materiale')):so==='colore'?String(Object.keys(FAM).indexOf(fr(r))).padStart(2,'0')+fr(r):so==='posizione'?(posS(a)||'~Senza posizione'):''};
 const E=L.map(([k,a])=>({k,a,h:hf(a)})).sort((x,y)=>so==='meno'?tot(x.a)-tot(y.a):x.h.localeCompare(y.h,'it')||nm(x.a[0]).localeCompare(nm(y.a[0]),'it'));
 const cnt={};E.forEach(e=>cnt[e.h]=(cnt[e.h]||0)+1);let last=null,h='';
 E.forEach(e=>{if(so!=='meno'&&e.h!==last){last=e.h;h+=`<div class="gh"><b>${(LAB[e.h]??e.h).replace(/^\d\d/,'').replace(/^~/,'')||'—'}</b> · ${cnt[e.h]}</div>`}h+=vw==='s'?card([e.k,e.a]):tileH(e.k,e.a)});
 $('g').className=vw;$('g').innerHTML=h||`<p class="m">${R.length?'Nessun risultato.':'Nessuna bobina ancora. Apri ⚙ per collegare il tuo Google Sheet, oppure premi "Aggiungi bobina".'}</p>`;
 if(dd.open){if(dk&&GM[dk])$('db').innerHTML=CARD([dk,GM[dk]]);else dd.close()}}
/* eventi */
const on=(t,f)=>{$('g').addEventListener(t,f);$('db').addEventListener(t,f)};
const byRow=n=>R.find(x=>x.row===n);
on('input',e=>{const t=e.target;if(!t.dataset.rg)return;const r=byRow(+t.dataset.rg),c=t.closest('.c');c.querySelector('.sp').innerHTML=spool(r,num(r,'peso bobina g')||1000,+t.value);c.querySelector('.l').textContent=t.value});
on('change',e=>{const t=e.target;if(!t.dataset.rg)return;const r=byRow(+t.dataset.rg),n=+t.value,o=num(r,'filamento rimasto g');
 $('qt').textContent=`Vuoi aggiornare la quantità da ${o} g a ${n} g?`+(n===0?' La bobina andrà nel cestino.':'');dq.showModal();
 $('qy').onclick=()=>{dq.close();commit([{r,i:col('filamento rimasto g'),val:n}])};$('qn').onclick=()=>{dq.close();draw()}});
on('click',e=>{const t=e.target,d=t.dataset;const o=t.closest('[data-o]');if(o){dk=o.dataset.o;$('db').innerHTML=CARD([dk,GM[dk]]);dd.showModal();return}
 if(d.sl){sel[t.closest('.c').dataset.k]=+d.sl;draw()}if(d.ed){form(byRow(+d.ed));suggerimenti()}if(d.nt)scriviTag(byRow(+d.nt));
 if(d.rs){const r=byRow(+d.rs);$('qt').textContent='Ripristinare la bobina con quanti grammi?';$('qy').style.display='none';$('qn').textContent='Chiudi';
  $('qt').innerHTML+=` <input type="number" id="rq" value="${num(r,'peso bobina g')||1000}"><br><button class="p" id="rg">Ripristina</button>`;dq.showModal();
  $('rg').onclick=()=>{dq.close();$('qy').style.display='';$('qn').textContent='No';commit([{r,i:col('filamento rimasto g'),val:+$('rq').value}])};$('qn').onclick=()=>{dq.close();$('qy').style.display='';$('qn').textContent='No'}}});
$('cf').onclick=e=>{const f=e.target.dataset.f;if(f){cf=cf===f?'':f;draw()}};
$('ch').onclick=e=>{const d=e.target.dataset;if(d.t){trash=!trash}else if(d.m){mat=d.m;ty='';trash=false}draw()};$('q').oninput=draw;
/* form nuovo / modifica */
/* v1.6: nome del colore ricavato dalla tinta */
function colName(hx){const m=/^#?([0-9a-f]{6})$/i.exec(hx||'');if(!m)return'';const n=parseInt(m[1],16),r=(n>>16&255)/255,g2=(n>>8&255)/255,b=(n&255)/255;
 const mx=Math.max(r,g2,b),mn=Math.min(r,g2,b),l=(mx+mn)/2,d=mx-mn,s=d===0?0:d/(1-Math.abs(2*l-1));let h=0;
 if(d){h=mx===r?((g2-b)/d)%6:mx===g2?(b-r)/d+2:(r-g2)/d+4;h*=60;if(h<0)h+=360}
 if(l<0.12)return'Nero';if(l>0.9&&s<0.5)return'Bianco';
 if(s<0.15)return l>0.82?'Bianco':(l>0.6?'Argento':'Grigio');
 if(h>=15&&h<50&&l<0.38)return'Marrone';
 if(h>=40&&h<58&&s<0.85&&l<0.55)return'Oro';
 if(h<15||h>=345)return l>0.7?'Rosa':'Rosso';if(h<40)return'Arancione';if(h<68)return'Giallo';if(h<170)return'Verde';if(h<200)return'Azzurro';if(h<255)return'Blu';if(h<320)return'Viola';return'Rosa'}
function form(r){const val=k=>$('ff').querySelector(`[data-k="${k}"]`);$('dt').textContent=r?'Modifica bobina'+(g(r,'id')?' · '+g(r,'id'):''):'Nuova bobina';
 const init=r?dc(r):'#999999',cur=r?String(g(r,'tipo bobina')):'';
 const grp=r?R.filter(x=>gk(x)===gk(r)&&(num(x,'filamento rimasto g')>0||x===r)).sort((x,y)=>num(y,'filamento rimasto g')-num(x,'filamento rimasto g')):[];
 const ps=(v,at)=>`<select ${at} style="width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"><option value="">— nessuna —</option>${[...allPos(),...(v&&!allPos().includes(String(v))?[v]:[])].map(o=>`<option ${String(o)===String(v)?'selected':''}>${o}</option>`).join('')}</select>`;
 const posField=(r,grp)=>grp.length>1?grp.map((x,j)=>`<div style="margin-top:4px"><span class="m">Bobina ${j+1} · ${num(x,'filamento rimasto g')} g</span>${ps(g(x,'posizione magazzino'),'data-pos="'+x.row+'"')}</div>`).join(''):ps(r?g(r,'posizione magazzino'):'','data-k="posizione magazzino"');
 const sel=v=>tipoGrid(v);
 $('ff').innerHTML=FIELDS.map(([l,k],i)=>`<div class="${i>=7?'w':''}"><label>${l}</label>${k==='tipo bobina'?sel(cur):k==='posizione magazzino'?posField(r,grp):`<input data-k="${k}" value="${r?g(r,k):k==='ø'?1.75:k.startsWith('peso b')&&!k.includes('vuota')?1000:''}">`}</div>`).join('')
  +`<div class="w"><label>Colore (tocca il riquadro e scegli la tinta con la barra, oppure scrivi il codice HEX)</label><div style="display:flex;gap:8px"><label id="cw" style="flex:1;height:64px;border-radius:10px;border:1px solid var(--line);position:relative;overflow:hidden"><input type="color" id="nc" style="opacity:0;position:absolute;inset:0;width:100%;height:100%;padding:0"></label><input id="hx" maxlength="7" placeholder="#RRGGBB" style="width:120px"></div><div id="cn" class="m" style="margin-top:4px"></div></div><div class="w"><label>Peso sulla bilancia (g)</label><div style="display:flex;gap:8px"><input type="number" id="bl" placeholder="calcola il rimasto" style="flex:1"><button id="blb" type="button">⚖ Prendi dalla bilancia</button></div></div>`;
 $('blb').onclick=()=>{if(!(window.BLE&&BLE.on)){avviso('Collega prima la bilancia con ⚖');return}if(!(BLE.g>20)){avviso('Appoggia la bobina sulla bilancia');return}$('bl').value=Math.round(BLE.g);$('bl').dispatchEvent(new Event('input',{bubbles:true}))};
 let cd=0;const setC=(v,fh,man)=>{$('nc').value=v;$('cw').style.background=v;if(!fh)$('hx').value=v;const ci=val('colore');if(man&&ci)ci.value=colName(v);$('cn').textContent=ci&&ci.value?'Nome del colore: '+ci.value:'Scegli la tinta: il nome si mette da solo.'};{const ci=val('colore');if(ci)ci.closest('div').style.display='none'}setC(init);
 $('sg').innerHTML='';$('inf').textContent='Scrivi marca, materiale e colore. Scegli il tipo bobina per la tara.';dn.showModal();
 $('ff').oninput=e=>{const kk=e.target.dataset.k;
  if(kk==='tipo bobina'){const t=e.target.value,sb=splitTb(t),tf=tareFor(t);$('ff').querySelectorAll('.tpo').forEach(b=>b.classList.toggle('on',b.dataset.tp===sb.base));val('peso vuota g').value='';$('inf').textContent=tf!==''?'Tara dal tipo: '+(sb.cart?tareBase(sb.base)+' + '+cartPeso()+' (cartone) = ':'')+tf+' g. Il campo "Peso bobina vuota" serve solo se questa bobina pesa diversamente dal suo tipo.':'Questo tipo non ha ancora il peso: scrivilo in Tipi bobina, oppure qui sotto.';const bl=$('bl');if(bl&&bl.value)bl.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(e.target.id==='nc'){setC(e.target.value,0,1);cd=1;return}
  if(e.target.id==='hx'){const v=e.target.value.trim(),w=(v[0]==='#'?v:'#'+v).toLowerCase();if(okhex(w)){setC(w,1,1);cd=1}return}
  if(e.target.id==='bl'||kk==='peso vuota g'){const bl=$('bl');if(!bl.value)return;const ta=taraForm(val);if(ta<0){$('inf').textContent='Scegli il tipo bobina (o scrivi il peso vuota) per calcolare il filamento rimasto.';return}const v=Math.round(+bl.value-ta);if(v>=0){val('filamento rimasto g').value=v;$('inf').textContent=`Filamento rimasto: ${bl.value} − ${ta} (tara) = ${v} g`}return}
 };
 $('sg').onclick=e=>{const b=e.target.closest('.s');if(!b)return;if(b.dataset.rs){val('colore').dispatchEvent(new Event('input',{bubbles:true}));return}const o=JSON.parse($('sg').dataset.s)[b.dataset.i];val('marca').value=o[0];val('materiale').value=o[1];val('colore').value=o[3];val('tipo').value=o[2].replace(new RegExp(o[1].replace(/[+]/g,'\\+'),'i'),'').replace(/\s+/g,' ').trim();if(o[4]){setC(o[4]);cd=1}
  $('inf').innerHTML=`<b>Da OFD:</b> ugello ${o[5]}–${o[6]} °C · piatto ${o[7]}–${o[8]} °C · densità ${o[9]} g/cm³`;
  $('sg').innerHTML=`<button class="s" data-rs="1"><i style="background:${o[4]||'transparent'}"></i><span>✓ ${o[0]} · ${o[2]} · <b>${o[3]}</b><br><span class="m">Tocca per scegliere un altro risultato</span></span></button>`};
 $('ok').onclick=async()=>{const rq=val('filamento rimasto g'),rs=String(rq?rq.value:'').trim().replace(',','.');
  if(rq&&(rs===''||isNaN(+rs)||+rs<0)){rq.style.borderColor='#e5534b';$('qt').textContent='⚠ Devi inserire quanti grammi di filamento ci sono nella bobina (anche 0 se è finita). Gli altri campi puoi lasciarli vuoti.';$('qy').style.display='none';$('qn').textContent='Ok';dq.showModal();
   $('qn').onclick=()=>{dq.close();$('qy').style.display='';$('qn').textContent='No';rq.focus()};return}
  const tt=val('tipo bobina').value,tv=val('peso vuota g').value;if(tv){if(tt==='Plastica grande')LS.tp=tv;if(tt==='Cartone grande')LS.tc=tv}
  const miss=EXTRA.filter(e=>col(norm(e))<0);if(miss.length){alert('Aggiungi allo Sheet le colonne: '+miss.join(', '));return}
  const nv=k=>k==='colore hex'?$('nc').value:k==='allarme g'||k==='peso vuota g'||!val(k)?(val(k)?val(k).value:''):val(k).value,cv=x=>{x=String(x??'').trim().replace(/\s+/g,' ');return x===''||isNaN(x)?x:+x};
  if(r){const cells=[];H.forEach((h,i)=>{const k=hk(h);let v=k==='colore hex'?(cd?$('nc').value:undefined):(val(k)?cv(val(k).value):undefined);if(v!==undefined&&String(v)!==String(g(r,k)))cells.push({r,i,val:v})});$('ff').querySelectorAll('[data-pos]').forEach(e=>{const x=byRow(+e.dataset.pos),pi=col('posizione magazzino');if(pi>=0&&e.value!==String(g(x,'posizione magazzino')))cells.push({r:x,i:pi,val:e.value})});if(cells.length)commit(cells)}
  else{const v=H.map(h=>{const k=hk(h);return k==='colore hex'?$('nc').value:(val(k)?cv(val(k).value):'')}),nr={v,row:R.length+2};backup();R.push(nr);U.push({add:v.map(x=>String(x??'')).join('|')});save();if(cfg.u){try{await api({action:'append',values:v})}catch(e){}await refresh(true)}else draw()}
  dn.close();if(window.BLE&&BLE.on&&BLE.elenco)BLE.elenco();
  if(!r&&'NDEFReader' in window){const nr=R[R.length-1];$('qt').textContent='Bobina salvata'+(g(nr,'id')?' · '+g(nr,'id'):'')+'. Scrivere adesso il tag NFC?';$('qy').textContent='📝 Scrivi il tag';$('qn').textContent='Più tardi';dq.showModal();$('qy').onclick=()=>{dq.close();$('qy').textContent='Sì';$('qn').textContent='No';scriviTag(nr)};$('qn').onclick=()=>{dq.close();$('qy').textContent='Sì';$('qn').textContent='No'}}}}
$('ba').onclick=()=>{form(null);suggerimenti()};
/* v1.8: suggerimenti mentre scrivi (non obbligatori) */
const SUGG={marca:['Bambu Lab','Inslogic','Sunlu','Elegoo','eSun','Jayo','Kingroon','Creality','Sovol','Tecbears','Deeplee'],
 materiale:['PLA','PETG','ABS','ASA','TPU','PLA CF','PETG CF','PLA Basic','PLA Matte','PLA Silk'],
 tipo:['Basic','Matte','Silk','Plus','CF','UV','Fluo','Glow']};
function suggerimenti(){const ff=$('ff');ff.querySelectorAll('datalist').forEach(x=>x.remove());
 Object.keys(SUGG).forEach(k=>{const inp=ff.querySelector(`[data-k="${k}"]`);if(!inp)return;const seen={},out=[];
  [...R.map(r=>String(g(r,k)??'').trim()),...SUGG[k]].forEach(v=>{const n=norm(v);if(v&&n&&!seen[n]){seen[n]=1;out.push(v)}});
  const dl=document.createElement('datalist');dl.id='dl-'+k.replace(/\W/g,'');dl.innerHTML=out.sort((a,b)=>a.localeCompare(b,'it')).map(v=>`<option value="${v.replace(/"/g,'&quot;')}">`).join('');
  ff.appendChild(dl);inp.setAttribute('list',dl.id);inp.setAttribute('autocomplete','off')})}
/* v1.8: bobina nuova gia' compilata dal tipo scelto sulla bilancia */
window.nuovaDaBilancia=st=>{form(null);const ff=$('ff'),tb=ff.querySelector('[data-k="tipo bobina"]');
 if(tb&&st&&st.tp){const sel=ff.querySelector(`.tgf [data-tp="${CSS.escape(st.tp)}"]`);if(sel&&!sel.classList.contains('on'))sel.click();const c=document.getElementById('tcart');if(c&&!!c.checked!==!!st.ca){c.checked=!!st.ca;c.dispatchEvent(new Event('change',{bubbles:true}))}
  if(!sel)tb.value=st.tp+(st.ca?' + cartone':'')}                       /* v1.9: tipo salvato anche se la foto non c'e' */
 const rq=ff.querySelector('[data-k="filamento rimasto g"]'),gt=Math.round(+st.g||0),tr=+st.tr;
 if(rq){if(st.tp&&tr>=0){rq.value=Math.max(0,gt-tr);$('inf').textContent=`Filamento rimasto dalla bilancia: ${gt} − ${tr} (tara) = ${Math.max(0,gt-tr)} g`}   /* v1.9: il netto della bilancia */
  else{const b=$('blb');if(b&&!b.hidden)b.click()}}
 suggerimenti()};
$('th').onclick=e=>{if(e.target.dataset.th)theme(e.target.dataset.th)};
$('bs').onclick=()=>{renderTh();$('u').value=cfg.u;$('tk').value=cfg.t;const b=JSON.parse(LS.bak||'[]');
 $('bk').innerHTML=cfg.u?'Backup automatico: nuova scheda nello Sheet (max 1 l\'ora, tiene gli ultimi 3).':'<b>Backup sul telefono</b> (max 1 l\'ora):'+b.map((x,i)=>`<div><button data-b="${i}">Ripristina</button> ${new Date(x.t).toLocaleString('it')}</div>`).join('');ds.showModal()};
$('pf').onclick=async()=>{const st=$('pfs');if(!cfg.u){st.textContent='Serve il foglio collegato.';return}st.textContent='Controllo le foto…';
 try{const r=await api({action:'pulisci'});if(!r||!r.ok)throw 0;if(!r.nonUsate){st.textContent=`✓ Nessuna foto da togliere (${r.totale} foto, tutte usate).`;return}
  if(!confirm(`Trovate ${r.nonUsate} foto non usate (su ${r.totale}). Spostarle nel cestino del Drive? Restano recuperabili per 30 giorni.`)){st.textContent='Annullato.';return}
  st.textContent='Sposto nel cestino…';const q=await api({action:'pulisci',conferma:true});st.textContent=`✓ ${q.spostate} foto spostate nel cestino. Restano ${q.usate} foto.`}
 catch(e){st.textContent='Non riesco: serve lo script del foglio 1.3.'}};
$('bk').onclick=e=>{const i=e.target.dataset.b;if(i===undefined)return;const b=JSON.parse(LS.bak)[i];if(confirm('Ripristinare questo backup? I dati attuali verranno sostituiti.')){LS.fil=JSON.stringify(b.d);location.reload()}};
$('cp').onclick=async()=>{const q=v=>{v=String(v??'');return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},t=[H,...R.map(r=>H.map((h,i)=>r.v[i]))].map(x=>x.map(q).join(';')).join('\n'),b=$('cb');b.value=t;b.style.display='block';b.select();
 try{await navigator.clipboard.writeText(t);$('cp').textContent='Copiato! Incollalo in Note, email o Fogli Google'}catch(e){$('cp').textContent='Tieni premuto sul testo qui sotto e scegli Copia'}};
$('fx').onclick=()=>{const hi=col('colore hex'),ti=col('peso vuota g'),bk=x=>norm(x).replace(/ /g,''),cells=[];let nh=0,na=0,nt=0;
 R.forEach(r=>{if(hi>=0&&!String(r.v[hi]??'').trim()){const co=norm(g(r,'colore')).split(' ').filter(Boolean),
   m=suggest(g(r,'marca'),g(r,'materiale'),g(r,'tipo'),g(r,'colore')).find(x=>x.o[4]&&bk(x.o[0])===bk(g(r,'marca'))&&(x.s>=12||(x.ov===co.length&&norm(x.o[1])===norm(g(r,'materiale')))));
   if(m){cells.push({r,i:hi,val:m.o[4]});nh++}else{cells.push({r,i:hi,val:FAM[fr(r)]});na++}}
  if(ti>=0&&!String(r.v[ti]??'').trim()&&norm(g(r,'tipo bobina'))==='bambu grande'){cells.push({r,i:ti,val:TARE.bambulab||250});nt++}});
 $('qy').style.display=cells.length?'':'none';$('qn').textContent=cells.length?'No':'Chiudi';
 $('qt').textContent=cells.length?`Da compilare: ${nh} colori HEX da Open Filament Database, ${na} colori approssimati dal nome (marca o colore non presenti nel database: potrai correggerli da "Modifica"), ${nt} pesi di bobina vuota Bambu. Le celle già riempite non vengono toccate. Con lo Sheet collegato può servire un minuto. Procedo?`:'Non c\'è niente da compilare.';dq.showModal();
 $('qy').onclick=async()=>{dq.close();$('st').textContent='scrivo…';await commit(cells);$('st').textContent=cells.length+' valori scritti ✓'};$('qn').onclick=()=>{dq.close();$('qy').style.display=''}};
$('cl').onclick=async()=>{if(!cfg.u){$('cl').textContent='Prima salva indirizzo e token';return}const l=location.origin+location.pathname+'#u='+encodeURIComponent(cfg.u)+'&t='+encodeURIComponent(cfg.t);
 try{await navigator.clipboard.writeText(l);$('cl').textContent='Link copiato! Mandalo a te stesso e aprilo sull\'altro dispositivo'}catch(e){prompt('Copia questo link:',l)}};
$('rst').onclick=()=>{if(confirm('Cancellare le modifiche fatte sul telefono e ripartire dai dati iniziali?')){delete LS.fil;delete LS.lb;location.reload()}};
$('sv').onclick=()=>{LS.u=$('u').value.trim();LS.t=$('tk').value.trim();location.reload()};
$('bt').onclick=()=>{const rem=r=>num(r,'filamento rimasto g'),W=r=>num(r,'peso bobina g')||1000,live=R.filter(r=>rem(r)>0),tot=live.reduce((t,r)=>t+rem(r),0),orig=live.reduce((t,r)=>t+W(r),0),m=live.reduce((t,r)=>t+len(r,rem(r)),0);
 const by=(f,v)=>{const o={};live.forEach(r=>{const k=f(r)||'—';o[k]=(o[k]||0)+v(r)});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 const bars=(t,e,u,cl)=>{const mx=Math.max(1,...e.map(x=>x[1]));return `<h4>${t}</h4>`+e.slice(0,8).map(([k,v])=>`<div class="bar"><span>${k}</span><span><i style="width:${v/mx*100}%;background:${cl?cl(k):'var(--acc)'}"></i></span><b>${v}${u}</b></div>`).join('')};
 const lv=[['76–100%',0],['51–75%',0],['26–50%',0],['1–25%',0]];live.forEach(r=>{const p=rem(r)/W(r);lv[p>.75?0:p>.5?1:p>.25?2:3][1]++});
 const G=groups(),low=Object.values(G).map(a=>a.filter(r=>rem(r)>0).sort((x,y)=>rem(y)-rem(x))).filter(a=>a.length).filter(a=>{const t=Math.max(...a.map(x=>num(x,'allarme g')));return t>0&&rem(a[0])<t||rem(a[0])/W(a[0])<=.2});
 const k=(b,l)=>`<div><b>${b}</b>${l}</div>`;
 $('sb').innerHTML=`<div class="kpi">${k(live.length,'bobine in uso')}${k((tot/1000).toFixed(2)+' kg','filamento rimasto')}${k(Math.round(tot/(orig||1)*100)+'%','residuo medio')}${k('≈ '+m+' m','metri stimati')}${k(new Set(live.map(r=>g(r,'marca'))).size,'marche')}${k(R.length-live.length,'bobine finite (cestino)')}</div>`
 +bars('Grammi per materiale',by(r=>g(r,'materiale'),rem),' g')+bars('Bobine per marca',by(r=>g(r,'marca'),()=>1),'')+bars('Grammi per colore',by(fr,rem),' g',c=>FAM[c])+bars('Livello delle bobine',lv,'')+bars('Bobine per tipo',by(r=>g(r,'tipo bobina'),()=>1),'')
 +`<h4>Da riordinare (allarme o sotto il 20%)</h4>`+(low.map(a=>`<div class="m">${g(a[0],'marca')} - ${g(a[0],'colore')} (${ml(a[0])}) · ${rem(a[0])} g${a.length>1?' · ×'+a.length:''}</div>`).join('')||'<div class="m">Niente da riordinare.</div>');dst.showModal()};
theme(LS.th||'PictoPrint');$('rf').onclick=()=>refresh(true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('focus',()=>refresh());
$('bp').onclick=()=>{rp();dps.showModal()};
$('pa').onclick=()=>{const v=$('pn').value.trim();if(!v)return;const p=POS();if(!allPos().some(x=>x.toLowerCase()===v.toLowerCase())){p.push(v);LS.pos=JSON.stringify(p)}$('pn').value='';rp();draw()};
$('pl').onclick=e=>{const d=e.target.dataset.dp;if(d){LS.pos=JSON.stringify(POS().filter(x=>x!==d));rp();draw()}};
$('vr').onclick=e=>{const v=e.target.dataset.v;if(v){vw=v;LS.vw=v;draw()}};$('so').value=so;$('so').onchange=e=>{so=e.target.value;LS.so=so;draw()};
$('ty').onclick=e=>{const t=e.target.dataset.ty;if(t!==undefined){ty=(t===ty)?'':t;draw()}};
$('pr').onclick=e=>{const p=e.target.dataset.pf;if(p!==undefined){pf=(p===pf)?'':p;draw()}};
load();if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
