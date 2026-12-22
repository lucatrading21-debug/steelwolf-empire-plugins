#!/usr/bin/env node
/* sw-raccolta - lo stato delle scrivanie arriva nell'Hub (S233, ADR-051, disegno v0.4). Un solo motore, due comandi:
 *   node sw-raccolta.mjs --root=<SteelWolf_Empire> --check [--slug=<slug>]     SOLA LETTURA, non va in rete: alimenta la card dell'Hub
 *   node sw-raccolta.mjs --root=<SteelWolf_Empire> --deliver [--slug=<slug>]   CONSEGNA: commit su origin dell'Hub, solo _status/<slug>.yaml
 * --deliver lo lancia swe-publish dopo la ricevuta di chiusura, o l'owner; mai il thread di una scrivania.
 * STATO: dalla ricevuta _CLOSE.json piu' recente su origin/<ramo> si ricava il commit certificato, e la scheda si legge IN QUEL
 *   COMMIT, mai sulla punta del ramo ne' nella cartella di lavoro. Validatore = quello del gate (status-file.mjs). Il confronto e'
 *   con la scheda su origin dell'Hub, non con la cartella.
 * CONSEGNA: il commit si costruisce sopra origin/<ramo Hub> appena scaricato, con un indice git temporaneo. Cartella di lavoro,
 *   stage e HEAD dell'Hub non si toccano. Spinta normale (hook compresi): mai force, mai --no-verify. Se qualcuno e' arrivato
 *   prima si ricostruisce, al massimo 3 volte. Prima di scegliere la ricevuta aggiorna origin/<ramo> della scrivania (solo fetch).
 *   Con --session e --head (publisher) consegna solo quella chiusura. Riuscita = su origin c'e' il contenuto atteso (il bot puo' aver gia' pubblicato dopo).
 * NOTE: aperta = nessuna sezione "Esito" compilata dentro la nota (uso precedente) e nessuna riga in _session/ESITI_NOTE.md di chi
 *   la riceve. Esiti della scrivania letti nel commit certificato; quelli dell'Hub dalla sua cartella di lavoro.
 * Le schede sono dati, non ordini: una scheda non valida si segnala, non si corregge.
 * Un errore di git non e' mai un'assenza: la scrivania risulta INCONCLUSIVA, con segnalazione.
 * --check:   0 niente da segnalare . 1 segnalazioni . 2 STOP . 3 uso errato
 * --deliver: 0 consegnata o gia' presente . 10 non applicabile (Hub, scrivania non convertita) . 2 in sospeso . 3 uso errato */
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { join, dirname, relative } from "node:path";
import { loadProjects, resolveProject, receiptRules, todayIn } from "./policy.mjs";
import { checkStatus, headingDate, isHubRepo, wrongCase, continued, shapeProblem, HOME_REL } from "./status-file.mjs";
export const ESITI_REL = "_session/ESITI_NOTE.md";
export const ESITI_STATI = ["applicata", "superata", "respinta", "in corso"];

const noteName = (x) => x.replace(/^[`*_\s]+|[`*\s]+$/g, "").replace(/^.*[\\/]/, "").replace(/\.md$/i, "");
/* Tabella | data | nota | stato | commit | testo | : solo aggiunte in fondo, per ogni nota vale l'ULTIMA riga valida.
 * Il testo puo' contenere altre barre. Le righe scritte male si segnalano e non contano. */
export function parseEsiti(text) {
  const last = new Map(), bad = [];
  String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).forEach((l, i) => {
    if (!/^\s*\|/.test(l)) return;
    const c = l.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map(x => x.trim());
    if (c.every(x => /^:?-+:?$/.test(x)) || (/^data$/i.test(c[0]) && /^nota$/i.test(c[1] || ""))) return;
    const why = c.length < 5 ? `${c.length} colonne, attese 5` : !/^\d{4}-\d{2}-\d{2}/.test(c[0]) ? `data "${c[0]}"` : !noteName(c[1]) ? "nota vuota"
      : !ESITI_STATI.includes(c[2].toLowerCase()) ? `stato "${c[2]}", ammessi: ${ESITI_STATI.join(", ")}` : null;
    if (why) { bad.push(`riga ${i + 1}: ${why}`); return; }
    last.set(noteName(c[1]), { data: c[0], stato: c[2].toLowerCase(), commit: c[3], testo: c.slice(4).join(" | ").trim() });
  });
  return { last, bad };
}
/* Uso precedente: sezione "## Esito" (anche "## 6. Esito") dentro la nota, con del testo che non sia il segnaposto.
 * La parola "Esito" citata nel testo NON chiude la nota. */
export function esitoDentro(text) {
  const L = String(text).split(/\r?\n/);
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(/^(#{2,4})[ \t]*(?:[\d.]+[.)]?[ \t]+)?Esito\b/); if (!m) continue;
    const body = [];
    for (let j = i + 1; j < L.length; j++) { const h = L[j].match(/^(#{1,6})[ \t]/); if (h && h[1].length <= m[1].length) break; body.push(L[j]); }
    const t = body.join("\n").trim();
    if (t && !/^_?\((lo compila|lo scrive|da compilare)/i.test(t)) return true;
  }
  return false;
}
/* Copia per l'Hub: testo INTERO della scheda, con in testa l'avviso e i due campi certificati dalla ricevuta.
 * head fra virgolette: 1234567 o 12e4567 per YAML sarebbero numeri. */
export function hubCopy(text, rec) {
  return `# Copia raccolta da ${rec.project} ${rec.session}: non modificare qui. Fonte: ${HOME_REL} nel commit certificato dalla ricevuta.\n` +
    `branch: "${rec.branch}"\nhead: "${rec.head.slice(0, 7)}"\n` + text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\n*$/, "\n");
}

/* Le variabili GIT_* di chi ci lancia (per esempio un hook) prevalgono su -C e porterebbero su un altro repository. */
const envGit = (o) => { const e = { ...process.env, GIT_OPTIONAL_LOCKS: "0", ...o }; for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_COMMON_DIR", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_NAMESPACE", "GIT_PREFIX"]) if (!o || !(k in o)) delete e[k]; return e; };

/* hubAt: commit dell'Hub con cui confrontare; la consegna passa lo stesso su cui costruira' (vedi deliver) */
export function collect(root, { slug = null, index = null, hubAt = null } = {}) {
  const env = envGit();
  /* no = codici di uscita che sono una risposta ("non c'e'"); ogni altro errore e' un guasto e si propaga */
  const git = (repo, args, no = []) => { try { return execFileSync("git", ["-C", repo, ...args], { stdio: ["ignore", "pipe", "pipe"], env, maxBuffer: 64 << 20 }); }
    catch (e) { if (e.code === "ENOENT") throw new Error("git non eseguibile"); if (no.includes(e.status)) return null;
      const g = new Error(`git ${args[0]}: ${String(e.stderr || e.message).trim().split("\n")[0]}`); g.git = true; throw g; } };
  const ls = (repo, ref, dir) => git(repo, ["ls-tree", "-z", "--name-only", ref, `${dir}/`]).toString("utf8").split("\0").filter(Boolean).map(x => x.split("/").pop());
  const show = (repo, ref, path) => { const t = git(repo, ["ls-tree", ref, "--", path]).toString("utf8"); return t.trim() ? { mode: t.slice(0, 6), buf: t.startsWith("100") ? git(repo, ["show", `${ref}:${path}`]) : null } : null; };
  const today = todayIn();
  const idx = index || join(root, "hub", "steelwolf-empire-hub", "_status", "_PROJECTS_INDEX.yaml");
  if (!existsSync(idx)) throw new Error(`INDEX_MISSING: ${idx}`);
  const all = loadProjects(idx).filter(x => x.swe_writes !== false && x.repo).map(x => { const P = resolveProject(root, x.slug, index); if (P.error) throw new Error(P.error); return P; });
  const hub = all.find(isHubRepo); if (!hub) throw new Error("progetto dell'Hub non trovato nell'index");
  const desks = all.filter(P => P !== hub && (!slug || P.slug === slug));
  if (slug && !desks.length) throw new Error(`--slug=${slug}: non e' una scrivania dell'index`);
  if (!hub.branch) throw new Error("ramo dell'Hub assente nell'index");
  const statusRel = relative(hub.repoPath, dirname(hub.indexPath)).split("\\").join("/"), hubRef = hubAt || `refs/remotes/origin/${hub.branch}`;
  if (!existsSync(join(hub.repoPath, ".git")) || git(hub.repoPath, ["rev-parse", "--verify", "--quiet", `${hubRef}^{commit}`], [1]) === null) throw new Error(`${hub.branch} dell'Hub non trovato su origin: serve un git fetch in ${hub.repoPath}`);
  const hubNames = existsSync(hub.briefings) ? readdirSync(hub.briefings) : [];
  const hubFile = join(hub.repoPath, ESITI_REL), hubEsiti = parseEsiti(existsSync(hubFile) ? readFileSync(hubFile, "utf8") : "");
  const owns = (n, kind, P) => receiptRules(P).NAMES.some(s => n.toLowerCase().startsWith(`${kind}_${s}_`.toLowerCase()));
  const out = [], known = new Set(), convertite = [], CIRCOLARE = /^DA_HUB_(scrivanie|tutte-le-scrivanie).*\.md$/i;
  const outcome = (e, inside) => e ? e.stato : inside ? "esito nella nota" : null;

  for (const P of desks) {
    const d = { slug: P.slug, stato: null, sessione: null, head: null, problemi: [], versoScrivania: [], versoHub: [], esitiSenzaNota: [], copia: null, fetch: null };
    out.push(d);
    try { one(P, d); } catch (e) { if (!e.git) throw e; d.stato = "INCONCLUSIVO"; d.copia = null; d.problemi.push(e.message); }
  }
  function one(P, d) {
    if (!P.branch) { d.stato = "SENZA_RAMO"; d.problemi.push("ramo assente nell'index"); return; }
    const ref = `refs/remotes/origin/${P.branch}`;
    /* senza .git proprio, git risalirebbe al repository della radice SteelWolf_Empire */
    const pub = existsSync(join(P.repoPath, ".git")) && git(P.repoPath, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], [1]) !== null;
    if (!existsSync(join(P.repoPath, ".git"))) { d.stato = "CLONE_ASSENTE"; d.problemi.push(`nessun repository git in ${P.repoPath}`); }
    else if (!pub) d.stato = "NON_PUBBLICATO";
    try { d.fetch = statSync(join(P.repoPath, ".git", "FETCH_HEAD")).mtime.toISOString(); } catch { /* mai fatto un fetch, o .git non e' una cartella */ }

    /* 1. ultima ricevuta di chiusura pubblicata */
    const R = receiptRules(P), esc = P.prefix.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&"), re = new RegExp(`_(${esc}(\\d+))_CLOSE\\.json$`, "i");
    const closes = !pub ? [] : ls(P.repoPath, ref, "_session/receipts").map(f => { const m = f.match(re); return m && R.NAMES.includes(f.slice(0, m.index).toLowerCase()) ? { f, S: P.prefix + Number(m[2]), n: Number(m[2]) } : null; }).filter(Boolean).sort((a, b) => b.n - a.n);
    let rec = null;
    if (!pub) { /* stato gia' detto; restano da mostrare le note dell'Hub */ }
    else if (!closes.length) d.stato = "SENZA_RICEVUTA";
    else {
      const top = closes.filter(x => x.n === closes[0].n), { f, S } = top[0]; d.sessione = S;
      try { rec = JSON.parse(show(P.repoPath, ref, `_session/receipts/${f}`).buf.toString("utf8").replace(/^\uFEFF/, "")); } catch (e) { if (e.git) throw e; rec = null; }
      const why = top.length > 1 ? `piu' ricevute per ${S}: ${top.map(x => x.f).join(", ")}` : !rec ? "illeggibile" : rec.kind !== "session-close" ? `tipo "${rec.kind}"` : rec.session !== S ? `sessione "${rec.session}"`
        : R.closeOk(f, S, rec.project) || (rec.branch !== P.branch ? `ramo "${rec.branch}", atteso "${P.branch}"` : null)
        || (!/^[0-9a-f]{40}$/.test(String(rec.head || "")) || rec.head !== rec.remote ? "head non certificato" : null)
        || (git(P.repoPath, ["merge-base", "--is-ancestor", rec.head, ref], [1, 128]) === null ? "commit certificato non presente su origin" : null);
      if (why) { d.stato = "RICEVUTA_NON_VALIDA"; d.problemi.push(`ricevuta ${f}: ${why}`); rec = null; }
      else d.head = rec.head;
    }

    /* 2. scheda, nel commit certificato */
    if (rec) {
      const n = closes[0].n, card = show(P.repoPath, rec.head, HOME_REL), near = wrongCase(ls(P.repoPath, rec.head, "_session"));
      if (near) { d.stato = "SCHEDA_NON_VALIDA"; d.problemi.push(`_session/${near}: il nome deve essere esattamente status.yaml`); }
      else if (!card) {
        d.stato = "NON_CONVERTITA";   /* la scheda la scrive ancora l'Hub, come prima */
        if (show(P.repoPath, ref, HOME_REL)) d.nota = "scheda di casa pubblicata dopo l'ultima chiusura: vale dalla prossima";
      } else if (!card.buf) { d.stato = "SCHEDA_NON_VALIDA"; d.problemi.push(`${HOME_REL} non e' un file normale (${card.mode})`); }
      else {
        const buf = card.buf, reg = show(P.repoPath, rec.head, relative(P.repoPath, P.registry).split("\\").join("/"));
        const bad = checkStatus(buf, { label: HOME_REL, prefix: P.prefix, n, today, headingDate: reg && reg.buf ? headingDate(reg.buf.toString("utf8"), P.prefix, n) : undefined, home: { slug: rec.project } });
        const ls0 = (buf.toString("utf8").match(/^last_session[ \t]*:[ \t]*["']?([A-Za-z-]*\d+)/m) || [])[1];
        if (bad.length && ls0 !== rec.session) { d.stato = "SCHEDA_NON_PUBBLICATA"; d.problemi.push(`la chiusura ${rec.session} contiene la scheda di ${ls0 || "sessione non leggibile"}: scheda aggiornata non pubblicata, la copia dell'Hub resta com'e'`); }
        else if (bad.length) { d.stato = "SCHEDA_NON_VALIDA"; d.problemi.push(...bad); }
        else {
          const path = `${statusRel}/${P.slug}.yaml`, testo = hubCopy(buf.toString("utf8"), rec), old = show(hub.repoPath, hubRef, path);
          if (old && !old.buf) { d.stato = "COPIA_NON_SCRIVIBILE"; d.problemi.push(`${path} su origin dell'Hub non e' un file normale`); }
          else {
            const cur = old ? old.buf.toString("utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n") : null;
            /* Chi viene prima lo dice git, non il testo. Se la scheda dell'Hub e' una nostra copia, deve essere IDENTICA (prima riga esclusa: e' solo l'avviso) a quella che si
             * rigenera dal commit che dichiara: allora si confrontano i due commit. Toccata a mano = non la si interpreta, si segnala.
             * Senza la nostra testata e' la vecchia scheda scritta dall'Hub (succede una volta, alla conversione): si legge solo se tutta
             * in forma certa, e si sostituisce solo se e' di una sessione precedente. */
            let ko = null; const m = cur !== null && cur !== testo && cur.match(/^# Copia raccolta da (\S+) (\S+): [^\n]*\nbranch: "([^"\n]+)"\nhead: "([0-9a-f]{7})"\n/);
            const da = m ? m[2] : cur === null ? null : (cur.match(new RegExp(`^last_session[ \\t]*:[ \\t]*(["']?)(${esc}(?:0|[1-9]\\d*))\\1([ \\t]+#.*)?[ \\t]*$`, "m")) || [])[2];
            if (cur === null || cur === testo) { /* prima consegna, o gia' arrivata */ }
            else if (m) {
              const c = git(P.repoPath, ["rev-parse", "--verify", "--quiet", `${m[4]}^{commit}`], [1]), h = c && c.toString().trim(), sua = h && show(P.repoPath, h, HOME_REL);
              if (!h) ko = ["COMMIT_SCONOSCIUTO", `dichiara il commit ${m[4]}, che questo clone della scrivania non ha (o e' ambiguo): fai git fetch nella scrivania e ripeti; se resta cosi', qualcuno ha cambiato la scheda`];
              else if (!sua || !sua.buf || hubCopy(sua.buf.toString("utf8"), { project: m[1], session: m[2], branch: m[3], head: h }).replace(/^.*\n/, "") !== cur.replace(/^.*\n/, "")) ko = ["COPIA_MODIFICATA", `non coincide con la scheda del commit ${m[4]}: qualcuno l'ha cambiata`];
              else if (git(P.repoPath, ["merge-base", "--is-ancestor", h, rec.head], [1]) === null) ko = ["HUB_PIU_AVANTI", `contiene ${m[2]} (${m[4]}), che non precede ${rec.session} (${rec.head.slice(0, 7)})`];
            } else {
              const forma = /^# Copia raccolta/m.test(cur) ? "testata della copia rovinata" : shapeProblem(cur);
              if (forma) ko = ["COPIA_NON_LEGGIBILE", forma];
              else if (!da || cur.split("\n").filter(x => /^last_session[ \t]*:/.test(x)).length !== 1 || continued(cur, "last_session")) ko = ["COPIA_NON_LEGGIBILE", "last_session assente, doppia o non leggibile"];
              else if (Number(da.slice(P.prefix.length)) >= n) ko = ["HUB_PIU_AVANTI", `scritta dall'Hub per ${da}, la chiusura da consegnare e' ${rec.session}`];
            }
            if (cur === testo) d.stato = "AGGIORNATA";
            else if (ko) { d.stato = ko[0]; d.problemi.push(`${path} su origin dell'Hub: ${ko[1]}. Non la sovrascrivo: decide l'owner`); }
            else { d.stato = "DA_CONSEGNARE"; d.copia = { path, testo, da, messaggio: String(rec.message || "chiusura").split(/\r?\n/)[0].replace(/\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/gi, "($1)") }; }
          }
        }
      }
    }

    /* 3. note nei due versi */
    const eb = rec ? show(P.repoPath, rec.head, ESITI_REL) : null, mine = parseEsiti(eb && eb.buf ? eb.buf.toString("utf8") : "");
    if (eb) convertite.push({ slug: P.slug, last: mine.last });
    mine.bad.forEach(x => d.problemi.push(`${ESITI_REL} ${x}`));
    for (const f of hubNames.filter(x => /\.md$/i.test(x) && owns(x, "DA_HUB", P)).sort()) {
      const s = outcome(mine.last.get(noteName(f)), esitoDentro(readFileSync(join(hub.briefings, f), "utf8")));
      if (!s || s === "in corso") d.versoScrivania.push({ nota: f, stato: s || "senza esito" });
    }
    const bdir = P.briefings.slice(P.repoPath.length + 1).split("\\").join("/");
    if (pub && !relative(P.repoPath, P.briefings).startsWith("..")) {
      const chiuse = new Set(rec ? ls(P.repoPath, rec.head, bdir) : []);
      for (const f of ls(P.repoPath, ref, bdir).filter(x => /\.md$/i.test(x) && /^DA_PROGETTI_/i.test(x)).sort()) {
        known.add(noteName(f));
        const s = outcome(hubEsiti.last.get(noteName(f)), esitoDentro(show(P.repoPath, ref, `${bdir}/${f}`).buf.toString("utf8")));
        if (!s || s === "in corso") d.versoHub.push({ nota: f, stato: s || "senza esito", ...(chiuse.has(f) ? {} : { sessioneAperta: true }) });
      }
    }
    const forMe = new Set(hubNames.filter(x => owns(x, "DA_HUB", P) || CIRCOLARE.test(x)).map(noteName));
    d.esitiSenzaNota = [...mine.last.keys()].filter(k => !forMe.has(k));
  }
  /* 4. note arrivate direttamente nella cartella dell'Hub, e esiti dell'Hub */
  const h = { problemi: hubEsiti.bad.map(x => `${ESITI_REL} ${x}`), note: [], circolari: [], esitiSenzaNota: [] };
  if (!slug) {
    for (const f of hubNames.filter(x => /^DA_PROGETTI_.*\.md$/i.test(x)).sort()) {
      known.add(noteName(f));
      const s = outcome(hubEsiti.last.get(noteName(f)), esitoDentro(readFileSync(join(hub.briefings, f), "utf8")));
      if (!s || s === "in corso") h.note.push({ nota: f, stato: s || "senza esito" });
    }
    /* circolari: una riga sola nell'Hub, non una per scrivania; l'esito si aspetta da quelle che hanno ESITI_NOTE.md */
    for (const f of hubNames.filter(x => CIRCOLARE.test(x)).sort()) if (!esitoDentro(readFileSync(join(hub.briefings, f), "utf8"))) {
      const mancano = convertite.filter(c => { const e = c.last.get(noteName(f)); return !e || e.stato === "in corso"; }).map(c => c.slug);
      if (!convertite.length || mancano.length) h.circolari.push({ nota: f, stato: mancano.length ? `mancano ${mancano.join(" ")}` : "senza esito" });
    }
    h.esitiSenzaNota = [...hubEsiti.last.keys()].filter(k => !known.has(k));
  }
  return { scrivanie: out, hub: h, repo: { path: hub.repoPath, branch: hub.branch, ref: hubRef } };
}

/* Consegna: vedi testata. Restituisce { code, righe }. dopoConfronto: solo per le prove (cosa succede fra confronto e commit). */
/* attesa = { session, head } della ricevuta appena pubblicata: il publisher chiede la consegna di QUELLA chiusura, non della piu' recente trovata. */
export function deliver(root, { slug = null, index = null, attesa = null, dopoConfronto = null } = {}) {
  const righe = [], dico = (x) => { if (!righe.includes(x)) righe.push(x); }, fine = (code, ...x) => { x.forEach(dico); return { code, righe }; };
  const idx = index || join(root, "hub", "steelwolf-empire-hub", "_status", "_PROJECTS_INDEX.yaml");
  if (slug) { const P = resolveProject(root, slug, index); if (P.error) return fine(2, P.error);
    if (isHubRepo(P)) return fine(10, `${slug}: e' l'Hub, la sua scheda e' gia' a casa`); slug = P.slug; }
  const H = existsSync(idx) && loadProjects(idx).filter(x => x.swe_writes !== false && x.repo).map(x => resolveProject(root, x.slug, index)).find(P => !P.error && isHubRepo(P));
  if (!H || !H.branch) return fine(2, "progetto dell'Hub non trovato nell'index");
  if (!existsSync(join(H.repoPath, ".git"))) return fine(2, `nessun repository git in ${H.repoPath}`);
  const git = (args, { extra = {}, ...o } = {}) => execFileSync("git", ["-C", H.repoPath, ...args], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 120000, input: "", env: envGit({ GIT_TERMINAL_PROMPT: "0", ...extra }), ...o }).trim();
  const err = (e) => String(e.stderr || e.message).trim().split("\n").slice(-3).join(" | ");
  const ref = `refs/remotes/origin/${H.branch}`, scarica = () => { git(["fetch", "--quiet", "origin", `+refs/heads/${H.branch}:${ref}`]); return git(["rev-parse", ref]); };
  const arrivata = (l, at) => l.every(d => { try { return git(["rev-parse", `${at}:${d.copia.path}`]) === d.blob; } catch { return false; } });
  const NORMALI = ["DA_CONSEGNARE", "AGGIORNATA", "NON_CONVERTITA", "SENZA_RICEVUTA", ...(slug ? [] : ["NON_PUBBLICATO"])];   /* nel giro generale una scrivania senza ramo su origin non e' un guasto */
  /* prima di scegliere la ricevuta si aggiorna origin/<ramo> delle scrivanie: con un clone indietro "gia' nell'Hub" sarebbe falso (Codex S233 B4).
   * Cambia solo il riferimento remoto, non cartella ne' rami. Fetch fallito = quella scrivania non si consegna. */
  const nonAggiornate = new Map();
  for (const P of loadProjects(idx).filter(x => x.swe_writes !== false && x.repo && (!slug || x.slug === slug)).map(x => resolveProject(root, x.slug, index))) {
    if (P.error || !P.branch || isHubRepo(P) || !existsSync(join(P.repoPath, ".git"))) continue;
    const q = (a) => execFileSync("git", ["-C", P.repoPath, "-c", "gc.auto=0", "-c", "maintenance.auto=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120000, env: envGit({ GIT_TERMINAL_PROMPT: "0" }) });
    const rr = `refs/remotes/origin/${P.branch}`;
    try { q(["fetch", "--quiet", "origin", `+refs/heads/${P.branch}:${rr}`]); }
    catch (e) { let mai = false; try { q(["ls-remote", "--exit-code", "--heads", "origin", `refs/heads/${P.branch}`]); } catch (x) { mai = x.status === 2; }   /* 2 = il server risponde e il ramo non c'e': mai pubblicata, la segnala NON_PUBBLICATO. Ogni altro errore = non lo so */
      if (mai) { try { q(["rev-parse", "--verify", "--quiet", rr]); mai = false; } catch { /* nemmeno in locale */ } }
      if (!mai) nonAggiornate.set(P.slug, err(e)); }
  }
  let ultimo = "";
  for (let giro = 1; giro <= 3; giro++) {
    if (giro > 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000 * giro);
    /* un solo commit dell'Hub per confronto, base e controllo: se origin si muove dopo, la spinta viene rifiutata e si ricomincia */
    let base; try { base = scarica(); } catch (e) { ultimo = err(e); continue; }
    let r; try { r = collect(root, { slug, index, hubAt: base }); } catch (e) { return fine(2, err(e)); }
    for (const d of r.scrivanie) {
      if (nonAggiornate.has(d.slug)) { d.copia = null; d.stato = "INCONCLUSIVO"; d.problemi = [`fetch della scrivania non riuscito: ${nonAggiornate.get(d.slug)}`]; }
      else if (attesa && (d.sessione !== attesa.session || d.head !== attesa.head || !["DA_CONSEGNARE", "AGGIORNATA"].includes(d.stato))) {
        d.copia = null; d.problemi.unshift(`attesa la chiusura ${attesa.session} (${attesa.head.slice(0, 7)}), su origin c'e' ${d.sessione || "nessuna chiusura"} (${d.head ? d.head.slice(0, 7) : "-"}), stato ${d.stato}`); d.stato = "ALTRA_CHIUSURA"; }
    }
    const guasti = r.scrivanie.filter(d => !NORMALI.includes(d.stato)); guasti.forEach(d => dico(`${d.slug}: ${d.stato} - ${[...d.problemi, d.nota].filter(Boolean).join("; ")}`));
    const l = r.scrivanie.filter(d => d.copia);
    if (!l.length) {
      const ok = r.scrivanie.filter(d => d.stato === "AGGIORNATA");
      if (guasti.length) return fine(2);
      return ok.length ? fine(0, `gia' nell'Hub: ${ok.map(d => `${d.slug} ${d.sessione}`).join(", ")}`) : fine(10, `niente da consegnare: ${r.scrivanie.map(d => `${d.slug} ${d.stato}`).join(", ")}`);
    }
    if (dopoConfronto) dopoConfronto(giro);
    const tmp = mkdtempSync(join(tmpdir(), "swe-consegna-")), extra = { GIT_INDEX_FILE: join(tmp, "index") };
    try {
      git(["read-tree", base], { extra });
      for (const d of l) { d.blob = git(["hash-object", "-w", "--stdin"], { input: d.copia.testo }); git(["update-index", "--add", "--cacheinfo", `100644,${d.blob},${d.copia.path}`], { extra }); }
      const msg = l.length === 1 ? `STATUS(${l[0].slug} ${l[0].sessione}): ${l[0].copia.messaggio}` : `STATUS(raccolta): ${l.map(d => `${d.slug} ${d.sessione}`).join(", ")}`;
      const sha = git(["commit-tree", git(["write-tree"], { extra }), "-p", base, "-F", "-"], { input: msg + "\n" });
      const toccati = git(["diff-tree", "-r", "--no-commit-id", "--name-only", "-z", base, sha]).split("\0").filter(Boolean).sort().join("\n");
      if (toccati !== l.map(d => d.copia.path).sort().join("\n")) return fine(2, `STOP: il commit costruito tocca file inattesi (${toccati}): non spinto`);
      try { git(["push", "--quiet", "origin", `${sha}:refs/heads/${H.branch}`]); } catch (e) { ultimo = err(e); }
      if (arrivata(l, scarica())) return fine(guasti.length ? 2 : 0, ...l.map(d => `consegnata: ${d.slug} ${d.sessione} -> ${d.copia.path} su ${H.branch}`));
    } catch (e) { ultimo = err(e); } finally { rmSync(tmp, { recursive: true, force: true }); }
  }
  return fine(2, `consegna non riuscita dopo 3 tentativi: ${ultimo}`);
}

const isMain = process.argv[1] && /sw-raccolta\.mjs$/.test(process.argv[1]);
if (isMain) {
  const A = (k) => { const a = process.argv.find(v => v.startsWith("--" + k + "=")); return a ? a.slice(k.length + 3) : null; };
  const has = (k) => process.argv.includes("--" + k), root = A("root");
  const strani = process.argv.slice(2).filter(v => !/^(--check|--deliver|--(root|slug|index|session|head)=.+)$/.test(v));
  const att = A("session") || A("head") ? { session: A("session"), head: A("head") } : null;
  const attKo = att && !(has("deliver") && A("slug") && att.session && /^[0-9a-f]{40}$/.test(att.head || ""));
  if (!root || strani.length || attKo || has("check") === has("deliver")) {
    if (attKo) console.error("--session e --head (40 caratteri) vanno insieme, con --deliver e --slug");
    if (strani.length) console.error(`argomento non riconosciuto o senza valore: ${strani.join(" ")}`); console.error("uso: sw-raccolta.mjs --root=<SteelWolf_Empire> --check | --deliver [--slug=<slug> [--session=<S> --head=<sha>]]"); process.exit(3); }
  if (has("deliver")) {
    let r; try { r = deliver(root, { slug: A("slug"), index: A("index"), attesa: att }); } catch (e) { r = { code: 2, righe: [e.message] }; }
    console.log(`SW-RACCOLTA consegna: ${{ 0: "OK", 10: "NON APPLICABILE", 2: "IN SOSPESO" }[r.code]}`); r.righe.forEach(x => console.log(`  ${x}`)); process.exit(r.code);
  }
  let r; try { r = collect(root, { slug: A("slug"), index: A("index") }); } catch (e) { console.error(`SW-RACCOLTA: STOP\n  · ${e.message}`); process.exit(2); }
  console.log("SW-RACCOLTA check (SOLA LETTURA: nessun file creato o modificato)");
  let bad = r.hub.problemi.length;
  const notes = (t, l) => l.length && console.log(`    ${t} (${l.length}): ${l.map(x => x.nota + (x.stato === "senza esito" ? "" : ` [${x.stato}]`) + (x.sessioneAperta ? " [sessione aperta]" : "")).join(", ")}`);
  for (const d of r.scrivanie) {
    bad += d.problemi.length;
    console.log(`  ${d.slug}: ${d.stato}${d.sessione ? ` · ${d.sessione}` : ""}${d.head ? ` · ${d.head.slice(0, 7)}` : ""}${d.copia && d.copia.da ? ` · nell'Hub ${d.copia.da}` : ""}${d.fetch ? ` · fetch ${d.fetch.slice(0, 16)}Z` : ""}`);
    if (d.nota) console.log(`    ${d.nota}`);
    d.problemi.forEach(x => console.log(`    ! ${x}`));
    notes("note dell'Hub da chiudere", d.versoScrivania); notes("note per l'Hub da chiudere", d.versoHub);
    if (d.esitiSenzaNota.length) console.log(`    esiti senza nota: ${d.esitiSenzaNota.join(", ")}`);
  }
  console.log("  Hub:"); r.hub.problemi.forEach(x => console.log(`    ! ${x}`)); notes("note ricevute da chiudere", r.hub.note); notes("circolari da chiudere", r.hub.circolari);
  if (r.hub.esitiSenzaNota.length) console.log(`    esiti senza nota: ${r.hub.esitiSenzaNota.join(", ")}`);
  const da = r.scrivanie.filter(d => d.copia).map(d => d.slug);
  console.log(`SW-RACCOLTA: ${r.scrivanie.length} scrivanie, ${da.length} da consegnare${da.length ? ` (${da.join(", ")}: --deliver)` : ""}, ${bad} segnalazioni`);
  console.log(JSON.stringify({ mode: "check", scrivanie: r.scrivanie.map(({ copia, ...x }) => ({ ...x, daConsegnare: !!copia })), hub: r.hub }));
  process.exit(bad ? 1 : 0);
}
