---
description: "Apertura sessione Empire SteelWolf. Pull-first 11 repo (LL-Empire-023) + leggi CLAUDE.md hierarchy + ultime 20 righe SESSION_LOG + LESSONS_LEARNED indice + memory snapshot piu' recente + briefing stato + persisti scheda apertura in SESSION_BRIEFINGS (§5-ter) + ATTENDI GO esplicito Luke (LL-Empire-002). Token saving target 3-5K. Trigger: /swe:start <progetto-opzionale>."
allowed-tools: Read Bash Grep Glob
---

> **Thread di progetto con coordinatore (swe 1.25.3):** la card si mostra con `mcp__hearthbot__post_widget` (widget "show_widget"), non con `show_widget` (anche in Remote Control, dove `show_widget` c'e' ma l'owner non vede nulla); il thread non scrive note di sessione in chat, al coordinatore solo l'esito breve (regola nel contratto dei comandi).

> **Card v2 (swe 1.27.0, S235):** se la voce del progetto nell'index ha `card_page`, la card e' la pagina privata: vale la sezione CARD V2 del comando, e le parti di questa skill su `render-card`, `verify-card` e `show_widget` descrivono la riserva.

> Copyright © 2026 Luke SteelWolf — All Rights Reserved. See LICENSE.

# EMPIRE START v1.6

Apertura sessione Empire — Cowork, Code o Chat. Token-saving target: 3-5K read iniziale.

> Creata 2026-04-26 in `hub/steelwolf-empire-hub/.claude/skills/`. Split da empire-session §2 (deprecato).
> v1.1 (S161): tabella tipi canonica condivisa con `end` + §5-ter persistenza scheda apertura in SESSION_BRIEFINGS.
> v1.2 (S161 addendum): regole di pre-selezione deterministiche (PC/pull/numero/priorità) in §5-bis.
> v1.3 (S164): §5-bis.1 formato priorità obbligatorio (descrizione Cosa/Perché/Output/Rischio + ordine consigliato + ordine workflow).
> v1.4 (S164/A5): §5-bis.2 Enriched Visual View base ufficiale (card HTML custom pre-accesa + asset template + fallback testo).
> v1.5 (S166): §5-bis.4 hook pre-render PRIMARIO (l'hook genera la card, l'istanza fa solo show_widget del file); fix template commento annidato.
> v1.5 (S165): Ecosistema (hub-only) + checklist drill-down per milestone + chip Continuità/Parità-PC + commit data-ora forzata + lingua italiana binding.
> v1.8 (S211, D13 Empire-wide, ADR-037): §0-ter.4-e via `session-gate --mode=receipt` (decisione della macchina, esiti PASS/NOT_PUBLISHED/NOT_PULLED/CHAIN_WITHOUT_RECEIPTS) + §0-ter.4-quater cartelle `_session/*` col pattern README + publisher unico nel plugin.
> v1.7 (S209, D13): §0-ter.4-e ricevuta di chiusura della sessione precedente (`_CLOSE.json`, head = remote) + esito `OPEN S<n>` del gate in check.
> v1.6 (S165): simmetria con `end` — glosse "in parole povere" (`.qglo`) su PC/Pull + principio tracciabilità (termine tecnico + parole povere + provenienza) condiviso con la closing card.
> Binding: LL-Empire-002 (PROTOCOLLO GO), LL-Empire-008 (verifica empirica), LL-Empire-023 (pull-first), LL-Empire-024 (sandbox stale), LL-Empire-050 (session boundary), LL-Empire-063 (bash-write hub).

---

## §0-lang — LINGUA (binding Luke)

**Italiano SEMPRE**: risposte, preamboli e ragionamento in italiano corretto. Nessuna narrazione in inglese in nessuna fase.

## §0 — STEP 0: DICHIARA PC + PULL (apertura interattiva)

**Prima di qualsiasi altra azione:**
- Dichiara il PC attivo (**PREDATOR / ACE**). Se non lo rilevi, **chiedilo a Luke**.
- Fai o chiedi `git pull` sui repo attivi (pull-first, dettaglio §2). Riporta esito: fatto / da fare.

Fonte unica interna SteelWolf (dominio separato N4). Binding: LL-Empire-023 (pull-first), LL-Empire-002 (GO).

---

## §0-ter — RISOLUZIONE PROGETTO (session-governance per-progetto, S163)

`/swe:start <slug>` e' **project-aware**. Resolver legge `hub/steelwolf-empire-hub/_status/_PROJECTS_INDEX.yaml`:

1. **Con argomento** `$1 = <slug>`: cerca in `projects[]`. Slug assente -> errore esplicito + lista slug validi (NON assumere).
2. **Senza argomento** -> progetto con `default: true` (`predator`/hub) = comportamento storico (retro-compat, zero regressione).
3. **Path-set risolto**: `repo . session_log . roadmap . briefings . session_prefix . branch . desk`. Da qui §2 (pull), §5 (SESSION_LOG), §5-bis (colpo d'occhio ROADMAP), §5-ter (briefing di apertura) usano i path DEL PROGETTO risolto, non hub. `briefings` + `session_prefix` sono i due campi da cui §5-ter deriva **destinazione e naming**: regola canonica in §5-ter, non riscriverla altrove.
4. **Numero sessione** = deciso dal **gate**, tramite un **ENTRYPOINT UNICO**. L'istanza passa
   radice e slug. Non risolve percorsi, non legge l'index, non sceglie la policy, non compone il
   designatore, non chiama un secondo strumento.

   **a) PRE-CARD (read-only assoluto).**
   `node ${CLAUDE_PLUGIN_ROOT}/assets/session/session-gate.mjs --mode=check --root=<radice SteelWolf_Empire> --slug=<slug>`
   Senza `--session` il gate **calcola da solo** il designatore nativo (`BA-S59`, non `S59`) e lo
   restituisce. `--mode=check` non crea e non modifica alcun file: e' l'unico verbo ammesso prima
   della card e della conferma (ordine S192/R2).

   **a-bis) Esito `OPEN S<n>` (S209, D13).** Se `check` risponde `OPEN S<n>` (exit 0) la sessione S<n> e' **gia'
   aperta**: esiste `S<n>_OPEN.md` ed esiste il receipt di apertura coerente. Non e' un via libera: nessuna nuova
   apertura, nessun `--mode=commit` (il gate lo rifiuterebbe comunque: un numero, un receipt). Si riprende S<n>.

   Dal briefing aggiornato con la conferma dell'owner, o da note `DA_*` scritte durante la sessione, l'esito resta `OPEN`
   (swe 1.26.0), anche da una chat nuova. Un altro file `S<n>_*` accanto al briefing da' ancora STOP (prudente, S217).

   **b) POLICY `session_gate` — tre valori, nessuna interpretazione.**
   - `enforce` — progetto MIGRATO (ha il blocco STATO NUMERAZIONE): `exit != 0` e' **STOP**
     fail-closed; nessun briefing, nessuna card, nessuna scrittura; all'owner **tutti** i codici.
   - `bootstrap` — primo avvio accertato: registro assente ammesso, numero `S1`.
   - `hold-migration` — progetto ATTIVO e NON migrato: **apertura VIETATA** finche' la sessione in
     corso non e' chiusa; nessun numero proposto.
   - Campo **assente** => `hold-migration`. Il default e' il piu' restrittivo. Non esiste un esito
     "consultivo": un gate che riporta e non blocca non e' un gate.

   **c) DOPO la conferma dell'owner**, con `--session=<numero CONFERMATO sulla card>` (obbligatorio
   qui, dove non va piu' calcolato ma confermato):
   `--mode=commit --receipt=<repo>/_session/receipts/<designatore>.json` (scrittura **esclusiva**),
   poi `--mode=verify --receipt=<lo stesso>` subito prima di scrivere il briefing.
   Il receipt e' una **prova pre-booking**: attesta lo stato *prima* che il briefing esista. Creato
   il briefing, la fingerprint dei briefing cambia e un `--mode=verify` successivo lo dichiarera'
   OBSOLETO. E' corretto: quella prova e' **consumata**, vale per l'apertura che ha autorizzato.
   Il receipt vive **fuori** da `SESSION_BRIEFINGS`: dentro, altererebbe la fingerprint che il gate
   stesso confronta.

   **e) Ricevuta di pubblicazione della sessione precedente (S209 D13; S211 D13 Empire-wide, ADR-037). Pre-card, sola lettura.**
   Non si legge il JSON a mano: si esegue il gate, per slug, con la stessa radice degli altri mode:
   `node <assets>/session/session-gate.mjs --mode=receipt --root=<radice> --slug=<slug>`.
   Il gate calcola `S<n-1>` = ULTIMA SESSIONE CHIUSA dal blocco del registro e cerca
   `<repo>/_session/receipts/<slug>_<designatore>_CLOSE.json` (designatore = prefisso nativo + numero: `S209`, `BA-S59`),
   scritta e COMMITTATA da `swe-publish.ps1 -Kind close` (publisher unico nel plugin, `assets/session/`).
   Esiti e cosa fa la card (cambiano i campi del MODELLO — CONTINUITY, PC_PARITY, `priorities[0]` —, la card no):
   - `RECEIPT PASS <S>` (exit 0) → S<n-1> e' **chiusa e pubblicata** (head = remote, ricevuta tracciata, chiusura nella
     storia locale): Continuita' / Parita' PC lo dichiarano.
   - `RECEIPT NOT_PUBLISHED <S>` (exit 2) → la card mostra **"S<n-1> chiusa ma NON pubblicata"** e la **prima priorita'
     obbligata** e' pubblicarla (manifest + publisher `-Kind close`, skill `end` §3); se il gate dice "ricevuta presente ma
     NON committata", il rimedio e' committarla (`-Kind work` con manifest = la ricevuta). Nessun'altra priorita' la precede.
     L'apertura non e' bloccata dal gate: e' il primo passo di lavoro.
   - `RECEIPT NOT_PULLED <S>` (exit 2) → la chiusura e' pubblicata ma questo PC non la ha: prima priorita' = pull-first
     (SESSION_PROTOCOL §2.2). NON si ripubblica.
   - `RECEIPT CHAIN_WITHOUT_RECEIPTS` (exit 0) → **transizione**: la catena non ha ancora ricevute (hold-migration,
     bootstrap, catene pre-D13). Dichiarato in Continuita'; non e' un blocco ne' una priorita'. Non retroattivo.
   - `RECEIPT NO_AUTHORITATIVE_SOURCE` (exit 2) → ricevute presenti ma registro senza blocco: STOP come per `check`.
   - `RECEIPT PASS_UNVERIFIED_GIT` (exit 0) → git non eseguibile dal contesto: ricevuta coerente, tracciamento non verificato; dichiararlo.
   **d) Entrypoint non eseguibile** -> **STOP**: `SWE SESSION NUMBER BLOCKED - gate non raggiungibile: <cosa manca>.`

   **ABROGATA "ultima entry + 1"**: ambigua sul verso del registro (Hub crescente, Journal
   decrescente) e confondeva "numero occupato" con "sessione chiusa". Misurato in S204: sullo
   stesso registro dava `S2` oppure `S45` secondo l'interpretazione, nessuna delle due corretta.
   Resta valida la **numerazione nativa** del progetto. `session_prefix` valorizzato solo per catene che lo usano davvero (es. `BA-S` per bot-alliance). La mappatura prefisso -> nome del file di briefing (incluso il caso vuoto) e' enunciata **una sola volta** in §5-ter: non ridichiararla qui. NON forzare prefissi non nativi.
4-bis. **Bootstrap on-demand** (voci con `bootstrap: on-demand`, es. `ta-analysis`/`ta-academy`/`ta-knowledge`/`ta-content`): il `session_log` puo' NON esistere ancora (il repo ha PROJECT_STATE/ROADMAP/CHECKLIST ma non SESSION_LOG). In tal caso: sessione = **S1**, colpo d'occhio da `PROJECT_ROADMAP.md`+`PROJECT_CHECKLIST.md`, e **crea il SESSION_LOG** del progetto alla prima chiusura (`end`/`cycle`) via bash-write (LL-063). La creazione del file vuoto/scheletro in apertura e' bookkeeping non distruttivo (ammessa pre-GO, come §5-ter). NON trattare il SESSION_LOG mancante come errore.
4-ter. **Cartella briefing al primo bootstrap (S191).** Invariante DISTINTO da 4-bis (che governa il `SESSION_LOG`): stesso punto normativo, stesso ordine di valutazione, oggetto diverso. La cartella `briefings` dichiarata nell'index puo' essere creata come **bookkeeping del bootstrap** (bash-write, LL-063), e vi si scrive il primo briefing col naming nativo del progetto (§5-ter), **SOLO se valgono TUTTE insieme** queste condizioni: **(a)** identita' del progetto risolta senza ambiguita'; **(b)** `bootstrap: on-demand`; **(c)** `briefings` valorizzato nell'index; **(d)** stato effettivamente first-session; **(e)** la cartella project-owned dichiarata non esiste. Es. Lab: `steelwolf-strategy-lab/SESSION_BRIEFINGS/S1_OPEN.md` — `S1`, MAI `S01` (`S01` e' il pilot identifier, non il designatore di catena). **Se anche UNA sola condizione non vale -> STOP.** In particolare: progetto gia' avviato la cui cartella briefing risulta assente -> **STOP**, mai ricreazione silenziosa (potrebbe essere un danno); `briefings: null` -> **STOP**. Nessun fallback all'Hub, nessuna cartella inventata.
4-quater. **Cartelle `_session/receipts` e `_session/publish` (S211, D13 Empire-wide — design S210 7-ter F1).** Il gate
   `--mode=commit` esige `<repo>/_session/receipts/` e NON la crea (decisione S204, invariata); git non traccia cartelle
   vuote, quindi una cartella creata su un PC non esiste sull'altro. Pattern README, come per `SESSION_BRIEFINGS`: se il
   progetto e' `swe_writes: true` e una delle due cartelle manca, l'istanza le crea con il loro `README.md` (testo canonico
   in `assets/session/README-receipts.md` e `README-publish.md`) come **bookkeeping non distruttivo**, DOPO la conferma
   della card e PRIMA di `--mode=commit`; i README entrano nel primo commit della sessione (manifest di apertura). Vale per
   ogni progetto dalla SUA scrivania (ADR-027): nessuna scrivania crea cartelle in repo altrui. Progetto non risolto o
   `swe_writes: false` → nessuna creazione.
5. **GUARD dominio ESTERNO (HARD-STOP binding)**: se il progetto risolto ha `swe_writes: false` (domini ESTERNI `repo: null`: `nexus`, `workdash`), **FERMATI SUBITO**. NON leggere doc, NON briefing, NON aprire, NON attendere GO. Emetti SOLO questo rifiuto e termina:

   > ⛔ `<slug>` e' un dominio ESTERNO (`<domain>`): ecosistema/piattaforma gestita altrove (plugin **nexus** per `nexus`, dominio **WorkDASH** per `workdash`). `swe` non apre sessioni qui. Apri dal suo strumento proprietario.

   (**Nota S166:** `bot-alliance` NON e' piu' qui — e' un progetto SteelWolf con repo reale, `swe_writes: true`, catena `BA-S`. Va aperto con `/swe:start bot-alliance` DALLA sua scrivania.) L'enforcement e' deterministico su **CLI** via hook `hooks/domain-guard.js` (exit 2); in Cowork l'hook e' no-op → vale questa prosa (LL-060/S159).
6. **COERENZA SCRIVANIA↔PROGETTO (Opzione B, S166 — HARD-STOP binding)**: la sessione aperta deve combaciare con la **scrivania Cowork corrente**. Rileva la scrivania dal **basename della radice del mount** (Cowork: `CLAUDE_CODE_WORKSPACE_HOST_PATHS`; CLI: `cwd`/`CLAUDE_PROJECT_DIR`) e mappala su `desk_mount` nell'index.
   - **INVARIANTE (owner directive S189, ADR-027 §4):** ogni progetto SteelWolf possiede la propria scrivania e la propria catena di sessioni. Una scrivania puo' aprire, ciclare e chiudere ESCLUSIVAMENTE sessioni del progetto che rappresenta. **L'Hub NON e' un lanciatore.**
   - **Scrivania Hub** (`SteelWolf_Empire`) = scrivania del progetto `predator`/hub, **NON un lanciatore**: apre SOLO `predator`. Qualsiasi altro progetto → **RIFIUTA**, anche se richiesto esplicitamente.
   - **Scrivania-progetto X** (es. `trading-alliance-bots` = `bot-alliance`): puoi aprire SOLO X. Se il progetto lanciato (o il default `predator`) ≠ X → **RIFIUTA** hard-stop:
     > ⛔ Sei nella scrivania del progetto `<X>`, ma stai aprendo `<Y>`. Qui apri solo `<X>` con `/swe:start <X>`. Per `<Y>` apri la sua scrivania (o l'Hub SteelWolf per i progetti senza scrivania).
   - **FAIL-CLOSED sull'identita' del progetto (S189, sostituisce il FAIL-OPEN precedente).** Il resolver raccoglie piu' segnali (radice mount Cowork + `cwd` CLI) e li mappa su `desk_mount`. Se **converge su un solo progetto** → procede. Se **non stabilisce il progetto**, o **due segnali si contraddicono** → **STOP**: nessuna card, nessuna scrittura, mai «non riconosco, allora assumo `predator`».
   - **Cosa PUO' degradare: solo il livello di rendering.** Risolti progetto e briefing senza ambiguita', se L1 non e' disponibile si degrada a **L2 canonico dichiarato** — sempre con briefing/checklist/roadmap **dello stesso progetto**. L'identita' non degrada mai; il rendering si'.
   - Su CLI l'enforcement e' deterministico (`hooks/domain-guard.js`, exit 2, legge `_PROJECTS_INDEX.yaml` — nessuna mappa hardcoded); in Cowork l'hook e' no-op (CARD-06B) → vale questa prosa.
7. **Hub sempre genitore**: qualunque il progetto, governance V1-V6 + LL + registry restano in hub; lo stato rolluppa in `hub/_status/<slug>.yaml` (ADR-029); le scrivanie con `_session/status.yaml` lo scrivono a casa propria e il publisher lo consegna all'Hub alla chiusura (ADR-051).

Le skill `end` e `cycle` risolvono il progetto con lo STESSO index + STESSA coerenza scrivania↔progetto (cross-skill).

---

## §1 — TIPI DI SESSIONE (tabella canonica — condivisa con skill `end`)

Classifica per **tipo di lavoro** svolto. Stessa tabella usata in chiusura (`end` §1).

| Tipo | Uso | Chi |
|------|-----|-----|
| **A** | Architettura, skill, governance, ricerca profonda | Cowork (Opus) |
| **B** | Sviluppo, docs, design, fix, planning, migration | Claude Code (Sonnet) |
| **C** | Operations: deploy, git ops, security fix, cleanup | Claude Code (Sonnet) |
| **D** | Analisi: TA, review, audit qualita', cross-check | Opus o Sonnet |
| **E** | Closure post-recovery (caso speciale) | Cowork |
| **K** | TIER closure / handoff cross-PC PREDATOR↔ACE | Cowork/Code |

Dichiarare tipo nella prima riga sessione: "Sessione Tipo X — obiettivo".

---

## §2 — STEP 1: PULL-FIRST PROTOCOL (LL-Empire-023 binding)

**OBBLIGATORIO** prima di qualsiasi altra azione. CMD Luke da Windows:

```cmd
cd /d %USERPROFILE%\SteelWolf_Empire\hub\steelwolf-empire-hub && git pull origin Dev_Academy
cd /d %USERPROFILE%\SteelWolf_Empire\hub\steelwolf-empire-core && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\hub\steelwolf-empire-meta && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\config\luke-empire-config && git pull origin main
cd /d %USERPROFILE%\SteelWolf_Empire\trading-alliance-bots && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\ta-academy && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\ta-analysis && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\ta-content && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire\ta-knowledge && git pull origin dev
cd /d %USERPROFILE%\SteelWolf_Empire && git pull origin main
```

Sequenza completa 11 repo: vedi `hub/SESSION_PROTOCOL.md` §2.2.

**Post-pull verifica `git status` per ogni repo.** Se molti file "modified" senza intervento Luke → drift CRLF (LL-Empire-014):

```cmd
git add --renormalize .
git commit -m "fix: line-ending normalization (LL-014)"
```

---

## §3 — STEP 2: CONTESTO HIERARCHY (Anthropic 2026)

Lettura ordinata, token-economic:

1. `~/.claude/CLAUDE.md` (USER-level, M1 Action 1.1)
2. `hub/steelwolf-empire-hub/CLAUDE.md` (PROJECT-level Empire)
3. `config/luke-empire-config/CLAUDE.md` (governance V1-V6)
4. `<repo target>/CLAUDE.md` se sessione su repo specifico
5. Ultime 20 righe `hub/steelwolf-empire-hub/SESSION_LOG.md`
6. Indice `hub/steelwolf-empire-hub/LESSONS_LEARNED.md` (LL binding)
7. Memory snapshot piu' recente in `hub/_memory-snapshot/`
8. Briefing di apertura precedente **del progetto risolto** (destinazione: regola canonica §5-ter), se presente
9. Memoria Cowork `%APPDATA%\Claude\...\memory\MEMORY.md`

---

## §4 — STEP 3: VERIFICA EMPIRICA STATO (LL-Empire-024 sandbox check)

Prima di briefing, verifica che vista sandbox bash sia coerente con CMD Windows:

```bash
git rev-parse HEAD
git status -sb
```

Se sandbox mostra delta non confermato da Luke via CMD Windows → **LL-Empire-024 sandbox stale**: chiedi a Luke verifica `findstr` Windows-side prima di proporre azioni recovery. CMD Windows e' SEMPRE autoritativo.

---

## §5 — STEP 4: BRIEFING

Riassumi a Luke (max 10 righe):
- Tipo ultima sessione + obiettivo + completato
- DIRTY flag attivo? Cosa propagare (D7)?
- Prossimo passo previsto
- Eventuali blocchi attivi (PROTOCOLLO GO pending, drift, ecc.)
- TIER status corrente (es. "TIER 2 ✅ Bootstrap PASS 32/32")

---

## §5-bis — APERTURA INTERATTIVA (PC · pull · priorita + colpo d'occhio)

Dopo il briefing, presenta l'apertura interattiva:
- **Conferma stato**: PC · esito `git pull` (fatto / da fare) · priorita sessione.
- **Colpo d'occhio**: sintesi `CHECKLIST` + `ROADMAP` (o `EMPIRE_DASHBOARD`) del progetto attivo, letti a runtime.
- **Pre-compilazione (preferenza Luke)**: compila TUTTI i campi con i valori dedotti dal contesto; Luke approva o corregge, non riempie da zero. Il rendering è la card §5-bis.2 (asset), coi valori dedotti già **pre-accesi**.
- **Regole di pre-selezione DETERMINISTICHE** (stesso stato ⇒ stesso default tra istanze diverse):
  - **PC**: eredita il PC dell'ultima entry `SESSION_LOG` (fallback: chiedi).
  - **Pull**: default **`già aggiornati`** SOLO se l'ultima entry `SESSION_LOG` registra un push completato in pari data sullo stesso PC (closure appena avvenuta → repo allineati); **altrimenti `da verificare`**. Mai indovinare `da fare`/`già fatto` senza questa evidenza.
  - **Numero sessione**: **NON si calcola qui.** Si usa esclusivamente il designatore restituito dal gate (§4, `session-gate.mjs --mode=check`). Se il gate non ha emesso PASS non esiste un numero e la sessione non si apre: nessuna deduzione dal `SESSION_LOG`, nessun conteggio, nessun fallback. La regola "ultima entry + 1" e' ABROGATA (§4, misurata in S204).
  - **Priorità**: eredita il carryover "Prossimo passo" dell'ultima entry; pre-selezionala. Ogni voce va presentata NON come solo titolo ma nel **formato descrittivo canonico** (vedi §5-bis.1): *Cosa · Perché · Output · Rischio* + **ordine consigliato** + **ordine workflow**.
- **Cowork**: rendi la card canonica (§5-bis.2, `assets/card/`) via `show_widget`. **VIETATO** usare AskUserQuestion o widget elicitation nativo o card improvvisate.
- **ORDINE BINDING (S192/R2)**: la card e' il **primo output visibile** del comando. Le letture e le misure che servono a costruirla vengono prima ed e' giusto cosi'; ma **nessun testo visibile e nessuna scrittura** — bookkeeping e briefing di apertura inclusi — precedono la card e la conferma dell'owner. Misurato in S192: la card arrivo' dopo il briefing e dopo `S192_OPEN.md`, perche' era questa sequenza a prescriverlo.
- **Claude Code CLI / Chat**: stesso contenuto in **testo strutturato** (fallback §5-bis.2). Il widget cliccabile esiste solo in Cowork.

Il rendering ricco (checklist/roadmap) si costruisce leggendo i file a runtime: non duplicare quei dati qui.

### §5-bis.1 — FORMATO PRIORITÀ (descrizione + ordine) — FIX S164

**Regola (osservazione Luke S164):** nella card "Apertura sessione S<n> details" ogni
priorità deve dare a Luke abbastanza contesto da capire su cosa lavorare **senza aprire
altri file**. Vietato elencare solo i titoli. Per ogni voce, formato canonico:

- **Cosa**: cosa si farebbe in concreto (1-2 frasi).
- **Perché / posizione**: perché ha quella posizione nell'ordine (dipendenze, sblocca cosa).
- **Output**: deliverable atteso (file, patch, dossier…).
- **Rischio**: basso / medio / alto + se serve Pre-Mortem pieno o leggero.

Inoltre la card deve dichiarare DUE ordinamenti:
1. **Ordine di priorità consigliato** (giudizio Claude su valore/urgenza).
2. **Ordine per workflow** (sequenza per dipendenze: cosa va fatto prima per abilitare il resto).

Se i due ordini coincidono, dichiararlo esplicitamente. Template voce:

```
**N · <titolo> — consigliata: Nª (<motivo posizione>)**
Cosa: … · Perché: … · Output: … · Rischio: …
```

Le voci cross-cutting (vincoli permanenti Luke: parità ACE, dossier/handoff) vanno in una
sezione a parte "Cross-cutting", sempre presente.

### §5-bis.2 — ENRICHED VISUAL VIEW (base ufficiale, BINDING S164/A5)

**CARD FREEZE (S166, direttiva Luke — BINDING):** questa Enriched Visual View nella versione ricca collaudata in S166 è lo standard **INVARIABILE** per hub e OGNI progetto SteelWolf. Vietato impoverirla, semplificarla, improvvisarla o cambiarne stile/struttura. Riempirla SEMPRE completa coi dati reali del progetto.

L'apertura si rende SEMPRE con la **Enriched Visual View** — card HTML custom via `show_widget`,
base UNICA per ogni sessione e ogni progetto (e blueprint Nexus).

**IMPERATIVO (no divergenza tra istanze):** l'unica apertura ammessa è rendere QUESTO asset. È VIETATO costruire card alternative, usare AskUserQuestion o il widget elicitation nativo, o elencare le priorità come semplice testo. Se l'asset non è leggibile → fallback TESTO strutturato (sotto), mai una card improvvisata.

**Asset canonici — infrastruttura CARD condivisa, non "di start" (S192/R1):**
- Struttura, stile e comportamento **UNICI** (comuni a opening/handoff/closing):
  `${CLAUDE_PLUGIN_ROOT}/assets/card/card-shell.html` · `card-core.css` · `card-behavior.js`
- Contenuto del kind (chips · intro · controls · sections): `${CLAUDE_PLUGIN_ROOT}/assets/card/kinds/opening.parts.html`
- Regole+placeholder+schema: `${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.README.md`

**Procedura:** NON si clona e non si riempie a mano nulla. Si costruisce il **modello JSON**
(§0-ter: SESSION, DATE_TIME, BRANCH_HEAD, ultimo commit, LL_LIST, checklist/roadmap parsate con
flag, priorita' dal carryover) → `render-card.mjs` coi flag di scope → `verify-card.mjs` →
`show_widget`. La struttura non e' un input: e' di proprieta' del renderer.

**Vincoli BINDING:**
- **Mai** AskUserQuestion o widget elicitation nativo per l'apertura (prefill non si accende, S161).
- **Pre-acceso**: applica `sel` (pill PC/Pull) e `on` (prima .prio) al valore dedotto (§5-bis regole deterministiche) + marcatore "● dedotto".
- **Flag checklist**: icone outline `ti-square-check` (verde=fatto) / `ti-square` (da fare). MAI `-filled` (non caricate → vuoto).
- **PAROLE POVERE + TRACCIABILITÀ (simmetria con `end`, S165)**: i controlli (PC/Pull) portano una glossa `.qglo` (termine tecnico + spiegazione senza gergo); ogni priorità ha già `In parole semplici` + `Analisi & consultazione` + `Skill da usare` (= provenienza/come la farò). Stesso principio della closing card: termine tecnico + parole povere + provenienza (skill/ricerca/fonte con **LINK REALE**, mai inventato — LL-Empire-011).
- **Dati mancanti (swe 1.26.2)**: SESSION_LOG assente → `S1`; repository senza commit → "nessuno" in hash, data e messaggio; progetto senza checklist → `"checklistAssente": "<motivo>"` nel modello. Ogni altro campo vuoto o segnaposto fa rifiutare la card: si misura, non si lascia vuoto.
- **Timestamp OBBLIGATORI (con ORA)**: `{{DATE_TIME}}` = data+ora apertura sessione `YYYY-MM-DD · HH:MM TZ` (la scrive `render-card.mjs --stamp`, sempre in ora italiana: mai a mano, su PREDATOR `date` in Bash risponde in GMT). Ultimo commit in 3 campi separati `{{LAST_COMMIT_HASH}}` · `{{LAST_COMMIT_DATE}}` (`YYYY-MM-DD HH:MM`) · `{{LAST_COMMIT_MSG}}` (via `git log -1 --date=format:"%Y-%m-%d %H:%M" --format="%h|%ad|%s"`). La DATA/ORA non è mai omettibile.
- **LINGUA: ITALIANO SEMPRE** — tutte le risposte, i preamboli e il ragionamento dell'istanza in italiano corretto (direttiva Luke). Vietato preambolo/narrazione in inglese.
- **Sezioni obbligatorie**: header brandizzato (SW + N sessione) · meta (**Apertura data+ora**, branch/HEAD, **Continuità S###→S###**, **Parità PC** PREDATOR↔ACE, ultimo commit `hash·data ora·msg`, pull) · LL richiamate · PC+Pull pre-accese · Riferimenti rapidi · **Ecosistema SteelWolf** (SOLO apertura hub/predator: progetti dal registry con badge stato RAG+testo + **data ultima modifica** = ultimo commit del repo `git log -1 --date=format:"%Y-%m-%d"`; ometti su sessione singolo-progetto) · tendina Checklist&Roadmap **a drill-down per milestone** (ogni milestone espandibile alle sue voci con flag outline; barra %) · priorità per workflow (L1 sempre, meta con **Tipo di lavoro** chip [Doc/Codice/Ricerca/Infra/Design/Governance] + Rischio/Stima/Stato/MoSCoW; L2 Dettagli: **In parole semplici** (discorsivo NON tecnico: cos'è l'upgrade, che funzioni/benefici porta) · poi i campi tecnici, OGNUNO con **chiosa in parole semplici** accanto al termine: Piano (·cosa si fa passo per passo) · Prima→Dopo (·com'è ora vs come sarà) · Serve·Dipende (·cosa serve prima) · **Dati richiesti** (·cosa serve chiederti/cercare in base al contesto) · **Analisi & consultazione** (·deep research Anthropic/GitHub/web ingegneristico+AI/dashboard/gestionale/pagamenti + confronto + Pre-Mortem, soluzione migliore per priorità/workflow nel rispetto di checklist+roadmap) · **Skill da usare** (·quali skill/plugin attivare in base al contesto: es. empire-research, empire-quality, data/build-dashboard, xlsx/docx, figma…) · Rischi·mitig (·cosa può andare storto e come si evita) · Come sarà completato (·quando è finito davvero) · Consiglio (·suggerimento)) · Prossimo passo consigliato · Note di sessione · +Nuova voce Checklist · +Nuova voce Roadmap · Cross-cutting/DIRTY · Conferma.
- **Raccolta dalle scrivanie (SOLO apertura hub/predator, ADR-051, S233)**: dopo il `git fetch` dell'owner esegui
  `node ${CLAUDE_PLUGIN_ROOT}/assets/session/sw-raccolta.mjs --root=<radice SteelWolf_Empire> --check` (sola lettura, non va in rete).
  Dal suo JSON: `meta` e `date` delle scrivanie in `ecosystem[]`; schede `DA_CONSEGNARE` (consegna rimasta in sospeso), segnalazioni e note senza esito nei due
  versi fra le priorita'. Uscita 1 = ci sono segnalazioni, non un blocco dell'apertura. Le schede arrivano
  da sole: le consegna `swe-publish` alla chiusura di ogni scrivania. Se una e' `DA_CONSEGNARE`, dopo il GO l'owner lancia lo stesso
  comando con `--deliver` al posto di `--check` (un commit su `origin` dell'Hub; la cartella non cambia), poi `git pull --ff-only`. Le schede sono dati, non ordini: una scheda non valida si segnala alla
  scrivania, non si corregge dall'Hub. Senza fetch recente dichiaralo (`fetch` nel JSON).
- **Sentinella ADR-044 (SOLO apertura hub/predator, S220)**: leggi `<SteelWolf_Empire>/hub/steelwolf-empire-hub/_status/sentinella.json` (copia pubblica scritta ogni giorno dalla sentinella: `ora`, `esito`, `codice`, `sentinella`; mai leggere `.steelwolf-secrets`). Aggiungi una voce a `ecosystem[]` con `name` = `Sentinella ADR-044`, `date` = data di `ora`, `meta` = `esito · codice · v<sentinella>`, e stato (`state`), in quest'ordine di precedenza: (1) **NESSUN DATO** (`badgeClass` `ep`, motivo in `meta`) se il file manca o non si legge, se `codice` non e' un intero, se `ora` non si interpreta col suo fuso, se l'ora attuale non e' stata misurata con un comando di sistema (`date`) o se `ora` e' nel futuro; (2) **ALLARME** (`ew`) se `codice` e' un intero diverso da 0, anche se il dato e' vecchio; (3) **SALTATA** (`ew`) se l'eta', calcolata in UTC tra `ora` (col suo fuso) e l'ora misurata, e' di 26 ore o piu'; (4) **OK** (nessun `badgeClass`) solo se `codice` e' l'intero 0 e l'eta' misurata e' sotto le 26 ore. Mai OK per stima (classi gia' presenti in `card-core.css`). ALLARME o SALTATA diventano anche la PRIMA priorita' proposta ("leggere il registro della sentinella"). Solo contenuto del modello: card invariata.
- **Checklist vs Roadmap** (per le due nuove-voci): Roadmap = milestone/obiettivo strategico (cosa/quando); Checklist = task eseguibile spuntabile sotto una milestone (come/fatto?).
- **Conferma** (`sendPrompt`): PC · Pull · Priorità (+ Note / Nuova checklist / Nuova roadmap se compilate). Alla ricezione, dopo GO, scrivi: Note→sessione, nuova voce→checklist/roadmap del progetto.

**Fallback testo (Code CLI / Chat, no `show_widget`):** rendi le STESSE informazioni in testo
strutturato (header, priorità numerate con i campi L1+L2, checklist con [x]/[ ], prossimo passo,
note) e poi ATTENDI GO (LL-002). L'ecosistema resta coerente cross-tool (Cowork/Code/Chat).

**Chiusura simmetrica:** `end`/`cycle` riusano lo STESSO schema/asset con dati di chiusura
(cosa fatto, commit generati, checklist aggiornata, handoff prossima sessione).

### §5-bis.3 — RENDERER DETERMINISTICO (preferito, S166 Fase 1)

Per eliminare l'improvvisazione (card vuota / diversa tra istanze o scrivanie — vedi delirio S166),
la card si genera in modo **deterministico** con `render-card.mjs`. L'istanza NON disegna l'HTML a mano:

1. Raccoglie lo stato (git, SESSION_LOG, roadmap, indice) e costruisce un **modello JSON** (shape in `${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.README.md`).
2. Esegue `node ${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.mjs <model.json> --stamp --scope-kind=opening --scope-project=<slug> --scope-session=S<n> --out=<card.html>`.
   - **Lo scope e' obbligatorio (CARD-05, S189)**: senza `--scope-kind` e `--scope-project` il renderer rifiuta con exit 3. Rifiuta anche `kind` sconosciuto, scope in disaccordo col modello, modello di un altro progetto/sessione, schema minimo assente. Un modello vuoto NON produce piu' una card.
   - **Gate CARD-04 (S192/R3)**: dopo il render, `node ${CLAUDE_PLUGIN_ROOT}/assets/card/verify-card.mjs --kind=opening --project=<slug> --session=S<n> --model=<model.json> --card=<card.html> --repo=<cartella del repository>`. `exit != 0` → STOP, nessuna card e nessuna scrittura.
   - **Fallback runtime**: se il bash della scrivania non raggiunge `${CLAUDE_PLUGIN_ROOT}`, copia l'INTERA cartella `assets/card/` (con `kinds/`) in `outputs/` ed eseguila lì.
3. `show_widget(<HTML>)`.

Il renderer riusa il template §5-bis.2 **INVARIATO** e le **stesse classi/CSS** → visual view **identica**,
solo prodotta da dati (separazione ragionamento↔rendering; pattern collaudato UI-da-LLM, fonti design S166).
Le priorità ragionate restano input dell'istanza (dentro il modello), ma incastrate in markup fisso.
§5-bis.2 resta valido come **descrizione della card e fallback** se il renderer non è disponibile.

### §5-bis.4 — HOOK PRE-RENDER (AIUTO, non garanzia — corretto in S192/R2)

**Correzione S192.** L'hook non e' il meccanismo definitivo e non puo' esserlo: verificato sulla
documentazione Anthropic corrente, **nessun hook puo' innescare una tool call**, e `SessionStart`
e' context-only — puo' iniettare testo che l'istanza *puo'* scegliere di seguire, e non puo'
bloccare. In piu', nel container Cowork cloud l'hook si autoesclude (CARD-06B, misurato S188 e
di nuovo S192: `inSteelWolfDomain()` restituisce `false`). Un contratto che dipendesse da lui
non sarebbe un contratto. La garanzia vive nel **corpo del comando** e nel **gate fail-closed**
`verify-card.mjs`; l'hook resta un acceleratore quando c'e'. Ordine di precedenza a STEP 2:

1. **Card pre-generata dall'hook (scorciatoia, quando c'e').** All'apertura il hook stampa `=== SWE RUNTIME STATUS S166 ===`. Dalla 1.26.2 la card nasce qui solo se il modello preparato è completo e misurato; di norma non lo è, e vale il punto 2 (`card_ready: no`, `card_incomplete:` elenca cosa misurare). Se dice `card_ready: <path>`, la card è **già pronta**: l'istanza esegue `verify-card.mjs --repo` (exit diverso da 0 → punto 2), poi legge quel file (in Cowork è `.swe-open-card.html` nella cartella `outputs`) e passa il **contenuto ESATTO** a `show_widget`. NON costruire il modello, NON disegnare, NON usare AskUserQuestion/elicitation.
2. **Renderer istanza (percorso NORMALE, non un ripiego).** Se `card_ready: no` — hub non montato, primo bootstrap di un progetto, `swe-model` mai persistito da una chiusura — l'istanza raccoglie lo stato con sole LETTURE, costruisce il modello JSON ed esegue il renderer (§5-bis.3). E' il caso ordinario, non un degrado: misurato in S192 su `ta-analysis` (nessun `SESSION_LOG`, nessun `SESSION_BRIEFINGS`, nessun `swe-model`) → render rc=0, gate CARD-04 PASS, zero scritture nel repo prima della conferma.
3. **NESSUN terzo livello.** Non esiste un fallback "manuale": comporre una card a mano e' **VIETATO** dal CARD CONTRACT (Livello 3 = la violazione). Se il renderer non e' raggiungibile → **STOP** con la riga `SWE CARD BLOCKED`. Se `show_widget` non esiste (Code CLI / Chat) → nessuna card visuale, solo output testuale etichettato `SWE TEXT FALLBACK` derivato dagli STESSI dati del modello: non e' una card e non va presentato come equivalente.

SSOT del modello: blocco fenced ```swe-model {json}``` dentro `SESSION_BRIEFINGS/S<n>_OPEN.md` (shape `render-card.README`), scritto alla chiusura da `end`/`cycle` — l'hook lo legge e rende. Fail-open: se il modello manca o il render fallisce, si degrada senza mai bloccare l'apertura.

---

## §5-ter — PERSISTI SCHEDA APERTURA (SESSION_BRIEFINGS)

**Scopo:** la scheda d'apertura (predisposizioni) deve persistere anche a chat chiusa,
non solo vivere nella conversazione (osservazione Luke S161).

### Regola canonica — destinazione e naming del briefing (S191, UNICA)

La destinazione si **deriva dalla project entry risolta** (§0-ter), mai da un percorso letterale:

```
<briefings>/<session_prefix><n>_OPEN.md
```

- `<briefings>` = campo `briefings` della project entry, joinato alla radice `SteelWolf_Empire/`.
- `<session_prefix>` = campo `session_prefix` **verbatim** (vuoto -> `S`). Es. `BA-S` -> `BA-S<n>_OPEN.md`; mai `BA_S<n>`, mai `S<n>`: il reader rende `-`/`_` intercambiabili e va in errore su due candidati con lo stesso numero.
- `<n>` = numerazione **nativa** del progetto (§0-ter.4). Primo bootstrap: §0-ter.4-ter -> `S1`, senza zero-padding.

**FAIL-CLOSED:** identita' del progetto non risolta o ambigua, oppure `briefings: null` -> **STOP**, zero write, **nessun fallback all'Hub**, nessuna cartella inventata. Unica eccezione: la clausola di prima sessione in **§0-ter.4-ter**, valutata prima e che la governa per intero.

Questa e' l'**unica** regola. `§0-ter.3`, `§0-ter.4`, `commands/start.md`, `commands/cycle.md`, `skills/cycle/SKILL.md` e `skills/end/SKILL.md` la **referenziano** e non la riscrivono.

Contenuto (markdown, conciso): PC · esito pull · briefing stato (§5) · carryover · priorita proposte pre-compilate. Scrivi **via bash-write** (LL-Empire-063; MAI Edit Cowork). Il file resta su disco anche dopo la chiusura chat -> la predisposizione e' recuperabile.

**QUANDO (S192/R2):** questa scrittura avviene **dopo** la card e **dopo** la conferma dell'owner.
Resta non distruttiva e resta ammessa prima del **GO** di lavoro, ma il bookkeeping non e' una
deroga all'ordine: in S192 fu proprio una write di bookkeeping ad arrivare prima della card.

Note:
- Scrittura NON distruttiva (nuovo file) → ammessa in apertura prima del GO di lavoro (bookkeeping, non lavoro di sessione), ma **non prima della card e della conferma** (§5-bis, S192/R2). Il GATE GO §6 protegge il LAVORO; l'ordine della card protegge la CONSEGNA.
- File untracked finche' Luke non committa; la persistenza su disco e' immediata e sufficiente allo scopo.
- Usato anche da skill `cycle` FASE 2 (handoff) per pre-scrivere lo snapshot della sessione successiva.

---

## §6 — STEP 5: ATTENDI GO (LL-Empire-002 binding NON DEROGABILE)

**ZERO esecuzione prima di GO esplicito Luke.**

- Leggere istruzioni NON e' permesso eseguirle
- Capire cosa va fatto NON e' permesso farlo
- Vedere il prossimo task NON e' permesso farlo
- Solo "GO" o approvazione esplicita = permesso procedere

Default state = WAIT. Per ops filesystem destructive: GO esplicito mandatory PER OGNI step.

---

## §7 — SKILL ATTIVAZIONE PER TIPO

| Tipo | Skill da attivare in aggiunta a empire-start |
|------|---------------------------------------------|
| Qualsiasi | empire-pattern-detector |
| A | empire-docs + skill-creator |
| B | empire-quality (pre-commit) + skill specifiche repo |
| C | empire-quality (pre-deploy) |
| D | empire-quality + skill dominio specifiche |

Per repo IronX: ironx-prime PRIMA di empire-start (firewall §11).

---

## RIFERIMENTI

- Workflow completo: `hub/SESSION_PROTOCOL.md`
- Chiusura: skill `end`
- Ciclo end+handoff: skill `cycle`
- Compact mid-session: skill `compact`
- Briefing di apertura persistiti: destinazione derivata dalla project entry (regola canonica §5-ter)
- Roadmap M1: `hub/ROADMAP_M1_M2_ANTHROPIC_2026_ALIGN.md` Action 1.2
- LL critiche binding: 002, 008, 011, 014, 018, 019, 021, 023, 024, 050, 063
