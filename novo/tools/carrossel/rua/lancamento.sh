# peças do lançamento em tamanho final: lan-f/v (story), lan-f/a (o app mudou), lan-f/p (profissionais)
printf '%s\n' "app a 4 12 20 28" "app a 36 44 52 60" "pro p 4 12 20 28" "pro p 36 44 52 60" | xargs -P${J:-3} -L1 bash -c 'k=$0;o=$1;shift;V=$k node roda.js 1 ${N:-32} lan-f/$o "$@"'
V=rua LEM=vesp ALT=1 node roda.js 1 ${N:-32} lan-f/v 60.05
