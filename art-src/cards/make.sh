#!/bin/sh
# Cuts the 12 paintings out of each sheet-N.png and puts them together in public/assets/cards/pictures.webp.
# Needs ffmpeg. The order of the paintings is PICTURES in src/ui/cards.ts.
cd "$(dirname "$0")" || exit 1
tmp=$(mktemp -d)
n=0
for s in 1 2 3 4 5 6; do
  split="split=12" cuts="" outs="" k=0
  for y in 27 271 515; do
    for x in 27 357 686 1016; do
      split="$split[a$k]"
      cuts="$cuts;[a$k]crop=301:215:$x:$y,scale=292:208:flags=lanczos,format=rgb24[b$k]"
      outs="$outs -map [b$k] $tmp/$(printf %02d $n).png"
      k=$((k + 1)) n=$((n + 1))
    done
  done
  ffmpeg -v error -y -i "sheet-$s.png" -filter_complex "$split$cuts" $outs || exit 1
done
ffmpeg -v error -y -i "$tmp/%02d.png" -vf tile=9x8 -frames:v 1 -c:v libwebp -pix_fmt yuv420p -quality 84 ../../public/assets/cards/pictures.webp
rm -r "$tmp"
