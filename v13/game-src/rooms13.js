// V13 · Innenräume: Bankfiliale (Konto, Kredit, Überfall mit Tresor), Theater (Abendkasse, Vorstellung,
// Kellnerjob, Überfall auf die Kasse) und mehrstufige Ladenüberfälle mit Hinterzimmer.
save.bank13??={acc:0,loan:0};
const rooms13={bank13:()=>bankRoom13(),theater13:()=>theaterRoom13()};
function shell13(wall,floor,sg){
 let room=new T.Scene(),g=obj(room),limits=[],points=[],B=(...a)=>box(g,...a),stop=(x,z,w,d)=>limits.push({x,z,w:w*.5+.27,d:d*.5+.27});
 B(0,-.08,0,10.2,.16,8.2,floor,'wall');B(0,3.08,0,10.2,.16,8.2,0xf3ebdf);
 for(let s of [-1,1]){B(0,1.5,s*4.06,10,3,.12,wall,'plaster');B(s*5.06,1.5,0,.12,3,8,wall,'plaster')}
 B(0,1.12,3.915,1.29,2.24,.16,0x20272a);B(0,1.09,3.819,1.126,2.18,.052,0x856448);sign(g,0,1.68,3.77,.65,.16,'AUSGANG','#243d37','#ffffff',PI);
 sign(g,0,2.45,-3.95,4.4,.7,sg[0],sg[1],sg[2]);
 room.add(new T.HemisphereLight(0xfff9f1,0x9d8a76,1.7));let l=new T.PointLight(0xffe6c4,14,10);l.position.set(0,2.8,0);room.add(l);
 return {room,g,limits,points,B,stop,point:(x,z,label,task,r=1.7)=>points.push({x,z,label,task,r})}
}
function bankRoom13(){
 let s=shell13(0xe9e6df,0xbfc3c4,['BANK  ·  FILIALE RHEYDT','#c4161c','#ffffff']),{B,g,stop,point}=s;
 B(0,.55,-1.6,7.6,1.1,.7,0xd9d6cf);B(0,1.14,-1.6,7.7,.06,.8,0x8c9398);stop(0,-1.6,7.6,.7);
 let glass=new T.MeshStandardMaterial({color:0x9fc4d8,transparent:true,opacity:.22});B(0,1.9,-1.6,7.6,1.5,.04,glass);
 for(let x of [-1.6,1.6]){B(x,1.3,-1.25,.6,.3,.04,0x1d2a33);}
 let teller=person(0x2f4a63);streetWear(teller,0x2f4a63);scene.remove(teller.root);s.room.add(teller.root);humans.splice(humans.indexOf(teller),1);teller.root.position.set(-1.6,0,-2.5);teller.actions[0].play();s.room.userData.clerk=teller;
 mesh(g,new T.CylinderGeometry(1.1,1.1,.3,32),3.2,1.3,-3.88,mat(0x8c9398,'metal')).rotation.x=PI/2;mesh(g,new T.CylinderGeometry(.18,.18,.4,16),3.2,1.3,-3.68,mat(0x3a4144,'metal')).rotation.x=PI/2;
 B(-4.85,1.1,1.6,.3,1.6,.9,0x2f3437);B(-4.68,1.4,1.6,.04,.5,.6,0x48d1ff,'lit');
 for(let i=0;i<3;i++){B(2+i*.9,.45,2.2,.6,.08,.6,0x3b4a55);B(2+i*.9,.75,2.48,.6,.55,.06,0x3b4a55)}
 for(let x of [-3,3])B(x,2.95,0,.25,.15,.25,0x111418);
 point(-1.6,-.9,'Schalter',bankDesk13,1.6);point(-4.2,1.6,'Geldautomat',atm13,1.5);point(2.6,-2.6,'Tresor',vault13,1.3);
 batch(g);return s
}
function theaterRoom13(){
 let s=shell13(0x6b2a2e,0x3a2c26,['THEATER  RHEYDT  ·  FOYER','#2b1a1c','#f2d6a2']),{B,g,stop,point}=s;
 B(0,1.5,-3.98,7,2.9,.06,0x8c1d22);for(let i=-3;i<=3;i++)B(i,1.5,-3.93,.12,2.9,.04,0x6e161b);
 B(-3.3,.55,-1.2,2.4,1.1,.7,0x4a3428);B(-3.3,1.12,-1.2,2.5,.06,.8,0xc49a3a);stop(-3.3,-1.2,2.4,.7);sign(g,-3.3,1.9,-1.55,2.2,.35,'ABENDKASSE','#c49a3a','#2b1a1c');
 B(3.3,.55,-1.2,2.4,1.1,.7,0x2b1a1c);B(3.3,1.12,-1.2,2.5,.06,.8,0x6b4a3a);stop(3.3,-1.2,2.4,.7);sign(g,3.3,1.9,-1.55,2,.35,'BAR','#2b1a1c','#f2d6a2');
 for(let j=0;j<6;j++)orb(g,2.5+j*.32,1.3,-1.4,.05,.12,.05,[0x6b1d1d,0xd8c27a,0x3f6b3a][j%3]);
 [[-2.5,1.7],[2.5,1.7],[-1.3,.3],[1.3,.3]].forEach(([x,z],i)=>{pole(g,x,.38,z,.35,.05,0x2b1a1c);pole(g,x,.2,z,.05,.4,0x111111);for(let a=0;a<3;a++){let r=a*2.1;B(x+Math.sin(r)*.6,.25,z+Math.cos(r)*.6,.35,.5,.35,0x6b2a2e)}sign(g,x,.9,z,.5,.25,'TISCH '+(i+1),'#2b1a1c','#f2d6a2');stop(x,z,.9,.9)});
 point(-3.3,-.4,'Abendkasse',boxOffice13,1.5);point(3.3,-.4,'Bar',bar13,1.5);point(0,-3.2,'Bühne',show13,1.6);
 [[-2.5,1.7],[2.5,1.7],[-1.3,.3],[1.3,.3]].forEach(([x,z],i)=>point(x+(x<0?.95:-.95),z+.6,'Tisch '+(i+1),()=>serve13(i+1),1.05));
 batch(g);return s
}
// ——— Bank: Konto (sicher vor Festnahme und Raids), Kredit, Zinsen
function atm13(){
 let a=save.bank13;tip('Geldautomat','Kontostand '+euro13(a.acc)+' · Bargeld '+euro13(save.money)+'. Geld auf dem Konto ist bei Festnahme und Raids sicher.',
 [[100,'100 € einzahlen'],[1e9,'Alles einzahlen'],[-100,'100 € abheben'],[-1e9,'Alles abheben']].map(([v,n])=>btn(n,()=>{let x=v>0?Math.min(save.money,v):-Math.min(a.acc,-v);a.acc+=x;save.money-=x;persist();atm13()},'mini')).join('')+btn('Fertig',close,'main mini'),'Bank · Filiale Rheydt')
}
function bankDesk13(){
 let a=save.bank13,max=5000+rank13()*2500;
 tip('Schalter','„Guten Tag, was kann ich für Sie tun?“ Konto '+euro13(a.acc)+(a.loan?' · Kredit '+euro13(a.loan)+' (0,6 % pro Tag)':'')+'.',
 (a.loan<max?btn('Kredit 2.000 €',()=>{if(a.loan+2000>max)return msg('Kreditrahmen erreicht ('+euro13(max)+')');a.loan+=2000;earn13(2000,'Kredit');bankDesk13()},'mini'):'')
 +(a.loan?btn('Kredit tilgen · '+euro13(Math.min(a.loan,save.money)),()=>{let n=Math.min(a.loan,save.money);if(n<=0)return;a.loan-=n;save.money-=n;persist();bankDesk13()},'mini'):'')
 +btn('Überfall',robBank13,'mini')+btn('Zurück',close,'main mini'),'Bank · Filiale Rheydt')
}
on13('day',()=>{let a=save.bank13;if(a.acc>0)a.acc=Math.round(a.acc*1.0005*100)/100;if(a.loan>0){a.loan=Math.round(a.loan*1.006);if(a.loan>(5000+rank13()*2500)*1.5)text13('Bank · Filiale Rheydt','Ihr Kredit ist stark überzogen. Bitte zeitnah tilgen.')}});
// Banküberfall: Kassierer bedrohen, optional Tresor knacken, dann mit hoher Fahndung fliehen
let heist13=null;
function robBank13(){
 if(save.bankRob13&&save.time11-save.bankRob13<4320)return msg('Die Bank ist noch in Alarmbereitschaft · in ein paar Tagen');
 if(!save.kit.length)return msg('Ohne Waffe nimmt dich hier keiner ernst');
 heist13={stage:1,start:t,cash:0,alarm:t+(save.maskOn13?45:30)};close();msg('Waffe ziehen · Halte „Schalter“ gedrückt, bis die Kasse aufgeht',3200)
}
function vault13(){
 if(!heist13||heist13.stage<2)return msg('Der Tresor ist zeitgesteuert verschlossen');
 let s={hits:0,miss:0,at:t};const step=()=>{let p=(Math.sin((t-s.at)*5)+1)/2;
  tip('Tresor knacken','Stift im grünen Bereich treffen. '+s.hits+' / 5 · Fehler '+s.miss+' / 2 · Alarm in '+Math.max(0,Math.ceil(heist13.alarm-t))+' s<br><span style="display:inline-block;width:60vh;height:3vh;background:#24323a;position:relative"><span style="position:absolute;left:44%;width:12%;height:100%;background:#cafa63"></span><span style="position:absolute;left:'+(p*97)+'%;width:1.2vh;height:100%;background:#fff"></span></span>',
  btn('Jetzt',()=>{let q=(Math.sin((t-s.at)*5)+1)/2;if(q>.44&&q<.56)s.hits++;else s.miss++;if(s.hits>=5){let n=6000+Math.floor(Math.random()*6000);heist13.cash+=n;heist13.stage=3;close();return msg('Tresor offen · +'+euro13(n)+' · Raus hier!',3000)}if(s.miss>=2){close();heist13.alarm=Math.min(heist13.alarm,t+3);return msg('Bohrer abgerutscht · Alarm!')}step()},'main')+btn('Lassen',close),'Bank');
  setTimeout(()=>{if(!screen.hidden&&$('screen').textContent.includes('Tresor knacken'))step()},110)};step()
}
on13('tick',dt=>{
 let h=heist13;if(!h)return;
 if(inside?.door?.kind==='bank13'){
  if(h.stage===1&&dist(P.x,P.z,-1.6,-.9)<1.7&&down.use){h.hold=(h.hold||0)+dt;if(h.hold>5){h.stage=2;let n=900+Math.floor(Math.random()*900);h.cash+=n;msg('Kassierer gibt die Lade raus · +'+euro13(n)+' · Tresor hinten rechts',3200)}}
 }else if(h.stage>1&&mode==='road'&&!inside){
  earn13(h.cash,'Banküberfall');save.bankRob13=save.time11;stat13('robbery');note13(null,'Banküberfall');(save.crimes13??=[]).push(['Banküberfall',4,save.time11|0]);
  heat13('Banküberfall',4,save.maskOn13?0:3);wanted(3);wanted(3);if(h.stage===3)wanted(3);msg('Banküberfall · '+euro13(h.cash)+' Beute · Fahndung!',3500);heist13=null
 }else if(h.stage===1&&!inside)heist13=null;
});
on13('hud',L=>{let h=heist13;if(!h||inside?.door?.kind!=='bank13')return;let left=h.alarm-t;
 txt(h.stage===1?'ÜBERFALL · SCHALTER GEDRÜCKT HALTEN '+(h.hold?Math.ceil(5-h.hold)+' S':''):h.stage===2?'TRESOR HINTEN RECHTS ODER RAUS':'RAUS HIER!',W/2,H*.22,4.2*L,'#ff8a6a');
 txt(left>0?'STILLER ALARM IN '+Math.ceil(left)+' S':'POLIZEI UNTERWEGS',W/2,H*.28,3.2*L,'#ffd0c4');
 if(left<=0&&!h.called){h.called=true;h.alarm=t}});
// ——— Theater: Tickets und Vorstellung (Zeitsprung), Abendkasse ausrauben, Kellnern als Job
function boxOffice13(){
 let h=clock13().h,show=h>=18&&h<23;
 tip('Abendkasse',show?'„Heute: Der zerbrochne Krug. Beginn 19:30 Uhr.“':'„Vorverkauf. Die Abendvorstellung beginnt um 19:30 Uhr.“',
 btn('Ticket · 28 €',()=>{if(save.ticket13)return msg('Du hast schon ein Ticket');if(pay13(28,'Theaterticket')){save.ticket13=true;persist();msg('Ticket gekauft · Zur Bühne gehen')}},'mini')
 +(show&&!save.theaterRob13?btn('Kasse ausräumen',()=>{let n=300+Math.floor(Math.random()*600);save.theaterRob13=save.time11;earn13(n,'Abendkasse');stat13('robbery');(save.crimes13??=[]).push(['Raub Theater',2,save.time11|0]);heat13('Raub Theater',2,save.maskOn13?0:2);note13(null,'Raub Theater');close();msg('+'+euro13(n)+' · Raus, bevor die Polizei kommt',3000);setTimeout(()=>{if(inside?.door?.kind==='theater13'||mode==='road')wanted(2)},4000)},'mini'):'')
 +btn('Zurück',close,'main mini'),'Theater Rheydt')
}
function show13(){
 if(!save.ticket13)return msg('Ohne Ticket kein Einlass · Abendkasse');
 save.ticket13=false;save.time11+=120;P.hp=Math.min(100,P.hp+30);rep13(2);persist();close();
 $('world').animate?.([{opacity:0},{opacity:1}],{duration:1400});msg('Vorhang · Zwei Stunden später, bestens unterhalten · +30 LP',3500)
}
on13('day',()=>{if(save.theaterRob13&&save.time11-save.theaterRob13>2880)save.theaterRob13=null});
let waiter13=null;const drinks13=['Wasser','Weißwein','Pils','Sekt','Apfelschorle'];
function bar13(){
 if(!waiter13)return tip('Bar','Kellner-Schicht: 90 Sekunden, Bestellungen aufnehmen, an der Bar holen und am richtigen Tisch servieren. '+wage13(6)+' € pro Getränk plus Trinkgeld.',btn('Schicht starten',()=>{waiter13={until:t+90,orders:[],carry:null,earned:0,next:t+1};close();msg('Achte auf die Bestellungen oben')},'main')+btn('Zurück',close),'Theater Rheydt');
 if(waiter13.carry)return msg('Du trägst schon '+waiter13.carry.d);
 tip('Bar','Was soll es sein?',drinks13.map(d=>btn(d,()=>{waiter13.carry={d};close();msg(d+' auf dem Tablett')},'mini')).join('')+btn('Zurück',close),'Theater Rheydt')
}
function serve13(n){
 let w=waiter13;if(!w)return msg('Bitte an der Bar die Schicht starten');if(!w.carry)return msg('Erst an der Bar ein Getränk holen');
 let o=w.orders.find(o=>o.table===n&&o.d===w.carry.d);
 if(o){let tipp=t-o.at<14?3:t-o.at<25?1:0,pay=wage13(6)+tipp;w.earned+=pay;w.orders=w.orders.filter(q=>q!==o);msg('Serviert · +'+pay+' €'+(tipp?' inkl. Trinkgeld':''))}else{w.earned=Math.max(0,w.earned-2);msg('Falsch serviert · −2 €')}
 w.carry=null
}
on13('tick',()=>{let w=waiter13;if(!w)return;if(inside?.door?.kind!=='theater13'){waiter13=null;return}
 if(t>w.next&&w.orders.length<3){w.orders.push({table:1+Math.floor(Math.random()*4),d:pick(drinks13),at:t});w.next=t+6+Math.random()*5}
 if(t>w.until){workDone13('Kellnern',w.earned,25);msg('Schicht vorbei · '+euro13(w.earned)+' verdient',3000);waiter13=null}});
on13('hud',L=>{let w=waiter13;if(!w)return;rect(W/2-40*L,13*L,80*L,4.5+w.orders.length*4*L+5*L,'#1b0f10e6');txt('KELLNERN · '+Math.ceil(w.until-t)+' S · '+euro13(w.earned)+(w.carry?' · TABLETT: '+w.carry.d:''),W/2,16*L,3*L,'#f2d6a2');
 w.orders.forEach((o,i)=>txt('Tisch '+o.table+': '+o.d+' ('+Math.ceil(t-o.at)+' s)',W/2,20.5*L+i*4*L,2.8*L,t-o.at>20?'#ff8a6a':'#fff'))});
// ——— Ladenüberfall in mehreren Schritten: bedrohen, Kasse leeren, Hinterzimmer durchsuchen, flüchten
let shopRob13=null;
function shopRobbery13(){
 if(Date.now()<(save.lockedUntil||0))return msg('Hier ist gerade zu viel Polizei');
 shopRob13={stage:1,hold:0,cash:0,start:t};close();msg('Halte „Kasse“ gedrückt, bis der Verkäufer öffnet',2600)
}
on13('tick',dt=>{let r=shopRob13;if(!r)return;let i=inside;
 if(i?.door?.kind==='kiosk'||i?.door?.kind==='super13'){
  if(r.stage===1&&dist(P.x,P.z,0,-1.19)<3&&down.use){r.hold+=dt;if(r.hold>3.5){r.stage=2;r.cash+=60+Math.floor(Math.random()*90);msg('Kasse leer · '+euro13(r.cash)+' · Hinterzimmer links hinten durchsuchen oder raus',3000)}}
  if(r.stage===2&&dist(P.x,P.z,-3.4,2.6)<1.4&&down.use&&!r.back){r.back=true;let n=Math.random()<.55?120+Math.floor(Math.random()*180):0;r.cash+=n;msg(n?'Geldkassette gefunden · +'+euro13(n):'Nichts außer Kartons')}
  if(t-r.start>20&&!r.alarm){r.alarm=true;msg('Der Verkäufer hat den Alarmknopf gedrückt!')}
 }else if(mode==='road'&&!inside){if(r.stage>1){earn13(r.cash,'Ladenüberfall');save.lockedUntil=Date.now()+240000;stat13('robbery');(save.crimes13??=[]).push(['Ladenüberfall',2,save.time11|0]);heat13('Ladenüberfall',2,save.maskOn13?0:1);witness13('Raub',2);wanted(r.alarm?3:2);msg('Beute '+euro13(r.cash)+' · Polizei alarmiert',3000)}shopRob13=null}
});
on13('hud',L=>{let r=shopRob13;if(!r||!inside)return;txt(r.stage===1?'ÜBERFALL · KASSE GEDRÜCKT HALTEN':'BEUTE '+euro13(r.cash)+' · HINTERZIMMER ODER RAUS',W/2,H*.22,4*L,'#ff8a6a')});
// Während eines Überfalls öffnet die Taste kein Menü, sondern wird gehalten
function robHold13(){
 if(heist13?.stage===1&&inside?.door?.kind==='bank13'&&dist(P.x,P.z,-1.6,-.9)<1.7)return true;
 if(shopRob13&&shopRob13.stage===1&&dist(P.x,P.z,0,-1.19)<3)return true;
 if(shopRob13&&shopRob13.stage===2&&dist(P.x,P.z,-3.4,2.6)<1.4)return true;
 return false
}
// ——— Stadtaktivitäten an echten Geschäften aus den Kartendaten: Restaurant, Imbiss, Café, Kneipe, Friseur,
// Modegeschäft, Apotheke und Fitnessstudio (Sporthalle). Geöffnet nach Uhrzeit.
const shopSpots13=[],acts13=[];
const actKinds13={restaurant:['Restaurant',11,23],fast_food:['Imbiss',10,24],cafe:['Café',7,19],pub:['Kneipe',17,26],bar:['Bar',19,27],hairdresser:['Friseur',9,19],clothes:['Modegeschäft',10,20],pharmacy:['Apotheke',8,20],gym:['Fitnessstudio',6,23]};
on13('boot',()=>{
 let per={};
 for(let s of shopSpots13.sort((a,b)=>dist(a.x,a.z,16,13)-dist(b.x,b.z,16,13))){
  let k=actKinds13[s.kind];if(!k||(per[s.kind]=(per[s.kind]||0)+1)>(s.kind==='restaurant'?5:s.kind==='gym'?1:3))continue;
  let p={x:s.x,z:s.z};freeSpot13(p,.4);if(dist(p.x,p.z,s.x,s.z)>28)continue;acts13.push({x:p.x,z:p.z,kind:s.kind,label:k[0]+' · '+(s.kind==='gym'?'Sporthalle':['Am Markt','Rheydt','Zentrum','Ecke','Eck'][acts13.length%5]),open:k[1],close:k[2]})}
});
const isOpen13=a=>{let h=clock13().h;h=h<4?h+24:h;return h>=a.open&&h<a.close};
function activity13(a){
 if(!isOpen13(a))return tip(a.label,'Geschlossen. Öffnungszeiten '+a.open+'–'+(a.close%24)+' Uhr.',btn('Okay',close,'main'));
 let k=a.kind,opts='';
 const eat=(n,p,hp)=>btn(n+' · '+p+' €',()=>{if(P.hp>=100)return msg('Du bist satt');if(pay13(p,n)){P.hp=Math.min(100,P.hp+hp);persist();close();msg('Lecker · +'+hp+' LP')}},'mini');
 if(k==='restaurant')opts=eat('Tagesgericht',14,45)+eat('Schnitzel mit Pommes',17,60)+eat('Pizza',11,40);
 if(k==='fast_food')opts=eat('Döner',7,35)+eat('Currywurst',5,25)+eat('Falafel-Teller',8,35);
 if(k==='cafe')opts=eat('Kaffee & Croissant',5,15)+eat('Kuchen',4,12);
 if(k==='pub'||k==='bar')opts=eat('Alkoholfreies Bier',4,8)+btn('Hören, was man so redet',()=>{let p=people.find(q=>q.id13)||people[0];identity13(p);close();msg('„'+news13(p)+'“',4200)},'mini');
 if(k==='hairdresser')opts=['Schwarz',0x16110e,'Braun',0x4a2e1c,'Blond',0xc9a25a,'Grau',0x8e8a86,'Rot',0x7a2a18].reduce((s,v,j,arr)=>j%2?s:s+btn(v+' · 25 €',()=>{if(!pay13(25,'Friseur'))return;save.hair13=arr[j+1];persist();hair13();close();msg('Neuer Look')},'mini'),'');
 if(k==='clothes')opts=outfits13.map(([n],i)=>i<2?'':btn(n+((save.wear13||[]).includes(i)?' ✓':' · '+(60+i*40)+' €'),()=>{if((save.wear13??=[]).includes(i))return msg('Schon gekauft · Im Kleiderschrank wechseln');if(pay13(60+i*40,n)){save.wear13.push(i);persist();msg(n+' gekauft · Im Kleiderschrank anziehen')}},'mini')).join('');
 if(k==='pharmacy')opts=btn('Schmerztabletten · 6 € · +25 LP',()=>{if(pay13(6,'Apotheke')){P.hp=Math.min(100,P.hp+25);if(save.injury13)save.injury13.until-=40;close();msg('Besser')}},'mini');
 if(k==='gym')opts=btn('Krafttraining · 15 € · 1 Std.',()=>{if((save.gymDay13===clock13().day))return msg('Heute schon trainiert');if(!pay13(15,'Fitness'))return;save.gymDay13=clock13().day;save.time11+=60;save.fit13.str=Math.min(15,save.fit13.str+1);persist();close();msg('Kraft +1 · jetzt '+save.fit13.str)},'mini')+btn('Ausdauertraining · 15 € · 1 Std.',()=>{if((save.gymDay13===clock13().day))return msg('Heute schon trainiert');if(!pay13(15,'Fitness'))return;save.gymDay13=clock13().day;save.time11+=60;save.fit13.stam=Math.min(15,save.fit13.stam+1);persist();close();msg('Ausdauer +1 · jetzt '+save.fit13.stam)},'mini');
 tip(a.label,'Geöffnet bis '+(a.close%24)+' Uhr.',opts+btn('Zurück',close,'main mini'),euro13(save.money)+' · '+Math.ceil(P.hp)+' LP')
}
function hair13(){if(!hero||save.hair13==null)return;let head=hero.body.getObjectByName('Head');if(!head)return;head.traverse(o=>{if(!o.isMesh||!o.material?.color)return;let c=o.material.color,l=c.r+c.g+c.b;if(l<.25||o.userData.hair13){if(!o.userData.hair13){o.material=o.material.clone();o.userData.hair13=true}o.material.color.setHex(save.hair13)}})}
on13('boot',hair13);
on13('act',()=>{if(mode!=='road'||P.drive||inside)return;let a=acts13.find(a=>delta(P,a)<2.6);if(a)return {text:a.label.split(' · ')[0],task:()=>activity13(a)}});
on13('hud',L=>{if(mode!=='road'||P.drive||inside)return;for(let a of acts13)if(delta(P,a)<16&&sight(P,a))pin8(a,2.6,a.label.split(' · ')[0].toUpperCase()+(isOpen13(a)?'':' · ZU'),isOpen13(a)?lime:'#ffb4a8')});
