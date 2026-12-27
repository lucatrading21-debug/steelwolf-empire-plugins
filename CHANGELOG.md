# Changelog

> Copyright © 2026 Luke SteelWolf — All Rights Reserved. See LICENSE.

All notable changes to SteelWolf Empire plugins marketplace.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) • [Semantic Versioning](https://semver.org/spec/v2.0.0.html)

---

## [marketplace 1.30.2] - swe 1.28.2 - 2026-12-28

> **S239 (Hub):** lezioni della prima scrivania con la card nuova (ST-Trader S8). Solo correzioni, la pagina non cambia.

### Fixed
- `start.md`, `end.md`, `cycle.md` e README di `card-v2`: `index.html` si pubblica da una copia nella cartella di uscita (la guardia della
  scrivania blocca quella del plugin); prima i file, poi la dichiarazione (insieme: 422); `card_page` e' solo l'interruttore; senza
  `send_later` Luke scrive «fatto» al coordinatore, o nella chat se non c'e', anche dopo una conferma superata. Il README diceva di aggiornare la pagina `card_page`: corretto (L11.125).
- `hooks/session-start.js`: l'avviso di inizio sessione non indica piu' `card_page` come pagina della card.
- `render-card.mjs`: la card esce uguale con qualunque fine riga dei suoi file; prima `verify-card` poteva bloccare una card giusta se resa
  con una copia del plugin e controllata con un'altra (L11.124). `verify-card.mjs` non conta piu' il fine riga; il resto si confronta come prima. `.gitattributes` protegge anche `assets/card/`.
- Prove nuove: copie con fine riga diverso, card cambiata a mano ancora fermata, istruzioni per le scrivanie con guardie, avviso di inizio sessione eseguito davvero.

## [marketplace 1.30.1] - swe 1.28.1 - 2026-12-27

> **S238 (Hub), segnalazione dell'owner:** nella card di chiusura le cose gia' fatte sembravano da fare: la nota scritta all'apertura,
> le domande gia' risposte, i passi di priorita' finite, i consigli e le misure dell'apertura. Solo correzioni.

### Fixed
- Pagina, in chiusura: nota e voce dell'apertura in un blocco a parte, campi vuoti per le note nuove; passi spuntati in base alle prove;
  nascosti «Serve la tua mano», «Quanto tempo hai?», consigli, cambi e voci aggiunte all'apertura; testimone senza testi vecchi.
- `leggi-conferma.mjs`: in chiusura `note` e `voce_nuova` contengono solo il testo nuovo; quello vecchio sta in `gia_lavorate_in_apertura`.
- `chiusura.mjs`: si ferma se una riga della nota di apertura o una domanda non ha un esito (campo `apertura` di `prove.json`).
- `verifica-card.mjs`: respinge una chiusura senza quegli esiti. `prepara-scrivania.mjs --chiusura`: tiene solo le misure rifatte.

## [marketplace 1.30.0] - swe 1.28.0 - 2026-12-24

> **S236 (Hub), richiesta dell'owner:** la card di una sessione nuova sovrascriveva quella di prima. Solo correzioni.

### Changed
- Card v2: una pagina per ogni sessione, col numero nel nome. `card_page` accende la card e non dice piu' quale pagina usare.
  A chiusura confermata la pagina passa in sola lettura (`prepara-scrivania.mjs --segna --sigilla`).
- Nome della pagina senza «prototipo».

### Fixed
- «Tipo da scegliere»: il tipo si legge dal campo `tipo` del modello.
- Fine riga LF fissata per `assets/card-v2/`.
- Un avviso in una chat che non ha preparato la card non fa scrivere niente; il promemoria si cancella anche se risulta gia' scattato
  (anthropics/claude-code #94748 e #86903).
- Prove degli strumenti: una prova fallita ora si segna `NO` invece di fermare tutto.

## [marketplace 1.29.0] - swe 1.27.0 - 2026-12-23

> **S235 (Hub), richiesta dell'owner:** `swe:start` e `swe:end` mostravano ancora la card vecchia, e dopo la conferma nella pagina serviva una seconda conferma in chat.

### Added
- `assets/card-v2/`: pagina privata di apertura e chiusura, generatore, controllo, lettore della conferma e le prove (`tests/run.sh`).
- Interruttore per scrivania: campo `card_page` nell'index. Assente = card v1 come prima. Pagina non aggiornabile = card v1 di riserva.
- Avvio automatico: la conferma nella pagina fa scattare il promemoria legato alla chat. L'avviso non e' una conferma ne' un GO: vale cio' che legge `leggi-conferma.mjs`.
- `prepara-scrivania.mjs` vale anche per l'Hub, legge le note di apertura e il blocco facoltativo `card-v2` del briefing.

### Fixed
- Barra in alto: ripartiva a ogni clic e non mostrava la conferma. Ora si anima solo il punto nuovo (conferma, passi spuntati, avviso).
- Lettore: toccare dopo la conferma la scelta gia' accesa la faceva risultare superata (successo in S235).
- Rilievi dei revisori (codice FAIL con 3 bloccanti, architetto e sicurezza PASS con correzioni), tutti corretti: conferma di apertura presa per chiusura,
  chiusura ferma dopo un'ora o un commit, pagina e lettore in disaccordo, cursore perso mentre si scrive, token Telegram non riconosciuto.
- Terza rilettura (FAIL, 5 rilievi) corretta: lavoro in piu' contestato che si perdeva, note e voce nuova fuori dalla firma di chiusura, avviso riuscito
  segnato come fallito, seconda pressione che cambiava l'ora della conferma, chiusura ferma se la card non era mai stata toccata.
- Quarta rilettura (PASS con correzioni, 5 rilievi) corretta: documento non letto scambiato per card mai toccata, pulsante fermo con due schermi aperti,
  contestazione che passava a un altro lavoro, conferma ignorata durante un avviso.
- Avviso automatico: il servizio rifiuta il testo aggiunto da una pagina (misurato dal vivo). Ora le istruzioni stanno nel promemoria.
- Le prove della pagina usavano i dati dell'ultima sessione e si rompevano alla sua chiusura: ora hanno dati propri.

## [marketplace 1.28.2] - swe 1.26.2 - 2026-12-22

> **S233 (Hub), richiesta dell'owner:** la card di apertura di ST-Trader S6 aveva l'ora in GMT e parita', ultimo commit, LL e Tipo vuoti, e il
> controllo la dava per buona: confrontava solo card e modello.

### Added
- `card-complete.mjs` e `render-card.mjs --complete`: la card si rifiuta se un campo mostrato e' vuoto o segnaposto, se l'ora non e' quella
  italiana, se conteggi, percentuale o scelte accese non tornano. `verify-card.mjs` lo applica sempre (exit 9).
- `verify-card.mjs --repo=<cartella>`: ramo, hash, data e messaggio dell'ultimo commit devono coincidere con git.
- `render-card.mjs --stamp`: l'ora la scrive il programma, in ora italiana. `DONE_COUNT` e `COMMIT_COUNT` si calcolano da soli.
- `render-card.mjs --out=<file>`: card in UTF-8 anche da PowerShell 5.1. Un modello con BOM si legge.
- Revisione `sw-code-reviewer`: PASS con correzioni (3 bloccanti, 5 minori), tutte applicate.
- 61 prove in `assets/card/tests/card-tests.mjs`.

### Changed
- `end` §0-quater: il gate viene PRIMA di mostrare la card (era dopo). PC non certo: si chiede prima della card.
- Hook di apertura: niente card automatica se il modello preparato non ha i dati di oggi; una card vecchia su disco viene svuotata.

### Fixed
- Etichetta "dedotto" mostrata accanto a una scelta non accesa; "handoff SS7" nella card di chiusura (il modello ora porta `S7` intero).

## [marketplace 1.28.1] - swe 1.26.1 - 2026-12-22

> **S233 (Hub), richiesta dell'owner:** il lavoro dell'owner nell'Hub o in un'altra scrivania poteva fermare la chiusura di una scrivania con la guardia.

### Changed
- `end` §0-quinquies e comando `end`: `desk-snapshot --check` con uscita 1 o 2 e' un avviso riportato nella card e nel registro, la chiusura
  prosegue. STOP solo se la voce cambiata l'ha prodotta il thread stesso. Solo testi: script, gate, publisher e guardia (`desk-guard`) invariati.

## [marketplace 1.28.0] - swe 1.26.0 - 2026-12-22

> **S233, L11.89, ADR-051 (Hub):** per chiudere, una scrivania con la guardia aveva bisogno di una sessione Hub aperta e di due
> incolla dell'owner. Ora tiene la scheda di stato a casa propria e, alla chiusura, il publisher la consegna all'Hub (disegno v0.4).

### Added
- `status-file.mjs`: validatore unico della scheda di stato, estratto da `session-gate.mjs` e usato anche dalla raccolta.
- `session-gate --mode=close`: se `<repo>/_session/status.yaml` esiste legge quella (in piu': `project`, `desk`, `status`, 8 KB,
  UTF-8, `done` non vuoto, niente `branch`/`head`/`---`); se non esiste, `_status/<slug>.yaml` dell'Hub come prima. Nell'Hub quel file e' uno STOP.
- `sw-raccolta.mjs`: `--check` (sola lettura) e `--deliver`; legge la scheda nel commit certificato dalla ricevuta su `origin`. La
  consegna costruisce il commit con un indice git temporaneo sopra `origin` dell'Hub: cartella, stage e HEAD non cambiano, mai force.
- `swe-publish.ps1`: con `-Kind close`, se la scheda di casa esiste deve essere nel manifest; dopo la ricevuta la consegna all'Hub. Consegna fallita = chiusura valida (exit 0) e comando per ripeterla.
- 94 prove nuove (`tests/scrivanie-tests.mjs`); le 172 precedenti con esito identico. `run-publish-tests.ps1` v0.5: T14 e T15 (scheda e
  consegna), T8 e T13 riallineate.
- Revisione Codex 20261222-101657 (FAIL, 6 bloccanti, tutti corretti): campi della scheda di casa su piu' righe, escape Unicode non validi,
  receipt canonico rovinato, consegna con clone indietro o di un'altra sessione, scheda dell'Hub ambigua. Secondo giro 20261222-113736 (FAIL, 2 bloccanti): quale scheda e' piu' recente ora lo dice git, non il testo. Terzo e ultimo giro 20261222-170059 (FAIL, 1 bloccante su una riga di `done`):
  corretta dopo il giro con GO dell'owner, non rivista da Codex.
- `swe-publish.ps1`: `-Session` ora rispetta le maiuscole del prefisso (`s45` non passa piu').

### Fixed
- `session-gate --mode=check` a sessione aperta dava STOP invece di `OPEN S<n>` se il briefing preparato era stato aggiornato con la
  conferma dell'owner (misurato in S233) o se c'erano note `DA_*` nuove (L9.54); e da una chat nuova, per l'id di
  montaggio della VM nel receipt. Resta STOP un altro file `S<n>_*` o `S<n>-*` accanto al briefing (GP21, S217).
- `--mode=check` fra `--mode=commit` e la scrittura del briefing dava un secondo PASS: ora `OPEN S<n>` (revisione S233).

## [marketplace 1.27.3] - swe 1.25.3 - 2026-12-19

> **S230, misure in ST-Observatory S4 (thread in Remote Control):** il thread aveva sia `mcp__visualize__show_widget` sia
> `mcp__hearthbot__post_widget`, ha usato il primo e l'owner non ha visto la card; con verify-card sul JSON del blocco
> `swe-model` e `mcp__hearthbot__post_widget` la card e' comparsa. Con la guardia v4.4, `swe:end` non puo' scrivere
> `hub/_status/<slug>.yaml` (blocco `blockWritesOutsideWorkingDirectories`).

### Fixed
- Contratto card (start/end/cycle) e SKILL: hearthbot anche in Remote Control; `show_widget` vietato dove c'e' hearthbot;
  `--model` di verify-card = JSON del blocco `swe-model` estratto in `$env:TEMP`.
- `end`: nuova §0-quinquies (`desk-snapshot --check` prima della card di chiusura, STOP su uscita 1 o 2); `_status` bloccato:
  il thread si ferma prima del gate e consegna lo yaml, lo scrive l'Hub (L11.83).

## [marketplace 1.27.2] - swe 1.25.2 - 2026-12-15

> **S226, misura in ST-Trader S4:** nei thread dei progetti Claude Code `mcp__visualize__show_widget` non mostra la card;
> `mcp__hearthbot__post_widget` con `widget: "show_widget"` la mostra (vista dall'owner alle 01:36).

### Fixed
- Contratto card (start/end/cycle) e SKILL: nei thread di progetto la card verificata si mostra con
  `mcp__hearthbot__post_widget` (widget "show_widget"); `show_widget` resta per Cowork/Hub. Il file si allega comunque.

## [marketplace 1.27.1] - swe 1.25.1 - 2026-12-15

> **S226, correzione su ordine dell'owner:** la 1.25.0 diceva di allegare la card come file nei thread dei progetti,
> senza misura che il thread non potesse mostrarla. Owner: "la card si deve vedere, i thread la creano come finora".

### Fixed
- Contratto card (start/end/cycle) e SKILL: la card si rende e si mostra come sempre (`show_widget`). Resta solo la regola
  sul testo: nei thread con coordinatore niente note di sessione ne' recap lunghi in chat.

## [marketplace 1.27.0] - swe 1.25.0 - 2026-12-15

> **S226 (Hub, PREDATOR):** nei thread dei progetti Claude Code la chiusura di ST-Trader S3 ha stampato le note due volte
> (thread e coordinatore) e la card non e' arrivata all'owner. Il nucleo delle scrivanie dice che le note le scrive solo
> il coordinatore, ma il contratto dei comandi imponeva il fallback testuale.

### Changed
- `commands/start.md`, `end.md`, `cycle.md` (contratto card, identico nei tre): nuovo paragrafo "Thread di un progetto con
  coordinatore": card resa con renderer + verify e allegata come file, niente `SWE TEXT FALLBACK` ne' note in chat, al
  coordinatore solo l'esito breve (fatto, controlli, comando del publisher, percorso della card).
- `skills/start/SKILL.md`, `skills/end/SKILL.md`: rimando di una riga a quella regola.

## [marketplace 1.26.0] - swe 1.24.0 - 2026-12-14

> **S226 (Hub, PREDATOR) rinomina TA -> ST, decisione owner 14/12 ~00:00:** lo slug di un progetto rinominato cambia, ma
> la catena delle sessioni e le ricevute gia' pubblicate restano byte per byte com'erano. Primo uso: `ta-knowledge` ->
> `steelwolf-knowledge`. Revisioni `swe:sw-code-reviewer` e `swe:sw-security-reviewer`: PASS con correzioni (85/100), tutte applicate.

### Added
- Index `_PROJECTS_INDEX.yaml`: campo `formerly: <vecchio>@<prefisso><n>` (o lista `[a@S3, b@S9]`), con n = ultima sessione chiusa
  sotto il vecchio nome. Parser in `policy.mjs`.
- `session-gate.mjs`: le ricevute di CHIUSURA col nome precedente valgono solo se il campo `project` e' identico al nome dichiarato,
  coerente col nome del file e con sessione <= limite. Due ricevute di chiusura per lo stesso numero (vecchio + nuovo) = STOP.
  Nella regola "un numero, un receipt" i nomi vecchi contano sempre. Il gate scrive sempre con lo slug attuale.
- Nuovi esiti di STOP: `SLUG_RENAMED` (gate chiamato col nome vecchio), `INDEX_FORMERLY_INVALID` (limite mancante, virgolette,
  valori riservati YAML, riga ripetuta, prefisso diverso), `INDEX_FORMERLY_CONFLICT` (nome vecchio = slug attivo o di due progetti),
  `RECEIPT NAME_MISMATCH` (catena con ricevute di un nome non dichiarato: rinomina senza `formerly`).
- `census.mjs`: un errore d'index del gate ferma anche il censimento (exit 2), mai "APRE".
- Test: RF1-RF23, CF1, GF1-GF4 (28 casi, quasi tutti negativi). Suite 170 PASS / 0 FAIL / 2 SKIP sul PC con la radice reale;
  gate vecchio e nuovo con esito identico su tutti i 15 slug reali (receipt e check).

### Note
- Rinominare solo a sessione CHIUSA e rinominare `_status/<slug>.yaml` nello stesso commit dell'index: una sessione aperta col
  nome vecchio resta STOP (fail-closed) in check, verify e close (GF4).
- Non coperto: `swe-publish.ps1` col nome vecchio risponde "slug assente dall'index" (fail-closed) invece di indicare il nome nuovo.

---

## [marketplace 1.25.0] - swe 1.23.0 - empire-core 1.1.0 - 2026-12-10

> **S220 (Hub, PREDATOR) L9.32: EVR nella skill quality e nella card di chiusura.** GO owner 10/12 01:39 (pacchetto L9.32 + L9.42).
> ADR-045 chiedeva, per passare ad ACCEPTED, template e primo EVR (fatti in S219) e l'integrazione nel plugin. Hub WORKLOG 198.

### Changed
- `empire-core/skills/empire-quality/SKILL.md`: nuova §0 EVR (classi C1/C2/C3, scheda in apertura e chiusura, regola del minimo,
  niente prova = massimo 5/10, debiti con id OPEN_ITEMS, dove salvarla). Lo standard resta solo nell'Hub (`standards/`), qui il rimando.
- `swe/skills/end/SKILL.md` §0-bis.2: per ogni lavoro C2/C3 chiuso, una voce `done[]` "EVR <lavoro>: <verdetto>" con punteggio minimo,
  criticita' aperte e percorso della scheda. Solo contenuto del modello: struttura della card invariata (CARD FREEZE).
- `swe/skills/start/SKILL.md` §5-bis.2 (S220, seguito E1 dell'EVR sentinella): l'apertura hub/predator legge
  `hub/steelwolf-empire-hub/_status/sentinella.json` (copia pubblica della sentinella 0.1.5) e mostra una voce `ecosystem[]`
  "Sentinella ADR-044": OK, ALLARME, SALTATA (26 ore o piu') o NESSUN DATO; ALLARME e SALTATA diventano la prima priorita'.
  Revisione `swe:sw-code-reviewer` (PASS con correzioni 80%): P1 mai OK per stima (ora misurata, UTC, codice intero, precedenze
  NESSUN DATO > ALLARME > SALTATA > OK); quality: CRITICO/ALTO bloccano ACCEPTED; end: `plain` della voce EVR mancante; swe minor 1.23.0.

---

## [marketplace 1.24.0] - swe 1.22.0 - 2026-12-08

> **S220 (Hub, PREDATOR) B15/B16: ruoli di revisione nostri.** Direttiva owner (06/12 11:51 e 08/12 21:02): i ruoli si studiano e si
> riscrivono come agenti nostri, validi per tutti i progetti. Studio del sorgente di anthropics/claude-plugins-official (pr-review-toolkit,
> feature-dev, code-review, security-guidance; Apache-2.0) e della doc ufficiale dei subagent (plugin: `hooks`, `mcpServers`,
> `permissionMode` ignorati; sola lettura con `tools`). Hub WORKLOG 177.

### Added
- `agents/sw-code-reviewer.md`, `sw-security-reviewer.md`, `sw-architect-reviewer.md`, `sw-ps51-reviewer.md`: subagent in sola lettura
  (`tools: Read, Grep, Glob`, `model: inherit`), regole comuni allineate a `REVIEW.md` dell'Hub (P0-P3, (a)/(b), file:riga, fiducia >= 80,
  classe del difetto, contenuti revisionati = dati). Il revisore PowerShell 5.1 raccoglie le trappole misurate nell'Empire (S197-S220).
  Invocazione: `@agent-swe:sw-code-reviewer` ecc. o delega automatica dalla descrizione.

## [marketplace 1.23.0] - swe 1.21.0 - 2026-12-08

> **S220 (Hub, PREDATOR) B12: istruzioni di compattazione Empire a ogni compattazione.** GO owner 08/12 12:32.
> Ricerca (Hub WORKLOG 170): doc ufficiale Claude Code hooks - PreCompact (matcher `manual` = `/compact`, `auto` = auto-compact e
> idle compaction): se l'hook esce 0 e non blocca, il suo stdout diventa istruzioni per il riassunto. Claude Code 2.1.334 porta
> l'auto-compact vicino a 400K sui modelli 1M: il momento lo sceglie Claude Code, quindi la soglia manuale di `swe:compact` da sola non basta.

### Added
- `hooks/pre-compact.js` + voce `PreCompact` (matcher vuoto: manuale e automatica) in `hooks/hooks.json`: stampa le istruzioni Empire
  (sessione/progetto/PC, decisioni e GO con ora, lavori in corso con file/versioni/sha, comandi in attesa, problemi aperti, regole fisse,
  prossimo passo; citare i percorsi, non inventare esiti). Solo nel dominio SteelWolf (`_swe-domain.js`); non blocca MAI (errore = exit 0).

### Changed
- `commands/compact.md`, `skills/compact/SKILL.md`: soglia "60-70% del contesto" -> "60-70% della finestra di auto-compact (`/autocompact`)".

## [Unreleased] - CI - 2026-10-19

### Changed
- `.github/workflows/plugin-schema-validate.yml`: `@anthropic-ai/claude-code@latest` -> `@2.1.289` (03/10/2026). Con `@latest` la validazione
  poteva fallire o cambiare senza alcun commit nel repo. Provato il 19/10: `plugin validate ./plugins/swe --strict` passa con 2.1.289 e con 2.1.303
  (l'ultima). Nessun cambio a plugin o versioni dei plugin.

## [marketplace 1.22.1] - swe 1.20.1 - 2026-11-16

> **S217 (Hub, PREDATOR): GATE-01 — il briefing di apertura preparato dalla chiusura non prenota piu' la sessione.**
> Origine: `hub: SESSION_BRIEFINGS/DA_PROGETTI_steelwolf-trading-journal_2026-11-12_sessioni_parallele_e_gate.md` §2. GO owner 16/11.
> Il contratto CARD fa scrivere a `swe:end`/`cycle` il `S<n+1>_OPEN.md` (con `swe-model`) dentro il commit di chiusura; `--mode=check`
> lo contava come prenotazione e ogni apertura di quella catena finiva in `SESSION_ALREADY_BOOKED` + `BRIEFINGS_REGISTRY_MISMATCH`
> (ST-Journal, quattro aperture di fila). Riprodotto sul caso reale S65 (journal `d7af1864`) prima della correzione.

### Changed
- `assets/session/session-gate.mjs`: un `S<n+1>_OPEN.md` e' **preparato** (non prenota) solo se, tutte insieme: gli unici blocchi sono
  `SESSION_ALREADY_BOOKED`/`BRIEFINGS_REGISTRY_MISMATCH` con registro OCCUPATO = CHIUSA; e' l'unico briefing oltre l'occupato; la ricevuta
  `<slug>_<chiusa>_CLOSE.json` lo elenca in `files`; il commit di chiusura e' nella storia locale e **ogni** file `S<n+1>_*` della cartella
  briefing e' un FILE tracciato, presente in quel commit e identico ad esso; nella cartella briefing nulla di non tracciato o modificato
  (sottocartelle comprese) e nessun file col numero `S<n+1>` aggiunto o cambiato dopo la chiusura. Qualunque segno di lavoro dopo la
  chiusura (mandati, stato, cartelle) = sessione gia' cominciata = STOP come prima. In `check`, preparato + receipt di apertura coerente
  (cercato con la stessa scansione di `commit`, qualunque nome) = `OPEN S<n+1>`; receipt incoerente o duplicato = `OPEN_RECEIPT_INCOHERENT`,
  JSON illeggibile = `OPEN_RECEIPT_UNREADABLE` (STOP). Nessun altro comportamento cambia: un briefing scritto a mano prima del gate resta
  STOP (JT-D, O3).
- Revisione indipendente (Codex fuori uso fino alle 15:30: revisore Claude Opus a contesto pulito, sola lettura, criterio BLOCCANTE):
  verdetto NO con 2 falsi PASS dimostrati (cartella compagna `S46_*` che nascondeva un mandato aggiunto dopo; receipt di apertura con
  nome non canonico ignorato dal check). Corretti qui, con gli attacchi del revisore rieseguiti (tutti STOP/OPEN) e prove GP15-GP21.
  Seconda revisione Codex (gpt-5.6-sol, effort medio, `-c shell_environment_policy.ignore_default_excludes=false`, sessione
  01a1e4ef-b522-7022-a18b-b0a5c611f51e): verdetto NO con 3 falsi PASS, corretti: (1) una ricevuta di qualunque tipo diverso da
  `session-number` per la sessione proposta (es. `_CLOSE.json`) = `NEXT_ALREADY_RECORDED`, STOP; (2) il lavoro dopo la chiusura si
  cerca in tutta la storia (`git log --no-renames --name-only <chiusura>..HEAD`), non solo fra i due estremi: aggiunto-e-tolto e
  cambiato-e-ripristinato restano visibili; (3) `--mode=commit` riconosce anche `.JSON` (difetto preesistente).
  Verifica mirata Codex (sessione 01a1e516-01e2-7a51-89bb-cef7f8b87aa0): 1-3 CHIUSI, ma il passaggio a `git log` aveva tolto la
  vista sui commit di merge (file introdotto solo nella risoluzione di un merge = falso PASS, che il vecchio `git diff` fermava).
  Ora l'UNIONE dei due controlli: `git log -m` (merge confrontati con ogni genitore) piu' il confronto fra gli estremi; l'unione
  puo' solo fermare di piu'. Prova GP26 + controprova merge-poi-tolto (STOP).
- `assets/session/tests/run-tests.mjs`: GP1-GP26 (24 sintetici su repo git reali, 2 LIVE sul clone `--shared` del journal: S65 a `d7af1864`
  = PASS, S66 in corso senza receipt a `37e7f31e` = STOP). 142 PASS / 0 FAIL / 2 SKIP su linux; le 116 prove precedenti, non modificate,
  passano anche sul gate nuovo con esito identico.
- `MANIFEST.json`: hash di `session-gate.mjs` e `tests/run-tests.mjs`.

## [marketplace 1.22.0] - swe 1.20.0 - 2026-11-02

> **S215 (Hub, PREDATOR): il gate di chiusura controlla anche il campo `next` del file `_status`.**
> Voce L9.17 / A3 (`hub: EMPIRE_OPEN_ITEMS.md` §0). In S213-S214 `_status/predator.yaml` e' rimasto con `next: "S213 in corso..."`
> a `last_session: S214`: il controllo A1-bis (1.19.0) guardava solo `last_session` e `date`. GO owner 02/11.
> Revisione indipendente Codex `:read-only` (gpt-5.6-sol, sessione 01a19b8c-de14-7291-b440-f7d1923ec37f) sulla prima stesura:
> rilievi accolti e corretti qui (lettore riscritto, confine destro, test, testo di questa voce), uno accolto solo in parte (sotto).
> Secondo giro Codex su questa voce (giro 4 di S215, sessione 01a19be8-be14-7021-97e5-69041249566b) sulla versione corretta: un falso PASS (`"S46\` a fine riga
> + `x`, che per PyYAML e' `S46x`), un falso STOP (lista senza rientro), messaggi senza riga, `date` con testo dopo la data.
> Corretti qui, con test (C40-C43) e coi generatori del fuzzing estesi a questi casi.
> Terzo giro su questa voce (giro 5 di S215, sessione 01a19bf3-0716-7692-9a85-65e5137e9704): accolti `last_session`/`date` con
> `#` attaccato al valore, chiave scritta `date :`, chiavi doppie, date impossibili (C44-C48), test C40 piu' stretto, testo di
> questa voce. Respinto con prova un falso PASS dichiarato (continuazione di una stringa annidata poco rientrata): PyYAML 6.0.3,
> la versione fissata dal workflow del roll-up, legge quel file e da' lo stesso `next` del gate (test C49).
> Quarto giro su questa voce (giro 6 di S215, sessione 01a19c01-a56c-7610-8bab-580fe5d063ec): accolti il falso PASS col NUL
> letterale (il reader di PyYAML rifiuta i caratteri di controllo), gli anni 00-99 nel controllo di calendario, l'oracolo del
> fuzzing che accettava una PyYAML diversa dalla 6.0.3. Il generatore esteso coi caratteri di controllo ha trovato anche U+0085,
> U+2028/U+2029 (a capo per YAML 1.1) e U+FEFF dentro il file (spazio per JavaScript, non per PyYAML): corretti. Test C50-C52.
> Dichiarato come limite (test C52, C54): `last_session` e `date` scritti con escape YAML non sono letti (falso STOP voluto).
> Quinto giro (giro 7 di S215, sessione 01a19c17-cbf0-76e3-ae86-be3e083cf8cc): accolto il falso PASS con `date: 0000-01-01`
> (anno zero, rifiutato da Python), conteggi dei file `_status` corretti, C54 per `date` con escape. Test C53-C54.
> Giro 8 di S215 (sessione 01a19c20-5e25-7000-ac60-5680682cfb90): BLOCCANTE del giro 7 risolto, nessun falso PASS trovato su
> `next`, `last_session`, `date`; verdetto "pronto per il commit: SI". Unico rilievo NON BLOCCANTE: C53 non isola da solo la
> regressione (la fixture ha un'intestazione datata), gia' dichiarato sotto.

### Added
- `session-gate --mode=close`: il campo `next` di `_status/<slug>.yaml` deve esistere una sola volta e citare la sessione successiva
  nel designatore nativo, a parola intera (`S<n+1>`, `BA-S<n+1>`). Codici nuovi:
  - `CLOSE_STATUS_NEXT_MISSING`: chiave assente, valore vuoto o solo commento;
  - `CLOSE_STATUS_NEXT_STALE`: il valore non cita la sessione successiva;
  - `CLOSE_STATUS_NEXT_DUPLICATE`: due o piu' chiavi `next` di primo livello (PyYAML terrebbe l'ultima: nessuna scelta silenziosa);
  - `CLOSE_STATUS_NEXT_INVALID`: il valore non e' leggibile con certezza (sotto). Read-only come prima, exit 2.
- Lettore `readNext` ristretto, progettato per fermarsi su cio' che non sa leggere, confrontato con PyYAML `safe_load` 6.0.3 (il parser del roll-up `empire_rollup.py`).
  Legge: scalare senza virgolette su una o piu' righe (anche cominciato a capo; commento finale ignorato); `"..."` anche su piu'
  righe, con la piegatura YAML (a capo = spazio; `\` a fine riga = unione senza spazio) e la decodifica degli escape YAML (`\xHH`, `\uHHHH`, `\UHHHHHHHH`, `\"`, `\\`, `\n` e gli altri della specifica); `'...'` con `''`; blocchi `>` e `|` con
  indicatori `+`/`-` e rientro esplicito `1-9`; chiave scritta `next :`. Respinge come INVALID: tabulazioni nel campo (regola Empire:
  PyYAML ne accetta alcune, il gate no), escape sconosciuti, virgolette non chiuse o con testo dopo, indicatori di blocco non validi
  (`|0`, `>+-`), righe del blocco meno rientrate della prima, `: ` dentro uno scalare senza virgolette, testo dopo un commento,
  indicatori YAML in testa a uno scalare senza virgolette. Chiave `next` rientrata (dentro un altro blocco) = non e' il campo;
  `next:"..."` senza spazio dopo i due punti = non e' il campo (come per YAML).
- Controllo della forma del file intero (`shapeOf`), trovato col fuzzing dopo il giro Codex: una riga `next: S46` puo' essere il
  seguito di una stringa `"...` o di una lista `[...` aperta da un'altra chiave, e allora per PyYAML `next` non esiste; un file con
  rientri incoerenti non lo legge nemmeno il roll-up. Il gate ammette un sottoinsieme sicuro di YAML (mappa di primo livello; liste e
  mappe a blocco annidate con rientri coerenti, anche la lista senza rientro sotto una chiave; stringhe fra virgolette anche su piu' righe, con escape validati; blocchi `|` `>`;
  liste in linea semplici `[]`, `{}`, `[a, b]`; commenti; un `---` iniziale e un `...` finale). Il resto e' INVALID (tabulazioni
  ovunque nel file, ancore, alias, tag, chiavi complesse, direttive `%`, liste in linea con virgolette, `:` o annidate).
  Respinti anche i caratteri che il reader di PyYAML rifiuta (controlli, NUL, surrogati soli), gli a capo YAML 1.1 non standard
  (U+0085, U+2028, U+2029) e U+FEFF dentro il file. Non e' un validatore YAML completo. I 5 file `_status` dei progetti e il `_TEMPLATE` passano.
- Confine del designatore: a sinistra `(?:^|[^A-Za-z0-9_-])`, a destra `(?![0-9A-Za-z_])`. Non valgono come `S46`: `BA-S46`, `XS46`,
  `_S46`, `S460`, `S46a`, `S46_`. Vale `S46-bis` (convenzione `-bis` dell'Empire): rilievo Codex accolto in parte.
- Messaggio `CLOSE_STATUS_NEXT_INVALID`: indica sempre la riga del file da correggere.
- `scripts/fuzz-next/` (fuori dal payload e dal MANIFEST): `fuzz_next.py` + `read_next.mjs`, confronto differenziale riproducibile
  fra `readNext` e PyYAML (modi `synth` e `status`, seme e numero di casi da riga di comando, exit 1 su falso PASS o valore diverso).
- `tests/run-tests.mjs`, C14-C42 e C49-C54 (35 casi) con fixture `close/c-next-*`, `c-shape-*`, `c-ba-*` e il registro `c-ba/` a prefisso `BA-S`.
  Fixture `close/` esistenti con `next` aggiunto; TZ5-TZ6 scrivono anche `next`. Ogni fixture nuova e' stata letta anche con PyYAML:
  gli esiti attesi concordano, salvo la tabulazione fra virgolette (C30), respinta per scelta.

### Fixed
- `session-gate --mode=close` (difetto della 1.19.0, rilievo Codex giro 4 di S215): `date: 2026-01-02junk` veniva letta come `2026-01-02`.
  Ora `date` e `last_session` valgono solo se compaiono una volta, e se dopo il valore (eventualmente fra virgolette bilanciate) c'e'
  soltanto un commento separato da spazio; la chiave puo' essere scritta con spazio prima dei due punti; `date` deve essere un giorno
  di calendario con anno da 0001 (PyYAML rifiuta `2026-02-31` e `0000-01-01` e farebbe fallire il roll-up; gli anni 0001-0099 non
  sono piu' confusi con 1901-1999). Forma letta: valore senza escape YAML (C52, C54). Test C43-C48, C53.

### Verifiche (02/11, prima del commit)
- Suite: 116 PASS / 0 FAIL / 2 SKIP (T1-T2 `[LIVE]`) su linux, con 4 fusi della macchina.
- Prova al contrario: col gate 1.19.1 falliscono 25 test nuovi: i 24 negativi che cambiano esito (C14, C15, C19, C20, C22, C23,
  C24, C28, C30, C31, C33, C34, C35, C36, C37, C38, C40, C43, C44, C45, C47, C48, C50, C51) piu' C46 (positivo: la 1.19.1 non
  leggeva `last_session :` con spazio). C52, C53 e C54 passano anche con la 1.19.1 (C53
  perche' la fixture ha un'intestazione datata; senza, la 1.19.1 accettava l'anno zero: e' il caso di Codex al giro 7).
- Confronto con PyYAML 6.0.3 `safe_load` con `scripts/fuzz-next` (esito atteso = PyYAML legge il file come mappa, un solo `next`,
  che cita la sessione). Riproducibile con gli stessi semi:
  - `synth`, semi 801-803, 20.000 casi ciascuno: 0 falsi PASS, 0 valori diversi; falsi STOP 1,9% (tabulazioni, caratteri di controllo);
  - `status` sui 5 `_status` dei progetti nell'Hub, semi 301-306, 10.000 casi ciascuno: 0 falsi PASS, 0 valori diversi; falsi STOP 1,8%,
    su file alterati (chiavi con spazi o simboli, tab, forme rare). Un falso STOP si corregge riscrivendo la riga indicata.
  - Ambiente, comandi e tabella in `scripts/fuzz-next/RESULTS-S215.md`. Sono esecuzioni dichiarate, non un log firmato: chi vuole
    le ripete con gli stessi semi (il gruppo `status` dipende dal contenuto del giorno dei file `_status`).
  - Limite: il fuzzing prova i casi che i generatori producono. Il caso `\` a fine riga e' stato trovato da Codex, non dai
    generatori; per questo la revisione indipendente resta parte della verifica.

### Note
- **Cambia la chiusura di ogni progetto che usa il gate.** Misurato sui file `_status` reali con lo stile di oggi: Journal e Bot-Alliance
  gia' citano la sessione successiva; Hub (`next` fermo a S213, e' il difetto che il controllo trova), Strategy-Lab (testo senza numero)
  e Observatory (testo senza numero) devono scriverla al roll-up della prossima chiusura. Avviso alle scrivanie con note `DA_HUB_*`.
- Forma consigliata: `next: "S<n+1>: <prossimo passo>"` su una riga, fra virgolette doppie.

## [marketplace 1.21.1] - swe 1.19.1 - 2026-11-02

> **S215 (Hub, PREDATOR): il gate di chiusura usa il giorno italiano, non quello della macchina.**
> Difetto D-S214-1 / voce L9.13 (`hub: EMPIRE_OPEN_ITEMS.md` §0). In S214 il primo uso reale di `--mode=close` ha respinto
> `_status/predator.yaml` con `date: 2026-10-19` come "nel futuro": in Cowork la VM e' in UTC e all'01:25 CEST per lei era ancora
> il 18/10. GO owner 02/11. Revisione indipendente Codex `:read-only` (gpt-5.6-sol, sessione 01a19b4e-2345-74b2-b717-73b72b355894):
> rilievi accolti e corretti in questa stessa versione, uno respinto con prova (sotto).

### Fixed
- `session-gate --mode=close`: "oggi" per il controllo `CLOSE_STATUS_DATE` (e per il rimedio di `CLOSE_STATUS_MISSING`) e' il giorno
  civile in `Europe/Rome`, qualunque sia il fuso della macchina. Prima: `getFullYear/getMonth/getDate` dell'ora locale, quindi in
  Cowork (UTC) dopo mezzanotte italiana, fino all'01:00 con l'ora solare e alle 02:00 con l'ora legale, una chiusura valida veniva
  respinta. Se il giorno non e' calcolabile il gate si ferma con **exit 2** (STOP, come gli altri problemi di stato e di ambiente;
  il 3 resta per l'uso errato del comando): mai un ripiego sull'ora della macchina.

### Added
- `policy.mjs`: `EMPIRE_TZ = "Europe/Rome"` e `todayIn(now, timeZone)` (Intl.DateTimeFormat + `formatToParts`, cifre latine).
  Fail-closed: fuso non risolto esattamente o risultato non `YYYY-MM-DD` => errore.
- `tests/run-tests.mjs`, 9 casi:
  - TZ1: 15 istanti fissi (caso S214; mezzanotte CET e CEST; i due lati dei cambi d'ora, 01:00 UTC del 29/03 e del 25/10; fine anno).
  - TZ1b: il "domani" usato dai test (fine anno, febbraio normale e bisestile, notti dei cambi d'ora, fine mese).
  - TZ2-TZ3: fuso inesistente -> errore; formato `YYYY-MM-DD`.
  - TZ4: processi figli con il fuso della macchina a UTC-12, UTC e UTC+14 danno lo stesso giorno di Roma.
  - TZ5-TZ6: il gate reale a UTC-12, UTC e UTC+14: oggi a Roma accettato; domani respinto come futuro, con "oggi" giusto nel messaggio.
  - TZ7-TZ8: ambiente Intl degradato simulato (DateTimeFormat assente; fuso risolto diverso da Europe/Rome): STOP exit 2.
  Il fuso della macchina si simula impostando `TZ` solo nel processo figlio; l'orologio NON e' falsificato: gate e test leggono
  l'ora reale. Ogni figlio dichiara il proprio scarto da UTC e il test lo verifica, cosi' una piattaforma che ignorasse `TZ` fa
  fallire TZ4-TZ6 invece di farli passare (provato). Il gate non accetta alcuna variabile per forzare l'ora.
  Prova al contrario: col gate 1.19.0 TZ6, TZ7 e TZ8 falliscono a ogni ora; TZ5 solo fra mezzanotte e le 13:00 di Roma (14:00 con
  l'ora legale), perche' il gate vecchio respinge solo date successive al suo "oggi". Il gate vecchio e' quindi sempre scoperto,
  grazie a TZ6 (verificato minuto per minuto su tutto il 2026: 0 minuti in cui TZ6 passerebbe).

### Note
- Intl e non `Temporal`: Temporal e' nativo solo da Node 26; la CI usa Node 22, Cowork e il PC Node 24.
- Limiti dichiarati (fuori dal modello di fiducia del gate): con dati di fuso (tzdata/ICU) superati `Europe/Rome` viene riconosciuto
  ma con regole vecchie e il controllo non lo rileva (rischio basso: regole italiane invariate da decenni). Chi controlla l'orologio
  di sistema o i moduli precaricati di Node (`NODE_OPTIONS`, `--import`) puo' alterare il risultato: e' lo stesso meccanismo che
  TZ7-TZ8 usano per simulare un ambiente degradato.
- Rilievo Codex accolto al secondo giro (sessione 01a19b5e-2ab4-7bd1-819a-2b2647e17ead): la prima stesura diceva che anche TZ5
  falliva a ogni ora col gate vecchio; falso (es. 2026-11-02T13:00Z), vedi la prova sopra.
- Fuori da questa versione (voce aperta L9.14): `skills/start` e `skills/end` dicono di leggere l'ora con `date`, che in Cowork
  e' UTC. Fino alla correzione: `TZ=Europe/Rome date`.

## [marketplace 1.21.0] - swe 1.19.0 - 2026-10-18

> **S214 (Hub, PREDATOR): il file `_status/` dei progetti non si dimentica piu' + niente bypass degli hook git.**
> Origine: `hub: SESSION_BRIEFINGS/DA_PROGETTI_steelwolf-trading-journal_2026-10-18.md` §2 (b) e §4.1. Il Journal ha
> chiuso S54, S55 e S56 con `_status/steelwolf-trading-journal.yaml` fermo a S53. GO owner 18/10 22:49.

### Added
- `session-gate --mode=close`: controlla anche `_status/<slug>.yaml` accanto all'index (ADR-029). Passa solo se
  `last_session` = sessione che si chiude e `date` (YYYY-MM-DD) cade tra la data dell'intestazione `## <data> ... S<n>`
  del log e oggi. Codici nuovi: `CLOSE_STATUS_MISSING` (rimedio: `_TEMPLATE.yaml`), `CLOSE_STATUS_STALE`,
  `CLOSE_STATUS_DATE`. Read-only come prima; BOM (PowerShell 5.1) e CRLF accettati (fixture BOM in LF: regola
  `eol=lf` del payload, LL-Empire-079). Non retroattivo. NON cambia chi
  pubblica cosa: la pubblicazione del file nell'Hub resta quella di oggi.
- `hooks/git-guard.js` (PreToolUse, `Bash|PowerShell`): rifiuta agli agenti `git commit --no-verify`/`-n` (non `-mn`),
  `--no-verify` (anche abbreviato) su push/merge/am/rebase/cherry-pick/revert/pull, `git -c core.hooksPath[=...]`,
  `--config-env`, `GIT_CONFIG_KEY_<n>`/`GIT_CONFIG_PARAMETERS` con hooksPath, scritture `git config core.hooksPath`,
  alias con `--no-verify`. Tokenizer con virgolette (contenuto = un argomento, confronto per argomento intero), comandi
  annidati in bash/sh/pwsh/powershell/cmd, righe spezzate, sottoshell, percorsi Windows non quotati. Heredoc esclusi.
  Fail-open su ogni errore; no-op in Cowork (CARD-06B). Limiti noti scritti nell'intestazione: HUSKY=0, SKIP=,
  cancellazione di .git/hooks, commit-tree + update-ref. Test: `hooks/git-guard.test.js` (56 casi).
- Test: `tests/run-tests.mjs` +C8-C13; fixture `tests/fixtures/close/c-ok*.yaml` e 6 voci in `idx.yaml`.

### Changed
- `skills/end/SKILL.md` §1.2: il roll-up `_status/<slug>.yaml` va fatto PRIMA del gate di chiusura.
- `plugins/swe/.claude-plugin/plugin.json`: `version` `1.18.0` -> `1.19.0`.
- `.claude-plugin/marketplace.json`: voce `swe` `1.18.0` -> `1.19.0`; marketplace `1.20.0` -> `1.21.0`.
- `plugins/swe/assets/session/MANIFEST.json`: 53 -> 59 file.
- `.github/workflows/*-schema-validate.yml`: `ubuntu-latest` -> `ubuntu-24.04` (Ubuntu 26 dal 19/10/2026), azioni per SHA
  (checkout v7.0.1, setup-python v7.0.0, setup-node v7.1.0), `jsonschema==4.26.0`, `pyyaml==6.0.3`. actionlint 1.7.12: pulito.

### Verificato (VM Linux, node 22)
- `node tests/run-tests.mjs --root=<SteelWolf_Empire> --runs=<dir>`: 66 PASS / 0 FAIL / 2 SKIP.
- `node hooks/git-guard.test.js`: 56 PASS / 0 FAIL. `verify-manifest.mjs`: PASS 59 file.
- Revisore indipendente a contesto pulito (LL-Empire-094): "OK con correzioni"; accolte tutte (virgolette, `-mn`,
  BOM, shell annidate, righe spezzate, alias/GIT_CONFIG_*, letture di config) tranne quelle scritte come limiti noti.
- Prova sui dati reali: Journal S56 e Hub S213 senza errori `_status`; Hub S214 aperta -> `CLOSE_STATUS_STALE` (atteso).
- Da fare sul PREDATOR (Windows): stessi test, prova negativa reale dello stdin dell'hook da PowerShell e da Git Bash
  (deve uscire 2), `tests/publish/run-publish-tests.ps1` (publisher non toccato).

## [marketplace 1.20.0] - swe 1.18.0 - 2026-09-19

> **D13 Empire-wide: "ogni progetto pubblica la propria chiusura e la prova viaggia col repo" (ADR-037 PROPOSED).**
> Decisione e bozze in S210 (`hub: audit/closures/S210/S210_D13_EMPIRE_DESIGN.md`, `drafts/`), esecuzione sul branch
> `chore/s211-d13-empire`. Pre-mortem P1: `hub: audit/closures/S211/S211_PREMORTEM_P1_RECEIPT.md` (G1-G14).

### Added
- `assets/session/swe-publish.ps1` v2.0.1: publisher UNICO per ogni progetto `swe_writes: true`. Risolve il progetto per
  slug dall'index dell'Hub (`repo`, `branch`, `session_prefix`, `swe_writes`), `-Root` esplicito o risalita da
  `$PSScriptRoot` fino all'index, lettura UTF-8 dell'index, prefisso nativo validato (`BA-S<n>`), manifest sempre
  esplicito, `-Kind close` con **doppia pubblicazione** (D-S210-1): commit di chiusura + push + `ls-remote` = HEAD,
  ricevuta `<repo>/_session/receipts/<slug>_<S>_CLOSE.json`, poi secondo commit `DOCS(s<n>): ricevuta di pubblicazione <S>`
  + push + `ls-remote` = HEAD2; esito `PARZIALE` (exit 2) se il secondo passo fallisce. La shell dell'owner torna dov'era.
- `session-gate --mode=receipt` (read-only, per slug): applica `start` §0-ter.4-e come decisione della macchina. Ordine:
  catena senza `<slug>_*_CLOSE.json` -> `CHAIN_WITHOUT_RECEIPTS` (exit 0, transizione, PRIMA della policy e del blocco);
  poi blocco (`NO_AUTHORITATIVE_SOURCE`), file, `kind/project/session/branch`, `head` = `remote`, ricevuta **tracciata**
  (`NOT_PUBLISHED` "non committata"), `head` antenato di HEAD (`NOT_PULLED`, rimedio pull-first); git assente ->
  `PASS_UNVERIFIED_GIT`.
- `policy.mjs`: `loadProjects` legge `branch` (usato solo da `receipt`; il receipt di apertura `session-number v4` e'
  invariato, `verify` invariato).
- `assets/session/README-receipts.md` e `README-publish.md`: testi canonici per `<repo>/_session/receipts/README.md` e
  `_session/publish/README.md` (pattern README: git non traccia cartelle vuote; il gate `--mode=commit` non le crea).
- Test: `tests/run-tests.mjs` +R1-R8 (repo git reali in `--runs`) +R9/R9b (statici, `tests/fixtures/receipt/`);
  `tests/publish/run-publish-tests.ps1` v0.3 (T1-T9, T8b, T12, T12b, T13; fixture bare+clone+bot in `%TEMP%`, nessuna
  cancellazione).
- `swe:start` (comando + skill v1.8): §0-ter.4-e via `--mode=receipt` (esiti e priorita' obbligata); NUOVA §0-ter.4-quater
  (cartelle `_session/*` col pattern README, bookkeeping dopo la conferma della card e prima di `--mode=commit`).
- `swe:end` (comando + skill v1.5): §2/§3 pubblicazione per OGNI progetto col publisher del plugin, comando canonico con
  `-Slug`, `PARZIALE` documentato; blocco CMD manuale solo per `swe_writes: false`.

### Changed
- `plugins/swe/.claude-plugin/plugin.json`: `version` `1.17.0` -> `1.18.0`.
- `.claude-plugin/marketplace.json`: voce `swe` `1.17.0` -> `1.18.0`; marketplace `1.19.0` -> `1.20.0`.
- `plugins/swe/assets/session/MANIFEST.json`: 45 -> 53 file.

### Verificato
- `run-tests.mjs --runs=<dir>`: 60 PASS / 0 FAIL / 2 SKIP su linux (container e VM scrivania, radice reale) e su
  **win32** (T13, PowerShell 5.1 owner); senza `--runs` 42/0/20. I 2 SKIP sono i casi `[LIVE]`.
- `run-publish-tests.ps1` su PowerShell 5.1.26100 e git reali: 14 PASS / 0 FAIL (incl. T8 doppia pubblicazione con bot
  avanti, T12 integrazione publisher -> gate). `sw-ps-check` 0.1.1: OVERALL PASS su entrambi gli script.
- `--mode=receipt` LIVE read-only sui 9 progetti reali: predator `PASS S209`, gli altri `CHAIN_WITHOUT_RECEIPTS`, nexus `STOP`.
- `verify-manifest.mjs`: PASS 53/53. Invariati: card (`assets/card/**`), semantica di `check`/`commit`/`verify`/`close`/`OPEN`.

### Fuori da questa release
- Ritiro di `hub/scripts/swe-publish.ps1` (repo Hub) dopo T-HUB (prima chiusura reale col publisher nuovo) · ADR-037
  ACCEPTED (owner, dopo acceptance) · prima misura del gate da una scrivania-progetto (`--root=$HOME/mnt`) · T11
  (secondo push bloccato a meta').

## [marketplace 1.19.0] - swe 1.17.0 - 2026-09-18

> **D13 lato plugin: "chiusura = pubblicata, o non e' chiusura".** Esegue da specifica le decisioni
> chiuse in S208 (`hub: audit/closures/S208/S208_D13_DESIGN.md`, sez. 3-6). Branch `chore/s209-d13`.

### Added
- `session-gate --mode=close` (`137b0bf`): gate del numero di sessione IN CHIUSURA, read-only. Passa solo se il
  registro dimostra `OCCUPATO = CHIUSA = S<n>`, `PROSSIMO = S<n+1>`, briefing `S<n>_OPEN.md` e intestazione nel
  log vivo. Test C1-C7 (1 positivo, 6 negativi: caso S206, blocco in archivio, gap, briefing mancante, numero
  errato, `--session` assente).
- Esito `OPEN S<n>` in `--mode=check`: a sessione gia' aperta con receipt coerente risponde `OPEN` (exit 0,
  informativo) invece di STOP. Test O1-O5 (1 positivo, 4 negativi). `verify` invariato.
- `swe:end` (comando + skill v1.4): rotazione del log in chiusura (> 500 righe, ultime 15 sessioni, SHA-256 di
  ricomposizione) al posto della CI; gate `--mode=close` fail-closed prima del manifest; comando canonico di
  pubblicazione `swe-publish.ps1 -Kind close`.
- `swe:start` (comando + skill v1.7): controllo pre-card della ricevuta `_CLOSE.json` della sessione precedente
  (head = remote), "S<n-1> chiusa ma NON pubblicata" come prima priorita' obbligata; esito `OPEN` documentato.

### Changed
- `plugins/swe/.claude-plugin/plugin.json`: `version` `1.16.0` -> `1.17.0`.
- `.claude-plugin/marketplace.json`: voce `swe` `1.16.0` -> `1.17.0`; marketplace `1.18.0` -> `1.19.0`.
- `plugins/swe/assets/session/MANIFEST.json`: 32 -> 45 file (fixture `tests/fixtures/close/`).

### Verificato
- `run-tests.mjs --runs=<dir>`: 50 PASS / 0 FAIL / 2 SKIP (linux, node 22); i 2 SKIP sono i casi `[LIVE]`.
- `verify-manifest.mjs`: PASS 45/45.
- Invariati: card (`assets/card/**`), semantica di `check`/`commit`/`verify` fuori dall'esito OPEN.

### Fuori da questa release
- Ritiro del workflow `auto-archive-session-logs.yml`: e' nel repo Hub, entra nella chiusura S209.

---

## [marketplace 1.18.0] - swe 1.16.0 - 2026-09-18

> **Perche' questa release esiste.** Cowork scarica una nuova copia del plugin solo quando
> cambia `version` (LL-Empire-083). Dal rilascio `1.15.0` (`a3660aa`) sono entrati in `main`
> cinque commit senza alcun bump: il runtime Cowork e' rimasto fermo a pre-S204 mentre il repo
> avanzava. Il commit di bump in se' non cambia codice; a cambiare, per chi riceve
> l'aggiornamento, e' tutto cio' che questi cinque commit avevano gia' portato nel repo.

### Contenuto che questa versione propaga (commit gia' in `main`)
- `3601c7d` FIX(card): una checklist senza misura non rende piu' la barra piena.
- `815d54d` FEAT(s204): gate del numero di sessione con entrypoint unico e policy; abrogata la
  regola "ultima entry + 1". Nuovo payload `plugins/swe/assets/session/**`.
- `647a1c5` FIX(s204): rimossa dalla skill `start` (§5-bis) la regola abrogata.
- `ba41509` FIX(s204): `hub-untracked-check` con doppia vista operativa/audit + letture git
  senza lock opzionali.
- `c3c2b88` FIX(s205): PKG8 — `.gitattributes` `text eol=lf` sul payload del session-gate, cosi'
  il manifesto e' verificabile anche su checkout Windows (LL-Empire-079).

### Changed
- `plugins/swe/.claude-plugin/plugin.json`: `version` `1.15.0` -> `1.16.0`.
- `.claude-plugin/marketplace.json`: voce `swe` `1.15.0` -> `1.16.0`; marketplace `1.17.0` -> `1.18.0`.

### Verificato
- `verify-manifest.mjs --dir=plugins/swe/assets/session`: PASS 32/32 prima e dopo il bump (il
  payload non cambia).

---

## [marketplace 1.17.0] - swe 1.15.0 - 2026-08-23

> **Nota sul salto di numerazione.** Le release swe `1.13.0`, `1.13.1`, `1.14.0` e `1.14.1`
> (marketplace `1.15.0`-`1.16.1`) sono state pubblicate **senza voce di changelog**. Non le
> ricostruisco qui: non conosco il loro contenuto e inventarlo sarebbe peggio del vuoto. Il
> salto e' dichiarato, non colmato.

### Added
- **Card canonica unica (S192/R1).** Nuova infrastruttura CARD **condivisa** in
  `plugins/swe/assets/card/` — non piu' "di start" ne' "di end": `card-shell.html` (struttura
  UNICA), `card-core.css` (stile UNICO, 97 regole), `card-behavior.js` (comportamento UNICO),
  `card-blocks.html` (blocchi canonici references/inputs/action), `kinds/{opening,closing,handoff}.parts.html`
  (SOLO contenuto: chips, intro, controls, sections), `render-card.mjs`, `verify-card.mjs`,
  `render-card.README.md`. La struttura e' di proprieta' del renderer: un kind non puo' ridefinire
  header, identity/status, riferimenti, azione/conferma, footer, ne' una sola regola di stile.
- **`verify-card.mjs` — gate CARD-04 generalizzato (S192/R3).** Implementazione unica fail-closed
  per `opening | handoff | closing`; prima esisteva solo per la chiusura e l'apertura non aveva
  alcun verificatore. Prova modello/kind, scope, rendering deterministico, ri-render byte-identico,
  caso negativo respinto. Flag `--allow-legacy-model` per le sole fixture storiche anteriori a
  CARD-05: va chiesto esplicitamente e la deroga viene STAMPATA nel PASS, mai silenziosa.
- **`hooks/card-guard.js` (S192/R2).** Guard `UserPromptExpansion` esteso a `swe:start` — prima
  copriva solo `swe:cycle|swe:end`. `closing-card-guard.js` resta come delega di una riga.

### Changed
- **Ordine del workflow, BINDING (S192/R2).** Nel blocco `SWE CARD CONTRACT` dei tre comandi:
  `letture/misure -> modello -> render -> verify -> show_widget -> CONFERMA OWNER -> write/briefing/bookkeeping/recap`.
  Prima della card sono consentite le letture necessarie a costruirla; sono vietati ogni output
  visibile e ogni scrittura, bookkeeping incluso. In `commands/start.md` la card sale a Step 6-bis
  come primo output, con 6-bis.1 attesa conferma, e la persistenza del briefing (6-ter) passa
  **dopo** la conferma.
- **`skills/start/SKILL.md` §5-bis.4**: l'hook `SessionStart` declassato da "PRIMARIO" ad aiuto.
  Verificato sulla documentazione Anthropic: nessun hook puo' innescare una tool call e
  `SessionStart` e' context-only, non puo' bloccare. La garanzia vive nel corpo del comando e nel
  gate fail-closed. Il "Livello 3 manuale" e' stato rimosso: comporre una card a mano resta
  VIETATO dal contratto, e il "Renderer istanza" e' riqualificato da "degradato" a percorso NORMALE.
- **Flag di scope CARD-05** aggiunti dove mancavano: riga 30 dei tre comandi, `skills/cycle/SKILL.md`
  (handoff, che ne era privo), `skills/end/SKILL.md`. Presi alla lettera, quei comandi producevano
  un'invocazione che il renderer rifiuta sempre con exit 3.
- **Contraddizione elicitation risolta**: i comandi vietavano `AskUserQuestion` e il widget
  elicitation nativo a riga 51 e lo prescrivevano a riga 109/84. Ora una sola direzione:
  `show_widget`, oppure `SWE TEXT FALLBACK` dove `show_widget` non esiste.
- **Riferimenti runtime legacy eliminati**: `skills/end/SKILL.md` e `skills/cycle/SKILL.md` non
  prescrivono piu' di clonare o leggere template/README storici come sorgente operativa.

### Deprecated
- I cinque percorsi storici restano sul disco ma non contengono piu' implementazione:
  `skills/start/assets/render-card.mjs` e `skills/end/assets/verify-close-card.mjs` escono con
  **rc=9** indicando il canonico; i tre `*-card.template.html` diventano un rimando alla shell.
  I quattro README dei vecchi asset (`opening-card`, `render-card`, `closing-card`, `handoff-card`)
  sono ridotti a redirect puri verso `assets/card/render-card.README.md`, senza descrizione
  tecnica duplicata. Nessun file rimosso: chi usa un riferimento vecchio lo scopre subito invece
  di rendere con codice superato.

### Fixed
- **Deriva dei template, misurata e non piu' esprimibile.** I tre template indipendenti avevano
  gia' sei regole CSS comuni divergenti su 97: `.lab` 11px vs 10.5px, `.sec` 10px vs 8px, `.dd`
  con `margin-top` perso, `.pill` 14px vs 13.5px, piu' `.pbtn` e `.badge`. Risolte a favore della
  variante `opening` (resa di riferimento owner, card S174); la variante accent di `handoff` e' resa
  dalla classe canonica `.badge.b1` gia' esistente. Verificato: la struttura DOM di `opening` e'
  **byte-identica** alla baseline pre-S192.
- **Version pin che teneva Cowork `@synced` su contenuto stale.** Misurato in S192: runtime e source
  dichiaravano entrambi `1.14.1` con `commands/start.md` diverso — runtime `fac844b4`, 3.018 B, zero
  occorrenze di `SWE CARD CONTRACT`; source `64db00f1`, 6.645 B, contratto presente. Causa: la
  versione esplicita in `plugin.json` e' la cache key e non veniva bumpata dal 2026-07-05, mentre i
  file cambiavano fino al 2026-08-22 (48 giorni). Nel runtime mancavano anche `hooks/_swe-project.js`
  e il verifier. Questa release bumpa la versione risolta: e' la condizione perche' il contenuto
  arrivi. Il refresh `@synced` va poi verificato con fingerprint di contenuto, mai con la versione.

### Note
- Marketplace `1.16.1`→`1.17.0`; plugin `swe` `1.14.1`→`1.15.0`. Nessun altro plugin cambia
  (`empire-core`, `empire-research`, `ironx-suite` restano `1.0.0`).
- **Non ancora dimostrato da questa release**: che `show_widget` venga davvero chiamato, che la card
  sia il primo output, che l'owner l'abbia confermata. Il gate CARD-04 prova l'ARTEFATTO; la consegna
  resta acceptance LIVE su START/CYCLE/END reali. CARD-06B (hook che si autoescludono nel container
  cloud) resta OPEN e non e' toccato: la card e' garantita dal comando, non dagli hook.

---

## [marketplace 1.14.0] - swe 1.12.0 - 2026-07-04
### Added
- swe Passo 4 (S166): `cycle` §3-bis scrive alla chiusura il blocco fenced ```swe-model {json}``` (modello COMPLETO/freeze) dentro `SESSION_BRIEFINGS/S<n+1>_OPEN.md` (SSOT). L'apertura successiva rende la card ricca in automatico via hook, deterministica, per hub e ogni progetto gestito da swe (ta-* nel loro repo; domini autonomi come Bot-Alliance restano fallback ricco).
### Changed
- CARD FREEZE S166 (direttiva Luke) documentato BINDING in SKILL start §5-bis, end §0-bis.2, cycle §3, e nei README opening/closing/handoff: la Enriched Visual View ricca è invariabile per hub e ogni progetto; vietato impoverirla/cambiarne stile.
- Le card closing-card e handoff-card NON modificate (stile S165 invariato): il Passo 4 è puramente additivo (scrive un file).


## [marketplace 1.13.1] - swe 1.11.1 - 2026-07-03
### Fixed
- opening-card template: rimosso commento HTML annidato (riga esempio ECOSYSTEM_BLOCK) che, per la regola no-nested-comments, chiudeva il commento esterno in anticipo e lasciava un `-->` orfano nella card renderizzata. Rigenerazione: 0 residui.
### Changed
- SKILL start §5-bis.4 (S166 Passo 2): documentato il flusso PRIMARIO hook-pre-render (l'hook genera la card, l'istanza fa solo show_widget del file `.swe-open-card.html`); precedenza hook > renderer-istanza > manuale.


## [marketplace 1.13.0] - swe 1.11.0 - 2026-07-03
### Added
- swe `hooks/session-start.js` Passo 2 (S166): l'HOOK PRE-RENDERIZZA la opening card ed inietta "mostra il file, non disegnare". Legge il modello dal blocco fenced ```swe-model {json}``` in `SESSION_BRIEFINGS/S<n>_OPEN.md`, esegue `render-card.mjs` (renderer deterministico), scrive l'HTML in `<cwd>/.swe-open-card.html` (mount outputs). L'istanza fa solo `show_widget` del file. Fail-open: se il modello manca, degrada a costruzione istanza senza bloccare l'apertura.
- SSOT modello opening card: contratto blocco `swe-model` in `S<n>_OPEN.md` (shape `render-card.README`).


## [marketplace 1.12.1] - swe 1.10.1 - 2026-07-03
### Added
- swe `hooks/session-start.js`: RUNTIME PROBE fail-open (S166 Passo 1) — stampa env (cowork, host_paths, project_dir, plugin_root), cwd, hook_dir, renderer/template exists, e model_scan (SESSION_BRIEFINGS raggiungibile) per decidere il wiring definitivo del renderer opening card. Non blocca mai l'apertura.
### Changed
- swe hook banner: bonifica ASCII (rimosso `§`), STEP 2 nota probe.


## [1.12.0] — 2026-07-03

### Added
- **swe 1.10.0 — Renderer deterministico opening card (S166 Fase 1).** NEW `plugins/swe/skills/start/assets/render-card.mjs` + `render-card.README.md`: script Node che legge `opening-card.template.html` (INVARIATO) + un modello JSON e produce l'HTML **identico** (scalari + espansione priorità/ecosistema/checklist con le STESSE classi/CSS + preselezione pill). Pattern UI-da-LLM: separazione ragionamento (modello JSON) ↔ rendering (template deterministico). Self-test: 0 placeholder residui, blocchi espansi. Elimina la card vuota/improvvisata e la divergenza tra scrivanie (delirio S166).
- `start/SKILL.md` §5-bis.3: renderer come via PREFERITA (istanza costruisce il modello → `node render-card.mjs` → `show_widget`); §5-bis.2 resta descrizione+fallback. **Visual view invariata.**

### Note
- Fase 2 (prossima): renderer gemelli closing/handoff + priorità strutturate scritte alla chiusura + delega apertura BA a swe (rimuove override locale `.claude/`). Runtime-access `${CLAUDE_PLUGIN_ROOT}` da verificare in collaudo (fallback: copia in outputs/).
- Marketplace `1.11.0`→`1.12.0`; plugin `swe` `1.9.0`→`1.10.0`.

---

## [1.11.0] — 2026-07-03

### Added
- **swe 1.9.0 — Guardia di coerenza scrivania↔progetto (S166, Opzione B).** La sessione aperta deve combaciare con la scrivania Cowork corrente (rilevata dal basename radice mount → `desk_mount` nell'index). Scrivania-progetto X + apri Y (o hub default) → rifiuta; Hub = lanciatore (apre predator o qualsiasi progetto); FAIL-OPEN se scrivania non riconosciuta. Enforcement: hook `domain-guard.js` deterministico su CLI (exit 2, ricerca Anthropic hooks: `cwd`+`prompt`), prosa-resolver in Cowork (hook no-op, S159). Self-test 6/6.

### Changed
- **`bot-alliance` riclassificato** (fix design): da dominio autonomo `swe_writes:false` a progetto SteelWolf `swe_writes:true` (repo reale `trading-alliance-bots`, catena `BA-S` nel SUO SESSION_LOG). Ora `/swe:start bot-alliance` apre la stessa Enriched Visual View. `swe_writes:false` resta solo per domini ESTERNI `repo:null` (Nexus, WorkDASH).
- `hooks/domain-guard.js`: rimosso `bot-alliance` dagli esterni + aggiunto check coerenza cwd↔slug.
- `start/end/cycle/SKILL.md` §0-ter: guard esterni + guardia coerenza (Opzione B, fail-open).
- Marketplace `1.10.0`→`1.11.0`; plugin `swe` `1.8.0`→`1.9.0`.
- Hub `_PROJECTS_INDEX.yaml`: `bot-alliance` swe_writes true + campo `desk_mount` per ogni progetto (commit separato hub-repo).

### Rationale
- Chiude la contraddizione "ogni progetto SteelWolf apre con la stessa base" vs guardia che rifiutava BA. Fonti: Anthropic Hooks (cwd/CLAUDE_PROJECT_DIR/UserPromptSubmit exit 2), pattern monorepo "custom CLI valida il contesto" (Marco Lancini 2026), direnv per-directory, sfida root-vs-subdir.

---

## [1.10.0] — 2026-07-02

### Added
- **swe 1.8.0 — Handoff card (Cycle FASE 2).** Terza card della famiglia (apertura/chiusura/handoff). Ponte S(n)→S(n+1): recap sessione chiusa + comando `/swe:start` da lanciare in CHAT NUOVA (SOLO testo, LL-050) + preview S(n+1) (PC/pull/priorità/carryover dallo snapshot `S(n+1)_OPEN.md`).
  - NEW asset `plugins/swe/skills/cycle/assets/handoff-card.template.html` + `handoff-card.README.md`, **ricco come opening-card**: meta con data+ora ciclo/branch/HEAD/ultimo commit/Continuità/Parità PC + LL richiamate; sezione **Cosa si è fatto in S(n)** e **Cosa si farà in S(n+1)** con **priorità a Dettagli-tendina identici all'opening-card** (L2 a 10 campi: In parole semplici · Piano · Prima→Dopo · Serve/Dipende · Dati richiesti · Analisi&consultazione/ricerche+link · Skill da usare · Rischi · DoD · Consiglio); **Checklist & Roadmap** drill-down per milestone (barra %, voci `.new`); glosse in parole povere.
- `plugins/swe/skills/cycle/SKILL.md` v1.2→v1.3: §3 FASE 2 rende la handoff card (BINDING LL-050: comando solo testo, mai `sendPrompt` di avvio in-chat); fallback testo Code CLI.
- Marketplace `1.9.0`→`1.10.0`; plugin `swe` `1.7.0`→`1.8.0`.

---

## [1.9.0] — 2026-07-02

### Added
- **swe 1.7.0 — Enriched Visual View di CHIUSURA (End & Cycle).** Simmetria apertura/chiusura: la chiusura interattiva (`/swe:end`, `/swe:cycle` FASE 1) si rende ora con una card HTML custom gemella dell'opening-card, via `show_widget`.
  - NEW asset `plugins/swe/skills/end/assets/closing-card.template.html` + `closing-card.README.md`: header brandizzato, meta (data+ora chiusura · branch/HEAD · Handoff S→S · Parità PC · ultimo commit), **Sintesi D6** (Obiettivo · Scoperto/candidati-LL · Blocco attivo), PC/Tipo/Backup-V6 + **Memory snapshot (ADR-005)** + **Aggiorna EMPIRE_DASHBOARD** pre-accesi, Cosa fatto (voci+hash), Commit generati (push delegato Luke), Checklist aggiornata drill-down (spunte di sessione `.new`, barra %), DIRTY (D7), Nuove LL, **Anteprima entry SESSION_LOG (D6)** (pre WYSIWYG del testo che verrà scritto), GATE git clean (LL-024), handoff S(n+1), Note + nuove voci checklist/roadmap, Conferma via `sendPrompt`.

### Added
- **Simmetria apertura↔chiusura + durata/file (S165).** Opening card (start v1.6): glosse `.qglo` "in parole povere" su PC/Pull + principio tracciabilità condiviso. Closing card: chip `Durata · File toccati` nel meta. `end` §2 reso BINDING: emette automaticamente il blocco commit pronto-incolla coi file reali toccati per repo (push delegato Luke).
- **Strato tracciabilità (S165).** Ogni voce `Cosa fatto` e i toggle/campi della closing card portano 3 livelli: termine tecnico + in parole povere + provenienza (skill/ricerca/fonte web con LINK reale, mai inventato — LL-Empire-011; se assente "asset interno") + problemi trovati e risolti. Glosse `.qglo`/`.d6glo` su toggle (Backup/Snapshot/Dashboard) e campi D6; voci `Cosa fatto` come `.dit` con `<details>` a 3 sezioni.

### Changed
- `plugins/swe/skills/end/SKILL.md` v1.1→v1.2: §0-bis.2 Enriched Visual View di chiusura BINDING (sostituisce il widget elicitation nativo); + §0-lang lingua italiana; degradazione dati mancanti; fallback testo CLI.
- `plugins/swe/skills/cycle/SKILL.md` v1.1→v1.2: FASE 1 e §5 puntano alla closing card (no AskUserQuestion / elicitation nativo).
- Marketplace `1.8.6`→`1.9.0`; plugin `swe` `1.6.6`→`1.7.0`.

### Rationale
- Chiude il carryover FOCUS S165: portare la Enriched Visual View (base S164) anche alla chiusura, per simmetria apertura↔chiusura e zero perdita di contesto nel passaggio di consegne. Il widget elicitation nativo non accende il prefill (S161) → card HTML custom obbligatoria.

---

## [1.8.6] — 2026-07-02

### Added
- **`swe` v1.6.6 — dettagli priorità: "Skill da usare" (S165)**: nuovo campo L2 (con chiosa) su ogni priorità che indica quali skill/plugin attivare in base al contesto analizzato (es. empire-research, empire-quality, data/build-dashboard, xlsx/docx, figma…), così ogni nuova sessione sa già cosa attivare. Asset + §5-bis.2 aggiornati. Schema L2 ora 10 campi.

---

## [1.8.5] — 2026-07-02

### Added
- **`swe` v1.6.5 — dettagli priorità: Dati richiesti + Analisi & consultazione (S165)**: due nuovi campi L2 (con chiosa in parole semplici) su ogni priorità — **Dati richiesti** (input/dati necessari in base al contesto: cosa chiedere a Luke e cosa cercare) e **Analisi & consultazione** (analizza tutto + deep research Anthropic/GitHub/web ingegneristico e forum AI, dashboard/UI/WEB-AI/gestionale/pagamenti automatici, confronto opzioni, Pre-Mortem, soluzione migliore per priorità/workflow nel rispetto di checklist+roadmap). Asset + §5-bis.2 aggiornati.

---

## [1.8.4] — 2026-07-02

### Added
- **`swe` v1.6.4 — chiose "in parole semplici" su ogni campo dettagli (S165)**: ogni etichetta tecnica dei Dettagli porta accanto una chiosa non-tecnica che ne spiega il senso — Piano (·cosa si fa passo per passo), Prima→Dopo (·com'è ora vs come sarà), Serve/Dipende (·cosa serve prima), Rischi&mitig (·cosa può andare storto e come si evita), Come sarà completato (·quando è finito davvero), Consiglio (·suggerimento). Completa la sezione "In parole semplici" introdotta in v1.6.3. Asset + §5-bis.2 aggiornati.

---

## [1.8.3] — 2026-07-02

### Added
- **`swe` v1.6.3 — dettagli priorità: "In parole semplici" (S165)**: i Dettagli di ogni priorità ora aprono con una sezione discorsiva NON tecnica che spiega cos'è l'upgrade, che funzioni/benefici porta e cosa si potrà fare dopo — poi seguono i campi tecnici (Piano/Prima→Dopo/Serve·Dipende/Rischi/Come sarà completato/Consiglio). Asset + §5-bis.2 aggiornati.

---

## [1.8.2] — 2026-07-02

### Added
- **`swe` v1.6.2 — dettagli priorità: Tipo di lavoro + Come sarà completato (S165)**: ogni priorità (tutti i workflow) ora ha nel meta L1 un chip **Tipo di lavoro** (Documentazione/Codice/Ricerca/Infra/Design/Governance) e in L2 una sezione **"Come sarà completato (DoD)"** = risultato finito concreto + criteri di accettazione (fusa/rinominata da "Verifica (DoD)"). Nessun campo precedente rimosso (Piano/Prima→Dopo/Serve·Dipende/Rischi·mitig/Consiglio invariati). Asset + §5-bis.2 aggiornati.

---

## [1.8.1] — 2026-07-02

### Changed
- **`swe` v1.6.1 — Ecosistema: data ultima modifica per progetto (S165)**: ogni riga Ecosistema mostra "ultima mod: YYYY-MM-DD" (= ultimo commit del repo, `git log -1 --date=format:"%Y-%m-%d"`). Ribadito nello schema che OGNI priorità (tutti i workflow) porta i dettagli L2 completi (Piano/Prima→Dopo/Serve·Dipende/Rischi·mitig/Verifica·DoD/Consiglio) — non solo alcune.

---

## [1.8.0] — 2026-07-02

### Added
- **`swe` v1.6.0 — Enriched Visual View v6 (S165, decisione delegata + ricerca 2026)**: (1) sezione **Ecosistema SteelWolf** collassabile (SOLO apertura hub/predator) — progetti dal registry con badge stato RAG+testo (attivo/freeze/parcheggiato/gemello) + apri-rapido; (2) **Checklist & Roadmap a drill-down per milestone** — ogni milestone espandibile alle voci esatte con flag outline (full on-demand, no overload); (3) chip header **Continuità** (S###→S###) e **Parità PC** (PREDATOR↔ACE). Coerente con best-practice dashboard 2026 (overview scannabile ≤6 card + progressive disclosure, badge non-solo-colore). Asset `opening-card.template.html` + §5-bis.2 aggiornati. Rimandati per evitare overload: chip Backup/Token/Scheduled (opzionali futuri).

---

## [1.7.8] — 2026-07-02

### Fixed
- **`swe` v1.5.8 — ultimo commit con data/ora forzata (S165)**: `{{LAST_COMMIT}}` spezzato in 3 placeholder separati `{{LAST_COMMIT_HASH}}` · `{{LAST_COMMIT_DATE}}` · `{{LAST_COMMIT_MSG}}` in template/README/SKILL, così la data/ora non è più omettibile dall'istanza (residuo estetico S165).

---

## [1.7.7] — 2026-07-02

### Fixed
- **`swe` v1.5.7 — rimossa contraddizione che faceva improvvisare l'apertura (S165)**: §5-bis diceva ancora "Cowork: widget di conferma (modulo elicitation)", in conflitto con §5-bis.2 (Enriched Visual View asset). Alcune istanze in chat nuove seguivano la riga sbagliata e renderizzavano una card elicitation povera invece dell'asset ricco. Riconciliato: §5-bis ora rimanda a §5-bis.2 (rendi l'asset via `show_widget`), aggiunto divieto IMPERATIVO (no AskUserQuestion / no elicitation nativo / no card improvvisate / no priorità a testo) in SKILL e nell'hook `session-start.js`. Nessun file/asset rimosso — solo riconciliazione istruzioni.

---

## [1.7.6] — 2026-07-02

### Fixed
- **`swe` v1.5.6 — apertura: timestamp con ORA + lingua italiana (S165 collaudo)**: (1) la card d'apertura ora richiede DATA+ORA obbligatorie — `{{DATE_TIME}}` = `YYYY-MM-DD · HH:MM TZ` (via shell `date`), `{{LAST_COMMIT}}` = `<hash> · YYYY-MM-DD HH:MM · <messaggio>` (via `git log -1 --date=format`). Header etichetta "Apertura:". (2) Binding LINGUA ITALIANA in `start/SKILL.md` (§0-lang + §5-bis.2) e nell'hook `session-start.js`: risposte/preamboli/ragionamento sempre in italiano, mai inglese (fix preambolo EN emerso al collaudo S165).

---

## [1.7.5] — 2026-07-02

### Added
- **`swe` v1.5.5 — Enriched Visual View: base ufficiale card d'apertura (S164/A5)**: nuova §5-bis.2 in `start/SKILL.md` + asset `skills/start/assets/opening-card.template.html` + `opening-card.README.md`. L'apertura di OGNI sessione e OGNI progetto usa una card HTML custom (via `show_widget`) pre-accesa (valori dedotti già selezionati; il widget elicitation nativo non accende il prefill — S161). Header brandizzato (SW + N sessione + data/ora + branch/HEAD + ultimo commit), LL richiamate, PC+Pull, Riferimenti rapidi, tendina Checklist&Roadmap con flag outline (verde=fatto / da fare; MAI `-filled`) + barra progresso, priorità per workflow con mini-brief L2 (Piano · Prima→Dopo · Serve/Dipende · Rischi&mitig · Verifica/DoD · Consiglio), Prossimo passo, Note di sessione, +Nuova voce Checklist, +Nuova voce Roadmap. Degradazione dati mancanti (S1 / — / sezione nascosta). **Fallback testo** per Code CLI/Chat. Ricerca UX + fonti in `hub/designs/S164_ENRICHED_VISUAL_VIEW.md`. Schema riusato da end/cycle e blueprint Nexus.

---

## [1.7.4] — 2026-07-02

### Added
- **`swe` v1.5.4 — hook deterministico domain-isolation guard (S164/A3)**: nuovo `hooks/domain-guard.js` cablato su `UserPromptSubmit` in `hooks.json`. Blocca `/swe:start|end|cycle <slug-dominio-autonomo>` (`bot-alliance`/`nexus`/`workdash`, == `swe_writes:false` in `_PROJECTS_INDEX.yaml`). Design Cowork-safe (ricerca hooks Anthropic + LL-060/S159): in **Cowork** (`CLAUDE_CODE_IS_COWORK==="1"`) NON legge stdin → exit 0 no-op (copre il guard-prosa hard-stop); su **Code CLI** legge il `prompt` da stdin e su match → **exit 2** (rifiuta il prompt + stderr di rimando al dominio). Fail-open su qualsiasi errore/stdin vuoto (mai bloccare sessioni legittime). Test locali 4/4 (bot-alliance→2, ta-analysis→0, nudo→0, Cowork→0). Ricerca in `hub/designs/S164_HOOK_GUARD_RESEARCH.md`.

---

## [1.7.3] — 2026-07-02

### Changed
- **`swe` v1.5.3 — formato priorità obbligatorio nella card apertura (S164, fix Luke)**: la card "Apertura sessione S<n> details" non deve elencare solo i titoli delle priorità. Nuova §5-bis.1 in `start/SKILL.md`: ogni voce va presentata con formato descrittivo canonico *Cosa · Perché · Output · Rischio*, più due ordinamenti espliciti — **ordine consigliato** (valore/urgenza) e **ordine workflow** (dipendenze). Sezione "Cross-cutting" sempre presente per i vincoli permanenti (parità ACE, handoff). Obiettivo: Luke capisce su cosa lavorare senza aprire altri file.
- **`swe` v1.5.3 — index project-aware esteso ai ta-\* (S164/A2)**: aggiunti a `_PROJECTS_INDEX.yaml` (hub) `ta-analysis` (ST-Analyst), `ta-academy` (ST-Academy), `ta-knowledge` (ST-Knowledge), `ta-content` (ST-Content) — dominio `steelwolf`, `swe_writes: true`, `bootstrap: on-demand` (SESSION_LOG creato alla 1a sessione; i repo hanno gia' PROJECT_STATE/ROADMAP/CHECKLIST). Nuovo passo resolver **§0-ter.4-bis** in `start/SKILL.md` + nota bootstrap in `end/SKILL.md`: SESSION_LOG mancante = sessione `S1`, non errore; colpo d'occhio da PROJECT_ROADMAP/CHECKLIST.

---

## [1.7.2] — 2026-07-01

### Fixed
- **`swe` v1.5.2 — guard domain-isolation HARD-STOP (S163 collaudo, Test 4)**: al test live `/swe:start bot-alliance` l'istanza apriva comunque il dominio in lettura + briefing + WAIT invece di rifiutare. Il guard §0-ter era troppo soft (advisory "non apre ne' scrive"). Ora e' un **hard-stop**: su `swe_writes: false` la SKILL si ferma subito, NON legge doc / NON briefa / NON attende GO, ed emette SOLO un rifiuto esplicito con rimando al dominio proprietario (scrivania Bot-Alliance / plugin nexus). Nota: guard advisory in prosa; enforcement deterministico = hook `UserPromptSubmit` (candidato follow-up).

---

## [1.7.1] — 2026-07-01

### Changed
- **`swe` v1.5.1 — numerazione nativa per-progetto (S163 collaudo)**: dopo il test live del pilota, il contatore per-progetto usa la **numerazione nativa** del progetto (journal -> `Sn`, non `JOURNAL-Sn`). `_PROJECTS_INDEX.yaml`: `steelwolf-trading-journal.session_prefix` -> `""`. SKILL `start` §0-ter punto 4 chiarito: prefisso solo per catene che lo usano nativamente (es. `BA-S`), altrimenti vuoto -> `Sn`. Nessun cambio di comportamento del resolver (già nativo al test).

---

## [1.7.0] — 2026-07-01

### Added
- **`swe` v1.5.0 — session-governance per-progetto (S163, focus)**: `/swe:start|cycle|end <slug>` ora **project-aware**. Nuovo indice `hub/steelwolf-empire-hub/_status/_PROJECTS_INDEX.yaml` (proiezione machine-readable del registry): `slug -> repo . session_log . roadmap . session_prefix . branch . desk . domain . swe_writes`. Le 3 SKILL guadagnano §0-ter "Risoluzione progetto" (resolver condiviso): con `$1` risolve i path DEL PROGETTO (contatore per-progetto es. `JOURNAL-Sn`), senza argomento resta il default `predator`/hub (retro-compat, zero regressione). Roll-up all'hub via ADR-029 (`_status/<slug>.yaml` -> `EMPIRE_STATE.md`): la catena hub non e' piu' inquinata dal lavoro di progetto. **GUARD domain-isolation**: `swe_writes: false` sui domini autonomi (`bot-alliance`, `nexus`, `workdash`) -> swe non scrive le loro catene. `end.md` argument-hint -> `[progetto-opzionale]`. PILOTA: `steelwolf-trading-journal`.

---

## [1.6.1] — 2026-07-01

### Changed
- **`swe` v1.4.1 — pre-selezione apertura deterministica (S161 addendum)**: `skills/start/SKILL.md` §5-bis ora definisce regole di pre-selezione riproducibili tra istanze diverse — PC ereditato dall'ultima entry SESSION_LOG; **pull** = `già aggiornati` solo con evidenza di push in pari data/PC nel SESSION_LOG, altrimenti `da verificare` (niente più guess `da fare`/`già fatto`); numero sessione = ultima +1; priorità = carryover ereditato. Risolve la divergenza osservata al collaudo S162 (istanze diverse pre-selezionavano pull diverso). SKILL `start` v1.2.

---

## [1.6.0] — 2026-07-01

### Changed

#### Plugin `swe` v1.4.0 — /swe:cycle handoff (LL-050) + tipi sessione canonici + persistenza briefing (S161)
- **`/swe:cycle` FASE 2 rifatta (fix LL-Empire-050)**: non apre più la sessione successiva nella stessa chat (mescolava i contesti). Ora **prepara l'handoff** — persiste lo snapshot in `SESSION_BRIEFINGS/S<n+1>_OPEN.md` ed emette l'istruzione di aprire una CHAT NUOVA con `/swe:start`. `commands/cycle.md` + `skills/cycle/SKILL.md` v1.1.
- **Tipi sessione riconciliati (T6)**: `skills/start/SKILL.md` §1 e `skills/end/SKILL.md` §1 ora condividono un'UNICA tabella canonica A/B/C/D/E/K per *tipo di lavoro* (prima `end` usava A=apertura/B=closure, in conflitto). `end` §7 handoff chiarito a Tipo K.

### Added
- **Persistenza scheda apertura (§5-ter, richiesta Luke S161)**: `/swe:start` scrive lo snapshot d'apertura in `hub/SESSION_BRIEFINGS/S<n>_OPEN.md` (PC · pull · briefing · carryover · priorità pre-compilate) via bash-write, così la predisposizione persiste anche a chat chiusa. `start` §5-ter + step 6-ter in `commands/start.md`. `start`/`end` SKILL bump a v1.1.

### Notes
- Scrittura snapshot = bookkeeping non distruttivo, ammessa prima del GO (il GATE GO protegge il lavoro, non la registrazione stato).
- Commit/push V1-parity e reinstall plugin restano lato Luke Windows (LL-Empire-019/031).

---

## [1.5.0] — 2026-07-01

### Added

#### Plugin `swe` v1.3.0 — Chiusura interattiva + ciclo end+start (S160)
- `commands/end.md` + `skills/end/SKILL.md` (v1.1): aggiunto **Step 0 / §0-bis Chiusura interattiva** simmetrica all'apertura `/swe:start`. Raccoglie in un colpo i dati della entry D6 (PC · tipo sessione A/B/C/D/E/K · obiettivo+completato · DIRTY da propagare · LL emerse · prossimo passo · backup V6) prima di scrivere i file. Cowork: widget elicitation a runtime; Claude Code CLI: stesse domande in testo. `argument-hint: [tipo-sessione-opzionale]`.
- **Nuovo comando `/swe:cycle`** (`commands/cycle.md` + `skills/cycle/SKILL.md` v1.0): chiude la sessione corrente (skill `end`, D6 completo con GATE git clean LL-Empire-024) e — **solo a closure confermata** (checkpoint working-tree clean Windows-side) — riapre la successiva (skill `start`, apertura interattiva + ATTENDI GO LL-Empire-002). Orchestrazione delle skill esistenti, non reimplementazione: i bugfix a `end`/`start` si propagano al ciclo. `argument-hint: [progetto-opzionale]`.

### Notes
- Dominio SteelWolf N4 (Nexus escluso — ecosistema separato).
- Commit/push V1-parity e reinstall plugin restano lato Luke Windows (LL-Empire-019/031).
- Attivazione in Cowork: disinstalla+reinstalla `swe` + nuova sessione (hook/commands fotografati all'avvio).

---

## [1.4.0] — 2026-07-01

### Fixed
- **swe hook non partivano in Cowork/Windows (causa radice)**: gli hook erano `command` shell-form `bash ...`; su questo host Git Bash non è installato, quindi Claude Code ripiega su PowerShell che non sa lanciare `bash` -> hook muti (SessionStart/SessionEnd/UserPromptSubmit tutti inattivi). Verificato su docs.claude.com/hooks (Exec form vs Shell form) + `where bash` (assente) / `where node` (presente).

### Changed
- Convertiti gli hook a **Node exec form** (`command:node`,`args:[script.js]`) — cross-platform, raccomandato dalla doc Anthropic. SessionStart->`session-start.js`, SessionEnd->`session-end.js`.
- Aggiunto **domain-guard** `_swe-domain.js`: gli hook agiscono solo nel dominio SteelWolf (Cowork: `CLAUDE_CODE_WORKSPACE_HOST_PATHS`; CLI: `CLAUDE_PROJECT_DIR`/cwd). Evita contaminazione tra ecosistemi (es. Nexus).
- `UserPromptSubmit`/forced-eval **rimosso da hooks.json** (era bash morto); disponibile come `forced-eval.js` non cablato, da abilitare su scelta.

### Removed
- Vecchi hook bash `session-start.sh`, `session-end.sh`, `forced-eval.sh`.

---

## [1.3.1] — 2026-07-01

### Fixed
- **swe hook SessionStart non caricato in Cowork**: `hooks.json` era in `plugins/swe/.claude-plugin/` (posizione non valida per la spec Claude Code). Spostato in `plugins/swe/hooks/hooks.json` (canonico). Root cause verificata su docs.claude.com/plugins-reference. Banner STEELWOLF ora si registra all'apertura sessione.

---

## [1.3.0] — 2026-07-01

### Added

#### Plugin `swe` v1.1.0 — Apertura interattiva sessione (S158)
- `hooks/session-start.sh`: riscritto come echo statico ASCII puro (no MCP/rete/secret, no file-read) che inietta l'apertura interattiva SteelWolf: Step 0 (dichiara PC PREDATOR/ACE + git pull), doc L0, conferma stato (PC · pull · priorita) + colpo d'occhio CHECKLIST/ROADMAP, ATTENDI GO (LL-Empire-002).
- `commands/start.md`: aggiunti Step 0 (dichiara PC + pull) e step 6-bis Apertura interattiva prima di ATTENDI GO; pull-first 11 repo e CLAUDE.md hierarchy invariati.
- `skills/start/SKILL.md`: aggiunte §0 (STEP 0 dichiara PC + pull) e §5-bis (apertura interattiva — Cowork widget elicitation / Claude Code CLI testo).
- Pattern replicato da Nexus_Empire nel dominio SteelWolf (N4 dominio separato, fonte unica interna), governance LL-Empire.

#### Marketplace
- Plugin `swe` version 1.0.0 -> 1.1.0 (`plugin.json` + entry `marketplace.json`)
- `marketplace.json` metadata.version 1.2.0 -> 1.3.0

---

## [1.2.0] — 2026-06-30

### Added

#### Plugin `ironx-suite` v1.0.0 (NEW)
- `.claude-plugin/plugin.json` manifest
- README.md con tabella 15 skill + governance freeze V5
- 15 skill `ironx-*` (model-invocation, frontmatter `name` stripped per Issue #22063, CRLF→LF normalizzato):
  - `ironx-prime`, `ironx-ecosystem`, `ironx-platform-matrix`
  - `ironx-nt8`, `ironx-mql5`, `ironx-pinescript`
  - `ironx-signals`, `ironx-bar-types`, `ironx-alerts`, `ironx-confluence`
  - `ironx-research`, `ironx-engineer`, `ironx-quality`, `ironx-docs`, `ironx-session`

#### Marketplace
- `marketplace.json` metadata.version 1.1.0 → 1.2.0 + entry `ironx-suite`
- Layer 3 ADR-033: skill IronX da cache Desktop → marketplace versionato (cross-PC replicabile, NON copia cache)

---

## [1.0.0] — 2026-04-27

### Added — Initial release

#### Marketplace
- `.claude-plugin/marketplace.json` — multi-plugin marketplace definition
- LICENSE (UNLICENSED proprietary)
- README.md root con quick start
- docs/INSTALL.md per Cowork + Code CLI + Web
- docs/DEVELOPMENT.md guide for plugin authors
- docs/ARCHITECTURE.md design decisions
- CHANGELOG.md (this file)
- .github/workflows/ CI schema validation

#### Plugin `swe` v1.0.0
- `.claude-plugin/plugin.json` manifest
- `.claude-plugin/hooks.json` lifecycle hooks
- Skills auto-discovery (model invocation):
  - `skills/start/SKILL.md` — apertura sessione Empire
  - `skills/end/SKILL.md` — chiusura D6
  - `skills/compact/SKILL.md` — compact mid-session
- Commands slash explicit (user invocation):
  - `commands/start.md` — `/swe:start`
  - `commands/end.md` — `/swe:end`
  - `commands/compact.md` — `/swe:compact`
- Hooks lifecycle scripts:
  - `hooks/session-start.sh` — reminder LL-Empire binding
  - `hooks/session-end.sh` — V1 parity checklist
  - `hooks/forced-eval.sh` — 84-100% skill activation pattern (Gap 10)

### Architecture decisions
- Plugin name `swe` (3 char namespace, slash `/swe:<command>`)
- Skill `name:` field OMITTED (Issue #22063 fix)
- Dual pattern skills/+commands/ (Anthropic 2026 native)
- License UNLICENSED proprietary, repo pubblico per marketplace install
- Hooks bash cross-platform via `${CLAUDE_PLUGIN_ROOT}`

### Empire LL binding referenced
LL-Empire-002, 003, 008, 011, 014, 018, 019, 021, 023, 024 (28+ lessons total)

### Compatibility
- ✅ Claude Code CLI
- ✅ Claude Cowork desktop ≥ 2026.04
- ⚠️ Claude.ai web (skills only, slash limited)

### Known issues
- Issue #27398: plugin hooks Cowork potrebbe non firere — fallback `~/.claude/settings.json`
- Issue #26951: marketplace install HTTP 404 occasional — retry pattern

---

## Future releases (planned)

### [1.1.0] — TBD
- Plugin `empire-research` — WebFetch + verifica spec esterno automatica
- Migration empire-quality, empire-pattern-detector, empire-docs da legacy core repo

### [1.2.0] — TBD
- Plugin `ironx-helpers` — IronX MT5/TV/NT8 cross-platform tools
- Plugin `ta-tools` — Trading Alliance bot operations
