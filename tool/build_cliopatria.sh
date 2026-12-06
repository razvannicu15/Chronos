#!/usr/bin/env bash
# Construiește hărțile Chronos din Cliopatria (Seshat Global History Databank, CC BY 4.0).
#   git clone https://github.com/Seshat-Global-History-Databank/cliopatria
#   unzip cliopatria/cliopatria.geojson.zip -d /tmp/clio
#   tool/build_cliopatria.sh /tmp/clio/cliopatria.geojson
# Pași: doar POLITY → simplificare 1,5 km → extindere până la coastă → felii de câte 100 de ani → decupare la uscat
# (Natural Earth 50m) → TopoJSON → netezire Chaikin → atlas/maps/clio/c<secol>.json + index.json
set -euo pipefail
SRC=${1:-/tmp/clio/cliopatria.geojson}
W=$(mktemp -d); OUT=atlas/maps/clio; mkdir -p $OUT
MS="node --max-old-space-size=8000 $(npm root)/.bin/mapshaper"
$MS -i "$SRC" -filter "Type==='POLITY'" -filter-fields Name,FromYear,ToYear,Wikipedia,Wikidata,MemberOf \
  -simplify interval=1500 weighted keep-shapes -o $W/s0.geojson format=geojson
$MS -i "$(npm root)/world-atlas/land-50m.json" -o $W/land.geojson format=geojson
# fâșia de coastă (uscat la cel mult 8 km de țărm) și extinderea poligoanelor până la coasta reală
$MS -i $W/land.geojson -lines -buffer radius=8km -clip $W/land.geojson -dissolve -o $W/band.geojson
python3 tool/clio_coast.py $W/s0.geojson $W/band.geojson $W/s1.geojson
python3 tool/clio_chunks.py $W/s1.geojson $W/chunks $OUT/index.json
for f in $W/chunks/*.geojson; do b=$(basename $f .geojson)
  $MS -i $f -clip $W/land.geojson -filter-slivers -o $OUT/$b.json format=topojson quantization=150000 >/dev/null
done
python3 tool/clio_fix.py "$SRC" $W/s1.geojson $W/land.geojson $OUT
python3 tool/smooth_maps.py $OUT/c*.json
