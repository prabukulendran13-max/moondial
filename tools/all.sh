#!/bin/bash
# Runs every check, three at a time. Add a folder to keep pictures of the layouts: tools/all.sh /tmp/pics
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=${NODE_PATH:-$(npm root -g)} OUT=${1:-}
[ -n "$OUT" ] && mkdir -p "$OUT"
printf '%s\n' "saves 0" "saves 1" "layout 0" "layout 1" "abuse" "resume" "sheets" "rules" "memory" "feel 0" "feel 1" "feel 2" "feel 3" | xargs -P 3 -I{} sh -c 'o=$(node tools/check.cjs {} 2>&1); echo "$o" | grep -E "FAIL|passed|helper|upgrade|same speed"' 
