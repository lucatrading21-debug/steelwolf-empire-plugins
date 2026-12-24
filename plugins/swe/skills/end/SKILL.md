---
description: "Chiusura sessione Empire SteelWolf protocollo D6. Step 0 chiusura interattiva con Enriched Visual View (card HTML custom via show_widget in Cowork / testo strutturato in CLI) raccoglie i dati D6 in un colpo. Poi update SESSION_LOG (5 righe + DIRTY + Timestamp) + LESSONS_LEARNED se nuove LL emerse + EMPIRE_DASHBOARD se status cambiato + commit FEAT/FIX/DOCS atomic (LL-Empire-018, no git add -A). GATE binding: git status DEVE essere clean su CMD Windows prima di dichiarare sessione chiusa (LL-Empire-024). NO push automatico (delegato Luke V1 parity verify). Trigger: /swe:end."
allowed-tools: Read Edit Write Bash Grep
---

> **Thread di progetto con coordinatore (swe 1.25.3):** la card si mostra con `mcp__hearthbot__post_widget` (widget "show_widget"), non con `show_widget` (anche in Remote Control, dove `show_widget` c'e' ma l'owner non vede nulla); il thread non scrive note di sessione in chat, al coordinatore solo l'esito breve (regola nel contratto dei comandi).

> **Card v2 (swe 1.27.0, S235):** se la voce del progetto nell'index ha `card_page`, la card e' la pagina privata: vale la sezione CARD V2 del comando, e le parti di questa skill su `render-card`, `verify-card` e `show_widget` descrivono la riserva.

> Copyright © 2026 Luke SteelWolf — All Rights Reserved. See LICENSE.

# EMPIRE END v1.2

Chiusura sessione Empire — protocollo D6. Massimo 7 righe output finale.

> Creata 2026-04-26 in `hub/steelwolf-empire-hub/.claude/skills/`. Split da empire-session §4 (deprecato).
> v1.1 (S160): aggiunta §0-bis chiusura interattiva simmetrica all'apertura `/swe:start`.
> v1.3 (S166 Passo 4): CARD FREEZE (closing-card INVARIATA) + il modello card lo scrive `cycle` §3-bis.
> v1.5 (S211, D13 Empire-wide, ADR-037): §2/§3 pubblicazione per OGNI progetto col publisher unico nel plugin (`assets/session/swe-publish.ps1`, slug dall'index, ricevuta committata in un secondo push, D-S210-1).
> v1.4 (S209, D13): §1.1 rotazione del log in chiusura (sostituisce la CI) + §1.2 GATE `session-gate --mode=close` fail-closed + §2/§3 pubblicazione Hub con manifest e `swe-publish.ps1 -Kind close`.
> v1.2 (S165): §0-bis.2 Enriched Visual View di CHIUSURA base ufficiale (asset `closing-card.template.html`, gemella dell'opening) — sostituisce il widget elicitation nativo; + §0-lang lingua italiana binding.
> Binding: LL-Empire-002 (GO), LL-Empire-018 (atomic commit), LL-Empire-019 (V1 parity), LL-Empire-021 (mai checkout --ours/--theirs su append-only), LL-Empire-024 (sandbox stale → CMD Windows autoritativo), LL-Empire-050 (session boundary), LL-Empire-063 (bash-write hub).

---

## §0-lang — LINGUA (binding Luke)

**Italiano SEMPRE**: risposte, preamboli e ragionamento in italiano corretto. Nessuna narrazione in inglese in nessuna fase.

---

## §0-bis — STEP 0: CHIUSURA INTERATTIVA (raccolta dati D6)

> **Prima della card: §0-quinquies** (guardia della scrivania, `desk-snapshot --check`).

Simmetrica all'apertura interattiva di `/swe:start` (§5-bis). **Prima di scrivere qualsiasi file**, raccogli in un colpo solo i dati della entry D6:

- **PC attivo**: PREDATOR / ACE.
- **Tipo sessione** (tabella canonica §1): A=architettura/governance/ricerca · B=sviluppo/docs/fix · C=operations · D=analisi · E=closure post-recovery · K=TIER/handoff cross-PC. (Se `/swe:end $1` passa un tipo, pre-selezionalo.)
- **Obiettivo** della sessione + **Completato** (con commit/hash reali dove disponibili).
- **Scoperto** (candidati-LL / pattern, distinto dalle LL formali) + **Blocco attivo** (D6).
- **Commit generati** in sessione (hash · tipo · messaggio) — push delegato Luke.
- **Checklist aggiornata**: voci spuntate nella sessione (drill-down per milestone).
- **DIRTY** da propagare (D7)? Cosa resta pending Luke-side.
- Nuove **LL** emerse da formalizzare? (indice + body LESSONS_LEARNED).
- **Prossimo passo** / carryover per la sessione successiva (handoff S<n+1>).
- **Durata** sessione (indicativa) + **file toccati** (conteggio da `git diff --stat`/status dei repo interessati).
- **Backup V6** pre-destructive necessario (prossima sessione filesystem-destructive)? · **Memory snapshot** ADR-005 (closure critica)? · **Aggiorna EMPIRE_DASHBOARD** (status cambiato)?

Il rendering è la **Enriched Visual View di chiusura** (§0-bis.2). I valori raccolti alimentano direttamente §1 (SESSION_LOG/LESSONS/DASHBOARD) e §5 (backup). Non duplicare qui i contenuti: si compilano a runtime dalle risposte. Conferma con Luke prima di scrivere (LL-Empire-002).

### §0-bis.2 — ENRICHED VISUAL VIEW · CHIUSURA (base ufficiale, BINDING S165)

**CARD FREEZE (S166, direttiva Luke — BINDING):** questa Enriched Visual View nella versione ricca collaudata in S166 è lo standard **INVARIABILE** per hub e OGNI progetto SteelWolf. Vietato impoverirla, semplificarla, improvvisarla o cambiarne stile/struttura. Riempirla SEMPRE completa coi dati reali del progetto.

La chiusura interattiva si rende SEMPRE con la **Enriched Visual View** — card HTML custom via `show_widget`, gemella della card d'apertura (`start` §5-bis.2). È lo STESSO schema con dati di CHIUSURA (cosa fatto, commit generati, checklist aggiornata, DIRTY, nuove LL, handoff prossima sessione).

**IMPERATIVO (no divergenza tra istanze):** l'unica chiusura interattiva ammessa è rendere QUESTO asset. È VIETATO costruire card alternative, usare AskUserQuestion o il widget elicitation nativo, o elencare i dati D6 come semplice testo (in Cowork). Se l'asset non è leggibile → fallback TESTO strutturato (sotto), mai una card improvvisata.

**Asset canonici — infrastruttura CARD condivisa, non "di end" (S192/R1):**
- Struttura, stile e comportamento **UNICI** (comuni a opening/handoff/closing):
  `${CLAUDE_PLUGIN_ROOT}/assets/card/card-shell.html` · `card-core.css` · `card-behavior.js`
- Contenuto del kind (chips · intro · controls · sections): `${CLAUDE_PLUGIN_ROOT}/assets/card/kinds/closing.parts.html`
- Regole+placeholder+schema: `${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.README.md`

Non si clona e non si riempie a mano nulla: la struttura non e' un input, e' di proprieta' del renderer.

**Procedura (renderer deterministico, S167 Passo 6 — come l'apertura):**
1. **Costruisci il modello JSON** di chiusura (`kind:"closing"` + `scalars` coi campi §0-ter: SESSION · DATE_TIME · BRANCH_HEAD · LAST_COMMIT_* · OBIETTIVO · SCOPERTO · BLOCCO · DIRTY · NEW_LL · NEXT_STEP · CK_*; array `done[]` `{title,plain,used,fixed}`; array `commits[]` `{hash,type,msg}`; `checklist[]` a milestone; `sessionLogPreview`; pill `pc`/`tipo`/`backup`/`snap`/`dash`). Shape completo in `${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.README.md`.
2. **Esegui il renderer coi flag di scope (CARD-05)**: `node ${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.mjs <model.json> --stamp --scope-kind=closing --scope-project=<slug> --scope-session=S<n> --out=<card.html>` → HTML deterministico (template+CSS+classi FISSI → CARD FREEZE garantito meccanicamente, non "a memoria").
3. **Gate `verify-card.mjs`** (§0-quater): solo con exit 0, **`show_widget`** con quell'HTML. **NON** clonare/riempire il template a mano (vecchia procedura S165 → soggetta a card povere/improvvisate/dimenticate).

**STEP OBBLIGATORIO — NON SALTABILE (gate anti-dimenticanza, S167):** rendi la Enriched Visual View **PRIMA** di qualsiasi recap testuale di chiusura. Se non hai ancora eseguito renderer→`show_widget`, **NON procedere** al testo né a §1. In Cowork la card è il PRIMO output della chiusura; il fallback testo vale SOLO su Code CLI/Chat (no `show_widget`).

**Vincoli BINDING (speculari a start §5-bis.2):**
- **Mai** AskUserQuestion o widget elicitation nativo per la chiusura (prefill non si accende, S161).
- **Pre-acceso**: applica `sel` a PC (ultima entry SESSION_LOG), Tipo sessione (dedotto dal lavoro svolto) e Backup V6 (default `No`; `Sì` solo se la prossima è filesystem-destructive) + marcatore "● dedotto".
- **Flag checklist**: icone outline `ti-square-check` (verde=fatto) / `ti-square` (da fare). MAI `-filled`. Voci spuntate NELLA sessione: classe `.new`.
- **TRACCIABILITÀ (binding S165)**: ogni voce **Cosa fatto** e i toggle/campi portano 3 livelli — (1) **termine tecnico**, (2) **in parole povere** (senza gergo), (3) **provenienza**: cosa ho usato (skill / ricerca / fonte web con **LINK REALE**, mai inventato — LL-Empire-011; se nessuna fonte esterna → "asset interno, nessuna fonte esterna") + **problemi trovati e risolti** (+rif LL/commit). Toggle e campi D6 hanno la glossa in parole povere; ogni voce `Cosa fatto` è un `.dit` con `<details>` a 3 sezioni.
- **EVR (ADR-045, L9.32 S220)**: per ogni lavoro di classe C2/C3 chiuso nella sessione, una voce di `done[]` con `title` = `EVR <lavoro>: <GO|GO CON CONDIZIONI|NO-GO>` e `plain` = `punteggio minimo D<n> <voto>/10 · criticita' aperte <n> (id OPEN_ITEMS) · scheda <percorso EVR nel repo>`. Lavoro C2/C3 chiuso senza EVR: la voce si scrive lo stesso con `title` `EVR <lavoro>: NO-GO (EVR mancante)` e `plain` = `EVR non compilato · debito <id OPEN_ITEMS> · sessione bersaglio S<n>`. Solo contenuto del modello: struttura della card invariata (CARD FREEZE). Standard: Hub `standards/EMPIRE_VERIFICATION_REPORT.md`.
- **Timestamp OBBLIGATORI (con ORA)**: `{{DATE_TIME}}` = data+ora chiusura `YYYY-MM-DD · HH:MM TZ` (la scrive `render-card.mjs --stamp`, sempre in ora italiana: mai a mano). Ultimo commit in 3 campi separati (`git log -1 --date=format:"%Y-%m-%d %H:%M" --format="%h|%ad|%s"`).
- **Dati mancanti (swe 1.26.2)**: nessun commit in sessione → `commits: []`; repository senza commit → "nessuno"; progetto senza checklist → `"checklistAssente": "<motivo>"`; nessuna LL nuova → "nessuna". `NEXT_SESSION` = designatore intero (`S7`). Ogni altro campo vuoto o segnaposto fa rifiutare la card.
- **LINGUA: ITALIANO SEMPRE**.
- **Sezioni obbligatorie**: header (SW + N sessione + "chiusura") · meta (data+ora chiusura, branch/HEAD, **Handoff S###→S###**, **Parità PC**, ultimo commit `hash·data ora·msg`, **Durata · File toccati**) · LL richiamate · PC + Tipo + Backup V6 + **Memory snapshot (ADR-005)** + **Aggiorna EMPIRE_DASHBOARD** (pill pre-accese) · Riferimenti rapidi · **Sintesi D6** (Obiettivo · Scoperto/candidati-LL · Blocco attivo) · **Cosa fatto** (voci + hash) · **Commit generati** (hash·tipo·msg, push delegato Luke) · **Checklist aggiornata** drill-down per milestone (voci `.new` per le spunte di sessione, barra %) · **DIRTY** (D7) · **Nuove LL** · **Anteprima entry SESSION_LOG (D6)** (pre WYSIWYG del testo che verrà scritto, approva prima) · **GATE git clean** (LL-024) · **Prossimo passo / handoff S(n+1)** · Note di chiusura · +Nuova voce Checklist · +Nuova voce Roadmap · Cross-cutting · Conferma.
- **Conferma** (`sendPrompt`): PC · Tipo · Backup V6 · Memory snapshot · Dashboard (+ Note / Nuova checklist / Nuova roadmap se compilate). Alla ricezione, dopo conferma Luke, procedi a §1 (scrittura file) e §2-§6.

**Fallback testo (Code CLI / Chat, no `show_widget`):** rendi le STESSE informazioni in testo
strutturato (header sessione/PC/Tipo/data-ora/commit, Cosa fatto con hash, Commit generati,
Checklist con [x]/[ ] e nuove spunte, DIRTY, Nuove LL, prossimo passo/handoff) e poi attendi
conferma D6 + GATE git clean (LL-002/024). L'esperienza resta coerente cross-tool.

---

## §0-ter — RISOLUZIONE PROGETTO (session-governance per-progetto, S163)

`/swe:end <progetto>` risolve via `hub/steelwolf-empire-hub/_status/_PROJECTS_INDEX.yaml` (stesso resolver di `start` §0-ter):
- **Con `$1 = <slug>`** -> usa `session_log`/`roadmap`/`session_prefix` del progetto. Senza argomento -> `default` (`predator`/hub).
- **§1 SESSION_LOG** si scrive nel `session_log` DEL PROGETTO (es. `steelwolf-trading-journal/docs/SESSION_LOG.md`, entry `JOURNAL-Sn`), NON nella catena hub.
- **§1-bis BLOCCO STATO NUMERAZIONE (obbligatorio in chiusura).** In testa al `session_log` del progetto esiste **UN SOLO** blocco delimitato, che la chiusura **aggiorna** e non duplica mai (un secondo blocco rompe il lettore: `BLOCK_DUPLICATED`):
  ```
  <!-- STATO NUMERAZIONE - aggiornato <data reale> -->
  ULTIMO NUMERO OCCUPATO : <designatore nativo>
  ULTIMA SESSIONE CHIUSA : <designatore nativo>
  PROSSIMO NUMERO LIBERO : <designatore nativo>
  ```
  **Transizioni esatte** — `C` = sessione che si sta chiudendo:

  | caso | ULTIMO OCCUPATO | ULTIMA CHIUSA | PROSSIMO LIBERO | hold |
  |---|---|---|---|---|
  | **chiusura normale** | `C` | `C` | `C+1` | nessuno |
  | **interruzione** (C non chiusa) | `C` | la precedente realmente chiusa | `C+1` | `SOSPESO` su PROSSIMO |

  `SOSPESO` qualifica **il numero successivo**: dichiara che non e' apribile senza decisione owner.
  **Nessun marcatore `ATTIVA` in questo blocco**: il blocco lo scrive la CHIUSURA, e una sessione
  attiva non e' chiusa. Lo stato "attiva" e' la **prenotazione** — il briefing
  `<designatore>_OPEN.md` — che il gate legge da solo (`SESSION_ALREADY_BOOKED`). Mai inventarlo.

- **§1-ter MIGRAZIONE DELLA POLICY (due repository, un solo atto deliberato).** Scrivere il blocco
  rende il progetto migrabile, **ma non cambia la sua policy**: il blocco vive nel registro del
  progetto, `session_gate` vive in `hub/steelwolf-empire-hub/_status/_PROJECTS_INDEX.yaml`. La
  chiusura quindi **non modifica l'index**: produce un **candidato D7-policy** con PRE/POST, hash e
  diff della sola riga `session_gate` del progetto, e lo consegna all'owner con i comandi Hub.
  Transizioni ammesse: `hold-migration -> enforce` (blocco ora presente) · `bootstrap -> enforce`
  (registro ora creato, con blocco). Nessuna transizione verso valori piu' permissivi, mai
  automatica. Finche' l'owner non applica e **pubblica** il delta sull'Hub, il progetto conserva la
  policy precedente: la chiusura lo dichiara esplicitamente nella consegna.
- **Scheda di stato (ADR-051, swe 1.26.0).** L'interruttore e' il file, non una scelta dell'istanza:
  - **`<repo>/_session/status.yaml` esiste** -> la scrivania sovrascrive QUELLA e non scrive nulla nell'Hub. Campi obbligatori `project`, `desk`, `last_session`, `date`, `status` (green/yellow/red), `next` (cita la sessione successiva), `done` (almeno una cosa fatta in questa sessione, in parole semplici: e' cio' che l'Hub mostra); facoltativi `pending`, `blockers`, `notes`. Niente `branch` ne' `head` (li certifica la ricevuta), niente `---`, tetto 8 KB. La scheda va nel manifest di chiusura: senza, il publisher si ferma. Dopo la ricevuta il publisher la **consegna all'Hub da solo** (un commit su `origin` dell'Hub che tocca solo quella scheda). Se stampa `CONSEGNA IN SOSPESO` la chiusura e' valida lo stesso: l'owner ripete il comando mostrato, non si rifa' la chiusura. L'istanza non lancia mai `--deliver`.
  - **non esiste** -> vale la regola precedente, qui sotto (scheda nell'Hub, ADR-029). Non creare il file di propria iniziativa: la conversione e' un lotto a parte, con GO.
  - **`predator`** (repository = Hub) resta sempre su `_status/predator.yaml`: `_session/status.yaml` nell'Hub e' uno STOP.
- **Esiti delle note (ADR-051).** Nelle scrivanie convertite, chi riceve una nota ne scrive l'esito a casa propria, in `<repo>/_session/ESITI_NOTE.md`: una riga in fondo, `| data | nota | stato | commit | testo |`, stato fra `applicata`, `superata`, `respinta`, `in corso`; vale l'ultima riga di quella nota. Mai in `SESSION_BRIEFINGS/`: li' il file ferma il gate di apertura. Vale anche per l'Hub. Gli Esito gia' scritti dentro le note restano validi.
- **Roll-up ADR-029 (scrivanie non convertite)**: sovrascrivi `hub/_status/<slug>.yaml` (one-file-per-desk) -> `empire_rollup.py` -> `EMPIRE_STATE.md`. E' il canale con cui il lavoro di progetto risale all'hub SENZA scrivere la catena hub.
  **Scrivania con la guardia (swe 1.25.3, S230):** se la scrittura e' bloccata (`blockWritesOutsideWorkingDirectories` o desk-guard), NON aggirarla: fermati PRIMA del gate di chiusura e consegna al coordinatore il contenuto completo dello yaml; lo scrive l'Hub. Nemmeno da shell, anche se `allow_files` di desk-guard lo consentirebbe: una scrivania non scrive nell'Hub. Il gate si lancia solo dopo che l'owner conferma che l'Hub ha scritto `_status` ("_status fatto"; EMPIRE_OPEN_ITEMS L11.83).
- **GUARD dominio ESTERNO**: `swe_writes: false` (repo:null: `nexus`/`workdash`) -> rifiuta, rimanda al suo strumento. (`bot-alliance` da S166 e' SteelWolf `swe_writes:true`, catena `BA-S`.)
- **COERENZA SCRIVANIA↔PROGETTO (S166 · riscritta S189)**: la chiusura deve combaciare con la scrivania corrente (basename radice mount -> `desk_mount`). Scrivania-progetto X + chiudi Y -> **RIFIUTA**. **INVARIANTE (owner directive S189, ADR-027 §4):** ogni progetto SteelWolf possiede la propria scrivania e la propria catena di sessioni. Una scrivania puo' aprire, ciclare e chiudere ESCLUSIVAMENTE sessioni del progetto che rappresenta. **L'Hub NON e' un lanciatore.** L'Hub chiude SOLO `predator`. **Identita' del progetto FAIL-CLOSED**: se non si stabilisce, o due segnali si contraddicono -> STOP, nessuna chiusura e nessuna scrittura cross-project. Deterministico su CLI (hook exit 2), prosa in Cowork (CARD-06B). Vedi `start` §0-ter.5-6.
- **Bootstrap on-demand** (`bootstrap: on-demand`, es. `ta-*`): se il `session_log` del progetto non esiste ancora, la chiusura lo **crea** (bash-write, LL-063) con la prima entry `S1`. SESSION_LOG mancante = prima sessione, non errore.
- Il **tipo sessione** resta raccolto interattivamente (§0-bis); `$1` e' il progetto.

---

## §0-quater — GATE CARD-04 (S189, FAIL-CLOSED, NON SALTABILE)

**Nessuna scrittura di chiusura prima che questo gate dia PASS.** Vale per `SESSION_LOG`,
`LESSONS_LEARNED`, dashboard, briefing successivo, stato CLOSED, memory snapshot e commit.

Perche' esiste: `closing-card-guard.js` e' solo un promemoria che esce 0, e nell'ambiente cloud non
stampa nulla (si autoesclude, CARD-06B). **S188 e' arrivata a CLOSED senza closing card.** Un cartello
non e' un cancello.

Sequenza obbligatoria:

1. Costruisci il modello di chiusura e **dichiara lo scope dentro il modello**:
   `"scope": {"kind": "closing", "project": "<slug>", "session": "S<n>"}`.
   Senza, il gate rifiuta: il progetto non compare nell'HTML, quindi una card non dichiarata non e'
   attribuibile e il confronto col ri-render non se ne accorgerebbe (misurato S189).
2. Rendi la card **con i flag di scope** (CARD-05, obbligatori):
   `node ${CLAUDE_PLUGIN_ROOT}/assets/card/render-card.mjs <model.json> --stamp --scope-kind=closing --scope-project=<slug> --scope-session=S<n> --out=<card.html>`
3. **Esegui il gate e incolla l'esito**, PRIMA di mostrare la card:
   `node ${CLAUDE_PLUGIN_ROOT}/assets/card/verify-card.mjs --project=<slug> --session=S<n> --kind=closing --model=<model.json> --card=<card.html> --repo=<cartella del repository>`
4. Solo con exit 0 mostra la card con `show_widget`.

Il verificatore controlla: card **completa** (1.26.2: nessun campo vuoto o segnaposto, ora italiana, ramo e commit uguali a git) · scope presente e coerente · sessione del modello == sessione chiusa ·
progetto dichiarato == progetto chiuso · il renderer **accetta** il modello con quello scope ·
il ri-render coincide **byte per byte** con la card su disco · la card contiene la sessione.

- **exit 0** -> scrive il token `.swe-card-ok.<kind>.<project>.<session>` accanto alla card. Si procede.
- **exit != 0** -> **STOP**. Si corregge il **modello** e si rirende. **Mai** l'HTML gia' reso: e' il
  difetto misurato in S188 (card renderizzata e poi modificata a mano prima della visualizzazione).

Per `cycle` il gate si esegue **due volte**: una per la closing card (`--kind=closing`) e una per la
handoff card (`--kind=handoff`), prima di scrivere il briefing della sessione successiva (destinazione e naming: **regola canonica UNICA in skill `start` §5-ter**).

---

## §0-quinquies — GUARDIA DELLA SCRIVANIA (swe 1.25.3, S230; dalla 1.26.1 avvisa, non ferma: S233)

Se nella scrivania esiste `.claude/hooks/desk-snapshot.mjs`, prima della card di chiusura il thread lancia
`node .claude/hooks/desk-snapshot.mjs --check` (comando esatto, nient'altro: desk-guard consente solo questo) e riporta
l'esito. L'owner puo' lavorare nell'Hub e in altre scrivanie mentre questa e' aperta o si chiude: un repository vicino cambiato
non e' di per se' un errore. Quindi:
- **Uscita 0** = PULITO, si prosegue.
- **Uscita 1** (repository vicini cambiati) o **2** (non verificabile): **AVVISO, la chiusura prosegue.** Il campo `DIRTY` della card
  riporta "Guardia: " con l'esito e le voci `CAMBIATO` / `NON MISURATO` (oltre 5: le prime 5 e il numero totale); lo stesso testo va nella entry D6.
- **Unico STOP:** una voce `CAMBIATO` corrisponde a qualcosa che QUESTO thread ha scritto o lanciato (file, comando, script). Allora
  non e' lavoro dell'owner: il thread si ferma e dice quale comando l'ha prodotta.
La frase "la chiusura si ferma" stampata da desk-snapshot 0.2.3 (corretta nella 0.2.4) e' superata da questa regola. `--session` e `--accept` li lancia solo
l'owner e non servono per chiudere. Il file `.swe-card-ok.*` creato da
verify-card resta fuori dal manifest.

## §1 — STEP 1: UPDATE DOCUMENTAZIONE OBBLIGATORIA

### SESSION_LOG.md (formato D6)

Aggiungi entry in fondo:

```markdown
## YYYY-MM-DD | Tipo X | <Titolo>

**Obiettivo:** ...
**Completato:** <commit hash reali> ...
**Scoperto:** ...
**Blocco attivo:** ...
**Prossimo passo:** ...

DIRTY: YYYY-MM-DD - ...
Timestamp: YYYY-MM-DD sessione <env> Tipo X ~HH:MM CEST.
```

**Tipo sessione (tabella canonica condivisa con skill `start` §1):** A=architettura/skill/governance/ricerca · B=sviluppo/docs/design/fix/planning/migration · C=operations (deploy/git/security/cleanup) · D=analisi/review/audit/cross-check · E=closure post-recovery · K=TIER closure / handoff cross-PC. Classifica per **tipo di lavoro** svolto (es. S158-S160 = Tipo A build governance).

### §1.1 — Rotazione del log in chiusura (S209, D13 — S208_D13_DESIGN sez. 5)

Sostituisce il workflow CI `auto-archive-session-logs.yml` (ritirato: inerte, tagliava per data con una
politica diversa). La rotazione sta dove si aggiorna gia' il blocco. Si esegue DOPO aver scritto la entry
D6 e il blocco §1-bis, PRIMA del gate §1.2.

- **Soglia:** `wc -l <session_log>` **> 500** alla chiusura. Sotto soglia: nessuna rotazione, nulla da fare.
- **Taglio:** restano nel log vivo le **ultime 15 sessioni** (15 intestazioni `## ` di sessione, la corrente
  compresa) e tutto cio' che precede la prima entry (blocco STATO NUMERAZIONE, note al blocco, titolo, nota di
  rotazione). Le entry piu' vecchie vanno in `audit/session-log/SESSION_LOG_S<a>-S<b>.md` (designatori nativi,
  S<a> = prima entry spostata, S<b> = ultima), **byte-identiche**.
- **Il blocco STATO NUMERAZIONE resta SEMPRE nel log vivo.** Spostarlo nell'archivio fa fallire §1.2 con
  `NO_AUTHORITATIVE_SOURCE` + `CLOSE_NO_BLOCK`: e' voluto.
- **Intestazione dell'archivio** (formato S208): titolo, sorgente `SESSION_LOG.md @ <hash>`, SHA-256 del log
  prima della rotazione, righe spostate, "contenuto byte-identico all'originale", "non contiene il blocco".
  Nel vivo, una nota di rotazione che punta all'archivio.
- **Prova obbligatoria:** la ricomposizione (testa del vivo + entry archiviate + resto del vivo, senza le righe
  aggiunte) deve avere lo **stesso SHA-256** del log prima della rotazione. SHA diverso = STOP, si ripristina
  il file e si chiude senza rotazione dichiarandolo. Procedura provata in S208 (`b6bc6c4`, 5e148246).
- Archivio e log vivo entrano nel manifest di chiusura (§2). Se un archivio con lo stesso nome esiste gia':
  STOP, mai sovrascrivere.

### §1.2 — GATE `session-gate --mode=close` (S209, D13 — FAIL-CLOSED, NON SALTABILE)

Causa (S206): aggiornare il blocco dipendeva dalla memoria di chi chiude. DOPO entry D6 + blocco §1-bis
(+ rotazione §1.1 se dovuta) e PRIMA di scrivere il manifest di pubblicazione:

    node ${CLAUDE_PLUGIN_ROOT}/assets/session/session-gate.mjs --mode=close --root=<radice SteelWolf_Empire> --slug=<slug> --session=<designatore della sessione che si chiude>

- **Read-only** come `check`. Passa solo se il registro appena scritto dimostra la chiusura: fonte = blocco,
  `OCCUPATO = CHIUSA = S<n>`, `PROSSIMO = S<n+1>`, briefing `S<n>_OPEN.md` presente, intestazione `## ... S<n>` nel
  log vivo, nessun blocco strutturale (sospensione inclusa).
- **Scheda di stato (S214, A1-bis, ADR-029; S233, ADR-051).** Il gate controlla anche la scheda di stato: `<repo>/_session/status.yaml`
  se esiste (con in piu' `project` = slug, `desk`, `status`, tetto 8 KB), altrimenti `_status/<slug>.yaml` accanto all'index: `last_session` = `S<n>` e `date` (YYYY-MM-DD) tra la data dell'intestazione `## <data> ... S<n>` e
  oggi. Codici: `CLOSE_STATUS_MISSING` (file assente: crealo da `_TEMPLATE.yaml`), `CLOSE_STATUS_STALE`,
  `CLOSE_STATUS_DATE`. **Ordine:** l'aggiornamento della scheda di stato (§0-ter: quella di casa se esiste, e allora **niente** scritture in `_status/` dell'Hub; altrimenti `_status/<slug>.yaml`) va fatto PRIMA di questo gate,
  e la sua pubblicazione nell'Hub resta quella di oggi (per `predator` e per la scheda di casa nello stesso manifest; per gli altri progetti
  il commit sull'Hub come prima: questa versione NON cambia chi pubblica cosa). Causa: il Journal ha chiuso S54-S56
  con il file fermo a S53.
- **`exit != 0` = la sessione NON e' dichiarabile chiusa.** Niente manifest, niente pubblicazione, niente
  "SESSIONE CHIUSA": si corregge il registro (mai il gate) e si riesegue. All'owner **tutti** i codici.
- **Ordine con `cycle`:** il gate gira nella FASE 1 (questa chiusura), PRIMA che la FASE 2 scriva
  `S<n+1>_OPEN.md`. Dopo, il gate vedrebbe `S<n+1>` gia' prenotata e fermerebbe (corretto: la prova va presa prima).
- **Interruzione** (tabella §1-bis, `SOSPESO`): il gate fallisce per costruzione (`HOLD_MARKER`,
  `CLOSE_NOT_MARKED_CLOSED`). Una sessione interrotta non e' una sessione chiusa: si dichiara l'interruzione,
  non la chiusura.
- **Plugin non ancora caricato** (bump non mergiato, LL-083): si esegue a mano dal repo plugin sul branch,
  `node plugins/swe/assets/session/session-gate.mjs ...`, e lo si dichiara nella entry.

### LESSONS_LEARNED.md (se nuove LL emerse)

- Aggiungi entry indice (riga tabella, severita': CRITICA/ALTA/MEDIA)
- Aggiungi entry body (Contesto / Pattern / Lezione / Why / How to apply / Validato / File master / Memorie correlate / Data)
- Bump Versione + Lezioni totali + Ultima modifica in footer

### EMPIRE_DASHBOARD.md (se status cambiato)

- Update header timestamp: `**YYYY-MM-DD ~HH:MM CEST — <closure scope>**`
- Update last commit hash, M0.x/TIER status, conformita' Anthropic % se M1+
- Repo table commit hash se push fatto

### Memory snapshot ADR-005 FALLBACK 2 (per closure critica)

`hub/_memory-snapshot/<YYYY-MM-DD>-<scope>.md` — garantisce recovery cross-PC anche se cloud-sync fallisce.

---

## §2 — STEP 2: COMMIT ATOMIC (LL-Empire-018 binding)

**Ogni progetto `swe_writes: true` (S209 D13; S211 D13 Empire-wide, ADR-037): la chiusura si pubblica con manifest +
publisher unico.** Solo dopo §1.2 PASS, scrivi `<repo>/_session/publish/<S>-close.files.txt` (un path relativo AL REPO per
riga, `#` = commento, nessuna wildcard; il manifest elenca anche se stesso) coi file REALI della chiusura, poi consegna
all'owner il comando di §3. Il publisher vive nel plugin (`assets/session/swe-publish.ps1`, coperto dal MANIFEST) e
risolve il progetto per slug dall'index: stagia solo il manifest, committa, integra il remoto, pusha, verifica
`ls-remote` = HEAD, scrive la ricevuta `<repo>/_session/receipts/<slug>_<S>_CLOSE.json` e la pubblica in un SECONDO
commit (D-S210-1: la ricevuta viaggia col repo, parita' dual-PC). Il blocco CMD qui sotto resta SOLO per repository
`swe_writes: false` (oggi nessuno fra quelli che swe apre).

**BINDING (S165):** al termine, `end` EMETTE AUTOMATICAMENTE il blocco commit **pronto-incolla** coi **file REALI toccati** (calcolati da `git status`/`git diff --stat`), **un blocco per ogni repo interessato** (hub e/o repo di progetto e/o plugin). NON un template generico: i path sono quelli effettivamente modificati nella sessione. Luke esegue il commit e **pusha lui** (V1 parity, §3). Il blocco va in chat come CMD copia-incolla (mai "apri il file e segui").

```cmd
cd /d %USERPROFILE%\SteelWolf_Empire\hub\steelwolf-empire-hub
git status
git add SESSION_LOG.md LESSONS_LEARNED.md EMPIRE_DASHBOARD.md _memory-snapshot\<file>
REM MAI git add -A — sempre file specifici
git commit -m "DOCS: <descrizione closure sessione YYYY-MM-DD>"
```

Convention message (D8): `FEAT` / `FIX` / `DOCS` / `REFACTOR` / `TEST` / `SECURITY` / `TIER0/1/2` / `M0.x/M1/M2`.

---

## §3 — STEP 3: PUSH DELEGATO LUKE (V1 binding)

**Comando canonico di chiusura per ogni progetto (S211, D13 Empire-wide).** L'owner, in PowerShell 5.1, da qualunque
cwd, prima `-DryRun` (LL-090), poi reale, scrivendo `PUBBLICA` alla richiesta. `-Manifest` e' SEMPRE esplicito:

```powershell
$pub = "$env:USERPROFILE\SteelWolf_Empire\plugin\steelwolf-empire-plugins\plugins\swe\assets\session\swe-publish.ps1"
& $pub -Slug <slug> -Session <S> -Kind close -Manifest _session\publish\<S>-close.files.txt -Message "DOCS(<s>): chiusura D6 - <sintesi>" -DryRun
& $pub -Slug <slug> -Session <S> -Kind close -Manifest _session\publish\<S>-close.files.txt -Message "DOCS(<s>): chiusura D6 - <sintesi>"
```

La chiusura e' pubblicata solo quando lo script stampa `PUBBLICATA ANCHE LA RICEVUTA: ls-remote = HEAD = <sha2> (certifica
la chiusura <sha1>)`. Se stampa `PARZIALE`, la chiusura e' pubblicata ma la ricevuta no: `-Kind work` con manifest = la sola
ricevuta. La ricevuta e' tracciata dal secondo commit: nessun file untracked da portare nella sessione successiva, che la
verifica con `session-gate --mode=receipt`. Il checkout del plugin sul PC e' allineato dal pull-first §2.2.
Per i repository `swe_writes: false` vale la procedura manuale qui sotto.

**Cowork NON pusha automaticamente.** Luke esegue push da CMD Windows per V1 parity verify diretta:

```cmd
git push origin <branch>
git rev-parse HEAD
git rev-parse origin/<branch>
```

Devono essere identici (LL-Empire-019). Se hub repo: verificare anche `git config --get-all remote.origin.fetch == "+refs/heads/*:refs/remotes/origin/*"`.

---

## §4 — GATE OBBLIGATORIO: working tree clean (LL-Empire-024 binding)

**Cowork NON puo' dichiarare "sessione chiusa" se `git status` non e' clean su CMD Windows.**

Verifica ultima prima di pronunciare closure. **CHIEDI A LUKE** di eseguire da CMD Windows:

```cmd
cd /d %USERPROFILE%\SteelWolf_Empire\hub\steelwolf-empire-hub
git status
```

Atteso: `nothing to commit, working tree clean`.

Se non clean su Windows-side:
- File modified → committare (Step 2) o stash con motivazione documentata
- File untracked → aggiungere a commit o `.gitignore`
- Conflict → applicare LL-Empire-021 manual merge (mai `--ours/--theirs` su append-only)

**Sandbox bash puo' vedere stale (LL-Empire-024).** Per gate finale di closure: CMD Windows e' autoritativo, sandbox NON e'. Mai dichiarare closure basandosi solo su vista sandbox.

---

## §5 — STEP 4: V6 BACKUP SE PROSSIMA SESSIONE E' DESTRUCTIVE

```cmd
powershell -File hub\steelwolf-empire-hub\scripts\empire-backup.ps1 -Tag "pre-<descrittivo>"
```

V6 binding obbligatorio prima ops irreversibili (filesystem migration, schema change, mass rename, freeze unfreeze IronX).

---

## §6 — STEP 5: CONFERMA CHIUSURA (max 7 righe)

```
SESSIONE CHIUSA — Tipo X
Obiettivo: <breve>
Completato: <commit hash> <breve>
Prossimo passo: <breve>
Working tree: ✅ clean (verificato CMD Windows)
Push delegato Luke: pending
Backup: <hash zip se applicabile>
```

---

## §7 — HANDOFF DUAL-PC (Tipo K)

Se closure e' handoff PREDATOR ↔ ACE (Tipo K; D solo se e' anche una sessione di analisi):
- Entry SESSION_LOG include "handoff <PC src> → <PC dst>" nel titolo
- Prossimo passo specifico: "Su PC <dst>: pull-first 11 repo + bootstrap drill + resume <task>"
- Memory snapshot OBBLIGATORIO (ADR-005 FALLBACK 2)
- V6 backup OBBLIGATORIO pre-handoff

---

## §8 — CICLO END+START

Per chiudere e riaprire in un colpo (nuova sessione consecutiva) usa `/swe:cycle`
(skill `cycle`): esegue questa chiusura D6 completa (incl. §0-bis.2 Enriched Visual View +
GATE git clean) e — solo a closure confermata — PREPARA l'apertura interattiva di `/swe:start`
in una CHAT NUOVA (handoff, LL-050).

---

## RIFERIMENTI

- Workflow completo: `hub/SESSION_PROTOCOL.md` §6
- Apertura: skill `start` (§5-bis.2 opening-card, schema gemello)
- Ciclo end+start: skill `cycle`
- Compact mid-session: skill `compact`
- Asset CARD (condivisi): `assets/card/` — shell · core CSS · behavior · `kinds/closing.parts.html` · `render-card.README.md`
- LL critiche binding: 002, 008, 011, 018, 019, 021, 024, 050, 063
- ADR-005 cross-PC memory strategy
