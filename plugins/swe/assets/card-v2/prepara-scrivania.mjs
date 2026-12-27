#!/usr/bin/env node
/* Card v2 (L11.96), base uguale per ogni scrivania, Hub compreso. SOLA LETTURA sul repository: scrive solo nella cartella di uscita.
 * Uso: node prepara-scrivania.mjs --root=<SteelWolf_Empire> --slug=<slug> --out=<cartella> [--avvio=trig_...] [--chiusura]
 *      node prepara-scrivania.mjs --root= --slug= --out= --segna [--pagina=<uuid>] [--sigilla]   (solo card.json in --out: pagina della sessione, sola lettura)
 * --chiusura: tiene la card confermata che c'e' gia' in --out e rinnova solo dati.json, le due misure di GitHub e avvio. Le altre misure erano dell'apertura e si tolgono.
 * Genera card.json e dati.json da: indice dei progetti, git, ricevute, briefing della sessione dopo (blocco swe-model),
 * scheda _session/status.yaml, PROJECT_CHECKLIST.md. Cio' che non c'e' non compare: nessun dato si inventa.
 * Blocco facoltativo ```card-v2 {json}``` nello stesso briefing: decisioni, scadenze, lotti, consigli, scritti dalla chiusura.
 * L'Hub (predator) legge i suoi registri con genera-dati.mjs. */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs"; import { spawnSync } from "node:child_process"; import { join, dirname, relative, resolve, isAbsolute } from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url"; import { hostname } from "node:os";
const QUI = dirname(fileURLToPath(import.meta.url)), DEF = { plugin: join(QUI, "../.."), costanti: join(QUI, "costanti.json") }, o = k => (process.argv.find(x => x.startsWith(`--${k}=`)) || "").split("=").slice(1).join("=") || DEF[k] || "", stop = t => { console.error("STOP: " + t); process.exit(1); };
for (const k of ["root", "slug", "plugin", "costanti", "out"]) if (!o(k)) stop("manca --" + k);
/* dopo la creazione della pagina, o a chiusura confermata: si annota card.json e basta */
if (process.argv.includes("--segna")) { const f = join(o("out"), "card.json"); if (!existsSync(f)) stop("manca " + f); const x = JSON.parse(readFileSync(f, "utf8")); if (x.slug !== o("slug")) stop("in --out c'e' la card di " + x.slug);
  if (o("pagina")) { if (!/^[0-9a-f-]{36}$/.test(o("pagina"))) stop("pagina non valida: serve il codice di 36 caratteri"); if (x.pagina && x.pagina !== o("pagina")) stop(`${x.id} ha gia' la pagina ${x.pagina}`); x.pagina = o("pagina"); }
  if (process.argv.includes("--sigilla")) x.solaLettura = true; writeFileSync(f, JSON.stringify(x, null, 1)); console.log(`${x.id}: pagina ${x.pagina || "non annotata"}${x.solaLettura ? ", sola lettura" : ""}`); process.exit(0); }
const { resolveProject, receiptRules } = await import(pathToFileURL(join(o("plugin"), "assets/session/policy.mjs")).href);
const P = resolveProject(o("root"), o("slug")); if (P.error) stop(P.error); const HUB = P.slug === "predator";
const git = (...a) => { const x = spawnSync("git", ["-C", P.repoPath, ...a], { encoding: "utf8", maxBuffer: 5e7, env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } }); return x.status === 0 ? x.stdout.trim() : null; };
const leggi = f => existsSync(f) ? readFileSync(f, "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "") : null, pulito = s => s.replace(/\*\*|`|~~/g, "").replace(/\s+/g, " ").trim();
const slugga = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "x";
/* uscita dentro il repository: ammessa solo se git la ignora */
const REL = relative(P.repoPath, resolve(o("out"))); if (REL && !REL.startsWith("..") && !isAbsolute(REL) && spawnSync("git", ["-C", P.repoPath, "check-ignore", "-q", join(REL, "card.json")]).status !== 0) stop("la cartella di uscita e' nel repository ma git non la ignora: " + REL);
/* ultima chiusura e sessione che si apre */
const R = receiptRules(P), dir = join(P.repoPath, "_session/receipts"), scartate = []; let ult = null;
for (let n = 1; n < 1000; n++) { const h = R.closeHits(dir, P.prefix + n); if (h.length) ult = n; }
if (ult === null) stop("nessuna ricevuta di chiusura: la scrivania non e' ancora passata al metodo nuovo");
const fileRic = R.closeHits(dir, P.prefix + ult)[0], ric = JSON.parse(leggi(join(dir, fileRic))), perche = R.closeOk(fileRic, P.prefix + ult, ric.project); if (perche) stop("ricevuta non valida: " + perche);
const N = ult + 1, S = P.prefix + N, head = git("rev-parse", "HEAD") || stop("git non risponde"), ramo = git("branch", "--show-current"), rem = git("rev-parse", "origin/" + (P.branch || ramo));
const dopo = git("rev-list", "--count", ric.head + "..HEAD"), ora = new Date().toISOString();
/* briefing: priorita' preparate dalla chiusura precedente */
const CHIUDE = process.argv.includes("--chiusura"), br = leggi(join(P.briefings, S + "_OPEN.md")) || "", bl = br.match(/```swe-model\n([\s\S]*?)\n```/); let mod = null; if (bl) try { mod = JSON.parse(bl[1]); } catch { scartate.push({ riga: S + "_OPEN.md", motivo: "blocco swe-model non leggibile" }); }
if (CHIUDE) mod = { priorities: [] }; /* in chiusura vale la card confermata, non il briefing */ else if (!mod?.priorities?.length) stop(`${S}_OPEN.md senza priorita' leggibili: vanno scritte prima di aprire`);
if (!CHIUDE && (!R.isMine(mod.scope?.project) || mod.scope?.session !== S)) stop(`il briefing parla di ${mod.scope?.project} ${mod.scope?.session}, non di ${P.slug} ${S}`);
const RIS = { low: "basso", med: "medio", medium: "medio", high: "alto" };
const priorita = mod.priorities.map((p, i) => { const visti = new Set(), dod = p.details?.dod || p.fai || p.title; return { id: slugga((p.badge || "p" + i) + "-" + p.title), t: p.title, c: p.badge || "P" + i, r: RIS[p.risk] || "medio", semplice: p.fai && p.fai !== p.title ? p.fai + "." : "", perche: "", fine: dod, serve: [p.stima, p.moscow === "Must" ? "da fare in questa sessione" : ""].filter(Boolean).join(", "), voci: [],
  passi: (Array.isArray(p.details?.piano) && p.details.piano.length ? p.details.piano : dod.split(/;\s+/)).map(pulito).filter(Boolean).map(t => { let id = slugga(t); while (visti.has(id)) id += "2"; visti.add(id); return { id, t: t[0].toUpperCase() + t.slice(1).replace(/\.$/, ""), chi: /\bLuke\b|\btuo GO\b/.test(t) ? "tu" : "insieme", fatto: false }; }), ...Object.fromEntries([["semplice", "plain"], ["prima", "prima"], ["dopo", "dopo"], ["rischio", "rischi"], ["skill", "skill"], ["consiglio", "consiglio"]].filter(x => p.details?.[x[1]]).map(x => [x[0], p.details[x[1]]])), voci: HUB ? [...new Set(p.title.match(/\bL\d+\.\d+\b/g) || [])] : [] }; });
/* scheda di stato: letta riga per riga, solo i campi noti */
const yt = leggi(join(P.repoPath, "_session/status.yaml")) || "", st = {}; let cur = null;
for (const l of yt.split("\n")) { let m; if ((m = l.match(/^([a-z_]+):\s*(.*)$/))) { cur = m[1]; st[cur] = m[2] === "" ? [] : m[2] === "[]" ? [] : m[2].replace(/^"|"$/g, ""); } else if ((m = l.match(/^\s+-\s*"?(.*?)"?\s*$/)) && Array.isArray(st[cur])) st[cur].push(m[1]); }
const L = k => Array.isArray(st[k]) ? st[k] : [];
/* checklist: caselle sotto i titoli di secondo livello, fuori dai blocchi di codice */
const voci = []; let piano = "Checklist", np = 0, codice = false;
for (const l of (leggi(join(P.repoPath, "PROJECT_CHECKLIST.md")) || "").split("\n")) { if (/^```/.test(l)) codice = !codice; if (codice) continue; let m;
  if ((m = l.match(/^## (.*)$/))) { piano = pulito(m[1]).replace(/\s+—\s+\d+\/\d+.*$/, ""); np++; continue; }
  if ((m = l.match(/^\s*- \[( |x|X|~)\] (.*)$/))) { const t = pulito(m[2]), p = t.search(/[.:;](\s|$)/), tit = p > 18 && p < 120 ? t.slice(0, p) : t.slice(0, 120); let h = 5381; for (const x of tit) h = (h * 33 ^ x.codePointAt(0)) >>> 0; let id = `C${np}-${h.toString(36).slice(-4)}`; while (voci.some(v => v.id === id)) id += "x"; voci.push({ id, piano, t: tit, d: t.slice(tit.length).replace(/^[.:;\s]+/, "").slice(0, 360), nota: "", desk: "", stato: m[1] === " " ? "aperta" : m[1] === "~" ? "in corso" : "fatta", ultima: null, segni: [] }); } }
/* l'apertura non si sposta: ricevuta di apertura, poi card gia' preparata, poi adesso */
const rA = leggi(join(dir, `${P.slug}_${S}.json`)), gia = leggi(join(o("out"), "card.json")), aperta = (rA && JSON.parse(rA).createdAt) || (gia && JSON.parse(gia).id === `${P.slug}-${S}` && JSON.parse(gia).aperta) || ora;
const K = JSON.parse(readFileSync(o("costanti"), "utf8")), et = (mod.scalars?.PROJECT_LABEL || P.slug).split("·")[0].trim(), quando = new Date(ric.publishedAt), g = x => new Date(x).toLocaleDateString("it-IT", { day: "numeric", month: "short", timeZone: "Europe/Rome" });
const M = { id: `${P.slug}-${S}`, slug: P.slug, kind: "opening", empire: { nome: "SteelWolf Empire", sigla: "SW", nota: "" }, sessione: S, titolo: priorita[0]?.t || "", progetto: et, pc: mod.pc === "ACE" ? "ACE" : "PREDATOR", tipo: mod.tipo || mod.scalars?.TIPO || mod.type || "da scegliere", aperta, giaAperta: !!rA, da: `${P.prefix}${ult}, chiusa il ${g(quando)}`, pull: "Da fare",
  teServe: [], misure: [{ n: et + " e GitHub", v: rem === head ? "Allineati a " + head.slice(0, 7) : `Diversi: PC ${head.slice(0, 7)}, GitHub ${rem ? rem.slice(0, 7) : "non letto"}`, ok: rem === head, t: ora, h: 1 }, { n: "Ultima chiusura", v: `${P.prefix}${ult} pubblicata, commit ${ric.head.slice(0, 7)}`, ok: true, t: ric.publishedAt, h: 9999 }, ...(+dopo > 1 ? [{ n: "Dopo la chiusura", v: `${dopo} commit`, ok: false, t: ora, h: 24 }] : [])],
  priorita, fatte: [], regole: K.regole, pianoApertura: [], cambi: L("done").map(t => ({ q: P.prefix + ult, t, r: "" })), decisioni: [], stadi: K.stadi, lotti: [], scadenze: [], eventi: [{ t: aperta, n: "Aperta" }], lezioni: [], nomi: {}, attende: [], nasce: [], pianoVoci: { prefisso: "", nome: "Checklist di " + et }, consigli: {}, aiuti: K.aiuti,
  premortem: L("blockers").map(r => ({ r, d: "Blocco dichiarato alla chiusura.", s: "aperto", l: P.prefix + ult })) };
const inS = L("pending").filter(t => !new RegExp(`\\(${S}[,)]`).test(t)); M.teServe = inS.map((t, i) => ({ id: "sospeso-" + i, t: t.length > 90 ? t.slice(0, 90).replace(/\s+\S*$/, "") + "…" : t, d: `Rimasto da ${P.prefix}${ult}` }));
const G = { generato: ora, base: "scrivania", slug: P.slug, empire: M.empire.nome, sessione: N, nomeSessione: S, scartate, andamento: [], scrivanie: [], voci, corsie: [], decise: [] };
/* note di apertura gia' scritte dalla chiusura, e blocco card-v2: solo campi noti, mai identita' o misure */
const nt = br.match(/```text\n([\s\S]*?)\n```/); if (nt) M.notaCoord = nt[1];
const cv = !CHIUDE && br.match(/```card-v2[ \t]*\n([\s\S]*?)\n```/); if (!cv && !CHIUDE && br.includes("```card-v2")) stop("blocco card-v2 presente ma non leggibile"); if (cv) { let x; try { x = JSON.parse(cv[1]); } catch { stop("blocco card-v2 non leggibile"); } const AMMESSI = ["titolo", "teServe", "decisioni", "lotti", "scadenze", "consigli", "nomi", "attende", "nasce", "lezioni", "premortem", "pianoApertura", "pianoVoci", "cambi", "fatte"], ACCODA = ["teServe", "premortem", "cambi"]; /* questi si aggiungono a cio' che e' stato misurato, non lo sostituiscono */ for (const k in x) AMMESSI.includes(k) ? M[k] = ACCODA.includes(k) ? [...M[k], ...x[k]] : x[k] : stop("campo non ammesso nel blocco card-v2: " + k); }
if (HUB) { if (!cv || !JSON.parse(cv[1]).pianoVoci) M.pianoVoci = { prefisso: "L11.", nome: "Conversione dei progetti (L11)" }; if (!M.pianoApertura.length) M.pianoApertura = priorita.flatMap(p => p.voci); }
let F = M; if (CHIUDE) { if (!gia) stop("manca la card confermata in --out: riprenderla dalla pagina"); F = JSON.parse(gia); if (F.id !== M.id) stop(`in --out c'e' la card di ${F.id}, non di ${M.id}`); F = { ...F, misure: M.misure.slice(0, 2) /* le altre erano dell'apertura: vecchie */, giaAperta: true, chiusura: true }; delete F.avvio; }
/* una pagina per sessione (S236): il nome porta il numero, la pagina gia' creata resta annotata */
F.titoloPagina = `Card ${HUB ? "SteelWolf" : et} ${S}`; const primaCard = gia ? JSON.parse(gia) : null; if (primaCard?.id === F.id && primaCard.pagina) F.pagina = primaCard.pagina;
if (o("avvio")) F.avvio = { trigger: o("avvio") };
mkdirSync(o("out"), { recursive: true }); writeFileSync(join(o("out"), "card.json"), JSON.stringify(F, null, 1)); if (HUB) { const x = spawnSync(process.execPath, [join(QUI, "genera-dati.mjs"), P.repoPath, String(N), join(o("out"), "dati.json")], { encoding: "utf8", maxBuffer: 5e7 }); if (x.status !== 0) stop("genera-dati: " + (x.stderr || x.stdout).trim()); } else writeFileSync(join(o("out"), "dati.json"), JSON.stringify(G));
const pag = (readFileSync(P.indexPath, "utf8").split(/^\s*- slug: /m).find(x => x.split(/\s/)[0] === P.slug) || "").match(/^\s*card_page:[ \t]*([^#\n]*)/m); if (pag && !/^[0-9a-f-]{36}$/.test(pag[1].trim())) stop("card_page non valido nell'index: serve solo il codice di 36 caratteri, senza virgolette"); if (HUB) voci.push(...JSON.parse(readFileSync(join(o("out"), "dati.json"), "utf8")).voci);
console.log(pag ? `card nuova: attiva. Pagina di questa sessione: ${F.pagina || "da creare"}, nome «${F.titoloPagina}»` : "card nuova: spenta (card_page assente nell'index: vale la card vecchia)");
console.log(`${M.id}: ${priorita.length} priorita', ${voci.length} voci (${voci.filter(v => v.stato === "fatta").length} fatte), ${M.cambi.length} cambi, ${M.teServe.length} in sospeso, GitHub ${rem === head ? "pari" : "DIVERSO"}`);
