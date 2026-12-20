const fresh=()=>({seen11:[],time11:0,check11:[],chapter:'1',step:0,started:false,xp:0,money:0,goals:0,kills:0,kit:[0,1],perk:[],wheel:0,skin:0,owned:[],ach:[],difficulty:1,ending:'',branch:'',sound:true,best:0,won:0,finish:[],tutorial:0});
save=fresh();try{Object.assign(save,JSON.parse(localStorage.dpRheydt1||'{}'))}catch{}
function persist(){try{localStorage.dpRheydt1=JSON.stringify(save)}catch{}}
let P={x:-30,z:56,yaw:0,pit:0,hp:100,drive:null},ball={...home,y:.17},objective,alert=0,police=0,side=null,team=null,phase=0,elapsed=0,stageTime=0,storyLock=false,round=null,friend=null,net=null;
const chapters={'1':['Heimspiel','Grenzlandstadion','Furkan, 19. Heute stehst du zum ersten Mal in der Startelf.'],'2':['Sieben verpasste Anrufe','Limitenstraße','Dein Bruder hat sich seit Tagen nicht gemeldet. Jetzt klingelt dein Handy.'],'3':['Falscher Treffpunkt','Güterbahnhof','Die Gleise sind leer. Hinter den Containern hörst du Schritte.'],'4':['Der Preis eines Tores','Stadtderby','Du kannst die Forderung der Gang erfüllen oder um jeden Preis gewinnen.'],'5a':['Rückspiegel','Limitenstraße','Du hast gewonnen. Zwei Wagen warten bereits auf dich.'],'5b':['Nachspielzeit','Limitenstraße','Du hast verloren. Die Gang hält sich nicht an die Abmachung.'],'6':['Am Wasser','Schloss Rheydt','Mert wartet im Innenhof. Der Boss hat den Ausgang besetzt.'],'7':['Freies Spiel','Rheydt','Die Stadt bleibt offen. Auf dem Handy findest du weitere Aufträge.']};
let pages=[],actionfn={},callback=null,joy=[0,0],keys={},down={},fingers={},lastMsg=0,playNow=0,drawMode='',heldAt=0,active=false;
function reset(){if(net)net.held=false;clearHands();joy=[0,0];keys={};down={};fingers={};heldAt=0;if($('knob'))$('knob').style.transform='none'}
function show(html,cls='center'){reset();paused=true;mixGate();screen.hidden=false;screen.className=cls;screen.innerHTML=html;touch.hidden=true;$('msg').hidden=true}
function close(){screen.hidden=true;touch.hidden=false;paused=false;reset();controls();lastFrame=performance.now()}
const button=(id,label,style='')=>'<button class="'+style+'" data-id="'+id+'">'+label+'</button>',btn=(label,fn,style='')=>{let id='b'+(++playNow);actionfn[id]=fn;return button(id,label,style)};
function msg(s,d=2450){clearTimeout(lastMsg);$('msg').hidden=false;$('msg').textContent=s;lastMsg=setTimeout(()=>$('msg').hidden=true,d)}
function tip(title,desc,options,label='RHEYDT'){show('<small class="gold">'+label+'</small><h2 style="margin-top:2vh">'+title+'</h2><p>'+desc+'</p><div class="row">'+options+'</div>')}
function dialog(lines,fn){let i=0;function next(){if(i>=lines.length)return fn();let [name,s]=lines[i++];show('<small class="gold">'+name+'</small><p>'+s+'</p>'+btn('Weiter ›',next,'main mini'),'dialog')}next()}
function fullscreen(){try{document.documentElement.requestFullscreen?.().then(()=>window.screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch{}}
$('turn').onclick=fullscreen;
screen.onclick=e=>{let id=e.target.closest('button')?.dataset.id;if(!id)return;audio();sound(570,.08,'sine',.04);actionfn[id]?.()};
let diff=['Leicht','Normal','Schwer'];
function menu(){lobby11=null;if(save.sentence>0)return tip('Resthaft',Math.ceil(save.sentence)+' Sekunden verbleiben.',btn('Weiter in der Zelle',enterCell,'main'),'Rheydt Hbf');silence();inside=null;footJob=null;
stopRoom();active=false;mode='menu';side=null;actionfn={};$('shade').style.background='';c.clearRect(0,0,W,H);
let title=save.started?chapters[save.chapter][0]:'Eine Stadt. Zwei Brüder. Ein Derby.';
show('<div class="top"><small>RHEYDT &nbsp; / &nbsp; MÖNCHENGLADBACH</small><div class="row" style="margin:0">'+btn('Vollbild',fullscreen,'mini')+'</div></div><div style="height:5vh"></div><small class="gold">'+clubNames[save.club||0]+' &nbsp; · &nbsp; FURKAN 12 &nbsp; / &nbsp; V13</small><h1>Doppelpass</h1><div class="display gold" style="font-size:7.8vh;letter-spacing:.18em">RHEYDT</div><p>'+title+'</p>'+btn((save.started?'Fortsetzen':'Story starten')+'<span>→</span>',()=>start(save.chapter,true),'main big')+'<div class="row">'+(save.pos13?btn('Weiterspielen',resume13,'mini main'):'')+btn('Online',rooms,'mini')+btn('Zuhause',spawnFlat,'mini')+btn('Mein Mégane',()=>visitDistrict(1),'mini')+btn('Stadt erkunden',tourMenu,'mini')+btn('Stufe · '+diff[save.difficulty],()=>{save.difficulty=(save.difficulty+1)%3;persist();menu()},'mini')+btn(save.sound?'Ton an':'Ton aus',()=>{save.sound=!save.sound;persist();menu()},'mini')+'</div>','cover')}
function grant(cash,xp,ach){save.money+=cash;save.xp+=xp;if(ach&&!save.ach.includes(ach)){save.ach.push(ach);save.money+=50;save.xp+=50}persist()}
function chapterCard(id,fn){let a=chapters[id];tip(a[0],a[2],btn('Weiter →',fn,'main'),'Kapitel '+id.toUpperCase()+' &nbsp; / &nbsp; '+a[1])}
function start(id,restore=false){inside=null;silence();
stopRoom();visit=false;save.started=true;save.chapter=id;if(!restore)save.step=0;persist();active=true;side=null;alert=0;police=0;P.drive=null;objective=null;phase=stageTime=damageBlink=0;foes=[];initRoad();skyTime(({'1':0,'2':1,'3':2,'4':1,'5a':2,'5b':2,'6':2,'7':0})[id]);readyWorld();
waiting8=null;if(id==='1'||id==='4'){mode='road';visit=true;waiting8=id==='4'?'derby':'home';Object.assign(P,{x:374.69,z:104.09,yaw:.33,pit:.063});firstPark(1);objective={...stadiumGate};roadCamera()}else if(id==='3')enterFight('depot');else if(id==='6')enterFight('final');else {mode='road';roadStage(id);roadCamera()}
showFrame();chapterCard(id,()=>intro(id))}
function intro(id){
let go=()=>{close();if(id==='1')msg('Fahr zum Grenzlandstadion · Gehe zu Fuß ans Haupttor',5200);if(id==='2'&&!save.step)msg('Einsteigen · Links lenken und rechts Gas geben',3700);if(id==='3')msg('Rechts zielen · Feuer drücken · Hinter Deckung ducken',4300)};
if(id==='1')return dialog([['Coach Nele','Sprint am äußeren Stickrand. Tippe auf einen Mitspieler zum Passen. Ohne Ball kannst du ihn damit direkt auswählen.'],['Furkan','Ich ziehe den Schuss in die gewünschte Richtung und lasse los. Wenn Mert kommt, sag ihm, dass ich heute für ihn spiele.']],go);
if(id==='2'&&!save.step)return dialog([['Mert · Telefon','Furkan, ich schulde Kaan zwölftausend Euro. Er hat meinen Ausweis. Komm zum Markt. Bitte allein.'],['Furkan','Bleib bei der Kirche. Ich nehme den Wagen an der Limitenstraße.']],go);
if(id==='3')return dialog([['Kaan','Dein Bruder ist längst weg. Du solltest nur sehen, mit wem du es zu tun hast.'],['Furkan','Nele, geh nicht ans Tor! Ich muss hier raus.']],go);
if(id==='4')return dialog([['Kaan · Sprachnachricht','Verlier das Derby. Dann streiche ich die Schulden. Gewinnst du, holen wir uns das Geld bei dir.'],['Coach Nele','Furkan, was ist los? Wenn du was sagen willst, dann jetzt.'],['Furkan','Nach dem Abpfiff. Versprochen.']],go);
if(id==='6')return dialog([['Mert',(net?.plan?.branch||save.branch)==='win'?'Ich bin ihnen am Markt entkommen. Hier ist die Aufnahme vom Bestechungsversuch.':'Danke, dass du mich da rausgeholt hast. Ich habe Kaan am Bahnhof aufgenommen.'],['Furkan','Hinter die Mauer, Mert! Dann entscheiden wir, was mit der Aufnahme passiert.']],go);
go()}
function fail(reason){tip('Neuer Versuch',reason,btn('Ab Kontrollpunkt',()=>start(save.chapter,true),'main')+btn('Hauptmenü',menu),'Kapitel '+save.chapter)}
function showFrame(){humans.forEach(a=>a.show=false);if(mode==='field')fieldView();else {showCars();if(mode==='fight')fightView();else roadCamera()}render(0);paint()}
function pause(){if(paused||transfer)return;
 if(mode==='field'&&!net&&!round.tiny){
 if(round.drill)return tip('Training',profile9(),btn('Weiter',close,'main')+btn('Zum Campuspark',exitPractice9),'FURKAN 12');
 let [a,b]=round.stats;
 return tip(names9().join('  '+round.score.join(' : ')+'  '),'Schüsse '+a.shots+' – '+b.shots+'   ·   Pässe '+a.passes+' – '+b.passes+'   ·   Fouls '+a.fouls+' – '+b.fouls+'<br>Schuss ziehen für Ecke und Höhe. Halten für Kraft. Pass ziehen für die Richtung, Mitspieler antippen für Direktpass.',btn('Weiter',close,'main')+btn('Bank',bank12)+btn('Freund einladen',online11)+btn('Hauptmenü',menu),'GRENZLANDSTADION')}
 if(inHub()&&!inCell())return duoMenu();if(inCell())return tip('Pause','Die Haftzeit läuft beim Weiterspielen weiter.',btn('Weiter',close,'main'));if(raidNow())return duoMenu();if(inside)return tip(inside.door.label,'Spiel pausiert',btn('Weiter',close,'main')+btn('Freund einladen',online11)+btn('Raus',leaveBuilding)+btn('Hauptmenü',menu));if(net)return leavePrompt();tip(chapters[save.chapter][0],mode==='field'?'Stick bis zum Rand zum Sprinten. Schuss ziehen oder ins Tor tippen. Mitspieler antippen für Pass oder Wechsel. Pass ziehen für Steilpass. Grätsche in Laufrichtung.':mode==='fight'?'Rechts wischen, links außen sprinten. Feuer ziehen und loslassen. Unten auf die Munition tippen zum Laden, halten zum Waffenwechsel.':'Umfeld öffnet Kurieraufträge. Geh zu Passanten, Autos oder dem Marktkiosk für weitere Aktionen. Bei Passanten erscheinen Reden und Schlag. Markierte Eingänge öffnen sich mit Betreten.',btn('Weiter',close,'main')+(side?'':btn('Freund einladen',online11))+btn('Handy',phone)+btn('Wetter · '+weatherNames[save.weather||0],()=>{save.weather=((save.weather||0)+1)%3;wet=[.55,0,1][save.weather];persist();close()})+btn('Hauptmenü',menu),'Pause · '+diff[save.difficulty])}
document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();if(!net)pause()}});
const xy=(x,z)=>Math.hypot(x,z);
function vector(){let x=joy[0]+(+!!keys.KeyD)-(+!!keys.KeyA),z=joy[1]+(+!!keys.KeyS)-(+!!keys.KeyW),k=Math.max(1,xy(x,z));return [x/k,z/k]}
const hot=k=>({Space:mode==='field'?'shoot':P.drive?'gas':mode==='road'?'moveAct':'fire',KeyX:'change',KeyE:'use',KeyR:'reload',KeyQ:'swap',KeyC:'duck',KeyZ:'zoom',KeyF:'pass',KeyG:'tackle',ShiftLeft:P.drive?'drift':'sprint',Escape:'pause',KeyM:'phone'})[k];
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat)return;keys[e.code]=1;let id=hot(e.code);if(id)input(id,true)});
addEventListener('keyup',e=>{keys[e.code]=0;let id=hot(e.code);if(id)input(id,false)});
addEventListener('contextmenu',e=>e.preventDefault());

