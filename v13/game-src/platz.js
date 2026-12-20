// The match is a scaled five-a-side view. Separate scene roots avoid city props on the pitch.
let venue9,stand9,drill9,ref9,goalMesh9=[],target9,markers9=[];
function pitch9(){
 let g=venue9=obj(scene,home.x,0,home.z);g.visible=false;
 let shell=obj(g),arena=stand9=obj(g),academy=drill9=obj(g);
 box(shell,0,-.17,0,164,.31,174,0x617b47,'grass');
 // Independent mowing strips with small-scale blades and worn goal areas.
 let can=document.createElement('canvas');can.width=1024;can.height=1536;let k=can.getContext('2d');
 for(let i=0;i<16;i++){k.fillStyle=i%2?'#438345':'#498d49';k.fillRect(0,i*96,1024,96)}
 for(let i=0;i<106000;i++){k.fillStyle=i%2?'#c2e29829':'#15343435';k.fillRect(1024*rng(),1536*rng(),1+rng()*2,rng()*6+1)}
 for(let y of [83,1453]){let a=k.createRadialGradient(512,y,8,512,y,137);a.addColorStop(0,'#a790586f');a.addColorStop(1,'#ac974a00');k.fillStyle=a;k.fillRect(372,y-140,280,280)}
 let turf=canvasTex(can);box(shell,0,.009,0,34,.04,52,new T.MeshStandardMaterial({map:turf,roughness:.98}));
 let line=(x,z,w,d)=>box(shell,x,.042,z,w,.016,d,0xf5f2e7);
 function ring(x,z,r,a=0,len=2*PI){let q=mesh(shell,new T.RingGeometry(r-.053,r+.053,56,1,a,len),x,.059,z,mat(white));q.rotation.x=-PI/2}
 line(0,0,30,.108);ring(0,0,3.8);pole(shell,0,.052,0,.139,.01,white);
 loop9(arena,20,11,5.1,.02,0xae5a48);
 for(let i=0;i<7;i++)loop9(arena,17.55+i*.82,11,.046,.039,0xf8d9c7);
 for(let s of [-1,1]){
 line(15*s,0,.105,46);line(0,s*23,30,.105);line(0,s*16.5,15,.1);line(0,s*20.55,8.85,.103);
 ring(0,17.5*s,2.7,s>0?.38:PI+.38,PI-.76);
 pole(shell,0,.054,s*17.5,.117,.012,white);
 for(let u of [-1,1]){
 line(u*7.5,s*19.75,.102,6.5);line(u*4.43,s*21.78,.102,2.45);
 pole(shell,u*15,.88,s*23,.035,1.76,white);
 box(shell,u*15+.18,1.54,s*23,.38,.28,.027,0xffcf3c);
 ring(u*15,s*23,.67,(s>0?0:PI)+(s===u?PI/2:0),PI/2);
 pole(shell,u*3.2,1.24,s*23,.073,2.48,white);
 beam(shell,[u*3.2,2.44,s*23],[u*3.2,2.16,s*24.46],.036,white);
 beam(shell,[u*3.2,2.16,s*24.46],[u*3.2,.06,s*24.85],.042,white);
 sportLamps(shell,u*24,s*25,17)}
 box(shell,0,2.44,s*23,6.53,.145,.145,white);
 let netRoot=obj(g,0,0,s*23);goalMesh9.push(netRoot);
 let mesh9=new T.LineBasicMaterial({color:0xe9f1e7,transparent:true,opacity:.61});
 let arr=[];for(let i=-16;i<=16;i++)arr.push(i*.2,2.43,0,i*.2,2.16,1.46*s,i*.2,2.16,1.46*s,i*.2,.04,1.85*s);
 for(let j=0;j<=12;j++){let v=j/12,y=.04+v*2.12,l=s*(1.85-.39*v);arr.push(-3.2,y,l,3.2,y,l);
 for(let side of [-3.2,3.2])arr.push(side,y,l,side,.04+2.39*v,0)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));netRoot.add(new T.LineSegments(geo,mesh9));
 for(let j=-2;j<=2;j++)sign(arena,6.3*j,.55,s*26.32,6.24,.96,j%2?'RHEYDT':'DOPPELPASS',j%2?'#113530':'#c3ee67',j%2?'#f4f3e8':'#173e2c',s>0?PI:0);
 for(let j=0;j<10;j++)box(arena,s*(23.5+j*.87),.18+.47*j,0,1.04,.58,47,0x90938a);
 if(renderer.cpu)fans(arena,s,23.2);
 for(let j=0;j<7;j++)box(arena,0,.17+j*.38,s*(34.25+j*.79),34,.5,.87,0x8c9389);
 for(let j=-3;j<=3;j++)sign(arena,s*16.73,.42,j*6.28,6.17,.77,j%2?'RHEYDT':'JAHNPLATZ',j%2?'#143947':'#fffadf',j%2?'#e1f567':'#172334',-s*PI/2);
 for(let x=-32;x<=32;x+=4){
 let y=8+6*rng(),w=3.92+rng()*3;
 // Tree billboards along the open curves
 let q=mesh(shell,new T.PlaneGeometry(2*w,y),x,y*.5,s*(43+rng()*6),treeSkin);q.rotation.y=s<0?0:PI}
 for(let i=-20;i<=20;i+=5)pole(academy,s*17.4,2.25,i,.056,4.5,0x495159);
 for(let i=1;i<=5;i++)box(academy,s*17.4,.74*i,0,.024,.021,40,0x535f64);
 }
 for(let z=-21;z<=21;z+=7){pole(arena,-30.6,4.2,z,.135,8.4,0x626563);
 beam(arena,[-30.6,6.47,z],[-22,8.25,z],.081,0x484c4e)}
 box(arena,-26.91,8.55,0,11,.34,48,0x657173,'metal').rotation.z=.064;
 sign(arena,-21.39,8.62,0,31,.94,'GRENZLANDSTADION     •     RHEYDT','#213939','#ffffea',PI/2);
 box(academy,0,2.6,-33,33,5.2,7,0xb99786,'brick');box(academy,0,5.23,-33,34,.31,8,0x454947);
 for(let i=-6;i<=6;i++)box(academy,i*2.46,2.25,-29.47,1.59,2.46,.08,0x304550,'metal');
 sign(academy,0,4.38,-29.35,16,1,'CAMPUSPARK   /   RHEYDT','#172f31','#e5f2c8');
 batch(shell);batch(arena);fans11(arena);batch(academy);if(!renderer.cpu)tribuene9(arena);
 for(let i=0;i<5;i++){
 let m=obj(academy);markers9.push(m);
 for(let sign of [-1,1]){
 mesh(m,new T.ConeGeometry(.19,.57,10),sign*1.52,.31,0,mat(0xff6929));
 pole(m,sign*1.52,.24,0,.136,.092,white)}
 let q=mesh(m,new T.RingGeometry(.69,.78,32),0,.072,0,mat(0xe9ff75,'lit'));q.rotation.x=-PI/2
 }
 target9=mesh(academy,new T.RingGeometry(.74,.87,40),0,1,-22.96,mat(0xffdc44,'lit'))
}
function groundView9(){for(let [i,h] of flags11.entries()){h.rotation.z=.31*Math.sin(t*3+i);h.rotation.y=.44*Math.cos(t*4+i)}
 let football=mode==='field'&&!round.tiny;
 venue9.visible=football||mode==='pen';if(venue9.visible)city.visible=false;
 drill9.visible=football&&round.kind==='training';stand9.visible=!drill9.visible;
 for(let [i,m] of goalMesh9.entries())m.scale.z=football&&freeze>0&&round.next!==i?1+.34*Math.exp(-4*(2.15-freeze))*Math.sin(12*(2.15-freeze)):1;
}
function whistle9(long=false){
 if(!ac||!save.sound||!mixOut)return;
 for(let i=0;i<(long?3:1);i++)for(let f of [2990,3135,4190]){
 let a=ac.currentTime+i*.215,d=long&&i===2?.51:.16,n=ac.createOscillator(),g=ac.createGain();
 n.frequency.setValueAtTime(f*.91,a);n.frequency.exponentialRampToValueAtTime(f,a+.035);n.frequency.linearRampToValueAtTime(f*.974,a+d);
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.034,a+.024);g.gain.linearRampToValueAtTime(0,a+d);n.connect(g).connect(mixOut);n.start(a);n.stop(a+d)
 }}
function pitchSound9(){
 let match=mode==='field'&&!round.tiny&&round.kind!=='training';
 let intensity=match?clamp((Math.abs(ball.z-home.z)-9)/14,0,1):0;
 channel('fans',match?.29+intensity*.36:mode==='road'&&delta(P,stadiumGate)<90?.11:0,.97+intensity*.07)
}
function names9(){
 let a=clubNames[save.club||0],b=round.kind==='league'?rivals[saison().played]:round.kind==='derby'?'MG':round.tiny?'Gast':'VfB';
 if(leaguePvP())[a,b]=net.plan.clubs.map(o=>clubNames[o.club]);
 else if(isTeam())a=clubNames[net.plan.club];
 return [a,b]
}

// One instanced draw per body part group. Keep seats and aisles visible between fans.
function tribuene9(root){
 let shape=new T.CylinderGeometry(.9,1,1,6),people=[],heads=[],arms=[];
 const coats=[0x27483d,0x263244,0x171f26,0x1d6b52,0xcacccd,0xeca94a,0x294970,0x954335,0x555956,0xeee9d9],skin=[0xb97954,0xd39871,0x85573f,0xdda682,0x664236];
 function piece(arr,x,y,z,w,h,d,c,rot=0){
  let m=new T.Matrix4().makeRotationZ(rot);m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);arr.push([m,c])}
 for(let s of [-1,1])for(let end of [false,true])for(let r=0;r<(end?7:10);r++)for(let n=-29;n<=29;n++){
  if(Math.abs(n)%15===0||rng()<(end?.5:s>0?.36:.19))continue;
  let u=(n+rng()*.16)*(end?.57:.77),x=end?u:s*(23.5+.87*r),z=end?s*(34.25+.79*r):u,
  y=(end?.42+.38*r:.47+.47*r)+.1*rng(),c=coats[Math.floor(rng()*coats.length)],f=skin[Math.floor(rng()*skin.length)],h=.57+.13*rng();
  piece(people,x,y+.24,z,.18,.48,.18,0x262b35);
  piece(people,x,y+.48+h/2,z,end?.23:.17,h,end?.17:.23,c);
  piece(heads,x,y+.6+h,z,.124,.235,.124,f);
  piece(heads,x,y+.699+h,z,.129,.097,.129,rng()<.21?0x865e43:0x252326);
  if(rng()<.18)for(let k of [-1,1])piece(arms,x+k*.258,y+.51+h,z,.057,.63,.057,c,-k*.55);
 }
 let mat9=new T.MeshLambertMaterial();
 for(let array of [people,heads,arms]){
  let inst=new T.InstancedMesh(shape,mat9,array.length);
  array.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,new T.Color(c))});
  inst.frustumCulled=false;root.add(inst);
 }
}
