# 80 telas altas (1200x1920) em 4 processos
rm -rf alto; mkdir alto; ls alto >/dev/null
J=""; for v in calor prev quim nao; do J="$J $v::4,12,20 $v::28,36,44 $v::52,60,68 $v:1:12,28"; done; for v in kit amigo mix desfile; do J="$J $v::4,12,20 $v::28,36,44 $v::52,60,68"; done
echo $J | tr ' ' '\n' | xargs -P4 -I{} bash -c 'IFS=: read v e c <<< "{}"; V=$v ENQ=$e ALT=1 node roda.js 1 30 alto/$v$([ -n "$e" ] && echo -enq) ${c//,/ } 2>&1 | sed "s/^/$v$e /"'
echo FIM
