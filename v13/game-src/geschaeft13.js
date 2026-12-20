// V13 · Eigene Geschäfte: Kiosk am Markt oder Supermarkt kaufen, Ware bestellen oder am Großmarkt holen,
// Kartons öffnen, Regale füllen, Preise festlegen, selbst kassieren, Personal einstellen, ausbauen,
// Sicherheit, Diebstahl und Überfälle, Tagesbilanz und begrenzter Betrieb, während du offline bist.
save.biz13??={};
const cats13=[['Getränke',.9,1.6],['Snacks',.7,1.4],['Backwaren',.5,1.1],['Haushalt',1.4,2.6]]; // Name, Einkauf, Richtpreis
const bizTypes13={kiosk:{name:'Kiosk am Markt',price:45000,rent:35,shelf:60,store:120,traffic:1},super:{name:'Supermarkt Rheydt',price:185000,rent:120,shelf:160,store:400,traffic:2.4}};
const superDoor13={x:-80,z:44,label:'Supermarkt Rheydt',kind:'super13',yaw:PI};
const wholesale13={x:-322,z:610,label:'Großmarkt Rheydt'};
function biz13(k){return save.biz13[k]}
function newBiz13(k){let b=bizTypes13[k];return save.biz13[k]={k,shelf:cats13.map(()=>10),store:cats13.map(()=>0),boxes:0,boxCat:0,price:cats13.map(()=>1),cash:0,safe:0,staff:{cashier:0,stocker:0,guard:0},sec:{cam:0,alarm:0,safe:0},level:0,rating:60,day:{rev:0,cost:0,sold:0,stolen:0},orders:[],seen:Date.now()}}
function cap13b(b){let t=bizTypes13[b.k];return {shelf:Math.round(t.shelf*(1+b.level*.5)),store:Math.round(t.store*(1+b.level*.5))}}
// Nachfrage: Tageszeit, Ruf, Preisniveau und Wetter
function demand13(b,i){let h=clock13().h,base=h<6?.1:h<9?.6:h<12?1:h<14?1.3:h<18?1:h<22?.8:.3,p=b.price[i];return base*bizTypes13[b.k].traffic*(b.rating/60)*Math.max(.05,1.6-p*.7)*(i===0&&save.weather===1?1.3:1)}
function sell13(b,dt,auto){
 let sold=0;for(let i=0;i<4;i++){let want=demand13(b,i)*dt/22*(auto?.65:1);if(Math.random()<want&&b.shelf[i]>0){b.shelf[i]--;let p=cats13[i][2]*b.price[i];b.cash+=p;b.day.rev+=p;b.day.sold++;sold++}}
 // Ladendiebstahl, weniger mit Kamera und Wachpersonal
 if(Math.random()<dt*.004*(1-b.sec.cam*.5)*(1-b.staff.guard*.6)){let i=Math.floor(Math.random()*4);if(b.shelf[i]>0){b.shelf[i]--;b.day.stolen++}}
 return sold
}
on13('tick',dt=>{
 for(let k in save.biz13){let b=save.biz13[k],here=inside?.door?.kind===(k==='kiosk'?'kiosk':'super13');
  b.seen=Date.now();
  // Personal: Kassierer verkauft, Lagerist füllt Regale aus dem Lager
  if(!here&&b.staff.cashier)sell13(b,dt,true);
  if(here)sell13(b,dt,false);
  if(b.staff.stocker&&Math.random()<dt*.2){let c=cap13b(b);for(let i=0;i<4;i++)if(b.shelf[i]<c.shelf/4&&b.store[i]>0){let n=Math.min(6,b.store[i]);b.store[i]-=n;b.shelf[i]+=n}}
  // Lieferungen kommen nach zwei Spielstunden als Kartons ins Lager
  b.orders=b.orders.filter(o=>{if(save.time11>=o.at){b.boxes+=o.n;b.boxCats=(b.boxCats||[]).concat(Array(o.n).fill(o.cat));text13(bizTypes13[k].name,o.n+' Kartons '+cats13[o.cat][0]+' geliefert. Im Lager öffnen und einräumen.');return false}return true});
  // Überfall, wenn du im Laden bist und viel Bargeld in der Kasse liegt
  if(here&&b.cash>250&&!b.robber&&Math.random()<dt*.0016*(1-b.staff.guard*.7))b.robber={until:t+14};
 }
});
on13('day',d=>{
 for(let k in save.biz13){let b=save.biz13[k],T=bizTypes13[k],wage=b.staff.cashier*85+b.staff.stocker*70+b.staff.guard*95,cost=T.rent*(1+b.level*.4)+wage;
  let rev=Math.round(b.day.rev),profit=Math.round(rev-cost);b.cash-=cost;
  // Ruf: volle Regale und faire Preise heben ihn, leere Regale und Wucher senken ihn
  let empty=b.shelf.filter(s=>s<3).length,pricey=b.price.filter(p=>p>1.3).length;b.rating=clamp(b.rating+3-empty*3-pricey*2,10,100);
  text13(T.name,'Tag '+(d-1)+': Umsatz '+euro13(rev)+', Kosten '+euro13(cost)+', '+(profit>=0?'Gewinn ':'Verlust ')+euro13(Math.abs(profit))+'. '+b.day.sold+' verkauft, '+b.day.stolen+' gestohlen. Ruf '+Math.round(b.rating)+'.');
  b.day={rev:0,cost:0,sold:0,stolen:0};
  // Konkurrenz: ein neuer Laden in der Nähe senkt kurzzeitig die Kundschaft
  if(Math.random()<.08){b.rating-=8;text13(T.name,'Gegenüber hat ein Discounter eröffnet. Die Kundschaft wird weniger, gute Preise helfen.')}
 }
});
// Offline: Mit Kassierer läuft der Laden bis zu 8 Spielstunden weiter, mit halber Leistung
on13('boot',()=>{for(let k in save.biz13){let b=save.biz13[k],gone=(Date.now()-(b.seen||Date.now()))/1000;if(gone>120&&b.staff.cashier){let sec=Math.min(gone,480),before=b.cash;for(let s=0;s<sec;s+=5)sell13(b,2.5,true);text13(bizTypes13[k].name,'Während du weg warst: '+euro13(b.cash-before)+' Umsatz.')}}});
// Verwaltung (Büro im Laden oder Handy)
function office13(k){
 let b=biz13(k),T=bizTypes13[k],c=cap13b(b);
 tip(T.name,'Kasse '+euro13(b.cash)+' · Tresor '+euro13(b.safe)+' · Ruf '+Math.round(b.rating)+' · Stufe '+(b.level+1)+'<br>Regale '+b.shelf.map((s,i)=>cats13[i][0]+' '+s).join(' · ')+' (je max. '+Math.round(c.shelf/4)+')<br>Lager '+b.store.map(s=>s).join('/')+' · Kartons '+b.boxes,
 '<div class="sheet">'+btn('Ware bestellen',()=>order13(k),'mini')+btn('Preise',()=>prices13b(k),'mini')+btn('Personal',()=>staff13(k),'mini')+btn('Sicherheit',()=>security13(k),'mini')+btn('Ausbauen',()=>upgrade13(k),'mini')
 +btn('Kasse leeren · '+euro13(b.cash),()=>{let n=Math.floor(b.cash);if(n<=0)return;b.cash-=n;earn13(n,T.name);office13(k)},'mini')+(b.sec.safe?btn('In den Tresor',()=>{b.safe+=Math.floor(b.cash);b.cash-=Math.floor(b.cash);persist();office13(k)},'mini'):'')
 +btn('Laden verkaufen · '+euro13(T.price*(.7+b.level*.15)),()=>tip('Verkaufen?','Der Laden wird für '+euro13(T.price*(.7+b.level*.15))+' verkauft.',btn('Verkaufen',()=>{earn13(T.price*(.7+b.level*.15)+b.cash+b.safe,'Verkauf '+T.name);delete save.biz13[k];persist();close()},'main')+btn('Zurück',()=>office13(k))),'mini')+btn('Zurück',close,'main mini')+'</div>','Büro · '+euro13(save.money))
}
function order13(k){
 let b=biz13(k);tip('Ware bestellen','Karton à 12 Stück. Lieferung in 2 Spielstunden. Am Großmarkt mit Transporter abgeholt ist es 25 % günstiger.',
 cats13.map(([n,buy],i)=>[2,5].map(q=>btn(q+'× '+n+' · '+euro13(q*12*buy),()=>{if(!pay13(q*12*buy,'Ware '+n))return;b.orders.push({cat:i,n:q,at:save.time11+120});b.day.cost+=q*12*buy;persist();msg('Bestellt · Lieferung gegen '+String(Math.floor((save.time11+120)/60%24)).padStart(2,'0')+':00')},'mini')).join('')).join('')+btn('Zurück',()=>office13(k)),'Großhandel')
}
function prices13b(k){let b=biz13(k);tip('Preise','Faktor auf den Richtpreis. Günstiger lockt Kunden, teurer bringt mehr pro Stück.',cats13.map(([n,,ref],i)=>btn(n+' · '+(ref*b.price[i]).toFixed(2)+' € (×'+b.price[i].toFixed(1)+')',()=>{b.price[i]=b.price[i]>=1.6?.8:Math.round((b.price[i]+.1)*10)/10;persist();prices13b(k)},'mini')).join('')+btn('Zurück',()=>office13(k)))}
function staff13(k){let b=biz13(k);tip('Personal','Löhne werden täglich abgerechnet. NPC-Personal arbeitet auch, wenn du weg bist.',[['cashier','Kassierer',85],['stocker','Lagerist',70],['guard','Sicherheitskraft',95]].map(([id,n,w])=>btn(n+' · '+(b.staff[id]?'entlassen':'einstellen ('+w+' €/Tag)'),()=>{b.staff[id]=b.staff[id]?0:1;persist();staff13(k)},'mini')).join('')+btn('Zurück',()=>office13(k)))}
function security13(k){let b=biz13(k);tip('Sicherheit','Kamera senkt Ladendiebstahl, Alarm ruft bei Überfällen die Polizei, Tresor schützt Bargeld.',[['cam','Kamera',1200],['alarm','Alarmanlage',2400],['safe','Tresor',3500]].map(([id,n,p])=>btn(n+(b.sec[id]?' ✓':' · '+euro13(p)),()=>{if(b.sec[id])return;if(pay13(p,n)){b.sec[id]=1;persist();security13(k)}},'mini')).join('')+btn('Zurück',()=>office13(k)))}
function upgrade13(k){let b=biz13(k),T=bizTypes13[k],p=Math.round(T.price*.25*(b.level+1));if(b.level>=3)return msg('Voll ausgebaut');tip('Ausbauen','Mehr Regale und Lager, mehr Kundschaft. Stufe '+(b.level+2)+' für '+euro13(p)+'. Miete steigt um 40 %.',btn('Ausbauen',()=>{if(pay13(p,'Ausbau')){b.level++;b.rating+=5;persist();office13(k)}},'main')+btn('Zurück',()=>office13(k)))}
// Im Laden: Lager (Karton öffnen), Regale füllen, Kasse (Wechselgeld), Büro
let carry13b=null,customer13=null;
function stock13(k){
 let b=biz13(k);if(carry13b)return msg('Du trägst schon einen Karton');if(!b.boxes)return msg('Keine Kartons im Lager · Ware bestellen');
 let cat=(b.boxCats||[]).shift()??0;b.boxes--;carry13b={cat,n:12};persist();msg('Karton '+cats13[cat][0]+' geöffnet · zum passenden Regal tragen')
}
function fill13(k,i){let b=biz13(k),c=cap13b(b);if(!carry13b){if(b.store[i]>0){let n=Math.min(12,b.store[i],Math.round(c.shelf/4)-b.shelf[i]);b.store[i]-=n;b.shelf[i]+=n;return msg(cats13[i][0]+' aus dem Lager aufgefüllt')}return msg('Erst einen Karton aus dem Lager holen')}
 if(carry13b.cat!==i)return msg('Falsches Regal · Karton ist '+cats13[carry13b.cat][0]);let room=Math.round(c.shelf/4)-b.shelf[i];if(room<=0){b.store[i]+=carry13b.n;carry13b=null;return msg('Regal voll · Rest ins Lager')}
 let n=Math.min(room,carry13b.n);b.shelf[i]+=n;carry13b.n-=n;if(carry13b.n<=0){carry13b=null;msg('Regal gefüllt')}else{b.store[i]+=carry13b.n;carry13b=null;msg('Regal voll · Rest ins Lager')}persist()}
function till13(k){
 let b=biz13(k);if(b.robber)return robbery13(k);
 let total=(2+Math.random()*18),paid=[5,10,20,50].find(v=>v>total)||50,right=paid-total;
 let opts=[right,right+1,Math.max(0,right-.5)].sort(()=>Math.random()-.5);
 tip('Kasse','Einkauf '+total.toFixed(2)+' € · Kunde gibt '+paid+' €. Wie viel Wechselgeld?',opts.map(v=>btn(v.toFixed(2)+' €',()=>{if(Math.abs(v-right)<.01){b.cash+=total;b.day.rev+=total;b.day.sold++;b.rating=Math.min(100,b.rating+.4);msg('Richtig · Kunde zufrieden')}else{b.cash+=total-(v-right);b.rating=Math.max(10,b.rating-1.5);msg(v>right?'Zu viel rausgegeben':'Kunde beschwert sich')}persist();close()},'mini')).join('')+btn('Zurück',close),bizTypes13[k].name)
}
function robbery13(k){
 let b=biz13(k);
 tip('Überfall!','Ein Maskierter verlangt die Kasse ('+euro13(b.cash)+').'+(b.sec.alarm?' Die Alarmanlage ist scharf.':''),btn('Geld geben',()=>{b.robber=null;b.cash=0;if(b.sec.alarm)text13('Polizei MG','Alarm aus '+bizTypes13[k].name+'. Täter flüchtig, Streife fährt hin.');persist();close();msg('Kasse leer · Niemand verletzt')},'main')+btn('Wehren',()=>{b.robber=null;let win=Math.random()<.45+save.fit13.str*.03;if(win){earn13(60,'Belohnung');stat13('fights');msg('Räuber überwältigt · Polizei dankt mit 60 €')}else{P.hp=Math.max(20,P.hp-35);b.cash=Math.round(b.cash*.4);msg('Verletzt · Er flieht mit einem Teil der Kasse')}persist();close()}),'Laden')
}
// Kauf und Zugang
function bizDoor13(k){
 let b=biz13(k),T=bizTypes13[k];if(b)return false;
 tip(T.name+' kaufen?','Kaufpreis '+euro13(T.price)+', Miete '+euro13(T.rent)+' pro Spieltag. Du bekommst die Schlüssel, das Lager ist leer.',btn('Kaufen · '+euro13(T.price),()=>{if(!pay13(T.price,'Kauf '+T.name))return;newBiz13(k);persist();close();text13(T.name,'Herzlichen Glückwunsch! Bestell Ware und füll die Regale. Büro, Lager, Regale und Kasse findest du im Laden.')},'main')+btn('Nur einkaufen',()=>{close();enterBuilding(k==='kiosk'?shopDoor:superDoor13)})+btn('Zurück',close));return true
}
function shopApp13(){
 let own=Object.keys(save.biz13);
 handset('<h3>Geschäft</h3><div class="list8">'+(own.length?own.map(k=>{let b=save.biz13[k];return btn('<span>'+bizTypes13[k].name+'</span><b>'+euro13(b.cash)+' ›</b>',()=>office13(k))}).join(''):'<article>Du hast noch keinen Laden. Der Kiosk am Markt kostet '+euro13(bizTypes13.kiosk.price)+', der Supermarkt '+euro13(bizTypes13.super.price)+'.</article>')
  +btn('<span>Kiosk am Markt</span><b>Route ›</b>',()=>navigate8(shopDoor))+btn('<span>Supermarkt Rheydt</span><b>Route ›</b>',()=>navigate8(superDoor13))+btn('<span>Großmarkt (Abholung)</span><b>Route ›</b>',()=>navigate8(wholesale13))+btn('<span>Möbelhaus</span><b>›</b>',furnMenu13)+'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
// Großmarkt: Ware selbst holen, Kartons in einen Wagen laden, beim eigenen Laden ausladen
let pickup13=null;
function wholesaleMenu13(){
 let own=Object.keys(save.biz13);if(!own.length)return msg('Großmarkt nur für Gewerbekunden');
 tip('Großmarkt Rheydt','25 % günstiger als Lieferung. Kartons in einen Wagen laden und am Laden ausliefern.',cats13.map(([n,buy],i)=>btn('5× '+n+' · '+euro13(5*12*buy*.75),()=>{if(!pay13(5*12*buy*.75,'Großmarkt'))return;pickup13={cat:i,n:5,biz:own[0]};close();msg('5 Kartons bereit · Mit einem Wagen hier vorfahren und einladen')},'mini')).join('')+btn('Zurück',close),'Großhandel')
}
on13('act',()=>{
 if(mode!=='road'||inside)return;
 if(!P.drive&&delta(P,wholesale13)<5){if(pickup13&&!pickup13.loaded){let v=cars.filter(c=>c.on&&!c.moving&&(c===cars[0]||c.own)&&delta(P,c)<8)[0];if(v)return {text:'Einladen',task:()=>{if(cap13(v)<pickup13.n)return msg('Zu klein · Transporter oder Kombi nehmen');pickup13.loaded=v;v.cargo13=(v.cargo13||0)+pickup13.n;msg('Geladen · zum Laden fahren')}}}return {text:'Großmarkt',task:wholesaleMenu13}}
 if(!P.drive&&pickup13?.loaded){let k=pickup13.biz,door=k==='kiosk'?shopDoor:superDoor13,v=pickup13.loaded;if(delta(P,door)<6&&delta(v,door)<25)return {text:'Ausliefern',task:()=>{let b=biz13(k);b.boxes+=pickup13.n;b.boxCats=(b.boxCats||[]).concat(Array(pickup13.n).fill(pickup13.cat));v.cargo13=Math.max(0,(v.cargo13||0)-pickup13.n);pickup13=null;persist();msg('Kartons im Lager')}}}
 if(!P.drive){let k=delta(P,shopDoor)<2.6?'kiosk':delta(P,superDoor13)<2.6?'super':null;if(k&&!biz13(k)&&soloWalk())return {text:'Laden',task:()=>bizDoor13(k)}}
});
on13('enter',door=>{
 let i=inside,k=door.kind==='kiosk'?'kiosk':door.kind==='super13'?'super':null;if(!i||!k)return;
 i.points=i.points.filter(p=>!p.biz13);
 let b=biz13(k);if(!b)return;
 i.points.push({x:-3.4,z:2.6,label:'Lager',task:()=>stock13(k),r:1.6,biz13:1},{x:-3.4,z:-.6,label:'Büro',task:()=>office13(k),r:1.5,biz13:1},{x:0,z:-1.19,label:'Kasse',task:()=>till13(k),r:3.15,biz13:1});
 cats13.forEach(([n],j)=>{let [x,z]=[[3.5,-.6],[3.5,-2.4],[-3.4,-1.2],[-3.4,.7]][j];i.points.push({x,z,label:'Regal '+n,task:()=>fill13(k,j),r:1.3,biz13:1})});
 i.points=i.points.filter(p=>p.biz13||!['Kasse','Regal'].includes(p.label));
});
on13('hud',L=>{
 let k=inside?.door?.kind==='kiosk'?'kiosk':inside?.door?.kind==='super13'?'super':null,b=k&&biz13(k);if(!b)return;
 rect(W-60*L,15*L,56*L,14*L,'#071c1def');txt('KASSE '+euro13(b.cash)+' · RUF '+Math.round(b.rating),W-32*L,19*L,3*L,lime);
 txt(b.shelf.map((s,i)=>cats13[i][0].slice(0,4)+' '+s).join(' · '),W-32*L,23.5*L,2.4*L);txt('Kartons '+b.boxes+(carry13b?' · trägst '+cats13[carry13b.cat][0]+' ('+carry13b.n+')':''),W-32*L,27*L,2.4*L,'#ffd98a');
 if(b.robber){txt('ÜBERFALL! ZUR KASSE',W/2,H*.3,5*L,'#ff8a6a');if(t>b.robber.until){b.robber=null;b.cash=0;msg('Der Räuber ist mit der Kasse weg')}}
});
on13('boot',()=>{portals.push(superDoor13);freeSpot13(superDoor13);superDoor13.yaw=Math.atan2(superDoor13.x+80,-(superDoor13.z-44));freeSpot13(wholesale13)});
