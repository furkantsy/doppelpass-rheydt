"""python tools/north.py path/to/nord.osm
OSM bbox 6.443,51.1726,6.455,51.1798. Regenerates only the northern layer."""
from pathlib import Path
import sys,json,xml.etree.ElementTree as ET
source=ET.parse(sys.argv[1]).getroot()
dest=Path(__file__).resolve().parents[1]/'public/rheydt.json'
db=json.loads(dest.read_text())
def tags(n):return {e.get("k"):e.get("v") for e in n.findall('tag')}
def loc(n):return [round((float(n.get('lon'))-6.4454)*69944,1),round((51.1682-float(n.get('lat')))*111245,1)]
nodes={n.get('id'):loc(n) for n in source.findall('node')}
N=db['nord']={k:[] for k in ['roads','houses','trees','land','sport','lamps']}
lines=set()
def key(a,b):return tuple(sorted([tuple(a),tuple(b)]))
for name,w,p,*_ in db['road']:
 for a,b in zip(p,p[1:]):lines.add(key(a,b))
for o in source.findall('way'):
 w=tags(o);p=[nodes[e.get('ref')] for e in o.findall('nd')]
 id=int(o.get('id'));kind=w.get('highway');name=w.get('name','')
 if kind and not w.get('area') and kind not in ['construction','platform','proposed']:
  width={'secondary':8.2,'primary':9.2,'tertiary':7.4,'service':4.4,'residential':6.2,'unclassified':5.8,'living_street':5.1,'cycleway':2.2,'steps':1.9}.get(kind,2.4)
  one=w.get('oneway','yes' if w.get('junction')=='roundabout' else 'no')
  if name=='Gartenstraße' and one=='yes':width=6.9
  if name=='Jahnplatz':width=6.4
  line=None
  for a,b in zip(p,p[1:]):
   if a==b or key(a,b) in lines or min(a[1],b[1])>=-495 or min(a[0],b[0])>550 or max(a[0],b[0])<-175 or max(a[1],b[1])<-1115:line=None;continue
   lines.add(key(a,b))
   if line is None:
    line=[a];N['roads'].append([name,width,line,kind,1 if one=='yes' else -1 if one=='-1' else 0])
   line.append(b)
 if len(p)<4 or p[0]!=p[-1]:continue
 p=p[:-1];x,z=[sum(v)/len(v) for v in zip(*p)]
 if not (-169<x<575 and -1110<z<-499):continue
 if 'building' in w and w['building']!='roof':
  if 280<x<311 and -802<z<-784:continue
  area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
  if abs(area)<7:continue
  if area>0:p.reverse()
  floors=w.get('building:levels','')
  f=int(floors) if floors.isdigit() else 1 if abs(area)<77 or z<-754 or w['building'] in ('garage','garages','shed') else 2 if abs(area)>370 else 2+id%3
  N['houses'].append([id,min(7,max(f,1)),p])
 if w.get('leisure')=='pitch' and w.get('sport')!='athletics':N['sport'].append([w.get('sport',''),p])
 if w.get('amenity')=='parking' or w.get('landuse') in ['forest','grass','meadow'] or w.get('natural')=='wood':N['land'].append([int(w.get('amenity')=='parking'),p])
for o in source.findall('node'):
 w=tags(o);x,z=loc(o)
 if -160<x<553 and -1100<z<-498:
  if w.get('natural')=='tree':N['trees'].append([x,z])
  if w.get('highway')=='street_lamp':N['lamps'].append([x,z])
print({k:len(v) for k,v in N.items()})
dest.write_text(json.dumps(db,ensure_ascii=False,separators=(',',':')))
