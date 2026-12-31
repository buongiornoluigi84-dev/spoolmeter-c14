/* PictoPrint Filamenti v1.4 - scrivere i tag NFC dal telefono (Chrome su Android, Web NFC).
   Scrive lo stesso testo della bilancia: "SpooLMeter B004 | Sovol | PLA CF | Giallo | Inslogic + cartone | 229 g"
   e abbina il tag alla bobina nel foglio (colonna Tag NFC). Il tag non viene bloccato. */
(() => {
  const $ = id => document.getElementById(id);
  const matR = r => [g(r, 'materiale'), String(g(r, 'tipo')).trim()].filter(Boolean).join(' ');
  const pulito = x => String(x ?? '').replace(/[|\n]/g, ' ').trim();
  function testoTag(r) {
    let t = `SpooLMeter ${g(r, 'id')} | ${pulito(g(r, 'marca'))} | ${pulito(matR(r))} | ${pulito(g(r, 'colore'))}`;
    const tb = pulito(g(r, 'tipo bobina')); if (tb) t += ` | ${tb}`;
    const ta = taraBobina(r); if (ta >= 0) t += ` | ${ta} g`;
    return t;
  }
  async function assegnaId(r) {
    const ci = col('id'); if (ci < 0) throw new Error('nel foglio manca la colonna ID (usa "Prepara foglio")');
    let max = 0; R.forEach(x => { const m = /^B(\d+)$/i.exec(String(g(x, 'id')).trim()); if (m) max = Math.max(max, +m[1]) });
    await commit([{r, i: ci, val: 'B' + String(max + 1).padStart(3, '0')}]);
  }
  let ac = null;
  const msg = (t, col) => { $('nfm').innerHTML = t; $('nfm').style.color = col || ''; };
  const pulsanti = h => { $('nfb').innerHTML = h; };
  function chiudi() { try { ac && ac.abort(); } catch (_) {} ac = null; if (dnf.open) dnf.close(); }
  function chiedi(testo, si) {
    return new Promise(res => {
      msg(testo, 'var(--acc)');
      pulsanti(`<button class="p" id="nfy">${si}</button> <button id="nfn">Annulla</button>`);
      $('nfy').onclick = () => res(true); $('nfn').onclick = () => res(false);
    });
  }
  window.scriviTag = async function (r) {
    if (!('NDEFReader' in window)) { avviso('Per scrivere i tag serve Chrome su Android, con l\'NFC acceso, aprendo l\'app dal sito'); return; }
    if (!r) return;
    try { if (!String(g(r, 'id')).trim()) await assegnaId(r); } catch (e) { avviso('ID non assegnato: ' + e.message); return; }
    r = R.find(x => x.row === r.row) || r;
    const id = String(g(r, 'id')).trim(), txt = testoTag(r);
    $('nft').textContent = `Scrivi il tag · ${id}`;
    $('nfx').textContent = txt;
    msg('📱 Avvicina il tag al <b>retro del telefono</b> e tienilo fermo…');
    pulsanti('<button id="nfn">Annulla</button>'); $('nfn').onclick = chiudi;
    dnf.showModal();
    ac = new AbortController();
    const nd = new NDEFReader();
    let busy = false;
    nd.onreadingerror = () => { if (!busy) msg('Tag non letto: tienilo fermo. I tag Bambu non si possono scrivere.', 'var(--warn,#f39c12)'); };
    nd.onreading = async ev => {
      if (busy) return; busy = true;
      const uid = String(ev.serialNumber || '').split(':').filter(Boolean).map(x => x.toUpperCase().padStart(2, '0')).join(' ');
      let old = '';
      for (const rec of ev.message.records) {
        if (rec.recordType === 'text') { try { old = new TextDecoder(rec.encoding || 'utf-8').decode(rec.data); } catch (_) { old = '(testo)'; } break; }
        if (rec.recordType !== 'empty') { old = '(altri dati)'; break; }
      }
      const suo = /^SpooLMeter (\S+)/.exec(old), altra = R.find(x => x !== r && uid && String(g(x, 'tag nfc')).toUpperCase() === uid);
      let domanda = '';
      if (suo && suo[1] !== id) domanda = `Questo tag contiene <b>${escH(old.split(' | ').slice(0, 4).join(' · ').replace('SpooLMeter ', ''))}</b>. Sovrascriverlo?`;
      else if (old && !suo) domanda = 'Questo tag contiene già altri dati. Sovrascriverlo?';
      else if (!old && altra) domanda = `Questo tag è abbinato a <b>${escH(g(altra, 'id') + ' · ' + g(altra, 'marca') + ' · ' + g(altra, 'colore'))}</b>. Sovrascriverlo?`;
      if (domanda && !(await chiedi(domanda, 'Sovrascrivi'))) { chiudi(); return; }
      msg('✍ Scrivo il tag… non toglierlo'); pulsanti('');
      try {
        await nd.write({records: [{recordType: 'text', lang: 'it', data: txt}]}, {overwrite: true, signal: ac.signal});
      } catch (e) {
        msg('Scrittura non riuscita: ' + escH(e.message || e) + '. Riprova.', '#e74c3c');
        pulsanti('<button id="nfn">Chiudi</button>'); $('nfn').onclick = chiudi; busy = false; return;
      }
      try {                                          // abbina il tag alla bobina, e lo toglie da altre bobine
        const ti = col('tag nfc');
        if (ti >= 0 && uid) {
          const cells = R.filter(x => x !== r && String(g(x, 'tag nfc')).toUpperCase() === uid).map(x => ({r: x, i: ti, val: ''}));
          if (String(g(r, 'tag nfc')).toUpperCase() !== uid) cells.push({r, i: ti, val: uid});
          if (cells.length) await commit(cells);
        }
      } catch (_) {}
      msg('✓ Tag scritto e abbinato' + (uid ? ` <span class="m">(${uid})</span>` : ''), '#2ecc71');
      pulsanti('<button class="p" id="nfn">Fatto</button>'); $('nfn').onclick = chiudi;
      try { ac.abort(); } catch (_) {}
      if (window.BLE && BLE.on && BLE.elenco) BLE.elenco();
    };
    try { await nd.scan({signal: ac.signal}); }
    catch (e) {
      msg((e && e.name === 'NotAllowedError') ? 'Chrome non ha il permesso per l\'NFC: premi Consenti quando lo chiede.' : 'NFC non disponibile: accendi l\'NFC del telefono e riprova.', '#e74c3c');
      pulsanti('<button id="nfn">Chiudi</button>'); $('nfn').onclick = chiudi;
    }
  };
})();
