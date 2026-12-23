set -e
for k in 0 1 2 3;do node grava4.js mala "w=810&h=1440&n=15" 24 $k/4 > m$k.log 2>&1 & done; wait
N=$(ls fr/mala | grep -cE '^[0-9]{4}\.jpg$'); echo "quadros $N"; cat m?.log
[ "$N" = 1567 ] || { echo FALTAM QUADROS; exit 1; }
ffmpeg -v error -y -framerate 24 -i fr/mala/%04d.jpg -i trilha-mala.wav -vf "hqdn3d=1.2:1:2:2,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45" -c:v libx264 -preset veryfast -crf 21 -maxrate 12M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart saida/viajar-com-oleo-papel.mp4; ls -la saida/viajar*; echo FIM
