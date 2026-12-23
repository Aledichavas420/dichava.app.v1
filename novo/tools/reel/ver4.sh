# ver.sh prefixo consulta t...   (divide em 4 processos)
p=$1;q=$2;shift 2;i=0;declare -a G;for t in "$@";do G[$((i%4))]+=" $t";i=$((i+1));done
for k in 0 1 2 3;do [ -n "${G[$k]}" ] && timeout 80 node prova4.js $p "$q" ${G[$k]} 2>&1 | grep -iE "erro" & done;wait;python3 folha.py $p "$@"
