set -e
for k in 0 1 2 3;do node grava.js final2 "w=810&h=1440&n=18" 30 $k/4 > h$k.log 2>&1 & done; wait
N=$(ls fr/final2 | grep -cE '^[0-9]{4}\.jpg$'); echo "quadros $N"; cat h?.log
[ "$N" = 1590 ] || { echo FALTAM QUADROS; exit 1; }
mkdir -p saida
for m in vem ja; do rm -rf sq2/$m; mkdir -p sq2/$m
 for f in fr/final2/[0-9][0-9][0-9][0-9].jpg; do b=$(basename $f .jpg); v=fr/final2/$b-$m.jpg; [ -f $v ] || v=$f; ln -s "$PWD/$v" sq2/$m/$b.jpg; done; done
sai(){ ffmpeg -v error -y -framerate 30 -i sq2/$1/%04d.jpg -i trilha.wav -shortest -vf "hqdn3d=1.2:1:2:2,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45" -af "volume=-2.5dB" -c:v libx264 -preset veryfast -crf 21 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart saida/$2.mp4; }
sai vem natal-v2-vem-ai; sai ja natal-v2-ja-no-ar
ls -la saida; echo FIM
