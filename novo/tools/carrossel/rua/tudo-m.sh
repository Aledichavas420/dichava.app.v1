# renderiza os vídeos dos carnavais: bash tudo-m.sh tema...
mkdir -p filme
for k in "$@"; do
 for v in 1 2; do for i in 0 1 2 3; do node prova-m.js $k 1 q_$k N $i/4 30 & done; wait; done
 bash fecha-m.sh $k && rm -rf q_$k
done
