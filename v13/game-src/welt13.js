// V13 · Welt: Tageszeit nach Spieluhr, wechselndes Wetter, Handy-Apps (Nachrichten, Garage, Statistik,
// Lizenz, Bank), Fahrschule, Blitzer, spontane Ereignisse, Fundstücke und dauerhafter Spielstand.
save.inbox13??=[];save.stats13??={};save.weatherAuto13??=true;save.found13??=[];
if(save.license13===undefined)save.license13=!!(save.garage11?.length||save.motor11);
const stat13=(k,n=1)=>{ensure13();save.stats13[k]=(save.stats13[k]||0)+n};
function license13(){return !!save.license13}
function text13(from,body){
 save.inbox13.unshift({from,body,at:save.time11|0,read:false});save.inbox13=save.inbox13.slice(0,40);persist();
 if(!paused)msg('Handy · '+from+': '+body.slice(0,70)+(body.length>70?' …':''),4200)
}
// Tageszeit im freien Spiel: 6–18 Uhr Tag, Dämmerung morgens und abends, sonst Nacht
const freeRoam13=()=>mode==='road'&&(soloWalk()||roaming10())&&!inside;
function skyFor13(h){return h>=7&&h<18.5?0:(h>=5.5&&h<7)||(h>=18.5&&h<20.5)?1:2}
on13('tick',dt=>{
 if(!freeRoam13())return;
 let c=clock13(),h=c.h+c.m/60,want=skyFor13(h);if(want!==tod)skyTime(want);
 if(P.drive)stat13('km',Math.abs(P.drive.speed)*dt/1000);else if(P.motion)stat13('walk',dt*(P.motion===2?7:4.5)/1000);
});
// Wetter wechselt stündlich nach Wahrscheinlichkeit, solange "Wetter automatisch" an ist
on13('hour',h=>{
 if(!save.weatherAuto13||!freeRoam13())return;
 let r=Math.random(),w=save.weather||0;
 let next=w===1?(r<.7?1:r<.95?0:2):w===2?(r<.55?2:r<.85?0:1):(r<.5?0:r<.75?1:2);
 if(next!==w){save.weather=next;msg(['Wolken ziehen auf','Der Himmel klart auf','Es fängt an zu regnen'][next],2200)}
});
// Schlafen setzt die Uhr auf den nächsten Morgen
function sleepClock13(){let d=Math.floor(save.time11/1440),m=save.time11%1440;save.time11=(m<450?d:d+1)*1440+450;persist()}
// Blitzer: innerorts 50 km/h, Toleranz 6 km/h, Punkte und Bußgeld per Brief aufs Handy
const cams13=[[16,-40],[112,-60],[-150,250],[120,160],[-300,350],[300,-500]].map(([x,z])=>({x,z,cool:0}));
on13('tick',()=>{
 let v=P.drive;if(!v||mode!=='road'||inHub())return;
 for(let c of cams13){if(t<c.cool||delta(v,c)>9)continue;let kmh=Math.abs(v.speed)*3.6;
  if(kmh>56){c.cool=t+20;let over=kmh-50,fee=over<11?30:over<16?70:over<21?115:over<31?180:over<41?260:400,pts=over<21?0:over<41?1:2;
   effect('chance',.3,2);$('shade').style.background='#ffffff88';setTimeout(()=>$('shade').style.background='',90);
   save.points13=(save.points13||0)+pts;save.fines13=(save.fines13||0)+fee;stat13('blitzer');
   text13('Bußgeldstelle MG','Geblitzt mit '+Math.round(kmh)+' km/h bei erlaubten 50. Bußgeld '+fee+' €'+(pts?', '+pts+' Punkt'+(pts>1?'e':''):'')+'. Zahlbar über Handy → Bank.');
   if(save.points13>=8&&save.license13){save.license13=false;text13('Führerscheinstelle','8 Punkte erreicht. Dein Führerschein ist entzogen. Neue Prüfung in der Fahrschule.')}
   if(!license13())wanted(1)}}
});
on13('day',d=>{
 if(save.fines13>0){let late=Math.round(save.fines13*.1);save.fines13+=late;if(save.fines13>900){wanted(1);text13('Polizei MG','Offene Bußgelder über 900 €. Bitte umgehend bezahlen.')}}
 if(save.points13>0&&d%7===0)save.points13--;
});
// Fahrschule: Theorie (drei Fragen) und Praxis (drei Kontrollpunkte ohne Unfall, Tempo im Rahmen)
const school13={x:118.6,z:52,label:'Fahrschule Rheydt'};
const quiz13=[['Höchstgeschwindigkeit innerorts?',['30 km/h','50 km/h','70 km/h'],1],['Rechts vor links gilt …',['an Kreuzungen ohne Regelung','nur nachts','auf der Autobahn'],0],['Gelbes Licht an der Ampel bedeutet …',['Gas geben','Anhalten, wenn möglich','Hupen'],1],['Wer hat am Zebrastreifen Vorrang?',['Autos','Fußgänger','Busse'],1],['Ab wie viel Promille drohen Bußgeld und Fahrverbot?',['0,5','1,5','2,0'],0]];
let exam13=null;
function schoolMenu13(){
 if(save.license13)return tip('Fahrschule Rheydt','Du hast einen Führerschein. Punkte in Flensburg: '+(save.points13||0)+' von 8.',btn('Weiter',close,'main'));
 tip('Fahrschule Rheydt','Theorie und Praxis in einem Termin. Prüfungsgebühr 1.290 €. Ohne Führerschein verkauft das Autohaus nicht, und Blitzer werden teurer.',btn('Prüfung · 1.290 €',()=>{if(pay13(1290,'Fahrschule'))theory13(0,0)},'main')+btn('Zurück',close))
}
function theory13(i,right){
 if(i===3){if(right<2)return tip('Theorie nicht bestanden',right+' von 3 richtig. Ein neuer Versuch kostet 90 €.',btn('Neu · 90 €',()=>{if(pay13(90,'Theorie'))theory13(0,0)},'main')+btn('Später',close));
  return tip('Theorie bestanden','Jetzt die Praxis: Drei Kontrollpunkte anfahren, nicht schneller als 60 km/h, kein Unfall. Prüfer steigt ein.',btn('Losfahren',practice13,'main'))}
 let q=quiz13[(i+clock13().day)%quiz13.length];
 tip('Theorie · Frage '+(i+1),q[0],q[1].map((a,j)=>btn(a,()=>theory13(i+1,right+(j===q[2]?1:0)),'mini')).join(''),'Fahrschule Rheydt')
}
function practice13(){
 let v=nearest();if(!v||delta(P,v)>12){close();return msg('Steig in ein Auto in der Nähe der Fahrschule')}
 exam13={pts:[[112,-60],[16,13],[115.6,25.7]].map(([x,z])=>pt(x,z)),i:0,hp:v.hp,v,strikes:0};take(v,true);objective={...exam13.pts[0],label:'Prüfung · Punkt 1'};close();msg('Prüfung läuft · max. 60 km/h')
}
on13('tick',()=>{
 let e=exam13;if(!e||mode!=='road')return;
 if(P.drive!==e.v){exam13=null;objective=null;return msg('Prüfung abgebrochen')}
 if(Math.abs(e.v.speed)*3.6>63&&t>(e.warn||0)){e.warn=t+3;e.strikes++;msg('Prüfer: Zu schnell! ('+e.strikes+'/3)')}
 if(e.v.hp<e.hp-6||e.strikes>=3){exam13=null;objective=null;return tip('Praxis nicht bestanden',e.strikes>=3?'Dreimal zu schnell.':'Unfall während der Prüfung.',btn('Neuer Termin · 350 €',()=>{if(pay13(350,'Praxis'))practice13()},'main')+btn('Später',close))}
 if(delta(P,e.pts[e.i])<7){e.i++;if(e.i>=e.pts.length){exam13=null;objective=null;save.license13=true;save.points13=0;stat13('license');persist();return tip('Bestanden!','Herzlichen Glückwunsch, Furkan. Dein Führerschein ist da.',btn('Weiter',close,'main'))}
  objective={...e.pts[e.i],label:'Prüfung · Punkt '+(e.i+1)}}
});
// Spontane Ereignisse: Unfall, Polizeieinsatz, Markttag, kurzfristiger Job
let event13=null;
function spawnEvent13(){
 if(!freeRoam13()||alert||event13)return;
 let kinds=['unfall','einsatz','markt','job'],k=kinds[Math.floor(Math.random()*4)];
 let n=nearNode(pt(P.x+Math.sin(P.yaw)*90,P.z-Math.cos(P.yaw)*90));if(!n)return;
 let at=pt(n.x,n.z);if(k==='markt')Object.assign(at,market);
 let root=obj(scene,at.x,0,at.z);
 if(k==='unfall'){for(let s of [-1,1]){let c=auto(s<0?0x7b858c:0x9f151a);scene.remove(c);root.add(c);c.position.set(s*1.4,0,s*.8);c.rotation.y=s*.7+.2}
  for(let i=0;i<4;i++)orb(root,(i-1.5)*.6,.15,2.6,.18,.25,.18,0xff7a1a,'lit')}
 if(k==='einsatz'){let c=auto(0xcacdd2);scene.remove(c);root.add(c);patrolCar(c);box(c,0,1.5,0,1.1,.1,.3,0x427bff,'lit');for(let i=-2;i<=2;i++)box(root,i*1.2,.5,3,.08,1,.08,0xffffff);box(root,0,.85,3,5,.08,.04,0xd81e1e)}
 if(k==='markt')for(let i=0;i<6;i++){let s=obj(root,Math.cos(i)*9,0,Math.sin(i)*9);s.rotation.y=i;box(s,0,1.1,0,2.4,.08,1.6,[0xd84b3a,0xf4f1e6,0x2f6b4a][i%3]);for(let a of [-1,1])for(let b of [-1,1])pole(s,a*1.1,.55,b*.7,.03,1.1,0x777777);box(s,0,.85,.5,2.2,.06,.5,0xb58a5a)}
 event13={k,at,root,until:t+240,done:false};
 let label={unfall:'Unfall',einsatz:'Polizeieinsatz',markt:'Markttag',job:'Eiliger Auftrag'}[k];
 if(k==='job'){event13.pay=60+Math.floor(Math.random()*90);text13('Unbekannt','Brauche schnell jemanden für eine Lieferung. Komm zum Treffpunkt, '+event13.pay+' € bar.')}
 else msg(label+' in der Nähe',2600)
}
on13('hour',h=>{if(Math.random()<.22)spawnEvent13()});
on13('tick',()=>{
 let e=event13;if(!e)return;
 if(t>e.until||mode!=='road'&&!inside){scene.remove(e.root);event13=null;return}
 if(!e.done&&delta(P,e.at)<6&&!P.drive){
  e.done=true;
  if(e.k==='unfall'){earn13(40,'Erste Hilfe',30);stat13('help');msg('Erste Hilfe geleistet · +40 € · Ruf steigt');rep13?.(4)}
  if(e.k==='einsatz'){msg('Polizei: „Bitte weitergehen, hier gibt es nichts zu sehen.“')}
  if(e.k==='markt'){msg('Markttag: Frisches Obst für 3 € · +20 LP');if(save.money>=3){save.money-=3;P.hp=Math.min(100,P.hp+20)}}
  if(e.k==='job'){earn13(e.pay,'Schnelljob',40);stat13('jobs');msg('Lieferung übergeben · +'+e.pay+' €')}
 }
});
on13('hud',L=>{if(event13&&!event13.done){pin8(event13.at,4,{unfall:'UNFALL',einsatz:'POLIZEI',markt:'MARKT',job:'JOB'}[event13.k])}});
// Fundstücke: 12 versteckte Fohlen-Sticker in der Stadt
const stickers13=[[22,40],[-150,108],[374,96],[285,-694],[-400,-14],[-129,676],[133,-419],[-322,574],[460,22],[16,-26],[-81,99],[300,-780]];
on13('tick',()=>{
 if(mode!=='road'||P.drive||inside)return;
 stickers13.forEach(([x,z],i)=>{if(save.found13.includes(i)||dist(P.x,P.z,x,z)>2.2)return;save.found13.push(i);earn13(25,'Fundstück',25);persist();
  msg('Fohlen-Sticker gefunden · '+save.found13.length+' / 12 · +25 €',3000);if(save.found13.length===12){earn13(500,'Alle Sticker',200);text13('Fanclub Rheydt','Alle 12 Sticker gefunden! 500 € Prämie und Dauerkarte.')}})
});
// Dauerhafter Spielstand: Position im freien Spiel, damit "Weiterspielen" dort startet
on13('tick',()=>{if(freeRoam13()&&!inHub()&&t>(save.posAt13||0)){save.posAt13=0;let p=save.pos13||{};Object.assign(p,{x:+P.x.toFixed(1),z:+P.z.toFixed(1),yaw:+P.yaw.toFixed(2)});save.pos13=p}});
function resume13(){quickMarket(0);let p=save.pos13;if(p&&!streetBlocked(p.x,p.z,.4))Object.assign(P,{x:p.x,z:p.z,yaw:p.yaw,pit:.06});showFrame();msg('Weiter in Rheydt · '+hhmm13(),1800)}
// Handy: zweite Seite mit neuen Apps
const apps13=[
 ['Nachrichten','M4 5h16v11H8l-4 4z',()=>inbox13()],
 ['Garage','M3 17l2-6h14l2 6zM6 17v2m12-2v2M7 11l2-4h6l2 4',()=>garageApp13()],
 ['Bank','M3 10l9-6 9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18',()=>bankApp13()],
 ['Lizenz','M4 6h16v12H4zM8 10h3m-3 3h5m4-3h0',()=>{navigate8(school13);msg('Route zur Fahrschule')}],
 ['Statistik','M4 20V10m6 10V4m6 16v-7m4 7H2',()=>stats13()],
 ['Jobs','M3 7h18v13H3zM8 7V4h8v3',()=>jobsApp13?.()],
 ['Geschäft','M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6',()=>shopApp13?.()],
 ['Boxen','M6 14a5 5 0 0110 0v4H6zM9 9a3 3 0 106 0',()=>{navigate8(ring13);msg('Route zum Boxring')}],
 ['Wetter','M6 15a4 4 0 010-8 5 5 0 019 1 3 3 0 011 6zM8 19l1-2m3 2l1-2m3 2l1-2',()=>weatherApp13()]
];
function phone13(){
 let colors=['#2b7de9','#5c6b7a','#1f8a5b','#c8473a','#7a4fd1','#b5791f','#178b8b','#a8323e','#3d6fb6'];
 handset('<div class="widget8"><small>'+hhmm13()+'  ·  TAG '+clock13().day+'</small><strong>'+euro13(save.money)+'</strong><span>'+weatherNames[save.weather||0]+(save.inbox13.some(m=>!m.read)?'  ·  Neue Nachrichten':'')+'</span></div><div class="apps8">'+apps13.map(([n,d,f],i)=>btn('<span style="background:'+colors[i]+'"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></span>'+n+(n==='Nachrichten'&&save.inbox13.some(m=>!m.read)?' •':''),f,'app8')).join('')+'</div>'+btn('‹ Startseite',phone,'return8'),phone)
}
function inbox13(){
 let list=save.inbox13.map(m=>'<article><b>'+m.from+'</b> · Tag '+(1+Math.floor(m.at/1440))+', '+String(Math.floor(m.at/60%24)).padStart(2,'0')+':'+String(m.at%60).padStart(2,'0')+'<br>'+m.body+'</article>').join('')||'<article>Keine Nachrichten.</article>';
 save.inbox13.forEach(m=>m.read=true);persist();
 let contacts=[['Mert','Bruder',()=>msg('Mert: „Bin unterwegs, ruf später an.“')],['Coach Nele','Verein',()=>msg('Nele: „Training im Campuspark, sei pünktlich!“')],['Autozentrum Schmitz','Händler',()=>{navigate8(dealer11)}],['Abschleppdienst','Hilfe',()=>tow13()],['Taxi Rheydt','Fahrt',()=>taxi13()]];
 handset('<h3>Nachrichten</h3><div class="list8">'+contacts.map(([n,r,f])=>btn('<span>'+n+'</span><b>'+r+' ›</b>',f)).join('')+list+'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
function tow13(){
 let v=cars[0];if(P.drive===v)return msg('Du sitzt doch im Wagen');
 tip('Abschleppdienst','Dein Wagen wird für 180 € vor die Tür gebracht'+(save.car13?.lot?'. Er steht noch am '+lot13[save.car13.lot].label+'.':'.'),btn('Bestellen · 180 €',()=>{
  if(save.car13?.lot)return msg('Erst am Hof auslösen');let d=freeDoor({x:P.x,z:P.z,yaw:P.yaw});let n=accessNode(P,true);if(!n)return msg('Hier kommt kein Wagen hin');
  if(!pay13(180,'Abschleppdienst'))return;Object.assign(v,{x:n.x,z:n.z,yaw:0,speed:0});storeCar13();close();msg('Dein Wagen steht an der nächsten Straße')},'main')+btn('Zurück',close))
}
function taxi13(){
 let h=homeOf8(),d=Math.round(delta(P,h));tip('Taxi Rheydt','Nach Hause ('+(h.label||'Wohnung')+') · '+d+' m · '+euro13(4+d*.006*2.2),btn('Fahren',()=>{let c=Math.round(4+d*.006*2.2);if(!pay13(c,'Taxi'))return;Object.assign(P,{x:h.x+Math.sin(h.yaw)*1.4,z:h.z+Math.cos(h.yaw)*1.4});P.drive=null;close();showFrame();msg('Angekommen · '+euro13(c))},'main')+btn('Zurück',close))
}
function garageApp13(){
 let v=cars[0],c=save.motor11,i=carInfo13(c);
 handset('<h3>Garage</h3><div class="list8"><article><b>'+carModel13(c).name+(c?' · MG '+c.reg:' · MG FT 12')+'</b><br>Zustand '+Math.round(v.hp)+' % · '+Math.round(i.km).toLocaleString('de-DE')+' km · Motor '+i.engine+'/3<br>'+(save.car13?.lot?'Steht am '+lot13[save.car13.lot].label:'Abgestellt · '+Math.round(delta(P,v))+' m entfernt')+'<br>Wert etwa '+euro13(carValue13(c))+'</article>'
  +btn('<span>Zum Wagen</span><b>›</b>',()=>navigate8({...pt(v.x,v.z),label:'Mein Wagen'}))+btn('<span>Werkstatt</span><b>›</b>',()=>navigate8(garageSpot13))+btn('<span>Autohaus</span><b>›</b>',()=>navigate8(dealer11))+btn('<span>Abschleppdienst rufen</span><b>›</b>',tow13)
  +(save.garage11||[]).map(q=>'<article>'+carModel13(q).name+' · MG '+q.reg+' · '+Math.round(carInfo13(q).km/1000)+' Tkm · Wert '+euro13(carValue13(q))+'</article>').join('')+'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
function bankApp13(){
 let l=(save.ledger13||[]).slice(-14).reverse().map(([at,n,w])=>'<span>'+w+'</span><b>'+(n>0?'+':'')+euro13(n)+'</b>').join('<br>');
 handset('<h3>Bank</h3><div class="list8"><article>Bargeld<strong>'+euro13(save.money)+'</strong>Tresor zu Hause '+euro13(save.vault||0)+'</article>'
  +(save.fines13>0?btn('<span>Bußgelder bezahlen</span><b>'+euro13(save.fines13)+' ›</b>',()=>{if(pay13(save.fines13,'Bußgeld')){save.fines13=0;persist();bankApp13()}}):'')
  +'<article>'+(l||'Noch keine Buchungen')+'</article></div>'+btn('Zurück',phone13,'return8'),phone13)
}
function stats13(){
 let s=save.stats13,r=(k,n)=>'<span>'+n+'</span><b>'+(typeof s[k]==='number'?(s[k]%1?s[k].toFixed(1):s[k]):0)+'</b>';
 handset('<h3>Statistik</h3><div class="list8"><article>'+[['km','Gefahren (km)'],['walk','Gelaufen (km)'],['jobs','Aufträge'],['fights','Kämpfe gewonnen'],['robbery','Überfälle'],['arrests','Festnahmen'],['escapes','Ausbrüche'],['blitzer','Blitzer'],['help','Hilfe geleistet']].map(([k,n])=>r(k,n)).join('<br>')
  +'</article><article>Vermögen '+euro13(save.money+(save.vault||0))+'<br>Tore '+(save.goals||0)+' · Siege '+(save.won||0)+'<br>Ruf '+Math.round(save.rep13||0)+' · Sticker '+save.found13.length+'/12<br>Führerschein '+(save.license13?'ja · '+(save.points13||0)+' Punkte':'nein')+'<br>Strafregister '+((save.record13||[]).length?save.record13.slice(-4).join(', '):'leer')+'</article></div>'+btn('Zurück',phone13,'return8'),phone13)
}
function weatherApp13(){
 tip('Wetter',weatherNames[save.weather||0]+' · '+hhmm13()+' Uhr. Automatisch wechselt das Wetter stündlich.',btn('Automatisch · '+(save.weatherAuto13?'an':'aus'),()=>{save.weatherAuto13=!save.weatherAuto13;persist();weatherApp13()},'main')+['Wechselhaft','Klar','Regen'].map((n,i)=>btn(n,()=>{save.weather=i;save.weatherAuto13=false;persist();weatherApp13()},'mini')).join('')+btn('Zurück',phone13))
}
on13('act',()=>{if(mode==='road'&&!P.drive&&!inside&&delta(P,school13)<3.4)return {text:'Fahrschule',task:schoolMenu13}});
