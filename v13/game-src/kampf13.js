// V13 · Kampf: größere Reichweite der Schlagtaste, Blocken, Ausweichen, Uppercut, Kombos und Konter,
// Ausdauer und Verletzungen, Boxring im Stadtpark mit Gegnern verschiedener Stile, Einsätzen, Training und Rangliste.
save.fit13??={str:0,stam:0};save.box13??={w:0,l:0,streak:0,title:false};
const ring13={x:49,z:-258,label:'Boxring Stadtpark'};
courts13.push([ring13.x,ring13.z,0,6,6]);
P.stam13=100;
function meleeNear13(){return mode==='road'&&!P.drive&&!inside&&(people.some(p=>p.hostile&&!p.ko&&delta(p,P)<7)||bout13&&!bout13.over)}
function punch13(){ensure13();
 let k=1+save.fit13.str*.04;
 if((P.stam13??100)<25)k*=.6;
 P.combo13=(t-(P.lastHit13||-9)<1.4)?(P.combo13||0)+1:1;P.lastHit13=t;
 if(P.combo13>=3){k*=1.35;msg('Kombo x'+P.combo13,700)}
 if(t<(P.counter13||0)){k*=1.5;msg('Konter!',700);P.counter13=0}
 if(P.upper13){k*=1.6;P.upper13=false}
 P.stam13=Math.max(0,(P.stam13??100)-7);return k
}
function dodge13(){
 if((P.stam13??100)<15||P.drive)return;P.stam13-=15;P.dodge13=t+.38;
 let s=Math.random()<.5?1:-1,y=P.yaw+s*PI/2;walkRoad(P,Math.sin(y)*1.5,-Math.cos(y)*1.5);effect('step',.3,1.3)
}
function upper13(){
 let p=bout13&&!bout13.over?bout13.foe:people.filter(q=>q.hostile&&!q.ko).sort((a,b)=>delta(a,P)-delta(b,P))[0]||friendly(3.6);
 if(!p||delta(P,p)>3.6||(P.stam13??100)<20)return;P.upper13=true;P.stam13-=10;fist8(p);if(P.swing){P.swing.hook=true;P.swing.duration=.6}
}
on13('tick',dt=>{
 if(mode!=='road')return;
 P.stam13=Math.min(100+save.fit13.stam*4,(P.stam13??100)+dt*(P.block13?4:16+save.fit13.stam));
 if(P.block13)P.stam13=Math.max(0,P.stam13-dt*6);if(P.stam13<=0)P.block13=false;
 ['block','dodge','upper'].forEach(id=>{let b=$(id);if(b)b.hidden=!meleeNear13()});
 if(save.injury13&&t>save.injury13.until){save.injury13=null;msg('Wieder fit')}
});
on13('hud',L=>{if(!meleeNear13())return;rect(W/2-17*L,H-15*L,34*L,1.4*L,'#10201f');rect(W/2-17*L,H-15*L,34*L*clamp(P.stam13/100,0,1),1.4*L,P.stam13<25?'#ff8a6a':'#79ffdf');txt('AUSDAUER'+(P.block13?' · BLOCK':''),W/2,H-17*L,2.4*L,'#cfe8d6')});
// Boxring im Stadtpark: Podest 6 × 6 m, Seile, Ecken, Bank, Schild
let ringObj13=null,bout13=null,boxer13=null;
function ringBuild13(){
 let g=obj(town,ring13.x,0,ring13.z);ringObj13=g;
 box(g,0,.25,0,6.4,.5,6.4,0x2a2f35);box(g,0,.51,0,6,.02,6,0x2f6db0);
 for(let [x,z,c] of [[-3,-3,0xc8332f],[3,3,0x2e64c4],[-3,3,0xe8e6df],[3,-3,0xe8e6df]]){pole(g,x,1.3,z,.07,1.6,0xb7bcc0,'metal');box(g,x,1.4,z,.2,1.1,.2,c)}
 for(let h of [.95,1.35,1.75])for(let [a,b] of [[[-3,-3],[3,-3]],[[3,-3],[3,3]],[[3,3],[-3,3]],[[-3,3],[-3,-3]]])beam(g,[a[0],h,a[1]],[b[0],h,b[1]],.018,0xf0f0f0);
 for(let i=0;i<3;i++)box(g,-3.6,.08+i*.14,2.2-i*.35,.9,.16,.34,0x2a2f35);
 for(let s of [-1,1]){let b=obj(g,s*6.2,0,0);b.rotation.y=PI/2;box(b,0,.45,0,3,.08,.5,0x7d5a3c);for(let k of [-1,1])box(b,k*1.3,.22,0,.08,.44,.45,0x333a3d)}
 pole(g,0,2.2,-5,.06,4.4,0x6f777b);sign(g,0,3.9,-5,4.2,.8,'BOXRING  STADTPARK','#141b22','#ffd94a');
 for(let s of [-1,1])pole(g,s*4,2.6,4.6,.05,5.2,0x3a4144,'metal'),box(g,s*4,5.2,4.6,.5,.2,.5,0xfff1cf,'lit');
 batch(g)
}
function ringGround13(x,z){return Math.abs(x-ring13.x)<3.2&&Math.abs(z-ring13.z)<3.2?.5:0}
const fighters13=[['Kalle „Hammer“ Brockers','Schläger',150,1.25,.9,0],['Deniz Arslan','Boxer',190,1.05,1.25,1],['Ole „Konter“ Thelen','Konterer',230,1.15,1.1,2],['Mo Yıldırım','Boxer',290,1.3,1.35,1]];
function ringMenu13(){
 let r=save.box13,inj=save.injury13;
 if(inj)return tip('Boxring Stadtpark','Du bist noch angeschlagen. Erholung noch '+Math.ceil(inj.until-t)+' s. Schlaf zu Hause oder iss etwas.',btn('Weiter',close,'main'));
 tip('Boxring Stadtpark','Bilanz '+r.w+' Siege · '+r.l+' Niederlagen · Serie '+r.streak+(r.title?' · Rheydter Meister':'')+'<br>Kraft '+save.fit13.str+' · Ausdauer '+save.fit13.stam+'. Drei Runden à 45 s, K.o. oder Punkte.',
 '<div class="sheet">'+fighters13.map((f,i)=>btn(f[0]+' · '+f[1]+' · '+['Leicht','Mittel','Schwer','Profi'][i],()=>stakeMenu13(i),'mini')).join('')
 +btn('Sandsack-Training',bag13,'mini')+(inHub()&&net.peer?btn('Gegen Mitspieler',()=>msg('Mitspieler-Kämpfe kommen mit dem Server-Update'),'mini'):'')+btn('Zurück',close,'main mini')+'</div>','Stadtpark · Ring')
}
function stakeMenu13(i){
 let f=fighters13[i],bets=[[0,0],[50,120],[150,400],[400,1100]].slice(0,i+2);
 tip(f[0],'Stil: '+f[1]+'. Einsatz wählen. Ohne Einsatz gibt es nur Erfahrung und Fitness.',bets.map(([s,w])=>btn(s?'Einsatz '+s+' € · Gewinn '+w+' €':'Sparring ohne Geld',()=>{if(s&&!pay13(s,'Boxeinsatz'))return;startBout13(i,s,w)},'mini')).join('')+btn('Zurück',ringMenu13))
}
function startBout13(i,stake,win){
 if(!boxer13){boxer13=person(0xc8332f);streetWear(boxer13,0x9b1e1e);handProp(boxer13,false);resetFighter(boxer13)}
 let f=fighters13[i];resetFighter(boxer13);Object.assign(boxer13,{x:ring13.x+1.6,z:ring13.z-1.6,yaw:0,energy:f[2],lootPaid:true,hostile:true,alerted:t});
 Object.assign(P,{x:ring13.x-1.6,z:ring13.z+1.6,drive:null});P.yaw=ang(P,boxer13);P.stam13=100+save.fit13.stam*4;
 bout13={foe:boxer13,f,i,stake,win,round:1,clock:45,dealt:0,taken:0,hp0:P.hp,last:f[2],over:false,next:t+1.2,block:0};
 for(let p of people)if(p.hostile&&!p.ko){p.hostile=false;p.flee=t+8;p.escape=ang(P,p)+PI}
 close();controls();msg('Runde 1 · Kampf!',1800);effect('chance',.5,1.4)
}
on13('tick',dt=>{
 let b=bout13;if(!b||mode!=='road')return;let o=b.foe,f=b.f;
 if(b.over){if(t>b.over+3.5){bout13=null;controls()}pose(o,o.x,o.z,o.yaw,0,o.ko?.2:0,o.ko?1.5:0);return}
 // Im Ring bleiben
 for(let a of [P,o]){a.x=clamp(a.x,ring13.x-2.7,ring13.x+2.7);a.z=clamp(a.z,ring13.z-2.7,ring13.z+2.7)}
 b.clock-=dt;
 if(o.energy<b.last){let d=b.last-o.energy;if(b.block>t){o.energy+=d*.7;msg('Geblockt',500)}else{b.dealt+=d*(1+save.fit13.str*.04);o.energy-=d*save.fit13.str*.04}b.last=o.energy}
 if(P.hp<b.hp0){b.taken+=b.hp0-P.hp;b.hp0=P.hp}
 let d=delta(o,P),a=ang(o,P);o.yaw=a;
 // Stil: Schläger drängt, Boxer hält Abstand und stichelt, Konterer blockt und schlägt nach Treffern zurück
 let want=f[1]==='Boxer'?1.7:f[1]==='Konterer'?1.5:1.1,speed=2.6*f[4];
 if(!o.swing&&o.groggy<t){if(d>want+.25)walkRoad(o,Math.sin(a)*speed*dt,-Math.cos(a)*speed*dt,.3);else if(d<want-.35)walkRoad(o,-Math.sin(a)*speed*dt*.7,Math.cos(a)*speed*dt*.7,.3)}
 if(t>b.next&&!o.swing&&o.groggy<t&&d<2.05){
  if(f[1]==='Konterer'&&Math.random()<.35){b.block=t+.9;b.next=t+.9}
  else{wind8(o,P,false);o.swing.duration=.74/f[4];b.next=t+(f[1]==='Schläger'?1.1:f[1]==='Boxer'?.8:1.3)/f[4]}}
 if(f[1]==='Konterer'&&o.groggy>t&&!o.swing&&d<2)b.next=Math.min(b.next,t+.25);
 swingStep(o);meleePose(o,o);
 let gy=ringGround13(o.x,o.z);pose(o,o.x,o.z,a,d>want+.3&&!o.swing?1:0,gy);
 if(o.energy<=0||o.ko)return endBout13(true,'K.o.');
 if(P.hp<=18)return endBout13(false,'K.o.');
 if(b.clock<=0){if(b.round<3){b.round++;b.clock=45;P.stam13=100+save.fit13.stam*4;o.energy+=f[2]*.12;msg('Runde '+b.round,1600);effect('chance',.4,1.5)}else endBout13(b.dealt>=b.taken*1.15,'Punktsieg')}
});
function endBout13(won,how){
 let b=bout13;b.over=t;let r=save.box13;
 if(won){r.w++;r.streak++;stat13('fights');let cash=b.win;if(cash)earn13(cash,'Boxkampf');grant(0,40+b.i*25);save.fit13.str=Math.min(15,save.fit13.str+(b.i>=1?1:0));
  if(r.streak>=3&&!r.title&&b.i>=2){r.title=true;earn13(1500,'Titel Rheydter Meister',300);text13('Boxclub Rheydt','Drei Siege in Folge gegen starke Gegner: Du bist Rheydter Meister! 1.500 € Prämie.')}
  msg((how==='K.o.'?'K.o.-Sieg':'Punktsieg')+(b.win?' · +'+b.win+' €':''),3200);b.foe.ko=t}
 else{r.l++;r.streak=0;save.injury13={until:t+90+b.i*45};P.hp=Math.max(25,P.hp);msg('Niederlage durch '+how+' · Erhol dich',3200)}
 persist()
}
// Sandsack: Takt treffen steigert Kraft und Ausdauer, kostet Zeit
function bag13(){
 let s={hits:0,miss:0,at:t};const step=()=>{let p=(Math.sin((t-s.at)*4)+1)/2;
  tip('Sandsack-Training','Tippe im grünen Bereich. '+s.hits+' / 8 · Fehler '+s.miss+' / 3<br><span style="display:inline-block;width:60vh;height:3vh;background:#24323a;position:relative"><span style="position:absolute;left:40%;width:20%;height:100%;background:#cafa63"></span><span style="position:absolute;left:'+(p*97)+'%;width:1.2vh;height:100%;background:#fff"></span></span>',
  btn('Schlag',()=>{let q=(Math.sin((t-s.at)*4)+1)/2;if(q>.4&&q<.6){s.hits++;effect('schlag',.6,1)}else s.miss++;
   if(s.hits>=8){let k=Math.random()<.5?'str':'stam';save.fit13[k]=Math.min(15,save.fit13[k]+1);grant(0,15);persist();close();return msg((k==='str'?'Kraft':'Ausdauer')+' +1 · jetzt '+save.fit13[k])}
   if(s.miss>=3){close();return msg('Training abgebrochen · Rhythmus finden')}step()},'main')+btn('Aufhören',close),'Stadtpark · Ring');
  setTimeout(()=>{if(!screen.hidden&&$('screen').textContent.includes('Sandsack'))step()},110)};step()
}
on13('act',()=>{if(mode==='road'&&!P.drive&&!inside&&!bout13&&delta(P,ring13)<5)return {text:'Boxring',task:ringMenu13}});
on13('boot',ringBuild13);
on13('hud',L=>{let b=bout13;if(!b)return;rect(W/2-36*L,4*L,72*L,9*L,'#0b1518e8');txt('RUNDE '+b.round+' / 3  ·  '+Math.max(0,Math.ceil(b.clock))+' S',W/2,7*L,3.8*L,lime);
 rect(W/2-34*L,10*L,30*L,1.4*L,'#331414');rect(W/2-34*L,10*L,30*L*clamp(P.hp/100,0,1),1.4*L,'#79ffdf');rect(W/2+4*L,10*L,30*L,1.4*L,'#331414');rect(W/2+4*L,10*L,30*L*clamp(b.foe.energy/b.f[2],0,1),1.4*L,'#ff8a6a');
 txt('FURKAN',W/2-19*L,12.8*L,2.2*L);txt(b.f[0].toUpperCase(),W/2+19*L,12.8*L,2.2*L)});
// Überfälle auch tagsüber an wechselnden Orten, nachts häufiger
on13('hour',h=>{if(soloWalk()&&!inside&&!P.drive&&!alert&&tod!==2&&Math.random()<.07)ambush8()});
