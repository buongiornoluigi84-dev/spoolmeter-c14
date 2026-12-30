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
