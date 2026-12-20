// V13 · Menschen in der Stadt: eigene Namen, Berufe, Charaktere und Aussehen, Gespräche mit Themen und
// freien Fragen, Erinnerung an Furkan, Ruf, Tagesablauf, Gespräche untereinander und Reaktionen auf Taten.
save.npc13??={};save.rep13??=0;
const first13=['Cem','Timo','Ben','Arda','Lukas','Emre','Rami','Jan','Nico','Samir','Mika','Erik','Murat','Ali','Lennart','Luis','Hamza','Chris','Paul','Kemal','Dennis','Yusuf','Marco','Sven','Tobias','Okan','Felix','Burak','Jonas','Mehmet','Kai','Volker','Hakan','Leon','Mustafa','Stefan'];
const last13=['Schmitz','Yılmaz','Hoffmann','Kaya','Jansen','Öztürk','Peters','Demir','Krämer','Şahin','Wolters','Aydın','Brockers','Çelik','Heinen','Arslan','Dahmen','Koç','Thelen','Kurt'];
const jobs13=['Busfahrer','Verkäufer','Student','Pfleger','Mechaniker','Bäcker','Lehrer','Lagerist','Rentner','Friseur','Elektriker','Kellner','Azubi','Polizist a. D.','Taxifahrer','Krankenpfleger','Schüler','Paketbote','Bauarbeiter','Bankkaufmann'];
const traits13=['freundlich','mürrisch','neugierig','vorsichtig','mutig','gesprächig','hilfsbereit','nervös'];
const shirts13=[0x6a3645,0x30414d,0x8e7158,0x6b794c,0x614462,0x2f5d7c,0x9b3b2e,0x3c4a3a,0xc0a272,0x24323d,0x7d6b9a,0xb7b2a6,0x1f6f63,0x8c2f4b];
const hash13=s=>{let h=2166136261;for(let c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// Ein fester Stamm von 60 Anwohnern: wer dir wieder begegnet, ist dieselbe Person mit Erinnerung
const residents13=Array.from({length:60},(_,i)=>{let h=hash13('rheydt'+i),f=first13[h%first13.length],l=last13[(h>>8)%last13.length];
 return {id:i,name:f,full:f+' '+l,job:jobs13[(h>>13)%jobs13.length],trait:traits13[(h>>17)%traits13.length],shirt:shirts13[(h>>4)%shirts13.length],scale:.93+((h>>20)%13)/100,age:18+((h>>23)%60),home:['Gracht','Markt','Limitenstraße','Hauptstraße','Jahnplatz','Odenkirchener Straße','Wilhelm-Schiffer-Straße'][(h>>9)%7]}});
function mem13(r){return save.npc13[r.id]??={rel:0,met:0,last:'',at:0}}
function rep13(n){save.rep13=clamp((save.rep13||0)+n,-100,100)}
function identity13(p){
 if(p.id13)return;let used=new Set(people.map(q=>q.id13?.id));
 let pool=residents13.filter(r=>!used.has(r.id)),known=pool.filter(r=>save.npc13[r.id]?.met);
 let r=(known.length&&Math.random()<.35?known:pool)[Math.floor(Math.random()*(known.length&&Math.random()<.35?known.length:pool.length))]||pool[0];
 p.id13=r;p.root.scale.setScalar(r.scale);
 let base=p.look.get('m'+0x087659);p.orig13??=base.color.getHex();
 p.jacket13??=(()=>{let list=[],seen=new Map();p.body.traverse(o=>{if(!o.isMesh||o.material===base)return;let m=o.material;if(m.map===tex.wall&&m.color?.getHex()===p.orig13){if(!seen.has(m))seen.set(m,m.clone());o.material=seen.get(m);list.push(o.material)}});return [...new Set(list)]})();
 for(let m of [...p.jacket13,base])m.color.setHex(r.shirt);
}
function remember13(p,what){let r=p?.id13;if(!r)return;let m=mem13(r);m.last=what;m.at=save.time11|0;m.rel=clamp(m.rel+({talk:2,help:12,gift:8,hit:-35,carjack:-45,insult:-12,threat:-25,rob:-50,thanks:3}[what]||0),-100,100);persist()}
// Neue Person, wenn ein Passant weit weg neu eingesetzt wurde
let lastPos13=new Map(),extraPeople13=[];
on13('boot',()=>{
 for(let i=0;i<7;i++){let p=person(pick(shirts13));p.dv=i%2?1:-1;streetWear(p,p.look.get('m'+0x087659).color.getHex());handProp(p,false);people.push(p);extraPeople13.push(p)}
 for(let p of people)resetFighter(p)
});
// Tagesablauf: nachts sind weniger Menschen unterwegs, morgens und abends mehr
function crowd13(h){return h<5?4:h<7?8:h<9?16:h<17?13:h<20?16:h<23?10:6}
function routine13(r,h){
 if(h<6||h>=23)return 'auf dem Heimweg';if(h<9)return /Schül|Azubi|Student/.test(r.job)?'auf dem Weg zur Schule':'auf dem Weg zur Arbeit';
 if(h<12)return r.job==='Rentner'?'beim Einkaufen':'bei der Arbeit';if(h<14)return 'in der Mittagspause';if(h<17)return r.job==='Rentner'?'beim Spaziergang':'bei der Arbeit';
 if(h<20)return ['beim Einkaufen','auf dem Heimweg','beim Sport','unterwegs zu Freunden'][r.id%4];return ['auf dem Weg in die Kneipe','beim Spaziergang','auf dem Heimweg'][r.id%3]
}
on13('tick',dt=>{
 if(mode!=='road')return;let h=clock13().h,want=crowd13(h)+(wet>.6?-3:0);
 people.forEach((p,i)=>{
  let last=lastPos13.get(p);if(last&&dist(last[0],last[1],p.x,p.z)>30&&!p.ko){p.id13=null}lastPos13.set(p,[p.x,p.z]);
  if(!p.id13)identity13(p);
  let off=i>=Math.max(3,want)&&delta(P,p)>40&&!p.hostile&&!p.ko;
  if(off!==!!p.off13){p.off13=off;if(off){p.x=99999;p.z=99999;p.lane=null}}
 });
});
// Gespräche: Begrüßung abhängig von Erinnerung und Ruf, Themen und freie Frage
const places13=()=>[['kiosk|essen|hunger|brötchen|trinken',shopDoor],['stadion|spiel|anpfiff|grenzland',stadiumGate],['bahnhof|hbf|zug|wache',{x:station8.x,z:station8.z,label:'Rheydt Hbf'}],['autohaus|auto kaufen|händler|schmitz',dealer11],['werkstatt|tuning|reparatur',garageSpot13],['bank|sparkasse|geld abheben|automat',bankDoor13],['theater|oper|kellner',theaterDoor13],['fahrschule|führerschein|lizenz',school13],['spielplatz|bolzplatz|kicken',{...play13,label:'Spielplatz'}],['skate|rampe|board',{x:285,z:-690,label:'Skatepark'}],['box|ring|kampf|gym|fitness',typeof ring13!=='undefined'?ring13:{x:0,z:0}],['training|campus',campus9],['zuhause|wohnung|nach hause',homeOf8()],['markt|kirche|zentrum',{...market,label:'Markt'}],['schloss',{...castle,label:'Schloss Rheydt'}],['mein auto|mein wagen|wo steht',{...pt(cars[0].x,cars[0].z),label:'Dein Wagen'}],['abschlepp|verwahr',save.car13?.lot?lot13[save.car13.lot]:lot13.abschlepp]];
function greet13(p){
 let r=p.id13,m=mem13(r),h=clock13().h,rel=m.rel+save.rep13*.3,day=h<11?'Morgen':h<18?'Tag':'Abend';
 if(m.last==='hit'||m.last==='carjack'||m.last==='rob')return pick(['Du schon wieder! Bleib bloß weg von mir.','Ich hab dich nicht vergessen. Was willst du?','Komm mir nicht zu nahe, sonst ruf ich die Polizei.']);
 if(rel<-30)return pick(['Was willst du?','Mit dir red ich nicht gern.','Mach schnell, ich hab keine Zeit.']);
 if(!m.met)return pick(['Guten '+day+'! Ich bin '+r.name+'.','Hey, kenn ich dich? Ich bin '+r.name+', wohne an der '+r.home+'.','Na? Ich bin '+r.name+'. Bist du nicht der Fußballer?']);
 if(m.met>4&&rel>20)return pick(['Furkan! Schön dich zu sehen.','Na, mein Lieber, alles gut bei dir?','Da ist ja mein Lieblingsnachbar!']);
 return pick(['Hey Furkan, auch wieder unterwegs?','Na, wie läuft’s?','Ach, du bist es. Alles klar?'])
}
function mood13(p){let r=p.id13,w=save.weather===2||wet>.6;
 return ({freundlich:'Mir geht’s gut, danke! ',mürrisch:'Geht so. ',neugierig:'Gut! Und bei dir, was gibt’s Neues? ',vorsichtig:'Ganz okay. ',mutig:'Bestens! ',gesprächig:'Super, ich erzähl dir gleich alles! ',hilfsbereit:'Gut, und kann ich dir irgendwie helfen? ',nervös:'Ach, ich bin etwas gestresst. '})[r.trait]+(w?'Nur dieser Regen nervt.':'Ich bin gerade '+routine13(r,clock13().h)+'.')}
function news13(p){
 let a=saison(),pos=table11().findIndex(o=>o.i===-1)+1,opts=[
  clubNames[save.club||0]+' steht auf Platz '+pos+'. Nächstes Spiel gegen '+rivals[a.played]+'.',
  alert?'Hast du die Polizei gehört? Die suchen jemanden.':'Ruhig heute in Rheydt.',
  event13?({unfall:'Da vorne hat es gekracht, ein Unfall.',einsatz:'Die Polizei sperrt gerade was ab.',markt:'Am Markt ist heute Markttag!',job:'Jemand sucht dringend einen Fahrer.'})[event13.k]:'Am Wochenende soll im Theater eine Premiere sein.',
  'Im Autozentrum an der Gartenstraße stehen gerade neue Gebrauchte.',
  'Die Mieten an der Gracht sind schon wieder gestiegen.',
  (save.record13||[]).length?'Man erzählt sich, du hättest Ärger mit der Polizei gehabt.':'Man hört nur Gutes über dich.',
  'Am Jahnplatz kann man jetzt richtig Basketball spielen.'];
 return opts[(p.id13.id+(p.news13=(p.news13||0)+1))%opts.length]
}
function answer13(p,q){
 let r=p.id13,s=q.toLowerCase(),m=mem13(r),c=clock13();
 const has=re=>new RegExp(re).test(s);
 if(has('idiot|arsch|fresse|penner|hurensohn|wichser|spast')){remember13(p,'insult');rep13(-2);if(r.trait==='mutig'&&Math.random()<.6){p.hostile=true;p.retaliate=t+.6;return [r.name+' wird wütend: „Sag das nochmal!“',null,'hostile']}return ['„So redet man nicht mit Leuten.“']}
 if(has('^(hallo|hi|hey|moin|servus|guten|na)\\b'))return [greet13(p)];
 if(has('wie geht|alles klar|wie läuft|was geht'))return [mood13(p)];
 if(has('wer bist|name|heißt du'))return ['Ich bin '+r.full+', '+r.age+' Jahre, '+r.job+'. Ich wohne an der '+r.home+'.'];
 if(has('was machst|beruf|arbeitest'))return ['Ich bin '+r.job+'. Gerade bin ich '+routine13(r,c.h)+'.'];
 for(let [k,place] of places13())if(has(k)&&has('wo|wie komm|weg|finde|zeig|hin|bring'))return [(place.label||k.split('|')[0])+'? Das sind etwa '+Math.round(delta(P,place))+' m. Ich zeig’s dir auf der Karte.',()=>{objective={x:place.x,z:place.z,label:place.label||'Ziel'};navAt=-1},'route'];
 if(has('uhr|zeit|spät'))return ['Es ist '+hhmm13()+' Uhr.'];
 if(has('wetter|regen|sonne|kalt|warm'))return [save.weather===2||wet>.6?'Regnet mal wieder, typisch Rheydt.':save.weather===1?'Herrliches Wetter heute!':'Mal Sonne, mal Wolken. Nimm lieber eine Jacke mit.'];
 if(has('fußball|spiel|verein|tabelle|liga|tor|borussia'))return [news13(p).includes('Platz')?news13(p):clubNames[save.club||0]+' spielt in der '+divisions[saison().level]+'. Ich drück dir die Daumen!'];
 if(has('polizei|fahndung|bullen|bulle'))return [alert?'Die sind gerade überall unterwegs. Pass auf dich auf.':(save.record13||[]).length?'Ich will keinen Ärger. Du weißt schon wieso.':'Die Wache ist am Hauptbahnhof.'];
 if(has('auto|wagen|porsche|karre'))return ['Schicker '+carModel13(save.motor11).name+'! '+(r.trait==='neugierig'?'Was hast du dafür bezahlt?':'Ich fahre lieber Bus.')];
 if(has('mert|bruder|kaan|gang'))return [save.chapter==='7'?'Dein Bruder? Der soll jetzt wieder arbeiten. Hab ich gehört.':'Dein Bruder war vorhin am Markt. Er sah gestresst aus.'];
 if(has('wohnung|haus|miete|kaufen|penthouse'))return ['Wohnungen findest du, wenn du durch die Viertel fährst. Auf dem Handy unter Zuhause stehen die Angebote. Billig ist hier nichts mehr.'];
 if(has('arbeit|job|geld verdienen|auftrag|hilfe brauchst'))return ['Ich hätte da was. Kannst du ein Paket ausliefern?',()=>errands(true),'ui'];
 if(has('leih|geld geben|schenk'))return [m.rel>40?'Na gut, weil du es bist. Hier sind 20 €, aber ich will sie zurück!':'Geld? Vergiss es.',m.rel>40?()=>{earn13(20,'Geliehen von '+r.name);m.rel-=15}:null];
 if(has('danke|merci'))return [pick(['Gern geschehen!','Kein Problem.','Immer wieder.']),()=>remember13(p,'thanks')];
 if(has('tschüss|bis dann|ciao|bye'))return ['Bis dann, Furkan!',()=>{}];
 return [pick(['Hm, da kann ich dir nicht helfen.','Keine Ahnung, frag mal am Kiosk.','Wie meinst du das?','Darüber weiß ich nichts. Frag mich nach dem Weg, nach Arbeit oder nach dem Verein.'])]
}
function talk13(p,line){
 if(!p?.id13)identity13(p);let r=p.id13,m=mem13(r);
 neighbour=p;p.wait=t+20;p.laneLocked=true;P.yaw=ang(P,p);P.pit=.045;pose(p,p.x,p.z,ang(p,P),0);
 let dx=Math.sin(P.yaw),dz=-Math.cos(P.yaw),d=clamp(delta(p,P),1.55,3.8);hero.show=false;look(p.x-dx*d,1.55,p.z-dz*d,p.x,1.29,p.z,48);render(0);c.clearRect(0,0,W,H);
 if(!line){line=greet13(p);m.met++;m.at=save.time11|0;remember13(p,'talk');if(t>voiceAt&&!voicing){voiceAt=t+10;speak(m.met>1?0:2,p)}}
 let opt=(s,fn)=>btn(s,fn,'mini'),rel=m.rel>30?'Freund':m.rel>5?'Bekannt':m.rel<-30?'Feindselig':m.rel<-5?'Misstrauisch':'Neutral';
 let say=s=>talk13(p,s);
 show('<small class="gold">'+r.full.toUpperCase()+'  ·  '+r.job+'  ·  '+rel+'</small><p>„'+line+'“</p><div class="row">'
  +opt('Wie geht’s?',()=>say(mood13(p)))+opt('Neuigkeiten',()=>say(news13(p)))+opt('Arbeit',()=>{speak(5,p);errands(true)})+opt('Wo ist …?',()=>directions13(p))
  +opt('Frage stellen',()=>ask13(p))+(m.rel<-20||r.trait==='nervös'?'':opt('Geld leihen',()=>{let [a,f]=answer13(p,'geld leihen');say(a);f?.()}))
  +btn('Bis dann',()=>{speak(7,p);voiceAt=t+12;close()},'main mini')+'</div>','talk')
}
function ask13(p){
 let r=p.id13;show('<small class="gold">'+r.full.toUpperCase()+'</small><p>Frag '+r.name+' etwas, zum Beispiel „Wo ist das Autohaus?“, „Was machst du beruflich?“ oder „Wie spielt der Verein?“</p><div class="row"><input id="ask13" maxlength="80" placeholder="Deine Frage" style="width:26em;text-transform:none;letter-spacing:0;font:600 3.6vh Arial">'
  +btn('Fragen',()=>{let q=$('ask13').value.trim();if(!q)return;let [a,f,kind]=answer13(p,q);if(kind==='hostile'){close();msg(a);return}if(kind==='ui'){f();return}if(kind==='route'){f();close();msg(p.id13.name+': „'+a+'“',3600);return}f?.();talk13(p,a)},'main mini')+btn('Zurück',()=>talk13(p,'Ja?'),'mini')+'</div>','talk');
 setTimeout(()=>$('ask13')?.focus(),60)
}
function directions13(p){
 let list=places13().filter(([k,q])=>q&&q.x!=null&&delta(P,q)>12).slice(0,11);
 show('<small class="gold">'+p.id13.full.toUpperCase()+'</small><p>Wo willst du hin?</p><div class="row">'+list.map(([k,q])=>btn((q.label||k.split('|')[0]).replace(/ · .*/,''),()=>{objective={x:q.x,z:q.z,label:q.label||k.split('|')[0]};navAt=-1;close();msg(p.id13.name+': „Etwa '+Math.round(delta(P,q))+' m, folg der Karte.“')},'mini')).join('')+btn('Zurück',()=>talk13(p,'Und sonst?'),'main mini')+'</div>','talk')
}
// Passanten reden miteinander und reagieren auf Regen, Sirenen und dich
let chats13=[],chatAt13=0;
const chatLines13=()=>[['Hast du das Spiel am Wochenende gesehen?','Ja, Wahnsinn! Furkan hat getroffen.'],['Ich muss gleich noch zur Bank.','Die schließt um 16 Uhr, beeil dich.'],['Die Mieten hier sind verrückt.','Erzähl mir was, ich zahl schon 900 kalt.'],['Kommst du heute Abend mit ins Theater?','Nur wenn du die Karten zahlst.'],['Mein Auto ist schon wieder in der Werkstatt.','Kauf dir halt was Vernünftiges.'],
 ...(wet>.5?[['Schon wieder Regen …','Typisch Rheydt, ich hab nicht mal einen Schirm.']]:[]),...(alert?[['Hörst du die Sirenen?','Die suchen bestimmt den Typen von vorhin.']]:[]),...(clock13().h>=21||clock13().h<5?[['Ganz schön spät schon.','Ich geh jetzt auch nach Hause.']]:[]),
 ...(delta(P,cars[0])<30&&save.motor11?[['Guck mal, der '+carModel13(save.motor11).name+'.','Nicht schlecht.']]:[])];
on13('tick',dt=>{
 if(mode!=='road'||inside||t<chatAt13)return;chatAt13=t+.7;
 chats13=chats13.filter(c=>t<c.until&&!c.a.hostile&&!c.b.hostile&&!c.a.ko&&!c.b.ko);
 for(let c of chats13){c.a.wait=c.b.wait=t+1;pose(c.a,c.a.x,c.a.z,ang(c.a,c.b),0);pose(c.b,c.b.x,c.b.z,ang(c.b,c.a),0)}
 if(chats13.length>=2)return;
 let free=people.filter(p=>!p.off13&&!p.hostile&&!p.ko&&!(p.flee>t)&&delta(P,p)<45&&!chats13.some(c=>c.a===p||c.b===p));
 for(let a of free)for(let b of free)if(a!==b&&delta(a,b)<3.2&&Math.random()<.25){let l=pick(chatLines13());chats13.push({a,b,lines:l,start:t,until:t+9});return}
});
on13('hud',L=>{
 for(let c of chats13){let k=Math.floor((t-c.start)/4.2)%2,p=k?c.b:c.a;if(delta(P,p)>26)continue;let [x,y,z]=project(p.x,2.35,p.z);if(z<=0||z>=1)continue;
  let s=c.lines[k],w=Math.min(W*.4,s.length*1.6*L+6*L);rect(x-w/2,y-3.2*L,w,5.4*L,'#f4f2eaee');txt(s,x,y-.5*L,2.6*L,'#17211d')}
});
// Zeugen: Wer eine Tat sieht, flieht, hilft, wehrt sich oder ruft nach ein paar Sekunden die Polizei
let callers13=[];
function witness13(crime,level=1,victim=null){
 if(inHub()&&!roaming10())return;
 (save.crimes13??=[]).push([crime,level,save.time11|0]);save.crimes13=save.crimes13.slice(-20);rep13(-level*2);
 let seen=0;
 for(let p of people){
  if(p===victim||p.off13||p.ko||p.hostile||delta(p,P)>26||!sight(p,P))continue;seen++;
  let tr=p.id13?.trait||'vorsichtig';
  if(tr==='mutig'&&level<3&&Math.random()<.5){p.hostile=true;p.retaliate=t+1;speak(25,p,true)}
  else if(tr==='hilfsbereit'&&victim){p.wait=t+8;p.cross=null;p.lane=null;Object.assign(p,{x:mix(p.x,victim.x,.6),z:mix(p.z,victim.z,.6)})}
  else if(!callers13.some(c=>c.p===p)&&callers13.length<3){callers13.push({p,crime,level,at:t+5+Math.random()*3});p.flee=t+9;p.escape=ang(P,p)+PI;speak(10,p,true)}
  else{p.flee=t+7;p.escape=ang(P,p)+PI}
 }
 heat13?.(crime,level,seen);return seen
}
on13('tick',()=>{
 callers13=callers13.filter(c=>{
  if(c.p.ko||c.done)return false;
  if(t>=c.at){c.done=true;wanted(c.level>=2?2:1);note13?.('Zeuge',c.crime);msg((c.p.id13?.name||'Ein Zeuge')+' hat die Polizei gerufen · '+c.crime,2600);return false}
  return true})
});
on13('act',()=>{
 if(mode!=='road'||P.drive||inside)return;
 let c=callers13.find(c=>delta(P,c.p)<2.6&&!c.p.ko);
 if(c)return {text:'Einschüchtern',task:()=>{c.done=true;callers13=callers13.filter(q=>q!==c);c.p.flee=t+12;remember13(c.p,'threat');rep13(-3);msg((c.p.id13?.name||'Der Zeuge')+' steckt das Handy weg und rennt')}};
});
on13('hud',L=>{for(let c of callers13){let [x,y,z]=project(c.p.x,2.5,c.p.z);if(z>0&&z<1)txt('📞 '+Math.max(0,Math.ceil(c.at-t)),x,y,3.2*L,'#ffb4a8')}});
