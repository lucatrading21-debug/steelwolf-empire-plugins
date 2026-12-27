#!/usr/bin/env node
/* Card v2 (L11.96), vista di chiusura: confronta cio' che era stato scelto con cio' che risulta. SOLA LETTURA sul repository.
 * Uso: node chiusura.mjs <repo> <card.json> <dati.json> <scelte.json> <prove.json> <uscita chiusura.json>
 * scelte.json = uscita di leggi-conferma.mjs. prove.json = dove cercare la prova, cosa per cosa.
 * Una prova dichiarata e non verificata NON vale: la cosa resta "non fatta". */
import { readFileSync, writeFileSync } from "node:fs"; import { spawnSync } from "node:child_process"; import { join } from "node:path";
const [repo, fc, fd, fs, fp, out] = process.argv.slice(2); if (!out) { console.error("uso: chiusura.mjs <repo> <card> <dati> <scelte> <prove> <uscita>"); process.exit(1); }
const J = f => JSON.parse(readFileSync(f, "utf8")), M = J(fc), G = J(fd), D = J(fs), Q = J(fp), err = [];
const git = (...a) => { const x = spawnSync("git", ["-C", repo, ...a], { encoding: "utf8", maxBuffer: 5e7, env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } }); return x.status === 0 ? x.stdout.trim() : null; };
const fermo = t => { console.error("STOP: " + t); process.exit(1); };
for (const [n, x] of [["dati", `${G.slug}-${G.nomeSessione || "S" + G.sessione}`], ["scelte", D.id], ["prove", Q.id]]) if (x !== M.id) fermo(`${n} di ${x}, la card e' ${M.id}`);
const pub = git("rev-parse", "origin/" + Q.ramo), head = git("rev-parse", "HEAD"), V = new Map(G.voci.map(v => [v.id, v])), da = new Date(M.aperta);
let WL = ""; if (Q.registro) WL = readFileSync(join(repo, Q.registro), "utf8");
/* una prova alla volta: vera solo se si ritrova adesso */
const prova = p => {
  if (p.commit) { if (!/^[0-9a-f]{7,40}$/.test(p.commit)) return { t: "commit non valido", ok: false };
    const nel = git("merge-base", "--is-ancestor", p.commit, "origin/" + Q.ramo) !== null, dopo = nel && new Date(git("log", "-1", "--format=%cI", p.commit)) >= da, file = !p.file || (nel && !!git("diff-tree", "--root", "--no-commit-id", "--name-only", "-r", p.commit, "--", p.file));
    return { t: `commit ${p.commit.slice(0, 7)}${p.file ? ", " + p.file.split("/").pop() : ""}${!nel ? ": non pubblicato" : !dopo ? ": di prima della sessione" : !file ? ": non tocca quel file" : ""}`, ok: nel && dopo && file }; }
  if (p.voci) { if (!p.voci.length || !["fatta", "sostituita"].includes(p.stato)) return { t: "prova sulla checklist incompleta", ok: false }; const no = p.voci.filter(i => !V.has(i) || V.get(i).stato !== p.stato); return { t: no.length ? `checklist: ${no.join(", ")} non risulta ${p.stato}` : `checklist: ${p.voci.length === 1 ? p.voci[0] : p.voci.length + " voci"} ${p.voci.length === 1 ? p.stato : p.stato.replace(/a$/, "e")}`, ok: !no.length }; }
  if (p.registro) { const m = WL.match(new RegExp(`^- \\*\\*${Number(p.registro)} · (\\S+)`, "m")), ok = !!m && new Date(m[1]) >= da; return { t: `registro ${p.registro}${!m ? ": non trovato" : ok ? "" : ": di prima della sessione"}`, ok }; }
  if (p.luke) return { t: `detto da Luke alle ${p.luke}`, ok: /^([01]\d|2[0-3]):[0-5]\d$/.test(p.luke), solo: true }; /* dichiarazione: non basta mai da sola */
  return { t: "prova di tipo sconosciuto", ok: false }; };
const vale = l => l.length > 0 && l.every(x => x.ok) && l.some(x => !x.solo);
const usate = new Set(); const valuta = (id, gruppo, t, passi) => { usate.add(id); const q = Q.promesse[id] || {}, pr = (q.prove || []).map(prova); let ps;
  if (passi) { ps = passi.map(s => { usate.add(id + "/" + s.id); const w = (Q.promesse[id + "/" + s.id]?.prove || []).map(prova); pr.push(...w); return { t: s.t, ok: vale(w) }; }); }
  const fatto = vale(pr) && (!ps || (ps.length > 0 && ps.every(x => x.ok)));
  const visto = new Set(), uniche = pr.filter(x => !visto.has(x.t) && visto.add(x.t));
  return { id: id.replace(/[^\w-]/g, "-"), gruppo, t, esito: fatto ? "fatto" : q.rinviato ? "rinviato" : "non", motivo: fatto ? q.nota || "" : q.rinviato || q.nota || "", nota: fatto ? "" : q.passa || "", prova: uniche, ...(ps ? { passi: ps } : {}) }; };
/* cio' che Luke aveva scritto o trovato da decidere all'apertura (S238): ogni riga e ogni domanda deve avere un esito, o la chiusura non si genera.
 * prove.json, campo apertura: [{ t, righe: ["riga della nota, uguale"], serve: ["id di teServe"], prove: [...] oppure rinviato e passa, nota }] */
const sigla = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); }, riga = x => x.trim().replace(/^[-*\u2022]\s+/, "");
if (D.conferma_di === "chiusura") fermo("scelte lette con chiusura.json: rileggerle senza, servono quelle dell'apertura");
const scritte = [...new Set(`${D.note || ""}\n${D.voce_nuova || ""}`.split("\n").map(riga).filter(x => x && !x.endsWith(":")))], chieste = (M.teServe || []).map(x => x.id), AP = Q.apertura || [], date = new Set(AP.flatMap(x => (x.righe || []).map(riga))), risposte = new Set(AP.flatMap(x => x.serve || []));
for (const x of scritte) if (!date.has(x)) err.push("riga dell'apertura senza esito: " + x); for (const x of date) if (!scritte.includes(x)) err.push("esito per una riga che nell'apertura non c'e': " + x);
for (const x of M.teServe || []) if (!risposte.has(x.id)) err.push("domanda dell'apertura senza esito: " + x.t); for (const x of risposte) if (!chieste.includes(x)) err.push("esito per una domanda che nell'apertura non c'e': " + x);
if (new Set(AP.map(x => x.t)).size !== AP.length || AP.some(x => !x.t || !((x.righe || []).length + (x.serve || []).length))) err.push("apertura: esiti senza titolo, senza riga o ripetuti");
for (const x of AP) Q.promesse["ap/" + sigla(x.t || "")] = x;
const promesse = [...[...D.priorita.map(i => M.priorita.find(p => p.id === i) || fermo("priorita' scelta e non piu' nella card: " + i)), ...M.priorita.filter(p => !D.priorita.includes(p.id))].map(p => valuta(p.id, "Priorità", p.t, p.passi)),
  ...Object.entries(D.scelte).map(([k, x]) => valuta("dec/" + k, "Decisione", `${x.domanda}${/[?!.]$/.test(x.domanda) ? "" : ":"} ${x.scelta}`)), ...(M.decisioni || []).filter(d => !D.scelte[d.id] && !d.dipende).map(d => ({ ...valuta("dec/" + d.id, "Decisione", d.t), esito: "non", motivo: "Mai confermata.", nota: "Chiedere a Luke se serve ancora." })), ...D.voci_della_sessione.map(i => valuta("voce/" + i, "Voce", `${i} ${V.get(i)?.t || ""}`.trim())), ...AP.map(x => valuta("ap/" + sigla(x.t || ""), "Apertura", x.t))];
for (const k in Q.promesse) if (!usate.has(k)) err.push("prova per una cosa mai promessa: " + k);
/* nomi stabili: una contestazione resta sul suo lavoro anche se arrivano altri commit */
{ const t = (Q.extra || []).map(x => x.t); if (new Set(t).size !== t.length) fermo("in piu': due lavori con lo stesso titolo"); }
const extra = (Q.extra || []).map(x => ({ id: "extra-" + sigla(x.t), gruppo: "In più", t: x.t, motivo: x.nota || "", esito: "extra", prova: x.prove.map(prova) })).filter(x => vale(x.prova) || (err.push("in piu' senza prova: " + x.t), false));
/* commit della sessione che nessuna prova cita */
const citati = new Set(JSON.stringify(Q).match(/"commit": ?"[0-9a-f]+/g)?.map(x => x.split('"').pop().slice(0, 7)) || []);
const reg = git("log", `${Q.base}..origin/${Q.ramo}`, "--format=%H%x09%an%x09%s"); if (reg === null) fermo("base della sessione non leggibile: " + Q.base);
for (const l of reg.split("\n").filter(Boolean)) { const [h, , s] = l.split("\t"); if (!citati.has(h.slice(0, 7)) && !/\[skip ci\]/.test(s)) extra.push({ id: "extra-" + h.slice(0, 10), gruppo: "In più", t: s, esito: "extra", prova: [prova({ commit: h })] }); }
/* documenti: cosa si scrive dopo la conferma. Data dell'ultimo aggiornamento letta da git, non dichiarata */
const TIPI = ["obbligatorio", "consigliato", "non serve"], documenti = (Q.documenti || []).map(d => { if (!TIPI.includes(d.tipo) || !d.file || !d.cosa) err.push("documento descritto male: " + (d.file || "?")); const q = git("log", "-1", "--format=%cI", "origin/" + Q.ramo, "--", d.file); if (!q && !d.nuovo) err.push("documento che non esiste: " + d.file); if (q && d.nuovo) err.push("documento detto nuovo ma gia' presente: " + d.file); return { id: "doc-" + d.file.replace(/[^\w]+/g, "-"), nome: d.nome, file: d.file, cosa: d.cosa, tipo: d.tipo, ultimo: q || null }; });
if (!documenti.some(d => d.tipo === "obbligatorio")) err.push("nessun documento obbligatorio elencato");
const toccati = [...new Set((git("log", `${Q.base}..origin/${Q.ramo}`, "--name-only", "--format=") || "").split("\n").filter(Boolean))];
if (!Q.notaFinale) err.push("manca la nota di chiusura del coordinatore");
const campi = [{ n: "PC e GitHub", v: pub === head ? "Allineati a " + head.slice(0, 7) : "Diversi: manca una pubblicazione o un pull", ok: pub === head }, ...Q.campi];
if (err.length) { console.log("ERRORE, niente scritto\n- " + err.join("\n- ")); process.exit(1); }
const n = Number(M.sessione.match(/\d+$/)[0]) + 1;
writeFileSync(out, JSON.stringify({ id: M.id, conferma: { esito: D.esito, perche: D.perche }, generato: new Date().toISOString(), sessione: M.sessione, prossima: M.sessione.replace(/\d+$/, String(n)), promessa: D.confermata, nota: Q.nota || "", notaFinale: Q.notaFinale, apertura: { note: D.note || "", voce: D.voce_nuova || "", righe: scritte.length, serve: chieste }, promesse, extra, documenti, toccati: toccati.length, campi }, null, 1));
const c = e => promesse.filter(x => x.esito === e).length; console.log(`promesse ${promesse.length}: fatte ${c("fatto")}, non fatte ${c("non")}, rinviate ${c("rinviato")}; in piu' ${extra.length}`);
