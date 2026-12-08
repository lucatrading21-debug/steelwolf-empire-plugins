#!/usr/bin/env node
/* SteelWolf Empire - PreCompact hook (Node exec form, Windows-safe). swe 1.21.0, S220 B12 (rev. dopo revisione Codex N1: Node termina da solo).
 * Doc ufficiale (code.claude.com/docs/en/hooks, PreCompact): se l'hook esce 0 e non blocca, il suo stdout diventa
 * istruzioni per il riassunto della compattazione, sia con /compact (matcher manual) sia con l'auto-compact (auto).
 * Questo hook NON blocca MAI la compattazione: qualunque errore = uscita 0 senza output. Solo nel dominio SteelWolf.
 * Copyright (c) 2026 Luke SteelWolf - All Rights Reserved. */
process.exitCode = 0;   // sempre 0; nessun process.exit dopo la scrittura (revisione Codex 08/12 12:38 N1: stdout in coda troncato)
process.stdout.on("error", () => {});
try {
  if (require("./_swe-domain.js")()) process.stdout.write([
    "ISTRUZIONI DI COMPATTAZIONE STEELWOLF EMPIRE (hook swe PreCompact) - nel riassunto conserva, in questo ordine:",
    "1. Sessione, progetto, PC e cartella di lavoro (es. S220, Hub predator, PREDATOR).",
    "2. Decisioni e GO dell'owner con l'ora, parola per parola quando decidono cosa fare o non fare.",
    "3. Lavori in corso: percorsi dei file toccati, versioni, sha (12 caratteri), numeri delle voci WORKLOG e righe OPEN_ITEMS.",
    "4. Comandi dati all'owner e ancora in attesa di esito, con l'esito atteso; ultimo esito misurato di ogni comando gia' eseguito.",
    "5. Problemi aperti, rilievi dei revisori non ancora chiusi, limiti noti decisi.",
    "6. Regole fisse: un comando alla volta; GO prima di ogni modifica; ore da TZ=Europe/Rome; mai git add -A, --force, --no-verify;",
    "   V3 nessun segreto; V6 backup prima di modifiche distruttive; IronX intoccabile; ogni passo spuntato in checklist e WORKLOG.",
    "7. Il prossimo passo previsto.",
    "Non riassumere il contenuto dei file: cita i percorsi. Non inventare esiti non misurati."
  ].join("\n") + "\n");
} catch (e) { /* mai bloccare la compattazione */ }
