#!/usr/bin/env node
/* session-gate — ENTRYPOINT UNICO. Legge index + slug, applica la policy, esegue il gate.
 * L'istanza passa root e slug: non risolve percorsi, non sceglie la policy, non compone la decisione.
 *   --mode=check   PRE-CARD, read-only assoluto (a sessione gia aperta con prova: OPEN S<n>, S209)
 *                  briefing S<n>_OPEN.md PREPARATO dalla chiusura di S<n-1> e pubblicato con essa = non prenota (GATE-01, S217)
 *   --mode=commit  POST-CONFERMA, receipt esclusivo
 *   --mode=verify  ricontrollo del receipt (identita completa + rilettura)
 *   --mode=close   IN CHIUSURA, read-only: prova che il registro dichiara S<n> chiusa (S209, D13)
 *                  + la scheda di stato dichiara S<n>: <repo>/_session/status.yaml se esiste (S233, ADR-051), altrimenti
 *                    _status/<slug>.yaml dell'Hub (S214, A1-bis, ADR-029)
 *                  + il suo campo `next` cita S<n+1> (S215, A3 / L9.17)
 *   --mode=receipt PRE-CARD, read-only: ricevuta di pubblicazione dell'ULTIMA SESSIONE CHIUSA (S211, D13 Empire-wide)
 * exit 0 PASS · 2 STOP · 3 uso errato. (c) 2026 Luke SteelWolf. */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve as resolvePath, relative } from "node:path";
import { createHash } from "node:crypto";
import { nextSession, headingNumbers } from "./swe-next-session.mjs";
import { resolveBriefings } from "./briefings.mjs";
import { resolveProject, todayIn, EMPIRE_TZ, receiptRules, sameLocation } from "./policy.mjs";
import { statusSource, checkStatus, headingDate } from "./status-file.mjs";
const A = (k, d) => { const a = process.argv.find(v => v.startsWith("--" + k + "=")); return a ? a.slice(k.length + 3) : d; };
const sha = (s) => createHash("sha256").update(s).digest("hex");
const die = (c, l) => { console.error("SESSION GATE: STOP\n" + l.map(x => "  · " + x).join("\n")); process.exit(c); };
const mode = A("mode", "check");
if (!["check", "commit", "verify", "close", "receipt"].includes(mode)) die(3, [`--mode="${mode}": check | commit | verify | close | receipt`]);
const root = A("root"), slug = A("slug");
if (!root || !slug) die(3, ["--root e --slug sono obbligatori"]);
const P = resolveProject(root, slug, A("index", null));
if (P.error) die(2, [P.error]);
/* S226 (rinomina TA -> ST): le ricevute GIA' scritte possono portare un nome precedente dello slug (index `formerly`,
 * regole in policy.mjs). NAMES = slug attuale + nomi precedenti, minuscoli: servono a TROVARE i file e, nella regola
 * "un numero, un receipt", a contare anche i receipt col nome vecchio (piu' severo). La VALIDITA' di una ricevuta di
 * chiusura e' piu' stretta (closeOk): campo project IDENTICO al nome dichiarato nell'index (slug o nome vecchio, senza
 * ignorare maiuscole: revisione S226 P3-2), coerente col nome del file e, per un nome vecchio, sessione <= limite
 * dichiarato (P2-1). Due ricevute di chiusura per lo stesso numero (vecchio + nuovo) = STOP. Il gate scrive con P.slug. */
const { NAMES, isMine, closeHits, nameOf, closeOk } = receiptRules(P);

/* --mode=receipt (S211, D13 Empire-wide — S210_D13_EMPIRE_DESIGN sez. 5.2 + 7-ter F2/F3). PRE-CARD, READ-ONLY.
 * Applica start §0-ter.4-e per slug: la ricevuta di pubblicazione dell'ULTIMA SESSIONE CHIUSA e' una decisione della
 * macchina, non una lettura in prosa. ORDINE (F3): prima la catena (nessuna <slug>_*_CLOSE.json -> transizione, exit 0),
 * poi il blocco, poi il file. Gira PRIMA della policy hold-migration: e' informativo, non apre nulla.
 * Esiti: PASS 0 · CHAIN_WITHOUT_RECEIPTS 0 · PASS_UNVERIFIED_GIT 0 · NOT_PUBLISHED 2 · NOT_PULLED 2 · NO_AUTHORITATIVE_SOURCE 2 */
if (mode === "receipt") {
  const rdir = join(P.repoPath, "_session", "receipts");
  const mine = (n) => NAMES.some(k => n.toLowerCase().startsWith(k + "_")) && n.toLowerCase().endsWith("_close.json");
  const closes = existsSync(rdir) ? readdirSync(rdir).filter(mine) : [];
  const say = (verdict, code, extra) => {
    console.log(`SESSION GATE: RECEIPT ${verdict}${extra && extra.session ? " " + extra.session : ""} — ${P.slug} (mode=receipt READ-ONLY: nessun file creato o modificato)`);
    console.log(JSON.stringify({ project: P.slug, prefix: P.prefix, policy: P.gate, mode: "receipt", verdict, receiptsDir: rdir, ...extra }));
    process.exit(code);
  };
  /* Revisione codice S226 rilievo 1: rinomina SENZA formerly. Se il registro dichiara un'ultima chiusa e nella cartella
   * c'e' una sua ricevuta con un nome che non e' ne' uno slug attivo ne' un nome precedente dichiarato, la catena c'e'
   * ma ha un altro nome: STOP, non una transizione con exit 0. */
  if (!closes.length && existsSync(rdir)) {
    const rex0 = existsSync(P.registry);
    const c0 = rex0 ? nextSession(readFileSync(P.registry, "utf8"), { prefix: P.prefix, briefings: resolveBriefings(P.briefings), registryExists: rex0, bootstrap: P.bootstrap }) : null;
    if (c0 && c0.source === "block" && c0.lastClosed) {
      const act = (P.activeSlugs || []).map(x => x.toLowerCase());
      const tail = `_${c0.lastClosed}_close.json`.toLowerCase();
      const foreign = readdirSync(rdir).filter(n => n.toLowerCase().endsWith(tail) && !act.includes(nameOf(n, c0.lastClosed)) && !NAMES.includes(nameOf(n, c0.lastClosed)));
      if (foreign.length) die(2, [`RECEIPT NAME_MISMATCH ${c0.lastClosed} — ${P.slug}: il registro dichiara ${c0.lastClosed} chiusa e nella cartella c'e' ${foreign.join(", ")}, con un nome che non e' ne' uno slug attivo ne' un nome precedente dichiarato. Se il progetto e' stato rinominato, dichiara nell'index \`formerly: <vecchio>@${c0.lastClosed}\`.`]);
    }
  }
  if (!closes.length) say("CHAIN_WITHOUT_RECEIPTS", 0, { dirExists: existsSync(rdir), note: "transizione D13: la catena non ha ancora una ricevuta di chiusura; non retroattivo, non bloccante" });
  const rex = existsSync(P.registry), rtx = rex ? readFileSync(P.registry, "utf8") : "";
  const c = nextSession(rtx, { prefix: P.prefix, briefings: resolveBriefings(P.briefings), registryExists: rex, bootstrap: P.bootstrap });
  if (c.source !== "block" || !c.lastClosed) die(2, [`RECEIPT NO_AUTHORITATIVE_SOURCE — ${P.slug}: la catena ha ricevute (${closes.length}) ma il registro non ha un blocco STATO NUMERAZIONE leggibile (fonte=${c.source}): l'ultima sessione chiusa non e' determinabile`]);
  const S = c.lastClosed, want = `${P.slug}_${S}_CLOSE.json`;
  const hits = closeHits(rdir, S), hit = hits.length === 1 ? hits[0] : null;
  const bad = [];
  if (!hits.length) bad.push(`ricevuta ${want} assente in ${rdir}${NAMES.length > 1 ? ` (cercati anche i nomi precedenti: ${NAMES.slice(1).join(", ")})` : ""} (ricevute presenti: ${closes.join(", ")})`);
  if (hits.length > 1) bad.push(`piu' ricevute di chiusura per ${S}: ${hits.join(", ")} — nome vecchio e nuovo insieme, decide l'owner`);
  let rec = null, rp = hit ? join(rdir, hit) : null;
  if (hit) { try { rec = JSON.parse(readFileSync(rp, "utf8")); } catch (e) { bad.push(`ricevuta illeggibile: ${e.message}`); } }
  if (rec) {
    if (rec.kind !== "session-close") bad.push(`kind "${rec.kind}", atteso "session-close"`);
    const why = closeOk(hit, S, rec.project); if (why) bad.push(why);
    if (rec.session !== S) bad.push(`session "${rec.session}", attesa "${S}"`);
    if (P.branch && rec.branch !== P.branch) bad.push(`branch "${rec.branch}", atteso "${P.branch}" (index)`);
    if (!/^[0-9a-f]{40}$/.test(String(rec.head || ""))) bad.push(`head non e' uno sha a 40 hex`);
    else if (rec.head !== rec.remote) bad.push(`head ${rec.head} != remote ${rec.remote}: pubblicazione non dimostrata`);
  }
  if (bad.length) die(2, [`RECEIPT NOT_PUBLISHED ${S} — ${P.slug}: "${S} chiusa ma NON pubblicata". Prima priorita' obbligata: pubblicarla (manifest + swe-publish.ps1 -Kind close).`, ...bad]);
  /* git: tracciata (F2, parita' dual-PC) e head antenato di HEAD (F3, PC indietro). Read-only, mai un lock. */
  const env = { ...process.env, GIT_OPTIONAL_LOCKS: "0" };
  const git = (args) => { try { execFileSync("git", ["-C", P.repoPath, ...args], { stdio: "ignore", env }); return true; } catch (e) { return e && e.code === "ENOENT" ? null : false; } };
  const tracked = git(["ls-files", "--error-unmatch", "--", rp]);
  if (tracked === null) say("PASS_UNVERIFIED_GIT", 0, { session: S, receipt: rp, head: rec.head, note: "git non eseguibile: ricevuta coerente, ma tracciamento e antenato NON verificati" });
  if (tracked === false) die(2, [`RECEIPT NOT_PUBLISHED ${S} — ${P.slug}: ricevuta presente ma NON committata (${rp}). Il secondo push del publisher e' mancato o e' una ricevuta v1: committala (swe-publish.ps1 -Kind work con manifest = la ricevuta).`]);
  const anc = git(["merge-base", "--is-ancestor", rec.head, "HEAD"]);
  if (anc === false) die(2, [`RECEIPT NOT_PULLED ${S} — ${P.slug}: la chiusura ${rec.head.slice(0, 7)} e' pubblicata ma NON e' nella storia locale: questo PC e' indietro. Rimedio: pull-first (SESSION_PROTOCOL §2.2), non ripubblicare.`]);
  say("PASS", 0, { session: S, receipt: rp, head: rec.head, branch: rec.branch, tracked: true, ancestor: true, ...(nameOf(hit, S) !== P.slug.toLowerCase() ? { formerly: rec.project } : {}) });
}

/* POLICY hold-migration: nessuna apertura, e il rimedio e' nominato. */
if (P.gate === "hold-migration")
  die(2, [`HOLD_MIGRATION: "${P.slug}" e' attivo e NON migrato (session_gate=${P.declared ? "hold-migration" : "assente -> default hold-migration"}).`,
          `Nuova apertura vietata finche' la sessione in corso non e' chiusa: la chiusura scrive il blocco STATO NUMERAZIONE e porta il progetto a session_gate: enforce.`,
          `Nessuna scrittura, nessun numero proposto.`]);

const exists0 = existsSync(P.registry);
/* ENTRYPOINT UNICO: in check il designatore lo calcola il gate. L'istanza non lo compone,
 * non lo ricostruisce e non chiama un secondo strumento. In commit/verify va passato quello
 * che l'owner ha confermato sulla card. */
let session = A("session", null);
if (!session) {
  if (mode !== "check") die(3, [`--session obbligatorio in mode=${mode}: deve essere il numero CONFERMATO dall'owner sulla card.`]);
  const probe = nextSession(exists0 ? readFileSync(P.registry, "utf8") : "", { prefix: P.prefix, briefings: resolveBriefings(P.briefings), registryExists: exists0, bootstrap: P.bootstrap });
  if (!probe.proposed) die(2, probe.blockers.map(b => `[${b.code}] ${b.message}`));
  session = probe.proposed;
}
const exists = exists0;
const text = exists ? readFileSync(P.registry, "utf8") : "";
const br = resolveBriefings(P.briefings);
const ident = { project: P.slug, prefix: P.prefix, session, policy: P.gate, bootstrap: P.bootstrap,
  registryPath: P.registry, briefingsPath: P.briefings,
  registrySha256: exists ? sha(text) : null,
  briefingsFingerprint: br.exists ? sha(JSON.stringify([...br.names].sort())) : null };
/* --mode=close (S209, D13 — S208_D13_DESIGN sez. 3). Gira in swe:end DOPO aver scritto log e blocco
 * e PRIMA del manifest di pubblicazione. READ-ONLY come check: non crea e non modifica nulla.
 * Passa solo se il registro appena scritto DIMOSTRA la chiusura di S<n>: fonte = blocco,
 * OCCUPATO = CHIUSA = S<n>, PROSSIMO = S<n+1>, briefing S<n>_OPEN.md presente, intestazione
 * `## ... S<n>` nel log vivo, nessun blocco strutturale di nextSession (sospensione inclusa).
 * Causa (S206): aggiornare il blocco dipendeva dalla memoria di chi chiude. */
if (mode === "close") {
  const esc = P.prefix.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
  const m = String(session).match(new RegExp("^" + esc + "(\\d+)$"));
  if (!m) die(3, [`--session="${session}" non interpretabile per il prefisso "${P.prefix}"`]);
  const n = parseInt(m[1], 10), S = (k) => P.prefix + k, bad = [];
  const c = nextSession(text, { prefix: P.prefix, briefings: br, registryExists: exists, bootstrap: P.bootstrap });
  bad.push(...c.blockers.map(b => `[${b.code}] ${b.message}`));
  if (c.source !== "block") bad.push(`[CLOSE_NO_BLOCK] nel log vivo non c'e' un blocco STATO NUMERAZIONE leggibile (fonte=${c.source}): la chiusura non e' dimostrabile`);
  else {
    if (c.lastOccupied !== S(n)) bad.push(`[CLOSE_OCCUPIED_MISMATCH] ULTIMO NUMERO OCCUPATO = ${c.lastOccupied}, atteso ${S(n)}: blocco non aggiornato in chiusura`);
    if (c.lastClosed !== S(n)) bad.push(`[CLOSE_NOT_MARKED_CLOSED] ULTIMA SESSIONE CHIUSA = ${c.lastClosed}, atteso ${S(n)}`);
    if (c.proposed !== S(n + 1)) bad.push(`[CLOSE_NEXT_MISMATCH] PROSSIMO NUMERO LIBERO = ${c.proposed}, atteso ${S(n + 1)}`);
  }
  const want = `${P.prefix}${n}_OPEN.md`.toLowerCase();
  if (!br.exists || !br.names.some(x => x.toLowerCase() === want)) bad.push(`[CLOSE_BRIEFING_MISSING] ${P.prefix}${n}_OPEN.md assente in ${P.briefings}`);
  if (!exists || !headingNumbers(text, P.prefix).includes(n)) bad.push(`[CLOSE_HEADING_MISSING] nessuna intestazione "## ... ${S(n)}" nel log vivo`);
  /* A1-bis (S214, DA_PROGETTI §2 b). Causa: il Journal ha chiuso S54, S55 e S56 con _status fermo a S53, perche'
   * il passo roll-up (ADR-029) dipendeva dalla memoria di chi chiude. Il file e' accanto all'index (stessa cartella
   * _status/). Read-only: si legge, non si scrive. Passa solo se last_session = S<n> e se date (YYYY-MM-DD) cade tra
   * la data dell'intestazione "## <data> ... S<n>" del log e oggi (cosi' una chiusura dopo mezzanotte non e' bloccata).
   * 'Oggi' = giorno civile in EMPIRE_TZ (Europe/Rome), non l'ora della macchina (L9.13 / D-S214-1, S215). */
  /* Indipendenza delle scrivanie (S233, ADR-051): se nel repository esiste _session/status.yaml il gate legge QUELLO, altrimenti
   * la scheda dell'Hub come prima. L'interruttore e' il file. I controlli stanno in status-file.mjs, usato anche dalla raccolta. */
  let today; try { today = todayIn(); } catch (e) { die(2, [`oggi non calcolabile in ${EMPIRE_TZ}: ${e.message}`]); }   /* exit 2, non 3: rilievo Codex S215 */
  const src = statusSource(P);
  if (src.error) bad.push(src.error);
  else if (!src.home && !existsSync(src.path)) bad.push(`[CLOSE_STATUS_MISSING] ${src.path} assente: crealo da _TEMPLATE.yaml (ADR-029) con last_session: ${S(n)} e date: ${today}, poi riesegui`);
  else {
    let buf = null; try { buf = readFileSync(src.path); } catch (e) { bad.push(`[CLOSE_STATUS_UNREADABLE] ${src.path}: ${e.message}`); }
    if (buf) bad.push(...checkStatus(buf, { label: src.path, prefix: P.prefix, n, today, headingDate: exists ? headingDate(text, P.prefix, n) : undefined, home: src.home ? { slug: P.slug } : null }));
  }
  if (bad.length) die(2, [`CLOSE ${S(n)} NON dimostrata: la sessione NON e' dichiarabile chiusa`, ...bad]);
  console.log(`SESSION GATE: CLOSE PASS ${S(n)} — ${P.slug} (policy ${P.gate}, mode=close READ-ONLY: nessun file creato o modificato)`);
  console.log(JSON.stringify({ ...ident, closed: S(n), next: S(n + 1), source: c.source, statusFile: src.path, statusHome: src.home })); process.exit(0);
}
let r = nextSession(text, { prefix: P.prefix, requested: session, briefings: br, registryExists: exists, bootstrap: P.bootstrap });
const OPEN_OK = new Set(["SESSION_ALREADY_BOOKED", "BRIEFINGS_REGISTRY_MISMATCH"]);
/* GATE-01 (S217, da DA_PROGETTI ST-Journal 12/11). Il contratto CARD fa scrivere a swe:end/cycle il briefing della
 * sessione SUCCESSIVA (S<n>_OPEN.md, con il modello swe-model) dentro il commit di chiusura; qui quel file contava
 * come "prenotazione" e ogni apertura normale di quella catena finiva in STOP (misurato: ST-Journal S62-S65; caso
 * reale S65 riprodotto dal commit d7af1864). Distinzione MECCANICA, mai per contenuto o per nome:
 * il file e' PREPARATO (non prenota) solo se TUTTE insieme
 *   1. gli unici blocchi sono ALREADY_BOOKED / REGISTRY_MISMATCH, e il registro dichiara OCCUPATO = CHIUSA;
 *   2. e' l'UNICO briefing S<k>_(OPEN|CLOSE).md oltre l'occupato ed e' esattamente <prossimo>_OPEN.md;
 *   3. la ricevuta di chiusura <slug>_<chiusa>_CLOSE.json (session-close, stesso progetto e numero) lo elenca in "files";
 *   4. git (read-only, senza lock): il commit di chiusura (head della ricevuta) e' nella storia locale, e OGNI voce
 *      <prossimo>_* della cartella briefing (il briefing E i suoi compagni, es. S65_OPEN_regia_opus.md) e' un FILE
 *      tracciato, presente in quel commit e identico ad esso (una cartella compagna = STOP: nasconderebbe file nuovi);
 *   5. la cartella briefing non ha NULLA di non tracciato o modificato (sottocartelle comprese), e nessun file il cui nome
 *      contiene il numero <prossimo> (S66_x, S66-STATO, mandati/S66_y) e' stato aggiunto o cambiato dopo il commit di chiusura.
 *   Un solo segno di lavoro dopo la chiusura = la sessione e' gia' cominciata senza receipt -> STOP (misurato: ST-Journal
 *   S66 @ 37e7f31e; revisione indipendente S217: cartella compagna, nomi col trattino, sottocartelle).
 * Qualunque condizione mancante, o git non eseguibile: il caso resta quello di prima (STOP). Un briefing scritto a mano
 * prima del gate continua a bloccare (JT-D, O3). La prenotazione vera resta UNA: il receipt di apertura del gate. */
const prepared = (() => {
  if (r.status === "OK" || !r.proposed || !r.lastOccupied || r.lastClosed !== r.lastOccupied || !br.exists) return null;
  if (!r.codes.length || !r.codes.every(c => OPEN_OK.has(c))) return null;
  const esc = P.prefix.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
  const occ = parseInt(String(r.lastOccupied).slice(P.prefix.length), 10);
  const re = new RegExp("^" + esc + "(\\d+)_(OPEN|CLOSE)\\.md$", "i");
  const beyond = br.names.filter(x => { const m = x.match(re); return m && parseInt(m[1], 10) > occ; });
  if (beyond.length !== 1 || beyond[0] !== `${r.proposed}_OPEN.md`) return null;
  const rel = relative(P.repoPath, join(P.briefings, beyond[0])).split("\\").join("/");
  if (!rel || rel.startsWith("../") || rel === ".." || /^[a-zA-Z]:/.test(rel) || rel.startsWith("/")) return null;
  const rdir = join(P.repoPath, "_session", "receipts");
  const hits = closeHits(rdir, r.lastClosed);
  if (hits.length !== 1) return null;
  const want = hits[0];
  let rec; try { rec = JSON.parse(readFileSync(join(rdir, want), "utf8")); } catch { return null; }
  if (!rec || rec.kind !== "session-close" || closeOk(want, r.lastClosed, rec.project) !== null || rec.session !== r.lastClosed) return null;
  if (!/^[0-9a-f]{40}$/.test(String(rec.head || "")) || !Array.isArray(rec.files) || !rec.files.includes(rel)) return null;
  const env = { ...process.env, GIT_OPTIONAL_LOCKS: "0" };
  const ok = (args) => { try { execFileSync("git", ["-C", P.repoPath, ...args], { stdio: "ignore", env }); return true; } catch { return false; } };
  if (!ok(["merge-base", "--is-ancestor", rec.head, "HEAD"])) return null;
  const out = (args) => { try { return execFileSync("git", ["-C", P.repoPath, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env }); } catch { return null; } };
  const bdir = relative(P.repoPath, P.briefings).split("\\").join("/") || ".";
  const pfx = `${r.proposed}_`.toLowerCase();
  const mates = br.names.filter(x => x.toLowerCase().startsWith(pfx));
  for (const x of mates) {
    try { if (!statSync(join(P.briefings, x)).isFile()) return null; } catch { return null; }
    const rx = relative(P.repoPath, join(P.briefings, x)).split("\\").join("/");
    if (!ok(["ls-files", "--error-unmatch", "--", rx])) return null;
    if (!ok(["cat-file", "-e", `${rec.head}:${rx}`])) return null;
    if (!ok(["diff", "--quiet", rec.head, "--", rx])) return null;
  }
  const st = out(["status", "--porcelain", "--untracked-files=all", "--", bdir]);
  if (st === null || st.trim() !== "") return null;
  /* Storia COMPLETA dopo la chiusura, non solo i due estremi (revisione Codex S217, bloccante 2): un file col numero
   * <prossimo> aggiunto e poi tolto, o il briefing cambiato e poi ripristinato, in commit separati, non compare in
   * `git diff head HEAD` ma resta nella storia. --no-renames: un rinomino si vede come due percorsi.
   * -m: anche i commit di merge, confrontati con ciascun genitore (verifica Codex S217: un file introdotto solo nella
   * risoluzione di un merge non compare in `git log` senza -m). Piu' il confronto fra gli estremi, che resta: l'UNIONE
   * dei due controlli puo' solo fermare di piu', mai far passare cio' che uno dei due fermerebbe. */
  const hist = out(["log", "-m", "--no-renames", "--name-only", "--format=", `${rec.head}..HEAD`, "--", bdir]);
  const ends = out(["diff", "--no-renames", "--name-only", rec.head, "HEAD", "--", bdir]);
  if (hist === null || ends === null) return null;
  const changed = hist + "\n" + ends;
  const numRe = new RegExp("(^|[^0-9])" + String(r.proposed).replace(/[.*+?^${}()|[\]\\-]/g, "\\$&") + "(?![0-9])", "i");
  if (changed.split("\n").map(x => x.trim()).filter(Boolean).some(x => numRe.test(x.split("/").pop()) || numRe.test(x))) return null;
  return { briefing: beyond[0], file: rel, closeReceipt: want, closeHead: rec.head, companions: mates.filter(x => x !== beyond[0]) };
})();
if (prepared) r = { ...r, status: "OK", next: r.proposed, codes: [], blockers: [] };

if (mode === "verify") {
  const rp = A("receipt"); if (!rp) die(3, ["--receipt mancante in verify"]);
  let rec; try { rec = JSON.parse(readFileSync(rp, "utf8")); } catch (e) { die(2, ["receipt illeggibile: " + e.message]); }
  const bad = [];
  if (rec.kind !== "session-number") bad.push(`tipo "${rec.kind}", atteso "session-number"`);
  for (const k of ["project", "prefix", "session", "policy", "bootstrap", "registryPath", "briefingsPath", "registrySha256", "briefingsFingerprint"])
    if (rec[k] !== ident[k]) bad.push(`receipt ${k === "registrySha256" || k === "briefingsFingerprint" ? "OBSOLETO" : "INCOERENTE"} su ${k}: emesso "${rec[k]}", in uso "${ident[k]}"`);
  if (r.status !== "OK") bad.push(...r.blockers.map(b => `non piu valido alla rilettura: [${b.code}] ${b.message}`));
  if (bad.length) die(2, bad);
  console.log(`SESSION GATE: receipt VALIDO — ${rec.project} / ${rec.session} (policy ${rec.policy})`); process.exit(0);
}
/* OPEN S<n> in check: la sessione e' GIA' APERTA. Informativo, READ-ONLY, exit 0; non e' un via libera a una nuova apertura.
 * Due strade, una sola prova (il receipt di apertura):
 *   - briefing scritto dopo il gate (S209), o PREPARATO dalla chiusura e poi aggiornato in apertura (S233: la conferma
 *     dell'owner si aggiunge in coda a S<n>_OPEN.md, quindi non e' piu' identico al commit di chiusura e usciva STOP);
 *   - briefing PREPARATO e ancora intatto (GATE-01, S217).
 * Prova = un solo receipt session-number, stessa identita', stesso registro. L'impronta dei briefing NON si confronta: cambia
 * legittimamente durante la sessione (note DA_*, mandati, handoff - L9.54) e --mode=verify l'ha gia' controllata in apertura.
 * I percorsi si confrontano con sameLocation (id di montaggio della VM). Qualunque altro caso resta STOP, compreso un altro
 * file S<n>... accanto al briefing (S46_mandato, S46-STATO): STOP prudente deciso in S217 (prova GP21), invariato. */
const openReceipt = (S) => {
  /* Stessa scansione di --mode=commit: QUALUNQUE *.json con lo stesso progetto e sessione (nome non canonico, copia
   * di conflitto del sync, receipt pre-S204). Un JSON illeggibile nella cartella = STOP: non si puo' escludere. */
  const odir = join(P.repoPath, "_session", "receipts");
  let orp = null, rec = null;
  for (const f of (existsSync(odir) ? readdirSync(odir) : [])) {
    if (!f.toLowerCase().endsWith(".json")) continue;
    let e; try { e = JSON.parse(readFileSync(join(odir, f), "utf8")); } catch { die(2, [`[OPEN_RECEIPT_UNREADABLE] ${f}: JSON illeggibile nella cartella receipts; non posso escludere che ${S} sia gia' aperta. Decide l'owner.`]); }
    /* nome canonico di S ma contenuto di un'altra sessione o progetto: e' il receipt di S rovinato, non un'assenza (Codex S233 B3) */
    const mio = e && isMine(e.project) && e.session === S;
    if (!mio && receiptRules(P).NAMES.some(k => f.toLowerCase() === `${k}_${S}.json`.toLowerCase())) die(2, [`[OPEN_RECEIPT_INCOHERENT] ${S}: ${f} ha il nome del receipt di apertura ma dentro dice progetto "${e && e.project}", sessione "${e && e.session}". Nessuna nuova apertura: decide l'owner.`]);
    if (!mio) continue;
    /* revisione Codex S217, bloccante 1: una ricevuta di CHIUSURA (o di qualunque altro tipo) della sessione proposta
     * dimostra che quella sessione e' gia' esistita: mai PASS, mai OPEN. */
    if (e.kind !== "session-number") die(2, [`[NEXT_ALREADY_RECORDED] ${S}: in ${f} c'e' una ricevuta di tipo "${e.kind}" per la sessione proposta: ${S} risulta gia' esistita. Nessuna apertura: decide l'owner.`]);
    if (orp) die(2, [`[OPEN_RECEIPT_INCOHERENT] ${S}: piu' receipt di apertura (${orp.split(/[\\/]/).pop()}, ${f}). Decide l'owner.`]);
    orp = join(odir, f); rec = e;
  }
  if (!orp) return null;
  const same = ["project", "prefix", "session", "policy", "bootstrap", "registrySha256"].every(k => rec[k] === ident[k]) &&
    ["registryPath", "briefingsPath"].every(k => sameLocation(rec[k], ident[k]));
  return { path: orp, same };
};
if (mode === "check" && r.status !== "OK" && r.proposed && r.lastOccupied && r.codes.every(c => OPEN_OK.has(c)) && br.exists) {
  const esc = P.prefix.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
  const occ = parseInt(String(r.lastOccupied).slice(P.prefix.length), 10);
  const re = new RegExp("^" + esc + "(\\d+)_(OPEN|CLOSE)\\.md$", "i");
  const beyond = br.names.filter(x => { const m = x.match(re); return m && parseInt(m[1], 10) > occ; });
  if (beyond.length === 1 && beyond[0].toLowerCase() === `${r.proposed}_OPEN.md`.toLowerCase() &&
      !br.names.some(x => x !== beyond[0] && new RegExp(`^${esc}${occ + 1}(?![0-9])`, "i").test(x))) {
    const o = openReceipt(r.proposed);
    if (o && o.same) {
      console.log(`SESSION GATE: OPEN ${r.proposed} — ${P.slug} (sessione GIA APERTA: ${beyond[0]} + receipt di apertura coerente; informativo, mode=check READ-ONLY, NESSUNA nuova apertura)`);
      console.log(JSON.stringify({ ...ident, status: "open", session: r.proposed, receipt: o.path, source: r.source })); process.exit(0);
    }
  }
}
if (r.status !== "OK") die(2, r.blockers.map(b => `[${b.code}] ${b.message}`));
/* Receipt di apertura gia' scritto = la sessione e' GIA' APERTA, anche se il briefing non c'e' ancora (fra --mode=commit e la sua
 * scrittura, revisione S233) o se e' quello preparato dalla chiusura (GATE-01). Mai PASS due volte.
 * Receipt presente ma incoerente = STOP: decide l'owner. */
if (mode === "check") {
  const o = openReceipt(r.next);
  if (o) {
    if (!o.same) die(2, [`[OPEN_RECEIPT_INCOHERENT] ${r.next}: il receipt di apertura ${o.path} esiste e non e' coerente (identita' o registro diversi). Nessuna nuova apertura: decide l'owner.`]);
    console.log(`SESSION GATE: OPEN ${r.next} — ${P.slug} (sessione GIA APERTA: ${prepared ? `${prepared.briefing} preparato dalla chiusura + ` : ""}receipt di apertura coerente; informativo, mode=check READ-ONLY, NESSUNA nuova apertura)`);
    console.log(JSON.stringify({ ...ident, status: "open", session: r.next, receipt: o.path, ...(prepared ? { prepared } : {}), source: r.source })); process.exit(0);
  }
}
if (mode === "check") {
  console.log(`SESSION GATE: PASS ${r.next} — ${P.slug} (policy ${P.gate}, mode=check READ-ONLY: nessun file creato o modificato)${prepared ? `\n  briefing ${prepared.briefing} PREPARATO dalla chiusura (${prepared.closeReceipt}, ${prepared.closeHead.slice(0, 7)}): non prenota; si apre con il suo modello` : ""}`);
  console.log(JSON.stringify({ ...ident, session: r.next, source: r.source, ...(prepared ? { prepared } : {}) })); process.exit(0);
}
/* Il percorso del receipt lo DERIVA il gate: accettarlo dal chiamante permetteva N receipt
 * validi e concorrenti per lo stesso numero, su path diversi (misurato in S204). */
const dir = join(P.repoPath, "_session", "receipts");
const out = join(dir, `${P.slug}_${r.next}.json`);
if (!existsSync(dir)) die(2, [`cartella receipts assente: ${dir} — creala prima (e' owner-side, non la creo io)`]);
const given = A("receipt", null);
if (given && resolvePath(given) !== out) die(3, [`--receipt="${given}" non e' il percorso canonico. Il gate scrive SOLO in ${out}`]);
for (const f of readdirSync(dir)) {
  if (!f.toLowerCase().endsWith(".json")) continue;   /* .JSON incluso (revisione Codex S217, bloccante 3) */
  let e; try { e = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { continue; }
  if (receiptRules(P).NAMES.some(k => f.toLowerCase() === `${k}_${r.next}.json`.toLowerCase()) && !(e && isMine(e.project) && e.session === r.next))
    die(2, [`[OPEN_RECEIPT_INCOHERENT] ${r.next}: ${f} ha il nome del receipt di apertura ma un contenuto diverso. Decide l'owner.`]);
  if (e && isMine(e.project) && e.session === r.next)
    die(2, [`esiste gia un receipt per ${P.slug}/${r.next}: ${f} — un numero, un receipt. Rimuoverlo e' decisione owner.`]);
}
try { writeFileSync(out, JSON.stringify({ kind: "session-number", version: 4, ...ident, session: r.next,
  lastOccupied: r.lastOccupied, lastClosed: r.lastClosed, source: r.source, briefingsCount: br.names.length,
  createdAt: new Date().toISOString() }, null, 1), { flag: "wx" }); }
catch (e) { die(2, ["scrittura esclusiva fallita: " + e.message]); }
console.log(`SESSION GATE: PASS ${r.next} — ${P.slug} (mode=commit)\n  receipt: ${out}`); process.exit(0);
