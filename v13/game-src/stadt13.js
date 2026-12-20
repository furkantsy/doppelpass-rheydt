// V13 · Stadtkorrekturen: keine Bäume in Gebäuden und auf Sportflächen, Zäune ohne Doppelungen,
// begehbare Skaterampen, Bankgebäude an der Marktstraße, Theater, Spielplatz Wilhelm-Strauß-Straße.
const rot13=(cx,cz,r,lx,lz)=>[cx+lx*Math.cos(r)+lz*Math.sin(r),cz-lx*Math.sin(r)+lz*Math.cos(r)];
const local13=(cx,cz,r,x,z)=>{let dx=x-cx,dz=z-cz,c=Math.cos(r),s=Math.sin(r);return [dx*c-dz*s,dx*s+dz*c]};
// Gedrehte Sportflächen am Jahnplatz und neue Flächen (Mitte, Drehung, halbe Breite, halbe Länge)
const courts13=[[280.8,-640.4,.24,13.8,8.8],[275.95,-661.4,.24,15.2,10],[285,-690,.24,4.8,11.4],[-400,-9,PI/2,7.5,12]];
const play13={x:-400,z:-9},bolz13=pt(-400,-9);
let bldGrid13=null,sportPolys13=null;
function inPoly13(p,x,z){let a=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[U,V]=p[j];if((v>z)!==(V>z)&&x<(U-u)*(z-v)/(V-v)+u)a=!a}return a}
function nearEdge13(p,x,z,r){for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[U,V]=p[j],dx=U-u,dz=V-v,l=dx*dx+dz*dz||1,f=clamp(((x-u)*dx+(z-v)*dz)/l,0,1);if(dist(x,z,u+dx*f,v+dz*f)<r)return true}return false}
function greenIndex13(){
 bldGrid13=new Map();
 for(let [,,p] of osm.bld){
  if(!p||p.length<3)continue;let xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  for(let a=Math.floor(Math.min(...xs)/16);a<=Math.floor(Math.max(...xs)/16);a++)for(let b=Math.floor(Math.min(...zs)/16);b<=Math.floor(Math.max(...zs)/16);b++){let k=a*1000+b;if(!bldGrid13.has(k))bldGrid13.set(k,[]);bldGrid13.get(k).push(p)}}
 sportPolys13=(osm.nord?.sport||[]).map(([,p])=>p)
}
function inCourt13(x,z,pad=0){return courts13.some(([cx,cz,r,w,l])=>{let [u,v]=local13(cx,cz,r,x,z);return Math.abs(u)<w+pad&&Math.abs(v)<l+pad})}
function inBuilding13(x,z,pad=.6){
 if(!bldGrid13)greenIndex13();
 return (bldGrid13.get(Math.floor(x/16)*1000+Math.floor(z/16))||[]).some(p=>inPoly13(p,x,z)||nearEdge13(p,x,z,pad))}
// Kein Baum und kein Strauch in Häusern, auf Sportplätzen oder auf dem Spielfeld des Stadions
function noGreen13(x,z){
 if(!bldGrid13)greenIndex13();
 if(inCourt13(x,z,1.2))return true;
 if(sportPolys13.some(p=>inPoly13(p,x,z)||nearEdge13(p,x,z,2.2)))return true;
 return inBuilding13(x,z,.9)
}
// Zäune aus dem alten Parkplan, die quer über Spielfelder laufen, entfallen
function courtCross13(x,z,u,v){let n=Math.ceil(dist(x,z,u,v)/1.5);for(let i=0;i<=n;i++){let a=mix(x,u,i/n),b=mix(z,v,i/n);if(inCourt13(a,b,-.6))return true}return false}
// Bodenhöhe für Rampen und Kästen im Skatepark
function ground13(x,z){
 let [u,v]=local13(285,-690,.24,x,z),a=Math.abs(v);
 if(Math.abs(u)>4.05)return 0;
 if(a>=4.8&&a<9.1)return (a-4.8)/4.3*1.45;
 if(a>=9.1&&a<=11.02)return 1.5;
 return 0
}
function facade13(){
 let a=document.createElement('canvas');a.width=1024;a.height=1024;let k=a.getContext('2d'),H=9.8,y=m=>1024*(1-m/H);
 k.fillStyle='#d9d6cf';k.fillRect(0,0,1024,1024);
 for(let i=0;i<2600;i++){k.fillStyle=Math.random()<.5?'#00000008':'#ffffff10';k.fillRect(Math.random()*1024,Math.random()*1024,3,2)}
 k.fillStyle='#4a4c4f';k.fillRect(0,y(.45),1024,y(0)-y(.45));
 let g=k.createLinearGradient(0,y(3.9),0,y(.45));g.addColorStop(0,'#1b2a36');g.addColorStop(.55,'#2f4656');g.addColorStop(1,'#1a2630');k.fillStyle=g;k.fillRect(0,y(3.9),1024,y(.45)-y(3.9));
 for(let x=0;x<1024;x+=256){k.fillStyle='#8c9398';k.fillRect(x,y(3.9),9,y(.45)-y(3.9));k.fillStyle='#ffffff1a';k.beginPath();k.moveTo(x+40,y(3.8));k.lineTo(x+120,y(3.8));k.lineTo(x+60,y(.6));k.lineTo(x+10,y(.6));k.fill()}
 k.fillStyle='#8c9398';k.fillRect(0,y(2.35),1024,6);
 k.fillStyle='#f1efe9';k.fillRect(0,y(4.7),1024,y(3.9)-y(4.7));k.fillStyle='#c4161c';k.fillRect(0,y(4.12),1024,y(3.95)-y(4.12));
 let r=k.createLinearGradient(0,y(8.4),0,y(5.6));r.addColorStop(0,'#26333c');r.addColorStop(1,'#3d5260');k.fillStyle=r;k.fillRect(0,y(8.4),1024,y(5.6)-y(8.4));
 for(let x=0;x<1024;x+=128){k.fillStyle='#b9bcbc';k.fillRect(x,y(8.4),7,y(5.6)-y(8.4))}
 k.fillStyle='#ffe4a830';for(let x=20;x<1024;x+=256)k.fillRect(x,y(8.1),80,y(6)-y(8.1));
 k.fillStyle='#a9a7a1';k.fillRect(0,y(9.8),1024,y(9.45)-y(9.8));
 let map=canvasTex(a);return new T.MeshStandardMaterial({map,roughness:.6,metalness:.08})
}
function ribbon13(o,p,h,m,uScale){
 let v=[],uv=[],idx=[],u=0;
 for(let i=0;i<p.length;i++){if(i)u+=dist(...p[i-1],...p[i]);let [x,z]=p[i];v.push(x,0,z,x,h,z);uv.push(u/uScale,0,u/uScale,1);if(i){let n=i*2;idx.push(n-2,n,n+1,n-2,n+1,n-1)}}
 let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 let q=mesh(o,geo,0,0,0,m);q.material.side=T.DoubleSide;return q
}
function bank13(){
 // Runde Kundenhalle (LoD2-Gebäude 5355) an der Marktstraße mit Glasfront, Vordach und Bandfenstern
 let arc=[[-95.4,129.7],[-95.1,127.9],[-94.7,126.2],[-94.2,124.5],[-93.6,122.8],[-92.9,121.2],[-92.1,119.6],[-91.2,118.1],[-90.2,116.6],[-89.2,115.2],[-88,113.7],[-86.6,112.3],[-85.2,110.9],[-83.7,109.7],[-82.2,108.6],[-80.6,107.5],[-78.9,106.6],[-77.1,105.8],[-75.3,105],[-73.5,104.4],[-71.6,103.9],[-69.7,103.6],[-67.8,103.3]];
 let c=[-67.4,131.6],out=arc.map(([x,z])=>{let d=dist(x,z,...c);return [x+(x-c[0])/d*.14,z+(z-c[1])/d*.14]});
 let g=obj(town);ribbon13(g,out,9.82,facade13(),7.2);
 for(let i=1;i<out.length;i++){
  let [x,z]=out[i-1],[u,v]=out[i],mx=(x+u)/2,mz=(z+v)/2,d=dist(mx,mz,...c),nx=(mx-c[0])/d,nz=(mz-c[1])/d,l=dist(x,z,u,v);
  let slab=box(g,mx+nx*.9,4,mz+nz*.9,l+.08,.16,1.8,0xe9e7e2);slab.rotation.y=-Math.atan2(v-z,u-x);
  if(i%6===3){let s=sign(g,mx+nx*1.82,4.3,mz+nz*1.82,6.4,.62,'BANK · FILIALE RHEYDT','#f6f4ef','#c4161c');s.rotation.y=PI/2-Math.atan2(nz,nx)}
 }
 // Turm (5354) mit roter Dachmarke, Uhrstele an der Marktstraße
 let top=obj(town,-96,23.3,147);box(top,0,1.25,0,3.6,2.5,3.6,0xc4161c);
 for(let r=0;r<4;r++){let s=sign(top,Math.sin(r*PI/2)*1.82,1.25,Math.cos(r*PI/2)*1.82,3.2,.9,'BANK','#c4161c','#ffffff',r*PI/2)}
 let [px,pz]=[-99,111.5];if(onLane(px,pz,.6))[px,pz]=[-97,115];
 let st=obj(town,px,0,pz);pole(st,0,3.6,0,.16,7.2,0x8c9398,'metal');box(st,0,7.75,0,1.25,1.25,.5,0xc4161c);
 for(let s of [-1,1]){mesh(st,new T.CylinderGeometry(.42,.42,.06,32),0,6.3,s*.12,mat(0xf4f2ea,'lit')).rotation.x=PI/2;
  for(let h=0;h<12;h++)box(st,Math.sin(h*PI/6)*.34,6.3+Math.cos(h*PI/6)*.34,s*.16,.035,.08,.01,0x222222);
  beam(st,[0,6.3,s*.17],[.18,6.46,s*.17],.018,0x111111);beam(st,[0,6.3,s*.17],[-.06,6.58,s*.17],.014,0x111111)}
 lineBlock(px-.2,pz,px+.2,pz,.2);
 // Geldautomat im Vorraum: ein Hinweisschild am Eingang
 let [ex,ez]=out[13];sign(g,ex+(ex-c[0])/28*1.9,2.85,ez+(ez-c[1])/28*1.9,1.6,.32,'SB · 24 H','#c4161c','#fff',PI/2-Math.atan2(ez-c[1],ex-c[0]));
 bankDoor13.x=ex+(ex-c[0])/28*1.4;bankDoor13.z=ez+(ez-c[1])/28*1.4;bankDoor13.yaw=Math.atan2(ex-c[0],-(ez-c[1]));
 batch(g)
}
const bankDoor13={x:-83.4,z:108.6,label:'Bank · Filiale Rheydt',kind:'bank13',yaw:-2.6};
const theaterDoor13={x:-128.6,z:680,label:'Theater Rheydt',kind:'theater13',yaw:PI/2};
function theater13(){
 let g=obj(town),X=-129.75;
 // Vorplatz, Glasfoyer, Vordach, Schriftzug und Plakatwände an der Ostfassade (Odenkirchener Straße)
 deck([[X,663],[X,697],[-112,697],[-112,663]],.012,pavers,3);
 let glass=new T.MeshStandardMaterial({color:0x2c3f4a,roughness:.18,metalness:.35});
 box(g,X+.05,1.9,680,.08,3.8,26,glass);
 for(let z=667;z<=693;z+=2.6)box(g,X+.12,1.9,z,.12,3.8,.12,0x2f3437,'metal');
 box(g,X+.14,3.84,680,.16,.12,26.2,0x2f3437,'metal');
 box(g,X+1.6,4.05,680,3.2,.22,27,0xf0ede4);box(g,X+3.18,4.05,680,.1,.36,27,0xb02a2a);
 for(let z of [668,680,692])pole(g,X+3,2,z,.07,4,0x55595b,'metal');
 for(let z=669;z<=691;z+=3.6)box(g,X+3.05,3.9,z,.3,.05,.3,0xfff3d4,'lit');
 sign(g,X+.25,13.6,680,18,2.4,'THEATER','#7b1f22','#fff4dc',PI/2);
 sign(g,X+.25,11.3,680,14,.9,'OPER  ·  SCHAUSPIEL  ·  BALLETT','#f2ede2','#7b1f22',PI/2);
 for(let [z,s] of [[664.8,'HEUTE  19:30'],[695.2,'SPIELZEIT 26/27']]){box(g,X+.3,2.2,z,.12,3,2.1,0x1d2226);sign(g,X+.38,2.3,z,1.85,2.6,s,'#c49a3a','#1d2226',PI/2)}
 let col=obj(town,-116,0,672);pole(col,0,1.6,0,.62,3.2,0xe8e2cf);pole(col,0,3.27,0,.68,.14,0x3b4a44);
 for(let r=0;r<3;r++){let s=sign(col,Math.sin(r*2.1)*.63,1.7,Math.cos(r*2.1)*.63,1,1.6,['KONZERT','PREMIERE','KINDER'][r],['#2d4f86','#b02a2a','#d8a93a'][r],'#fff',r*2.1)}
 lineBlock(-116.6,672,-115.4,672,.6);
 batch(g)
}
function playground13(){
 // Spielplatz an der Wilhelm-Schiffer-Straße: Bolzplatz (gedreht, Längsachse Ost-West) und Spielgeräte
 let P0=play13,g=obj(town,P0.x,0,P0.z);g.rotation.y=PI/2;
 const blk=(a,b,c,d,t=.05)=>{let [x,z]=rot13(P0.x,P0.z,PI/2,a,b),[u,v]=rot13(P0.x,P0.z,PI/2,c,d);lineBlock(x,z,u,v,t)};
 box(g,0,.02,0,14.4,.05,24.4,0x3f7d4a,'grass');
 for(let s of [-1,1]){
  box(g,0,.05,s*11.9,13,.012,.1,white);box(g,s*6.4,.05,0,.1,.012,23.8,white);
  box(g,0,.05,s*8.6,6,.012,.1,white);for(let k of [-1,1])box(g,k*3,.05,s*10.25,.1,.012,3.3,white);
  for(let k of [-1,1])pole(g,k*1.6,.9,s*12,.05,1.8,white);box(g,0,1.8,s*12,3.3,.08,.08,white);
  for(let x=-1.5;x<=1.5;x+=.3)beam(g,[x,1.78,s*12],[x,.05,s*12.9],.008,0xd9dcd6);
  for(let x=-7;x<=7;x+=2.33)pole(g,x,2,s*12.6,.045,4,0x3e4b47);
  for(let j=1;j<=8;j++)box(g,0,j*.5,s*12.6,14,.022,.022,0x51605a);
  blk(-7,s*12.6,7,s*12.6);
 }
 let q=mesh(g,new T.RingGeometry(1.75,1.85,40),0,.052,0,mat(white));q.rotation.x=-PI/2;box(g,0,.05,0,13,.012,.1,white);
 let e=obj(town);const B=(...a)=>box(e,...a),X=-376,Z=-15;
 B(X,.08,Z-1,6.2,.16,4.2,0x8b6b4a);B(X,.1,Z-1,5.8,.1,3.8,0xdcc78f,'wall');
 for(let [x,z] of [[-2.8,-2.8],[2.8,-2.8],[-2.8,.8],[2.8,.8]])B(X+x,.25,Z+z,.3,.18,.3,0x8b6b4a);
 for(let s of [-1,1]){beam(e,[X+9+s*2.2,0,Z+3.8],[X+9+s*2.2,2.5,Z+5],.07,0x9b5a2f);beam(e,[X+9+s*2.2,0,Z+6.2],[X+9+s*2.2,2.5,Z+5],.07,0x9b5a2f)}
 beam(e,[X+6.8,2.5,Z+5],[X+11.2,2.5,Z+5],.07,0x9b5a2f);
 for(let x of [X+8,X+10]){for(let s of [-.22,.22])beam(e,[x+s,2.45,Z+5],[x+s,.55,Z+5],.012,0x777c80);B(x,.52,Z+5,.55,.05,.22,0x2b2f33)}
 B(X-5,1.1,Z+5,2.2,.12,2.2,0x3d6aa6);for(let [x,z] of [[-6,4],[-4,4],[-6,6],[-4,6]])pole(e,X+x,1.1,Z+z,.06,2.2,0xd8b44a);
 for(let i=0;i<5;i++)B(X-6.4,.2+i*.4,Z+5,.06,.05,1.6,0xd8b44a);
 let slide=B(X-2.4,.62,Z+5,.9,.06,3.2,0xc8332f);slide.rotation.z=.36;
 pole(e,X+9,.35,Z-6,.08,.7,0x6b4a2e);let saw=B(X+9,.72,Z-6,.25,.07,3.4,0xd8b44a);saw.rotation.x=.18;
 for(let [x,z,r] of [[X-8,Z-7,PI/2],[X+3,Z-7.5,0],[X+12,Z+1,PI/2]]){let b=obj(e,x,0,z);b.rotation.y=r;box(b,0,.45,0,1.9,.06,.45,0x8b6b4a);box(b,0,.8,-.21,1.9,.4,.05,0x8b6b4a);for(let s of [-1,1])box(b,s*.85,.22,0,.06,.44,.4,0x3d4448)}
 for(let [a,b] of [[[X-10,Z-9],[X+14,Z-9]],[[X+14,Z-9],[X+14,Z+8]],[[X+14,Z+8],[X-10,Z+8]]]){
  let n=Math.ceil(dist(...a,...b)/1.6);for(let i=0;i<=n;i++)pole(e,mix(a[0],b[0],i/n),.45,mix(a[1],b[1],i/n),.03,.9,0x46524d);
  beam(e,[a[0],.85,a[1]],[b[0],.85,b[1]],.02,0x46524d);lineBlock(...a,...b,.04)}
 let o=obj(e,P0.x,0,P0.z+8);sign(o,0,2.6,0,6.4,.6,'SPIELPLATZ  ·  WILHELM-SCHIFFER-STR.','#2e6b3f','#fff');for(let s of [-1,1])pole(o,s*3,1.3,0,.05,2.6,0x8c9398);
 batch(g);batch(e)
}
function campus13(){
 // Campuspark: Wege, Bänke und Laternen statt leerer Wiese, eigener Parkstreifen an der Zufahrt
 let g=obj(town);
 for(let [a,b] of [[[357.5,-712.4],[367.8,-714.8]],[[367.8,-714.8],[392,-720.5]],[[367.8,-714.8],[361,-742]],[[367.8,-714.8],[374,-688]]]){
  if(onLane(...a,1)&&onLane(...b,1))continue;stripe(a,b,2.4,.01,pavers);
  let l=dist(...a,...b);for(let f=6;f<l;f+=12){let x=mix(a[0],b[0],f/l),z=mix(a[1],b[1],f/l),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;
   if(onLane(x+nx*2.2,z+nz*2.2,.5)||streetBlocked(x+nx*2.2,z+nz*2.2,.4))continue;
   let o=obj(g,x+nx*2.2,0,z+nz*2.2);o.rotation.y=Math.atan2(nx,nz);
   if((f/12|0)%2){box(o,0,.45,0,1.8,.06,.45,0x7d5a3c);box(o,0,.8,.2,1.8,.38,.05,0x7d5a3c);for(let s of [-1,1])box(o,s*.8,.22,0,.07,.44,.42,0x33393c)}
   else{pole(o,0,2.1,0,.05,4.2,0x3a4144,'metal');box(o,0,4.2,0,.32,.14,.32,0xfff1cf,'lit')}}}
 batch(g)
}
function stadt13(){
 try{bank13()}catch(e){console.warn('bank13',e)}
 try{theater13()}catch(e){console.warn('theater13',e)}
 try{playground13()}catch(e){console.warn('playground13',e)}
 try{campus13()}catch(e){console.warn('campus13',e)}
 portals.push(bankDoor13,theaterDoor13);
}
