// V9 · Grenzlandstadion an der Seminarstraße. Kunststoffbahn (400 m), überdachte Haupttribüne
// im Westen mit Sitzplätzen, Stehwälle mit Stufen auf Gegengerade und Kurven, Park ringsum.
// Maße in Metern. Spielfeld 105 × 68, Längsachse in z-Richtung.
const AX=256,AZ=-963,HL=52.5,HW=34,GOALW=3.66,GOALH=2.44,TS=42.195,TR=36.5,LANES=8;
let arena,arenaFloor,arenaCrowd=[],arenaBoard,arenaFascia,arenaNets=[],arenaLamps=[],arenaFanTex,arenaCrowdLevel=-1;
function ovalPath(r,parts='ENWS',n=14){
 // Punkte gegen den Uhrzeigersinn: Ost-Gerade, Nordkurve, West-Gerade, Südkurve. Normale zeigt nach außen.
 let p=[];
 for(let k of parts){
 for(let i=0;i<=n;i++){let f=i/n;
 if(k==='E')p.push([r,TS-2*TS*f,1,0]);
 if(k==='W')p.push([-r,-TS+2*TS*f,-1,0]);
 if(k==='N'){let a=PI*f;p.push([r*Math.cos(a),-TS-r*Math.sin(a),Math.cos(a),-Math.sin(a)])}
 if(k==='S'){let a=PI*f;p.push([-r*Math.cos(a),TS+r*Math.sin(a),-Math.cos(a),Math.sin(a)])}}}
 return p
}
function ribbon(o,parts,r1,y1,r2,y2,m,n=14,uvScale=4,vRepeat=1){
 let a=ovalPath(r1,parts,n),b=ovalPath(r2,parts,n),v=[],uv=[],idx=[],len=0;
 for(let i=0;i<a.length;i++){
 if(i)len+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);
 v.push(a[i][0],y1,a[i][1],b[i][0],y2,b[i][1]);uv.push(len/uvScale,0,len/uvScale,vRepeat);
 if(i){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}}
 let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 let q=mesh(o,geo,0,0,0,m);q.castShadow=false;return q
}
function quadGeo(points,uv){
 let geo=new T.BufferGeometry();geo.setIndex([0,1,2,0,2,3]);geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv||[0,0,1,0,1,1,0,1],2));geo.computeVertexNormals();return geo
}
function arenaCanvas(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let m=canvasTex(a);m.userData={canvas:a};return m}
function grassTex(){
 return arenaCanvas(512,512,(k,w,h)=>{
 for(let y=0;y<h;y++){let band=Math.floor(y/(h/2))%2;k.fillStyle=band?'#3f7f3a':'#4d9343';k.fillRect(0,y,w,1)}
 let s=91;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<26000;i++){k.fillStyle=r()>.5?'#2c5e2a33':'#9be07a22';k.fillRect(r()*w,r()*h,1.3,2+r()*4)}})
}
function trackTex(){
 return arenaCanvas(256,256,(k,w,h)=>{k.fillStyle='#a84a34';k.fillRect(0,0,w,h);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<9000;i++){k.fillStyle=r()>.5?'#7d311f44':'#d0705433';k.fillRect(r()*w,r()*h,1.5,1.5)}})
}
function stepTex(){
 return arenaCanvas(256,256,(k,w,h)=>{k.fillStyle='#8d8b85';k.fillRect(0,0,w,h);
 for(let j=0;j<8;j++){let y=j*32;k.fillStyle='#b7b4ab';k.fillRect(0,y,w,7);k.fillStyle='#5f5d58';k.fillRect(0,y+30,w,2)}
 let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5000;i++){k.fillStyle=r()>.5?'#00000014':'#ffffff18';k.fillRect(r()*w,r()*h,2,2)}})
}
function seatTex(){
 return arenaCanvas(256,64,(k,w,h)=>{k.fillStyle='#2e3436';k.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){let x=i*32+3;k.fillStyle=i%4===1?'#e9efe8':'#13704f';k.fillRect(x,6,26,30);k.fillRect(x+2,38,22,18);k.fillStyle='#00000040';k.fillRect(x,34,26,4)}})
}
function fanTexture(home,away){
 // Vier Zuschauerreihen je 1,75 m Höhe auf 7 m Breite. Gezeichnet in Zentimeter-Raster, vertikal gestaucht.
 let hc='#'+new T.Color(home).getHexString(),ac='#'+new T.Color(away).getHexString();
 return arenaCanvas(1024,256,(k,w,h)=>{
 k.clearRect(0,0,w,h);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let row=0;row<4;row++){k.setTransform(1,0,0,.25,0,row*64);let away8=row===3;
 for(let i=0;i<15;i++){
 if(r()<.1)continue;let x=i*68+34+(r()-.5)*14,base=256-6-r()*10,tall=r()*14;
 let shirt=r()<.6?(away8?ac:hc):pick(['#e8e6de','#1d2327','#3b4a5a','#6d5a48','#8d2f2c','#2b3d2f',away8?hc:ac]);
 k.fillStyle=shirt;k.beginPath();k.ellipse(x,base-48-tall,25,52,0,0,7);k.fill();
 if(r()<.3){k.fillStyle=r()<.6?(away8?ac:hc):'#f2efe6';k.fillRect(x-22,base-96-tall,44,12)}
 k.fillStyle=pick(['#c99474','#a8714f','#7a4e36','#e0b494','#5a3a2a']);k.beginPath();k.ellipse(x,base-112-tall,13,16,0,0,7);k.fill();
 k.fillStyle=pick(['#1c1714','#3b2a1e','#6b5136','#b59a6c','#222','#d8d2c4']);k.beginPath();k.ellipse(x,base-118-tall,13.5,11,0,PI,2*PI);k.fill();
 if(r()<.12){k.strokeStyle=shirt;k.lineWidth=10;k.beginPath();k.moveTo(x-18,base-80-tall);k.lineTo(x-26,base-150-tall);k.stroke()}
 if(r()<.08){k.fillStyle=r()<.5?hc:'#f2efe6';k.fillRect(x+8,base-200-tall,46,30)}}}
 k.setTransform(1,0,0,1,0,0)})
}
function adTex(){
 const ads=[['KIOSK AM MARKT','#0f4c3d','#fff4d8'],['AUTOHAUS GRACHT','#1a2f5c','#ffffff'],['RHEYDTER BÄCKEREI','#7c3a1d','#ffe9c2'],['STADTWERKE RHEYDT','#0d5d75','#e8fbff'],['MÉGANE CLUB NIEDERRHEIN','#c9c9c2','#202428'],['SCHLOSS RHEYDT','#2d2d33','#f3d792'],['GRACHT 49 IMMOBILIEN','#0e3a35','#c8f56a'],['LIMITEN APOTHEKE','#1e7a3c','#ffffff']];
 return arenaCanvas(2048,64,(k,w,h)=>{let x=0;ads.forEach(([s,bg,fg])=>{let wd=w/ads.length;k.fillStyle=bg;k.fillRect(x,0,wd,h);k.fillStyle=fg;k.font='900 38px Arial';k.textAlign='center';k.fillText(s,x+wd/2,46,wd-16);x+=wd})})
}
function netTex(){
 return arenaCanvas(128,128,(k,w,h)=>{k.clearRect(0,0,w,h);k.strokeStyle='#f4f4ef';k.lineWidth=3;
 for(let i=0;i<=w;i+=16){k.beginPath();k.moveTo(i,0);k.lineTo(i,h);k.stroke();k.beginPath();k.moveTo(0,i);k.lineTo(w,i);k.stroke()}})
}
function buildArena(){
 if(arena)return arena;
 arena=new T.Group();scene.add(arena);arena.position.set(AX,0,AZ);arena.visible=false;
 let g=obj(arena),white8=new T.MeshStandardMaterial({color:0xf8f8f2,roughness:.6});
 // Rasen innerhalb der Bahn, gemähte Streifen in Längsrichtung
 let grass=new T.MeshStandardMaterial({map:grassTex(),roughness:.92});
 {let ring=ovalPath(TR,'ENWS',20),v=[0,.012,0],uv=[0,0],idx=[];
 ring.forEach(([x,z],i)=>{v.push(x,.012,z);uv.push(x/17.5,z/17.5);if(i)idx.push(0,i,i+1)});
 let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 let q=mesh(arena,geo,0,0,0,grass);q.castShadow=false}
 // Linien nach Regelwerk
 let L=(x,z,w,d)=>{let q=mesh(g,cube,x,.02,z,white8);q.scale.set(w,.012,d);q.castShadow=false};
 for(let s of [-1,1]){
 L(s*HW,0,.12,2*HL);L(0,s*HL,2*HW,.12);
 L(0,s*(HL-16.5),40.32,.12);for(let d of [-1,1])L(d*20.16,s*(HL-8.25),.12,16.5);
 L(0,s*(HL-5.5),18.32,.12);for(let d of [-1,1])L(d*9.16,s*(HL-2.75),.12,5.5);
 let spot=mesh(g,new T.CircleGeometry(.11,12),0,.027,s*(HL-11),white8);spot.rotation.x=-PI/2;
 let arc=mesh(g,new T.RingGeometry(9.09,9.15,40,1,(s>0?PI/2:-PI/2)-.927,1.854),0,.026,s*(HL-11),white8);arc.rotation.x=-PI/2;
 for(let d of [-1,1]){let c=mesh(g,new T.RingGeometry(.94,1.06,10,1,0,PI/2),d*HW,.026,s*HL,white8);c.rotation.x=-PI/2;c.rotation.z=s>0?(d>0?PI/2:0):(d>0?PI:-PI/2)}}
 L(0,0,2*HW,.12);
 let cc=mesh(g,new T.RingGeometry(9.09,9.15,64),0,.026,0,white8);cc.rotation.x=-PI/2;
 let kick=mesh(g,new T.CircleGeometry(.11,12),0,.027,0,white8);kick.rotation.x=-PI/2;
 // Tore mit Netz
 let net=new T.MeshBasicMaterial({map:netTex(),transparent:true,alphaTest:.35,side:T.DoubleSide,color:0xf2f2ea});net.map.repeat.set(6,3);
 for(let s of [-1,1]){
 let o=obj(arena,0,0,s*HL);
 for(let d of [-1,1])pole(o,d*GOALW,GOALH/2,0,.06,GOALH,0xffffff);
 beam(o,[-GOALW-.06,GOALH,0],[GOALW+.06,GOALH,0],.06,0xffffff);
 for(let d of [-1,1]){beam(o,[d*GOALW,GOALH,0],[d*GOALW,GOALH-.2,s*1.0],.025,0xd8d8d0);beam(o,[d*GOALW,GOALH-.2,s*1.0],[d*GOALW,0,s*2.0],.025,0xd8d8d0)}
 beam(o,[-GOALW,0,s*2],[GOALW,0,s*2],.025,0xd8d8d0);
 let back=mesh(o,quadGeo([[-GOALW,0,s*2],[GOALW,0,s*2],[GOALW,GOALH-.2,s*1],[-GOALW,GOALH-.2,s*1]]),0,0,0,net);
 let top=mesh(o,quadGeo([[-GOALW,GOALH,0],[GOALW,GOALH,0],[GOALW,GOALH-.2,s*1],[-GOALW,GOALH-.2,s*1]],[0,0,1,0,1,.15,0,.15]),0,0,0,net);
 for(let d of [-1,1])mesh(o,quadGeo([[d*GOALW,0,0],[d*GOALW,0,s*2],[d*GOALW,GOALH-.2,s*1],[d*GOALW,GOALH,0]],[0,0,.3,0,.3,1,0,1]),0,0,0,net);
 for(let q of [back,top])q.castShadow=false;
 o.remove(back);batch(o);o.add(back);arenaNets.push({o,back,s,bulge:0})}
 // Eckfahnen
 for(let s of [-1,1])for(let d of [-1,1]){pole(g,d*HW,.75,s*HL,.02,1.5,0xf5f5f0);box(g,d*HW+d*.18,1.36,s*HL,.36,.26,.01,0xffd23c)}
 // 400-m-Bahn mit acht Bahnen, Bahnlinien, Innen- und Außenkante
 let track=new T.MeshStandardMaterial({map:trackTex(),roughness:.86});
 ribbon(arena,'ENWS',TR,.008,TR+LANES*1.22+.4,.008,track,20,4);
 for(let k=0;k<=LANES;k++)ribbon(arena,'ENWS',TR+k*1.22-.025,.013,TR+k*1.22+.025,.013,white8,20);
 ribbon(arena,'ENWS',TR-.15,.06,TR,.06,mat(0xd9d7cf),20);
 for(let k=0;k<LANES;k++){L(TR+.6+k*1.22,-12,1.1,.05)}
 // Weitsprunggrube in der Nordkurve
 box(g,0,.01,-(HL+9),3,.03,9,0xd8c08a,'wall');box(g,0,.012,-(HL+2.6),1.2,.02,4,0xb8b0a0);
 // Umlauf, Zaun und Werbebanden
 ribbon(arena,'ENWS',TR+LANES*1.22+.4,.01,TR+LANES*1.22+3,.01,mat(0x9b9a94,'wall'),20,3);
 let fenceTex=arenaCanvas(128,64,(k,w,h)=>{k.clearRect(0,0,w,h);k.strokeStyle='#cfd5d6';k.lineWidth=2;for(let x=0;x<w;x+=8){k.beginPath();k.moveTo(x,0);k.lineTo(x+16,h);k.stroke();k.beginPath();k.moveTo(x+16,0);k.lineTo(x,h);k.stroke()}k.fillStyle='#9aa3a5';k.fillRect(0,0,w,5);k.fillRect(0,h-5,w,5)});
 let fence=new T.MeshBasicMaterial({map:fenceTex,transparent:true,alphaTest:.4,side:T.DoubleSide});
 let fr=TR+LANES*1.22+3;
 {let p=ovalPath(fr,'SEN',14),v=[],uv=[],idx=[],len=0;p.forEach(([x,z],i)=>{if(i)len+=Math.hypot(x-p[i-1][0],z-p[i-1][1]);v.push(x,0,z,x,1.15,z);uv.push(len/2.2,0,len/2.2,1);if(i){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
 let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh(arena,geo,0,0,0,fence).castShadow=false}
 let ads=new T.MeshBasicMaterial({map:adTex()});ads.map.repeat.set(1,1);
 let board=(x,z,len,rot)=>{let q=mesh(g,new T.BoxGeometry(len,.9,.08),x,.45,z,ads);q.rotation.y=rot;let uv=q.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*len/64)};
 for(let s of [-1,1]){board(s*(HW+2.2),0,96,PI/2);board(0,s*(HL+4),40,0)}
 // Trainerbänke vor der Haupttribüne
 for(let s of [-1,1]){let o=obj(g,-(HW+3.6),0,s*9);box(o,0,1.05,0,1.6,.08,6,0x2c3a40,'metal');box(o,.7,.55,0,.05,1.1,6,0x9fc8d2);box(o,-.75,1,0,.08,2,6,0x2c3a40,'metal');box(o,-.2,.45,0,.6,.45,5.6,0x13704f);for(let e of [-1,1])box(o,0,1,e*3,1.6,2,.06,0x9fc8d2)}
 // Haupttribüne West: 14 Sitzreihen, Dach, Rückwand, Zugang zum Spielertunnel
 let st=obj(arena,-(TR+LANES*1.22+3.2),0,0),rows=14,depth=.82,rise=.44,len=92;
 let seats=new T.MeshStandardMaterial({map:seatTex(),roughness:.7});seats.map.repeat.set(len/4,1);
 box(st,-.3,.65,0,.6,1.3,len,0xc6c3b8,'wall');
 for(let i=0;i<rows;i++){let x=-.6-depth*(i+.5),y=1.1+rise*i;box(st,x,y/2,0,depth,y,len,0xa4a19a,'wall');
 let s=mesh(st,new T.BoxGeometry(.5,.42,len),x+.08,y+.21,0,seats);s.castShadow=false;let uv=s.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*len/4)}
 let back=-.6-depth*rows-.3,topY=1.1+rise*rows;
 box(st,back,6.4,0,.6,12.8,len+1,0xb9b6ad,'wall');
 for(let e of [-1,1]){let o=box(st,(back-.6)/2,topY/2+.4,e*(len/2+.25),-back+.2,topY+.8,.5,0xb9b6ad,'wall')}
 for(let z=-len/2;z<=len/2+.1;z+=11.5){pole(st,back+.3,6.4,z,.22,12.8,0x50595c,'metal');beam(st,[back+.3,12.6,z],[0,11.6,z],.16,0x50595c,'metal')}
 let roofM=box(st,back/2+.2,12.3,0,-back+1.2,.32,len+3,0x7b8487,'steel');roofM.rotation.z=-.06;
 box(st,.62,11.62,0,.12,2.6,len+2,0x0f3a2f);
 let ft=arenaCanvas(2048,96,()=>{});ft.wrapS=ft.wrapT=T.ClampToEdgeWrapping;arenaFascia=mesh(st,new T.PlaneGeometry(56,2.62),.7,11.62,0,new T.MeshBasicMaterial({map:ft,toneMapped:false}));arenaFascia.rotation.y=PI/2;arenaFascia.castShadow=false;
 box(st,-.5,1.2,0,1.4,2.4,4.2,0x1b2226);box(st,.25,2.5,0,1.6,.14,5.2,0x50595c,'metal');
 for(let e of [-1,1])box(st,-.2,1.4,e*2.2,.9,.05,.05,0xd8d8d0);
 box(st,back+2.2,topY+1.6,0,2.4,2.2,9,0x2a3438);box(st,back+3.42,topY+1.7,0,.05,1.1,8.4,0x95c0cf,'lit');
 // Stehwälle mit Stufen, Wellenbrechern und Grasböschung (Gegengerade und Kurven)
 let r0=TR+LANES*1.22+3.1,r1=r0+11,top=5.6;
 ribbon(arena,'SEN',r0,0,r0,1.1,mat(0xb3b0a7,'wall'),14,3);
 let steps=new T.MeshStandardMaterial({map:stepTex(),roughness:.95});
 ribbon(arena,'SEN',r0,1.1,r1,top,steps,14,6,3.1);
 ribbon(arena,'SEN',r1,top,r1+2.5,top,mat(0x8c8a84,'wall'),14,3);
 ribbon(arena,'SEN',r1+2.5,top,r1+10.5,-.05,mat(0x5f8a48,'grass'),14,6);
 for(let k=1;k<4;k++){let r=r0+k*2.75,y=1.1+(top-1.1)*k*2.75/11;ribbon(arena,'SEN',r-.03,y+1,r+.03,y+1.06,mat(0x6b7476,'metal'),14);
 for(let [x,z] of ovalPath(r,'SEN',7))pole(g,x,y+.5,z,.03,1,0x6b7476,'metal')}
 // Treppenaufgänge in den Wall
 for(let [x,z,nx,nz] of ovalPath(r0+5.5,'SEN',3)){let q=box(g,x,(top+1.1)/2+.1,z,1.8,.2,11.9,0x9f9c94,'wall');q.rotation.order='YXZ';q.rotation.y=Math.atan2(nx,nz);q.rotation.x=-Math.atan2(top-1.1,11)}
 // Anzeigetafel auf dem Nordwall
 let sb=obj(arena,0,top,-(TS+r1+1.25));
 for(let e of [-1,1])pole(sb,e*4,2.2,0,.18,4.4,0x3f474a,'metal');
 box(sb,0,6.4,0,10.6,4.6,.5,0x111618);
 arenaBoard=arenaCanvas(512,224,()=>{});arenaBoard.userData.k=arenaBoard.userData.canvas.getContext('2d');
 let face=mesh(sb,new T.PlaneGeometry(10,4.2),0,6.4,.26,new T.MeshBasicMaterial({map:arenaBoard,toneMapped:false}));face.castShadow=false;
 scoreBoard(['GRENZLAND','STADION'],[0,0],'');
 // Flutlichtmasten
let lampMat=new T.MeshBasicMaterial({color:0xfff6df,toneMapped:false});arenaLamps=[lampMat];
 let masts=obj(arena);
 for(let s of [-1,1])for(let d of [-1,1]){
 let a=PI*.27,x=d*(r1+4.5)*Math.sin(a),z=s*(TS+(r1+4.5)*Math.cos(a)),o=obj(masts,x,0,z);
 pole(o,0,16,0,.45,32,0x5b6467,'metal');pole(o,0,31.6,0,.62,.6,0x5b6467,'metal');
 let head=obj(o,0,33.2,0);head.rotation.order='YXZ';head.rotation.y=Math.atan2(-x,-z);head.rotation.x=.35;
 box(head,0,0,0,6.4,4.2,.4,0x2c3336,'metal');
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(head,-2.4+i*1.6,-1.3+j*1.3,.23,1.2,1,.08,lampMat)}
 batch(masts);
 // Park: Bäume auf und hinter den Wällen, hinter der Haupttribüne
 let trees=obj(arena),leaf=treeSkin||mat(0x47703c);
 let tree=(x,z,h)=>{pole(trees,x,h*.32,z,.18,h*.64,0x5b4b3b,'wall');for(let k=0;k<3;k++){let q=mesh(trees,new T.PlaneGeometry(h*.9,h*.95),x,h*.62,z,leaf);q.rotation.y=k*PI/3+x}};
 let n=0;for(let [x,z] of ovalPath(r1+6.5,'SEN',9)){if(n++%2===0)tree(x,z,10+(n%5)*1.6);tree(x*1.08+Math.sin(n)*3,z*1.05,12+(n%4)*1.8)}
 for(let z=-50;z<=50;z+=9)tree(back-(TR+LANES*1.22+3.2)-6,z,12+(Math.abs(z)%3)*2);
 // Außenboden für das Spiel (in der Stadt liegt der Park schon im Gelände)
 arenaFloor=mesh(arena,new T.CircleGeometry(320,48),0,-.07,0,mat(0x55784a,'grass'));arenaFloor.rotation.x=-PI/2;arenaFloor.castShadow=false;arenaFloor.visible=false;
 batch(g);batch(trees);batch(st);
 // Kollision in der Stadt: Außenrand von Wall und Tribüne
 let outer=ovalPath(r1+10,'SEN',10).map(([x,z])=>[x+AX,z+AZ]);
 for(let i=1;i<outer.length;i++)lineBlock(...outer[i-1],...outer[i],.3);
 let wx=AX+back-(TR+LANES*1.22+3.2)-.6;lineBlock(wx,AZ-len/2-1,wx,AZ+len/2+1,.4);
 lineBlock(outer[0][0],outer[0][1],wx,AZ+len/2+1,.4);lineBlock(outer.at(-1)[0],outer.at(-1)[1],wx,AZ-len/2-1,.4);
 arenaClub(myClub().name);
 return arena
}
function crowdSeats(){
 // Platzliste: Haupttribüne zuerst, dann Heimkurve (Süd), Gegengerade, Gästeblock (Nord).
 let spots=[],st=-(TR+LANES*1.22+3.2);
 for(let i=0;i<14;i++)for(let z=-42;z<42;z+=7)spots.push({x:st-.6-.82*(i+.5)+.1,y:1.1+.44*i+.42,z:z+3.5,yaw:PI/2,v:i%3,pri:.12+i*.016+Math.abs(z+3.5)*.004});
 let r0=TR+LANES*1.22+3.1;
 for(let k=0;k<7;k++){let r=r0+1+k*1.45,y=1.1+(5.6-1.1)*(r-r0)/11;
 ovalPath(r,'SEN',18).forEach(([x,z,nx,nz],i,arr)=>{if(i%2)return;let south=z>TS*.6,north=z< -TS*.6,east=!south&&!north;
 spots.push({x,y,z,yaw:Math.atan2(-nx,-nz),v:north?3:k%3,pri:south?.22+k*.035:east?(k<3?0:.3)+k*.03+Math.abs(z)*.004:.55+k*.04})})}
 return spots.sort((a,b)=>a.pri-b.pri)
}
function arenaPeople(count,home=0x087659,away=0xb12e27){
 // count: Anzahl Zuschauer; jede Tafel zeigt rund 40 Personen.
 let panels=clamp(Math.round(count/40),0,400);if(panels===arenaCrowdLevel&&arenaFanTex?.userData.home===home&&arenaFanTex?.userData.away===away)return;
 arenaCrowdLevel=panels;for(let o of arenaCrowd)arena.remove(o);arenaCrowd=[];
 arenaFanTex?.dispose();arenaFanTex=fanTexture(home,away);arenaFanTex.userData.home=home;arenaFanTex.userData.away=away;arenaFanTex.wrapS=T.ClampToEdgeWrapping;
 let m=new T.MeshStandardMaterial({map:arenaFanTex,alphaTest:.45,roughness:.9,side:T.DoubleSide});
 let groups=[obj(arena),obj(arena)],spots=crowdSeats();
 for(let i=0;i<Math.min(panels,spots.length);i++){let s=spots[i],geo=new T.PlaneGeometry(7,1.75),uv=geo.attributes.uv;
 let v=s.v/4;for(let k=0;k<uv.count;k++)uv.setY(k,v+uv.getY(k)*.25);
 let q=mesh(groups[i%2],geo,s.x,s.y+.82,s.z,m);q.rotation.y=s.yaw;q.castShadow=false}
 for(let o of groups){batch(o);o.traverse(q=>{if(q.isMesh)q.castShadow=false})}
 arenaCrowd=groups
}
function scoreBoard(names,score,clock){
 let k=arenaBoard?.userData.k;if(!k)return;
 k.fillStyle='#05090a';k.fillRect(0,0,512,224);k.fillStyle='#0c1416';for(let y=0;y<224;y+=4)k.fillRect(0,y,512,1);
 k.font='bold 40px Arial';k.textAlign='center';k.fillStyle='#ffd35c';k.fillText(names[0].slice(0,12),128,62);k.fillText(names[1].slice(0,12),384,62);
 k.font='bold 92px Arial';k.fillStyle='#ff9a2e';k.fillText(score[0]+'',128,160);k.fillText(score[1]+'',384,160);k.fillStyle='#fff';k.fillText(':',256,152);
 k.font='bold 34px Arial';k.fillStyle='#9df0ff';k.fillText(clock,256,206);arenaBoard.needsUpdate=true
}
function arenaClub(name){
 if(!arenaFascia)return;let map=arenaFascia.material.map,a=map.image,b=a.getContext('2d');
 b.fillStyle='#0f3a2f';b.fillRect(0,0,2048,96);b.fillStyle='#cafa63';b.fillRect(0,0,2048,5);b.fillRect(0,91,2048,5);b.font='900 66px Arial';b.textAlign='center';b.fillStyle='#f1f5e6';b.fillText('GRENZLANDSTADION    ·    '+name.toUpperCase(),1024,72,1960);map.needsUpdate=true
}
function arenaShow(){
 if(!arena)return;let pro=mode==='field'&&round?.pro;
 arena.visible=pro||mode==='road'&&!inside&&dist(P.x,P.z,AX,AZ)<430;arenaFloor.visible=!!pro;
 for(let o of arenaCrowd)o.visible=!!pro;
 let on=tod>0||!!pro&&round.lights;if(arenaLamps[0]&&arenaLamps.on!==on){arenaLamps.on=on;arenaLamps[0].color.setHex(on?0xfff6df:0x6d7476)}
 for(let n of arenaNets){n.bulge=Math.max(0,n.bulge-frameDt*1.6);let b=Math.sin(Math.min(1,n.bulge)*PI)*.55;n.back.position.z=n.s*b;n.back.scale.y=1+b*.08}
 if(pro&&arenaCrowd.length){let jump=round.excite>.75?Math.max(0,Math.sin(t*13))*.16*(round.excite-.7)*3:0;arenaCrowd[0].position.y=jump;arenaCrowd[1].position.y=jump*Math.abs(Math.cos(t*6.5))}
}
