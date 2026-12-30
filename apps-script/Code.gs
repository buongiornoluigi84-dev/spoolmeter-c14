// =====================================================================
//  PictoPrint Filamenti · script del foglio "gestione filamenti app"
//  Versione script 1.1 (va con l'app PictoPrint Filamenti v1.1 e la bilancia SpooLMeter_c14)
//
//  Fa tutto quello che faceva lo script dell'app sorgente (leggi, set, append, del, backup)
//  e in piu':
//   - foglio "Spool" con le colonne ID e Tag NFC in fondo
//   - foglio "Pesate" (storico delle pesate arrivate dalla bilancia)
//   - foglio "Tipi bobina" (peso della bobina vuota, foto, note)
//   - cartella "SpooLMeter foto" sul Drive per le foto dei tipi di bobina
//   - comandi: prepara, pesata, pesate, abbina, tipo, deltipo, foto
//
//  Per preparare il foglio la prima volta: menu "SpooLMeter" > "Prepara foglio"
//  (oppure qui sopra scegli la funzione preparaFoglio e premi Esegui).
// =====================================================================

// >>> Rimetti qui la TUA parola segreta, la stessa di prima (riga 2 del vecchio script) <<<
const TOKEN = 'METTI_QUI_LA_TUA_PAROLA';

const VERSIONE = '1.1';
const NOME_SPOOL = 'Spool';
const NOME_PESATE = 'Pesate';
const NOME_TIPI = 'Tipi bobina';
const NOME_CARTELLA = 'SpooLMeter foto';

// colonne del foglio Spool (1 = A). Le prime 13 sono quelle dell'app sorgente.
const C = {
  marca: 1, materiale: 2, tipo: 3, colore: 4, diam: 5, pesoBobina: 6, rimasto: 7,
  tipoBobina: 8, note: 9, posizione: 10, hex: 11, allarme: 12, pesoVuota: 13,
  id: 14, tag: 15
};
const TITOLI_SPOOL = ['Marca', 'Materiale', 'Tipo', 'Colore', 'Ø', 'Peso bobina (g)', 'Filamento rimasto (g)',
  'Tipo bobina', 'Note', 'Posizione magazzino', 'Colore HEX', 'Allarme (g)', 'Peso vuota (g)', 'ID', 'Tag NFC'];
const TITOLI_PESATE = ['Data e ora', 'ID', 'Bobina', 'Tag NFC', 'Peso totale (g)', 'Tara (g)', 'Filamento netto (g)', 'Ricevuta il'];
const TITOLI_TIPI = ['Nome', 'Marca', 'Materiale bobina', 'Peso vuota (g)', 'Foto', 'Note'];
// tipi di partenza: pesi "da verificare" pesando una bobina vuota
const TIPI_INIZIALI = [
  ['Bambu riutilizzabile', 'Bambu Lab', 'plastica', 250, '', 'da verificare'],
  ['Insologic riutilizzabile', 'Insologic', 'plastica', '', '', 'da pesare'],
  ['Sunlu nera', 'Sunlu', 'plastica', 220, '', 'da verificare'],
  ['Sunlu leggera (trasparente)', 'Sunlu', 'plastica', 139, '', 'da verificare'],
  ['Creality', 'Creality', 'plastica', '', '', 'da pesare'],
  ['Flashforge', 'Flashforge', 'plastica', '', '', 'da pesare'],
  ['Deeplee', 'Deeplee', 'plastica', '', '', 'da pesare'],
  ['Altro', '', '', '', '', '']
];

// ---------- utilita' ----------
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const ss = () => SpreadsheetApp.getActive();
function sh() {                                   // foglio Spool (o il primo, se non e' ancora stato preparato)
  return ss().getSheetByName(NOME_SPOOL) || ss().getSheets()[0];
}
function fogliOrCrea(nome, titoli) {
  let s = ss().getSheetByName(nome);
  if (!s) { s = ss().insertSheet(nome); s.appendRow(titoli); s.setFrozenRows(1); s.getRange(1, 1, 1, titoli.length).setFontWeight('bold'); }
  return s;
}
function conBlocco(fn) {                          // una scrittura alla volta (app e bilancia insieme)
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function prossimoId() {
  const s = sh(), n = s.getLastRow();
  let max = 0;
  if (n >= 2 && s.getLastColumn() >= C.id) {
    s.getRange(2, C.id, n - 1, 1).getValues().forEach(r => {
      const m = String(r[0]).match(/^B(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
  }
  return 'B' + String(max + 1).padStart(3, '0');
}
function rigaDa(id, tag) {                        // numero di riga della bobina (per ID, poi per tag)
  const s = sh(), n = s.getLastRow();
  if (n < 2 || s.getLastColumn() < C.tag) return 0;
  const v = s.getRange(2, C.id, n - 1, 2).getValues();
  if (id) for (let i = 0; i < v.length; i++) if (String(v[i][0]) === String(id)) return i + 2;
  if (tag && tag !== '-') for (let i = 0; i < v.length; i++) if (String(v[i][1]).toUpperCase() === String(tag).toUpperCase()) return i + 2;
  return 0;
}
function taraDi(riga) {                           // peso vuota della riga, altrimenti quello del tipo di bobina
  const s = sh();
  const pv = Number(s.getRange(riga, C.pesoVuota).getValue());
  if (pv > 0) return pv;
  const tipo = String(s.getRange(riga, C.tipoBobina).getValue());
  const t = ss().getSheetByName(NOME_TIPI);
  if (t && tipo && t.getLastRow() >= 2) {
    const v = t.getRange(2, 1, t.getLastRow() - 1, 4).getValues();
    for (const r of v) if (String(r[0]) === tipo && Number(r[3]) > 0) return Number(r[3]);
  }
  return -1;
}
function dataBilancia(t) {                        // la bilancia manda l'ora locale in secondi
  t = Number(t) || 0;
  if (t < 1600000000) return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return Utilities.formatDate(new Date(t * 1000), 'UTC', 'yyyy-MM-dd HH:mm');
}

// ---------- menu nel foglio ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('SpooLMeter').addItem('Prepara foglio', 'preparaFoglio').addToUi();
}

// ---------- prepara foglio (non cancella niente) ----------
function preparaFoglio() {
  return conBlocco(() => {
    const fatto = [];
    let s = ss().getSheetByName(NOME_SPOOL);
    if (!s) { s = ss().getSheets()[0]; fatto.push('rinominato "' + s.getName() + '" in "' + NOME_SPOOL + '"'); s.setName(NOME_SPOOL); }
    // titoli mancanti (non tocca quelli che ci sono)
    const cols = Math.max(s.getLastColumn(), 1);
    const tit = s.getRange(1, 1, 1, Math.max(cols, TITOLI_SPOOL.length)).getValues()[0];
    TITOLI_SPOOL.forEach((t, i) => { if (!String(tit[i]).trim()) { s.getRange(1, i + 1).setValue(t); fatto.push('colonna ' + t); } });
    s.getRange(1, 1, 1, TITOLI_SPOOL.length).setFontWeight('bold');
    s.setFrozenRows(1);
    // ID alle bobine che non ce l'hanno
    const n = s.getLastRow();
    if (n >= 2) {
      const ids = s.getRange(2, C.id, n - 1, 1).getValues();
      let nuovi = 0;
      for (let i = 0; i < ids.length; i++) {
        const marca = s.getRange(i + 2, C.marca).getValue();
        if (!String(ids[i][0]).trim() && String(marca).trim()) { s.getRange(i + 2, C.id).setValue(prossimoId()); nuovi++; }
      }
      if (nuovi) fatto.push(nuovi + ' ID assegnati');
    }
    if (!ss().getSheetByName(NOME_PESATE)) { fogliOrCrea(NOME_PESATE, TITOLI_PESATE); fatto.push('foglio ' + NOME_PESATE); }
    if (!ss().getSheetByName(NOME_TIPI)) {
      const t = fogliOrCrea(NOME_TIPI, TITOLI_TIPI);
      t.getRange(2, 1, TIPI_INIZIALI.length, TITOLI_TIPI.length).setValues(TIPI_INIZIALI);
      fatto.push('foglio ' + NOME_TIPI);
    }
    cartellaFoto();
    const msg = fatto.length ? 'Fatto: ' + fatto.join(', ') : 'Il foglio era gia\' pronto';
    try { SpreadsheetApp.getUi().alert('SpooLMeter', msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) {}
    return msg;
  });
}
function cartellaFoto() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('cartellaFoto');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(NOME_CARTELLA);
  p.setProperty('cartellaFoto', f.getId());
  return f;
}

// ---------- lettura ----------
function doGet(e) {
  const p = e.parameter || {};
  if (p.t !== TOKEN) return out({error: 'token'});
  if (p.what === 'tipi') {
    const t = ss().getSheetByName(NOME_TIPI);
    return out({values: t ? t.getDataRange().getValues() : []});
  }
  if (p.what === 'pesate') {
    const s = ss().getSheetByName(NOME_PESATE);
    if (!s) return out({values: []});
    const n = s.getLastRow(), k = Math.min(Number(p.n) || 200, Math.max(n - 1, 0));
    return out({values: k ? s.getRange(n - k + 1, 1, k, TITOLI_PESATE.length).getValues() : []});
  }
  if (p.what === 'info') return out({versione: VERSIONE, preparato: !!ss().getSheetByName(NOME_TIPI)});
  return out({values: sh().getDataRange().getValues()});   // come prima: tutto il foglio Spool
}

// ---------- scrittura ----------
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.t !== TOKEN) return out({error: 'token'});
  try {
    return out(conBlocco(() => esegui(d)));
  } catch (err) {
    return out({error: String(err)});
  }
}
function esegui(d) {
  const s = sh();
  switch (d.action) {
    // --- comandi dell'app sorgente, uguali a prima ---
    case 'set':
      s.getRange(d.row, d.col).setValue(d.value);
      return {ok: true};
    case 'append': {
      const v = (d.values || []).slice();
      while (v.length < TITOLI_SPOOL.length) v.push('');
      if (!String(v[C.id - 1]).trim()) v[C.id - 1] = prossimoId();   // ogni bobina nuova riceve il suo ID
      s.appendRow(v);
      return {ok: true, id: v[C.id - 1], row: s.getLastRow()};
    }
    case 'del':
      s.deleteRow(s.getLastRow());
      return {ok: true};
    case 'delrow':                                  // cancella una riga precisa (per ID o numero di riga)
      if (d.id) { const r = rigaDa(d.id, ''); if (r) s.deleteRow(r); return {ok: !!r}; }
      if (d.row >= 2) { s.deleteRow(d.row); return {ok: true}; }
      return {ok: false};
    case 'backup':
      backupSheet();
      return {ok: true};

    // --- nuovi ---
    case 'prepara':
      return {ok: true, msg: preparaFoglio()};
    case 'pesata':
      return pesata(d.id, d.uid, d.g, d.ts);
    case 'pesate': {                                // tante pesate insieme (coda della bilancia)
      const res = (d.list || []).map(q => pesata(q.id, q.uid, q.g, q.ts));
      return {ok: true, n: res.length, res: res};
    }
    case 'abbina':
      return abbina(d.id, d.uid);
    case 'tipo':
      return salvaTipo(d);
    case 'deltipo': {
      const t = ss().getSheetByName(NOME_TIPI);
      const r = t ? rigaTipo(t, d.nome) : 0;
      if (r) t.deleteRow(r);
      return {ok: !!r};
    }
    case 'foto':
      return salvaFoto(d);
  }
  return {error: 'azione sconosciuta: ' + d.action};
}

// una pesata dalla bilancia: storico + Filamento rimasto
function pesata(id, uid, g, ts) {
  g = Math.round(Number(g) || 0);
  const quando = dataBilancia(ts);
  const uidv = uid && uid !== '-' ? String(uid) : '';
  const riga = rigaDa(id && id !== '-' ? id : '', uidv);
  const s = sh();
  let tara = -1, netto = '', nome = '', idv = id && id !== '-' ? String(id) : '';
  if (riga) {
    idv = String(s.getRange(riga, C.id).getValue());
    nome = [s.getRange(riga, C.marca).getValue(), s.getRange(riga, C.materiale).getValue(), s.getRange(riga, C.colore).getValue()].join(' ');
    tara = taraDi(riga);
  }
  const p = fogliOrCrea(NOME_PESATE, TITOLI_PESATE);
  // la stessa pesata arriva due volte se la conferma alla bilancia si e' persa: la salto
  const n = p.getLastRow();
  if (n >= 2) {
    const ultime = p.getRange(Math.max(2, n - 49), 1, Math.min(50, n - 1), 5).getValues();
    for (const r of ultime) {
      const q = r[0] instanceof Date ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(r[0]);
      if (q === quando && String(r[1]) === idv && String(r[3]) === uidv && Number(r[4]) === g) return {ok: true, doppia: true};
    }
  }
  if (riga && tara >= 0) {
    netto = Math.max(0, g - tara);
    s.getRange(riga, C.rimasto).setValue(netto);
  }
  p.appendRow([quando, idv, nome, uidv, g, tara >= 0 ? tara : '', netto,
    Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')]);
  return {ok: true, row: riga, netto: netto};
}

// abbina un tag a una bobina (lo toglie da altre bobine che lo avevano)
function abbina(id, uid) {
  const s = sh(), r = rigaDa(id, '');
  if (!r || !uid) return {ok: false, error: 'bobina non trovata'};
  const n = s.getLastRow();
  const v = s.getRange(2, C.tag, n - 1, 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).toUpperCase() === String(uid).toUpperCase() && i + 2 !== r) s.getRange(i + 2, C.tag).setValue('');
  s.getRange(r, C.tag).setValue(uid);
  return {ok: true, row: r};
}

// tipi di bobina
function rigaTipo(t, nome) {
  if (t.getLastRow() < 2) return 0;
  const v = t.getRange(2, 1, t.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]) === String(nome)) return i + 2;
  return 0;
}
function salvaTipo(d) {
  const t = fogliOrCrea(NOME_TIPI, TITOLI_TIPI);
  if (!String(d.nome || '').trim()) return {ok: false, error: 'nome mancante'};
  const riga = [d.nome, d.marca || '', d.mat || '', d.peso === '' || d.peso == null ? '' : Number(d.peso), d.foto || '', d.note || ''];
  let r = rigaTipo(t, d.vecchio || d.nome);
  if (r) t.getRange(r, 1, 1, riga.length).setValues([riga]);
  else { t.appendRow(riga); r = t.getLastRow(); }
  return {ok: true, row: r};
}
// foto di un tipo di bobina: la salva nella cartella e torna il link per vederla
function salvaFoto(d) {
  if (!d.b64) return {ok: false, error: 'foto mancante'};
  const blob = Utilities.newBlob(Utilities.base64Decode(d.b64), d.mime || 'image/jpeg', (d.name || 'bobina') + '.jpg');
  const f = cartellaFoto().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const url = 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w600';
  if (d.nome) {
    const t = ss().getSheetByName(NOME_TIPI), r = t ? rigaTipo(t, d.nome) : 0;
    if (r) t.getRange(r, 5).setValue(url);
  }
  return {ok: true, url: url, id: f.getId()};
}

// ---------- backup (come prima) ----------
function backupSheet() {
  const s = sh(), n = 'Backup ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  s.copyTo(ss()).setName(n);
  const old = ss().getSheets().filter(x => x.getName().startsWith('Backup '));
  while (old.length > 10) ss().deleteSheet(old.shift());
}
