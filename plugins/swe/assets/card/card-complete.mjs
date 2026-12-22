/* SteelWolf Empire — COMPLETEZZA DELLA CARD (S233, swe 1.26.2).
 * Il renderer cancella in silenzio cio' che il modello non ha: una card con campi vuoti, segnaposto o ora sbagliata passava
 * CARD-04, che confronta solo card e modello (misurato in ST-Trader S6: parita' e ultimo commit vuoti, ora in GMT).
 * problems() riceve il modello, i campi che il renderer ha trovato vuoti e l'ora; restituisce l'elenco dei difetti, vuoto = completa.
 * Usato da render-card.mjs --complete (quindi da verify-card.mjs e dall'hook di apertura).
 * Copyright (c) 2026 Luke SteelWolf - All Rights Reserved. */
export const TZ = "Europe/Rome";
const MAX_OLD = 30, MAX_AHEAD = 5;   /* minuti: un'ora di fuso sbagliato si vede sempre */
const parts = (d) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d).map(p => [p.type, p.value]));
/* Ora italiana qualunque sia il fuso del processo: su PREDATOR `TZ=Europe/Rome date` in Bash risponde in GMT (S1 di ST-Trader). */
export function stamp(d = new Date()) { const p = parts(d); return `${p.year}-${p.month}-${p.day} · ${p.hour}:${p.minute} (ora italiana)`; }
const minutes = (y, mo, d, h, mi) => Date.UTC(+y, mo - 1, +d, +h, +mi) / 60000;

const blank = (v) => v == null || String(v).trim() === "";
const DASH = /^(?:[—–-]+|n\/?d|n\.d\.|tbd|todo|\?+|\.{2,}|…|x{2,})$/i;
/* solo per i valori che si misurano: in un titolo di lavoro o nel messaggio di un commit "da verificare" e' testo vero */
const UNMEASURED = /\bda (?:misurare|aggiornare|compilare|verificare|riempire|leggere|completare)\b|\(chiusura |<[^>]*>|\{\{/i;
const MEASURED = ["DATE_TIME", "PC", "TIPO", "BRANCH_HEAD", "PC_PARITY", "CONTINUITY", "LAST_COMMIT_HASH", "LAST_COMMIT_DATE", "DURATION", "FILES_TOUCHED"];
const NONE = /^nessun[oa]?\b/i;      /* repository senza commit: "nessuno" in tutti e tre i campi */
const CK = ["CK_DONE", "CK_TOTAL", "PROGRESS_PCT"];

export function problems(model, kind, empty, now = new Date(), literal = []) {
  const bad = [], sc = model.scalars || {}, seen = new Set();
  const add = (k, why) => { if (!seen.has(k)) { seen.add(k); bad.push(`${k}: ${why}`); } };
  const noCk = !blank(model.checklistAssente);   /* progetto senza checklist: si dichiara il motivo, non si tace */
  const LIST = { PRIORITIES: "priorities[]", NEXT_PRIORITIES: "priorities[]", DONE_ITEMS: "done[]", COMMITS: "commits[]", CHECKLIST_MILESTONES: "checklist[]" };
  for (const k of empty) {
    if (noCk && (CK.includes(k) || k === "CHECKLIST_MILESTONES" || k === "CK_NEW_DONE")) continue;
    add(k, "vuoto" + (LIST[k] ? ` (${LIST[k]} assente o senza voci)` : "") + (CK.includes(k) || k === "CHECKLIST_MILESTONES" ? "; se il progetto non ha una checklist: \"checklistAssente\": \"<motivo>\"" : ""));
  }
  for (const k of literal) add(`{{${k}}}`, "un testo del modello contiene questa sigla fra graffe e il renderer la toglierebbe: scrivila senza graffe");
  if (!noCk) for (const k of CK) if (blank(sc[k])) add(k, "vuoto; se il progetto non ha una checklist: \"checklistAssente\": \"<motivo>\"");
  for (const [k, v] of Object.entries(sc)) if (!blank(v) && DASH.test(String(v).trim())) add(k, `segnaposto "${v}"`);
  for (const k of MEASURED) if (!blank(sc[k]) && UNMEASURED.test(String(sc[k]))) add(k, `non misurato ("${sc[k]}")`);

  if (!blank(sc.DATE_TIME)) {
    const m = String(sc.DATE_TIME).match(/(\d{4})-(\d{2})-(\d{2})\D{1,4}(\d{2}):(\d{2})/), p = parts(now);
    if (!m) add("DATE_TIME", `formato non riconosciuto ("${sc.DATE_TIME}"): usa render-card.mjs --stamp`);
    else {
      const diff = minutes(p.year, p.month, p.day, p.hour, p.minute) - minutes(m[1], m[2], m[3], m[4], m[5]);
      if (diff > MAX_OLD || diff < -MAX_AHEAD) add("DATE_TIME", `"${sc.DATE_TIME}" ma in Italia sono le ${stamp(now)}: usa render-card.mjs --stamp`);
    }
  }
  if (!["PREDATOR", "ACE"].includes(model.pc)) add("pc", `"${model.pc ?? ""}", ammessi PREDATOR, ACE. Se il PC non e' certo si chiede all'owner PRIMA della card: non si indovina`);
  else if (!blank(sc.PC) && sc.PC !== model.pc) add("PC", `"${sc.PC}" ma la scelta accesa e' ${model.pc}`);
  if (!blank(sc.TIPO) && !/^[ABCDEK]$/.test(String(sc.TIPO))) add("TIPO", `"${sc.TIPO}", ammessi A B C D E K`);
  if (kind === "opening" && !["Da verificare", "Fatto", "Da fare"].includes(model.pull)) add("pull", `"${model.pull ?? ""}", ammessi Da verificare, Fatto, Da fare`);
  if (kind === "closing" && model.tipo !== sc.TIPO) add("tipo", `"${model.tipo ?? ""}" ma scalars.TIPO e' "${sc.TIPO ?? ""}"`);
  if (kind !== "opening" && !blank(sc.NEXT_SESSION) && !/^[A-Za-z-]*S\d+$/.test(String(sc.NEXT_SESSION))) add("NEXT_SESSION", `"${sc.NEXT_SESSION}": serve il designatore intero (es. S7, BA-S7)`);

  const h = String(sc.LAST_COMMIT_HASH ?? "").trim(), dt = String(sc.LAST_COMMIT_DATE ?? "").trim();
  if (h && !NONE.test(h) && !/^[0-9a-f]{7,40}$/.test(h)) add("LAST_COMMIT_HASH", `"${h}" non e' un hash (repository senza commit: "nessuno")`);
  if (dt && !NONE.test(dt) && !/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(dt)) add("LAST_COMMIT_DATE", `"${dt}": serve AAAA-MM-GG HH:MM`);

  if (kind === "closing") for (const k of ["backup", "snap", "dash"]) if (!["Sì", "No"].includes(model[k])) add(k, `"${model[k] ?? ""}", ammessi Sì (con l'accento), No`);

  const done = Number(sc.CK_DONE), tot = Number(sc.CK_TOTAL), pct = Number(sc.PROGRESS_PCT);
  if (!CK.some(k => blank(sc[k])) && Math.abs(pct - (tot > 0 ? done / tot * 100 : 0)) > 1) add("PROGRESS_PCT", `${sc.PROGRESS_PCT}% ma ${sc.CK_DONE}/${sc.CK_TOTAL} fa ${tot > 0 ? Math.round(done / tot * 100) : 0}%`);
  for (const [k, list] of [["DONE_COUNT", model.done], ["COMMIT_COUNT", model.commits]])
    if (kind === "closing" && !blank(sc[k]) && Number(sc[k]) !== (Array.isArray(list) ? list.length : 0)) add(k, `${sc[k]} ma l'elenco ne ha ${Array.isArray(list) ? list.length : 0}`);

  const P = Array.isArray(model.priorities) ? model.priorities : [];
  const rows = (list, name, fields) => (Array.isArray(list) ? list : []).forEach((x, i) => { for (const f of fields) if (blank(x && x[f]) || DASH.test(String(x[f]).trim())) add(`${name}[${i}].${f}`, "vuoto o segnaposto"); });
  if (kind !== "closing") { rows(P, "priorities", ["badge", "title", "fai", "tipo"]);
    P.forEach((p, i) => { if (!["low", "med", "high"].includes(p && p.risk)) add(`priorities[${i}].risk`, `"${(p && p.risk) ?? ""}", ammessi low, med, high (la card lo mostrerebbe "basso")`); }); }
  rows(model.checklist, "checklist", ["code", "title"]); (Array.isArray(model.checklist) ? model.checklist : []).forEach((m, i) => rows(m && m.items, `checklist[${i}].items`, ["text"]));
  if (kind === "opening") rows(model.ecosystem, "ecosystem", ["name", "state", "meta", "date"]);
  if (kind === "opening" && P.length && P.filter(p => p && p.on).length !== 1) add("priorities", "deve essere accesa una sola priorita' (\"on\": true)");
  if (kind === "closing") { rows(model.done, "done", ["title", "plain", "used", "fixed"]); rows(model.commits, "commits", ["hash", "type", "msg"]); }
  if (Array.isArray(model.ecosystem) && model.ecosystem.length && blank(model.ECO_SUMMARY)) add("ECO_SUMMARY", "vuoto: va in testa al modello, non in scalars");
  return bad;
}
