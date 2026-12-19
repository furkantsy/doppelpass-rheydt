function cityMarket(){
 const g=obj(town),stone=0xd4c4a5,redStone=0xac634a,slate=0x42494e;
 function face(o,x,y,z,w,h,uv,m=facades[0],rot=0){
 let q=mesh(o,new T.PlaneGeometry(w,h),x,y+h/2,z,m);q.rotation.y=rot;
 let a=q.geometry.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,mix(uv[0],uv[2],a.getX(i)),mix(uv[1],uv[3],a.getY(i)))}
 function wall(o,x,z,w,d,h,col=stone){
 box(o,x,h/2,z,w,h,d,col,'wall');o.updateWorldMatrix(true,false);
 let p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>V(x+u*w/2,0,z+v*d/2).applyMatrix4(o.matrixWorld));
 p.forEach((v,i)=>lineBlock(v.x,v.z,p[(i+1)%4].x,p[(i+1)%4].z))}
 function clock(o,x,y,z,r){
 for(let [dz,f,c] of [[0,1.19,0x885742],[.1,1.08,0xe6d4ad],[.18,1,0x303738]]){let b=mesh(o,new T.CylinderGeometry(r*f,r*f,.17,48),x,y,z+dz,mat(c));b.rotation.x=PI/2}
 for(let i=0;i<12;i++){
 let a=i*PI/6;beam(o,[x+Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,z+.285],[x+Math.sin(a)*r*.9,y+Math.cos(a)*r*.9,z+.285],.043,0xf5dfab)}
 beam(o,[x,y,z+.305],[x+.26*r,y+.55*r,z+.305],.067,0xf5dfab);beam(o,[x,y,z+.306],[x-.58*r,y+.56*r,z+.306],.049,0xf5dfab)}
 function pin(o,x,y,z,r,h){
 let q=mesh(o,new T.ConeGeometry(r,h,8),x,y+h/2,z,mat(slate));q.rotation.y=PI/8;
 pole(o,x,y+h+.32,z,.043,.94,0x644d31);orb(o,x,y+h+.72,z,.119,.119,.119,0xd4a551)}
 const hall=obj(g,37,0,85.6);hall.rotation.y=PI+.058;
 let section=[.366,.504,.996,.997],portal=[.003,.504,.364,.997];
 wall(hall,0,-8,27,15,16.75);wall(hall,4.2,-26,11,23,14);
 wall(hall,.5,-2,13,9,16.85);
 face(hall,.5,0,2.52,13,16.85,portal);
 for(let s of [-1,1]){
 face(hall,9.95*s,0,-.46,7.23,16.75,[.378,.504,.665,.997]);
 face(hall,13.52*s,0,-8,15.1,16.75,section,facades[0],s*PI/2);
 face(hall,.5+6.53*s,0,.98,3.04,16.85,[.38,.504,.48,.997],facades[0],s*PI/2);
 for(let y of [2.78,6.83,11.38,16.4])box(hall,s*9.97,y,-.4,7.45,.16,.4,redStone);
 for(let y of [2.8,6.74,16.4])box(hall,.5,y,2.55,13.34,.19,.3,redStone)}
 roof(hall,0,16.74,-8,28,15.9,8);
 // The curved sandstone scroll gable and tracery above the council chamber
 for(let j=0;j<52;j++){
 let u=j/52,w=12.85-9.08*u+Math.sin(u*PI*6)*.68;
 box(hall,.5,16.86+j*.189,1.95,w,.198,1.06,stone,'wall');
 for(let s of [-1,1])box(hall,.5+s*w/2,16.89+j*.189,2.36,.31,.265,.43,redStone)}
 for(let j=0;j<3;j++){
 box(hall,.5,16.95+j*3.09,2.54,13.33-j*3.15,.22,.52,redStone);
 for(let i=-1;i<=1;i++)face(hall,.5+i*(2.49-j*.72),17.12+j*3.06,2.53,2.04-j*.4,2.69,[.396,.84,.475,.963])}
 for(let j=0;j<3;j++)for(let s of [-1,1])pin(hall,.5+s*(6.55-j*1.63),17+j*3.07,2.1,.29,1.98);
 pin(hall,.5,26.26,2.04,.64,2.3);
 for(let i=0;i<8;i++)box(hall,.5,.108+i*.125,5.84-i*.39,7.21,.223,.43,0x8c8274,'wall');
 box(hall,.5,1.12,3.08,7.25,.25,1.39,slate);
 for(let j of [-3.34,-2.14,2.14,3.34])pole(hall,j+.5,3.36,3.92,.17,4.57,redStone);
 box(hall,.5,5.73,3.27,7.5,.46,2.19,redStone);
 for(let x=-3;x<=4;x+=.32)pole(hall,x,6.33,4.15,.087,.99,stone);
 box(hall,.5,6.87,4.13,7.5,.15,.25,redStone);
 let tx=10.4;wall(hall,tx,-.53,5.71,6.48,28);
 for(let s of [-1,1]){
 let x=tx+s*2.79;
 for(let z of [2.64,-3.69]){box(hall,x,14,z,.37,28,.39,redStone);pin(hall,x,28,z,.55,2.34)}
 face(hall,x+s*.1,0,-.57,6.5,23,section.map((v,i)=>i===2?.589:v),facades[0],s*PI/2)}
 face(hall,tx,0,2.73,5.6,17,[.38,.502,.571,.996]);
 for(let j of [-1,0,1])face(hall,tx+j*1.66,17.4,2.74,1.52,4.43,[.1,.301,.214,.495]);
 for(let y of [3,6.7,11.6,16.9,17.35,22.17,27.56,27.94])box(hall,tx,y,-.5,6.26,.24,7,redStone);
 clock(hall,tx,24.88,2.79,1.95);roof(hall,tx,28,-.48,6.62,7.15,3.54);pin(hall,tx,31,-.5,.36,1.2);
 for(let j=0;j<3;j++){pole(hall,-8-j*1.39,4,2.8,.046,8,white);box(hall,-7.55-j*1.39,5.5,2.8,.88,4.5,.039,[0x2d4376,0xe6e1d7,0xb64c40][j])}
 // Main church on the east edge of the square
 const church=obj(g,47.5,0,3.4);church.rotation.y=-PI/2+.188;
 wall(church,0,-19.5,25,38,19,0xb9ac91);
 for(let j=-2;j<3;j++){
 let x=j*4.75;
 box(church,x,8.94,-38.7,.58,17.92,.74,stone,'wall');
 if(j<2)face(church,x+2.375,4.06,-38.69,3.98,12.7,[.062,.297,.249,.498],facades[0],PI)}
 for(let y of [2.4,17.44,18.42])box(church,0,y,-38.87,25.39,.34,.62,0x9b8a76);roof(church,0,19,-19.5,25.9,39.2,12);
 face(church,0,0,-.46,17.55,19,[.005,.003,.496,.499]);
 for(let j=0;j<28;j++){let w=18-.64*j;box(church,0,19+j*.31,-1,w,.34,1.2,stone,'wall')}
 for(let s of [-1,1]){
 for(let j=0;j<5;j++){
 face(church,s*12.54,3.03,-4.32-j*7.6,7.6,15.48,[.062,.297,.249,.498],facades[0],s*PI/2);
 box(church,s*12.58,8.96,-.7-j*7.6,1,17.97,.83,stone,'wall')}
 let x=s*10.67,h=s<0?34.4:20.9,w=s<0?8.86:5.63;
 wall(church,x,-1,w,w,h,0xc0ad8e);
 for(let y=0;y<18;y+=9)face(church,x,y,-.96+w/2,w,9,[.004,.003,.496,.499]);
 for(let j of [-1,1]){box(church,x+j*w*.48,h/2,w/2-.95,.36,h,.41,stone);pin(church,x+j*w*.45,h,w/2-1.42,.84,3.6)}
 for(let y of [2.15,9.18,18,h-.83,h-.21])box(church,x,y,-1,w+.6,.27,w+.61,0xac9678);
 if(s<0){for(let j of [-1,0,1])face(church,x+j*2.5,18.3,3.48,2.61,8.3,[.069,.294,.243,.499]);
 clock(church,x,30,3.53,2.53);box(church,x,58.4,-1,2.13,.14,.15,slate)}
 pin(church,x,h,-1,w*.694,s<0?23.6:9.25)}
 for(let i=0;i<6;i++)box(church,0,i*.104,5.62-i*.46,28,.21,.47,0x9b958c,'wall');
 // Dappled granite pavers, brass disc fountain and the raised terrace
 let a=document.createElement('canvas');a.width=a.height=1024;let ctx=a.getContext('2d');ctx.fillStyle='#766e68';ctx.fillRect(0,0,1024,1024);
 for(let j=0;j<32;j++)for(let k=-1;k<16;k++){
 let f=148+Math.floor(rng()*29);ctx.fillStyle='rgb('+(f+5)+','+(f+2)+','+(f-3)+')';ctx.fillRect(k*64+j%2*32,j*32,63,31)}
 for(let i=0;i<75000;i++){ctx.fillStyle=i%2?'#55534c2d':'#fff9e536';ctx.fillRect(rng()*1024,rng()*1024,1.42,1.4)}
 let granite=canvasTex(a);
 deck([[-24,-12],[44,-12],[43,24],[56,26],[56,69],[-9,70]],.017,new T.MeshStandardMaterial({map:granite,bumpMap:granite,bumpScale:.061,roughness:.65}),8.2);
 let brass=0xb08a4d;
 for(let [r,y,col] of [[5,.035,0x87744f],[4.94,.057,brass],[4.74,.083,0x898265],[4.45,.091,0x6a7670]]){
 let p=mesh(g,new T.CylinderGeometry(r,r,.028,80),34,y,58.7,mat(col,'metal'));p.castShadow=false}
 for(let i=0;i<23;i++){
 let a=i*PI*2/23,x=34+Math.sin(a)*3.94,z=58.7+Math.cos(a)*3.94;
 pole(g,x,.111,z,.105,.04,brass);let h=.14+.36*Math.sin(a*4)**2;
 grip(g,[x,.14,z],[x,h+.18,z],.05,.011,0xb3cad0,'metal')}
 for(let s=0;s<5;s++){
 let z=8+s*7.04,x=-13+(z-8)*.24;
 for(let i=0;i<5;i++)box(g,x,.49,z+i*.145,4.2,.113,.126,0x826248,'wall').rotation.y=.24;
 for(let j of [-1,1])box(g,x+j*1.74,.26,z+.32-j*.41,.16,.51,.73,ink);lineBlock(x-2,z+.8,x+2,z-.18,.35)}
 for(let [x,z] of [[-12,-11],[44,-25],[85,-33],[99,-33],[54,41],[4,64],[-10,29],[51,70]]){
 pole(g,x,4.58,z,.093,9.17,0x3e4747);
 pole(g,x,9.09,z,.43,.19,0x3e4747);pole(g,x,8.95,z,.308,.081,0xffe7c7,'lit')}
 for(let [x,z,text] of [[-11,-12,'Brucknerallee'],[44,-25,'Hauptstraße'],[98,-37,'Limitenstraße'],[-16,64,'Marktstraße'],[55,30,'Markt']]){
 pole(g,x,1.7,z,.055,3.45,0x6f7777);for(let r of [0,PI])sign(g,x,3.08,z,3.56,.54,text,'#194073','#f3f5f5',r)}
 sign(g,-9.86,2.7,.1,4.37,.68,'KIOSK AM MARKT','#23332e','#fff4d8',PI/2);
 box(g,-9.68,1.29,.1,.76,2.42,4.71,0x243533);
 face(g,-9.26,.34,.1,4.55,1.89,[.51,.01,.974,.128],facades[0],PI/2);
 box(g,-9.33,2.51,.1,1.62,.17,5.12,0x284539);
 lineBlock(-9.24,-2.21,-9.24,2.4);
 batch(g);
 // Group tree canopies into small districts to allow frustum culling.
 let woods=new Map();
 for(let [x,z] of osm.trees){
 let key=Math.floor(x/80)*1000+Math.floor(z/80);if(!woods.has(key))woods.set(key,obj(town));
 let o=woods.get(key),h=3.3+rng()*2.2;
 pole(o,x,h*.5,z,.174,h,0x5b4b3b,'wall');lineBlock(x-.09,z,x+.09,z,.148);
 for(let j=0;j<4;j++){let v=facades[2];v.alphaTest=.5;v.bumpMap=null;v.color.setHex(0xc0ccd6);
 let q=mesh(o,new T.PlaneGeometry(h*1.72,h*1.92),x,h*.96,z,v);q.rotation.y=j*PI*.5+x*.154}
 }
 for(let o of woods.values())batch(o)}
