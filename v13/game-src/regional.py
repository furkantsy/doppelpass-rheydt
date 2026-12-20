# Extract the LoD2 envelope, in dm relative to local ground.
from pathlib import Path
from lxml import etree as ET
import pyproj,struct,math,sys,numpy as np,glob,collections,json
from shapely.geometry import Polygon
from shapely import STRtree
pub=Path(sys.argv[1])
tr=pyproj.Transformer.from_crs(25832,4326,always_xy=True)
def loc(x,y):
 lon,lat=tr.transform(x,y)
 return (round((lon-6.4454)*699440),round((51.1682-lat)*1112450))
def coords(node):
 p=list(map(float,node.text.split()));return list(zip(p[::3],p[1::3],p[2::3]))[:-1]
def rings(obj,kind):
 return [coords(p) for p in obj.findall('./{*}boundedBy/{*}'+kind+'/{*}lod2MultiSurface/{*}MultiSurface/{*}surfaceMember/{*}Polygon/{*}exterior/{*}LinearRing/{*}posList')]
def convert():
 stats=collections.Counter();files=sorted(glob.glob('nrw/LoD2*NW.gml'));seen=set();raw=[]
 for path in files:
  for _,e in ET.iterparse(path,events=['end'],tag='{*}Building'):
   for obj in [e,*e.findall('./{*}consistsOfBuildingPart/{*}BuildingPart')]:
    p=rings(obj,'GroundSurface');q=rings(obj,'RoofSurface')
    if not p or not q: continue
    xyz=[a for f in p for a in f]
    x,y,z=map(lambda a:sum(a)/len(a),zip(*xyz))
    X,Z=loc(x,y)
    if not (-6680<X<6240 and -4950<Z<9650):continue
    uid=list(obj.attrib.values())[0]
    if uid in seen:continue
    seen.add(uid)
    ground=Polygon([loc(a,b) for a,b,h in max(p,key=len)]).buffer(0)
    if ground.is_empty or ground.area<150:continue
    if ground.geom_type=='MultiPolygon':ground=max(ground.geoms,key=lambda f:f.area)
    # Custom architecture is retained for two civic monuments.
    if ground.intersection(Polygon([(446,-142),(888,-142),(888,175),(446,175)])).area>ground.area*.65 or ground.intersection(Polygon([(237,825),(574,825),(574,1251),(237,1251)])).area>ground.area*.65:continue
    func=(e.findtext('{*}function') or '0')[-4:]
    residential=func.startswith('1')
    typecode=int(obj.findtext('{*}roofType') or '0')
    source=rings(obj,'WallSurface')
    wall=[];roof=[];tops=[]
    for f in source+q:
     pts=[]
     for a,b,c in f:
      v=(*loc(a,b),round((c-z)*10))
      if not pts or pts[-1]!=v:pts.append(v)
     if len(pts)<3:continue
     if f in q:
      roof.append(pts);tops.extend(v[2] for v in pts)
     else:wall.append(pts)
    if not wall or not roof or max(tops)<9:continue
    low=min((h for h in tops if h>8),default=20)
    if low<max(tops)*.35:low=int(np.percentile(tops,35))
    stats['build']+=1;stats['wall']+=len(wall);stats['roof']+=len(roof)
    stats['slope']+=max(tops)-min(tops)>6
    raw.append([X,Z,low,1 if residential else 0,wall,roof])
   e.clear()
   while e.getprevious() is not None: del e.getparent()[0]
 print(stats)
 json.dump(raw,open('nrw/b.json','w'))
if __name__=='__main__':convert()
