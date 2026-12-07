#!/bin/sh
# Testbot, stap 1: kopie van de site naar $AKT/site met een testhaak (window.__akg) aan het eind van game.js,
# plus three.js r160 lokaal (de bot leidt de CDN om). Daarna: cd $AKT/site && python3 -m http.server 8765
# Gebruik: sh tools/bot/sync.sh   (vanuit de repo-map)
set -e
REPO=$(cd "$(dirname "$0")/../.." && pwd); AKT=${AKT:-/tmp/akt}
mkdir -p "$AKT"
if [ ! -f "$AKT/package/build/three.module.js" ]; then (cd "$AKT" && npm pack three@0.160.0 >/dev/null && tar xzf three-0.160.0.tgz); fi
rm -rf "$AKT/site" && mkdir -p "$AKT/site"
cp -r "$REPO/index.html" "$REPO/css" "$REPO/js" "$REPO/assets" "$AKT/site/"
cat >> "$AKT/site/js/game.js" <<'X'
// --- testhaak (alleen in de testkopie) ---
window.__akg = { get S() { return S; }, newGame, save, setMode, endTurn, closeModal, closeSheet, get coach() { return coachStep; }, guideTop, updateCoach, questDo, qStepOf,
  questTeam: typeof questTeam === "function" ? questTeam : null };
X
echo "site klaar in $AKT/site"
