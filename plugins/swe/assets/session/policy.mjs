/* Risoluzione progetto + POLICY dall'index. Decisione della MACCHINA: l'istanza non assembla nulla.
 * enforce        progetto MIGRATO (ha il blocco STATO NUMERAZIONE) -> gate vincolante
 * bootstrap      primo avvio accertato -> registro assente ammesso, S1
 * hold-migration progetto ATTIVO e NON migrato -> nuova apertura VIETATA finche' non si chiude
 *                (la chiusura scrive il blocco e porta il progetto a enforce)
 * campo ASSENTE => hold-migration. Il default e' il piu' restrittivo, mai il piu' permissivo. */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
export const POLICIES = ["enforce", "bootstrap", "hold-migration"];
/* S226 (rinomina TA -> ST, decisione owner): `formerly` elenca gli slug PRECEDENTI di un progetto rinominato, ognuno
 * con l'ULTIMA sessione chiusa sotto quel nome: `formerly: vecchio@S3` oppure `formerly: [a@S3, b@S9]`.
 * Servono SOLO a riconoscere le ricevute di CHIUSURA gia' scritte col vecchio nome (<vecchio>_S<n>_CLOSE.json,
 * project = vecchio, n <= limite): la catena non si spezza e le prove restano byte per byte com'erano. Oltre il limite
 * una ricevuta col nome vecchio NON vale (revisione sicurezza S226 P2-1: un publisher rimasto vecchio, o un progetto
 * rimosso che condivideva il repo, non possono dare un PASS). Nella regola "un numero, un receipt" i nomi vecchi contano
 * SEMPRE (rende il controllo piu' severo). Il gate scrive sempre con lo slug attuale.
 * Condizioni della rinomina (procedura, non codice): a sessione CHIUSA, e `_status/<slug>.yaml` rinominato nello stesso
 * commit dell'index; una sessione aperta col nome vecchio resta STOP (fail-closed) in check, verify e close.
 * Fail-closed: limite mancante, valori riservati YAML, virgolette, riga ripetuta = INDEX_FORMERLY_INVALID; nome vecchio
 * uguale a uno slug attivo o di due progetti = INDEX_FORMERLY_CONFLICT. L'errore d'index ferma il gate di TUTTI i
 * progetti (index ambiguo). Chiamare il gate col nome vecchio = SLUG_RENAMED: un solo nome apre la sessione. */
const SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9-]*$/;
const YAML_RESERVED = /^(null|true|false|yes|no|on|off|y|n)$/i;
/* L9.13 / D-S214-1 (S215). "Oggi" per i controlli di chiusura e' il giorno civile dell'Empire (Italia), non quello
 * della macchina: in Cowork la VM e' in UTC e dopo mezzanotte italiana (fino all'01:00 con l'ora solare, alle 02:00 con
 * l'ora legale) dava ieri, cosi' una chiusura valida veniva respinta come "data nel futuro". Intl e non Temporal:
 * Temporal e' nativo solo da Node 26, la CI gira su Node 22.
 * Fail-closed: fuso non risolto esattamente o risultato non YYYY-MM-DD => eccezione, mai un ripiego sull'ora della macchina.
 * Limite dichiarato: con dati di fuso (tzdata/ICU) superati Europe/Rome viene riconosciuto ma con regole vecchie; il
 * controllo non lo rileva. Rischio basso (regole italiane invariate da decenni), coperto dai test sugli istanti fissi. */
export const EMPIRE_TZ = "Europe/Rome";
export function todayIn(now = new Date(), timeZone = EMPIRE_TZ) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", numberingSystem: "latn" });
  if (f.resolvedOptions().timeZone !== timeZone) throw new Error(`fuso ${timeZone} risolto come ${f.resolvedOptions().timeZone}`);
  const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, x.value]));
  const d = `${p.year}-${p.month}-${p.day}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error(`data non calcolabile in ${timeZone}: "${d}"`);
  return d;
}
export function loadProjects(indexPath) {
  const out = []; let cur = null;
  for (const line of readFileSync(indexPath, "utf8").split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^\s*-\s*slug:\s*([^\s#]+)/))) { cur = { slug: m[1], repo: null, session_log: null, briefings: null, prefix: "", swe_writes: null, bootstrap: null, gate: null, branch: null, formerly: [], formerlyRaw: null, formerlyBad: null }; out.push(cur); continue; }
    if (!cur) continue;
    if ((m = line.match(/^\s*repo:\s*([^\s#]+)/))) cur.repo = m[1] === "null" ? null : m[1];
    else if ((m = line.match(/^\s*session_log:\s*([^\s#]+)/))) cur.session_log = m[1];
    else if ((m = line.match(/^\s*briefings:\s*([^\s#]+)/))) cur.briefings = m[1] === "null" ? null : m[1];
    else if ((m = line.match(/^\s*session_prefix:\s*"([^"]*)"/))) cur.prefix = m[1];
    else if ((m = line.match(/^\s*swe_writes:\s*(true|false)/))) cur.swe_writes = m[1] === "true";
    else if ((m = line.match(/^\s*bootstrap:\s*([^\s#]+)/))) cur.bootstrap = m[1];
    else if ((m = line.match(/^\s*session_gate:\s*([^\s#]+)/))) cur.gate = m[1];
    else if ((m = line.match(/^\s*branch:\s*([^\s#]+)/))) cur.branch = m[1] === "null" ? null : m[1];   /* S211 (D13 Empire-wide): usato SOLO da --mode=receipt */
    else if ((m = line.match(/^\s*formerly:\s*(.*)$/))) {   /* S226: nomi precedenti dello slug (rinomina TA -> ST) */
      const raw = m[1].replace(/\s+#.*$/, "").trim();
      if (cur.formerlyRaw !== null) { cur.formerlyBad = `riga formerly ripetuta ("${cur.formerlyRaw}", "${raw}")`; continue; }
      cur.formerlyRaw = raw;
      const list = raw.startsWith("[") ? (raw.endsWith("]") ? raw.slice(1, -1).split(",") : null) : [raw];
      const items = list ? list.map(x => x.trim()) : null;
      const parsed = items && items.length && items.every(Boolean) ? items.map(x => x.match(/^([^@]+)@([A-Za-z-]*)(\d+)$/)) : null;
      if (!parsed || parsed.some(x => !x || !SLUG_RE.test(x[1]) || YAML_RESERVED.test(x[1]))) cur.formerlyBad = raw;
      else cur.formerly = parsed.map(x => ({ name: x[1], pfx: x[2], until: parseInt(x[3], 10) }));
    }
  }
  return out;
}
export function resolveProject(root, slug, indexPath) {
  const idx = indexPath || join(root, "hub", "steelwolf-empire-hub", "_status", "_PROJECTS_INDEX.yaml");
  if (!existsSync(idx)) return { error: `INDEX_MISSING: ${idx}` };
  const all = loadProjects(idx);
  const dup = all.map(x => x.slug.toLowerCase()).filter((v, i, a) => a.indexOf(v) !== i);
  if (dup.length) return { error: `INDEX_DUPLICATE_SLUG: ${[...new Set(dup)].join(", ")} — l'index non e' univoco` };
  const bad = all.find(x => x.formerlyBad !== null);
  const badPfx = all.find(x => x.formerlyBad === null && x.formerly.some(o => o.pfx !== (x.prefix || "S")));
  if (bad || badPfx) { const b = bad || badPfx; return { error: `INDEX_FORMERLY_INVALID: "${b.slug}" formerly=${bad ? bad.formerlyBad : b.formerlyRaw} — ammessi: \`formerly: nome@${b.prefix || "S"}<n>\` o \`formerly: [nome1@${b.prefix || "S"}<n>, nome2@${b.prefix || "S"}<n>]\` (n = ultima sessione chiusa con quel nome), senza virgolette, una sola riga, nomi [A-Za-z0-9-] non riservati YAML. Un index ambiguo ferma il gate di tutti i progetti.` }; }
  const active = all.map(x => x.slug.toLowerCase());
  const olds = all.flatMap(x => x.formerly.map(f => ({ o: f.name.toLowerCase(), owner: x.slug })));
  const clash = olds.filter((e, i) => active.includes(e.o) || olds.findIndex(f => f.o === e.o) !== i);
  if (clash.length) return { error: `INDEX_FORMERLY_CONFLICT: ${[...new Set(clash.map(e => `"${e.o}" (${e.owner})`))].join(", ")} — un nome precedente non puo' essere uno slug attivo ne' appartenere a due progetti` };
  const p = all.find(x => x.slug.toLowerCase() === String(slug).toLowerCase());
  const moved = p ? null : olds.find(e => e.o === String(slug).toLowerCase());
  if (moved) return { error: `SLUG_RENAMED: "${slug}" e' il nome precedente di "${moved.owner}" — usa --slug=${moved.owner}` };
  if (!p) return { error: `SLUG_UNKNOWN: "${slug}" — validi: ${all.map(x => x.slug).join(", ")}` };
  if (p.swe_writes === false) return { error: `EXTERNAL_DOMAIN: "${slug}" e' gestito altrove; swe non apre sessioni qui` };
  if (!p.repo || !p.session_log) return { error: `PROJECT_INCOMPLETE: "${slug}" senza repo o session_log nell'index` };
  if (!p.briefings) return { error: `BRIEFINGS_NULL: "${slug}" non dichiara una cartella briefings` };
  const gate = p.gate || "hold-migration";
  if (!POLICIES.includes(gate)) return { error: `POLICY_UNKNOWN: session_gate="${gate}" per "${slug}" — ammessi: ${POLICIES.join(" | ")}` };
  return { slug: p.slug, formerly: p.formerly, activeSlugs: all.map(x => x.slug), prefix: p.prefix || "S", gate, declared: !!p.gate, branch: p.branch,
    bootstrap: gate === "bootstrap" ? "on-demand" : null,
    repoPath: resolve(join(root, p.repo)),
    registry: resolve(join(root, p.repo, p.session_log)),
    briefings: resolve(join(root, p.briefings)), indexPath: resolve(idx) };
}
/* Regole per riconoscere le ricevute di un progetto, nomi precedenti compresi (S226). Estratte dal gate in S233 (ADR-051)
 * senza cambiarle: le usa anche la raccolta. La spiegazione sta nel gate. */
export function receiptRules(P) {
  const FORMER = P.formerly || [];
  const NAMES = [P.slug, ...FORMER.map(f => f.name)].map(x => x.toLowerCase());
  const isMine = (proj) => typeof proj === "string" && NAMES.includes(proj.toLowerCase());
  const closeHits = (dir, S) => (existsSync(dir) ? readdirSync(dir) : [])
    .filter(n => NAMES.some(k => n.toLowerCase() === `${k}_${S}_close.json`.toLowerCase()));
  const nameOf = (file, S) => file.slice(0, file.length - `_${S}_CLOSE.json`.length).toLowerCase();
  const numOf = (S) => { const m = String(S).match(/(\d+)$/); return m ? parseInt(m[1], 10) : NaN; };
  /* null = valida; stringa = motivo del rifiuto */
  const closeOk = (file, S, project) => {
    const fn = nameOf(file, S);
    if (fn === P.slug.toLowerCase()) return project === P.slug ? null : `project "${project}", atteso "${P.slug}"`;
    const f = FORMER.find(x => x.name.toLowerCase() === fn);
    if (!f) return `nome "${fn}" non dichiarato`;
    if (project !== f.name) return `project "${project}", atteso "${f.name}" (nome precedente dichiarato in formerly, coerente col nome del file)`;
    if (!(numOf(S) <= f.until)) return `ricevuta col nome precedente "${f.name}" per ${S}, oltre il limite formerly ${f.name}@${P.prefix}${f.until}: dopo la rinomina le chiusure si pubblicano col nome nuovo`;
    return null;
  };
  return { NAMES, isMine, closeHits, nameOf, numOf, closeOk };
}
/* S233: nella VM di Claude la stessa cartella del PC e' montata in /sessions/<id>/mnt/, con un id nuovo a ogni chat. Un receipt
 * di apertura scritto in una chat e letto in un'altra indica quindi lo stesso file con un percorso diverso. Si ignora SOLO
 * quell'id; ogni altra differenza resta una differenza. Usata per l'esito informativo OPEN, mai per --mode=verify. */
const VM_MOUNT = /^\/sessions\/[^/]+\/mnt\//;
export const sameLocation = (a, b) => typeof a === "string" && typeof b === "string" &&
  (a === b || (VM_MOUNT.test(a) && VM_MOUNT.test(b) && a.replace(VM_MOUNT, "") === b.replace(VM_MOUNT, "")));
