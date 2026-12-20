from osm import *
from pathlib import Path
from shapely import STRtree
from shapely.geometry import LineString,Polygon,box,Point
from shapely.ops import unary_union
import sys
pub=Path(sys.argv[1])
m=json.load(open(pub/'rheydt.json'))
data=json.load(open('nrw/b.json'))
bounds=box(-610,-448,580,930)
# Restore surface routes passing below building parts, including the Marktstraße tunnel.
width={'primary':9.2,'tertiary':8.2,'secondary':8.3,'residential':6.2,'service':4.4,'unclassified':6,'pedestrian':6,'footway':2.4,'path':2.1,'cycleway':2.2}
landmarks=[];types=[];passages=[]
def coords(p):return [[round(x,2),round(z,2)] for x,z in p]
for key,(p,w) in ways.items():
 if len(p)<2:continue
 n=w.get('name','');h=w.get('highway');b=w.get('building')
 if b and len(p)>3 and p[0]==p[-1]:
  kind='garage' if 'Parkhaus' in n else 'theater' if n=='Theater Mönchengladbach' else 'church' if n in ['St. Marien','St. Josef Grabeskirche'] else 'station' if n=='Rheydt Hauptbahnhof' else b
  if kind in ['garage','garages','theater','church','station','school','sports_hall','office','retail','apartments','industrial','supermarket','dormitory','kindergarten']:
   landmarks.append(Polygon(p).buffer(0));types.append(kind)
 if h in width and w.get('tunnel') and w.get('access')!='private' and w.get('indoor')!='yes' and LineString(p).intersects(bounds):
  if w['tunnel']=='yes' and not n and h=='service':continue
  pp=[[round(x,1),round(z,1)] for x,z in p];entry=[n,width[h],pp,h]
  if entry not in m['road']:m['road'].append(entry);passages.append(n)
roads=[];sizes=[]
for name,w,p,kind in m['road']:
 if w<4:continue
 q=LineString(p)
 if not q.intersects(bounds):continue
 # Allow room for the car even through a narrow aisle.
 rad=2.58 if name=='Königstraße' and kind=='service' else 1.94 if kind=='service' else 1.7 if kind=='pedestrian' else min(3.55,w*.44)
 roads.append(q.buffer(rad,quad_segs=3));sizes.append(w)
for p,w in ways.values():
 if len(p)>=2 and w.get('highway') in ('path','footway','cycleway') and w.get('tunnel')=='building_passage' and w.get('access')!='private':
  roads.append(LineString(p).buffer(1.16,quad_segs=3));sizes.append(2)
rt=STRtree(roads);lt=STRtree(landmarks)
cuts={};arch={};skip=[]
for j,(x,z,h,k,wall,roof) in enumerate(data):
 x,z=x/10,z/10
 q=unary_union([Polygon([(a/10,b/10) for a,b,y in p]).buffer(0) for p in roof])
 if q.is_empty or not q.intersects(bounds):continue
 for i in lt.query(q):
  if landmarks[i].intersection(q).area>q.area*.45:arch[j]=types[i];break
 if arch.get(j)=='station':continue
 hits=rt.query(q,predicate='intersects')
 if len(hits)==0:continue
 u=unary_union([roads[i] for i in hits])
 if q.intersection(u).area<.015:continue
 if h<20:skip.append(j);continue
 rem=q.difference(u).simplify(.09)
 def parts(q):
  if q.geom_type=='Polygon':yield q
  elif hasattr(q,'geoms'):
   for s in q.geoms:yield from parts(s)
 result=[]
 for part in parts(rem):
  if part.area<.32:continue
  for ring in [part.exterior,*part.interiors]:result.append(coords(ring.coords))
 cuts[j]=result
m.update(arch=arch,cuts=cuts,skip=skip)
print('passages',passages,'cuts',len(cuts),'skip',len(skip),'arch',collections.Counter(arch.values()))
json.dump(m,open(pub/'rheydt.json','w'),separators=(',',':'),ensure_ascii=False)

