# Card v2 (L11.96)

Pagina privata di apertura e chiusura, una per sessione (nome «Card <Empire o scrivania> S<n>»). Le scelte di Luke si salvano sul suo account; alla conferma la pagina avvisa la chat.

| File | A cosa serve |
|---|---|
| `index.html` | La pagina, uguale per ogni scrivania |
| `prepara-scrivania.mjs` | Genera `card.json` e `dati.json`, in sola lettura sul repository. Vale anche per l'Hub |
| `genera-dati.mjs` | I registri dell'Hub; lo chiama `prepara-scrivania` |
| `verifica-card.mjs` | Controllo obbligatorio prima di aggiornare la pagina |
| `leggi-conferma.mjs` | Dice se la conferma vale ancora. Non e' mai un GO |
| `chiusura.mjs` | Confronta promesso e fatto. Una prova che non si ritrova non vale |
| `tests/run.sh` | Tutte le prove, da rifare a ogni modifica |

`R` = radice SteelWolf_Empire, `V` = questa cartella. `W` = cartella di lavoro: per l'Hub `R/_scratch/card/<slug>-S<n>`; per le altre scrivanie
`<repository>/_scratch/card/<slug>-S<n>`, con `_scratch/` nel loro `.gitignore` (se non c'e', `prepara-scrivania` si ferma).

Sessione cloud: gli strumenti girano sul PC con `device_bash`; `card.json`, `dati.json` e `chiusura.json` si portano nel contenitore con `device_stage_files`.

## Apertura

    node V/prepara-scrivania.mjs --root=R --slug=<slug> --out=W --avvio=trig_...
    node V/verifica-card.mjs --slug=<slug> --sessione=S<n> --repo=<repository> --avvio=trig_... W/card.json W/dati.json V/index.html

Dopo l'avviso, o con «fatto»:

    node V/leggi-conferma.mjs W/card.json <documento.json>

Fra i primi due comandi si possono aggiungere a `card.json` decisioni, scadenze e misure vere. Poi si aggiorna la pagina di questa sessione (campo `pagina` di
`card.json`; se manca se ne crea una nuova): `card.json` e `dati.json`. Il codice `card_page` dell'index e' solo l'interruttore: non ci si scrive.

## Chiusura

    node V/prepara-scrivania.mjs --root=R --slug=<slug> --out=W --avvio=trig_... --chiusura
    node V/leggi-conferma.mjs W/card.json <documento.json> --out=W/scelte.json
    node V/chiusura.mjs <repository> W/card.json W/dati.json W/scelte.json W/prove.json W/chiusura.json
    node V/verifica-card.mjs --slug=<slug> --sessione=S<n> --repo=<repository> --avvio=trig_... W/card.json W/dati.json V/index.html W/chiusura.json

Al secondo comando si prosegue anche con l'uscita 1, purche' `esito` sia `SUPERATA` o `ASSENTE`. Uscita 2 = documento non letto: STOP, si rilegge l'archivio.
Solo se l'archivio risponde che il documento non esiste si mette `--assente` al posto di `<documento.json>`.
Poi si aggiorna l'artefatto con `card.json`, `dati.json` **e** `chiusura.json`.

`--chiusura` tiene la card confermata e rinnova solo dati, le due misure di GitHub e il promemoria; le altre misure dell'apertura si tolgono. Se `W` non c'e' piu', `card.json` si riprende dalla pagina.
`<documento.json>` = `sessioni/<slug>-S<n>` dell'archivio. `prove.json`: forma in `tests/prova-strumenti.sh` (`pp.json`).
Campo `apertura`, obbligatorio se all'apertura c'erano note, voce nuova o domande «Serve la tua mano» (S238): `[{"t":"titolo","righe":["riga della nota, uguale"],"serve":["id di teServe"],"prove":[...]}]`,
oppure `rinviato` e `passa` al posto di `prove`. Una riga o una domanda senza esito ferma la chiusura: niente di gia' fatto puo' ricomparire come da fare.
 Dopo la conferma:

    node V/leggi-conferma.mjs W/card.json <documento.json> W/chiusura.json

Con `chiusura.json` l'esito parla della chiusura; senza, dell'apertura.

## Pagina nuova per ogni sessione

Dopo la creazione: `node V/prepara-scrivania.mjs --root=R --slug=<slug> --out=W --segna --pagina=<codice>`. A chiusura confermata: lo stesso con `--segna --sigilla`, poi si ripubblica `card.json`: la pagina passa in sola lettura.
Ogni pagina nuova puo' richiedere di nuovo il permesso dell'avviso automatico.

1. Artefatto privato in due passi: prima solo `index.html`, `card.json` e `dati.json`; poi, con `declare_capabilities`, la dichiarazione. Insieme, alla prima pubblicazione, il servizio li rifiuta (422, misurato 27/12/2026). La dichiarazione: `{"db": {"rules": [{"path": "sessioni", "read": "owner", "write": "owner"}]}, "mcp": {"servers": [{"server": "Claude Code Remote", "tools": ["fire_trigger"]}]}}`.
2. Prima card di una scrivania: prova di apertura riuscita, poi `card_page: <codice>` nell'index dell'Hub, con il GO di Luke. Il codice va senza virgolette. Fa da interruttore: le sessioni dopo non lo cambiano.

## Blocco facoltativo `card-v2` nel briefing

Lo scrive la chiusura accanto a `swe-model`: un oggetto JSON con solo `titolo`, `teServe`, `decisioni`, `lotti`, `scadenze`, `consigli`, `nomi`, `attende`, `nasce`,
`lezioni`, `premortem`, `pianoApertura`, `pianoVoci`, `cambi`, `fatte`. `teServe`, `premortem` e `cambi` si aggiungono ai dati misurati. Un campo diverso ferma la preparazione.

## Limiti noti

- Serve un briefing con il blocco `swe-model`.
- La pagina fa scattare il promemoria senza testo suo: con un testo il servizio rifiuta (misurato 23/12/2026). Le istruzioni stanno nel promemoria.
- Scrivania con le guardie (misurato S239, ST-Trader): `index.html` si pubblica da una copia in `W`, perche' dalla cartella del plugin `desk-guard` lo blocca; leggere l'archivio (`db_get`) puo' far comparire una richiesta di permesso, che Luke approva.
- Nei thread LOCALI dei progetti mancano `send_later` e `delete_trigger` (misurato S239): niente `--avvio`. Dopo la Conferma Luke scrive «fatto» al coordinatore, che lo passa al thread.
- L'avviso automatico chiede un permesso la prima volta. Senza, la conferma resta salvata e Luke scrive «fatto».
- Il permesso della pagina copre tutti i promemoria dell'account, non solo quello della card: la pagina deve restare privata.
