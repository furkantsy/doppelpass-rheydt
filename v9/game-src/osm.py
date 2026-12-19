import xml.etree.ElementTree as ET,math,json,collections
osm=ET.parse("mg.osm").getroot()
def tags(n):return {e.get("k"):e.get("v") for e in n.findall('tag')}
def loc(n):return (round((float(n.get('lon'))-6.4454)*69944,2),round((51.1682-float(n.get('lat')))*111245,2))
nodes={n.get('id'):loc(n) for n in osm.findall('node')}
ways={w.get("id"):([nodes[n.get("ref")] for n in w.findall("nd")],tags(w)) for w in osm.findall('way')}
def center(p):return tuple(round(sum(k)/len(k)) for k in zip(*p))
if __name__=="__main__":
 print(collections.Counter(w.get('highway') for p,w in ways.values()))
 for i,(p,w) in ways.items():
  x,z=center(p);n=w.get("name","")
  if abs(x)<75 and abs(z)<65 and ("building" in w or "highway" in w or n or 'amenity' in w) or ('building' in w and any(k in n for k in ['Stadion','Rathaus','Hauptkirche','Rheydt Hbf'])):
   print(i,x,z,n,w.get('building',''),w.get('highway',''),w.get('amenity',''),w.get('addr:street',''),w.get('addr:housenumber',''))
 for n in osm.findall('node'):
  x,z=loc(n);w=tags(n)
  if abs(x)<100 and abs(z)<80 and ('amenity' in w or 'name' in w):print(x,z,w.get('name'),w.get('amenity'))
