V=/tmp/claude-0/s/788267276115/scratchpad; i=0
while [ $# -gt 0 ]; do k=$1; ts=$2; shift 2; i=$((i+1)); (timeout 110 node prova-m.js $k .5 b_$k ${ts//,/ } 2>&1; f=""; for t in ${ts//,/ }; do f="$f b_$k/$t.jpg"; done; python3 folha.py $V/v$i.jpg $f) & done; wait
