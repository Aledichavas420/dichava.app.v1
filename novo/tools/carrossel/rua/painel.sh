# renderiza e fecha o vídeo "O painel novo"
for v in 1 2; do for i in 0 1 2 3; do node prova-v.js x 1 q_painel N $i/4 30 & done; wait; done
n=$(ls q_painel/*.jpg|wc -l); [ $n = 1020 ] || { echo "faltam quadros: $n"; exit 1; }
ffmpeg -v error -y -framerate 30 -i q_painel/%04d.jpg -i som/mesa.wav -filter_complex "[0:v]format=yuv420p,split[a][b];[b]scale=540:-2:flags=lanczos[c]" -map "[a]" -map 1:a -t 34 -c:v libx264 -preset medium -crf 20 -maxrate 12M -bufsize 20M -c:a aac -b:a 192k -movflags +faststart filme/painel.mp4 -map "[c]" -map 1:a -t 34 -c:v libx264 -preset medium -crf 27 -c:a aac -b:a 96k -movflags +faststart filme/p-painel.mp4 && ls -la filme/*painel.mp4
