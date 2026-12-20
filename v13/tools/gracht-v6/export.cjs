process.chdir(__dirname);require('node:fs').mkdirSync('out',{recursive:true});
let trackPath=()=>{},fs=require('fs'),T=require('three'),dir='../../public/',src=n=>fs.readFileSync(n+'.js','utf8'),read=n=>JSON.parse(fs.readFileSync(dir+n,'utf8'));
let scene=new T.Scene(),PI=Math.PI,xy=Math.hypot,V=(...a)=>new T.Vector3(...a),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(x,z,a,b)=>Math.hypot(x-a,z-b),halfL=2.27,halfW=1.075,renderer={cpu:true},P={x:22,z:36.7},mode='road',rng=()=>.4,ink=0,steel=0,white=0,brass=0,grip=()=>{},red=0,lime=0;
let dummy=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createImageData:()=>({data:[]})},{get:(t,p)=>t[p]||(()=>{})}),document={createElement:()=>({getContext:()=>dummy})};
let obj=(o,...args)=>{let g=new T.Group();o.add(g);if(args.length)g.position.set(...args);return g},batch=()=>{},box=()=>new T.Mesh(),pole=box,beam=box,orb=box,sign=box,mesh=(o,g)=>new T.Mesh(g),mat=(col,k='')=>k+'_'+col,tex={},shell=box,roof=box;
let mergeGeometries=require('three/examples/jsm/utils/BufferGeometryUtils.js').mergeGeometries;globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend()})}};eval(src('city').split('function roof')[0]+src('patrol').slice(src('patrol').indexOf('function axes'),src('patrol').indexOf('function solids'))+src('stadt')+src('markt')+src('viertel')+(fs.existsSync('leben.js')?src('leben'):'')+`
osm=read('rheydt.json');env=read('umfeld.json');facades=[1,2,new T.MeshBasicMaterial(),4];buildRecord=new Int16Array(fs.readFileSync(dir+'bau.bin').buffer);
treeSkin=facades[2];makeSignSheet();glazing='windows';pavers='pavers';leafMat='leaves';bayPaint='paint';let phase='Haus',lb=lineBlock;lineBlock=(...args)=>{lb(...args);let e=edges.get(idGrid(args[0],args[1]))?.at(-1);if(e)e.typ=phase};
if(typeof buildStreetIndex==='function')buildStreetIndex();
realBuildings();townWays();phase='Markt';phase='Objekt';furnishings();
let inside=(x,z)=>Math.abs(x-365)<152&&Math.abs(z-123)<157,root=new T.Group(),bins={},list=new Set([...edges.values()].flat()),lines=[];
for(let e of list)if(inside(e.x,e.z))lines.push([e.x,e.z,e.c,e.s,e.r,e.t]);
for(let groups of mapTiles.values())for(let [m,b] of groups){
let key=m===treeSkin?'tree':m===4?'res':m===2?'old':typeof m==='string'?m:'other';
let g=bins[key]??={v:[],uv:[],i:[]},ids=new Map;
for(let j=0;j<b.i.length;j+=3){let a=b.i[j];if(!inside(b.v[a*3],b.v[a*3+2]))continue;
for(let n of b.i.slice(j,j+3)){
if(!ids.has(n)){ids.set(n,g.v.length/3);g.v.push(...b.v.slice(n*3,n*3+3));let [u,v]=b.uv.slice(n*2,n*2+2);if(m===glazing){u=u%.25*2;v=.5+v%.25*2}g.uv.push(u,1-v)}
g.i.push(ids.get(n))}}}
for(let [name,b] of Object.entries(bins)){
if(!b.v.length)continue;
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.i);g.computeVertexNormals();
let o=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide}));o.name='m'+name;root.add(o)}
let parked=citySlots.filter(q=>inside(q.x,q.z)&&dist(q.x,q.z,377.15,101)>4);
function parkedCars(){
let mats={};function mat(col,k=''){return mats[col]??=new T.MeshStandardMaterial({color:col})}
const obj=(o,x=0,y=0,z=0)=>{let g=new T.Group();o.add(g);g.position.set(x,y,z);return g};
function mesh(o,geo,x,y,z,m){let q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q}
const cube=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,10,7),tubeGeo=new T.CylinderGeometry(1,1,1,14);
function box(o,x,y,z,w,h,d,m,k=''){let geo=cube;if(tex[k]){geo=cube.clone();let uv=geo.attributes.uv;let r={wall:3.85,road:6,steel:2.9,brick:3.24,metal:1,grass:5,sea:10,quay:66}[k];for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/r,uv.getY(i)*(i>=8&&i<16?d:h)/r)
if(k==='quay'){for(let i=8;i<12;i++)uv.setY(i,uv.getY(i)*.75)}}let b=mesh(o,geo,x,y,z,typeof m==='object'?m:mat(m,k));b.scale.set(w,h,d);return b}
function orb(o,x,y,z,w,h,d,col,k){let q=mesh(o,ballGeo,x,y,z,mat(col,k));q.scale.set(w,h,d);return q}
function pole(o,x,y,z,r,h,col,k){let q=mesh(o,tubeGeo,x,y,z,mat(col,k));q.scale.set(r,h,r);return q}
function beam(o,a,b,r,m,k){let v=V(...a),u=V(...b),mid=v.clone().lerp(u,.5),q=pole(o,...mid.toArray(),r,v.distanceTo(u),m,k);q.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return q}
function batch(o){o.updateWorldMatrix(true,true);let inv=o.matrixWorld.clone().invert(),groups=new Map();o.traverse(q=>{if(!q.isMesh)return;let a=groups.get(q.material)||[];let g=q.geometry.clone();if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));g.applyMatrix4(inv.clone().multiply(q.matrixWorld));a.push(g);groups.set(q.material,a)});o.clear();for(const [m,a] of groups){let g=mergeGeometries(a);mesh(o,g,0,0,0,m);a.forEach(g=>g.dispose())}return o}
function shell(o,rings,m,k="",sides=14,axis=false){
let v=[],idx=[],uv=[];
for(let j=0;j<rings.length;j++){
let [y,rx,rz,x=0,z=0]=rings[j];
for(let i=0;i<=sides;i++){
let a=i*PI*2/sides,s=Math.sin(a),q=Math.cos(a),e=axis?.48:1;
let xx=x+rx*Math.sign(s)*Math.abs(s)**e,zz=z+rz*Math.sign(q)*Math.abs(q)**e;
v.push(xx,axis?zz:y,axis?-y:zz);uv.push(i/sides,j/(rings.length-1));
if(j&&i){let d=j*(sides+1)+i;idx.push(d-sides-2,d-sides-1,d,d-sides-2,d,d-1)}
}}
let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return mesh(o,geo,0,0,0,mat(m,k))}
function compactVehicle(col,style){
 let g=new T.Group(),tyre=0x14181b,glass=0x243341,chrome=0xc0c6c9,van=style===2,R=van?1.87:style?1.51:1.42,B=style?1.98:1.68;
 shell(g,[[-2.205,.01,.01,0,.57],[-2.2,.69,.19,0,.57],[-2.1,.94,.33,0,.57],[-1.3,1,.35,0,.59],[.8,.96,.35,0,.59],[1.84,.965,.298,0,.548],[2.18,.812,.22,0,.49],[2.185,.01,.01,0,.49]],col,'metal',16,true);
 shell(g,[[-B-.008,.01,.01,0,1.0],[-B,.78,.11,0,1.0],[-B+(style?.22:.81),.851,(R-.86)*.5,0,(R+.86)*.5],[.32,.81,(R-.86)*.5,0,(R+.86)*.5],[1.14,.86,.031,0,.91]],glass,'metal',12,true);
 shell(g,[[-B+(style?.18:.65),.66,.051,0,R-.025],[.32,.688,.046,0,R],[.44,.655,.018,0,R-.046]],col,'metal',12,true);
 box(g,0,.866,2.035,1.723,.123,.285,col);
 box(g,0,.872,-1.47,1.51,.11,.68,col);
 for(let f of [-1,1]){
 for(let k of [-.61,.38]){box(g,f*.96,.844,k,.047,.044,.18,chrome);box(g,f*.972,.65,k+.24,.009,.488,.018,tyre)}
 box(g,f*.967,.385,0,.026,.057,2.1,tyre);
 for(let [a,b] of [[[f*.83,.91,B],[f*.68,R,B-(style?.22:.81)]],[[f*.83,.91,-1.14],[f*.68,R,-.32]]])beam(g,a,b,.059,col);
 box(g,f*.821,(R+.86)*.5,.19,.075,R-.86,.121,tyre);box(g,f*.96,1.01,-.75,.259,.12,.181,col);
 if(van)box(g,f*.8,1.305,1.04,.119,.99,1.59,col);
 for(let d of [-1,1]){
 let z=d*1.41;pole(g,f*.902,.364,z,.35,.245,tyre).rotation.z=PI/2;
 pole(g,f*1.032,.364,z,.239,.027,chrome).rotation.z=PI/2;
 pole(g,f*1.05,.364,z,.158,.016,0x394147).rotation.z=PI/2;
 box(g,f*.646,.696,d*2.122,.467,.17,.12,tyre);box(g,f*.652,.705,d*2.134,.425,.148,.115,d<0?0xe5e9dd:0xb21611)}
 box(g,0,.46,f*2.196,.543,.124,.022,0xdededa)}
 box(g,0,.49,2.18,.59,.19,.031,0x44484a);box(g,0,.649,2.154,.093,.076,.06,chrome);
 for(let k of [-1,1]){box(g,k*.66,.63,2.178,.32,.034,.05,0xfe9321);box(g,k*.61,.369,2.193,.29,.042,.044,0xb71413)}
 box(g,0,.605,-2.17,.77,.128,.071,tyre);
 batch(g);let geos=[];
 for(let mesh of g.children){
 let geo=mesh.geometry,c=mesh.material.color,colors=new Float32Array(geo.attributes.position.count*3);
 for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 geo.setAttribute('color',new T.BufferAttribute(colors,3));geos.push(geo)}
 g.clear();mesh(g,mergeGeometries(geos),0,0,0,new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.36}));
 return g
}
let catalog=new Map(),parts=[];
for(let {x,z,yaw,color,style} of parked){
let k=color*3+style;if(!catalog.has(k))catalog.set(k,compactVehicle([0xbec4c6,0x171c22,0xe3e1da,0x42484f,0x1e2b43,0x842421,0x999899,0x2a343a,0xe6e7e5][color],style));
let o=catalog.get(k).clone();o.position.set(x,0,z);o.rotation.y=-yaw;
root.add(o);
for(let f of [-1,1])lines.push([x+f*Math.cos(yaw)*.94,z+f*Math.sin(yaw)*.94,Math.sin(yaw),-Math.cos(yaw),2.18,.06]);
lines.push([x,z,Math.sin(yaw),-Math.cos(yaw),2.18,.94])}}
parkedCars();
fs.writeFileSync('out/gracht.json',JSON.stringify(lines,(k,v)=>typeof v==='number'?+v.toFixed(5):v));
console.log(lines.length,parked.length,root.children.slice(0,51).map(o=>o.name));
new (require('three/examples/jsm/exporters/GLTFExporter.js').GLTFExporter)().parseAsync(root,{binary:true,trs:true}).then(data=>fs.writeFileSync('out/viertel.glb',Buffer.from(data)))
`)
