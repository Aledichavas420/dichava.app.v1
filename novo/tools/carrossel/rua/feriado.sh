# lembretes do feriado e quarta de cinzas, tamanho final (1200 x 1920) em fer/
printf '%s\n' "rua agua 20.05" "rua comida 36.05" "quim turma 12.05" "calor descanso 65.05" "cin cinzas 20.05" "cin cinzasp 20.05" | xargs -P4 -L1 bash -c 'V=$0 LEM=$1 ALT=1 node roda.js ${E:-1} ${N:-30} fer/$1 $2 && mv fer/$1/$2.png fer/$1.png && rmdir fer/$1'
