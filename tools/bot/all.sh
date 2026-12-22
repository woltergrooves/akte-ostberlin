#!/bin/sh
# Controleronde: alle losse tests achter elkaar, met per test één regel (ok / FOUT) en de uitvoer in $LOG/<naam>.log.
# Vereist sync.sh + http-server (PORT, standaard 8765). sh tools/bot/all.sh [filter]   env: PORT, AKT, LOG (/tmp/akt-all), T (timeout per test, s)
cd "$(dirname "$0")/.." || exit 1
LOG=${LOG:-/tmp/akt-all}; T=${T:-900}; F=${1:-.}; mkdir -p "$LOG"; fail=0
run() { name=$1; shift; echo "$name" | grep -q "$F" || return 0
  ( "$@" ) > "$LOG/$name.log" 2>&1; rc=$?
  if [ $rc -ne 0 ] || grep -q -E "PAGEERR|CONSOLE |FAIL|FOUT|STUCK|Error:" "$LOG/$name.log"; then echo "FOUT  $name (rc $rc)  $(grep -m1 -E 'PAGEERR|CONSOLE |FAIL|FOUT|STUCK|Error:' "$LOG/$name.log" | cut -c1-160)"; fail=1; else echo "ok    $name"; fi; }
t() { timeout "$T" "$@"; }
run mystery   t node mystery.mjs
run v1        t node bot/v1.mjs window
run uiwalk    t env SHOTS=0 node bot/uiwalk.mjs
run ding      t node bot/ding.mjs
run bel       t node bot/bel.mjs
run flow      t node bot/flow.mjs
run mp        t node bot/mp.mjs
run frei      t node bot/frei.mjs
run q9        t env OUT=/tmp/q9 node bot/q9.mjs
run w4        t env OUT=/tmp/w4 node bot/w4.mjs
run leven     t env OUT=/tmp/l1 node bot/leven.mjs
run l2        t node bot/l2.mjs
run l3        t node bot/l3.mjs
run l4        t node bot/l4.mjs
run l5        t node bot/l5.mjs
run l6        t node bot/l6.mjs
run media     t env OUT=/tmp/w6a node bot/media.mjs
run paper     t env OUT=/tmp/w6b node bot/paper.mjs
run kino      t env OUT=/tmp/w6c node bot/kino.mjs
run verzamel  t env OUT=/tmp/w6d node bot/verzamel.mjs
run b26       t node bot/b26.mjs
run q6        t node bot/q6.mjs
run sharp     t node bot/sharp.mjs
run g12       t env OUT=/tmp/g12 node bot/g12.mjs
run g3        t env OUT=/tmp/g3 node bot/g3.mjs
run g4        t env OUT=/tmp/g4t node bot/g4.mjs
run g5        t env OUT=/tmp/g5t node bot/g5.mjs
run g6        t node bot/g6.mjs
run guide1    t node bot/guide.mjs 8 1
run guide2    t node bot/guide.mjs 8 2
run guide3    t node bot/guide.mjs 8 3
run daycard   t node bot/daycard.mjs
run plan      t node bot/plan.mjs 2
run save6c    t node bot/save6c.mjs all
run a6c       t node bot/a6c.mjs
run q8        t node bot/q8.mjs
run talk0     t node bot/talk.mjs 0
run nr9       t node bot/nr9.mjs 0
run night     t node bot/night.mjs wait
run nightph   t node bot/night.mjs phone
run net       t env CH=2 node bot/net.mjs 0 as
run vl        t env CH=2 node bot/vl.mjs 0 housing
run ctl       t env CH=2 node bot/ctl.mjs
run cast      t node bot/cast.mjs 0
run list      t node bot/list.mjs desk mix
run shred     t node bot/shred.mjs shred
run arc       t node bot/arc.mjs
run res       t env CH=2 node bot/res.mjs
run street    t env CH=2 node bot/street.mjs
run loose     t env CH=1,2,3 node bot/loose.mjs
run home      t env CH=2 node bot/home.mjs
run short     t env CH=2 PART=queue node bot/short.mjs
run life2     t env CH=2 node bot/life2.mjs
run onderzoek t node bot/onderzoek.mjs
run apparat   t env CH=2 node bot/apparat.mjs
run wijk      t env CH=2 node bot/wijk.mjs
run fuchs     t node bot/fuchs.mjs
run form      t node bot/form.mjs
run opspost   t node bot/ops.mjs postman
run alex      t node bot/alex.mjs 1961-sep 1989-nov4 1992-mei
run trip      t node bot/trip.mjs 1976-jul 1992-mei
run tram      t node bot/tram.mjs 1976-jul
run mitte     t node bot/mitte.mjs 1976-jul 1992-mei
run plekken   t node bot/plekken.mjs 1976-jul 1992-mei
run trabi     t node bot/trabi.mjs
run west76    t node bot/west5.mjs w76 back 0
run west87    t node bot/west5.mjs w87 stay 0
run w92       t node bot/w92.mjs
run wall      t node bot/wall.mjs 1961-aug 1992-mei
[ $fail = 0 ] && echo "ALL OK" || echo "ALL: FOUTEN"
exit $fail
