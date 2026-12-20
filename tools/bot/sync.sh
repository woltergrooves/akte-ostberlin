#!/bin/sh
# Testbot, stap 1: kopie van de site naar $AKT/site met een testhaak (window.__akg) aan het eind van game.js,
# plus three.js r160 lokaal (de bot leidt de CDN om). Daarna: cd $AKT/site && python3 -m http.server 8765
# Gebruik: sh tools/bot/sync.sh   (vanuit de repo-map)
set -e
REPO=$(cd "$(dirname "$0")/../.." && pwd); AKT=${AKT:-/tmp/akt}
mkdir -p "$AKT"
if [ ! -f "$AKT/package/build/three.module.js" ]; then (cd "$AKT" && npm pack --silent three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz); fi
rm -rf "$AKT/site" && mkdir -p "$AKT/site"
cp -r "$REPO/index.html" "$REPO/css" "$REPO/js" "$REPO/assets" "$AKT/site/"; cp "$REPO/manifest.webmanifest" "$REPO/sw.js" "$AKT/site/" 2>/dev/null || true
cat >> "$AKT/site/js/game.js" <<'X'
// --- testhaak (alleen in de testkopie): leest de live exports van de modules ---
import * as __fr from "./frei.js"; import * as __ix from "./interior.js"; import * as __st from "./state.js"; import * as __tu from "./turn.js"; import * as __ru from "./rules.js";
import * as __ui from "./ui.js"; import * as __pu from "./popup.js"; import * as __ck from "./clock.js"; import * as __db from "./dienstbuch.js"; import * as __qe from "./qengine.js"; import * as __ne from "./net.js"; import * as __vl from "./vorlauf.js"; import * as __nc from "./netctl.js"; import * as __cs from "./netcast.js";
window.__akg = { get S() { return __st.S; }, get world() { return __st.world; }, popup: __pu.popup, refresh: __ui.refresh, newGame: __tu.newGame, save: __st.save, setMode: __ui.setMode, endTurn: __ru.endTurn,
  nextDay: __ck.nextDay, spend: __ru.spend, monthReport: __qe.monthReport, closeModal: __ui.closeModal, closeSheet: __ui.closeSheet, get coach() { return __db.coachStep; }, guideTop: __db.guideTop,
  updateCoach: __db.updateCoach, openEvent: __ru.openEvent, chooseEvent: __ru.chooseEvent, questDo: __qe.questDo, qStepOf: __qe.qStepOf, questTeam: __qe.questTeam || null, get ops() { return __qe.opsNow && __qe.opsNow(); }, endDay: __ck.endDay, clock: __ck, frei: __fr, ix: __ix, net: __ne, vl: __vl, ctl: __nc, cast: __cs, enterChapter: __tu.enterChapter, startTurn: __tu.startTurn, openDienstbuch: __db.openDienstbuch, P: __st.P, makeIM: __st.makeIM, migrate: __st.migrate };
X
echo "site klaar in $AKT/site"
