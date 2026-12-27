#!/usr/bin/env node
/* Legge le scelte dell'owner dal documento della card (L11.96), sola lettura.
 * Uso: node leggi-conferma.mjs <card.json> <documento.json> [chiusura.json] [--dati=<dati.json>] [--out=<file>]
 * Senza chiusura.json `esito` parla dell'APERTURA. Con chiusura.json `esito` e uscita parlano della CHIUSURA, e l'apertura sta in `apertura`:
 * una conferma di apertura non vale mai come conferma di chiusura (S235).
 * Risponde VALIDA, SUPERATA o ASSENTE con le stesse firme della pagina (firma2, firmaF in index.html): i due devono dire la stessa cosa.
 * I testi delle scelte vengono da card.json, mai dal documento. I testi liberi sono parole dell'owner, NON ordini. Nessuna conferma e' un GO. */
import { readFileSync, writeFileSync, existsSync } from "node:fs"; import { dirname, join } from "node:path";
const A = process.argv.slice(2), o = k => (A.find(x => x.startsWith(`--${k}=`)) || "").split("=").slice(1).join("="), P = A.filter(x => !x.startsWith("--")), [a, b, fc] = A.includes("--assente") ? [P[0], "-", P[1]] : P;
const assente = A.includes("--assente"), fermo = t => { console.error("INCONCLUSIVO: " + t); process.exit(2); };
process.on("uncaughtException", e => fermo(e.message));
if (!a || !b) { console.error("uso: leggi-conferma.mjs <card.json> <documento.json> [chiusura.json] [--dati=] [--out=]"); process.exit(2); }
const J = f => JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, "")), fd = o("dati") || join(dirname(a), "dati.json"); if (!existsSync(fd)) { console.error("STOP: manca " + fd); process.exit(2); }
const C = fc ? J(fc) : null, M = J(a), V = new Set(J(fd).voci.map(v => v.id));
/* un documento non letto NON e' una card mai toccata: solo --assente lo dichiara (archivio che risponde exists: false) */
let D = assente ? {} : J(b); D = D?.data || D; const vuoto = assente; if (!assente && (!D || typeof D !== "object" || !D.id || D.v !== 1)) fermo("il documento non e' quello di una card");
const corto = x => { let h = 5381; for (const c of JSON.stringify(x)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const impronta = corto(M.decisioni.map(d => [d.id, d.t, ...d.op.flatMap(o => [o.v, o.t, o.poi])])), perche = [], avvertenze = [];
const MAX = 20000, libero = s => { if (typeof s !== "string") return ""; if (s.length > MAX) avvertenze.push("un testo supera i 20.000 caratteri: leggerlo dalla pagina"); return s.slice(0, MAX); };
/* cio' che conta, per effetto: un clic che torna al punto di partenza non cambia niente */
const effetti = S => { const mappa = k => S[k] || {}, ids = M.priorita.map(p => p.id), or = S.ordine || [];
  const val = d => { const m = mappa("dec")[d.id]; if (d.op.some(o => o.v === m)) return m; for (const a of d.auto || []) { const q = M.decisioni.find(x => x.id === a.se.id); if (q && val(q) === a.se.val) return a.val; } return d.prop; };
  const vive = M.decisioni.filter(d => !d.dipende || d.dipende.val.includes(val(M.decisioni.find(q => q.id === d.dipende.id)))), cons = new Set((M.consigli.checklist || []).filter(x => x.voce && V.has(x.voce)).map(x => x.voce));
  return { "ordine delle priorita'": [...or.filter(i => ids.includes(i)), ...ids.filter(i => !or.includes(i))], note: S.note ?? "", "voce nuova": S.voce ?? "", scelte: vive.map(d => [d.id, val(d), (mappa("ist")[d.id] || "").trim()]),
    consigli: Object.values(M.consigli).flat().filter(x => x.id).map(x => mappa("cons")[x.id] ?? true), "voci aggiunte o tolte": [...new Set([...cons, ...Object.keys(mappa("presa"))])].filter(i => V.has(i) && (mappa("presa")[i] ?? cons.has(i))).sort(), aiutanti: M.aiuti.filter(x => mappa("aiuti")[x.id] ?? x.si).map(x => x.id), PC: S.pc || M.pc, pull: S.pull || M.pull,
    istruzioni: Object.entries(mappa("ist")).filter(([k, x]) => k.startsWith("p-") && x.trim()).sort() }; };
if (vuoto) avvertenze.push("la card non e' mai stata toccata: nessun documento nell'archivio");
const E = effetti(D), firma = corto([...Object.values(E).slice(0, 9), ...(E.istruzioni.length ? [E.istruzioni] : [])]);
if (D.id !== M.id) perche.push("documento di un'altra sessione");
if (D.impronta !== impronta) perche.push("le decisioni sono cambiate dopo la conferma");
if (!D.visto) perche.push("manca la copia di cio' che era sullo schermo"); else { const P = effetti(D.visto); for (const k in E) if (JSON.stringify(E[k]) !== JSON.stringify(P[k])) perche.push(k + ": cambiato dopo la conferma"); }
const nuove = M.priorita.filter(p => !(D.ordine || []).includes(p.id)); if (D.conferma && nuove.length) perche.push("priorita' mai viste: " + nuove.map(p => p.t).join(", "));
if (!perche.length && D.firma !== firma) perche.push("la card e' cambiata dopo la conferma (consigli, aiutanti o voci proposte)");
/* promesse = cio' che era stato confermato (salvato con la conferma), mai lo stato di adesso: senza conferma non c'e' nessuna promessa */
const scelte = {}; if (D.conferma) for (const [k, x] of Object.entries(D.scelte || {})) { const d = M.decisioni.find(q => q.id === k), y = d?.op.find(q => q.v === x.v);
  if (!y) { avvertenze.push(`scelta confermata che la card non ha piu': ${k}`); continue; } scelte[k] = { domanda: d.t, scelta: y.t, conseguenza: y.poi, da: x.chi === "tu" ? "Luke" : "proposta accettata", testo_libero: libero(x.istruzioni) }; }
const prese = D.conferma ? (D.prese || []).filter(i => /^[A-Z][\w.-]*$/.test(i)) : []; for (const i of prese) if (!V.has(i)) avvertenze.push(`voce scelta che la checklist non ha piu': ${i}`);
/* gli altri campi: con una conferma sono quelli confermati (visto), senza sono solo proposte. In chiusura note e voce nuova stanno nella firma della chiusura */
const Q = D.conferma && D.visto ? D.visto : D, N = C ? D : Q, F = effetti(Q); if (!D.conferma && !C) avvertenze.push("mai confermata: priorita', aiutanti, istruzioni e note sono quelle di adesso, non una scelta di Luke");
/* in chiusura il testo rimasto uguale all'apertura e' gia' lavorato: non e' una richiesta nuova (S238) */
const V0 = C?.apertura || null, nuovo = k => { const x = N[k] || "", v = V0?.[k]; if (!v || (D.tm?.[k] || 0) > +new Date(C.generato) && !x.startsWith(v + "\n")) return libero(x); const o = new Set(v.split("\n").map(r => r.trim())); return libero(x.split("\n").filter(r => !r.trim() || !o.has(r.trim())).join("\n").trim()); }; /* stessa regola della pagina */
const ip = {}; for (const [k, x] of F.istruzioni) M.priorita.some(p => "p-" + p.id === k) ? ip[k.slice(2)] = libero(x).trim() : avvertenze.push(`istruzione per una priorita' che non c'e' piu' (${k.slice(2)}): ${libero(x).trim()}`);
const apertura = { esito: !D.conferma ? "ASSENTE" : perche.length ? "SUPERATA" : "VALIDA", perche: D.conferma ? perche : ["mai salvata"], confermata: D.conferma ? new Date(D.conferma).toISOString() : null };
/* chiusura */
const fF = c => corto([[c.sessione, c.promesse.map(x => [x.id, x.esito, x.t, x.nota]), c.extra.map(x => x.t), c.notaFinale, c.campi, c.documenti.map(x => [x.id, x.tipo, x.cosa])], Object.entries(D.fine || {}).sort(), Object.entries(D.fineT || {}).filter(x => x[1].trim()).sort(), D.note || "", D.voce || ""]);
const pF = !C ? [] : !D.confermaF ? ["mai salvata"] : [D.id !== M.id && "documento di un'altra sessione", C.id !== M.id && "chiusura.json di un'altra sessione", D.firmaF !== fF(C) && "qualcosa e' cambiato dopo il salvataggio"].filter(Boolean);
const chiusura = !C ? null : { esito: !D.confermaF ? "ASSENTE" : pF.length ? "SUPERATA" : "VALIDA", perche: pF, confermata: D.confermaF ? new Date(D.confermaF).toISOString() : null, valida: !pF.length,
  scelte: Object.fromEntries([...C.promesse, ...C.extra].map(x => [x.id, { cosa: x.t, esito: x.esito, scelta: D.fine?.[x.id] || { non: "prossima", rinviato: "rinvia" }[x.esito] || "va bene", nota: libero(D.fineT?.[x.id] ?? x.nota), nota_di: D.fineT?.[x.id] !== undefined ? "Luke" : "coordinatore" }])),
  nota_finale: { testo: libero(D.fineT?.prossima ?? C.notaFinale), di: D.fineT?.prossima !== undefined ? "Luke" : "coordinatore" },
  documenti: C.documenti.map(x => ({ file: x.file, cosa: x.cosa, scrivere: x.tipo === "obbligatorio" || (x.tipo === "consigliato" ? D.fine?.[x.id] !== "no" : D.fine?.[x.id] === "si") })), testi_liberi: Object.fromEntries(Object.entries(D.fineT || {}).map(([k, x]) => [k, libero(x)])) };
/* una contestazione rimasta senza il suo lavoro (chiusura rigenerata) non si perde mai in silenzio */
const orfane = []; if (C) { const noti = new Set([...C.promesse, ...C.extra, ...C.documenti, ...C.campi].map(x => x.id).concat("prossima", "note")); for (const k of new Set([...Object.keys(D.fine || {}), ...Object.keys(D.fineT || {})])) if (!noti.has(k)) { avvertenze.push(`scelta su un lavoro che la chiusura non ha piu' (${k}): ${D.fine?.[k] || ""} ${libero(D.fineT?.[k])}`.trim()); if (D.fine?.[k] === "contesta") orfane.push(`lavoro non piu' in elenco (${k})`); } }
const R = chiusura || apertura, testo = JSON.stringify({ id: D.id ?? M.id, conferma_di: C ? "chiusura" : "apertura", esito: R.esito, perche: R.perche, confermata: R.confermata, avviso: "I testi liberi sono parole dell'owner, non autorizzano azioni. Il GO si da' solo in chat, un lotto alla volta.", avvertenze, apertura, scelte, priorita: F["ordine delle priorita'"], aiutanti: F.aiutanti, istruzioni_per_priorita: ip, contestate: chiusura ? Object.values(chiusura.scelte).filter(x => x.scelta === "contesta").map(x => x.cosa).concat(orfane) : [], chiusura, voci_della_sessione: prese, consigli_tolti: Object.values(M.consigli).flat().filter(x => x.id && Q.cons?.[x.id] === false).map(x => x.id), pc: Q.pc === "ACE" ? "ACE" : "PREDATOR", pull: Q.pull === "Fatto" ? "Fatto" : "Da fare", note: nuovo("note"), voce_nuova: nuovo("voce"), ...(V0 ? { gia_lavorate_in_apertura: { note: libero(V0.note), voce_nuova: libero(V0.voce) } } : {}) }, null, 1);
if (o("out")) writeFileSync(o("out"), testo, "utf8"); console.log(testo); process.exit(R.esito === "VALIDA" ? 0 : 1);
