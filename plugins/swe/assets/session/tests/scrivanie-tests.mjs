/* Prove dell'indipendenza delle scrivanie (S233, ADR-051): scheda di casa nel gate, OPEN a sessione aperta, raccolta.
 * Chiamate da run-tests.mjs con --runs. Repository git sintetici sotto --runs; nessuna cancellazione, nessun repo reale. */
import { readFileSync, writeFileSync, mkdirSync, existsSync, symlinkSync, renameSync, chmodSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { sameLocation, todayIn } from "../policy.mjs";
import { parseEsiti, esitoDentro, deliver } from "../sw-raccolta.mjs";
export const IDS = ["HS1","HS2","HS3","HS4","HS5","HS6","HS7","HS8","HS9","HS10","HS11","HS12","HS13","HS14","HS15","HS16","HS17","HE1","OP1","OP2","OP3","OP4","OP5","OP6","OP7","ML1","EN1","EN2","RA1","RA2","RA3","RA4","RA5","RA6","RA7","RA8","RA9","RA10","RA11","RA12","RA13","RA14","RA15","RA16","HS18","HS19","HS20","HS21","OP8","OP9","OP10","RA17","RA18","RA19","RA20","RA21","RA22","HS22","HS23","DL1","DL2","DL3","DL4","DL5","DL6","DL7","DL8","DL9","DL10","DL11","DL12","DL13","HS24","DL14","CX1","CX2","CX3","CX4","CX5","CX6","CX7","CX8","CX9","CX10","CX11","CX12","CX13","CX14","CX15","CX16","CX17","CX18","CX19","CX20"];
export function scrivanieTests({ base, chk, skipped, runGate, sessionDir }) {
  let k = 0; const mk = (t) => { if (/[^\w.-]/.test(t)) throw new Error(`nome di cartella non valido su Windows: "${t}"`); const d = join(base, "scr-" + t + "-" + Date.now() + "-" + (k++)); mkdirSync(d, { recursive: true }); return d; };
  const put = (f, s) => { mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, s); };
  const G = (cwd, a) => execFileSync("git", ["-C", cwd, "-c", "core.autocrlf=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } }).trim();
  const REG = (n) => `<!-- STATO NUMERAZIONE -->\nULTIMO NUMERO OCCUPATO : S${n}\nULTIMA SESSIONE CHIUSA : S${n}\nPROSSIMO NUMERO LIBERO : S${n + 1}\n\n## 2026-01-02 | Tipo A | S${n} - prova\n\ntesto\n`;
  const CARD = (n, o = {}) => { const v = { project: "p-d", desk: "ST-Prova Due", last_session: `S${n}`, date: "2026-01-02", status: "green", next: `"S${n + 1}: avanti"`, done: "[fatto]", ...o }; return Object.entries(v).filter(([, x]) => x !== null).map(([a, x]) => `${a}: ${x}\n`).join(""); };
  const ent = (slug, repo) => `  - slug: ${slug}\n    repo: ${repo}\n    session_log: SESSION_LOG.md\n    briefings: ${repo}/SESSION_BRIEFINGS\n    session_prefix: ""\n    branch: dev\n    swe_writes: true\n    session_gate: enforce\n`;
  const H = "hub/steelwolf-empire-hub";
  const world = (t) => { const d = mk(t); put(join(d, H, "_status", "_PROJECTS_INDEX.yaml"), "projects:\n" + ent("p-hub", H) + ent("p-d", "p-d"));
    mkdirSync(join(d, H, "SESSION_BRIEFINGS"), { recursive: true }); mkdirSync(join(d, "p-d", "SESSION_BRIEFINGS"), { recursive: true }); return d; };
  const close = (d, slug = "p-d", n = 45) => runGate([`--root=${d}`, `--slug=${slug}`, "--mode=close", `--session=S${n}`]);

  /* ---------- scheda di casa ---------- */
  const home = (t, card, hubCard = null) => { const d = world(t), r = join(d, "p-d"); put(join(r, "SESSION_LOG.md"), REG(45)); put(join(r, "SESSION_BRIEFINGS", "S45_OPEN.md"), "");
    if (card !== null) put(join(r, "_session", "status.yaml"), card); if (hubCard !== null) put(join(d, H, "_status", "p-d.yaml"), hubCard); return d; };
  const neg = (id, desc, d, re, n = 45) => { const g = close(d, "p-d", n); chk(g.code === 2 && re.test(g.out) && !/CLOSE PASS/.test(g.out), id, desc, `      exit=${g.code}`); };
  let g = close(home("HS1", CARD(45)));
  chk(g.code === 0 && /CLOSE PASS S45/.test(g.out) && /"statusHome":true/.test(g.out), "HS1", "scheda di casa valida, nessuna scheda nell'Hub: CLOSE PASS senza toccare l'Hub", `      exit=${g.code}`);
  g = close(home("HS2", null, CARD(45)));
  chk(g.code === 0 && /"statusHome":false/.test(g.out), "HS2", "scheda di casa assente: vale quella dell'Hub, come prima", `      exit=${g.code}`);
  neg("HS3", "scheda di casa assente e Hub fermo a S44 (file sparito per errore): STOP", home("HS3", null, CARD(44)), /CLOSE_STATUS_STALE/);
  neg("HS4", "scheda di casa vecchia, Hub aggiornato: vale quella di casa -> STOP", home("HS4", CARD(44), CARD(45)), /CLOSE_STATUS_STALE/);
  neg("HS5", "project di un altro progetto", home("HS5", CARD(45, { project: "p-altro" })), /CLOSE_STATUS_PROJECT/);
  neg("HS6", "senza desk", home("HS6", CARD(45, { desk: null })), /CLOSE_STATUS_FIELD\].*desk/);
  neg("HS7", "senza status", home("HS7", CARD(45, { status: null })), /CLOSE_STATUS_FIELD\].*status/);
  neg("HS8", "status fuori elenco (blue)", home("HS8", CARD(45, { status: "blue" })), /status = blue/);
  neg("HS9", "oltre 8 KB", home("HS9", CARD(45) + "notes: \"" + "x".repeat(8200) + "\"\n"), /CLOSE_STATUS_SIZE/);
  neg("HS10", "YAML non valido in un'altra chiave", home("HS10", CARD(45) + "notes: [a, {b\n"), /CLOSE_STATUS_NEXT_INVALID/);
  neg("HS11", "branch e head scritti a mano nella scheda", home("HS11", CARD(45) + "branch: dev\nhead: 1234567\n"), /head non va nella scheda/);
  neg("HS12", "marcatore di documento YAML (---)", home("HS12", "---\n" + CARD(45)), /marcatori di documento/);
  neg("HS13", "byte non UTF-8", home("HS13", Buffer.concat([Buffer.from(CARD(45) + "notes: \""), Buffer.from([0xe8]), Buffer.from("\"\n")])), /CLOSE_STATUS_ENCODING/);
  { const d = home("HS14", null, CARD(45)); mkdirSync(join(d, "p-d", "_session", "status.yaml"), { recursive: true }); neg("HS14", "status.yaml e' una cartella: STOP, non 'assente'", d, /CLOSE_STATUS_NOT_FILE/); }
  { const d = home("HS15", null, CARD(45)); mkdirSync(join(d, "p-d", "_session"), { recursive: true });
    let ok = true; try { symlinkSync(join(d, H, "_status", "p-d.yaml"), join(d, "p-d", "_session", "status.yaml")); } catch { ok = false; }
    if (ok) neg("HS15", "status.yaml e' un collegamento alla scheda dell'Hub: STOP", d, /CLOSE_STATUS_NOT_FILE/); else skipped("HS15", "status.yaml come collegamento", "collegamenti simbolici non permessi su questo sistema"); }
  { const d = world("HS16"), r = join(d, H); put(join(r, "SESSION_LOG.md"), REG(45)); put(join(r, "SESSION_BRIEFINGS", "S45_OPEN.md"), ""); put(join(r, "_status", "p-hub.yaml"), CARD(45, { project: "p-hub" }));
    const a = close(d, "p-hub"); put(join(r, "_session", "status.yaml"), CARD(45, { project: "p-hub" })); const b = close(d, "p-hub");
    chk(a.code === 0 && b.code === 2 && /CLOSE_STATUS_HUB_HOME/.test(b.out), "HS16", "progetto dell'Hub: PASS con _status/, STOP se nell'Hub compare _session/status.yaml", `      exit=${a.code},${b.code}`); }
  g = close(home("HS17", "\ufeff" + CARD(45).replace(/\n/g, "\r\n")));
  chk(g.code === 0, "HS17", "scheda scritta da PowerShell 5.1 (BOM e CRLF): accettata", `      exit=${g.code}`);

  /* revisione sw-code-reviewer S233 */
  neg("HS22", "done assente", home("HS22", CARD(45, { done: null })), /CLOSE_STATUS_DONE/);
  neg("HS23", "done vuoto", home("HS23", CARD(45, { done: "[]" })), /CLOSE_STATUS_DONE/);
  neg("HS24", "done con voce vuota", home("HS24", CARD(45, { done: "\n  - \"\"" })), /CLOSE_STATUS_DONE/);
  { const ko = []; for (const [k, v] of [["project", "p-d"], ["desk", "ST-Prova Due"], ["last_session", "S45"], ["date", "2026-01-02"], ["status", "green"]]) { const x = close(home("CX6" + k, CARD(45, { [k]: v + "\n  # nota\n\n  altro" }))), y = close(home("CX6b" + k, CARD(45, { [k]: v + "\n  altro" }))); if (x.code !== 2 || y.code !== 2 || !/continua sulla riga dopo/.test(y.out)) ko.push(k); }
    const bene = close(home("CX6ok", CARD(45, { status: "green   # commento\n  # altro commento" })));
    chk(!ko.length && bene.code === 0, "CX6", "campi obbligatori che continuano sulla riga dopo (per PyYAML 'green red'): STOP; un commento sotto resta ammesso", `      ${ko.join(",")} ${bene.code}`); }
  { const ko = ["\\U00110000", "\\UFFFFFFFF", "\\uD800"].filter(e => { const x = close(home("CX7", CARD(45) + `notes: "a ${e} b"\n`)); return x.code !== 2 || !/non e' un carattere valido/.test(x.out); }), bene = close(home("CX7ok", CARD(45) + 'notes: "\\U0001F600 \\u00e8"\n'));
    chk(!ko.length && bene.code === 0, "CX7", "escape oltre U+10FFFF o surrogati in un altro campo: STOP; quelli validi passano", `      ${ko.join(",")} ${bene.code}`); }
  { const d = home("CX8", null, CARD(45)); put(join(d, "p-d", "_session"), "sono un file\n"); neg("CX8", "_session e' un file: STOP, non 'scheda assente'", d, /CLOSE_STATUS_UNREADABLE/); }
  { const d = home("CX16", null, CARD(45)); let ok = true; try { symlinkSync(join(d, "sparita"), join(d, "p-d", "_session")); } catch { ok = false; }
    if (ok) neg("CX16", "_session e' un collegamento con destinazione sparita: STOP", d, /CLOSE_STATUS_UNREADABLE/); else skipped("CX16", "_session collegamento rotto", "collegamenti simbolici non permessi su questo sistema"); }
  { const ko = [["status", "green\n \u00a0"], ["done", "[fatto? ]"], ["done", "[a, fatt? o]"], ["desk", "ST\u2003Due"], ["pending", "[2026-02-30]# c"], ["a12:30 ", "0x_"]].filter(([k, v]) => close(home("CX12", CARD(45, { [k]: v }))).code !== 2), bene = close(home("CX12ok", CARD(45) + "notes: perche' no? si\n"));
    chk(!ko.length && bene.code === 0, "CX12", "spazio speciale o '?' in una lista in linea (PyYAML legge altro o si ferma): STOP", `      ${JSON.stringify(ko)} ${bene.code}`); }
  { const ko = ["[]  # vedi [nota]", '\n  - " "', "\n  - null  # x", "\n  - NULL", "\n  - # solo commento", "\n  - - ~", "\n  - ' '", "\n  -", "\n  - ~", '["", " "]'].filter(v => close(home("CX9", CARD(45, { done: v }))).code !== 2), bene = ['\n  - "è fatto"', '\n  - " #123"', '\n  - "#123 chiuso"', "\n  - corretto #123", "\n  - null#123", "\n  - ~#123", "\n  - -null", "\n  - nUll", '\n  - "\\u00e8"', "[a, b]  # nota", "[a, b]  # non c'e' altro", "  # nota\n  - fatto", "\n- fatto", '\n  - ref: S45-a\n    note: ok', "[a, b]", '\n  - ""\n  - fatto'].filter(v => close(home("CX9ok", CARD(45, { done: v }))).code !== 0);
    chk(!ko.length && !bene.length, "CX9", "done con sole voci vuote o di spazi: STOP; almeno una voce vera: passa", `      ko=${JSON.stringify(ko)} bene=${JSON.stringify(bene)}`); }
  neg("HS18", "data inesistente senza virgolette in un altro campo: PyYAML la rifiuta", home("HS18", CARD(45) + "pending:\n  - 2026-02-30\n"), /data inesistente/);
  neg("HS19", "chiave << senza virgolette", home("HS19", CARD(45) + "<<: x\n"), /valore speciale YAML|CLOSE_STATUS_NEXT_INVALID/);
  neg("HS20", "desk: null non e' un nome", home("HS20", CARD(45, { desk: "null" })), /CLOSE_STATUS_FIELD\].*desk/);
  { const d = home("HS21", null, CARD(45)); put(join(d, "p-d", "_session", "Status.yaml"), CARD(45)); neg("HS21", "nome con maiuscole diverse (visto solo da Windows): STOP", d, /CLOSE_STATUS_NAME/); }

  /* ---------- OPEN a sessione aperta ---------- */
  const prep = (t) => { const d = world(t), r = join(d, "p-d"); G(d, ["init", "-q", "-b", "dev", r]); put(join(r, "SESSION_LOG.md"), REG(45)); put(join(r, "SESSION_BRIEFINGS", "S46_OPEN.md"), "# S46\n");
    G(r, ["add", "-A"]); G(r, ["commit", "-q", "-m", "chiusura"]); const h = G(r, ["rev-parse", "HEAD"]);
    put(join(r, "_session", "receipts", "p-d_S45_CLOSE.json"), JSON.stringify({ kind: "session-close", project: "p-d", session: "S45", branch: "dev", head: h, remote: h, files: ["SESSION_LOG.md", "SESSION_BRIEFINGS/S46_OPEN.md"] }));
    G(r, ["add", "-A"]); G(r, ["commit", "-q", "-m", "ricevuta"]); return { d, r, a: [`--root=${d}`, "--slug=p-d"], rc: join(r, "_session", "receipts", "p-d_S46.json") }; };
  const opened = (t) => { const p = prep(t); const c = runGate([...p.a, "--mode=commit", "--session=S46"]); if (c.code !== 0) throw new Error("apertura di prova fallita: " + c.out); writeFileSync(join(p.r, "SESSION_BRIEFINGS", "S46_OPEN.md"), "# S46\n\n## Apertura confermata\n"); return p; };
  const isOpen = (x) => x.code === 0 && /OPEN S46/.test(x.out) && /"status":"open"/.test(x.out) && !/PASS S46/.test(x.out), isStop = (x) => x.code === 2 && !/(OPEN|PASS) S46 /.test(x.out);
  let p = prep("HE1"); put(join(p.r, "_session", "ESITI_NOTE.md"), "| data | nota | stato | commit | testo |\n");
  g = runGate([...p.a, "--mode=check"]); const he = g.code === 0 && /PASS S46/.test(g.out);
  runGate([...p.a, "--mode=commit", "--session=S46"]); g = runGate([...p.a, "--mode=check"]);
  chk(he && isOpen(g), "HE1", "_session/ESITI_NOTE.md non pubblicato: prima dell'apertura PASS, a sessione aperta OPEN", `      exit=${g.code}`);
  p = opened("OP1"); g = runGate([...p.a, "--mode=check"]);
  chk(isOpen(g), "OP1", "briefing preparato e poi aggiornato in apertura (caso reale S232 e S233): OPEN, non STOP", `      exit=${g.code}`);
  put(join(p.r, "SESSION_BRIEFINGS", "DA_PROGETTI_p-d_2026-01-02_x.md"), "nota\n"); g = runGate([...p.a, "--mode=check"]);
  chk(isOpen(g), "OP2", "nota DA_* scritta a sessione aperta: resta OPEN (L9.54)", `      exit=${g.code}`);
  const g2 = runGate([...p.a, "--mode=commit", "--session=S46"]);
  chk(g2.code === 2, "OP3", "OPEN non e' un via libera: secondo commit rifiutato", `      exit=${g2.code}`);
  p = opened("OP4"); writeFileSync(p.rc, JSON.stringify({ ...JSON.parse(readFileSync(p.rc, "utf8")), registryPath: "/altrove/SESSION_LOG.md" })); g = runGate([...p.a, "--mode=check"]);
  chk(isStop(g), "OP4", "NEGATIVO: receipt con un altro percorso di registro -> STOP", `      exit=${g.code}`);
  p = opened("OP5"); writeFileSync(join(p.r, "_session", "receipts", "copia p-d_S46.json"), readFileSync(p.rc)); g = runGate([...p.a, "--mode=check"]);
  chk(isStop(g) && /piu' receipt di apertura/.test(g.out), "OP5", "NEGATIVO: due receipt di apertura per lo stesso numero -> STOP", `      exit=${g.code}`);
  p = opened("OP6"); put(join(p.r, "_session", "receipts", "p-d_S46_CLOSE.json"), JSON.stringify({ kind: "session-close", project: "p-d", session: "S46" })); g = runGate([...p.a, "--mode=check"]);
  chk(isStop(g) && /NEXT_ALREADY_RECORDED/.test(g.out), "OP6", "NEGATIVO: esiste gia' una ricevuta di chiusura di S46 -> STOP", `      exit=${g.code}`);
  p = prep("OP7"); writeFileSync(join(p.r, "SESSION_BRIEFINGS", "S46_OPEN.md"), "a mano\n"); g = runGate([...p.a, "--mode=check"]); const c7 = runGate([...p.a, "--mode=commit", "--session=S46"]);
  chk(isStop(g) && c7.code === 2, "OP7", "NEGATIVO: briefing cambiato PRIMA dell'apertura, senza receipt -> STOP anche in commit, come prima", `      exit=${g.code},${c7.code}`);
  p = prep("OP8"); renameSync(join(p.r, "SESSION_BRIEFINGS", "S46_OPEN.md"), join(p.d, "parcheggiato.md")); runGate([...p.a, "--mode=commit", "--session=S46"]); g = runGate([...p.a, "--mode=check"]);
  chk(isOpen(g), "OP8", "receipt scritto e briefing non ancora: OPEN, mai un secondo PASS", `      exit=${g.code}`);
  { const ko = []; for (const [nome, over] of [["sessione", { session: "S45" }], ["progetto", { project: "p-altro" }]]) for (const conBriefing of [false, true]) {
      p = prep("CX10"); if (!conBriefing) renameSync(join(p.r, "SESSION_BRIEFINGS", "S46_OPEN.md"), join(p.d, "parcheggiato.md")); runGate([...p.a, "--mode=commit", "--session=S46"]); writeFileSync(p.rc, JSON.stringify({ ...JSON.parse(readFileSync(p.rc, "utf8")), ...over }));
      g = runGate([...p.a, "--mode=check"]); if (!isStop(g) || !/OPEN_RECEIPT_INCOHERENT/.test(g.out)) ko.push(nome + conBriefing); }
    chk(!ko.length, "CX10", "receipt canonico di S46 con dentro un'altra sessione o un altro progetto: STOP, mai un secondo PASS", `      ${ko.join(",")}`); }
  p = prep("CX13"); put(join(p.r, "_session", "receipts", "strano.json"), "null"); g = runGate([...p.a, "--mode=commit", "--session=S46"]); const pB = prep("CX13b"); put(pB.rc, JSON.stringify({ kind: "session-number", project: "p-d", session: "S45" })); const gB = runGate([...pB.a, "--mode=commit", "--session=S46"]);
  chk(g.code === 0 && gB.code === 2 && /OPEN_RECEIPT_INCOHERENT/.test(gB.out), "CX13", "commit: un JSON 'null' non lo fa cadere; receipt canonico con un'altra sessione -> STOP", `      exit=${g.code},${gB.code}`);
  p = opened("CX11"); renameSync(p.rc, join(p.r, "_session", "receipts", "copia di p-d_S46.json")); g = runGate([...p.a, "--mode=check"]);
  chk(isOpen(g), "CX11", "unico receipt coerente ma rinominato, briefing presente: OPEN come senza briefing", `      exit=${g.code}`);
  p = prep("OP9"); renameSync(join(p.r, "SESSION_BRIEFINGS", "S46_OPEN.md"), join(p.d, "parcheggiato.md")); put(join(p.r, "_session", "receipts", "p-d_S46_CLOSE.json"), JSON.stringify({ kind: "session-close", project: "p-d", session: "S46" })); g = runGate([...p.a, "--mode=check"]);
  chk(isStop(g) && /NEXT_ALREADY_RECORDED/.test(g.out), "OP9", "NEGATIVO: ricevuta di chiusura di S46 senza briefing -> STOP, non PASS", `      exit=${g.code}`);
  p = opened("OP10"); put(join(p.r, "SESSION_BRIEFINGS", "S46-STATO.md"), "x\n"); g = runGate([...p.a, "--mode=check"]);
  chk(isStop(g), "OP10", "NEGATIVO: S46-STATO.md (trattino) accanto al briefing -> STOP prudente come GP21", `      exit=${g.code}`);
  const m = "/mnt/E/p/LOG.md";
  chk(sameLocation("/sessions/aa-1" + m, "/sessions/bb-2" + m) && sameLocation("/x/L", "/x/L") && !sameLocation("/sessions/aa" + m, "/sessions/bb/mnt/E/q/LOG.md") && !sameLocation("/sessions/aa" + m, "/altro/aa" + m) && !sameLocation("/x/L", "/y/L") && !sameLocation(undefined, undefined),
    "ML1", "percorsi: si ignora solo l'id di montaggio /sessions/<id>/mnt/, ogni altra differenza resta");

  /* ---------- esiti ---------- */
  const T = "# Esiti\n\n| data | nota | stato | commit | testo |\n|---|---|---|---|---|\n";
  const e = parseEsiti(T + "| 2026-01-01 | `DA_HUB_p-d_a.md` | in corso | - | uno |\n| 2026-01-02 | DA_HUB_p-d_a | Applicata | abc1234 | due | con barra |\n| 2026-01-03 | DA_HUB_p-d_a | fatta | - | stato inventato |\n| ieri | x | applicata | - | y |\n| 2026-01-03 | b | applicata |\n");
  chk(e.last.size === 1 && e.last.get("DA_HUB_p-d_a").stato === "applicata" && e.last.get("DA_HUB_p-d_a").testo === "due | con barra" && e.bad.length === 3, "EN1", "ESITI_NOTE: vale l'ultima riga valida; stato, data e colonne sbagliati si segnalano e non contano", `      ${JSON.stringify(e.bad)}`);
  chk(esitoDentro("a\n## Esito\nfatto\n") && esitoDentro("## 6. Esito\n### x\nok\n") && !esitoDentro("serve un Esito entro domani\n") && !esitoDentro("## Esito\n\n## Altro\nx\n") && !esitoDentro("## Esito\n_(lo compila la scrivania)_\n"), "EN2", "Esito dentro la nota: conta la sezione compilata, non la parola citata ne' il segnaposto");

  /* ---------- raccolta ---------- */
  const RAC = join(sessionDir, "sw-raccolta.mjs");
  const rac = (d, ...a) => { let out, code = 0; try { out = execFileSync(process.execPath, [RAC, `--root=${d}`, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (x) { out = (x.stdout || "") + (x.stderr || ""); code = x.status; }
    let j = null; try { j = JSON.parse(out.trim().split("\n").pop()); } catch { /* STOP */ } return { out, code, j, s: j && j.scrivanie[0] }; };
  /* Hub finto = clone vero con origin; copia = la scheda come sta su origin */
  const hubGit = (d) => { const h = join(d, H), o = join(d, "hub-origin.git"); G(d, ["init", "-q", "--bare", "-b", "dev", o]); G(h, ["init", "-q", "-b", "dev"]); G(h, ["remote", "add", "origin", o]); G(h, ["config", "user.name", "t"]); G(h, ["config", "user.email", "t@t"]); G(h, ["add", "-A"]); G(h, ["commit", "-q", "-m", "hub"]); G(h, ["push", "-q", "origin", "dev"]); G(h, ["fetch", "-q", "origin"]); };
  const suOrigin = (d) => { try { return G(join(d, "hub-origin.git"), ["show", "dev:_status/p-d.yaml"]) + "\n"; } catch { return null; } };
  const hubPub = (d, testo, msg = "altro") => { const c = join(d, "altro-" + (k++)); G(d, ["clone", "-q", join(d, "hub-origin.git"), c]); writeFileSync(join(c, "_status", "p-d.yaml"), testo); G(c, ["add", "-A"]); G(c, ["commit", "-q", "-m", msg]); G(c, ["push", "-q", "origin", "dev"]); G(join(d, H), ["fetch", "-q", "origin"]); };
  const desk = (t) => { const d = world(t); hubGit(d); const r = join(d, "p-d"), o = join(d, "origin.git"); G(d, ["init", "-q", "--bare", "-b", "dev", o]); G(d, ["init", "-q", "-b", "dev", r]); G(r, ["remote", "add", "origin", o]);
    const pub = (msg) => { G(r, ["add", "-A"]); G(r, ["commit", "-q", "--allow-empty", "-m", msg]); G(r, ["push", "-q", "origin", "dev"]); return G(r, ["rev-parse", "HEAD"]); };
    const chiudi = (n, over = {}, name = "p-d") => { const h = pub("chiusura S" + n); put(join(r, "_session", "receipts", `${name}_S${n}_CLOSE.json`), JSON.stringify({ kind: "session-close", project: name, session: "S" + n, branch: "dev", head: h, remote: h, files: [], ...over })); pub("ricevuta S" + n); return h; };
    return { d, r, pub, chiudi, card: (x) => put(join(r, "_session", "status.yaml"), x)}; };
  const con = (d, ...a) => { const x = rac(d, "--deliver", ...a); return x; };
  let D = desk("RA1"); put(join(D.r, "x"), "x"); D.chiudi(6); let R = rac(D.d, "--check"), C = con(D.d, "--slug=p-d");
  chk(R.code === 0 && R.s.stato === "NON_CONVERTITA" && C.code === 10 && suOrigin(D.d) === null, "RA1", "scrivania non convertita: --check la dichiara, --deliver = 10 non applicabile (mai un falso successo)", `      exit=${R.code},${C.code}`);
  const extra = "blockers:\n  - \"b1: attesa\"\ndone:\n  - ref: S7-x\n    note: \"perche' è fatto\"\n";
  D.card(CARD(7, { done: null }) + extra); const h7 = D.chiudi(7); D.card(CARD(8)); D.pub("lavoro S8"); R = rac(D.d, "--check");
  chk(R.code === 0 && R.s.stato === "DA_CONSEGNARE" && R.s.sessione === "S7" && R.s.head === h7 && suOrigin(D.d) === null, "RA2", "scheda S8 pubblicata con -Kind work, senza ricevuta: ignorata; --check non scrive", `      exit=${R.code}`);
  /* Hub con una sessione aperta: file modificati, in stage e nuovi */
  const hd = join(D.d, H); put(join(hd, "nota.md"), "nuovo\n"); put(join(hd, "stage.md"), "in stage\n"); G(hd, ["add", "stage.md"]); writeFileSync(join(hd, "_status", "_PROJECTS_INDEX.yaml"), readFileSync(join(hd, "_status", "_PROJECTS_INDEX.yaml"), "utf8") + "# a meta'\n");
  const foto = () => G(hd, ["status", "--porcelain"]) + G(hd, ["rev-parse", "HEAD"]) + G(hd, ["ls-files", "-s"]), f0 = foto();
  C = con(D.d, "--slug=p-d"); const w1 = suOrigin(D.d) || "";
  chk(C.code === 0 && w1.endsWith(CARD(7, { done: null }) + extra) && w1.includes(`head: "${h7.slice(0, 7)}"`) && w1.includes('branch: "dev"') && /^# Copia raccolta/.test(w1), "RA3", "--deliver: su origin dell'Hub il testo intero della scheda S7, piu' branch e head dalla ricevuta", `      exit=${C.code}`);
  chk(foto() === f0, "DL1", "Hub con lavoro a meta': cartella, stage e HEAD identici prima e dopo la consegna");
  const lg = G(join(D.d, "hub-origin.git"), ["log", "-1", "--format=%s", "--name-only", "dev"]);
  chk(/^STATUS\(p-d S7\): /.test(lg) && lg.trim().split("\n").filter(Boolean).slice(1).join() === "_status/p-d.yaml", "DL2", "un commit con messaggio STATUS(<slug> <sessione>) che tocca solo la scheda", `      ${lg.replace(/\n+/g, " | ")}`);
  const n0 = G(join(D.d, "hub-origin.git"), ["rev-list", "--count", "dev"]); C = con(D.d, "--slug=p-d"); R = rac(D.d, "--check");
  chk(C.code === 0 && /gia' nell'Hub/.test(C.out) && R.s.stato === "AGGIORNATA" && G(join(D.d, "hub-origin.git"), ["rev-list", "--count", "dev"]) === n0, "RA4", "seconda consegna: nessun commit in piu', exit 0", `      exit=${C.code}`);
  put(join(D.d, "copia.yaml"), w1); let py = null; try { py = JSON.parse(execFileSync(process.platform === "win32" ? "python" : "python3", ["-c", "import yaml,json,sys;print(json.dumps(yaml.safe_load(open(sys.argv[1],encoding='utf-8')),default=str))", join(D.d, "copia.yaml")], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* PyYAML assente */ }
  if (py) chk(py.head === h7.slice(0, 7) && py.last_session === "S7" && py.blockers[0] === "b1: attesa" && py.done[0].ref === "S7-x" && py.desk === "ST-Prova Due", "RA5", "la scheda riletta con PyYAML (lettore del roll-up) ha tutti i campi, head resta testo"); else skipped("RA5", "scheda riletta con PyYAML", "python con PyYAML non disponibile");
  hubPub(D.d, w1.replace("last_session: S7", "last_session: S9")); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /COPIA_MODIFICATA/.test(C.out) && /last_session: S9/.test(suOrigin(D.d)), "RA6", "Hub piu' avanti: non si torna indietro", `      exit=${C.code}`);
  D = desk("RA7"); D.card(CARD(6)); D.chiudi(6); con(D.d); D.chiudi(7); C = con(D.d);
  chk(C.code === 2 && /SCHEDA_NON_PUBBLICATA/.test(C.out) && /last_session: S6/.test(suOrigin(D.d)), "RA7", "publisher vecchio: chiusura S7 con la scheda di S6 -> segnalata, la scheda vecchia resta", `      exit=${C.code}`);
  D = desk("RA8"); D.card(CARD(7, { status: "blue" })); D.chiudi(7); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /SCHEDA_NON_VALIDA/.test(C.out) && suOrigin(D.d) === null, "RA8", "scheda non valida per il gate: segnalata, mai consegnata", `      exit=${C.code}`);
  D = desk("RA9"); D.card(CARD(7)); D.pub("senza ricevuta"); C = con(D.d, "--slug=p-d");
  chk(C.code === 10 && suOrigin(D.d) === null, "RA9", "nessuna ricevuta di chiusura: non applicabile", `      exit=${C.code}`);
  D = desk("RA10"); D.card(CARD(7)); D.chiudi(7, { remote: "0".repeat(40) }); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /RICEVUTA_NON_VALIDA/.test(C.out) && suOrigin(D.d) === null, "RA10", "ricevuta con head diverso da remote: non certifica nulla", `      exit=${C.code}`);
  D = desk("RA11"); D.card(CARD(7, { project: "p-old" })); D.chiudi(7, {}, "p-old"); const ix = join(D.d, H, "_status", "_PROJECTS_INDEX.yaml"); writeFileSync(ix, readFileSync(ix, "utf8") + "    formerly: p-old@S7\n"); C = con(D.d, "--slug=p-d");
  chk(C.code === 0 && suOrigin(D.d) !== null, "RA11", "ricevuta col nome precedente dichiarato in formerly: consegnata nella scheda col nome nuovo", `      exit=${C.code}`);
  D = desk("RA12"); D.card(CARD(7)); D.chiudi(7); D.card(CARD(7, { status: "red" })); writeFileSync(join(D.r, "locale.txt"), "x"); C = con(D.d);
  chk(C.code === 0 && /status: green/.test(suOrigin(D.d)), "RA12", "modifiche locali non pubblicate: ignorate", `      exit=${C.code}`);
  /* stessa sessione richiusa con una correzione */
  D.card(CARD(7, { status: "yellow" })); const v1 = G(D.r, ["rev-parse", "HEAD"]); D.chiudi(7); C = con(D.d, "--slug=p-d"); const s2 = suOrigin(D.d);
  chk(C.code === 0 && /status: yellow/.test(s2), "DL3", "S7 richiusa con una correzione: la consegna aggiorna la scheda", `      exit=${C.code}`);
  G(D.r, ["update-ref", "refs/remotes/origin/dev", v1]); C = con(D.d, "--slug=p-d");
  chk(C.code === 0 && /gia' nell'Hub/.test(C.out) && suOrigin(D.d) === s2, "DL4", "clone della scrivania fermo alla prima chiusura di S7: la consegna lo aggiorna e non cancella la correzione", `      exit=${C.code}`);
  /* clone davvero indietro: il commit della correzione, consegnata da un altro PC, qui non esiste */
  D = desk("DL10"); D.card(CARD(7)); const h1 = D.chiudi(7); con(D.d); hubPub(D.d, suOrigin(D.d).replace(h1.slice(0, 7), "abcdef0").replace("status: green", "status: yellow")); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /COMMIT_SCONOSCIUTO/.test(C.out) && /status: yellow/.test(suOrigin(D.d)), "DL10", "stessa sessione, commit nell'Hub sconosciuto a questo clone: non lo so = non sovrascrivo", `      exit=${C.code}`);
  D = desk("DL14"); D.card(CARD(7)); D.chiudi(7); G(D.d, ["-C", join(D.d, "origin.git"), "branch", "-m", "dev", "altro"]); G(D.r, ["update-ref", "-d", "refs/remotes/origin/dev"]); const tutte = con(D.d).code; C = con(D.d, "--slug=p-d");
  chk(tutte === 10 && C.code === 2 && /NON_PUBBLICATO/.test(C.out), "DL14", "ramo della scrivania assente su origin: guasto se la si chiede per nome, non nel giro generale", `      exit=${tutte},${C.code}`);
  /* giro Codex S233 (20261222-101657) */
  D = desk("CX1"); D.card(CARD(7)); const cx7 = D.chiudi(7); con(D.d); const vecchio = G(D.r, ["rev-parse", "HEAD"]); D.card(CARD(8)); D.chiudi(8); G(D.r, ["update-ref", "refs/remotes/origin/dev", vecchio]); C = con(D.d, "--slug=p-d");
  chk(C.code === 0 && /consegnata: p-d S8/.test(C.out) && /last_session: S8/.test(suOrigin(D.d)), "CX1", "clone fermo a S7 con S8 gia' su origin: la consegna aggiorna il riferimento e porta S8", `      exit=${C.code}`);
  const cxA = con(D.d, "--slug=p-d", "--session=S7", `--head=${cx7}`), cxB = con(D.d, "--slug=p-d", "--session=S9", `--head=${"a".repeat(40)}`), cxC = con(D.d, "--slug=p-d", "--session=S8");
  chk(cxA.code === 2 && /attesa la chiusura S7/.test(cxA.out) && cxB.code === 2 && cxC.code === 3, "CX2", "il publisher chiede una chiusura precisa: un'altra non vale come consegnata; --session senza --head = uso errato", `      exit=${cxA.code},${cxB.code},${cxC.code}`);
  renameSync(join(D.d, "origin.git"), join(D.d, "origin.via")); C = con(D.d, "--slug=p-d"); const cxT = con(D.d); renameSync(join(D.d, "origin.via"), join(D.d, "origin.git"));
  chk(C.code === 2 && /fetch della scrivania non riuscito/.test(C.out) && cxT.code === 2, "CX3", "origin della scrivania irraggiungibile: in sospeso, mai 'gia' nell'Hub'", `      exit=${C.code},${cxT.code}`);
  D = desk("CX14"); D.card(CARD(6)); D.chiudi(6); con(D.d); D.card(CARD(7)); const cx14 = D.pub("chiusura S7 senza ricevuta"); const cxS = con(D.d, "--slug=p-d"); C = con(D.d, "--slug=p-d", "--session=S7", `--head=${cx14}`);
  chk(cxS.code === 0 && C.code === 2 && /attesa la chiusura S7/.test(C.out), "CX14", "ricevuta di S7 non ancora pubblicata: il comando del publisher (con --session e --head) resta in sospeso, non dice OK per S6", `      exit=${cxS.code},${C.code}`);
  G(D.r, ["update-ref", "-d", "refs/remotes/origin/dev"]); renameSync(join(D.d, "origin.git"), join(D.d, "origin.via")); C = con(D.d); renameSync(join(D.d, "origin.via"), join(D.d, "origin.git"));
  chk(C.code === 2, "CX15", "giro generale: fetch fallito su un clone senza riferimento locale = guasto, non 'mai pubblicata'", `      exit=${C.code}`);
  let cx4 = []; for (const [nome, testo] of [["doppio", (x) => x.replace("last_session: S7", "last_session: S7\nlast_session: S9")], ["continuato", (x) => x.replace("last_session: S7", "last_session: S7\n  bis")], ["chiave ?", (x) => x.replace("last_session: S7", "last_session: S7\n? last_session\n: S9")], ["chiave in linea", (x) => x.replace("last_session: S7", "last_session: S7\n<<: {last_session: S9}")], ["virgolette", (x) => x.replace("last_session: S7", "last_session: S7\n\"last_session\": S9")]]) {
    D = desk("CX4" + nome.replace(/\W/g, "_")); D.card(CARD(7)); D.chiudi(7); con(D.d); const prima = testo(suOrigin(D.d)); hubPub(D.d, prima); D.card(CARD(8)); D.chiudi(8); C = con(D.d, "--slug=p-d"); if (!(C.code === 2 && /COPIA_MODIFICATA/.test(C.out) && suOrigin(D.d) === prima)) cx4.push(nome + C.code); }
  chk(!cx4.length, "CX4", "last_session doppio, continuato o fra virgolette nella scheda dell'Hub: non si sovrascrive", `      ${cx4.join(",")}`);
  D = desk("CX5"); D.card(CARD(7)); D.chiudi(7); con(D.d); const senza = suOrigin(D.d).replace(/^head:.*\n/m, "").replace("status: green", "status: yellow"); hubPub(D.d, senza); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /COPIA_NON_LEGGIBILE/.test(C.out) && suOrigin(D.d) === senza, "CX5", "stessa sessione, scheda dell'Hub senza head: ordine non dimostrabile, non si sovrascrive", `      exit=${C.code}`);
  /* prima conversione: la vecchia scheda scritta a mano dall'Hub */
  const mano = (x) => `project: p-d\ndesk: ST-Prova Due\nlast_session: ${x}\nbranch: Dev_Academy\nhead: 759b68c\nnext: "S8: x"\n`, esiti = [];
  for (const [nome, testo, atteso] of [["S6", mano("S6"), 0], ["S7", mano("S7"), 2], ["S9", mano("S9"), 2], ["chiave ?", mano("S6") + "? last_session\n: S9\n", 2], ["? senza next", mano("S6").replace(/next.*\n/, "") + "? last_session\n: S9\n", 2], ["senza next", mano("S6").replace(/next.*\n/, ""), 0], ["doppio", mano("S6") + "last_session: S9\n", 2], ["continuato", mano("S6").replace("S6", "S6\n  bis"), 2], ["CR solo", mano("S6") + "\r\"last_session\": S9\n", 2], ["ancora", mano("S6") + "&k last_session: S9\n", 2]]) {
    D = desk("CX17"); D.card(CARD(7)); D.chiudi(7); hubPub(D.d, testo); C = con(D.d, "--slug=p-d"); if (C.code !== atteso || (atteso === 2 && suOrigin(D.d).trim() !== testo.trim())) esiti.push(nome + C.code); }
  chk(!esiti.length, "CX17", "vecchia scheda scritta dall'Hub: sostituita solo se di una sessione precedente e in forma certa", `      ${esiti.join(",")}`);
  { D = desk("CX19"); D.card(CARD(7)); D.chiudi(7); const c2 = join(D.d, "clone2"); G(D.d, ["clone", "-q", join(D.d, "origin.git"), c2]); D.card(CARD(8)); D.chiudi(8); con(D.d); G(join(D.d, H), ["fetch", "-q", "origin"]);
    const ix2 = join(D.d, H, "_status", "_PROJECTS_INDEX.yaml"); writeFileSync(ix2, readFileSync(ix2, "utf8").replace("repo: p-d\n", "repo: clone2\n").replace("briefings: p-d/", "briefings: clone2/")); const ck = rac(D.d, "--check"), v19 = suOrigin(D.d); C = con(D.d, "--slug=p-d");
    chk(ck.code === 1 && ck.s.stato === "COMMIT_SCONOSCIUTO" && /git fetch/.test(ck.out) && C.code === 0 && suOrigin(D.d) === v19, "CX19", "altro PC con il clone fermo a S7 e l'Hub gia' a S8: --check chiede un fetch, non accusa nessuno; --deliver aggiorna e trova tutto a posto", `      ${ck.code} ${ck.s && ck.s.stato} ${C.code}`); }
  D = desk("CX20"); D.card(CARD(7)); D.chiudi(7); con(D.d); hubPub(D.d, suOrigin(D.d).replace("non modificare qui", "avviso di una versione diversa")); D.card(CARD(8)); D.chiudi(8); C = con(D.d, "--slug=p-d");
  chk(C.code === 0 && /last_session: S8/.test(suOrigin(D.d)), "CX20", "l'avviso in testata cambia fra versioni del plugin: la copia resta riconosciuta", `      exit=${C.code}`);
  D = desk("CX18"); D.card(CARD(7)); const h18 = D.chiudi(7); D.card(CARD(8)); D.chiudi(8); con(D.d); const v18 = suOrigin(D.d); G(D.r, ["push", "-q", "-f", "origin", `${h18}~0:refs/heads/dev`]); G(D.r, ["checkout", "-q", "-B", "dev", h18]); put(join(D.r, "_session", "receipts", "p-d_S7_CLOSE.json"), JSON.stringify({ kind: "session-close", project: "p-d", session: "S7", branch: "dev", head: h18, remote: h18, files: [] })); D.pub("ricevuta S7"); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /HUB_PIU_AVANTI/.test(C.out) && suOrigin(D.d) === v18, "CX18", "Hub a S8 e scrivania tornata a S7: l'ordine lo dice git, non si torna indietro", `      exit=${C.code}`);
  D = desk("DL11"); D.card(CARD(7)); D.chiudi(7); con(D.d); const v7 = suOrigin(D.d); D.card(CARD(8)); D.chiudi(8);
  let x11 = deliver(D.d, { slug: "p-d", dopoConfronto: (g) => { if (g === 1) hubPub(D.d, v7.replace("last_session: S7", "last_session: S9")); } });
  chk(x11.code === 2 && x11.righe.some(x => /COPIA_MODIFICATA/.test(x)) && /last_session: S9/.test(suOrigin(D.d)), "DL11", "una scheda piu' nuova arriva fra confronto e commit (ref gia' aggiornato): non viene sostituita e il motivo si legge", `      ${JSON.stringify(x11)}`);
  chk(rac(D.d, "--deliver", "--slug", "p-d").code === 3 && rac(D.d, "--deliver", "--slug=").code === 3, "DL12", "--slug senza valore: uso errato, mai una consegna di tutte le scrivanie");
  const resti = () => readdirSync(tmpdir()).filter(x => x.startsWith("swe-consegna-")).length, resti0 = resti();
  D = desk("DL13"); D.card(CARD(7)); const m13 = D.chiudi(7, { message: "DOCS: x [skip ci]\nriga 2" }); const altro = join(D.d, "estraneo"); G(D.d, ["init", "-q", altro]); process.env.GIT_DIR = join(altro, ".git"); try { C = con(D.d, "--slug=p-d"); } finally { delete process.env.GIT_DIR; }
  chk(C.code === 0 && G(join(D.d, "hub-origin.git"), ["log", "-1", "--format=%B", "dev"]).trim() === "STATUS(p-d S7): DOCS: x (skip ci)" && resti() === resti0, "DL13", "GIT_DIR ereditata ignorata, [skip ci] disinnescato, nessun indice temporaneo rimasto", `      exit=${C.code} ${m13.slice(0, 7)}`);
  /* gara: qualcuno pubblica fra il fetch e la spinta (hook pre-push della fixture, una volta sola) */
  D = desk("DL5"); D.card(CARD(7)); D.chiudi(7); const c5 = join(D.d, "bot"); G(D.d, ["clone", "-q", join(D.d, "hub-origin.git"), c5]); G(c5, ["commit", "-q", "--allow-empty", "-m", "bot"]);
  const hk = join(D.d, H, ".git", "hooks", "pre-push"), sl = (x) => x.split("\\").join("/"); put(hk, `#!/bin/sh\ncat >/dev/null\nif [ ! -e "${sl(D.d)}/gia" ]; then touch "${sl(D.d)}/gia"; env -u GIT_DIR -u GIT_PREFIX git -C "${sl(c5)}" push -q origin dev; fi\nexit 0\n`); chmodSync(hk, 0o755);
  C = con(D.d, "--slug=p-d"); const l5 = G(join(D.d, "hub-origin.git"), ["log", "--format=%s", "dev"]);
  chk(C.code === 0 && existsSync(join(D.d, "gia")) && /^STATUS\(p-d S7\)[^\n]*\nbot\nhub$/.test(l5), "DL5", "un altro commit arriva in mezzo: spinta rifiutata, ricostruita sopra, niente perso", `      ${l5.replace(/\n/g, " <- ")}`);
  put(hk, "#!/bin/sh\necho EMPIRE-GUARD no >&2\nexit 1\n"); chmodSync(hk, 0o755); D.card(CARD(8)); D.chiudi(8); const p6 = suOrigin(D.d); C = con(D.d, "--slug=p-d");
  chk(C.code === 2 && /3 tentativi/.test(C.out) && suOrigin(D.d) === p6, "DL6", "hook pre-push che rifiuta: rispettato, consegna in sospeso", `      exit=${C.code}`);
  put(hk, "#!/bin/sh\nexit 0\n"); renameSync(join(D.d, "hub-origin.git"), join(D.d, "hub-staccato.git")); C = con(D.d, "--slug=p-d"); const c7a = C.code; renameSync(join(D.d, "hub-staccato.git"), join(D.d, "hub-origin.git")); C = con(D.d, "--slug=p-d");
  chk(c7a === 2 && C.code === 0 && /last_session: S8/.test(suOrigin(D.d)), "DL7", "GitHub irraggiungibile: in sospeso; ripetuta quando torna: consegnata", `      exit=${c7a},${C.code}`);
  C = con(D.d, "--slug=p-hub"); chk(C.code === 10, "DL8", "chiusura dell'Hub (predator): non applicabile, non un errore", `      exit=${C.code}`);
  D = desk("DL9"); D.card(CARD(7)); put(join(D.r, "_session", "ESITI_NOTE.md"), "| ieri | x | boh | - | y |\n"); put(join(D.d, H, "_session", "ESITI_NOTE.md"), "| ieri | x | boh | - | y |\n"); D.chiudi(7); C = con(D.d, "--slug=p-d");
  chk(C.code === 0 && suOrigin(D.d) !== null, "DL9", "righe sbagliate negli ESITI_NOTE non fermano la consegna della scheda", `      exit=${C.code}`);
  /* note ed esiti nei due versi */
  D = desk("RA13"); const nb = join(D.d, H, "SESSION_BRIEFINGS");
  put(join(nb, "DA_HUB_p-d_2026-01-01_a.md"), "fare\n"); put(join(nb, "DA_HUB_p-d_2026-01-01_b.md"), "scrivi l'Esito qui\n"); put(join(nb, "DA_HUB_p-d_2026-01-01_c.md"), "x\n## Esito\nfatto prima\n"); put(join(nb, "DA_HUB_p-dx_2026-01-01_z.md"), "di un altro\n");
  put(join(D.r, "SESSION_BRIEFINGS", "DA_PROGETTI_p-d_2026-01-01_q.md"), "chiedo\n"); put(join(D.r, "SESSION_BRIEFINGS", "DA_PROGETTI_p-d_2026-01-01_r.md"), "chiedo\n");
  put(join(D.r, "_session", "ESITI_NOTE.md"), T + "| 2026-01-02 | DA_HUB_p-d_2026-01-01_a.md | in corso | - | iniziata |\n| 2026-01-02 | DA_HUB_p-d_2026-01-01_a.md | applicata | abc1234 | fatta |\n| 2026-01-02 | DA_HUB_p-d_mai-esistita | applicata | - | boh |\n");
  put(join(D.d, H, "_session", "ESITI_NOTE.md"), T + "| 2026-01-02 | DA_PROGETTI_p-d_2026-01-01_q | respinta | - | no |\n");
  D.card(CARD(7)); D.chiudi(7); put(join(D.r, "SESSION_BRIEFINGS", "DA_PROGETTI_p-d_2026-01-03_s.md"), "nuova\n"); D.pub("nota a sessione aperta"); R = rac(D.d, "--check");
  chk(R.s.versoScrivania.length === 1 && /_b\.md$/.test(R.s.versoScrivania[0].nota), "RA13", "note dell'Hub: doppio esito (vale l'ultimo), esito nella nota, parola citata = aperta, altro slug escluso", `      ${JSON.stringify(R.s.versoScrivania)}`);
  chk(R.s.versoHub.length === 2 && /_r\.md$/.test(R.s.versoHub[0].nota) && !R.s.versoHub[0].sessioneAperta && R.s.versoHub[1].sessioneAperta === true, "RA14", "note per l'Hub: esito dell'Hub nel suo file; nota scritta dopo la chiusura marcata [sessione aperta]", `      ${JSON.stringify(R.s.versoHub)}`);
  chk(R.s.esitiSenzaNota.length === 1 && R.s.esitiSenzaNota[0] === "DA_HUB_p-d_mai-esistita", "RA15", "esito senza nota: segnalato");
  const u = [rac(D.d).code, rac(D.d, "--check", "--deliver").code, rac(D.d, "--check", "--slug=p-hub").code, rac(join(D.d, "vuota"), "--check").code];
  chk(u.join() === "3,3,2,2", "RA16", "uso errato = 3; Hub come scrivania o index assente = STOP 2", `      ${u}`);
  D = desk("RA17"); D.card(CARD(7)); D.chiudi(7); renameSync(join(D.r, ".git", "HEAD"), join(D.r, ".git", "HEAD.rotto")); R = rac(D.d, "--check"); C = con(D.d, "--slug=p-d");
  chk(R.code === 1 && R.s.stato === "INCONCLUSIVO" && C.code === 2 && suOrigin(D.d) === null, "RA17", "git rifiuta il repository: INCONCLUSIVO con segnalazione, non 'niente da segnalare'", `      exit=${R.code} ${R.s && R.s.problemi}`);
  const dz = world("RA18"); put(join(dz, H, "SESSION_BRIEFINGS", "DA_HUB_p-d_x.md"), "fare\n"); hubGit(dz); G(dz, ["init", "-q"]); R = rac(dz, "--check");
  chk(R.code === 1 && R.s.stato === "CLONE_ASSENTE" && R.s.versoScrivania.length === 1, "RA18", "scrivania senza .git: segnalata, non letta dal repository della radice; le note dell'Hub restano visibili", `      exit=${R.code}`);
  D = desk("RA19"); D.card(CARD(7)); D.chiudi(7); hubPub(D.d, "\ufefflast_session: S9\n"); C = con(D.d); const bom = /HUB_PIU_AVANTI/.test(C.out); hubPub(D.d, "project: p-d\n"); C = con(D.d);
  chk(bom && C.code === 2 && /COPIA_NON_LEGGIBILE/.test(C.out) && suOrigin(D.d) === "project: p-d\n", "RA19", "scheda nell'Hub con BOM o senza last_session: mai sovrascritta alla cieca", `      exit=${C.code}`);
  D = desk("RA20"); put(join(D.r, "SESSION_LOG.md"), "## 2026-01-05 | Tipo A | S7 - x\n"); D.card(CARD(7)); D.chiudi(7); C = con(D.d);
  chk(C.code === 2 && /precedente all'intestazione/.test(C.out) && suOrigin(D.d) === null, "RA20", "date anteriore all'intestazione della sessione: respinta come nel gate", `      exit=${C.code}`);
  D = desk("RA21"); put(join(D.d, H, "SESSION_BRIEFINGS", "DA_HUB_scrivanie_a_2026-01-01.md"), "fare\n"); D.chiudi(7); R = rac(D.d, "--check"); const c1 = R.j.hub.circolari.length;
  put(join(D.r, "_session", "ESITI_NOTE.md"), T + "| 2026-01-02 | DA_HUB_scrivanie_a_2026-01-01 | applicata | - | ok |\n"); D.chiudi(8); R = rac(D.d, "--check");
  chk(c1 === 1 && R.j.hub.circolari.length === 0 && R.s.esitiSenzaNota.length === 0, "RA21", "circolari alle scrivanie: visibili finche' chi ha ESITI_NOTE non scrive l'esito", `      ${c1},${R.j.hub.circolari.length}`);
  D = desk("RA22"); put(join(D.r, "_session", "Status.yaml"), CARD(7)); D.chiudi(7); R = rac(D.d, "--check");
  chk(R.code === 1 && R.s.stato === "SCHEDA_NON_VALIDA", "RA22", "nome con maiuscole diverse in git: segnalato, non 'non convertita'", `      exit=${R.code}`);
  console.log(`  artefatti scrivanie conservati sotto: ${base}/scr-*`);
}
