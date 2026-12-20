from regional import *
from osm import osm,ways,loc as ll,tags,center
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
from shapely import contains_xy
from scipy import ndimage as ndi
import random
rng=random.Random(3661)
dop=np.memmap('nrw/dop.dat',dtype='uint8',mode='r',shape=(4,6000,4000))
height=np.memmap('nrw/heights.dat',dtype='<f4',mode='r',shape=(6000,4000))
inv=pyproj.Transformer.from_crs(4326,25832,always_xy=True)
def uv(x,z):
 u,v=inv.transform(6.4454+x/69944,51.1682-z/111245)
 return int((5673000-v)*2),int((u-320000)*2)
def rgb(x,z):
 u,v=uv(x,z)
 if u<4 or v<4 or v>3995:return [110,110,110]
 return np.median(dop[:3,u-3:u+4,v-3:v+4],axis=(1,2))
area=json.load(open(pub/'rheydt.json'))
def inside(x,z):return -627<x<590 and -465<z<940
def simp(p):return [[round(x,1),round(z,1)] for x,z in p]
parking=[];walk=[];lights=[];signs=[];poi=[];border=[];business=[];rail=[];cross=[];trees=[];hedges=[];aisles=[];drives=[];bollards=[];stops=[]
def attrs(x,z,w):
 if not inside(x,z):return
 if w.get('highway')=='traffic_signals':lights.append([x,z])
 if w.get('barrier')=='bollard':bollards.append([x,z])
 if w.get('highway')=='bus_stop':stops.append([x,z,w.get('name','')])
 kind=w.get('shop') or w.get('amenity')
 if kind and kind in ('pharmacy','bank','bar','post_office','cafe','restaurant','fast_food','bakery','clothes','hairdresser','optician','kiosk','supermarket','convenience','chemist','florist','books','butcher','shoes','ice_cream','doityourself','electronics','mobile_phone','pub','travel_agency','bicycle','laundry','dentist','doctors','dry_cleaning','beauty','jewelry','theatre','hotel','police','fuel','school'):business.append([x,z,kind])
for n in osm.findall('node'):attrs(*ll(n),tags(n))
for i,(p,w) in ways.items():
 if not p or not inside(*center(p)):continue
 attrs(*center(p),w)
 if w.get('amenity')=='parking' and w.get('parking','surface') in ('surface','street_side','layby') and p[0]==p[-1] and len(p)>3:
  q=Polygon(p).buffer(0).simplify(.24)
  if q.geom_type=='Polygon' and q.area>35:parking.append(simp(q.exterior.coords[:-1]))
 if w.get('service')=='parking_aisle':aisles.append(p)
 if w.get('railway')=='rail':rail.append(simp(p))
 if w.get('barrier') in ['hedge','fence','wall'] and len(p)>1:border.append([w['barrier'],simp(p)])
for name,width,p,h in area['road']:
 if h not in ('path','steps','footway','cycleway','pedestrian') and len(p)>1:drives.append(LineString(p).buffer(width*.50+.18))
 if name and width>=5 and len(p)>1:
  a,b=p[0],p[1];L=math.dist(a,b)
  if L>8:signs.append([name,*a,*b,width])
road=unary_union(drives);parkingpolys=[Polygon(p).buffer(0) for p in parking];park=unary_union(parkingpolys)
data=json.load(open('nrw/b.json'))
shapes=[];packed=[];features=[];used=set()
for idx,(x,z,h,k,w,roofs) in enumerate(data):
 x,z=x/10,z/10
 q=unary_union([Polygon([(a/10,b/10) for a,b,y in p]).buffer(0) for p in roofs])
 shapes.append(q)
gtree=STRtree(shapes);shops={}
for x,z,name in business:
 j=int(gtree.nearest(Point(x,z)))
 if shapes[j].distance(Point(x,z))<9:shops[j]=name
for idx,(x,z,h,k,w,roofs) in enumerate(data):
 r,g,b=rgb(x/10,z/10)
 shade=0 if r<82 else 1 if r<144 else 2
 if r>b*1.14 and r>g*1.09:shade=3 if r<140 else 4
 packed.extend([x,z,h,k,shade,len(w),len(roofs)])
 for f in w+roofs:
  packed.append(len(f));packed.extend(t for v in f for t in v)
np.array(packed,dtype='<i2').tofile(pub/'bau.bin')
# Grid of land-cover classes from near-infrared reflectance and above-ground elevations.
Z,X=np.mgrid[-496:976:1,-660:620:1]
a,b=uv(0,0);d,e=uv(500,0);f,g=uv(0,500)
Y=np.clip(np.rint(a+X*(d-a)/500+Z*(f-a)/500).astype('i'),0,5999)
U=np.clip(np.rint(b+X*(e-b)/500+Z*(g-b)/500).astype('i'),0,3999)
R,G,B,N=dop[:,Y,U].astype('f')
H=np.clip(height[Y,U],0,28)
veg=ndi.gaussian_filter(np.maximum((N-R)/(N+R+1),(G-R-3)/80),.75)
green=veg>.117
ground=ndi.binary_closing(green,iterations=1)
canopy=ndi.gaussian_filter(H*green,1.32)
candidates=(canopy==ndi.maximum_filter(canopy,7))&(canopy>3.7)
grid=ndi.gaussian_filter(ground.astype('f'),.85)
landclass=np.where(grid>.51,1,np.where((G<104)&(H<2),2,0))
landclass[canopy>2.8]=3
# run length encoded class map 
out=[]
for row in landclass:
 p=0
 for k in np.flatnonzero(np.diff(row)).tolist()+[len(row)]:
  out.append(int(row[p])+4*(k-p));p=k
np.asarray(out,dtype='<u2').tofile(pub/'boden.bin')
for j,i in zip(*np.where(candidates)):
 x,z=int(X[j,i]),int(Z[j,i]);h=round(min(21,float(canopy[j,i])*1.15),1)
 if not inside(x,z) or road.contains(Point(x,z)) or shapes[int(gtree.nearest(Point(x,z)))].distance(Point(x,z))<.8:continue
 if 365<x<387 and 80<z<115 or -23<x<91 and -35<z<85:continue
 trees.append([x,z,h])
for j,i in zip(*np.where((canopy==ndi.maximum_filter(canopy,5))&(canopy>1.04)&(canopy<3.65)&(veg>.18))):
 x,z=int(X[j,i]),int(Z[j,i])
 if not inside(x,z) or road.contains(Point(x,z)) or shapes[int(gtree.nearest(Point(x,z)))].distance(Point(x,z))<1:continue
 hedges.append([x,z])
# Derive stalls along marked access aisles, avoiding streets and obstructions.
slots=[]; occupied=[]
def add(x,z,yaw):
 if not inside(x,z) or not park.contains(Point(x,z)) or road.contains(Point(x,z)):return
 if shapes[int(gtree.nearest(Point(x,z)))].distance(Point(x,z))<2.2:return
 if any(math.hypot(x-a,z-b)<(2.64 if abs(math.sin(yaw-c))<.17 else 4.7) for a,b,c in slots):return
 slots.append([round(x,2),round(z,2),round(yaw,3)])
for p in aisles:
 for a,b in zip(p,p[1:]):
  l=math.dist(a,b)
  if l<6:continue
  u=(b[0]-a[0])/l;v=(b[1]-a[1])/l
  for s in [-1,1]:
   for i in range(math.floor(l/2.83)):
    t=i*2.83+1.6
    x=a[0]+t*u-v*5.45*s;z=a[1]+t*v+u*5.45*s
    if 260<x<378 and 112<z<185:continue
    if rng.random()<.57 and 0<z<890 and park.contains(Point(x,z).buffer(1.7)):add(x,z,math.atan2(-v*s,-u*s)+rng.choice([0,math.pi]))
print('tiles',len(data),'trees',len(trees),'bushes',len(hedges),'parking',len(parking),'signals',len(lights),'slots',len(slots),'shops',len(shops),'signs',len(signs),'cover%',round(green.mean()*100),len(border))
json.dump(dict(trees=trees,shrubs=hedges,parking=parking,rail=rail,lights=lights,signs=signs,shops=shops,slots=slots,stops=stops,posts=bollards,border=border),open(pub/'umfeld.json','w'),separators=(',',':'),ensure_ascii=False)
