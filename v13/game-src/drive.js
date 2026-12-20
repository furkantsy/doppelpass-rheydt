let cars=[],people=[],hero,targets=[],rideTime=0,damageBlink=0,runClock=0,thiefTimer=0,beacon,beams=[],exitGrace=0;
function makeCars(){
hero=person(0x1e252c);streetWear(hero,0x29323a);clothDetails(hero);handProp(hero,true);for(let i=0;i<5;i++){let p=person(0x1c3041);uniform(p);handProp(p,true);units.push(p)}
for(let i=0;i<15;i++){
let root=i===0?mainVehicle():auto([0x33515b,0x821f18,0xcdc6bd,0x404656,0x326b6e,0x96602a,0x152836,0x1f292a,0x711f2b,0x243849,0xcbced1,0xd7d8d8,0xcacdd2,0xd7d8d8,0xbec5ce][i]);
if(i>=10)patrolCar(root);let lamp=i>=8?box(root,0,1.51,0,1.21,.108,.29,0x3064ff,'lit'):null;cars.push({root,lamp,i,available:true})}
for(let j of [-1,1]){let b=new T.SpotLight(0xffe6c6,91,25,.43,.65,1.41);scene.add(b,b.target);beams.push(b)}
for(let i=0;i<9;i++){let p=person(pick([0x6a3645,0x30414d,0x8e7158,0x6b794c,0x614462]));p.x=[-24.65,5.62,24.52,35.42][i%4];p.z=-76+i*12;p.dv=i%2?1:-1;streetWear(p,p.look.get('m'+0x087659).color.getHex());handProp(p,false);people.push(p)}
buddy=person(0x134e92);streetWear(buddy,0x23466a);remotePatrol=auto(0xcacdd2);patrolCar(remotePatrol);box(remotePatrol,0,1.5,0,1.1,.1,.3,0x427bff,'lit');remotePatrol.visible=false;
beacon=mesh(scene,new T.RingGeometry(2.94,3.126,60),0,.087,0,mat(0xe4fd78,'lit'));beacon.rotation.x=-PI/2;beacon.castShadow=false}
function initRoad(){streetReset();waiting8=null;training8=null;heat=0;heatAt=-10;transfer=null;inside=null;silence();footJob=null;footTime=0;
cars.forEach((v,i)=>{if(v.spot){Object.assign(v,v.spot,{on:true,tag:'parked',chasing:false,moving:false,own:false,hp:100,speed:0,dx:0,dz:0});v.root.visible=false;return}let [x,z,yaw]=[[-30,52.2,0],[-27,14,0],[4,-23,PI],[30,42,PI],[32,-68,PI],[-33,-47,0],[2,52,PI],[-2,72,0],[29,68,0],[-32,73,0],[0,-72,PI],[0,77,0]][i]||[0,0,0];Object.assign(v,{x,z,yaw,chasing:false,moving:i>=4&&i<8,on:i<8,speed:0,dx:0,dz:0,hp:100,tag:i>=10?'police':i>=8?'gang':'traffic',own:i===0,catchAt:0});v.root.visible=v.on});
P={x:-30,z:56,leap:0,yaw:0,pit:0,drive:null,hp:100,dead:false,zoom:false,duck:false};storyLock=false;exitGrace=rideTime=runClock=0;if(!inHub()&&save.assets?.includes(1))P.hp=125;customize();placeRoad();applyCar11();run13('road');

}
function readyWorld(){if(remotePatrol)remotePatrol.visible=false;disc.visible=ballMesh.visible=beacon.visible=false;for(let v of beams)v.visible=false;for(let car of cars)car.root.visible=false;for(let a of humans)a.show=false}
function roadStage(id){
if(id==='2'){if(save.step===0)objective={...market,label:'Marktplatz'};else {atMarket();objective={...depot,label:'Zufahrt · Gleise'}}}
if(id==='5a'||id==='5b'){take(cars[0],true);if(id==='5a'){trail(2,'gang');objective={x:105.34,z:-44.43,label:'Hauptstraße'};stageTime=0}else{objective={x:16,z:13,label:'Mert befreien'};stageTime=98}}
if(id==='7'){objective=null;atMarket()}}
function trail(n,tag){dispatch(n,tag)}
function nearest(){let list=cars.filter(a=>a.on&&!(roaming10()&&a===cars[1])&&a.hp>0&&delta(P,a)<6&&clear(P,a)&&(!a.chasing||a.link?.active)).sort((a,b)=>delta(a,P)-delta(b,P));return list[0]}
function take(v,free=false){if(v===cars[0]&&save.car13?.lot&&!inHub()){msg('Gesperrt · Erst am '+lot13[save.car13.lot].label+' auslösen');return}cameraOrbit=0;orbitPitch=.19;navAt=-1;
if(!v.own&&!free){wanted(v.tag==='police'?2:1);msg('Fahrzeug gestohlen · Polizei alarmiert')}
if(v.link){v.link.vehicle=null;v.link=null}v.moving=v.chasing=false;v.own=true;P.drive=v;P.x=v.x;P.z=v.z;P.yaw=v.yaw;P.pit=0;v.dx=v.dz=v.speed=0;effect('door',.77);reset();if(!paused)controls()}
function vehicle(){if(!P.drive&&[1,3].includes(save.move11?.phase))return msg("Erst die Kiste abstellen");if(footJob?.night&&!P.drive)return msg("Die Nachtschicht ist ein Fußauftrag");
if(P.drive){let v=P.drive,d=freeDoor(v);if(!d){msg('Zu wenig Platz zum Aussteigen');return}effect('door',.67,.88);P.drive=null;navAt=-1;v.speed=v.dx=v.dz=0;exitGrace=1;Object.assign(P,d);
reset();controls();return}
let a=nearest();if(a&&delta(P,a)<5.35)take(a);else msg('Gehe näher an ein Auto heran')}
function wanted(n){
 let old=alert;
 if(!alert)heat=0;
 let rise=n>=3?2:n===2?1.32:.78;
 if(t-heatAt<2.6)rise*=.24;
 heatAt=t;heat=Math.min(12,heat+rise);alert=Math.max(old,heat>=10?5:heat>=6.8?4:heat>=4.2?3:heat>=2?2:1);
 police=10+alert*2;
 if(alert>old)trail(alert,'police')
}
function carStep(dt){
let a=P.drive,from=pt(a.x,a.z),[x,z]=vector(),thrust=(down.gas?1:0)-(down.back?1:0)-z;
let pf=perf13(a),top=pf.top;
a.speed=clamp(a.speed+thrust*dt*pf.acc*(thrust<0&&a.speed>0?1.7:1),-9,top);a.speed*=Math.exp(-dt*(Math.abs(thrust)<.1?1.44:.205));
let before=a.yaw,dr=!!down.drift;a.yaw+=x*dt*(dr?3.15:1.88)*pf.grip*clamp(Math.abs(a.speed)*.26,.23,1)*Math.sign(a.speed||1);
a.dx=mix(a.dx,Math.sin(a.yaw)*a.speed,dt*(dr?2.45:9.5));a.dz=mix(a.dz,-Math.cos(a.yaw)*a.speed,dt*(dr?2.45:9.5));
let turn=a.yaw-before;a.yaw=before;
let impactCar=driveSolid(a,a.dx*dt,a.dz*dt,turn);
if(impactCar===remoteBox&&remoteBox&&net?.peer?.van)rescueHit(a);if(impactCar){if(Math.abs(a.speed)>4.4&&t>thiefTimer){thiefTimer=t+.62;a.hp-=Math.ceil(Math.abs(a.speed)*.53);if(report11(impactCar))wanted(1);damageBlink=.21;collideSound(Math.abs(a.speed))}a.speed*=-.23;a.dx=a.dz=0}
P.x=a.x;P.z=a.z;P.yaw=a.yaw;rideTime+=dt;
if(save.day){save.day.km+=delta(a,from);if(Math.floor(rideTime/3)!==Math.floor((rideTime-dt)/3))persist()}
if(save.assets?.includes(0)&&delta(garage,P)<6&&a.hp<100&&Math.abs(a.speed)<2){a.hp=100;msg('Garage · Wagen repariert')}
if(a.hp<=0){a.hp=0;if(inHub())useHub();vehicle();msg('Motorschaden · Steig in einen anderen Wagen');if(save.chapter==='5a'&&!side&&!inHub()&&!visit)return fail('Die Verfolger haben den Wagen gestoppt.')}}
function roadCamera(){if(P.drive&&P.drive===cars[0])return orbitCamera(P.drive);let a=P.drive,d=a?7.4:3.64;while(d>.5&&blocked(P.x-Math.sin(P.yaw)*d,P.z+Math.cos(P.yaw)*d,.1))d-=.29;
let sx=Math.sin(P.yaw),cz=Math.cos(P.yaw);let gy=a?0:P.gy||0;look(P.x-sx*d,(a?3.99:2.29-P.pit*1.65)+gy,P.z+cz*d,P.x+sx*(a?5:3),(a?.93:1.42+P.pit*3)+gy,P.z-cz*(a?5:3),a?64:59)}
function showCars(){
cars.forEach(v=>{v.root.visible=v.on&&mode!=='field'&&delta(P,v)<(v.spot?108:146);if(!v.root.visible)return;v.root.position.set(v.x,0,v.z);v.root.rotation.y=-v.yaw;if(v.lamp)v.lamp.material=mat(Math.sin(t*18)>0?0xd4eaff:0x165bff,'lit')});
for(let i=0;i<2;i++){let l=beams[i];l.visible=!!P.drive&&tod!==0;if(l.visible){let a=P.yaw;l.position.set(P.x+Math.sin(a)*2.26+Math.cos(a)*(i?-.67:.67),.74,P.z-Math.cos(a)*2.26+Math.sin(a)*(i?-.67:.67));l.target.position.set(P.x+Math.sin(a)*14,.14,P.z-Math.cos(a)*14)}}
beacon.visible=mode==='road'&&!!objective;if(beacon.visible)beacon.position.set(objective.x,.17,objective.z);
if(mode==='road'&&!P.drive)pose(hero,P.x,P.z,P.yaw,P.motion||0,(P.leap?.79*Math.sin(P.leap*PI/.65):0)+(P.gy||0))}
function road(dt){if(transfer)return transport(dt);if(inside)return insideStep(dt);footStep(dt);streetFightTick(dt);
exitGrace-=dt;damageBlink-=dt;runClock+=dt;
if(P.drive){if(!P.seat)carStep(dt)}else{let [x,z]=vector(),s=dt*(sprinting()?8.2:4.83);P.yaw+=dt*2*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0));P.motion=xy(x,z)>.08?sprinting()?2:1:0;walkRoad(P,(x*Math.cos(P.yaw)-z*Math.sin(P.yaw))*s,(x*Math.sin(P.yaw)+z*Math.cos(P.yaw))*s);
roadAction()}
if(paused)return;
if(roaming10()&&!net.plan.arc&&!footJob&&objective&&delta(P,objective)<6){objective=null;msg('Ziel erreicht')}
traffic(dt);careerTick(dt);if(arrestCheck())return;showCars();roadCamera();if(inHub()){if(net.plan.kind==='free'&&P.hp<=0){P.hp=100;P.drive=null;P.seat=false;controls();patrolReset();P.x=13;P.z=22;alert=0;for(let v of cars)if(v.chasing)v.on=false;msg('Zurück am Markt')}return}if(P.hp<=0){if(visit)return tip('Festgenommen','Die Streife hat dich gestellt.',btn('Zum Markt',quickMarket,'main')+btn('Story',()=>start(save.chapter,true)));return fail('Die Polizei hat dich festgenommen.')}if((visit||save.chapter==='7')&&!side){if(footJob)return;if(objective&&delta(P,objective)<6){objective=null;msg('Ziel erreicht')}return;}
if(side)return sideRoad(dt);
let id=save.chapter;if(id==='5b'&&stageTime>0){stageTime-=dt;if(stageTime<=0)return fail('Mert war bereits fort, als du ankamst.')}
if(!objective||delta(P,objective)>4.95)return;
if(id==='2'&&!save.step){if(!P.drive&&!rideTime){if(!storyLock){msg('Hol dir einen Wagen für Mert');storyLock=true}return}
save.step=1;persist();objective={...depot,label:'Zufahrt · Gleise'};return dialog([['Mert · Nachricht','Sie haben mich abgefangen. Eingang am Güterbahnhof. Die blaue Halle.'],['Furkan','Ich komme von Süden. Bleib weg von den Gleisen.']],close)}
if(id==='2'&&save.step){grant(100,75,'Nachtfahrt');return start('3')}
if(id==='5a'){
if(!P.drive)return msg('Du brauchst einen Wagen.');
if(phase===0){phase=1;objective={x:168.32,z:-50.38,label:'Hauptstraße'};msg('Rechts abbiegen · Durch die Innenstadt')}
else if(phase===1){phase=2;objective={x:424.4,z:-81.66,label:'Dorfbroicher Str.'};msg('Weiter bis zur Kreuzung')}
else if(phase===2){phase=3;objective={...castle,label:'Zum Schloss'};cars.filter(v=>v.tag==='gang'&&v!==P.drive).forEach(v=>v.on=false);grant(200,140,'Abgehängt');msg('Sie sind weg. Mert wartet am Schloss.')}
else start('6');return}
if(id==='5b'&&phase===0){phase=1;stageTime=0;objective={...castle,label:'Zum Schloss'};grant(200,140,'Bruderliebe');return dialog([['Mert','Ich dachte, du lässt mich hier. Ich hab den ganzen Deal auf meinem Handy. Fahr zum Schloss, dort wollte Kaan die Übergabe.']],close)}
if(id==='5b')start('6')
}

