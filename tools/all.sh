#!/bin/bash
# whole break-it suite in independent parts, three at a time (4 cores)
cd "$(dirname "$0")"; HERE=$PWD; export NODE_PATH=$(npm root -g) OUT=$(mktemp -d)
export ROOT=$(mktemp -d /tmp/snap.XXXX); cp -r "$HERE"/../. $ROOT/; rm -rf $ROOT/.git
printf '%s\n' "a" "b" "u 0" "u 1" "t" "m" "w" "n" "r" "i 0" "i 1" "v 0" "v 1" "v 2" "v 3" "v 4" "x" "f 0" h "g 0" "g 1" "f 1" "f 2" "d" "e" "s" "c 0" "c 1" "c 2" "c 3" "c 4" "c 5" | xargs -P ${1:-3} -I{} sh -c 'n=$(echo {} | tr -d " "); s=$(date +%s); timeout 170 node break.cjs {} > $OUT/br-$n.out 2>&1 || echo "CRASH or timeout in {}" >> $OUT/br-$n.out; echo "$n took $(( $(date +%s)-s ))s" >> $OUT/br-times.out'
grep -h "FAIL\|CRASH" $OUT/br-*.out | cut -c1-400; echo "passed: $(cat $OUT/br-*.out | grep -c ^pass)"; cat $OUT/br-times.out | tr '\n' ' '
rm -rf "$ROOT"
