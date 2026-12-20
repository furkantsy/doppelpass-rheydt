// V13 · Polizei: Fahndung mit Kennzeichen, Täterbeschreibung und Zeugen, Maske und Kleidung, Straßensperren,
// Beschlagnahme des Fluchtwagens, Strafmaß nach Schwere, mehrstufiger Gefängnisausbruch und Anwalt.
save.record13??=[];save.outfit13??=0;
const outfits13=[['Schwarze Jacke',0x29323a],['Graue Kapuzenjacke',0x6b6f72],['Blaue Trainingsjacke',0x22466e],['Weiße Windjacke',0xd9d7d0],['Grüne Parka',0x3f5a3a]];
let fahndung13={plate:null,desc:null,car:null,known:false};
function heat13(crime,level,seen){
 let masked=save.mask13&&save.maskOn13&&!P.drive;
 if(P.drive){fahndung13.car=P.drive===cars[0]?carModel13(save.motor11).name:(models13[P.drive.m13]?.name||'Pkw');if(P.drive===cars[0])fahndung13.plate=save.motor11?'MG '+save.motor11.reg:'MG FT 12';fahndung13.known=seen>0}
 else if(seen>0)fahndung13.desc=masked?'maskiert':outfits13[save.outfit13][0];
 fahndung13.outfit=save.outfit13;
 if(seen>0&&!masked)note13(null,crime)
}
function note13(who,crime){save.record13.push(crime);save.record13=save.record13.slice(-30);persist()}
// Fahndung abkühlen oder anheizen: bekannter Wagen hält die Streifen dran, Kleidungswechsel und Maske helfen
on13('tick',dt=>{
 if(!alert||mode!=='road'){return}
 let near=cars.some(v=>v.on&&v.tag==='police'&&delta(v,P)<70&&sight(v,P));
 if(P.drive===cars[0]&&fahndung13.plate&&near)police=Math.max(police,3.5);
 if(!P.drive&&(fahndung13.outfit!==save.outfit13||save.maskOn13&&fahndung13.desc!=='maskiert'))police-=dt*.9;
 if(alert>=4)roadblock13();
});
on13('tick',()=>{
 // Polizei abgeschüttelt: bekannter Fluchtwagen wird beschlagnahmt, wenn du nicht drinsitzt
 if(!alert&&fahndung13.plate&&mode==='road'){
  if(P.drive!==cars[0]&&save.car13&&!save.car13.lot&&!inHub()){save.car13.lot='polizei';restoreCar13();persist();text13('Polizei MG','Das Fahrzeug '+fahndung13.plate+' wurde als Fluchtwagen sichergestellt. Abholung an der Verwahrstelle am Hbf.')}
  fahndung13={plate:null,desc:null,car:null,known:false};clearBlocks13()
 }
 if(!alert&&fahndung13.desc&&mode==='road')fahndung13={plate:null,desc:null,car:null,known:false};
});
on13('hud',L=>{
 if(!alert||mode!=='road')return;let s=[fahndung13.plate&&'Kennzeichen '+fahndung13.plate,fahndung13.car&&fahndung13.car,fahndung13.desc&&'Täter: '+fahndung13.desc].filter(Boolean).join('  ·  ');
 if(s){rect(W-L*62,L*27.5,L*58,L*5,'#2a0d0ddd');txt('FAHNDUNG  ·  '+s.toUpperCase(),W-L*33,L*30,2.5*L,'#ffcfc4')}
});
// Straßensperren ab vier Sternen: zwei Streifenwagen quer auf der Straße vor dir
let blocks13=[],blockAt13=0;
function roadblock13(){
 if(t<blockAt13||!P.drive||blocks13.length)return;blockAt13=t+25;
 let ahead=pt(P.x+Math.sin(P.drive.yaw)*130,P.z-Math.cos(P.drive.yaw)*130),n=nearNode(ahead);if(!n||delta(n,P)<70)return;
 let free=cars.filter(v=>v.tag==='police'&&!v.chasing&&v!==P.drive&&!v.own).slice(0,2);if(free.length<2)free=cars.filter(v=>v.tag==='police'&&v!==P.drive&&!v.own&&delta(v,P)>60).slice(0,2);
 let lane=(n.lanes||[])[0],yaw=lane?lane.yaw+PI/2:P.drive.yaw+PI/2;
 free.forEach((v,i)=>{let s=i?1:-1,q={x:n.x+Math.sin(yaw)*s*2.6,z:n.z-Math.cos(yaw)*s*2.6,yaw:yaw+(i?.25:-.25)};Object.assign(v,q,{on:true,chasing:false,moving:false,speed:0,block13:true,link:null});blocks13.push(v)});
 if(blocks13.length)msg('Straßensperre voraus!',2200)
}
function clearBlocks13(){for(let v of blocks13){v.block13=false;if(delta(v,P)>40)v.on=false}blocks13=[]}
// Strafmaß: Grundstrafe plus Schwere der letzten Taten und Fahndungsstufe
function sentence13(level){
 let recent=(save.crimes13||[]).filter(c=>save.time11-c[2]<720),sum=recent.reduce((s,c)=>s+c[1],0);
 save.severity13=sum>=7||level>=4?3:sum>=3||level>=3?2:1;stat13('arrests');
 return Math.round(150+level*45+Math.min(sum,10)*15)
}
// Gefängnis: Mithäftlinge, Ablenkung, Werkzeug, Schloss knacken, Zaun schneiden, Wachen reagieren auf Lärm
let jail13=null;
function jailSetup13(a){
 if(a.setup13)return;a.setup13=true;let g=obj(a.room);
 // Mithäftlinge Yusuf (Tauschhandel) und Dennis (Fluchtroute)
 a.inmates=[['Yusuf',-8,-4.5,0x8b5a2b],['Dennis',8.2,-7,0x4a6a3a]].map(([n,x,z,c])=>{let p=person(c);humans.splice(humans.indexOf(p),1);a.room.add(p.root);streetWear(p,0xd9773a);p.actions[0].play();p.root.position.set(x,0,z);p.root.rotation.y=x<0?-PI/2:PI/2;return {name:n,p,x,z}});
 // Mülltonnen zum Ablenken, Feuermelder, Wachhäuschen mit Schlüsselkarte, Zaunfeld hinten links
 box(g,6.2,.55,-3.8,.8,1.1,.8,0x2f5d3a);box(g,6.2,1.12,-3.8,.86,.08,.86,0x264d31);
 box(g,-9.75,1.5,-3.6,.12,.32,.22,0xc8332f,'lit');sign(g,-9.7,1.95,-3.6,.6,.18,'FEUER','#c8332f','#fff',PI/2);
 box(g,7.6,.5,-13.4,1.3,1,.8,0x6a6f72);sign(g,7.6,1.4,-13,1.2,.3,'WACHE','#273e55','#fff',PI);
 box(g,-9.82,1.6,-15.2,.06,3.2,2.6,0x7a868a,'metal');for(let i=0;i<8;i++)beam(g,[-9.78,0,-16.5+i*.37],[-9.78,3.2,-16.5+i*.37],.012,0x4b5559);
 if((save.severity13||1)>=3&&a.guards.length<3){let p=person(0x243b52);humans.splice(humans.indexOf(p),1);a.room.add(p.root);uniform(p);p.actions[1].play();let cone=mesh(a.room,new T.CircleGeometry(7.1,26,-.52,1.04),0,.058,0,new T.MeshBasicMaterial({color:0xffae51,opacity:.23,transparent:true,side:T.DoubleSide,depthWrite:false}));cone.rotation.order='YXZ';cone.rotation.x=-PI/2;p.cone=cone;a.guards.push(p)}
 batch(g)
}
function jailState13(){return jail13??={tool:null,card:false,favor:0,noise:null,pick:0,cut:0,stage:'start'}}
const jailHint13=()=>{let s=jailState13();return s.card||s.tool==='Drahtschere'?'Ablenken, dann zum Ausgang oder Zaun':'Werkzeug besorgen: Yusuf tauscht, Wache hat eine Karte'};
function jailAct13(){
 let a=inside,s=jailState13();if(!a?.cell||a.press)return null;
 for(let m of a.inmates||[])if(dist(P.x,P.z,m.x,m.z)<1.9)return ['Reden',()=>inmate13(m)];
 if(dist(P.x,P.z,6.2,-3.8)<1.6)return ['Umwerfen',()=>{s.noise={x:6.2,z:-3.8,until:t+12};effect('crash',.6,1.3);msg('Lärm! Die Wachen schauen nach')}];
 if(dist(P.x,P.z,-9.4,-3.6)<1.6)return ['Feueralarm',()=>{s.noise={x:-9.4,z:-3.6,until:t+18};sound(880,.6,'square',.05);msg('Feueralarm! Die Wachen laufen zur Westseite')}];
 if(!s.card&&dist(P.x,P.z,7.6,-13.4)<1.8)return ['Karte nehmen',()=>{if(guardsWatching13(2.5))return caught13('Beim Diebstahl erwischt');s.card=true;msg('Schlüsselkarte geklaut · Ausgang rechts hinten')}];
 if(dist(P.x,P.z,7.58,-17.4)<1.8)return [s.card?'Karte':'Knacken',()=>{if(s.card)return escape13('Ausgang');if(s.tool!=='Dietrich')return msg('Abgeschlossen · Du brauchst Karte oder Dietrich');lockpick13()}];
 if(dist(P.x,P.z,-9.3,-15.2)<1.8)return ['Zaun',()=>{if(s.tool!=='Drahtschere')return msg('Ohne Drahtschere geht hier nichts');s.cutting=true;msg('Gedrückt halten zum Schneiden · nicht gesehen werden')}];
 if(dist(P.x,P.z,-3.9,3.9)<1.6)return ['Anwalt',lawyer13];
 return null
}
function inmate13(m){
 let s=jailState13();
 if(m.name==='Yusuf')tip('Yusuf','„Ich besorg dir was, aber umsonst gibt’s nichts. Bring zweimal Wäsche für mich weg, oder gib mir 150 € von deinem Konto.“',
  (s.favor>=2?btn('Dietrich nehmen',()=>{s.tool='Dietrich';close();msg('Dietrich erhalten · Am Ausgang knacken')},'main'):btn('Wäsche für ihn ('+s.favor+'/2)',()=>{s.favorTask=true;close();msg('Wäsche vom Tisch zum gelben Punkt bringen')},'main'))
  +btn('150 € · Drahtschere',()=>{if((save.vault||0)<150)return msg('Zu wenig im Tresor');save.vault-=150;s.tool='Drahtschere';persist();close();msg('Drahtschere erhalten · Zaun hinten links')})+btn('Zurück',close),'Hof · Zelle 03');
 else tip('Dennis','„Die Wachen laufen bei Lärm sofort hin. Wirf die Tonne neben der Zelle um oder zieh den Feueralarm. Dann hast du ein paar Sekunden. Der Zaun hinten links ist dünn.“',btn('Danke',close,'main'),'Hof · Zelle 03')
}
function guardsWatching13(r=7){let a=inside;return (a.guards||[]).some(o=>{let x=o.root.position.x,z=o.root.position.z,yaw=PI-o.root.rotation.y;return dist(P.x,P.z,x,z)<r&&Math.abs(wrap(ang({x,z},P)-yaw))<.7})}
function caught13(why){let n=[45,60,90][(save.severity13||1)-1];save.sentence+=n;jail13={...jailState13(),card:false,cutting:false,pick:0,cut:0};persist();cellReset();controls();msg(why+' · '+n+' s mehr Haft',3000)}
function escape13(how){stat13('escapes');jail13=null;text13('Polizei MG','Ausbruch aus der Wache am Hbf ('+how+'). Fahndung läuft.');releaseCell(true)}
function lockpick13(){
 let s=jailState13();s.pickGame={hits:0,miss:0,at:t};
 const step=()=>{let g=s.pickGame;if(!g)return;let pos=(Math.sin((t-g.at)*3.4)+1)/2;
  tip('Schloss knacken','Tippe, wenn der Stift im grünen Bereich ist. '+g.hits+' / 3 · Fehler '+g.miss+' / 2<br><span style="display:inline-block;width:60vh;height:3vh;background:#24323a;position:relative"><span style="position:absolute;left:42%;width:16%;height:100%;background:#cafa63"></span><span style="position:absolute;left:'+(pos*97)+'%;width:1.2vh;height:100%;background:#fff"></span></span>',
  btn('Jetzt',()=>{let p=(Math.sin((t-g.at)*3.4)+1)/2;if(p>.42&&p<.58)g.hits++;else g.miss++;
   if(guardsWatching13(9)){s.pickGame=null;close();return caught13('Beim Knacken gesehen')}
   if(g.hits>=3){s.pickGame=null;close();return escape13('Dietrich')}if(g.miss>=2){s.pickGame=null;close();return caught13('Dietrich abgebrochen, Wache hört es')}step()},'main')+btn('Abbrechen',()=>{s.pickGame=null;close()}),'Ausgang · Zelle 03');
  if(s.pickGame)setTimeout(()=>{if(s.pickGame&&!screen.hidden)step()},120)};
 step()
}
function lawyer13(){
 let cost=Math.round(250+save.sentence*1.4);
 tip('Telefon · Anwalt','„Ich kann die Haft verkürzen. Kostet aber.“ Bezahlt wird aus dem Tresor ('+euro13(save.vault||0)+').',btn('Haft um 90 s verkürzen · '+euro13(cost),()=>{if((save.vault||0)<cost)return msg('Zu wenig im Tresor');save.vault-=cost;save.sentence=Math.max(5,save.sentence-90);persist();close();msg('Haft verkürzt')},'main')+btn('Zurück',close),'Zelle 03')
}
// Wachen: Streife, Lärm prüfen, Blickkegel; ab Stufe 3 drei Wachen und weitere Sicht
function guard13(o,i,dt){
 let s=jailState13(),sev=save.severity13||1,speed=.39+sev*.06;
 let base={x:7.65*Math.sin(t*speed+i*2.52),z:-5.4-[0,7.26,3.6][i%3]};
 o.g13??={x:base.x,z:base.z};
 let goal=s.noise&&t<s.noise.until?s.noise:base;
 let d=dist(o.g13.x,o.g13.z,goal.x,goal.z),step=Math.min(d,dt*(goal===base?3.2:3.6));
 if(d>.01){o.g13.x+=(goal.x-o.g13.x)/d*step;o.g13.z+=(goal.z-o.g13.z)/d*step}
 let yaw=d>.05?Math.atan2(goal.x-o.g13.x,-(goal.z-o.g13.z)):(Math.cos(t*speed+i*2.52)>0?PI/2:-PI/2);
 if(s.noise&&t>=s.noise.until)s.noise=null;
 return {x:o.g13.x,z:o.g13.z,yaw,range:6.2+sev*.9,cone:.45+sev*.06}
}
on13('tick',dt=>{
 let a=inside;if(!a?.cell)return;jailSetup13(a);let s=jailState13();
 if(s.favorTask&&a.parcel===false&&a.lastParcel13===true){s.favor++;if(s.favor>=2)s.favorTask=false;msg('Yusuf: „Gut. '+(s.favor>=2?'Komm, ich hab was für dich.':'Noch einmal.')+'“')}a.lastParcel13=a.parcel;
 if(s.cutting){if(!down.use&&!keys.KeyE){s.cutting=false}else{s.cut+=dt;if(guardsWatching13(9)){s.cutting=false;return caught13('Am Zaun erwischt')}if(s.cut>=6)return escape13('Zaun')}}
 for(let m of a.inmates||[])m.p.mix.update(dt);
});
on13('hud',L=>{
 let a=inside;if(!a?.cell||a.press)return;let s=jailState13();
 txt(jailHint13()+(s.tool?'  ·  Werkzeug: '+s.tool:'')+(s.card?'  ·  Schlüsselkarte':''),W/2,H*.83,3.2*L,lime);
 if(s.cutting){rect(W/2-20*L,H*.2,40*L,2*L,'#24323a');rect(W/2-20*L,H*.2,40*L*s.cut/6,2*L,lime);txt('ZAUN SCHNEIDEN',W/2,H*.17,3.4*L)}
 for(let m of a.inmates||[])pin8(pt(m.x,m.z),2,m.name.toUpperCase());
 if(!s.card)pin8(pt(7.6,-13.4),1.4,'WACHE');pin8(pt(6.2,-3.8),1.3,'TONNE');pin8(pt(-9.4,-15.2),1.8,'ZAUN')
});
// Kleiderschrank zu Hause und Maske aus dem Kiosk: andere Kleidung macht die Täterbeschreibung wertlos
function heroOutfit13(){
 if(!hero)return;hero.jacket13??=(()=>{let list=new Map();hero.body.traverse(o=>{if(o.isMesh&&o.material?.map===tex.wall&&o.material.color?.getHex()===0x29323a){if(!list.has(o.material))list.set(o.material,o.material.clone());o.material=list.get(o.material)}});return [...list.values()]})();
 for(let m of hero.jacket13)m.color.setHex(outfits13[save.outfit13][1]);
 if(!hero.mask13){let head=hero.body.getObjectByName('Head');if(head){hero.mask13=orb(head,0,.12,.02,.118,.13,.118,0x141618)}}
 if(hero.mask13)hero.mask13.visible=!!save.maskOn13
}
function wardrobe13(){
 tip('Kleiderschrank','Andere Kleidung erschwert es Zeugen, dich wiederzuerkennen.',outfits13.map(([n],i)=>i>=2&&!(save.wear13||[]).includes(i)?'':btn(n+(save.outfit13===i?' ✓':''),()=>{save.outfit13=i;persist();heroOutfit13();wardrobe13()},'mini')).join('')+(save.mask13?btn('Maske '+(save.maskOn13?'abnehmen':'aufsetzen'),()=>{save.maskOn13=!save.maskOn13;persist();heroOutfit13();wardrobe13()},'mini'):'')+btn('Fertig',close,'main mini'),'Zuhause')
}
function shelf13(){
 tip('Regal','Kleinkram für unterwegs.',btn('Sturmhaube · 25 €',()=>{if(save.mask13)return msg('Hast du schon');if(pay13(25,'Maske')){save.mask13=true;persist();msg('Maske gekauft · Im Kleiderschrank aufsetzen')}},'mini')+btn('Verbandskasten · 15 € · +40 LP',()=>{if(P.hp>=100)return msg('Dir fehlt nichts');if(pay13(15,'Verband')){P.hp=Math.min(100,P.hp+40);msg('Verarztet')}},'mini')+btn('Energydrink · 3 € · Ausdauer',()=>{if(pay13(3,'Energydrink')){P.stam13=150;msg('Hellwach')}},'mini')+btn('Zurück',close,'main mini'),'Kiosk am Markt')
}
on13('enter',door=>{
 let i=inside;if(!i||i.cell)return;
 if(door.kind==='flat'&&!i.points.some(p=>p.label==='Kleidung'))i.points.push({x:1.9,z:-3.0,label:'Kleidung',task:wardrobe13,r:1.5});
 if(door.kind==='kiosk'&&!i.points.some(p=>p.label==='Regal'))i.points.push({x:3.2,z:.6,label:'Regal',task:shelf13,r:1.6});
});
on13('boot',heroOutfit13);
// Die Maske gilt nur, wenn sie aufgesetzt ist

