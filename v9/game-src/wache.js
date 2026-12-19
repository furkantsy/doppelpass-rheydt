save.vault??=0;save.stored??=[];save.security??=0;
let transfer=null,cellPulse=0,heat=0,heatAt=-10;
const inCell=()=>inside?.cell,trait=()=>save.security>=2?'Alarm + Panzertür':save.security?'Panzertür':'Einfaches Schloss';
function safeMenu(){
 function moveCash(v){let n=v>0?Math.min(save.money,v):-Math.min(save.vault,-v);save.vault+=n;save.money-=n;persist();safeMenu()}
 let fee=[220,460][save.security];
 let opts=[100,1e9,-100,-1e9].map((v,i)=>btn(['100 € einzahlen','Alles einzahlen','100 € abheben','Alles abheben'][i],()=>moveCash(v))).join('');
 if(fee)opts+=btn((save.security?'Alarm':'Panzertür')+' · '+fee+' €',()=>{if(save.money<fee)return msg('Zu wenig Bargeld');save.money-=fee;save.security++;persist();safeMenu()});
 tip('Tresor','Sicher bei Festnahme. Bei einem vereinbarten Raid riskierst du bis zu '+[25,15,8][save.security]+' % (max. 500 €) und eine gelagerte Waffe. '+trait()+'.','<div class="sheet">'+opts+btn('Zurück',close,'main')+'</div>',save.money+' € bei dir   /   '+save.vault+' € im Tresor')
}
function arrestCheck(){
 if(inside||transfer||mode!=='road'||inHub()&&net.plan.kind!=='free'||!P.arrest)return false;
 let officer=units.filter(o=>o.active&&o.vehicle?.on).sort((a,b)=>delta(a,P)-delta(b,P))[0];
 if(!officer){P.arrest=false;P.hp=1;return false}
 arrest(officer);return true
}
function arrest(o){
 let v=o.vehicle,from={x:P.x,z:P.z},lost=save.kit.slice();
 save.lost=save.money+' €   /   '+lost.length+' Waffen';save.owned=save.owned.filter(k=>!lost.some(i=>k==='gun'+i));
 save.confiscated=[...new Set([...(save.confiscated||[]),...lost])];save.money=0;save.baton=false;save.kit=[];save.sentence=300;persist();
 let door=freeDoor(v)||pt(v.x,v.z),walk=routeTo(P,door,.34,true);walk.push(door);
 if(P.drive)P.drive.speed=0;
 P.drive=null;P.seat=false;P.arrest=false;P.hp=100;side=null;visit=true;footJob=null;waiting8=null;training8=null;stageTime=0;
 for(let a of cars)if(a.chasing&&a!==v){a.chasing=false;a.link=null}
 patrolReset();alert=police=heat=0;v.link=null;v.on=true;v.chasing=true;v.speed=0;
 let route=roadPlan(v,station8,true).map(a=>pt(a.x,a.z));
 if(!route.length)route=[station8];
 if(delta(route.at(-1),station8)>1&&sight(route.at(-1),station8))route.push(station8);
 objective={...station8,label:"Wache am Hbf"};navAt=-1;
 transfer={id:sessionId(),hp:100,car:v,officer:o,route,from,walk,boarding:true,wait:2.1,age:0,turn:0,hit:-10,seq:0};
 close();msg('Festgenommen · '+save.lost+' eingezogen',2200);effect('door',.45)
}
function rescueHit(v){
 let n=net,van=n?.peer?.van;if(!van||!n.remote||Math.abs(v.speed)<6||t-(n.lastRam??-10)<1.24)return;
 n.lastRam=t;
 n.ram={id:van.id,seq:(n.ram?.seq||0)+1,speed:Math.abs(v.speed),x:v.x,z:v.z};
 msg('Treffer am Transporter',950)
}
function receiveRam(b){
 let a=transfer,h=b.ram;
 if(!a||a.boarding||h.id!==a.id||!(h.seq>a.seq)||b.ride==null||b.seat||!(h.speed>=6)||!(delta(h,a.car)<12)||!(delta(h,b.p)<14)||t-a.hit<1.12)return;
 a.seq=h.seq;a.hit=t;a.hp-=clamp(h.speed*3.4,32,70);a.wait=2.4;collideSound(12);
 if(a.hp>0)return msg('Transport gestoppt · Noch '+Math.ceil(a.hp)+' %',1700);
 let q=freeDoor(a.car)||a.from;a.car.chasing=false;a.car.hp=0;a.car.speed=0;
 Object.assign(P,q,{drive:null,hp:100,seat:false});transfer=null;objective=null;save.sentence=0;persist();exitGrace=5;wanted(3);close();msg('Befreit · Schüttelt die Streifen ab!',3200)
}
function transport(dt){
 let a=transfer,v=a.car;
 a.age+=dt;
 if(a.boarding){
  while(a.walk.length&&delta(P,a.walk[0])<.36)a.walk.shift();
  if(a.walk.length){
   stepTo(P,a.walk[0].x,a.walk[0].z,dt*2.85);P.motion=1;
   pose(a.officer,P.x-.65*Math.sin(P.yaw),P.z+.65*Math.cos(P.yaw),P.yaw,1);
   showCars();roadCamera();return}
  a.boarding=false;P.drive=v;effect('door',1)
 }
 a.wait=Math.max(0,a.wait-dt);
 while(a.route.length&&delta(v,a.route[0])<.68)a.route.shift();
 if(!a.route.length&&a.age>7){if(net)finishOnline('Wache erreicht',false,null,true);enterCell();return}
 let target=a.route[0],distance=target?delta(v,target):0,turn=target?wrap(ang(v,target)-v.yaw):0;
 v.yaw+=hold(turn,dt*2.46);
 let desired=a.wait||!target?0:Math.min(11.9,3+delta(v,station8)*.31)*clamp(1-Math.abs(turn)*.66,0,1);
 v.speed+=clamp(desired-v.speed,-dt*12,dt*4);
 if(target&&!a.wait)stepTo(v,target.x,target.z,Math.min(distance,v.speed*dt));
 Object.assign(P,{x:v.x,z:v.z,yaw:v.yaw});
 for(let b of cars)if(b.on&&b.moving&&b!==v&&(!inHub()||net.host))trafficRoute(b,dt);
 showCars();let yaw=v.yaw+a.turn;
 let dist8=7;while(dist8>1&&streetBlocked(v.x-Math.sin(yaw)*dist8,v.z+Math.cos(yaw)*dist8,.2))dist8-=.5;
 look(v.x-Math.sin(yaw)*dist8,3.8,v.z+Math.cos(yaw)*dist8,v.x+Math.sin(v.yaw)*2,1.08,v.z-Math.cos(v.yaw)*2,65)
}
function transportHud(L){
 radar(L);let a=transfer;
 rect(W/2-53*L,3*L,L*106,L*9,'#061619df');
 txt(a.boarding?'FESTNAHME    /    ZUM STREIFENWAGEN':'RHEYDT HBF   ·   '+Math.round(delta(a.car,station8))+' M    /    '+Math.ceil(a.hp)+' %',W/2,L*7.5,4.6*L,lime);
 txt(inHub()?'Dein Mitspieler kann den Streifenwagen rammen':'Polizeitransport   ·   Wischen zum Umsehen',W/2,H-7*L,4.3*L)
}
function cellScene(){
 let room=new T.Scene(),g=obj(room),limits=[],B=(...a)=>box(g,...a);
 room.background=new T.Color(0x9abcca);
 function wall(x,z,w,d,h=3.5,col=0x9b9e9a){B(x,h/2,z,w,h,d,col,'plaster');limits.push({x,z,w:w*.5+.32,d:d*.5+.32})}
 B(0,-.12,-6,20,.24,24,0xa6a7a5,'wall');B(0,.01,-10,19.5,.04,13,0x787f7e,'road');
 for(let s of [-1,1]){
 wall(s*10,-6,.3,24,5.1);wall(s*5,1.4,.28,8.9);wall(s*7.4,-3,5.15,.42,4.1);
 for(let i=0;i<8;i++){B(9.81*s,4,-4.5-1.6*i,.14,1.08,.88,0x344257);for(let n=0;n<3;n++)B(9.71*s,4,-4.74-1.6*i+n*.26,.08,1.1,.04,0x1d3037)}
 }
 wall(0,6,20,.4);wall(-1.85,-18,16.3,.4,5.1);wall(9.45,-18,1.3,.4,5.1);
 B(7.53,1.6,-18.3,2.52,3.2,.11,0x213f39);sign(g,7.53,2.34,-18.2,2.18,.48,'AUSGANG','#155a40');
 B(0,3.6,1.5,10,.23,9,0xc0c6c6);B(0,3.43,1,3.1,.12,.43,0xf4fffe,'lit');
 for(let f of [-1,1]){
 for(let i=1.15;i<5;i+=.21)pole(g,i*f,1.73,-3,.039,3.46,0x2d3940);
 for(let h of [.31,1.65,3.16])B(f*3.06,h,-3,3.98,.088,.09,0x2c363c);
 limits.push({x:3.1*f,z:-3,w:2.31,d:.42})}
 pole(g,-7,.088,-8,.81,.07,0xffcb49,"lit");sign(g,0,3,-2.91,2.16,.52,'HOF   03','#1c3240');
 wall(-3.9,3.83,1.6,3,.6,0x42716d);B(-3.9,.76,4.78,1.26,.28,.7,0xf1eddd);
 wall(3.83,.15,1.81,1.42,.85,0xb18a5c);for(let j=0;j<4;j++)B(3.87,.91+.074*j,.2,.77,.07,.63,0xe1e7de);
 sign(g,0,2.1,5.75,3.1,.51,'ZELLE   03','#273e55','#f4f3ea',PI);
 for(let [x,z] of [[-2,-7],[3.6,-11],[.2,-14.5],[-6,-12.5]]){
 wall(x,z,3.34,1.2,1.85,0x5c7069);B(x,1.86,z,3.46,.11,1.29,0x374343)}
 for(let j=0;j<3;j++)B(0,.043,-10+j*.45,18,.02,.055,0xd7bd63);
 let bench=obj(g,-2.56,0,.03);
 box(bench,0,.58,0,.65,.16,2.22,0x213141);
 for(let f of [-1,1]){box(bench,.71*f,.78,-.63,.085,1.56,.11,0x2d3539);box(bench,0,.27,.68*f,.09,.55,.09,0x333333)}
 limits.push({x:-2.56,z:.03,w:1.04,d:1.35});
 let bar=obj(room,-2.56,1.53,-.63);
 pole(bar,0,0,0,.039,2.56,0xd0d5d9,'metal').rotation.z=PI/2;
 for(let f of [-1,1])pole(bar,f*1.04,0,0,.28,.18,0x172125).rotation.z=PI/2;
 let lift=person(0x234763),guards=[];
 function actor8(p){humans.splice(humans.indexOf(p),1);room.add(p.root);return p}
 actor8(lift);lift.root.rotation.x=-PI/2;lift.root.position.set(-2.56,.69,.52);lift.root.visible=false;
 for(let j=0;j<2;j++){
 let p=actor8(person(0x243b52));uniform(p);p.actions[1].play();
 let cone=mesh(room,new T.CircleGeometry(7.1,26,-.52,1.04),0,.058,0,new T.MeshBasicMaterial({color:0xffae51,opacity:.23,transparent:true,side:T.DoubleSide,depthWrite:false}));
 cone.rotation.order='YXZ';cone.rotation.x=-PI/2;p.cone=cone;guards.push(p)}
 room.add(new T.HemisphereLight(0xfffcf4,0x9ca5ab,1.93));let light=new T.PointLight(0xe4f6ff,25,11);light.position.set(0,3.2,1.4);room.add(light);
 batch(g);return {room,cell:true,limits,points:[],door:{label:'Zelle 03'},bar,lift,guards}
}
function enterCell(){
 transfer=null;mode='road';visit=true;active=true;side=null;P.drive=null;inside=interiors.cell??=cellScene();cellReset();cellPulse=0;close();effect('door',1,.67)
}
function cellReset(){
 Object.assign(P,{x:0,z:3.79,yaw:0,pit:-.09,arrest:false});Object.assign(inside,{press:false,rep:0,height:1,fatigue:0,seen:0,parcel:false});
 inside.bar.position.y=1.53;inside.lift.root.visible=false
}
function jailHud(L){
 let a=inside,n=Math.ceil(save.sentence);
 rect(3*L,3*L,52*L,9*L,'#0b1720df');txt('ZELLE 03   /   '+Math.floor(n/60)+' : '+String(n%60).padStart(2,'0'),29*L,L*7.5,4.5*L);
 if(a.press){
 txt('BANKDRÜCKEN   '+a.rep+' / 6',W/2,H*.13,5*L,lime);
 txt('Loslassen zum Senken · Halten zum Drücken',W/2,H*.89,3.7*L);
 return}
 if(P.z>-3){pin8(pt(-2.56,0),1.93,'BANKDRÜCKEN');pin8(pt(3.6,.15),1.63,'ARBEIT');pin8(pt(0,-3),2.33,'ZUM HOF')}
 else {pin8(pt(7.58,-17.8),2.96,'FLUCHT');if(a.parcel)pin8(pt(-7,-8),1.1,'ABGABE')}
 if(a.seen>0){rect(W/2-24*L,16*L,L*48,L*2,'#304047');rect(W/2-24*L,16*L,L*48*a.seen,L*2,'#ff6944')}
 txt(a.parcel?'Bring die Wäsche zum gelben Punkt im Hof':P.z< -3?'Meide das Blickfeld der Wachen · Flucht rechts hinten':'Geh zur Hantelbank, zum Tisch oder durch das Gittertor',W*.5,H*.91,3.7*L)
}
function jailAction(){
 let a=inside;
 if(a.press)return 'Drücken';
 if(dist(P.x,P.z,-2.56,0)<2.13)return 'Bank';
 if(!a.parcel&&dist(P.x,P.z,3.8,.15)<2.08)return 'Wäsche';
 return ''
}
function cellUse(){
 let a=inside;
 if(jailAction()==='Bank'){a.press=true;a.lift.root.visible=true;a.rep=0;a.height=1;a.ready=false;controls()}
 else if(jailAction()==='Wäsche'){a.parcel=true;msg('Bring die Wäsche zum gelben Punkt im Hof')}
}
function cellTick(dt){
 if(document.hidden)return;
 save.sentence=Math.max(0,save.sentence-dt);if(t>cellPulse){persist();cellPulse=t+1}
 if(!save.sentence)return releaseCell(false);
 let a=inside;
 if(a.press){
 a.height=clamp(a.height+(down.use?1.14:-.98)*dt,0,1);a.bar.position.y=1.01+.52*a.height;
 for(let f of ['L','R']){
 let arm=a.lift.body.getObjectByName('Arm'+f),el=a.lift.body.getObjectByName('Elbow'+f);
 arm.rotation.x=-.64-.94*a.height;el.rotation.x=-1.98*(1-a.height)}
 if(a.height<.06)a.ready=true;
 if(a.ready&&a.height>.96){a.ready=false;a.rep++;sound(420,.09);if(a.rep>=6){grant(0,15);a.press=false;a.lift.root.visible=false;controls();msg('Satz geschafft · 15 XP')}}
 return}
 if(a.parcel&&dist(P.x,P.z,-7,-8)<1.37){a.parcel=false;grant(20,0);msg('Wäsche abgegeben · 20 €')}
 let seen=false;
 for(let [i,o] of a.guards.entries()){
 let f=t*.39+i*2.52,x=7.65*Math.sin(f),z=-5.4-i*7.26,yaw=Math.cos(f)>0?PI/2:-PI/2;
 o.root.position.set(x,.04,z);o.root.rotation.y=PI-yaw;o.mix.update(dt);
 o.cone.position.set(x,.075,z);o.cone.rotation.y=yaw>0?0:PI;
 if(P.z>=-4||dist(P.x,P.z,x,z)>7.1||Math.abs(wrap(ang({x,z},P)-yaw))>.52)continue;
 let hidden=false;for(let j=1;j<24;j++)if(!cellFree(mix(x,P.x,j/24),mix(z,P.z,j/24),.32)){hidden=true;break}
 if(!hidden)seen=true
 }
 a.seen=clamp(a.seen+dt*(seen?1.28:-.85),0,1);
 if(a.seen===1){save.sentence+=45;persist();cellReset();controls();msg('Erwischt · 45 s mehr Haft');return}
 if(P.z< -17.04&&P.x>6.58&&P.x<8.63)releaseCell(true)
}
function cellFree(x,z,cut=0){
 return Math.abs(x)<9.53&&z<5.5&&z> -17.83&&(z< -3.1||Math.abs(x)<4.56)&&!inside.limits.some(q=>Math.abs(x-q.x)<q.w-cut&&Math.abs(z-q.z)<q.d-cut)
}
function releaseCell(escape){
 inside=null;save.sentence=0;persist();quickMarket(5);
 if(escape){wanted(3);wanted(3)}msg(escape?'Ausgebrochen · Polizei alarmiert':'Entlassen · Rheydt Hbf')
}

