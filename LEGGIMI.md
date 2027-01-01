# PictoPrint Filamenti

Magazzino delle bobine di filamento 3D, con i dati nel tuo Google Sheet.
Versione: **v1.0-alpha** — stessa app dell'app sorgente, divisa in file, con il tema PictoPrint e installabile.

## File

| File | Cosa contiene |
| --- | --- |
| `index.html` | La pagina (struttura e finestre) |
| `style.css` | Lo stile, tema PictoPrint nero e giallo |
| `app.js` | La logica dell'app (uguale all'app sorgente) |
| `ofd.js` | Il database dei filamenti, Open Filament Database (licenza MIT) |
| `manifest.json`, `sw.js`, `icons/` | Per installarla come app su Android e iPhone |
| `apps-script/` | Lo script da incollare nel Google Sheet e il modello del foglio |
| `originale/` | L'app sorgente com'era, senza modifiche |

## Provarla sul computer

Il service worker e l'installazione funzionano solo da un indirizzo `https` (GitHub Pages).
Per una prova veloce basta aprire `index.html` con Chrome: l'app parte in modalità "sul telefono".

## Installarla

- **Android (Chrome):** apri l'indirizzo GitHub Pages → menu ⋮ → **Installa app** (o "Aggiungi a schermata Home").
- **iPhone (Safari):** apri l'indirizzo → pulsante **Condividi** → **Aggiungi alla schermata Home**.

## Collegare il Google Sheet

Uguale all'app sorgente: importa `apps-script/modello-sheet.csv` in un foglio nuovo, incolla
`apps-script/Code.gs` in Estensioni → Apps Script, cambia il token, distribuisci come App web
(Esegui come: Io, Accesso: Chiunque), poi in ⚙ incolla URL e token.

Crediti: app sorgente "App Filamenti" creata con l'aiuto di Claude, dati da Open Filament Database (MIT).


## v1.1 (30/12/2026)
- Pagina **🧵 Tipi** (in alto): tipi di bobina con foto (fotocamera del telefono), peso a vuoto, materiale e note. Le foto vanno nella cartella "SpooLMeter foto" del Drive.
- Nel modulo della bobina il tipo si sceglie da una **griglia di foto**: il peso a vuoto si compila da solo.
- Tipo nuovo: scrivendo la marca, l'app propone il peso a vuoto dalla tabella delle marche (da verificare).
- Sulla scheda della bobina compaiono **ID** (B001…) e **Tag NFC**.
- Serve lo script del foglio **1.1** (apps-script/Code.gs: rimetti la tua parola segreta prima di incollarlo; questo file sul repository NON contiene la parola).


## v1.2 (31/12/2026)
- Telefono (fino a 700 px): barra in alto su una riga con sole icone (tieni premuto per vedere il nome), pulsante tondo + in basso a destra per aggiungere una bobina, ricerca più bassa, colori/materiali/posizioni su righe che scorrono, pulsante unico per le viste, Elenco come vista di partenza.
- Tutti i pulsanti si schiacciano e diventano gialli al tocco, con una vibrazione brevissima (Android).
- ↶ Annulla chiede conferma e dice cosa torna come prima.
- Nuovo file mobile.js. Tablet e PC restano come prima.


## v1.3 (31/12/2026)
- Collegamento Bluetooth con la bilancia SpooLMeter_c14 (Chrome su Android o PC, dal sito GitHub, non dal file): icona ⚖ in alto e striscia "Collega la bilancia" all'apertura.
- Al collegamento: ora, ID assegnati (con conferma) alle bobine che non ce l'hanno, elenco delle bobine verso la bilancia (con tipo bobina e peso a vuoto).
- Pesate dalla bilancia (anche quelle in coda) in una finestra da confermare: Salva nel foglio o Scarta.
- Tag abbinati, scritti o cancellati sulla bilancia aggiornano la colonna Tag NFC del foglio.
- Bobina con tag che la bilancia non conosce: l'app la cerca nel foglio e le manda i dati.
- Striscia col peso netto dal vivo mentre è collegata. Nuovo file ble.js. Serve lo script 1.1 (nessuna modifica).


## v1.4 (31/12/2026)
- 🧵 Tipi → "📥 Importa i 12 tipi": i tipi di bobina di Luigi con foto ritagliate e peso, piu' "Cartone refill" (30 g).
- Nel modulo della bobina: casella "+ cartone refill" sotto la griglia dei tipi (Tipo bobina = "Inslogic + cartone"),
  pulsante "⚖ Prendi dalla bilancia" per il filamento rimasto (peso totale − tara).
- "📝 Scrivi tag" dal telefono (Chrome su Android, dal sito): dopo il salvataggio di una bobina nuova e sulla scheda di ogni bobina.
  Conferma prima di sovrascrivere un'altra bobina; il tag viene abbinato nel foglio.
- Nuovo file nfc.js e tipi_db.json. Serve lo script del foglio 1.2 (apps-script/Code.gs, senza parola segreta).

## v1.5 (31/12/2026)
- Tolti i suggerimenti di Open Filament Database dal modulo della bobina: niente piu' elenco che cambia la marca.
  Il colore si scrive a mano e la tinta si sceglie col riquadro o col codice hex.

## v1.6 (01/01/2027)
- Nel modulo della bobina non c'e' piu' il campo "Colore" da scrivere: scegli la tinta col riquadro e la barra
  (o il codice hex) e il nome (Giallo, Blu, Rosa...) si mette da solo. Le bobine gia' salvate tengono il loro nome.

## v1.7 + script 1.3 (01/01/2027)
- "Importa i tipi" non crea piu' foto doppie nel Drive (riusa quella con lo stesso nome).
- In ⚙ "🧹 Pulisci foto": sposta nel cestino del Drive le foto che nessun tipo usa, dopo conferma.
- Backup automatici: ne restano al massimo 3.

## v1.8 (01/01/2027) - serve il firmware v0.9.19
- Il riquadro della bilancia mostra il netto anche per una bobina non in magazzino, col tipo scelto sul display.
  Toccandolo: bobina nuova gia' compilata (tipo, cartone, filamento rimasto) oppure la scheda se e' gia' in magazzino.
- Suggerimenti mentre scrivi in Marca, Materiale e Tipo (dalle tue bobine + un elenco base), non obbligatori.
- Marca e altri testi si salvano senza spazi in piu'; l'elenco raggruppa le marche scritte in modo diverso (maiuscole/spazi).

## v1.9 (01/01/2027)
- Toccando il riquadro verde, il filamento rimasto e' il netto calcolato dalla bilancia (totale - tara del tipo scelto sul display),
  non piu' il peso lordo. Il tipo bobina si salva anche se la sua foto non viene trovata.
