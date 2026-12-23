#!/bin/bash
# Tutte le prove della card v2: bash tests/run.sh   (servono node, git, python3 con playwright). Lavora in una cartella temporanea.
set -u; Q=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); cp "$Q"/*.mjs "$Q"/*.json "$Q"/index.html "$Q"/tests/fixture/*.json "$T"/; mkdir -p "$T/prova"
bash "$Q/tests/prova-strumenti.sh" "$Q/../.." "$T/prova"; a=$?
cd "$T"; python3 -m http.server 8123 >/dev/null 2>&1 & s=$!; sleep 1; PROVA="$T/prova" python3 "$Q/tests/prova-rilievi.py"; b=$?; kill $s; exit $((a|b))
