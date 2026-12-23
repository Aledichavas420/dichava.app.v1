set -e
for k in 0 1 2 3;do node grava3.js sermao "w=810&h=1440&n=18" 30 $k/4 > s$k.log 2>&1 & done; wait
N=$(ls fr/sermao | grep -cE '^[0-9]{4}\.jpg$'); echo "quadros $N"; cat s?.log
[ "$N" = 936 ] || { echo FALTAM QUADROS; exit 1; }
for m in anuncio feed; do rm -rf sq3/$m; mkdir -p sq3/$m
 for f in fr/sermao/[0-9][0-9][0-9][0-9].jpg; do b=$(basename $f .jpg); v=fr/sermao/$b-$m.jpg; [ -f $v ] || v=$f; ln -s "$PWD/$v" sq3/$m/$b.jpg; done; done
sai(){ ffmpeg -v error -y -framerate 30 -i sq3/$1/%04d.jpg -i trilha-sermao.wav -shortest -vf "hqdn3d=1.2:1:2:2,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45" -af "volume=-2.5dB" -c:v libx264 -preset veryfast -crf 21 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart saida/$2.mp4; }
sai anuncio sem-sermao-anuncio; sai feed sem-sermao-feed; ls -la saida; echo FIM
