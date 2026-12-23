#!/usr/bin/env node
/* Card v2, prototipo S234 (L11.96). Legge i file dell'Hub in SOLA LETTURA e produce dati.json per la card:
 * checklist (sezione 0 di EMPIRE_OPEN_ITEMS), roadmap (corsia L11), decisioni gia' prese (EMPIRE_WORKLOG), voci saltate.
 * Uso: node genera-dati.mjs <cartella Hub> <numero sessione> <uscita.json>
 * SOLO SteelWolf: le voci la cui scrivania o il cui titolo e' di Nexus si contano e non si mostrano (Luke, S234: gli Empire non si mescolano).
 * Nessuna voce viene spuntata o cambiata qui: i segnali dicono solo dove guardare. */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const [hub, nS, out] = process.argv.slice(2), N = Number(nS);
if (!hub || !N || !out) { console.error("uso: genera-dati.mjs <hub> <sessione> <uscita.json>"); process.exit(1); }
const leggi = f => readFileSync(join(hub, f), "utf8").replace(/\r/g, "").split("\n");
const OI = leggi("EMPIRE_OPEN_ITEMS.md"), WL = leggi("EMPIRE_WORKLOG.md");
const STATI = { "☐": "aperta", "◐": "in corso", "⏳": "in corso", "✅": "fatta", "⏸": "rinviata", "🔒": "rinviata" };
const RISERVATO = /passphrase|password|segret|credenzial|chiave_backup|token/i, FERMA = 5;
const pulito = s => s.replace(/\*\*|`|~~/g, "").replace(/\s+/g, " ").trim();
/* seconda fascia: resta il titolo, si nascondono dettagli e note (backup, chiavi, protezioni che non scattano) */
const DELICATO = /\.ssh|\bKEY\b|chiav[ei]|\bVPS\b|cookie|aggira|bypass|restic|deploy key/i;
/* gli Empire non si mescolano: si tolgono le frasi che parlano dell'altro, nei titoli resta "altro Empire" */
const ALTRO = /nexus|workdash|NX-S\d/i;
const senza = s => s.split(/(?<=[.;])\s+/).filter(x => !ALTRO.test(x)).join(" ").trim();
const neutro = s => s.replace(/nexus[_ ]empire|nexus|workdash|NX-S\d+/gi, "altro Empire");
const protetto = s => RISERVATO.test(s) || DELICATO.test(s) ? "" : senza(s);
const scartate = [];
const taglia = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…";

/* registro di lavoro: numero -> sessione, e decisioni */
const sess = new Map(), decise = [];
for (const l of WL) {
  const m = l.match(/^(?:- )?\*\*(\d+) · (\S+)[^·]*(?:\([^)]*\))? · (.*)$/); if (!m) continue;
  const s = [...l.matchAll(/\bS(2\d\d)\b/g)].map(x => +x[1]).filter(x => x <= N); if (s.length) sess.set(+m[1], s[0]);
  if (/^DECISIONE/.test(m[3]) && s[0] >= N - 1) { const t = pulito(m[3].replace(/^DECISIONE[^·]*· /, "").replace(/^S\d+ /, "")); decise.push({ n: +m[1], t: m[2], testo: t }); }
}
/* checklist */
const da = OI.findIndex(l => l.startsWith("## 0.")), a = OI.findIndex((l, i) => i > da && l.startsWith("## 1.")), voci = []; let piano = "", altroEmpire = 0;
for (const l of OI.slice(da, a)) {
  if (l.startsWith("### ")) { piano = pulito(l.slice(4)).replace(/^Piano (Fondazione|Conversione) — /, "").replace(/\s*\((aperta|riscritta|addendum|ordine|packet|ciascuno).*$/, ""); continue; }
  if (!/^\| [*A-Z]/.test(l)) { if (/^\|\s*[~`*]*[A-Z][A-Za-z]*\d*[.-]\d/.test(l)) scartate.push({ riga: l.slice(0, 40), motivo: "inizio riga non previsto" }); continue; }
  const c = l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(x => x.trim()), id = pulito(c[0]);
  if (!/^[A-Z][A-Za-z0-9.\-]*\d[A-Za-z0-9.\-]*$/.test(id)) { if (/\d/.test(id)) scartate.push({ riga: id.slice(0, 40), motivo: "codice non leggibile" }); continue; }
  const ks = c.findIndex((x, i) => i > 1 && Object.keys(STATI).some(k => x.startsWith(k))); if (ks < 0 && /^R\d+\./.test(id)) continue; /* regole, non voci */ if (ks < 0) { scartate.push({ riga: id, motivo: "stato non leggibile" }); continue; }
  if (/^Nexus/i.test(pulito(c[3] || "")) || /^(Nexus|WorkDASH)/i.test(pulito(c[1]))) { altroEmpire++; continue; }
  const stato = /^alias/i.test(pulito(c[2] || "")) ? "sostituita" : STATI[[...c[ks]][0]], testo = pulito(c[1]), nota = pulito(c.slice(ks + 1).join(" ")), tutto = l, ris = RISERVATO.test(tutto);
  const viste = [...tutto.matchAll(/\bS(2\d\d)\b/g)].map(x => +x[1]).concat([...tutto.matchAll(/WORKLOG ([\d, \-e]+)/g)].flatMap(x => x[1].match(/\d+/g) || []).map(x => sess.get(+x)).filter(Boolean)).filter(x => x <= N);
  const ultima = viste.length ? Math.max(...viste) : null, viva = stato === "aperta" || stato === "in corso", segni = [];
  if (stato === "in corso" && /✅ al commit/.test(tutto)) segni.push("spunta");
  if (viva && /SOSTITUIT[AE]/.test(tutto)) segni.push("sostituita");
  if (viva && !segni.length) { if (ultima === null) segni.push("senzadata"); else if (N - ultima >= FERMA) segni.push("ferma"); }
  if (viva && /decisione/i.test(c[2] || "") && /owner/i.test(c[3] || "")) segni.push("decidi");
  const p = testo.search(/[.:;](\s|$)/), tit = p > 18 && p < 120 ? testo.slice(0, p) : taglia(testo, 110);
  voci.push({ id, piano, t: ris ? "Voce riservata, si legge nell'Hub" : neutro(tit), d: ris || DELICATO.test(tutto) || stato === "fatta" ? "" : taglia(senza(testo.slice(tit.length).replace(/^[.:;…\s]+/, "")), 360), nota: ris || DELICATO.test(tutto) || stato === "fatta" ? "" : taglia(senza(nota), 220), desk: pulito(c[3] || "").split(/,\s*/).filter(x => !ALTRO.test(x)).join(", "), stato, ultima, segni });
}
/* roadmap: corsie con le voci citate, intervalli compresi */
const per = new Map(voci.map(v => [v.id, v])), corsie = [];
for (const l of OI) {
  const m = l.match(/^- \*\*(S\d+|Now|Next|Later)([^*]*)\*\*\s*(.*)$/); if (!m || !/L11\./.test(l)) continue;
  const ids = []; for (const x of m[3].matchAll(/L11\.(\d+)(?:-L11\.(\d+))?/g)) for (let i = +x[1]; i <= +(x[2] || x[1]); i++) if (per.has("L11." + i) && !ids.includes("L11." + i)) ids.push("L11." + i);
  const al = (m[2].match(/S(\d+)/) || m[1].match(/^S(\d+)/) || [])[1];
  corsie.push({ nome: m[1], sessione: al ? +al : null, testo: taglia(protetto(pulito(m[3])) || "Testo riservato, si legge nell'Hub", 600), ids });
}
/* andamento di L11 alle ultime chiusure: dal file com'era nel commit di ogni ricevuta */
const andamento = readdirSync(join(hub, "_session/receipts")).map(f => f.match(/^predator_S(\d+)_CLOSE\.json$/)).filter(Boolean).map(m => +m[1]).sort((x, y) => x - y).slice(-9).map(n => {
  const head = JSON.parse(readFileSync(join(hub, `_session/receipts/predator_S${n}_CLOSE.json`), "utf8").replace(/^\uFEFF/, "")).head; if (!/^[0-9a-f]{40}$/.test(head)) { scartate.push({ riga: "ricevuta S" + n, motivo: "commit non valido" }); return { s: n, tot: 0 }; }
  const x = spawnSync("git", ["-C", hub, "show", head + ":EMPIRE_OPEN_ITEMS.md"], { encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
  if (x.status !== 0) scartate.push({ riga: "andamento S" + n, motivo: "git show non riuscito" });
  const righe = (x.stdout || "").split("\n").filter(l => /^\| L11\.\d+ \|/.test(l) && !/\| Nexus[^|]*\| *[☐◐✅⏳⏸]/.test(l)); return { s: n, tot: righe.length, fatte: righe.filter(l => l.includes("| ✅")).length };
}).filter(x => x.tot);
/* scrivanie SteelWolf dalla raccolta ufficiale, sola lettura */
let scrivanie = []; const rac = join(hub, "../../plugin/steelwolf-empire-plugins/plugins/swe/assets/session/sw-raccolta.mjs");
const g = spawnSync(process.execPath, [rac, "--root=" + join(hub, "../.."), "--check"], { encoding: "utf8", maxBuffer: 1e8 }), j = (g.stdout || "").split("\n").find(l => l.startsWith("{"));
if (j) scrivanie = JSON.parse(j).scrivanie.map(x => ({ slug: x.slug, stato: x.stato, sessione: x.sessione, perHub: x.versoHub.length, perScrivania: x.versoScrivania.length}));
const dec2 = decise.map(d => ({ ...d, testo: protetto(d.testo) })).filter(d => d.testo).map(d => ({ ...d, testo: taglia(d.testo[0].toUpperCase() + d.testo.slice(1), 330) }));
writeFileSync(out, JSON.stringify({ generato: new Date().toISOString(), base: "hub", slug: "predator", empire: "SteelWolf Empire", sessione: N, scartate, andamento, scrivanie, voci, corsie, decise: dec2.reverse() }), "utf8");
const conta = f => voci.filter(f).length;
console.log(`voci ${voci.length} · fatte ${conta(v => v.stato === "fatta")} · L11 ${conta(v => v.id.startsWith("L11."))}`);
for (const s of ["spunta", "sostituita", "ferma", "senzadata", "decidi"]) console.log(s, conta(v => v.segni.includes(s)), "L11:", voci.filter(v => v.segni.includes(s) && v.id.startsWith("L11.")).map(v => v.id.slice(4)).join(" "));
console.log(corsie.map(c => `${c.nome}/${c.sessione}: ${c.ids.length} voci, fatte ${c.ids.filter(i => per.get(i).stato === "fatta").length}`).join("\n")); console.log("decise", decise.length);
console.log("andamento", JSON.stringify(andamento), "scartate", JSON.stringify(scartate), "scrivanie", scrivanie.length, "Nexus escluse", altroEmpire);
