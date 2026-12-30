// Apps Script legato al tuo Google Sheet (Estensioni > Apps Script)
const TOKEN = 'CAMBIAMI';           // stessa parola da inserire nell'app
const sh = () => SpreadsheetApp.getActive().getSheets()[0];
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet(e) {
  if (e.parameter.t !== TOKEN) return out({error: 'token'});
  return out({values: sh().getDataRange().getValues()});
}
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.t !== TOKEN) return out({error: 'token'});
  if (d.action === 'set') sh().getRange(d.row, d.col).setValue(d.value);
  if (d.action === 'append') sh().appendRow(d.values);
  if (d.action === 'del') sh().deleteRow(sh().getLastRow());
  if (d.action === 'backup') backupSheet();
  return out({ok: true});
}

// --- Backup e annulla ---
function backupSheet() {
  const s = sh(), n = 'Backup ' + Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyy-MM-dd HH:mm');
  s.copyTo(SpreadsheetApp.getActive()).setName(n);
  const old = SpreadsheetApp.getActive().getSheets().filter(x => x.getName().startsWith('Backup '));
  while (old.length > 10) SpreadsheetApp.getActive().deleteSheet(old.shift());
}
