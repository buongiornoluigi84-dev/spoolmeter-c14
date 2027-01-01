/* PictoPrint Filamenti v1.4 - tipi di bobina con foto, peso a vuoto e note; "+ cartone refill"; import dei 12 tipi.
   I tipi stanno nel foglio "Tipi bobina" (script 1.1). Senza foglio collegato restano sul telefono. */

window.TIPI_L = [];
const TIPI_INIZIALI = [
  {nome: 'Bambu riutilizzabile', marca: 'Bambu Lab', mat: 'plastica', peso: 250, foto: '', note: 'da verificare'},
  {nome: 'Insologic riutilizzabile', marca: 'Insologic', mat: 'plastica', peso: '', foto: '', note: 'da pesare'},
  {nome: 'Sunlu nera', marca: 'Sunlu', mat: 'plastica', peso: 220, foto: '', note: 'da verificare'},
  {nome: 'Sunlu leggera (trasparente)', marca: 'Sunlu', mat: 'plastica', peso: 139, foto: '', note: 'da verificare'},
  {nome: 'Creality', marca: 'Creality', mat: 'plastica', peso: '', foto: '', note: 'da pesare'},
  {nome: 'Flashforge', marca: 'Flashforge', mat: 'plastica', peso: '', foto: '', note: 'da pesare'},
  {nome: 'Deeplee', marca: 'Deeplee', mat: 'plastica', peso: '', foto: '', note: 'da pesare'},
  {nome: 'Altro', marca: '', mat: '', peso: '', foto: '', note: ''}
];
const CART = 'Cartone refill';
const splitTb = t => { t = String(t ?? '').trim(); const c = / \+ cartone$/i.test(t); return {base: c ? t.replace(/ \+ cartone$/i, '') : t, cart: c}; };
const cartPeso = () => { const x = (window.TIPI_L || []).find(o => o.nome === CART); return x && +x.peso > 0 ? +x.peso : 30; };
// tara di una bobina: peso vuota scritto sulla riga (se c'e') o peso del tipo, + cartone se il tipo finisce con "+ cartone"
function taraBobina(r) {
  const s = splitTb(g(r, 'tipo bobina')), pv = g(r, 'peso vuota g');
  if (pv !== '' && !isNaN(+pv) && +pv > 0) return +pv + (s.cart ? cartPeso() : 0);
  const t = tareFor(g(r, 'tipo bobina'));
  return t === '' || t == null ? -1 : +t;
}
function taraForm(val) {                        // la stessa cosa, dai campi del modulo
  const tb = val('tipo bobina') ? val('tipo bobina').value : '', pv = val('peso vuota g') ? val('peso vuota g').value : '';
  const s = splitTb(tb);
  if (pv !== '' && !isNaN(+pv) && +pv > 0) return +pv + (s.cart ? cartPeso() : 0);
  const t = tareFor(tb); return t === '' || t == null ? -1 : +t;
}
const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fotoOk = u => /^https:\/\/drive\.google\.com\//.test(u) || /^data:image\/jpeg;base64,/.test(u);

// ---------- lettura ----------
async function loadTipi() {
  try {
    if (cfg.u) {
      const r = await (await fetch(cfg.u + '?t=' + encodeURIComponent(cfg.t) + '&what=tipi')).json();
      const v = (r.values || []).slice(1).filter(x => String(x[0]).trim());
      TIPI_L = v.length ? v.map(x => ({nome: String(x[0]), marca: String(x[1] ?? ''), mat: String(x[2] ?? ''),
        peso: x[3] === '' || x[3] == null ? '' : +x[3], foto: String(x[4] ?? ''), note: String(x[5] ?? '')})) : TIPI_INIZIALI.slice();
    } else {
      TIPI_L = JSON.parse(LS.tipi || 'null') || TIPI_INIZIALI.slice();
    }
  } catch (e) { TIPI_L = JSON.parse(LS.tipi || 'null') || TIPI_INIZIALI.slice(); }
  window.TIPI_L = TIPI_L;
}
const salvaLocale = () => { if (!cfg.u) LS.tipi = JSON.stringify(TIPI_L); };

// ---------- pezzi usati da app.js ----------
function tileTipo(t, on, extra) {
  const ph = t.foto && fotoOk(t.foto) ? `<img src="${escH(t.foto)}" alt="" loading="lazy">` : (t.nome === 'Altro' ? '?' : '📷');
  const peso = t.peso !== '' && t.peso != null ? `${t.peso} g` : (t.nome === 'Altro' ? 'peso a mano' : '<span class="dp">da pesare</span>');
  return `<div class="tpo ${on ? 'on' : ''}" data-tp="${escH(t.nome)}"${extra || ''}><div class="ph">${ph}</div><b>${escH(t.nome)}</b><span class="m">${peso}${t.mat ? ' · ' + escH(t.mat) : ''}</span></div>`;
}
// griglia di foto nel modulo della bobina (sostituisce il menu a tendina)
function tipoGrid(v) {
  const sb = splitTb(v), L = TIPI_L.filter(t => t.nome !== CART);
  if (sb.base && !L.some(t => t.nome === sb.base)) L.push({nome: sb.base, peso: tareBase(sb.base), foto: '', mat: '', note: 'tipo vecchio'});
  const ct = TIPI_L.find(t => t.nome === CART), cf = ct && ct.foto && fotoOk(ct.foto) ? `<img src="${escH(ct.foto)}" alt="">` : '';
  return `<input type="hidden" data-k="tipo bobina" value="${escH(v || '')}"><div class="tgf">${L.map(t => tileTipo(t, t.nome === sb.base)).join('')}</div>
  <label class="cartk">${cf}<input type="checkbox" id="tcart" ${sb.cart ? 'checked' : ''}> + cartone refill (${cartPeso()} g)</label>
  <div class="m" style="margin-top:4px">Manca la tua bobina? <a href="#" id="tgo" style="color:var(--acc)">Aggiungila in Tipi bobina</a></div>`;
}
function tbAggiorna(base) {                      // scrive "tipo" o "tipo + cartone" nel campo nascosto
  const ff = document.getElementById('ff'), inp = ff && ff.querySelector('[data-k="tipo bobina"]'); if (!inp) return;
  if (base === undefined) base = splitTb(inp.value).base;
  const c = document.getElementById('tcart');
  inp.value = base ? base + (c && c.checked ? ' + cartone' : '') : '';
  inp.dispatchEvent(new Event('input', {bubbles: true}));
}
document.addEventListener('change', e => { if (e.target.id === 'tcart') tbAggiorna(); });
document.addEventListener('click', e => {
  const ff = document.getElementById('ff');
  const b = e.target.closest('#ff .tpo');
  if (b && ff.contains(b)) {
    tbAggiorna(b.dataset.tp);
    return;
  }
  if (e.target.id === 'tgo') { e.preventDefault(); openTipi(); }
});
// ID e tag sulla scheda della bobina
function idTag(r) {
  const id = String(g(r, 'id') || '').trim(), tag = String(g(r, 'tag nfc') || '').trim();
  if (!id && !tag) return '';
  return `<div class="idt">${id ? `<span class="y">${escH(id)}</span>` : ''}${tag ? `<span>🏷 ${escH(tag)}</span>` : (id ? '<span>nessun tag</span>' : '')}</div>`;
}

// ---------- pagina Tipi bobina ----------
function openTipi() {
  $('tpg').innerHTML = TIPI_L.map((t, i) => tileTipo(t, false, ` data-ti="${i}"`)).join('');
  if (!dtp.open) dtp.showModal();
}
let teIdx = -1, teFoto = '', teNuova = '';
function editTipo(i) {
  teIdx = i; teNuova = '';
  const t = i >= 0 ? TIPI_L[i] : {nome: '', marca: '', mat: 'plastica', peso: '', foto: '', note: ''};
  teFoto = t.foto || '';
  $('tet').textContent = i >= 0 ? 'Tipo bobina' : 'Nuovo tipo di bobina';
  $('ten').value = t.nome; $('tem').value = t.marca; $('tema').value = t.mat || ''; $('tep').value = t.peso; $('teno').value = t.note;
  $('tef').innerHTML = teFoto && fotoOk(teFoto) ? `<img src="${escH(teFoto)}" alt="">` : '';
  $('tefs').textContent = ''; $('tei').textContent = cfg.u ? '' : 'Senza foglio collegato il tipo resta solo su questo telefono.';
  $('ted').style.display = i >= 0 ? '' : 'none';
  dte.showModal();
}
// collegamenti ai pulsanti: dopo che app.js ha preparato tutto
document.addEventListener('DOMContentLoaded', () => {
$('btp').onclick = openTipi;
$('tpg').onclick = e => { const b = e.target.closest('[data-ti]'); if (b) editTipo(+b.dataset.ti); };
$('tpn').onclick = () => editTipo(-1);
// v1.4: i 12 tipi del database di Luigi, con le foto ritagliate (piu' il cartone refill)
$('tpi').onclick = async () => {
  const st = $('tps');
  try {
    st.textContent = 'scarico i tipi…';
    const db = await (await fetch('tipi_db.json', {cache: 'no-store'})).json();
    const nuovi = db.filter(t => !TIPI_L.some(x => x.nome === t.nome));
    if (!nuovi.length) { st.textContent = 'I 12 tipi ci sono già.'; return; }
    if (!confirm(`Aggiungere ${nuovi.length} tipi di bobina con foto e peso? Quelli che hai già non vengono toccati.`)) { st.textContent = ''; return; }
    let n = 0;
    for (const t of nuovi) {
      st.textContent = `carico ${++n} di ${nuovi.length}: ${t.nome}…`;
      const tt = {nome: t.nome, marca: t.marca, mat: t.mat, peso: t.peso, foto: '', note: t.note};
      if (cfg.u) {
        const f = await api({action: 'foto', b64: t.foto.split(',')[1], mime: 'image/jpeg', name: t.nome, riusa: true});
        if (f && f.ok) tt.foto = f.url;
        const r = await api({action: 'tipo', vecchio: t.nome, ...tt});
        if (!r || !r.ok) throw new Error((r && r.error) || 'non salvato');
      } else { tt.foto = t.foto; TIPI_L.push(tt); salvaLocale(); }
    }
    if (cfg.u) await loadTipi();
    openTipi(); st.textContent = `✓ Aggiunti ${nuovi.length} tipi.`;
    if (dn.open) refreshGrid();
  } catch (e) { st.textContent = '⚠ Import non riuscito: ' + e.message; if (cfg.u) { await loadTipi(); openTipi(); } }
};

// peso proposto dalla tabella delle marche (app sorgente), da verificare
$('tem').oninput = () => {
  if ($('tep').value !== '') return;
  const k = norm($('tem').value).replace(/ /g, ''), p = TARE[k];
  if (p) { $('tep').value = p; $('teno').value = 'da verificare'; $('tei').textContent = `Peso proposto per ${$('tem').value}: ${p} g (tabella delle marche). Pesa una bobina vuota per esserne sicuro.`; }
};
$('tefb').onclick = () => $('tefi').click();
$('tefi').onchange = async () => {
  const f = $('tefi').files[0]; if (!f) return;
  $('tefs').textContent = 'preparo la foto…';
  try {
    const img = await new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = URL.createObjectURL(f); });
    const max = cfg.u ? 900 : 320, k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    teNuova = c.toDataURL('image/jpeg', 0.8);
    $('tef').innerHTML = `<img src="${teNuova}" alt="">`;
    $('tefs').textContent = 'foto pronta: premi Salva';
  } catch (e) { $('tefs').textContent = 'non riesco ad aprire questa foto'; }
  $('tefi').value = '';
};
$('tes').onclick = async () => {
  const nome = $('ten').value.trim();
  if (!nome) { $('tei').textContent = '⚠ Scrivi il nome del tipo.'; $('ten').focus(); return; }
  if (TIPI_L.some((t, j) => t.nome === nome && j !== teIdx)) { $('tei').textContent = '⚠ Esiste già un tipo con questo nome.'; return; }
  const vecchio = teIdx >= 0 ? TIPI_L[teIdx].nome : nome;
  const pv = $('tep').value.trim();
  const t = {nome, marca: $('tem').value.trim(), mat: $('tema').value, peso: pv === '' ? '' : +pv, foto: teFoto, note: $('teno').value.trim()};
  if (t.peso !== '' && t.note === 'da pesare') t.note = '';   // ora il peso c'e'
  $('tes').disabled = true; $('tei').textContent = 'salvo…';
  try {
    if (cfg.u) {
      if (teNuova) {
        $('tei').textContent = 'carico la foto sul Drive…';
        const r = await api({action: 'foto', b64: teNuova.split(',')[1], mime: 'image/jpeg', name: nome});
        if (!r.ok) throw new Error(r.error || 'foto non salvata');
        t.foto = r.url;
      }
      const r = await api({action: 'tipo', vecchio, ...t});
      if (!r.ok) throw new Error(r.error || 'non salvato');
      await loadTipi();
    } else {
      if (teNuova) t.foto = teNuova;
      if (teIdx >= 0) TIPI_L[teIdx] = t; else TIPI_L.push(t);
      salvaLocale();
    }
    dte.close(); openTipi(); if (dn.open) refreshGrid();
  } catch (e) {
    $('tei').textContent = '⚠ Non salvato: ' + e.message;
  }
  $('tes').disabled = false;
};
$('ted').onclick = async () => {
  if (teIdx < 0) return;
  const nome = TIPI_L[teIdx].nome;
  if (!confirm(`Eliminare il tipo "${nome}"? Le bobine che lo usano tengono il nome.`)) return;
  try {
    if (cfg.u) { await api({action: 'deltipo', nome}); await loadTipi(); }
    else { TIPI_L.splice(teIdx, 1); salvaLocale(); }
    dte.close(); openTipi();
  } catch (e) { $('tei').textContent = '⚠ Non eliminato: ' + e.message; }
};
});

// se il modulo della bobina e' aperto, aggiorna la griglia dei tipi
function refreshGrid() {
  const ff = $('ff'), inp = ff.querySelector('[data-k="tipo bobina"]');
  if (!inp) return;
  const box = inp.parentElement, v = inp.value;
  box.querySelectorAll('.tgf, .m, .cartk').forEach(x => x.remove());
  inp.insertAdjacentHTML('afterend', tipoGrid(v).replace(/^<input[^>]*>/, ''));
}
