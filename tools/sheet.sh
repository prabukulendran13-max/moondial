# sheet.sh NAME START COUNT EVERY COLS WIDTH
cd rec/$1; l=$(ls *.jpg | awk "NR>$2 && (NR-$2-1)%$4==0" | head -$3); montage -label '%t' $l -tile $5x -geometry $6x+3+3 -background '#222' -fill white -quality 82 ../$1-$2.jpg
