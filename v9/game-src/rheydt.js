function landmarkDistrict(){
let g=obj(city),trim=0xa66650,pale=0xe6d1aa,slate=0x35424b,glass=0x21313a;
function clock(x,y,z,r){
let rim=pole(g,x,y,z,r,.12,0x35312b);rim.rotation.x=PI/2;
pole(g,x,y,z+.08,r*.88,.06,0xf6e6c6).rotation.x=PI/2;
for(let i=0;i<12;i++){
 let a=i*PI/6;beam(g,[x+Math.sin(a)*r*.69,y+Math.cos(a)*r*.69,z+.125],[x+Math.sin(a)*r*.84,y+Math.cos(a)*r*.84,z+.125],.026,ink)}
beam(g,[x,y,z+.14],[x+.48*r,y+.27*r,z+.14],.052,ink);beam(g,[x,y,z+.14],[x-.25*r,y+r*.73,z+.14],.042,ink)}
function arch(x,y,z,r,h,stone=trim){
box(g,x,y+h*.5,z,r*2,h,.16,glass,'metal');
pole(g,x,y+h,z,r,.16,glass).rotation.x=PI/2;
for(let j of [-1,1])box(g,x+r*j,y+h*.5,z+.105,.15,h,.19,stone);
for(let j=0;j<10;j++){let v=j*PI/10;
beam(g,[x+Math.cos(v)*r,y+h+Math.sin(v)*r,z+.13],[x+Math.cos(v+PI/10)*r,y+h+Math.sin(v+PI/10)*r,z+.13],.097,stone)}
box(g,x,y+h*.5,z+.115,.062,h+r*1.6,.062,pale);box(g,x,y+h,z+.115,r*2,.08,.07,pale)}
function spire(x,z,w,h,top,m){
solid(g,x,z,w,w,h,m,'wall');roof(g,x,h,z,w+.27,w+.27,top);
for(let s of [1,-1])for(let u of [-1,1]){box(g,x+s*w*.497,h*.5,z+u*w*.5,.23,h,.23,pale);
roof(g,x+s*w*.48,h,z+u*w*.48,.6,.6,1.9)}
for(let i=0;i<3;i++)box(g,x,h-i*.26,z,w+.45-i*.13,.14,w+.45-i*.13,slate);
pole(g,x,h+top+.49,z,.037,1.67,0x896538);orb(g,x,h+top+1.33,z,.117,.117,.117,0xffd76f)}
let masonry=0xf6e6d3;
solid(g,-15,-16,11,13,9.7,0xd7b7a3,'brick');roof(g,-15,9.7,-16,11.3,14,6.6);
spire(-21,-11.9,4.7,17,10.8,masonry);spire(-9.31,-11,2.81,10.6,4.23,masonry);
clock(-21,14.73,-9.41,1.32);
for(let x of [-21.92,-21,-20.08])arch(x,9.8,-9.48,.327,2.41,slate);
arch(-21,.1,-9.46,1.22,2.9,pale);arch(-9.31,.1,-9.5,.87,2.3,pale);
for(let j=-2;j<=2;j++)arch(-14.63+1.36*j,2.6,-9.34,.53,5.23-Math.abs(j)*.7,pale);
for(let j=-3;j<=3;j++)box(g,-14.62+j*1.36,4.83,-9.3,.145,9.8,.4,pale);
for(let y of [1.73,2.23,9.5])box(g,-15,y,-9.29,11,.17,.42,pale);
for(let x of [-18,-11])pole(g,x,1.05,-8.7,.31,2.1,slate);
for(let j=0;j<6;j++)box(g,-15,.085*j,-7.75-.32*j,16,.174,.37,0x918579,'wall');
solid(g,15,-16.5,17.4,11,11.8,pale,'wall');roof(g,15,11.8,-16.5,18.1,11.3,4.4);
for(let y of [1.2,4.3,7.88,11.77])box(g,15,y,-10.93,17.91,.27,.39,trim);
for(let i=0;i<9;i++){
 let x=7.24+i*1.91;arch(x,1.4,-10.83,.63,1.57);arch(x,4.79,-10.83,.6,2.01);arch(x,8.34,-10.83,.59,2.03);
 box(g,x,4.64,-10.67,1.63,.19,.3,trim)}
for(let i=0;i<6;i++){
 let w=7-i*1.09;box(g,14.87,12.25+i*.88,-10.88,w,.91,.72,pale);
 box(g,14.87,12.7+i*.88,-10.88,w+.3,.15,.86,trim);
 for(let j of [-1,1])orb(g,14.87+j*w*.49,12.98+i*.88,-10.73,.19,.28,.19,trim)}
for(let x of [13.35,14.87,16.39])arch(x,12.32,-10.38,.49,1.64);
spire(21.33,-12.49,4.4,18,4.6,pale);clock(21.33,15.52,-10.12,1.35);
for(let y of [4.23,8,12,13,17.14])box(g,21.33,y,-12.49,4.85,.28,4.85,trim);
for(let y of [1.2,4.84,8.47])for(let x of [20.52,22.14])arch(x,y,-10.16,.52,1.96);
for(let j=0;j<8;j++)box(g,14.87,j*.126,-7.87-j*.367,7,.21,.38,0x938c7c,'wall');
sign(g,14.87,4.09,-10.25,7.9,.85,'RATHAUS RHEYDT','#864534','#fcebd3');
for(let i=0;i<3;i++){let x=7.05+1.45*i;pole(g,x,3.8,-8.22,.047,7.58,white);box(g,x+.46,5.66,-8.22,.92,3.47,.038,[0x164582,0xf7e5cd,0xdd4e39][i])}
box(g,0,.033,-1,50,.031,18.7,0xc0b4a1,'wall');
for(let x of [-23,-7,7,23]){for(let z of [-5,5]){pole(g,x,.24,z,1.25,.49,0x735851);pole(g,x,1.85,z,.135,3.6,0x4c3a2a);for(let n=0;n<11;n++){let a=n*2.399;orb(g,x+Math.cos(a),3.7+rng()*1.76,z+Math.sin(a),1.1,1.26,.91,[0x3e6132,0x516f31,0x355d39][n%3])}}}
for(let x of [-18,-14,-10]){let z=5;pole(g,x,1.4,z,.047,2.8,ink);mesh(g,new T.ConeGeometry(1.86,.51,12),x,2.71,z,mat(0xece1c4));pole(g,x,.83,z,.66,.08,0x8c6441);for(let s of [-1,1])pole(g,x+s*.84,.31,z,.29,.62,0x67594b)}
for(let z of [11.1,17.8])box(g,9.54,1.49,z,.95,3,.29,0x18322f);
box(g,9.72,1.44,14.4,.64,2.85,6.55,0x263e40,'metal');box(g,9.4,.49,14.4,.78,.95,6.8,0x152e29);
for(let z=11.6;z<17.7;z+=.51)for(let y of [1.35,1.84,2.34])box(g,9.31,y,z,.14,.32,.36,pick([0xffce81,0xd6433b,0x75b4b1,0xfae9be]),'lit');
box(g,9.13,3.27,14.4,2.66,.27,7.3,0x176152);box(g,7.93,3.13,14.4,.12,.08,7.07,0xffe6a1,'lit');
sign(g,7.77,3.73,14.4,7.45,.95,'RHEYDT  •  KIOSK','#0c4c3d','#ffffdf',-PI/2);
solid(g,-22,-76,5.2,9,4.76,0x655958,'wall');box(g,-24.71,1.55,-76,.31,3.1,6.8,steel,'steel');sign(g,-24.9,3.92,-76,7.1,1,'NORDRING   /   GARAGE','#173743','#ffe656',-PI/2);
for(let i=-4;i<=4;i++)arch(-60+i*3.48,.12,-67.63,1.49,2.26,0xccab82);
batch(g)}
function pitchArt(){
let a=document.createElement('canvas'),s=1024;a.width=a.height=s;let b=a.getContext('2d');
b.fillStyle='#eadfc8';b.fillRect(0,0,s,s);b.fillStyle='#ccd2c2';b.fillRect(0,0,s,s/2);
for(let i=0;i<160000;i++){let x=rng()*s,y=rng()*s;b.fillStyle=rng()>.5?'#5c793139':'#caffea33';b.fillRect(x,y,1.8,rng()*8+1)}
let m=tex.grass;m.image=a;m.anisotropy=8;m.needsUpdate=true;
let h=obj(city);
for(let x of [-80,-44])for(let z of [32,83]){pole(h,x,9,z,.14,18,slateColor());for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)box(h,x+i*.59,17+j*.57,z,.52,.46,.51,0xfff9d9,'lit')}
for(let i of [-1,1]){
let z=58+i*26.7;
for(let q=0;q<7;q++){box(h,-62,.61+q*.5,z+i*q*.42,34,.5,.5,0x162c2a);for(let x=-78;x< -45;x+=.815)box(h,x,1.07+q*.5,z+i*q*.42,.63,.54,.31,[0x167559,0x164b41,0xe4ddca,0x26785d][Math.floor(rng()*4)])}
box(h,-62,5.27,z+i*1.37,36,.26,4.4,0x192926);sign(h,-62,4.73,z-i*.59,25,1.12,'GRENZLANDSTADION     •     RHEYDT  09','#092922','#f0f3db',i<0?0:PI)}
batch(h)}
function slateColor(){return 0x474e51}

