const town=obj(scene),mapTiles=new Map(),edges=new Map(),pathNet=new Map();
let osm,facades=[],driveStrips=[],mapImg,nav=[],navAt=-1,navGoal=null,streetName='',cityBuilt=false;
const townLimits=[-584,-1080,550,895];
const idGrid=(x,z)=>Math.floor(x/16)*1000+Math.floor(z/16);
function lineBlock(x,z,u,v,thick=.06){
 let dx=u-x,dz=v-z,len=xy(dx,dz);if(len<.01)return;
 let e={x:(x+u)/2,z:(z+v)/2,r:len/2+.03,t:thick,c:dx/len,s:dz/len};
 for(let a=Math.floor((Math.min(x,u)-3.5)/16);a<=Math.floor((Math.max(x,u)+3.5)/16);a++)
 for(let b=Math.floor((Math.min(z,v)-3.5)/16);b<=Math.floor((Math.max(z,v)+3.5)/16);b++){
 let k=a*1000+b;if(!edges.has(k))edges.set(k,[]);edges.get(k).push(e)}}
function bound(x,z,r){return x<townLimits[0]+r||z<townLimits[1]+r||x>townLimits[2]-r||z>townLimits[3]-r}
function streetBlocked(x,z,r=.38){
 if(bound(x,z,r))return true;
 for(let e of edges.get(idGrid(x,z))||[]){
 let u=x-e.x,v=z-e.z;
 if(Math.abs(e.c*u+e.s*v)<e.r+r&&Math.abs(e.s*u-e.c*v)<e.t+r)return true}
 return false}
function sight(a,b){
 let d=delta(a,b),n=Math.ceil(d/.33);for(let i=1;i<n;i++)if(streetBlocked(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n),.19))return false;
 return true}
function streetCar(q){
 if(bound(q.x,q.z,2.4))return true;
 let c=Math.cos(q.yaw),s=Math.sin(q.yaw);
 for(let e of edges.get(idGrid(q.x,q.z))||[]){
 let x=q.x-e.x,z=q.z-e.z,a=Math.abs(c*e.c+s*e.s),b=Math.abs(c*e.s-s*e.c);
 if(Math.abs(e.c*x+e.s*z)<e.r+a*halfW+b*halfL&&Math.abs(-e.s*x+e.c*z)<e.t+a*halfL+b*halfW&&Math.abs(c*x+s*z)<halfW+a*e.r+b*e.t&&Math.abs(s*x-c*z)<halfL+b*e.r+a*e.t)return true}
 return false}
function canvasTex(a){let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping;return map}
async function readTown(){
 async function photo(path){let a=new Image();a.src=path;await a.decode();let c=document.createElement('canvas');c.width=c.height=2048;c.getContext('2d').drawImage(a,0,0,2048,2048);
 let map=canvasTex(c);return new T.MeshStandardMaterial({map,roughness:.86,bumpMap:map,bumpScale:.036,color:0xffffff})}
 [osm,...facades]=await Promise.all([fetch('/rheydt.json?v=9').then(r=>r.json()),photo('/markt.webp'),photo('/wohnen.webp'),photo('/linde.webp'),photo('/wohnviertel.webp')])}
function region(x,z,m){
 let key=Math.floor(x/86)*1000+Math.floor(z/86);let tile=mapTiles.get(key);
 if(!tile)mapTiles.set(key,tile=new Map());let b=tile.get(m);
 if(!b)tile.set(m,b={v:[],uv:[],i:[]});return b}
function quad(b,a,u,v,w,l=0,bottom=0,r=1,top=1){
 let n=b.v.length/3;b.v.push(...a,...u,...v,...w);b.uv.push(l,bottom,r,bottom,r,top,l,top);b.i.push(n,n+1,n+2,n,n+2,n+3)}
function deck(p,y,m,scale=5){
 let b=region(...p[0],m),k=b.v.length/3;
 for(let [x,z] of p){b.v.push(x,y,z);b.uv.push(x/scale,z/scale)}
 for(let [a,c,d] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))b.i.push(k+a,k+d,k+c)}
function edgePanel(a,b,y,h,uv,m){
 let [x,z]=a,[u,v]=b;
 quad(region(x,z,m),[x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],...uv)}
function stripe(a,b,w,y,m,off=0){
 let d=xy(b[0]-a[0],b[1]-a[1]);if(d<.001)return;
 let r=(b[1]-a[1])/d,s=(a[0]-b[0])/d;
 let q=(p,f)=>[p[0]+r*(off+f*w/2),y,p[1]+s*(off+f*w/2)];
 quad(region(...a,m),q(a,-1),q(b,-1),q(b,1),q(a,1),0,0,d/5,w/5)}
function nodeOf(p){
 let k=p.join('/');if(!pathNet.has(k))pathNet.set(k,{x:p[0],z:p[1],to:[]});return pathNet.get(k)}
function townWays(){
 for(let [t,p] of osm.area)if(!t)deck(p,-.034,mat(0xb7b4af,'wall'));
 for(let [name,w,p,kind,one] of osm.road){
 let foot=w<4,ped=kind==='pedestrian',service=w===4.4,h=foot?-.019:ped?-.012:service?-.009:0;
 for(let i=1;i<p.length;i++){
 let a=p[i-1],b=p[i],d=xy(a[0]-b[0],a[1]-b[1]);if(!d)continue;
 trackPath(a,b,w,kind);if(!ped)roadDetail(a,b,w,d);let n=nodeOf(a),m=nodeOf(b);
 if(!bound(...a,0)&&!bound(...b,0)){
 let cost=d*(foot?4:ped?1.18:service?1.44:1);
 if(!foot&&!ped)markLane(n,m,w,one);let type=foot?"path":kind;n.to.push([m,cost,type]);m.to.push([n,cost,type]);if(!foot){m.main=n.main=true;driveStrips.push([n,m,d,name])}}
 if(!foot&&!ped&&i>1){let u=[];for(let j=0;j<10;j++)u.push([a[0]+Math.sin(j*.62832)*w*.5,a[1]+Math.cos(j*.62832)*w*.5]);deck(u,h-.001,mat(0xe4e5e5,'road'),5)}
 if(!foot&&!ped&&!service){stripe(a,b,w+3.45,-.027,mat(0xb7b5af,'wall'));stripe(a,b,w+.47,h-.004,mat(0xaaa499))}
 stripe(a,b,w,h,foot||ped?mat(kind==='cycleway'?0xb37561:0xcabfae,'wall'):mat(0xe4e5e5,'road'));
 if(!foot&&!ped&&!service&&w>=7.4){
 for(let f of [-1,1])stripe(a,b,.09,.005,mat(0xd0cdc0),f*(w*.5-.26));
 if(w>=7.4)for(let k=1;k+2<d;k+=5){
 let point=f=>[mix(a[0],b[0],f/d),mix(a[1],b[1],f/d)];
 stripe(point(k),point(k+2.35),.12,.011,mat(0xe4e2d6))}
 }
 }}
 for(let [a,b] of [[[22.4,71.1],[16,13]],[[16,13],[32.1,-26.4]],[[16,13],[-7.4,18.5]],[[-7.4,18.5],[-13,62.4]],[[16,13],[40.3,7]],[[22.4,71.1],[34,59]],[[34,59],[16,13]]]){
 let n=nodeOf(a),m=nodeOf(b);n.main=m.main=true;n.to.push([m,delta(n,m)]);m.to.push([n,delta(n,m)])}}
function buildTown(){
 if(cityBuilt)return;cityBuilt=true;
 districtTextures();makeSignSheet();windowSheet();northRoad();buildStreetIndex();realBuildings();townWays();cityMarket();furnishings();northPark();dealerSite11();filterRoutes();prepareHomes();entranceDetails();stadt13();
 for(let [key,groups] of mapTiles){
 for(let [m,b] of groups){if(!b.v.length)continue;
 let geo=new T.BufferGeometry();geo.setIndex(b.i);geo.setAttribute('position',new T.Float32BufferAttribute(b.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();let q=mesh(town,geo,0,0,0,m);q.castShadow=geo.boundingSphere.center.y>1}
 groups.clear()}
 mapTiles.clear();buildRadar();town.visible=false}
function townDraw(){
 let show=mode==='road';town.visible=show;city.visible=!show;
 groundView9();for(let q of pickups)q.root.visible=show;if(!show)return;detailsNearby();for(let obj of town.children){let b=obj.geometry?.boundingSphere;if(!b)continue;obj.visible=dist(P.x,P.z,b.center.x,b.center.z)<b.radius+(renderer.cpu?168:228)}
}
function buildRadar(){
 let a=mapImg=document.createElement('canvas');a.width=a.height=2048;let b=a.getContext('2d');b.scale(1.45,1);b.translate(670,1100);
 b.fillStyle='#192327';b.fillRect(-670,-1100,1450,2048);
 function polygon(p){b.beginPath();for(let [x,z] of p)b.lineTo(x,z)}
 for(let [k,p] of osm.area){polygon(p);b.fillStyle=k?'#304d44':'#41494b';b.fill()}
 for(let [i,h,p] of osm.bld){polygon(p);b.fillStyle=i===295418490||i===24284213?'#c2976a':'#333e43';b.fill()}
 for(let p of env.parking){polygon(p);b.fillStyle="#495453";b.fill()}
 for(let [n,w,p] of osm.road){polygon(p);b.lineWidth=w;b.strokeStyle=w<4?'#5c6669':'#899093';b.stroke()}mapClarity(b)}
function nearNode(p){
 let best,d=Infinity;for(let n of pathNet.values())if(n.main&&n.to.length){
 let s=(n.x-p.x)**2+(n.z-p.z)**2;if(s<d){best=n;d=s}}return best}
function routeStreet(p,q,drive=!!P.drive){return roadPlan(p,q,drive)}
function radar(L){
 let x=18*L,y=18*L,f=(P.drive?.085:.158)*L;
 if(t>navAt||navGoal!==objective){
 navAt=t+.65;navGoal=objective;nav=objective?routeStreet(P,objective):[];
 let best=Infinity;streetName='';
 for(let [a,b,d,name] of driveStrips){if(!name)continue;let u=clamp(((P.x-a.x)*(b.x-a.x)+(P.z-a.z)*(b.z-a.z))/(d*d),0,1),r=dist(P.x,P.z,mix(a.x,b.x,u),mix(a.z,b.z,u));if(r<best){best=r;streetName=name}}
 if(P.x>-22&&P.x<92&&P.z>-14&&P.z<80)streetName='Markt Rheydt'}
 c.save();c.beginPath();c.roundRect?.(2*L,2*L,32*L,32*L,2*L);if(!c.roundRect)c.rect(2*L,2*L,32*L,32*L);c.clip();rect(0,0,36*L,36*L,'#10181c');
 let u=x-P.x*f,v=y-P.z*f;
 c.drawImage(mapImg,u-670*f,v-1100*f,2048*f/1.45,2048*f);
 if(nav.length){c.beginPath();c.moveTo(x,y);for(let n of nav)c.lineTo(u+n.x*f,v+n.z*f);c.strokeStyle='#e8ca76';c.lineWidth=.72*L;c.stroke()}
 for(let a of cars)if(a.on&&(!a.spot||a.own)&&a!==P.drive&&!(inHub()&&net.plan.kind==='chase'&&net.peer?.ride===a.i))dot(u+a.x*f,v+a.z*f,(a.chasing?.93:.55)*L,a.i===0?'#cafa63':a.chasing?'#75aaff':'#f4f3ea');

 for(let o of units)if(o.active)dot(u+o.x*f,v+o.z*f,.78*L,'#ff815e');
 for(let h of [...houses,stadiumGate,campus9,flatDoor].filter(h=>known11(h)&&mapKnown13(h)))if(delta(P,h)*f<L*21)dot(u+h.x*f,v+h.z*f,L*.81,h===stadiumGate?"#72dcff":owned8(h)?lime:"#ffbf45");if(objective)dot(u+objective.x*f,v+objective.z*f,1.13*L,'#ffd44a');
 arrow(x,y,L*1.52,P.yaw,'#d4f8e4');c.restore();
 txt(streetName.toUpperCase(),x,37.4*L,Math.min(3.35,55/streetName.length)*L);
 c.fillStyle='#fff';c.font='500 '+Math.max(8,2.23*L)+'px Arial';c.textAlign='left';c.shadowBlur=3;c.fillText('© OpenStreetMap contributors',2*L,41.8*L);c.shadowBlur=0;
 if(alert&&custody>.03){rect(W/2-24*L,68*L,L*48,7*L,'#0c1826df');txt('FESTNAHME · ENTKOMME',W/2,71.5*L,3.8*L);rect(W/2-24*L,75*L,L*48*custody/2.6,1.25*L,'#ff8e64')}
 else if(alert)txt(spotted?'SICHTKONTAKT':'SUCHE',W-20*L,24*L,3.2*L,'#fff')}

function placeRoad(){
 let starts=[[115.58,25.71,-.049],[32.06,-26.42,1.34],[22.35,71.14,1.55],[-15,-22.62,-.36],[102,-19,3.05],[168.32,-50.38,-1.69],[135.2,204,3.14],[-150.58,108.26,1.32]];
 for(let [i,v] of cars.entries()){if(v.spot)continue;
 let [x,z,yaw]=starts[i]||[0,0,0];Object.assign(v,{x,z,yaw,link:null,route:[],cool:0,stall:0,next:null,prev:null,stuck:0,delay:0});
 if(v.on&&streetCar(v)){let n=nearNode(v);if(n)Object.assign(v,pt(n.x,n.z))}}
 Object.assign(P,{x:115.8,z:29.49,yaw:-.052});
 lastZone=null;let walks=[[14,13],[25,25],[29,34],[41,48],[18,31],[38,16],[13,62],[-4,30],[28,74],[3,-12],[15,-17],[45,-23],[100,-18],[119,25],[105,51],[110,105],[-17,-9],[56,28]];
 people.forEach((p,i)=>{let [x,z]=walks[i];Object.assign(p,{x,z,lane:null,laneLocked:false,wait:0,flee:0,fall:0,air:0,baseX:x,baseZ:z,cross:i%2===0?x:null})});
 seedLanes();patrolReset();navAt=-1;navGoal=null}
function atMarket(){
 Object.assign(P,{x:22,z:36.7,yaw:2.84,pit:.37});Object.assign(cars[0],{x:17.65,z:35.5,yaw:2.91});Object.assign(cars[1],{x:31,z:-25,yaw:1.34})}
function quickMarket(place=0){
 readyWorld();initRoad();if(inHub())fleet10(net);visit=true;mode='road';active=true;side=null;alert=stageTime=police=damageBlink=0;objective=null;skyTime(0);atMarket();
 let [name,x,z,yaw,pit]=tours[place];Object.assign(P,{x,z,yaw,pit});firstPark(place);restoreCar13();if(place===1)neighbourSpawn();
 navAt=-1;showFrame();close();msg(name+(save.motor11?' · MG '+save.motor11.reg:' · Mégane II CC · MG '+(inHub()&&!net.host?'DM':'FT')+' 12'),1950)}
function dispatchHere(a,tag){
 if(tag==='police'){
 const start=accessNode(P,true);if(!start)return;
 let todo=[{p:start,prev:null,g:0}],seen=new Set(),score=Infinity,best,dir=(P.drive?.yaw??P.yaw)+[1.69,-1.69,.55,-.55,0][a.i-10];
 while(todo.length){
 let idx=0;for(let i=1;i<todo.length;i++)if(todo[i].g<todo[idx].g)idx=i;
 let h=todo.splice(idx,1)[0],n=h.p;
 if(seen.has(n)||h.g>245)continue;seen.add(n);
 for(let [m] of n.car)if(!seen.has(m))todo.push({prev:h,p:m,g:h.g+delta(n,m)});
 let d=delta(P,n);if(!h.prev||d<72||d>185)continue;
 let q={x:n.x,z:n.z,yaw:ang(n,h.prev.p)};
 let c=h.g*.68+39*(1-Math.cos(ang(P,q)-dir));if(c>=score||cars.some(v=>v.on&&v.chasing&&delta(q,v)<18)||carBarrier(q,a,true))continue;
 if(clear(P,q)){if(d<149)continue;c+=65}
 if(c<score){score=c;let path=[];for(let k=h.prev;k;k=k.prev)path.push(pt(k.p.x,k.p.z));best={...q,path11:path,goal11:pt(P.x,P.z)}}
 }return best
 }
 let best=null,lo=Infinity;
 function rate(x,z){let q={x,z,yaw:ang({x,z},P)},d=delta(P,q);if(d<(tag==='police'?24:12)||d>82||carBarrier(q,a,true))return;
 let cost=Math.abs(d-(tag==='police'?31:16))+9*Math.cos(ang(P,q)-P.yaw-(tag==="police"?(a.i-10)*1.32:0))+(clear(q,P)?0:26);
 if(cost<lo){best=q;lo=cost}}
 for(let [n,m,d] of driveStrips){if(delta(P,n)>d+82)continue;for(let i=0;i<d;i+=6)rate(mix(n.x,m.x,i/d),mix(n.z,m.z,i/d))}
 return best}
function routeMarker(){
 if(!objective||!nav.length)return objective;
 let a=nav.find(n=>delta(n,P)>10);
 return delta(P,objective)<40&&clear(P,objective)?objective:a||objective}
function districtInfo(){
 tip('Rheydt-Mitte','Straßen, Fußwege und Parkplätze aus OpenStreetMap. Gebäudeformen und abgeleitete Vegetation aus LoD2, DOP und nDOM von Geobasis NRW. Fassaden und Ausstattung sind nachgebildet. Stadion, Güterbahnhof und Schloss haben eigene Szenen. Die markierten Ausfahrten führen dorthin.',
 '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:white">© OpenStreetMap contributors · ODbL</a><a href="/rheydt.json" download style="color:white">Kartendaten</a><a href="/umfeld.json" download style="color:white">Umfeld</a>'+btn('Zurück',phone,'main'),'Kartendaten')}

let ambientShadow;
function contact(o,w,d,y){
 if(!ambientShadow){let a=document.createElement('canvas');a.width=a.height=128;
 let k=a.getContext('2d'),g=k.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'#131416de');g.addColorStop(.59,'#17171899');g.addColorStop(1,'#15161600');k.fillStyle=g;k.fillRect(0,0,128,128);
 ambientShadow=new T.MeshBasicMaterial({map:canvasTex(a),transparent:true,depthWrite:false})}
 let m=mesh(o,new T.PlaneGeometry(2*w,2*d),0,y,0,ambientShadow);m.rotation.x=-PI/2;m.castShadow=m.receiveShadow=false}
function cityPlan(){
 let route=mode==='road'&&!side&&(visit||inHub()&&net.plan.kind==='free'||!net&&save.chapter==='7');
 show('<div style="display:flex;align-items:center;gap:6vh"><canvas id="atlas" width="1000" height="1080" style="position:static;inset:auto;flex:none;width:min(76vh,43vw);height:auto;border-radius:2vh;cursor:crosshair"></canvas><div style="max-width:37vw"><small class="gold">RHEYDT-MITTE</small><h2 style="font-size:clamp(23px,9vh,6vw)">Stadtplan</h2><p>'+(route?'Tippe auf eine Nummer für Preis und Route. Gelb zeigt Wohnhäuser. Nur dein Zuhause ist grün. S für Stadion, T für Campuspark, H für Zuhause.':mode==='road'?'Folge dem gelben Weg zum Ziel.':'Gehe über das Handy zum Markt, um ein Ziel zu setzen.')+'</p><div class="row">'+btn('Weiter',close,'main mini')+btn('Quellen',districtInfo,'mini')+'</div><p style="font-size:2.6vh">© OpenStreetMap contributors</p></div></div>');
 let k=$('atlas').getContext('2d');k.drawImage(mapImg,0,0,1000,1080);k.scale(1.45*1000/2048,1080/2048);k.translate(670,1100);
 if(mode==='road'&&objective){k.beginPath();k.moveTo(P.x,P.z);for(let n of routeStreet(P,objective))k.lineTo(n.x,n.z);k.lineWidth=7;k.strokeStyle='#ffcc65';k.stroke()}
 function label(x,z,name,col='#eee'){
 k.fillStyle=col;k.strokeStyle='#07161c';k.lineWidth=6;k.font='bold 34px dp';k.textAlign='center';k.strokeText(name,x,z);k.fillText(name,x,z)}
 for(let [x,z,n] of [[232,-940,'GRENZLANDSTADION'],[444,-827,'CAMPUSPARK'],[92,-580,'NORDSTR.'],[-278,-330,'BOLZPLATZ'],[215,-89,'HAUPTSTRASSE'],[11,106,'RATHAUS'],[17,-32,'MARKT'],[-365,690,'RHEYDT HBF'],[-301,228,'DAHLENER STR.'],[298,360,'LIMITENSTRASSE'],[-41,310,'STRESEMANNSTR.'],[-167,507,'BAHNHOFSTR.'],[370,109,'GRACHT'],[216,13,'WILHELM-STRAUSS-STR.']])label(x,z,n);
 atlasPins(k);if(mode==='road'){k.fillStyle='#ccff65';k.beginPath();k.arc(P.x,P.z,15,0,7);k.fill();if(objective)label(objective.x,objective.z,'●','#ffe364')}
 if(route&&!footJob)$('atlas').onclick=e=>{
 let a=e.currentTarget.getBoundingClientRect(),to=pt((e.clientX-a.left)/a.width*2048/1.45-670,(e.clientY-a.top)/a.height*2048-1100),best=Infinity,chosen;let pin=mapPin(to);if(pin)return navigate8(pin);
 for(let [p,b,d,name] of driveStrips){if(!name||P.drive&&(!p.reachable||!p.car.some(e=>e[0]===b)))continue;let f=clamp(((to.x-p.x)*(b.x-p.x)+(to.z-p.z)*(b.z-p.z))/(d*d),0,1),q=pt(mix(p.x,b.x,f),mix(p.z,b.z,f));if(delta(q,to)<best&&!streetBlocked(q.x,q.z,1.2)){best=delta(q,to);chosen={...q,label:name}}}
 if(chosen&&routeStreet(P,chosen).length){objective=chosen;close();msg('Route · '+chosen.label)}else msg('Kein Anschluss · Wähle eine andere Straße')}}

