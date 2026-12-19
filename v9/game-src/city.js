const pt=(x,z)=>({x,z}),delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),pick=a=>a[Math.floor(rand()*a.length)],mix=(a,b,f)=>a+(b-a)*clamp(f,0,1);
const home=pt(-62,58),street=pt(60,58),market=pt(16,13),depot=pt(-335.15,630.57),castle=pt(460,22.56),parking=pt(-30,56),blocks=[],cover=[],lanes=[-93,-30,0,30,93],gates=[-93,-30,0,30,93],features=[];
function block(x,z,w,d,h=4){let a={x,z,w:w*.5,d:d*.5,h};blocks.push(a);return a}
function solid(o,x,z,w,d,h,m,k='wall'){block(x,z,w,d,h);return box(o,x,h/2,z,w,h,d,m,k)}
function blocked(x,z,r=.36){if(mode==='road')return streetBlocked(x,z,r);return Math.max(Math.abs(x),Math.abs(z))>103-r||blocks.some(a=>Math.abs(x-a.x)<a.w+r&&Math.abs(z-a.z)<a.d+r)}
function move(a,x,z,r=.36){let hit=false;if(!blocked(a.x+x,a.z,r))a.x+=x;else hit=true;if(!blocked(a.x,a.z+z,r))a.z+=z;else hit=true;return hit}
function clear(a,b,low=1.46,high=1.46){if(mode==='road')return sight(a,b);
let dx=b.x-a.x,dz=b.z-a.z;for(let s of blocks){let x1=(s.x-s.w-a.x)/(dx||.00001),x2=(s.x+s.w-a.x)/(dx||.00001),z1=(s.z-s.d-a.z)/(dz||.00001),z2=(s.z+s.d-a.z)/(dz||.00001);let u=Math.max(0,Math.min(x1,x2),Math.min(z1,z2)),v=Math.min(1,Math.max(x1,x2),Math.max(z1,z2));if(u<v&&Math.min(mix(low,high,u),mix(low,high,v))<s.h)return false}return true}
function roof(o,x,y,z,w,d,h){
let g=mesh(o,new T.ConeGeometry(1,1,4),x,y+h/2,z,mat(0x42454a));g.scale.set(w*.72,h,d*.72);g.geometry.rotateY(PI/4)}
function house(o,x,z,w,d,h,brick){
solid(o,x,z,w,d,h,brick?0xf9f3e7:0xd9d8cd,brick?'brick':'wall');roof(o,x,h,z,w+.5,d+.5,h*.275);
box(o,x,h,z,w+.43,.23,d+.43,steel);box(o,x+2,h+.85,z-1,1,2.52,1,0x986955,'brick');
for(let s of [-1,1]){
for(let j of [-1,1])pole(o,x+s*(w*.5-.25),h*.49,z+j*(d*.5+.074),.073,h,steel);
for(let i=-w/2+1.6;i<w/2-.8;i+=2.72)for(let y=1.51;y<h-.49;y+=2.89){
let a=z+s*(d/2+.065);
box(o,x+i,y,a,1.51,1.84,.18,0xc8c3ad);
box(o,x+i,y,a+s*.114,1.31,1.64,.06,rng()<.13?0xffce84:0x344351,'metal');
box(o,x+i,y,a+s*.158,.051,1.64,.047,0xb6b8af);box(o,x+i,y+.329,a+s*.158,1.35,.067,.054,0xb6b8af)}
for(let i=-d/2+1.6;i<d/2-.7;i+=2.87)for(let y=1.58;y<h-.51;y+=2.91){box(o,x+s*(w*.5+.047),y,z+i,.134,1.65,1.37,0x30414d,'metal');box(o,x+s*(w*.5+.139),y-.84,z+i,.24,.14,1.53,0xbdbaaa)}
box(o,x,1.24,z+s*(d*.5+.3),1.72,2.47,.24,0x27342d);box(o,x,2.56,z+s*(d*.5+.46),2.29,.17,1.04,steel)
}}
function fans(o,s,edge){
let a=document.createElement('canvas');a.width=2048;a.height=256;
let b=a.getContext('2d');b.fillStyle='#19282a';b.fillRect(0,0,2048,256);
let palette=['#163e36','#427763','#e5d9c6','#18212a','#1a2927','#e7e6da','#1a6947','#444d4d'];
for(let j=0;j<7;j++)for(let i=0;i<80;i++){
 let x=i*26+rng()*6,y=j*37+12+rng()*6;
 b.fillStyle=palette[Math.floor(rng()*palette.length)];b.beginPath();b.ellipse(x,y+21,12,16,0,0,7);b.fill();
 b.fillStyle=['#a87555','#d6ae90','#8d5741','#6b453a'][Math.floor(rng()*4)];b.beginPath();b.arc(x,y,6,0,7);b.fill();
 b.fillStyle='#212322';b.beginPath();b.arc(x,y-2,6,Math.PI,2*Math.PI);b.fill();
 if(rng()<.13){b.fillStyle=rng()>.5?'#268367':'#ebe6d0';b.fillRect(x-14,y-7,29,6)}
}
let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
let q=box(o,s*(edge+3.46),2.64,0,.085,7.77,45.8,new T.MeshStandardMaterial({map:tex}));q.rotation.z=-s*1.005;
for(let z of [-17,-7,7,17]){beam(o,[s*edge,.65,z],[s*(edge+6.6),4.8,z],.085,steel)}
for(let z of [-15,0,15])sign(o,s*(edge-.17),.61,z,14.89,1.16,z?myClub().name.toUpperCase():s>0?'GEGENGERADE':'HAUPTTRIBÜNE','#103e30','#e9eee2',-s*PI/2)}
function stadium(f,small=false){
let o=obj(city,f.x,0,f.z),w=small?9:15,l=small?14:23;
box(o,0,.002,0,2*w+5,.044,2*l+5,small?0x447e70:0x518c4d,'grass');
for(let s of [-1,1]){
box(o,s*w,.035,0,.11,.015,l*2,white);
for(let z of [0,l*s])box(o,0,.035,z,2*w,.015,.11,white);
let n=small?5:7;box(o,0,.035,s*(l-5),n*2,.015,.11,white);
for(let d of [-1,1]){
box(o,d*n,.035,s*(l-2.5),.11,.015,5,white);
pole(o,d*3.2,1.24,s*l,.071,2.48,white);
beam(o,[d*3.2,2.46,s*l],[d*3.2,.08,s*(l+1.59)],.039,white)}
beam(o,[-3.2,2.46,l*s],[3.2,2.46,l*s],.069,white);
for(let x=-3.2;x<=3.21;x+=.32)beam(o,[x,2.46,s*l],[x,.08,s*(l+1.59)],.014,0xbcc9c8);
for(let y=.12;y<2.46;y+=.29){let z=s*(l+(2.46-y)*.66);beam(o,[-3.2,y,z],[3.2,y,z],.014,0xc2cbca)}
let edge=w+2.6;
for(let d of [-1,1]){
let x=s*edge,z=d*(l-.76);pole(o,x,6.3,z,.106,12.6,steel);box(o,x,12.2,z,2.98,1.7,.45,steel);
for(let j=-1;j<2;j++)box(o,x+j*.9,12.18,z-d*.27,.79,1.31,.12,0xffebbc,'lit')}
if(!small){
for(let j=0;j<7;j++){box(o,s*(edge+.64+j*.95),.19+.57*j,0,1.12,.64,l*2,0x273637);
for(let i=-21;i<=21;i++)box(o,s*(edge+.72+j*.95),.68+.57*j,i,.47,.42,.71,[0x195849,0x1d3d37,0xbcc8b6][Math.floor(3*rng())])}
box(o,s*(edge+4.23),7.4,0,9,.29,46,steel).rotation.z=s*.063;
for(let z=-20;z<=20;z+=8)pole(o,s*(edge+6.6),3.7,z,.12,7.4,steel);
fans(o,s,edge);block(f.x+s*(edge+3.45),f.z,7,46)
}
for(let j=-2;j<=2;j++)sign(o,j*w*.4,.47,s*(l+2.62),w*.397,.91,j%2?myClub().short+'  ·  RHEYDT':'DOPPELPASS',j%2?'#0c332c':'#d6ee91',j%2?'#f4f0e2':'#10261e',s>0?PI:0)
}
let ring=mesh(o,new T.RingGeometry(3.91,4,50),0,.05,0,mat(white));ring.rotation.x=-PI/2;batch(o);return o}
let ground=obj(city);
function makeCity(){
for(let j of [-1,1])for(let x of [-30,0,30])for(let z of [-30,0,30])for(let i=-3;i<=3;i++)box(ground,x+i*1.08,.007,z+j*6.8,.51,.018,2.38,0xdedbc8);
box(ground,0,-.249,0,235,.405,235,0xbab9a6,'wall');
for(let u of lanes){
box(ground,u,-.032,0,9.37,.048,209,0xc9d2d7,'road');box(ground,0,-.026,u,209,.052,9.37,0xcbd1d9,'road');
for(let z=-100;z<=100;z+=5)if(!lanes.some(k=>Math.abs(k-z)<5)){box(ground,u,.002,z,.104,.014,2.4,white);box(ground,z,.007,u,2.4,.015,.104,white)}
for(let z of [-82,-43,-16,16,43,82]){let x=u+4.56;pole(ground,x,3.55,z,.084,7.1,steel);beam(ground,[x,7.05,z],[x-1.6,7.4,z],.063,steel);box(ground,x-1.57,7.35,z,.917,.108,.334,0xffe6bc,'lit')}
}
for(let [x,z] of [[-60,0],[61,0],[0,59],[0,-60]]){
let o=obj(city);for(let s of [-1,1])for(let u of [-12,12]){
let a=x?x+u:s*15,b=z?z+u:s*15;house(o,a,b,x?17:13,x?13:17,8.7+Math.floor(rng()*2)*2.8,rng()>.45)}
batch(o)}
for(let [x,z] of [[16,16],[-16,16]]){let o=obj(city);house(o,x,z,12,10,9,rng()>.4);batch(o)}
landmarkDistrict();pitchArt();
let gut=obj(city);solid(gut,63,-79,45,11,8,white,'brick');roof(gut,63,8,-79,46,12,3);
sign(gut,63,5.12,-73.28,14,2,'GÜTERBAHNHOF','#192728','#eac779');
for(let x of [41,52,68,83]){pole(gut,x,4.2,-72.6,.137,8.4,steel);box(gut,x,7.12,-72.3,1.7,.22,.46,0xffd899,'lit')}
for(let x of [49,62,75])box(gut,x,2,-73.4,9,4,.47,steel,'steel');
for(let z of [-69,-66]){for(let i of [-.69,.69])box(gut,63,.07,z+i,54,.09,.116,ink);for(let x=37;x<=89;x+=1.2)box(gut,x,.047,z,.16,.09,2.3,0x745a45)}
for(let [x,z,w,d,h] of [[50,-49,5,2,1.18],[62,-47,3,2,1.22],[54,-56,6,2.7,2.6],[69,-56,5,2.8,2.6],[41,-59,5,3,2.59],[76,-43,3,3,1.3],[59,-63,3,2,1.25],[48,-39,3,2,1.3]]){
solid(gut,x,z,w,d,h,h>2?0xb05634:0xb99f79,h>2?'steel':'wall');for(let s of [-1,1])box(gut,x+s*w*.41,h/2,z,.135,h+.065,d+.07,steel);
cover.push({x,z,w,d,h})}batch(gut);
let sch=obj(city);
solid(sch,-60,-72,34,8,8,0xf5dfbd,'brick');roof(sch,-60,8,-72,35,9,5);
for(let x of [-76,-44]){solid(sch,x,-60,6.7,22,6.4,0xffdfb5,'brick');roof(sch,x,6.4,-60,7.3,23,4);solid(sch,x,-49,7,6,10,0xd3aa8a,'brick');roof(sch,x,10,-49,7.56,6.65,6)}
for(let x=-74;x<=-46;x+=3)for(let y of [2.4,5.7])box(sch,x,y,-67.91,1.42,2.21,.17,0x38435c);
sign(sch,-60,4.3,-67.81,10.5,1.6,'SCHLOSS RHEYDT');box(sch,-60,.015,-41,52,.042,6,0x285765,'sea');box(sch,-60,.118,-41,6,.22,6.24,0xae9871,'wall');
for(let x of [-74,-46])block(x,-41,22,6);
for(let x of [-84,-36]){box(sch,x,.02,-62,5,.052,48,0x285765,'sea');block(x,-62,5,48)}
for(let x of [-68,-53])solid(sch,x,-56,4.6,1.7,1.26,0xc5ac78);
batch(sch);
for(let s of [-1,1])for(let i=-96;i<100;i+=9){
let x=s*99;pole(ground,x,2.56,i,.33,5.15,0x5e4936);orb(ground,x,5.32,i,2.68,3.25,2.59,0x366344)}
batch(ground);stadium(home);stadium(street,true)
}

