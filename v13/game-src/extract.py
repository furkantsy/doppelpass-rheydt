from osm import *
from shapely.geometry import Polygon,LineString,box
from shapely.geometry.polygon import orient
import sys
clip=box(-645,-475,610,945)
road=[]; bld=[]; trees=[];area=[]
widths={'primary':9.2,'primary_link':5.4,'secondary':8.3,'tertiary':8.2,'residential':6.2,'living_street':5.7,'unclassified':6,'service':4.4,'pedestrian':6,'footway':2.4,'path':2.1,'cycleway':2.2,'steps':2.05}
def coords(p):return [[round(x,1),round(z,1)] for x,z in p]
for i,(p,w) in ways.items():
 if len(p)<2 or not LineString(p).intersects(clip) or w.get('tunnel')=='yes' or w.get('layer','').startswith('-'):continue
 h=w.get("highway")
 if h in widths and w.get('area')!='yes' and w.get('access')!='private' and w.get('indoor')!='yes':
  road.append([w.get('name',''),widths[h],coords(p),h])
 if len(p)<4 or p[0]!=p[-1]:continue
 poly=Polygon(p).buffer(0).simplify(.24)
 if poly.is_empty or poly.geom_type!='Polygon' or poly.area<5:continue
 pts=coords(orient(poly,1).exterior.coords[:-1])
 if w.get('building') not in [None,'no','roof','construction','underground'] and w.get('location')!='underground':
  if poly.area<12:continue
  lev=w.get('building:levels','')
  level=int(lev) if lev.isdecimal() else 1 if poly.area<54 or w['building'] in ('garage','garages','shed') else 3+int(i)%2
  if int(i)==32822686:level=4
  bld.append([int(i),max(1,min(11,level)),pts])
 elif w.get('leisure') in ('park','garden','pitch','playground') or w.get('landuse') in ('forest','grass','meadow','recreation_ground') or w.get('natural') in ('wood','grassland','scrub'):area.append([1,pts])
 elif h in widths:area.append([0,pts])
for n in osm.findall('node'):
 if tags(n).get("natural")=="tree":
  x,z=loc(n)
  if -620<x<600 and -460<z<940:trees.append([x,z])
out=dict(credit='© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0',origin=[6.4454,51.1682],scale=[69944,-111245],road=road,bld=bld,trees=trees,area=area)
print(len(bld),len(trees),len(area),len(road),sum(w<=2.4 for n,w,p,h in road),len(set(n for n,w,p,h in road if n)))
json.dump(out,open(sys.argv[1]+'/rheydt.json','w'),separators=(',',':'),ensure_ascii=False)
