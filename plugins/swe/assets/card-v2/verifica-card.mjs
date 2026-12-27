#!/usr/bin/env node
/* Controllo della card v2 (L11.96), sola lettura.
 * Uso: node verifica-card.mjs --slug=<s> --sessione=S<n> --repo=<cartella> <card.json> <dati.json> <index.html> [chiusura.json] [--avvio=trig_...]
 * Esce 0 se tutto torna, 1 se c'e' un errore: in quel caso la card non si aggiorna. */
import { readFileSync } from "node:fs"; import { spawnSync } from "node:child_process"; import { createHash } from "node:crypto";
const A = process.argv.slice(2), o = k => (A.find(x => x.startsWith(`--${k}=`)) || "").split("=").slice(1).join("="), [a, b, c, d4] = A.filter(x => !x.startsWith("--"));
if (!a || !b || !c || !o("slug") || !o("sessione") || !o("repo")) { console.error("uso: verifica-card.mjs --slug= --sessione=S<n> --repo= <card.json> <dati.json> <index.html>"); process.exit(1); }
const T = [a, b, c].map(f => readFileSync(f, "utf8")), M = JSON.parse(T[0]), G = JSON.parse(T[1]), E = [], no = (x, t) => { if (!x) E.push(t); };
const voci = new Set(G.voci.map(v => v.id)), unici = (l, n) => no(new Set(l).size === l.length, n + ": nomi ripetuti");
no(M.slug === o("slug") && G.slug === o("slug"), "scrivania diversa da " + o("slug")); no(M.sessione === o("sessione") && (G.nomeSessione || "S" + G.sessione) === o("sessione"), "sessione diversa da " + o("sessione"));
no(M.id === `${o("slug")}-${o("sessione")}`, "id della card diverso da scrivania e sessione"); no(M.empire.nome === G.empire, "Empire diverso fra card e dati"); no(["opening", "closing"].includes(M.kind), "tipo di card non valido");
for (const [l, n] of [[M.priorita, "priorita'"], [M.decisioni, "decisioni"], [M.aiuti, "aiutanti"], [M.lotti, "lotti"], [G.voci, "voci"]]) unici(l.map(x => x.id), n);
for (const p of M.priorita) { unici(p.passi.map(s => s.id), "passi di " + p.id); no(p.passi.every(s => s.id && s.t && ["tu", "claude", "insieme"].includes(s.chi) && (s.d === undefined || "bml".includes(s.d))), "passi incompleti in " + p.id); for (const v of p.voci) no(voci.has(v), `${p.id}: ${v} non esiste nella checklist`); }
no(M.priorita.length, "nessuna priorita'"); no(!M.avvio || /^trig_\w+$/.test(M.avvio.trigger || ""), "avvio automatico: codice del promemoria non valido"); no(!o("avvio") || M.avvio?.trigger === o("avvio"), "avvio automatico: il codice nella card non e' quello del promemoria appena creato"); const HUB = G.base === "hub";
const C = d4 ? JSON.parse(readFileSync(d4, "utf8")) : null; no(!M.chiusura || C, "la card ha la chiusura ma manca chiusura.json");
if (C) { no(C.id === M.id, "chiusura di " + C.id); no(M.priorita.every(p => C.promesse.some(x => x.id === p.id)), "una priorita' manca nella chiusura"); no(C.promesse.every(x => x.esito !== "fatto" || (x.prova.length && x.prova.every(q => q.ok))), "un «fatto» senza prova"); no(C.promesse.every(x => x.esito === "fatto" || x.nota), "manca la nota per chi continua: " + C.promesse.filter(x => x.esito !== "fatto" && !x.nota).map(x => x.id).join(", ")); no(C.apertura && typeof C.apertura.note === "string" && (M.teServe || []).every(x => C.apertura.serve?.includes(x.id)), "chiusura senza gli esiti di cio' che era scritto all'apertura: rifarla con chiusura.mjs"); no(new Date(C.generato) >= new Date(G.generato), "chiusura piu' vecchia dei dati"); }
for (const l of M.lotti) no(Number.isInteger(l.stadio) && l.stadio >= 0 && l.stadio < M.stadi.length, l.id + ": stadio non valido");
for (const v of M.pianoApertura) no(voci.has(v), `piano di apertura: ${v} non si legge nella checklist`);
for (const d of M.decisioni) { const s = d.op.map(x => x.v); no(s.includes(d.prop), d.id + ": il consigliato non e' fra le scelte"); no(voci.has(d.voce), `${d.id}: ${d.voce} non esiste`); no(d.op.every(x => x.t && x.poi), d.id + ": scelta senza conseguenza");
  for (const x of d.auto || []) no(s.includes(x.val) && M.decisioni.find(q => q.id === x.se.id)?.op.some(q => q.v === x.se.val), d.id + ": regola automatica rotta");
  if (d.dipende) no(M.decisioni.some(q => q.id === d.dipende.id), d.id + ": dipende da una decisione che non c'e'"); }
for (const x of Object.values(M.consigli).flat()) if (x.voce) no(voci.has(x.voce), "consigliato " + x.voce + " non esiste");
for (const x of M.aiuti) for (const l of x.lotti) no(M.lotti.some(q => q.id === l), `aiutante ${x.id}: ${l} non esiste`);
for (const x of [...M.eventi, ...M.scadenze, ...M.misure]) no(!isNaN(new Date(x.t)), "data non valida: " + x.n);
no(Date.now() - new Date(G.generato) < 36e5, "dati letti da piu' di un'ora: rigenerarli");
if (HUB) { no(G.scrivanie.length, "nessuna scrivania letta"); no(G.corsie.length, "nessuna corsia della roadmap letta"); } no(!G.scartate.length, "righe non lette: " + JSON.stringify(G.scartate));
/* comando da copiare: solo il publisher, solo questi parametri, messaggio fra apici singoli */
const CMD = /^& "\$env:USERPROFILE\\SteelWolf_Empire\\plugin\\steelwolf-empire-plugins\\plugins\\swe\\assets\\session\\swe-publish\.ps1" -Root "\$env:USERPROFILE\\SteelWolf_Empire" -Slug [a-z0-9-]+ -Session S\d+ -Kind (open|work|close) -Manifest _session\\publish\\[\w.-]+\.txt -Message '[^'‘’‚‛\p{C}]*'$/u;
for (const l of M.lotti) if (l.cmd) no(CMD.test(l.cmd), l.id + ": comando fuori dalla forma ammessa");
/* testi: niente altro Empire, niente segreti; il filtro e' quello della pagina, uno solo */
const testi = x => typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(testi) : [], tutti = [...testi(M), ...testi(G), ...testi(C && { ...C, apertura: { ...C.apertura, note: "", voce: "" } })] /* i testi liberi di Luke li ha gia' controllati la pagina */;
const altro = tutti.filter(t => /nexus|workdash|NX-S\d/i.test(t)); no(!altro.length, "testi dell'altro Empire: " + altro.slice(0, 3).map(t => t.slice(0, 70)).join(" | "));
const f = T[2].match(/^const SEGRETO=\/(.*)\/i;$/m); no(f, "filtro dei segreti non trovato nella pagina"); if (f) { const S = new RegExp(f[1], "i"), n = tutti.filter(t => S.test(t)).length; no(!n, n + " testi sembrano contenere un segreto"); }
if (o("repo")) { const h = spawnSync("git", ["-C", o("repo"), "rev-parse", "--short=7", "HEAD"], { encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } }).stdout?.trim(), m = M.misure.find(x => /GitHub/.test(x.n)); no(h && m?.v.includes(h), `la card dice "${m?.v}", git dice ${h}`); }
console.log(E.length ? "ERRORE\n- " + E.join("\n- ") : `OK ${M.id}: ${M.decisioni.length} decisioni, ${voci.size} voci, impronte ${T.map(t => createHash("sha256").update(t).digest("hex").slice(0, 12)).join(" ")}`); process.exit(E.length ? 1 : 0);
