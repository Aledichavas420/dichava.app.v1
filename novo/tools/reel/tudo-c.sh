set -e
N=$(ls fr/carnaval | grep -cE '^[0-9]{4}\.jpg$'); echo "quadros $N"; [ "$N" = 1590 ] || { echo FALTAM QUADROS; exit 1; }
for m in vem ja; do rm -rf sqc/$m; mkdir -p sqc/$m
 for f in fr/carnaval/[0-9][0-9][0-9][0-9].jpg; do b=$(basename $f .jpg); v=fr/carnaval/$b-$m.jpg; [ -f $v ] || v=$f; ln -s "$PWD/$v" sqc/$m/$b.jpg; done; done
sai(){ ffmpeg -v error -y -framerate 30 -i sqc/$1/%04d.jpg -i trilha-carnaval.wav -t 53 -vf "hqdn3d=1.2:1:2:2,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45" -af "volume=-2.5dB" -c:v libx264 -preset veryfast -crf 22 -maxrate 7M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart saida/$2.mp4; }
sai vem carnaval-vem-ai & sai ja carnaval-ja-no-ar & wait
ls -la saida/carnaval*; echo FIM
