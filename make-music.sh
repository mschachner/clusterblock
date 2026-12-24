#!/bin/sh
# Makes one copy of the track per key: same speed, shifted by semitones. Needs ffmpeg with rubberband.
# To change the keys, edit this list and KEYS in index.html to match, then run it from this folder.
for n in ${*:-0 3 -3 6}; do
  f=$(python3 -c "print(2**($n/12))")
  [ "$n" = 0 ] && a=anull || a="rubberband=pitch=$f:pitchq=quality:transients=smooth"
  ffmpeg -v error -y -ss 1.62 -to 205.4 -i track-original.mp3 -map 0:a -map_metadata -1 -af "$a" -b:a 112k "music$n.mp3" &
done
wait
