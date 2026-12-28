# ver.sh variante cx... : prova rápida em 4 processos
V=$1; shift; rm -rf v_$V; for k in 0 1; do L=""; i=0; for x in "$@"; do [ $((i%2)) = $k ] && L="$L $x"; i=$((i+1)); done; V=$V ALT=1 timeout 55 node roda.js .4 4 v_$V $L 2>&1 | cut -c1-260 | grep -v "^[0-9]* [0-9]*$" & done; wait
