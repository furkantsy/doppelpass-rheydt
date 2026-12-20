// V13 · Arbeit: echter Umzug mit mehreren Kartons und freier Wahl des Transportmittels, Paketzustellung,
// Taxi, Werkstatt, Wachdienst, Kellnern im Theater und beruflicher Aufstieg.
save.career13??={xp:0,done:{}};
const ranks13=[['Aushilfe',0,1],['Fahrer',250,1.2],['Fachkraft',700,1.45],['Teamleiter',1500,1.7],['Chef',3000,2]];
function rank13(){let r=0;ranks13.forEach((q,i)=>{if(save.career13.xp>=q[1])r=i});return r}
function wage13(n){return Math.round(n*ranks13[rank13()][2])}
function workDone13(kind,pay,xp){let before=rank13();save.career13.xp+=xp;save.career13.done[kind]=(save.career13.done[kind]||0)+1;stat13('jobs');earn13(pay,kind,xp);
 if(rank13()>before)text13('Jobcenter Rheydt','Beförderung zur Stufe „'+ranks13[rank13()][0]+'“. Neue Jobs freigeschaltet, mehr Lohn.')}
// ——— Umzug: Kartons packen, tragen, verladen (eigenes, geliehenes, gestohlenes Auto oder zu Fuß), ausladen, einräumen
function boxCount13(h){return h.id>=8?6:h.id>=5?5:h.id>=1?4:3}
const cap13=v=>{let m=v===cars[0]?carModel13(save.motor11):models13[v.m13]||models13.golf;return m.van?10:/SUV|Kombi|Limousine/.test(m.cls)?5:m.cls==='Roadster'||m.cls==='Sportwagen'||m.cls==='Supersportwagen'?2:3};
function moveInfo13(){let m=save.move11;if(!m||!m.boxes)return null;m.packed??=0;m.taken??=0;m.done??=0;m.items13??=[];return m}
function boxSpot13(){
 let m=moveInfo13();if(!m||!inside||inside.door.kind!=='flat')return;
 if(owned8(inside.door)){
  let near=inside.points.find(p=>delta(P,p)<p.r&&['TV','Schlafen','Schrank','Essen','Tresor'].includes(p.label));
  if(near&&!m.items13.includes(near.label)&&m.packed<m.boxes&&m.phase!==1)return {label:'Einpacken · '+near.label,task:()=>{m.items13.push(near.label);m.packed++;if(m.packed<m.boxes&&m.items13.length>=5)m.packed=m.boxes;persist();msg('Karton gepackt · '+m.packed+' / '+m.boxes)}};
  if(dist(P.x,P.z,0,2.97)<1.7&&m.phase!==1&&m.taken<m.packed)return {label:'Karton nehmen',task:()=>{m.taken++;m.phase=1;persist();leaveBuilding();msg('Karton tragen · Einladen oder zu Fuß zum neuen Haus')}};
 }
}
function moveAct13(){
 let m=moveInfo13();if(!m||P.drive||inside)return;let h=dest11();
 if(m.phase===1&&h&&delta(P,h)<3.2)return {text:'Einräumen',task:()=>{m.done++;m.phase=2;persist();if(m.done>=m.boxes)return finishMove13(h);msg('Eingeräumt · '+m.done+' / '+m.boxes)}};
 let v=cars.filter(c=>c.on&&!c.moving&&(c===cars[0]||c.own)&&delta(P,c)<4.6&&sight(P,c)).sort((a,b)=>delta(P,a)-delta(P,b))[0];
 if(v&&m.phase===1&&(v.cargo13||0)<cap13(v))return {text:'Einladen',task:()=>{v.cargo13=(v.cargo13||0)+1;m.phase=2;persist();msg('Im Wagen · '+v.cargo13+' / '+cap13(v)+(m.taken<m.boxes?' · Weitere Kartons holen':' · Zum neuen Haus fahren'));if(m.taken>=m.boxes)objective={...h,label:'Umzug · Neue Wohnung'};else objective={...homeOf8(),label:'Umzug · Nächster Karton'};navAt=-1}};
 if(v&&m.phase!==1&&(v.cargo13||0)>0&&h&&delta(v,h)<40)return {text:'Ausladen',task:()=>{v.cargo13--;m.phase=1;persist();objective={...h,label:'Umzug · Einräumen'};navAt=-1;msg('Karton zum Eingang tragen')}};
 if(m.phase!==1&&m.taken<m.packed&&delta(P,homeOf8())<3)return null;
}
function finishMove13(h){
 let m=save.move11;delete save.move11;setHome10(h);objective=null;for(let v of cars)v.cargo13=0;
 if(m.rent13)save.rented13=h.id;persist();workDone13('Umzug',0,40);text13('Hausverwaltung','Willkommen in '+h.name+'! Alle '+m.boxes+' Kartons sind drin.');msg('Eingezogen · '+h.name,3000)
}
on13('hud',L=>{let m=moveInfo13();if(!m||inside&&!owned8(inside.door))return;let car=cars.reduce((s,v)=>s+(v.cargo13||0),0);
 rect(4*L,H-24*L,56*L,6.5*L,'#061416dd');txt('UMZUG · GEPACKT '+m.packed+'/'+m.boxes+' · IM AUTO '+car+' · DRIN '+m.done+'/'+m.boxes+(m.phase===1?' · TRÄGST KARTON':''),32*L,H-20.8*L,2.6*L,lime)});
// ——— Paketzustellung: Depot an der Gartenstraße, Pakete verladen, an Haustüren abgeben
const depot13={x:150.5,z:-300,label:'Paketdepot Gartenstraße'};
let parcel13=null;
function parcelJob13(){
 if(parcel13)return tip('Paketzustellung',parcel13.left.length+' Pakete offen · '+parcel13.inCar+' im Wagen · '+(parcel13.carry?'du trägst eins':''),btn('Nächste Adresse',()=>{let q=parcel13.left[0];if(q){objective={...q,label:'Paket · '+q.label};navAt=-1};close()},'main')+btn('Abbrechen',()=>{parcel13=null;objective=null;close()}));
 let n=3+Math.min(3,rank13()),addr=[...houses,flatDoor].filter(h=>delta(h,depot13)>60).sort(()=>Math.random()-.5).slice(0,n).map(h=>({x:h.x,z:h.z,label:h.name||'Gracht 49'}));
 tip('Paketdepot','Lade '+n+' Pakete in einen Wagen (eigenes Auto oder Lieferwagen) und gib sie an den Haustüren ab. '+wage13(22)+' € pro Paket, Bonus bei schneller Zustellung.',btn('Schicht starten',()=>{parcel13={left:addr,inDepot:n,inCar:0,carry:false,start:t,paid:0};close();msg('Pakete am Depot nehmen und einladen')},'main')+btn('Zurück',close),'Rang · '+ranks13[rank13()][0])
}
on13('act',()=>{
 if(mode!=='road'||P.drive||inside)return;
 let mv=moveAct13();if(mv)return mv;
 if(delta(P,depot13)<4){if(parcel13&&parcel13.inDepot>0&&!parcel13.carry)return {text:'Paket nehmen',task:()=>{parcel13.inDepot--;parcel13.carry=true;msg('Paket tragen · zum Wagen')}};return {text:'Paketdepot',task:parcelJob13}}
 if(parcel13){let p=parcel13;
  let v=cars.filter(c=>c.on&&!c.moving&&(c===cars[0]||c.own)&&delta(P,c)<4.6).sort((a,b)=>delta(P,a)-delta(P,b))[0];
  let q=p.left.find(a=>delta(P,a)<3.2);
  if(p.carry&&q)return {text:'Abgeben',task:()=>{p.carry=false;p.left=p.left.filter(a=>a!==q);let fast=t-p.start<p.left.length*90+200,pay=wage13(22)+(fast?6:0);p.paid+=pay;earn13(pay,'Paket');msg('Zugestellt · +'+pay+' €');
   if(!p.left.length){workDone13('Paketzustellung',wage13(30),30+p.paid/10);parcel13=null;objective=null;text13('Paketdepot','Schicht beendet. Zusätzlich '+wage13(30)+' € Schichtbonus.')}else{objective={...p.left[0],label:'Paket · '+p.left[0].label};navAt=-1}}};
  if(p.carry&&v&&(v.cargo13||0)<cap13(v))return {text:'Paket einladen',task:()=>{p.carry=false;p.inCar++;v.cargo13=(v.cargo13||0)+1;v.parcels13=(v.parcels13||0)+1;msg(p.inDepot?'Im Wagen · weitere Pakete holen':'Alle geladen · Los geht’s');if(!p.inDepot){objective={...p.left[0],label:'Paket · '+p.left[0].label};navAt=-1}}};
  if(!p.carry&&v&&(v.parcels13||0)>0&&p.left.some(a=>delta(v,a)<45))return {text:'Paket nehmen',task:()=>{v.parcels13--;v.cargo13=Math.max(0,(v.cargo13||1)-1);p.inCar--;p.carry=true;msg('Zur Haustür tragen')}};
 }
});
on13('hud',L=>{if(!parcel13||inside)return;txt('PAKETE · '+parcel13.left.length+' OFFEN · '+parcel13.inCar+' IM WAGEN'+(parcel13.carry?' · TRÄGST PAKET':''),W/2,H*.8,3*L,lime);if(mode==='road'&&parcel13.inDepot>0)pin8(depot13,2.4,'DEPOT')});
on13('tick',()=>{if(crate11&&parcel13?.carry&&mode==='road'&&!P.drive&&!inside)crate11.visible=true});
// ——— Taxi: mit einem beliebigen Wagen Fahrgäste aufnehmen und absetzen
let taxi13job=null;
function taxiJob13(){
 if(rank13()<1)return msg('Taxi ab Rang „Fahrer“ · erst Pakete ausfahren');
 if(!P.drive)return msg('Steig erst in ein Auto');
 let stops=[...destinations,{...stadiumGate},{...theaterDoor13},{...bankDoor13},{x:station8.x,z:station8.z,label:'Rheydt Hbf'},{...market,label:'Markt'}];
 let a=stops.filter(s=>delta(P,s)>60&&delta(P,s)<450).sort(()=>Math.random()-.5),from=a[0],to=a.find(s=>delta(s,from)>150)||a[1];
 taxi13job={from,to,stage:0,hp:P.drive.hp,start:0};objective={...from,label:'Taxi · Fahrgast abholen'};navAt=-1;close();msg('Fahrgast wartet · '+from.label)
}
on13('tick',()=>{let j=taxi13job;if(!j||mode!=='road')return;
 if(!P.drive){if(j.stage===1){taxi13job=null;objective=null;msg('Fahrgast ist ausgestiegen · Fahrt abgebrochen')}return}
 if(j.stage===0&&delta(P,j.from)<9&&Math.abs(P.drive.speed)<2){j.stage=1;j.start=t;j.hp=P.drive.hp;objective={...j.to,label:'Taxi · '+j.to.label};navAt=-1;msg('Fahrgast eingestiegen · '+j.to.label)}
 if(j.stage===1&&delta(P,j.to)<9&&Math.abs(P.drive.speed)<2){let d=delta(j.from,j.to),dmg=j.hp-P.drive.hp,pay=wage13(8+d*.12)-Math.round(dmg*2);let tip=t-j.start<d/9?Math.round(pay*.2):0;workDone13('Taxi',Math.max(5,pay+tip),20);msg('Fahrt beendet · +'+Math.max(5,pay+tip)+' €'+(tip?' inkl. Trinkgeld':''),3000);taxi13job=null;objective=null}
});
// ——— Werkstatt-Job: Reparatur in richtiger Reihenfolge
function mechanicJob13(){
 if(rank13()<1)return msg('Werkstatt-Job ab Rang „Fahrer“');
 let steps=['Wagenheber','Rad ab','Bremse tauschen','Rad dran','Probefahrt'],order=[...steps].sort(()=>Math.random()-.5),done=[];
 const pick=s=>{if(s!==steps[done.length]){close();return msg('Falsche Reihenfolge · Meister übernimmt')}done.push(s);if(done.length===steps.length){close();workDone13('Werkstatt',wage13(85),35);return msg('Bremsen erneuert · +'+wage13(85)+' €')}show13()};
 const show13=()=>tip('Werkstatt-Auftrag','Bremsen vorne tauschen. Wähle den nächsten Schritt. Erledigt: '+(done.join(' → ')||'–'),order.filter(s=>!done.includes(s)).map(s=>btn(s,()=>pick(s),'mini')).join('')+btn('Abbrechen',close),'Werkstatt Gartenstraße');show13()
}
// ——— Wachdienst nachts: Kontrollpunkte zu Fuß ablaufen, Eindringlinge möglich
let guard13job=null;
function guardJob13(){
 if(rank13()<2)return msg('Wachdienst ab Rang „Fachkraft“');let h=clock13().h;if(h>=6&&h<20)return msg('Wachdienst nur abends und nachts (20–6 Uhr)');
 guard13job={pts:[theaterDoor13,{...market,label:'Markt'},bankDoor13,{x:shopDoor.x,z:shopDoor.z,label:'Kiosk'}].map(p=>({x:p.x,z:p.z,label:p.label})),i:0,until:t+260};objective={...guard13job.pts[0],label:'Kontrolle · '+guard13job.pts[0].label};navAt=-1;close();msg('Vier Kontrollpunkte in 4:20 min')
}
on13('tick',()=>{let j=guard13job;if(!j||mode!=='road')return;if(t>j.until){guard13job=null;objective=null;return msg('Schicht verpatzt · zu langsam')}
 if(!P.drive&&delta(P,j.pts[j.i])<4){j.i++;if(Math.random()<.3)ambush8();if(j.i>=j.pts.length){guard13job=null;objective=null;return workDone13('Wachdienst',wage13(140),45),msg('Schicht beendet · +'+wage13(140)+' €')}objective={...j.pts[j.i],label:'Kontrolle · '+j.pts[j.i].label};navAt=-1}});
on13('hud',L=>{if(guard13job&&mode==='road')txt('WACHDIENST · '+Math.ceil(guard13job.until-t)+' S · PUNKT '+(guard13job.i+1)+'/4',W/2,H*.8,3*L,lime)});
// Jobs-App
function jobsApp13(){
 let r=rank13(),n=ranks13[r],next=ranks13[r+1];
 handset('<h3>Jobs</h3><div class="list8"><article>Rang <strong>'+n[0]+'</strong>Erfahrung '+save.career13.xp+(next?' / '+next[1]+' bis „'+next[0]+'“':'')+' · Lohn ×'+n[2]+'</article>'
  +btn('<span>Kurier zu Fuß</span><b>'+wage13(90)+' € ›</b>',()=>errands(false))
  +btn('<span>Paketzustellung</span><b>Depot ›</b>',()=>{navigate8(depot13);msg('Zum Paketdepot')})
  +btn('<span>Taxi fahren'+(r<1?' · ab Fahrer':'')+'</span><b>›</b>',taxiJob13)
  +btn('<span>Werkstatt'+(r<1?' · ab Fahrer':'')+'</span><b>›</b>',()=>delta(P,garageSpot13)<8?mechanicJob13():(navigate8(garageSpot13),msg('Zur Werkstatt')))
  +btn('<span>Wachdienst'+(r<2?' · ab Fachkraft':'')+'</span><b>›</b>',guardJob13)
  +btn('<span>Kellnern im Theater</span><b>›</b>',()=>{navigate8(theaterDoor13);msg('Zum Theater')})
  +btn('<span>Nachtaufträge</span><b>›</b>',()=>jobs())
  +'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
