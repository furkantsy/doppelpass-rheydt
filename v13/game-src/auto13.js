// V13 · Fahrzeuge: echte Modelle, realistische Preise, Fahrzeugklassen, Standort, Werkstatt, Tuning,
// Gebrauchtwagen, Abschleppen, Fahrzeugdiebstahl und Probefahrt mit Restzeit.
// Form-Index (0–8) entspricht den Karosserien aus vehicle11.
const models13={
 corsa:{name:'Opel Corsa',shape:8,cls:'Kleinwagen',price:8900,top:27,acc:11,grip:1.05,tax:5},
 clio:{name:'Renault Clio',shape:0,cls:'Kleinwagen',price:10900,top:28,acc:11.5,grip:1.05,tax:5},
 polo:{name:'VW Polo',shape:0,cls:'Kleinwagen',price:12400,top:28,acc:11.5,grip:1.05,tax:6},
 golf:{name:'VW Golf',shape:0,cls:'Kompakt',price:18900,top:30,acc:12.5,grip:1.05,tax:8},
 megane:{name:'Renault Mégane II CC',shape:-1,cls:'Cabrio',price:6900,top:30,acc:12.5,grip:1,tax:7},
 bmw3:{name:'BMW 320d',shape:7,cls:'Limousine',price:26900,top:33,acc:13.5,grip:1.05,tax:11},
 cklasse:{name:'Mercedes C 200',shape:7,cls:'Limousine',price:31500,top:33,acc:13.5,grip:1.05,tax:12},
 a6:{name:'Audi A6 Avant',shape:3,cls:'Kombi',price:33900,top:34,acc:13.5,grip:1.05,tax:13},
 tiguan:{name:'VW Tiguan',shape:1,cls:'SUV',price:27900,top:31,acc:12.5,grip:.95,tax:12},
 transit:{name:'Ford Transit',shape:1,cls:'Transporter',price:24500,top:27,acc:9.5,grip:.85,tax:14,van:true},
 mx5:{name:'Mazda MX-5',shape:4,cls:'Roadster',price:21500,top:35,acc:15,grip:1.15,tax:10},
 cayenne:{name:'Porsche Cayenne',shape:5,cls:'SUV Sport',price:72900,top:37,acc:16.5,grip:1.05,tax:28},
 p911:{name:'Porsche 911 Carrera',shape:2,cls:'Sportwagen',price:104900,top:42,acc:19.5,grip:1.3,tax:38},
 r8:{name:'Audi R8 V10',shape:6,cls:'Supersportwagen',price:139000,top:46,acc:22,grip:1.35,tax:52}
};
const showroom13=['clio','tiguan','p911','a6','mx5','cayenne','r8','bmw3','corsa'];
// Ausstellungsschilder aus update11 auf echte Modelle und Preise umstellen (vor dem Stadtaufbau)
showroom13.forEach((k,i)=>{cars11[i]=[models13[k].name,models13[k].price]});
const shapeModel13=['clio','tiguan','p911','a6','mx5','cayenne','r8','bmw3','corsa'];
const lot13={abschlepp:{x:-296,z:590,label:'Abschlepphof Rheydt',fee:290},polizei:{x:-310,z:600,label:'Polizei-Verwahrstelle',fee:480}};
const garageSpot13={x:139.5,z:-433,label:'Werkstatt & Tuning'};
save.car13??=null;save.carInfo13??={};
function carKey13(c){return c?'MG '+c.reg:'MEGANE'}
function carInfo13(c){let k=carKey13(c);return save.carInfo13[k]??={km:c?Math.round(c.km13||0):148000,cond:c?.cond13??100,engine:0,chassis:0,service:0}}
function carModel13(c){return c?models13[c.m13||shapeModel13[c.model]||'golf']:models13.megane}
function carValue13(c){
 let m=carModel13(c),i=carInfo13(c),age=clamp(1-i.km/400000,.25,1);
 return Math.round(m.price*age*(.55+.45*i.cond/100)*(1+i.engine*.06)/10)*10
}
// Fahrleistung: Klasse, Tuning, Zustand und Wartung bestimmen Höchsttempo und Beschleunigung
function perf13(v){
 if(trial12&&v===cars[0]){let m=models13[shapeModel13[trial12.d.c.model]]||models13.golf;return {top:m.top,acc:m.acc,grip:m.grip}}
 if(v===cars[0]){let c=save.motor11,m=carModel13(c),i=carInfo13(c),worn=(i.km-i.service>15000?.9:1)*(cars[0].hp<35?.85:1);
  return {top:m.top*(1+i.engine*.06)*worn,acc:m.acc*(1+i.engine*.1)*worn,grip:m.grip*(1+i.chassis*.12)}}
 let m=models13[v.m13||'golf']||models13.golf;return {top:m.top,acc:m.acc,grip:m.grip}
}
function restoreCar13(){
 let c=save.car13,v=cars[0];if(!c||inHub())return;
 let lot=c.lot&&lot13[c.lot];
 let spot=lot?{x:lot.x,z:lot.z,yaw:0}:{x:c.x,z:c.z,yaw:c.yaw};
 for(let q of cars)if(q!==v&&q.on&&q.spot&&boxHit(q,spot,.3))q.on=false;
 Object.assign(v,spot,{hp:c.hp??100,speed:0,dx:0,dz:0});v.root.visible=true
}
function storeCar13(){let v=cars[0];if(inHub()||!v)return;let c=save.car13||{};Object.assign(c,{x:+v.x.toFixed(2),z:+v.z.toFixed(2),yaw:+v.yaw.toFixed(3),hp:Math.round(v.hp)});save.car13=c}
let carSave13=0,towWatch13=0,lastCarPos13=null;
on13('tick',dt=>{
 if(mode!=='road'||inHub())return;
 let v=cars[0];
 if(P.drive===v&&!trial12){
  if(lastCarPos13){let d=delta(v,lastCarPos13);if(d<5)carInfo13(save.motor11).km+=d}
  lastCarPos13=pt(v.x,v.z);
  if(t>carSave13){carSave13=t+1.5;storeCar13()}
  if(save.car13?.lot){delete save.car13.lot}
 }else lastCarPos13=null;
 // Abschleppdienst: Falsch geparkt (auf der Fahrbahn) und du bist weit weg
 if(P.drive!==v&&save.car13&&!save.car13.lot&&!inside&&delta(P,v)>70&&onLane(v.x,v.z,-.4)){
  towWatch13+=dt;if(towWatch13>75){towWatch13=0;save.car13.lot='abschlepp';restoreCar13();persist();
   text13('Abschleppdienst','Dein Wagen stand auf der Fahrbahn und wurde zum Abschlepphof gebracht. Auslösen: '+euro13(lot13.abschlepp.fee)+'.')}
 }else towWatch13=0;
 // Probefahrt: Restzeit, Nachfrist und Folgen
 if(trial12&&mode==='road'){
  let left=trial12.end-t;
  if(P.drive===v&&left<0&&!trial12.over){trial12.over=t;msg('Zeit abgelaufen · Wagen sofort zum Autohaus zurückbringen',4000)}
  if(trial12.over&&t-trial12.over>30&&!trial12.reported){trial12.reported=true;wanted(2);text13('Autozentrum Schmitz','Der Vorführwagen ist nicht zurück. Wir haben ihn als gestohlen gemeldet.')}
 }
});
// Probefahrt nicht mehr automatisch nach 60 s beenden: erst beim Aussteigen, dann mit Abrechnung
const end12old13=end12;
function trialEnd13(){
 let a=trial12;if(!a)return;let v=cars[0],damage=Math.max(0,100-v.hp),late=a.over?Math.ceil(t-a.over):0;
 let fee=Math.round(damage*28)+(late>0?150+late*5:0)+(a.reported?500:0);
 end12old13();
 if(fee>0){save.money-=fee;persist();text13('Autozentrum Schmitz','Probefahrt abgerechnet: '+(damage?Math.round(damage)+' % Schaden ':'')+(late?'· '+late+' s zu spät ':'')+(a.reported?'· Anzeige ':'')+'· '+euro13(fee)+' berechnet.')}
}
on13('hud',L=>{
 if(trial12&&P.drive===cars[0]){let left=trial12.end-t;
  rect(W/2-23*L,L*14.5,46*L,L*6.5,left<0?'#5a1212dd':'#061416dd');
  txt(left>0?'PROBEFAHRT  ·  NOCH '+Math.ceil(left)+' S':'ZURÜCK ZUM AUTOHAUS  ·  '+Math.max(0,Math.ceil(30-(t-trial12.over)))+' S',W/2,L*17.8,3.6*L,left>0?lime:'#ffb4a8')}
 if(P.drive&&(P.drive!==cars[0]?P.drive.m13:save.motor11))txt((P.drive===cars[0]?carModel13(save.motor11).name:models13[P.drive.m13].name).toUpperCase(),W/2,H-11.5*L,2.7*L,'#cfe8d6');
});
// Gestohlene und fremde Wagen bekommen ein Modell, damit sie sich unterschiedlich fahren
function assignModels13(){let keys=Object.keys(models13).filter(k=>k!=='megane'&&k!=='r8');cars.forEach((v,i)=>{if(i&&!v.m13)v.m13=v.tag==='police'||i>=10&&i<15?'bmw3':keys[(i*7)%keys.length]})}
on13('road',assignModels13);
// Händler: Neu- und Gebrauchtwagen, Verkauf, Garage
function usedOffers13(){
 let d=clock13().day;if(save.used13?.day===d)return save.used13.list;
 let keys=Object.keys(models13).filter(k=>k!=='megane'),list=[];
 for(let i=0;i<5;i++){let k=keys[(d*7+i*5)%keys.length],km=20000+((d*977+i*3331)%190)*1000,cond=55+((d*13+i*29)%40);
  let m=models13[k],price=Math.round(m.price*clamp(1-km/400000,.3,1)*(.55+.45*cond/100)/50)*50;list.push({k,km,cond,price,color:[0x306692,0x434448,0x9f151a,0xd1d2cd,0xe4ac36,0x27463b,0x12171a,0x7b858c][(d+i)%8]})}
 save.used13={day:d,list};persist();return list
}
function regPrompt13(title,desc,fn){
 tip(title,desc+'<br>Farbe <input type="color" id="paint13" value="#285476"> &nbsp; MG <input id="reg13" maxlength="7" placeholder="AB 1234" style="width:8em">',btn('Bestätigen',()=>{
  let reg=$('reg13').value.trim().toUpperCase();if(!/^[A-Z]{1,2} ?[1-9][0-9]{0,3}$/.test(reg))return msg('Kennzeichen zum Beispiel AB 1234');
  if((save.garage11||[]).some(c=>c.reg===reg))return msg('Kennzeichen ist schon vergeben');
  fn(reg,parseInt($('paint13').value.slice(1),16))},'main')+btn('Zurück',dealer13))
}
function buyCar13(k,price,km=0,cond=100,color){
 let m=models13[k];
 regPrompt13(m.name,m.cls+' · '+euro13(price)+(km?' · '+km.toLocaleString('de-DE')+' km · Zustand '+cond+' %':' · Neuwagen')+'<br>Laufende Kosten etwa '+m.tax+' € pro Spieltag.',(reg,col)=>{
  if(!license13())return msg('Ohne Führerschein verkauft das Autohaus nicht. Fahrschule über Handy → Lizenz');
  if(!pay13(price,m.name))return;
  let car={model:Math.max(0,m.shape),m13:k,reg,color:color??col,km13:km,cond13:cond};(save.garage11??=[]).push(car);
  Object.assign(carInfo13(car),{km,cond});choose11(car);text13('Autozentrum Schmitz','Glückwunsch zum '+m.name+'! Er steht an deinem Stellplatz.')
 })
}
function dealer13(){
 let used=usedOffers13(),own=(save.garage11||[]);
 tip('Autozentrum Schmitz','Gartenstraße · Neuwagen, Gebrauchte mit Kilometerstand und Ankauf deiner Wagen. Bargeld '+euro13(save.money)+'.',
 '<div class="sheet">'+showroom13.map(k=>btn(models13[k].name+' · '+euro13(models13[k].price),()=>buyCar13(k,models13[k].price),'mini')).join('')
 +used.map(u=>btn('Gebraucht · '+models13[u.k].name+' · '+Math.round(u.km/1000)+' Tkm · '+u.cond+' % · '+euro13(u.price),()=>buyCar13(u.k,u.price,u.km,u.cond,u.color),'mini')).join('')
 +own.map(c=>btn('Verkaufen · '+carModel13(c).name+' MG '+c.reg+' · '+euro13(carValue13(c)*.78),()=>sellCar13(c),'mini')).join('')
 +btn('Eigene Wagen wählen',garageMenu13,'mini')+btn('Zurück',close,'main mini')+'</div>','Gartenstraße 93 · Handel')
}
function sellCar13(c){
 let v=Math.round(carValue13(c)*.78/10)*10;
 tip('Verkaufen?',carModel13(c).name+' MG '+c.reg+' für '+euro13(v)+'. Der Wagen ist danach weg.',btn('Verkaufen',()=>{
  save.garage11=save.garage11.filter(q=>q!==c);delete save.carInfo13[carKey13(c)];if(save.motor11?.reg===c.reg){save.motor11=null;applyCar11()}
  earn13(v,'Autoverkauf');close();msg('Verkauft · +'+euro13(v))},'main')+btn('Zurück',dealer13))
}
function garageMenu13(){
 tip('Eigene Wagen','Der gewählte Wagen ersetzt den aktuellen auf deinem Stellplatz.',btn('Mégane CC · MG FT 12',()=>choose11(null))+(save.garage11||[]).map(c=>btn(carModel13(c).name+' · MG '+c.reg+' · '+Math.round(carInfo13(c).km/1000)+' Tkm',()=>choose11(c))).join('')+btn('Zurück',close))
}
// Werkstatt: Reparatur, Wartung, Tuning, Lack, Felgen
function workshop13(){
 let c=save.motor11,v=cars[0],m=carModel13(c),i=carInfo13(c),val=carValue13(c);
 if(delta(v,garageSpot13)>18)return tip('Werkstatt','Fahr deinen eigenen Wagen auf den Hof der Werkstatt neben dem Autohaus.',btn('Route',()=>navigate8(garageSpot13),'main')+btn('Zurück',close));
 let rep=Math.round((100-v.hp)*Math.max(9,val/2200)),serv=190+Math.round(m.price/400),due=i.km-i.service;
 let stage=n=>Math.max(900,Math.round(m.price*.07*(n+1)/50)*50);
 let opts=btn('Reparatur · '+(v.hp>=100?'nicht nötig':euro13(rep)),()=>{if(v.hp>=100)return;if(pay13(rep,'Reparatur')){v.hp=100;i.cond=Math.min(100,i.cond+8);storeCar13();persist();workshop13();msg('Repariert')}},'mini')
 +btn('Inspektion · '+euro13(serv)+(due>15000?' · überfällig':''),()=>{if(pay13(serv,'Inspektion')){i.service=i.km;persist();workshop13();msg('Inspektion erledigt')}},'mini')
 +(i.engine<3?btn('Motor Stufe '+(i.engine+1)+' · '+euro13(stage(i.engine)),()=>{if(pay13(stage(i.engine),'Motortuning')){i.engine++;persist();workshop13();msg('Mehr Leistung · Stufe '+i.engine)}},'mini'):'')
 +(i.chassis<2?btn('Sportfahrwerk '+(i.chassis+1)+' · '+euro13(Math.round(stage(0)*.6)),()=>{if(pay13(Math.round(stage(0)*.6),'Fahrwerk')){i.chassis++;persist();workshop13();msg('Bessere Straßenlage')}},'mini'):'')
 +(c?btn('Lackierung · 650 €',()=>paint13(c),'mini')+btn('Felgen · 890 €',()=>rims13(c),'mini'):'')
 +(rank13()>=1?btn('Aushelfen · Job',mechanicJob13,'mini'):'')+btn('Zurück',close,'main mini');
 tip('Werkstatt & Tuning',m.name+(c?' · MG '+c.reg:'')+' · '+Math.round(v.hp)+' % Zustand · '+Math.round(i.km).toLocaleString('de-DE')+' km · Motor '+i.engine+'/3 · Fahrwerk '+i.chassis+'/2',opts,'Gartenstraße · '+euro13(save.money))
}
function paint13(c){tip('Lackierung','Neue Farbe wählen.<br><input type="color" id="paint13" value="#'+(c.color||0).toString(16).padStart(6,'0')+'">',btn('Lackieren · 650 €',()=>{if(!pay13(650,'Lackierung'))return;c.color=parseInt($('paint13').value.slice(1),16);cars[0].key11=null;applyCar11();persist();workshop13()},'main')+btn('Zurück',workshop13))}
function rims13(c){tip('Felgen','Felgenfarbe wählen.',['Silber',0x96a7ad,'Schwarz',0x1b1d20,'Chrom',0xdfe6ea,'Gold',0xc9a24a].reduce((s,v,j,a)=>j%2?s:s+btn(v,()=>{if(!pay13(890,'Felgen'))return;c.rim=a[j+1];cars[0].key11=null;applyCar11();persist();workshop13()},'mini'),'')+btn('Zurück',workshop13))}
// Abschlepphof und Verwahrstelle
function lotMenu13(kind){
 let l=lot13[kind];
 tip(l.label,'Dein Wagen steht hier. Auslösen kostet '+euro13(l.fee)+(kind==='polizei'?'. Alternativ kannst du ihn nachts über den Zaun holen, das gibt aber eine neue Fahndung.':'.'),
 btn('Auslösen · '+euro13(l.fee),()=>{if(pay13(l.fee,l.label)){delete save.car13.lot;persist();close();msg('Wagen freigegeben · Einsteigen und losfahren')}},'main')+(kind==='polizei'?btn('Einbrechen',()=>{delete save.car13.lot;persist();close();wanted(3);witness13?.('Einbruch Verwahrstelle',3);msg('Alarm! Schnell weg hier')}):'')+btn('Zurück',close))
}
// Kontextaktionen: Autohaus, Werkstatt, Höfe, Fahrer rausziehen
on13('act',()=>{
 if(mode!=='road'||P.drive||inside)return;
 if(delta(P,dealer11)<3.2)return {text:'Autohaus',task:dealer13};
 if(delta(P,garageSpot13)<4)return {text:'Werkstatt',task:workshop13};
 let lot=save.car13?.lot;if(lot&&delta(P,lot13[lot])<7)return {text:'Auslösen',task:()=>lotMenu13(lot)};
 let v=cars.find(a=>a.on&&a.moving&&a.tag==='traffic'&&!a.own&&a!==cars[0]&&Math.abs(a.speed||0)<4.5&&delta(P,a)<3.4);
 if(v&&!lock10())return {text:'Rausziehen',task:()=>carjack13(v)};
});
function carjack13(v){
 v.moving=false;v.speed=v.dx=v.dz=0;
 let p=people.filter(q=>!q.ko&&!q.hostile).sort((a,b)=>delta(b,P)-delta(a,P))[0],d=freeDoor(v);
 if(p&&d){Object.assign(p,d,{lane:null,cross:null,wait:0,laneLocked:false,baseX:d.x,baseZ:d.z});
  remember13?.(p,'carjack');
  if(Math.random()<.3&&!p.bandit){p.hostile=true;p.retaliate=t+.6;speak(25,p,true)}else{p.flee=t+10;p.stagger=t+.3;p.escape=ang(v,p);speak(10,p,true)}}
 take(v);witness13?.('Fahrzeugraub',2);msg('Fahrer rausgezogen · '+(models13[v.m13]?.name||'Wagen')+' gestohlen')
}
// Vor dem Einsteigen: abgeschleppter Wagen ist gesperrt

on13('boot',()=>{assignModels13()});
