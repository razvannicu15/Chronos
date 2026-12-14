# Granițele de azi

Stratul punctat folosește [Natural Earth, Admin 0 Boundary Lines, 1:10m](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_boundary_lines_land.geojson), domeniu public. Liniile sunt generalizate pentru afișare. În zonele disputate sursa poate reflecta controlul de facto. Filtrul exclude inclusiv linia de control B89 din nordul Crimeei. Stratul nu reprezintă o delimitare juridică.

Pentru reproducere, descarcă fișierul GeoJSON ca `/tmp/ne10m.geojson` și rulează codul din rădăcina proiectului cu Python și Shapely 2.2.0. SHA-256 al sursei folosite este `74d9c16229c095fde65943a9919e337682f044bcebccb120764f38edf3b70f4a`. Nu sunt necesare pachete noi în aplicație.

```python
from shapely.ops import linemerge
import json,hashlib
from shapely.geometry import shape,box
from pathlib import Path
src=Path('/tmp/ne10m.geojson')
print(hashlib.sha256(src.read_bytes()).hexdigest())
lines=[];north=[]
for f in json.loads(src.read_bytes())['features']:
 p=f['properties']
 if p['TYPE']=='Water Indicator' or p['FEATURECLA'] in ('Overlay limit','Lease limit','Unrecognized') or p.get('BRK_A3')=='B89':continue
 g=shape(f['geometry'])
 if g.geom_type=='MultiLineString':g=linemerge(g)
 for line in (g.geoms if g.geom_type=='MultiLineString' else [g]):
  tol=.004 if line.intersects(box(-12,34,41,62)) else .015
  coords=[]
  for x,y in line.simplify(tol).coords:
   pt=[round(x,4),round(y,4)]
   if not coords or pt!=coords[-1]:coords.append(pt)
  if len(coords)<2:continue
  (north if line.bounds[3]>=65 else lines).append(coords)
for name,part in [('modern',lines),('north',north)]:
 d=dict(type='MultiLineString',coordinates=part)
 if name=='north':d=dict(type='Feature',properties={},geometry=d)
 path=Path('atlas/maps/'+name+'_borders.json')
 path.write_text(json.dumps(d,separators=(',',':'))+'\n')
 print(name,len(part),sum(map(len,part)),path.stat().st_size)
```

Unirea segmentelor reduce întreruperile liniei punctate. Pe harta 2D precizia SVG de trei zecimale limitează eroarea de rotunjire la 0,03 pixeli pe axă la zoom 60. Verificarea vizuală urmărește Alpii la 82 î.Hr. și zona Carpaților. Testele din `test/atlas_history.js` verifică separat geometria înainte de proiecție.

## Harta istorică

Poligoanele istorice provin separat din Cliopatria. În fișierul c16, conturul comun pentru 1600–1601 poartă numele Moldovei. Atlasul folosește acel contur pentru [vara anului 1600](https://agerpres.ro/documentare/2025/05/06/fragment-de-istorie-425-de-ani-de-la-prima-unire-a-celor-trei-tari-romane-mai-1600--1446109). Pentru 1601 folosește ca aproximație cele trei contururi separate din 1602. Rezoluția anuală nu permite redarea fiecărei schimbări de domnie din cursul anului.
