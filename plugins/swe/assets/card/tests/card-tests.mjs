#!/usr/bin/env node
/* Prove della completezza della card (S233, swe 1.26.2). Uso: node card-tests.mjs   exit 0 = tutte passate.
 * Tutto in una cartella temporanea. Copyright (c) 2026 Luke SteelWolf - All Rights Reserved. */
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, cpSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync, execFileSync } from "node:child_process";
import { problems, stamp } from "../card-complete.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), CARD = join(HERE, ".."), SWE = join(CARD, "..", "..");
const D = mkdtempSync(join(tmpdir(), "sw-card-")); let n = 0, ko = 0, i = 0;
const chk = (ok, id, t, x = "") => { n++; if (!ok) ko++; console.log(`${ok ? "PASS" : "FAIL"} ${id} ${t}${ok ? "" : "\n     " + x}`); };
const run = (file, args, opt = {}) => { const r = spawnSync(process.execPath, [file, ...args], { encoding: "utf8", ...opt }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };
const git = (c, ...a) => execFileSync("git", ["-C", c, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const repo = join(D, "repo"); mkdirSync(repo); git(repo, "init", "-q", "-b", "main"); writeFileSync(join(repo, "a"), "a"); git(repo, "add", "a"); git(repo, "commit", "-qm", "primo");
const H = git(repo, "rev-parse", "--short=7", "HEAD"), HD = git(repo, "log", "-1", "--date=format:%Y-%m-%d %H:%M", "--format=%ad");
const base = (kind) => ({ kind, scope: { kind, project: "p-d", session: "S6" }, pc: "PREDATOR", pull: "Fatto", tipo: "B", backup: "No", snap: "No", dash: "No",
  scalars: { SESSION: "S6", DATE_TIME: stamp(), PROJECT_LABEL: "ST-Prova", PC: "PREDATOR", TIPO: "B", BRANCH_HEAD: `main · ${H}`, CONTINUITY: "S5 → S6", PC_PARITY: "PREDATOR = GitHub",
    LAST_COMMIT_HASH: H, LAST_COMMIT_DATE: HD, LAST_COMMIT_MSG: "primo", LL_LIST: "002", CK_DONE: "10", CK_TOTAL: "14", PROGRESS_PCT: "71", NEXT_STEP: "passo", CROSS_CUTTING: "x", DIRTY: "nessuno",
    ...(kind === "opening" ? {} : { NEXT_SESSION: "S7", OBIETTIVO: "o" }),
    ...(kind === "closing" ? { SCOPERTO: "s", BLOCCO: "nessuno", DURATION: "2 ore", FILES_TOUCHED: "3", NEW_LL: "nessuna", CK_NEW_DONE: "0" } : {}),
    ...(kind === "handoff" ? { DONE_SUMMARY: "d", WT_CLEAN: "pulito", PULL_NEXT: "da fare", CARRYOVER: "c", START_CMD: "/swe:start", SNAPSHOT_PATH: "S7_OPEN.md" } : {}) },
  checklist: [{ code: "M1", title: "t", count: "1/2", open: true, items: [{ done: true, text: "v" }] }],
  priorities: [{ badge: "P0", title: "D002: chiudere i da confermare", fai: "f", tipo: "Doc", risk: "low", on: true }, { badge: "P1", title: "t", fai: "f", tipo: "Doc", risk: "med" }],
  sessionLogPreview: "## testo", done: [{ title: "t", plain: "p", used: "u", fixed: "f" }], commits: [{ hash: H, type: "DOCS", msg: "m" }] });
const verify = (kind, edit, extra = [`--repo=${repo}`]) => { const m = base(kind); edit?.(m, m.scalars); const f = join(D, `m${++i}.json`), c = join(D, `c${i}.html`); writeFileSync(f, JSON.stringify(m));
  const r = run(join(CARD, "render-card.mjs"), [f, `--scope-kind=${kind}`, "--scope-project=p-d", "--scope-session=S6"]); writeFileSync(c, r.out);
  return { ...run(join(CARD, "verify-card.mjs"), [`--kind=${kind}`, "--project=p-d", "--session=S6", `--model=${f}`, `--card=${c}`, ...extra]), html: r.out, f }; };
const no = (id, kind, edit, field, t) => { const v = verify(kind, edit); chk(v.code === 9 && v.err.includes(field), id, t, `exit=${v.code} ${v.err.slice(0, 300)}`); };

for (const k of ["opening", "closing", "handoff"]) { const v = verify(k); chk(v.code === 0 && v.out.includes("coincidono con git"), `OK-${k}`, "card completa: PASS", v.err); chk(!/\{\{|undefined/.test(v.html.split("<style>")[0]), `HTML-${k}`, "nessun segnaposto ne' undefined nella card"); }
/* ogni campo che la card mostra, se tolto o vuoto, ferma il controllo: l'elenco viene dal modello di prova, non e' scritto a mano */
for (const k of ["opening", "closing", "handoff"]) {
  const tpl = ["card-shell.html", `kinds/${k}.parts.html`].map(f => readFileSync(join(CARD, f), "utf8").replace(/<!--(?!#)[\s\S]*?-->/g, "")).join("") + (k === "opening" ? "{{DIRTY}}" : "") + "{{PROJECT_LABEL}}{{PC}}{{TIPO}}";
  const show = new Set([...tpl.matchAll(/\{\{([A-Z_]+)\}\}/g)].map(m => m[1])), keys = Object.keys(base(k).scalars).filter(x => show.has(x) && x !== "SESSION"), miss = [];
  for (const x of keys) for (const v of [undefined, "", " "]) { const r = verify(k, (m, s) => { if (v === undefined) delete s[x]; else s[x] = v; }); if (r.code === 0) miss.push(`${x}=${JSON.stringify(v)}`); }
  chk(!miss.length && keys.length > 12, `VUOTI-${k}`, `${keys.length} campi mostrati, tolti o vuoti: sempre fermata`, miss.join(" "));
}
no("S6-VERA", "opening", (m, s) => { s.DATE_TIME = "da aggiornare all'apertura"; s.BRANCH_HEAD = "main · da misurare all'apertura"; for (const x of ["PC_PARITY", "LAST_COMMIT_HASH", "LAST_COMMIT_DATE", "LAST_COMMIT_MSG", "LL_LIST", "TIPO"]) delete s[x]; }, "PC_PARITY", "la card di ST-Trader S6 com'era: fermata");
const at = (min) => stamp(new Date(Date.now() + min * 60000));
no("ORA-GMT", "opening", (m, s) => { s.DATE_TIME = at(-60); }, "DATE_TIME", "ora indietro di un'ora (GMT d'inverno)");
no("ORA-GMT2", "closing", (m, s) => { s.DATE_TIME = at(-120); }, "DATE_TIME", "ora indietro di due ore (GMT d'estate)");
no("ORA-AVANTI", "opening", (m, s) => { s.DATE_TIME = at(20); }, "DATE_TIME", "ora nel futuro");
chk(verify("opening", (m, s) => { s.DATE_TIME = at(-20); }).code === 0, "ORA-20", "card di 20 minuti fa: PASS");
no("ORA-FORMATO", "opening", (m, s) => { s.DATE_TIME = "stasera"; }, "DATE_TIME", "ora non leggibile");
chk(stamp(new Date("2026-12-22T19:04:00Z")).startsWith("2026-12-22 · 20:04") && stamp(new Date("2026-07-01T22:30:00Z")).startsWith("2026-07-02 · 00:30"), "FUSO", "ora italiana d'inverno e d'estate");
for (const v of ["—", "-", "n/d", "TODO", "...", "?"]) no(`SEGN ${v}`, "opening", (m, s) => { s.PC_PARITY = v; }, "PC_PARITY", "segnaposto");
no("DA-VERIF", "opening", (m, s) => { s.PC_PARITY = "PREDATOR = GitHub da verificare"; }, "PC_PARITY", "parita' da verificare");
no("HASH-FINTO", "opening", (m, s) => { s.LAST_COMMIT_HASH = "(chiusura S5)"; }, "LAST_COMMIT_HASH", "hash che non e' un hash");
no("HASH-VECCHIO", "opening", (m, s) => { s.LAST_COMMIT_HASH = "abcdef1"; }, "LAST_COMMIT_HASH", "hash diverso da git");
no("RAMO", "opening", (m, s) => { s.BRANCH_HEAD = `dev · ${H}`; }, "BRANCH_HEAD", "ramo diverso da git");
no("DATA-COMMIT", "closing", (m, s) => { s.LAST_COMMIT_DATE = "2020-01-01 10:00"; }, "LAST_COMMIT_DATE", "data del commit diversa da git");
no("SS7", "closing", (m, s) => { s.NEXT_SESSION = "7"; }, "NEXT_SESSION", "designatore incompleto");
chk(verify("closing").html.includes("handoff S7:") , "S7", "la chiusura mostra S7, non SS7");
no("PCT", "opening", (m, s) => { s.PROGRESS_PCT = "90"; }, "PROGRESS_PCT", "percentuale che non torna");
no("CONTI", "closing", (m, s) => { s.DONE_COUNT = "4"; }, "DONE_COUNT", "numero di voci sbagliato");
no("PRIO-0", "opening", (m) => { m.priorities = []; }, "PRIORITIES", "nessuna priorita'");
no("PRIO-2", "opening", (m) => { m.priorities[1].on = true; }, "priorities", "due priorita' accese");
no("PRIO-V", "opening", (m) => { m.priorities[1].title = ""; }, "priorities[1].title", "priorita' senza titolo");
no("PC", "opening", (m) => { m.pc = ""; }, "pc", "nessun PC acceso");
no("PULL", "opening", (m) => { m.pull = "ok"; }, "pull", "nessun pull acceso");
no("TIPO", "closing", (m) => { m.tipo = "A"; }, "tipo", "tipo acceso diverso da quello scritto");
no("CK", "opening", (m) => { delete m.checklist; }, "CHECKLIST_MILESTONES", "checklist assente e non dichiarata");
chk(verify("opening", (m, s) => { delete m.checklist; for (const x of ["CK_DONE", "CK_TOTAL", "PROGRESS_PCT"]) delete s[x]; m.checklistAssente = "progetto nuovo"; }).code === 0, "CK-DICH", "checklist assente e dichiarata: PASS");
{ const v = verify("closing", (m) => { m.commits = []; }); chk(v.code === 0 && v.html.includes("Commit generati — 0") && v.html.includes("nessun commit in questa sessione"), "0-COMMIT", "chiusura senza commit: PASS e detto in chiaro", v.err); }
chk(verify("opening", null, []).out.includes("NON confrontato"), "NO-REPO", "senza --repo lo dichiara");
{ const e = join(D, "vuoto"); mkdirSync(e); git(e, "init", "-q", "-b", "main"); const n0 = (m, s) => { s.LAST_COMMIT_HASH = s.LAST_COMMIT_DATE = s.LAST_COMMIT_MSG = "nessuno"; s.BRANCH_HEAD = "main · nessun commit"; };
  chk(verify("opening", n0, [`--repo=${e}`]).code === 0, "REPO-NUOVO", "repository senza commit: PASS con \"nessuno\""); chk(verify("opening", n0).code === 9, "REPO-FALSO", "\"nessuno\" con un commit presente: fermata"); }
{ const v = verify("opening", (m, s) => { s.DATE_TIME = "x"; }); const r = run(join(CARD, "render-card.mjs"), [v.f, "--stamp", "--complete", "--scope-kind=opening", "--scope-project=p-d", "--scope-session=S6"], { env: { ...process.env, TZ: "UTC" } });
  chk(r.code === 0 && JSON.parse(readFileSync(v.f, "utf8")).scalars.DATE_TIME === stamp(), "STAMP", "--stamp scrive l'ora italiana anche con il processo in UTC", r.err); }
const si = (id, kind, edit, t) => { const v = verify(kind, edit); chk(v.code === 0, id, t, v.err.slice(0, 300)); };
{ const e = join(D, "msg"); mkdirSync(e); git(e, "init", "-q", "-b", "main"); git(e, "commit", "-q", "--allow-empty", "-m", "DOCS: voci da verificare, opzione --slug=<slug> (chiusura D6)"); const h = git(e, "rev-parse", "--short=7", "HEAD"), d = git(e, "log", "-1", "--date=format:%Y-%m-%d %H:%M", "--format=%ad");
  const f = (msg) => verify("opening", (m, s) => { s.LAST_COMMIT_HASH = h; s.LAST_COMMIT_DATE = d; s.BRANCH_HEAD = "main " + h; s.LAST_COMMIT_MSG = msg; }, [`--repo=${e}`]);
  let v = f("DOCS: voci da verificare, opzione --slug=<slug> (chiusura D6)"); chk(v.code === 0, "MSG-VERO", "messaggio di commit con parole come 'da verificare': PASS", v.err);
  v = f("DOCS: voci da verificare…"); chk(v.code === 0, "MSG-CORTO", "messaggio accorciato: PASS", v.err); v = f("altro messaggio"); chk(v.code === 9 && v.err.includes("LAST_COMMIT_MSG"), "MSG-FALSO", "messaggio diverso da git: fermata", v.err); }
no("GRAFFE", "opening", (m) => { m.priorities[0].fai = "cambiare {{DATE_TIME}}"; }, "senza graffe", "sigla fra graffe nel testo: fermata con il rimedio");
no("BACKUP-SI", "closing", (m) => { m.backup = "Si"; }, "backup", "backup scritto Si senza accento: non diventa No");
no("BACKUP-0", "closing", (m) => { delete m.snap; }, "snap", "snapshot non dichiarato");
no("RISCHIO", "opening", (m) => { m.priorities[1].risk = "alto"; }, "risk", "rischio alto non diventa basso");
no("CK-ZERO", "opening", (m, s) => { s.CK_DONE = "0"; s.CK_TOTAL = "0"; }, "PROGRESS_PCT", "percentuale su checklist vuota");
no("CK-VOCE", "closing", (m) => { m.checklist[0].items[0].text = ""; }, "items[0].text", "voce di checklist vuota");
no("ECO", "opening", (m) => { m.ECO_SUMMARY = "x"; m.ecosystem = [{ name: "a", state: "", meta: "m", date: "d" }]; }, "ecosystem[0].state", "riga dell'ecosistema incompleta");
si("BA-S", "closing", (m, s) => { s.NEXT_SESSION = "BA-S7"; }, "designatore BA-S7: PASS");
chk(verify("opening", (m, s) => { delete m.checklist; for (const x of ["CK_DONE", "CK_TOTAL", "PROGRESS_PCT"]) delete s[x]; m.checklistAssente = "progetto nuovo"; }).html.includes("Avanzamento non misurato: progetto nuovo"), "CK-MOTIVO", "il motivo della checklist assente si legge nella card");
{ const m = base("opening"), f = join(D, "bom.json"), c = join(D, "bom.html"), a = ["--kind=opening", "--project=p-d", "--session=S6", `--model=${f}`, `--card=${c}`, `--repo=${repo}`]; writeFileSync(f, "\uFEFF" + JSON.stringify(m));
  const r = run(join(CARD, "render-card.mjs"), [f, `--out=${c}`, "--scope-kind=opening", "--scope-project=p-d", "--scope-session=S6"]); chk(r.code === 0 && r.out === "" && run(join(CARD, "verify-card.mjs"), a).code === 0, "OUT-BOM", "--out in UTF-8 e modello con BOM: PASS", r.err);
  writeFileSync(c, readFileSync(c, "utf8"), "utf16le"); const v = run(join(CARD, "verify-card.mjs"), a); chk(v.code === 6 && v.err.includes("--out"), "UTF16", "card in UTF-16: fermata con il rimedio", v.err); }
/* hook di apertura: modello preparato non misurato -> nessuna card, quella vecchia svuotata; modello completo -> card pronta */
{ const e = join(D, "SteelWolf_Empire"), hub = join(e, "hub", "steelwolf-empire-hub", "_status"), d = join(e, "steelwolf-prova"), b = join(d, "SESSION_BRIEFINGS"); mkdirSync(hub, { recursive: true }); mkdirSync(b, { recursive: true });
  writeFileSync(join(hub, "_PROJECTS_INDEX.yaml"), "projects:\n  - slug: steelwolf-prova\n    repo: steelwolf-prova\n    session_log: SESSION_LOG.md\n    briefings: steelwolf-prova/SESSION_BRIEFINGS\n    session_prefix: \"\"\n    branch: main\n    desk: ST-Prova\n    desk_mount: steelwolf-prova\n    domain: steelwolf\n    swe_writes: true\n");
  const go = (edit) => { const m = base("opening"); m.scope.project = "steelwolf-prova"; edit(m.scalars); writeFileSync(join(b, "S6_OPEN.md"), "# S6\n```swe-model\n" + JSON.stringify(m) + "\n```\n"); const env = { ...process.env, CLAUDE_PROJECT_DIR: d }; delete env.CLAUDE_CODE_WORKSPACE_HOST_PATHS; return run(join(SWE, "hooks", "session-start.js"), [], { cwd: d, env }); };
  const f = join(d, ".swe-open-card.html"); let r = go(() => {});
  chk(r.out.includes("card_ready: " ) && !r.out.includes("card_ready: no") && readFileSync(f, "utf8").includes("ST-Prova"), "HOOK-OK", "modello completo: card pronta", r.out.slice(0, 700));
  r = go((s) => { s.DATE_TIME = "da aggiornare"; delete s.PC_PARITY; });
  chk(r.code === 0 && r.out.includes("card_ready: no") && r.out.includes("card_incomplete:") && r.out.includes("livello L2") && !readFileSync(f, "utf8").includes("ST-Prova"), "HOOK-NO", "modello non misurato: nessuna card, la vecchia svuotata, istruzioni L2", r.out.slice(0, 900));
  const ix = join(hub, "_PROJECTS_INDEX.yaml"), codice = "00000000-0000-4000-8000-000000000000"; writeFileSync(ix, readFileSync(ix, "utf8") + `    card_page: ${codice}\n`); r = go(() => {});
  chk(r.code === 0 && r.out.includes("(card v2 accesa)") && r.out.includes(`${codice} dell'index e' solo l'interruttore`), "HOOK-V2", "card nuova accesa: l'avviso vero dice che il codice e' l'interruttore", r.out.slice(0, 1500)); }
/* S239 (L11.124): card resa con una copia del plugin e controllata con un'altra, con fine riga diversi */
{ const eol = (nome, fine) => { const d = join(D, nome); cpSync(CARD, d, { recursive: true }); for (const f of ["card-core.css", "card-behavior.js", "card-shell.html", "card-blocks.html", "kinds/opening.parts.html", "kinds/closing.parts.html", "kinds/handoff.parts.html"]) writeFileSync(join(d, f), readFileSync(join(d, f), "utf8").replace(/\r\n/g, "\n").replace(/\n/g, fine)); return d; };
  const W = eol("copia-crlf", "\r\n"), U = eol("copia-lf", "\n");
  for (const [id, a, b] of [["EOL-1", W, U], ["EOL-2", U, W]]) for (const k of ["opening", "closing", "handoff"]) { const f = join(D, `${id}${k}.json`), c = join(D, `${id}${k}.html`); writeFileSync(f, JSON.stringify(base(k))); run(join(a, "render-card.mjs"), [f, `--out=${c}`, `--scope-kind=${k}`, "--scope-project=p-d", "--scope-session=S6"]);
    const v = run(join(b, "verify-card.mjs"), [`--kind=${k}`, "--project=p-d", "--session=S6", `--model=${f}`, `--card=${c}`, `--repo=${repo}`]); chk(v.code === 0, `${id}-${k}`, "copie con fine riga diverso: PASS", v.err);
    if (id === "EOL-1") { const ver = () => run(join(b, "verify-card.mjs"), [`--kind=${k}`, "--project=p-d", "--session=S6", `--model=${f}`, `--card=${c}`, `--repo=${repo}`]), buona = readFileSync(c, "utf8");
      writeFileSync(c, buona.replace(/\n/g, "\r\n")); const w = ver(); chk(w.code === 0, `EOL-CARD-${k}`, "card resa da una copia vecchia, con fine riga Windows: PASS", w.err);
      writeFileSync(c, buona.replace("ST-Prova", "ST-Altra")); chk(ver().code === 6, `EOL-MANO-${k}`, "card cambiata a mano: sempre fermata"); } } }
/* S239 (L11.125): cio' che serve a una scrivania con le guardie sta nei tre comandi e nell'avviso di inizio sessione */
{ const manca = []; for (const c of ["start", "end", "cycle"]) { const t = readFileSync(join(SWE, `commands/${c}.md`), "utf8"); for (const x of ["prima solo i file", "da una copia nella cartella di uscita", "Mai il codice `card_page`", "al coordinatore"]) if (!t.includes(x)) manca.push(`${c}: ${x}`); } chk(!manca.length, "GUARDIE", "istruzioni per le scrivanie con guardie in start, end e cycle", manca.join(" | "));
  const h = readFileSync(join(SWE, "hooks/session-start.js"), "utf8"); chk(!h.includes("e' la pagina privata ${page}") && h.includes("solo l'interruttore"), "INTERRUTTORE", "l'avviso non indica card_page come pagina della card"); }
{ const src = (f) => readFileSync(join(SWE, f), "utf8"), end = src("skills/end/SKILL.md"), q = end.slice(end.indexOf("## §0-quater"), end.indexOf("## §0-quinquies"));
  chk(q.indexOf("verify-card.mjs --project") > 0 && q.indexOf("verify-card.mjs --project") < q.indexOf("mostra la card con `show_widget`"), "ORDINE", "skill end: il controllo viene prima di mostrare la card"); }
console.log(`\n${n - ko}/${n} PASS${ko ? `, ${ko} FAIL` : ""}`); process.exit(ko ? 1 : 0);
