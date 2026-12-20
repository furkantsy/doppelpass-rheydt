function customize(){
let a=[0x29323a,0x243b62,0x9d541b][save.skin];hero.body.traverse(q=>{if(q.isMesh&&[0x29323a,0x243b62,0x9d541b].includes(q.material?.color.getHex()))q.material=mat(a,'wall')});hero.look.get('m'+0x087659)?.color.set(a);
for(let q of cars[0].root.children)if([0x33515b,0x983916,0x1e344e].includes(q.material?.color.getHex())){q.material=mat([0x33515b,0x983916,0x1e344e][save.wheel],'metal');q.scale.x=save.wheel===2?1.048:1}
}
const statusLine=()=>save.money+' € &nbsp; / &nbsp; '+save.xp+' XP &nbsp; / &nbsp; Rang '+(1+Math.floor(save.xp/300));
function achievements(){tip('Erfolge',save.ach.length?save.ach.join(' · '):'Gewinne das Heimspiel oder erreiche den Güterbahnhof. Der erste Erfolg jeder Art bringt 50 € und 50 XP.',btn('Zurück',phone,'main'),'Enden '+save.finish.length+' / 2')}
function shop(){
let s='';function item(name,type,i,cost,xp){
if(type==='gun'&&save.confiscated?.includes(i)&&!cost)cost=i?120:60;let key=type+i,owned=!cost||save.owned.includes(key),equipped=type==='gun'?i===save.kit.at(-1):type==='perk'?skill(i):save[type]===i;
let label=equipped?'✓':owned?'Wählen':save.xp<xp?xp+' XP':cost+' €';
s+=btn(name+' <span>'+label+'</span>',()=>{
if(!owned){if(save.xp<xp||save.money<cost)return msg('Benötigt '+xp+' XP und '+cost+' €');save.owned.push(key);save.money-=cost}
if(type==='gun'){save.confiscated=(save.confiscated||[]).filter(j=>j!==i);save.stored=(save.stored||[]).filter(v=>v!==i);save.kit=save.kit.filter(v=>v!==i).concat(i);if(mode==='fight'){P.gun=i;P.reload=0}}
else if(type==='perk'){if(!equipped){save.perk.push(i);if(i===0&&mode==='fight')P.hp+=35}}
else save[type]=i;
customize();persist();shop()},equipped?'main':'')}
weapons.forEach((v,i)=>item(v[0],'gun',i,v[6],Math.max(0,i-1)*150));
['Panzerung +35','Schnellladen','Ruhige Hand'].forEach((a,i)=>item(a,'perk',i,145+50*i,110+i*80));
['Mégane CC · Serie','CC · Sportpaket','CC · Leistung +'].forEach((a,i)=>item(a,'wheel',i,i*180,i*195));
['Graphit','Marine','Ocker'].forEach((a,i)=>item(a,'skin',i,i*70,i*90));
show('<small class="gold">'+statusLine()+'</small><p>Waffen · Perks · Wagen am Stadion · Straßenoutfit</p><div class="sheet">'+s+'</div><div class="row">'+btn('Zurück',phone,'mini')+btn('Spielen',close,'main mini')+'</div>')}
function finale(){
dialog([['Mert','Wenn wir das veröffentlichen, untersucht der Verband jeden Spielzug. Auch deinen.'],['Furkan',save.branch==='win'?'Wir haben sie auf dem Platz geschlagen. Jetzt kann ich es beweisen.':'Ich hab das Derby verloren. Egal, was ich sage, alle werden glauben, dass ich mit drinstecke.']],()=>{
tip('Die Aufnahme','Nele wartet am Telefon. Mert will, dass du die Datei löschst.',btn('An Nele senden',()=>ending(0),'main')+btn('Löschen',()=>ending(1)),'Schloss Rheydt · Entscheidung')})}
function ending(n){
let win=save.branch==='win';
save.ending=n?'Abseits':'Offene Karten';if(!save.finish.includes(save.ending))save.finish.push(save.ending);save.chapter='7';save.step=0;grant(420,420,save.ending);
tip(save.ending,n?(win?'Die drei Punkte bleiben. ':'Das Derby ist verloren. ')+'Mert nimmt den ersten Zug aus Rheydt. Wochen später liegt wieder ein Umschlag in deinem Spind. Diesmal öffnest du ihn vor der ganzen Mannschaft.':(win?'Der Verband bestätigt euren Sieg. Du läufst mit der Kapitänsbinde auf.':'Der Verband setzt das Derby neu an. Nele gibt dir noch eine Chance.')+' Mert sagt gegen Kaan aus. Als du beim nächsten Heimspiel einläufst, sitzt er in der ersten Reihe.',btn('Zurück nach Rheydt',()=>start('7'),'main')+btn('Zum Titel',menu),'Ende '+(n+1)+' / 2 · +420 € · +420 XP')}
let jobList=null,returnPoint;
function jobs(){if(footJob)return errands(false);
if(mode!=='road'||!visit&&save.chapter!=='2'&&save.chapter!=='7')return tip('Aufträge','Zwischen den Storyzielen in Kapitel 2 und nach dem Finale kannst du in der Stadt Nebenaufträge annehmen.',btn('Zurück',phone));
if(!jobList){let a=pick([[-29.89,-72.91,'Mühlenstraße'],[-274.85,263.7,'Dahlener Straße'],[460,22.56,'Dorfbroicher Straße'],[120.48,192.41,'Stresemannstraße']]);
jobList=[['Kurier · '+a[2],pt(a[0],a[1]),Math.floor(105+rand()*22)],['Straßenkick',pt(-277,-300),1+Math.floor(rand()*3)],['Nachtschicht',depot,2+Math.floor(rand()*3)]]}
tip('Aufträge','Die Nachtlieferungen beginnen um 22:30 Uhr. Unterwegs kannst du überfallen werden.', '<div class="sheet">'+(soloWalk()?['Spätdienst · Kiosk','Letzter Zug · Hbf','Schlüssel · Gracht'].map((s,i)=>btn(s,()=>midnight(i),'mini')).join(''):'')+jobList.map(([s,p,n],i)=>btn(s+' · '+n+[' s',' Tor(e)',' Wellen'][i],()=>{side={kind:i,wave:1,n};jobList=null;returnPoint={x:P.x,z:P.z,yaw:P.yaw,objective,drive:P.drive};objective={...p,label:s};stageTime=!i?n:0;close();msg(['Im Auto zum Ziel vor Ablauf der Zeit','Erziele '+n+' Tore in 55 Sekunden','Halte am Güterbahnhof '+n+' Wellen stand'][i])},'mini')).join('')+btn('Zurück',phone,'mini')+'</div>',statusLine())}
function sideRoad(dt){
if(side.kind===0){stageTime-=dt;if(stageTime<=0)return endSide(false);if(P.drive&&delta(P,objective)<5)return endSide(true)}
else if(delta(P,objective)<5){readyWorld();objective=null;alert=0;reset();if(side.kind===1){startField('street');msg('Ziel · '+side.n+' Tore in 55 Sekunden')}else{skyTime(2);enterFight('survival');msg('Welle 1 von '+side.n)}controls()}}
function endSide(win){
if(net)return finishOnline(win?'Geschafft':'Einsatz beendet',win);
let name=['Eilbote','Käfigkönig','Nachtschicht'][side.kind],cash=win?130+side.n*(side.kind?40:1):0;
if(win)grant(cash,110,name);
tip(win?name:'Auftrag beendet',win?'+'+cash+' € · +110 XP':'Der nächste Auftrag wartet auf deinem Handy.',btn('Zur Story',()=>{
readyWorld();side=null;stageTime=alert=damageBlink=0;mode='road';patrolReset();skyTime(save.chapter==='7'?0:1);Object.assign(P,returnPoint,{hp:100,dead:false,duck:false,zoom:false,pit:0});if(P.drive){P.drive.x=P.x;P.drive.z=P.z;P.drive.speed=P.drive.dx=P.drive.dz=0}objective=returnPoint.objective;cars.filter(v=>v.chasing).forEach(v=>v.on=false);showFrame();close()},'main'),'Nebenauftrag')}
function endStreet(){if(net)return finishOnline('Straßenkick',round.score[0]>round.score[1],round.score);save.goals+=round.goals;persist();endSide(round.goals>=side.n)}
function waveEnd(){if(side.wave>=side.n)return endSide(true);side.wave++;P.hp=skill(0)?135:100;P.dead=false;P.ammo=weapons.map(w=>w[1]);spawn('survival');msg('Welle '+side.wave+' / '+side.n+' · Munition aufgefüllt')}
function stopRoom(){quiet10();if(inHub()){fleet10(null);remoteBox=null}if(inside?.raid){scene.add(buddy.root);buddy.root.visible=false;inside=null}net=null}

async function rpc(data){
let r=await fetch('/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(8500)});let j=await r.json();if(!r.ok)throw Error(j.error||'Server nicht erreichbar');return j}
async function ranking(kind='points'){
save.rid??=sessionId().replaceAll('-','');persist();
tip('Bestenlisten','Verbinde mit Rheydt …',btn('Zurück',phone));
let page=screen.firstChild;
try{let {list}=await rpc({op:'board',kind,key:save.rid,state:{points:save.xp,goals:save.goals}});
if(page!==screen.firstChild)return;
tip('Top 8','<div class="sheet">'+list.map((p,i)=>'<div>'+ (i+1)+'. '+p.name+' &nbsp; <b>'+p[kind]+' '+(kind==='points'?'XP':'Tore')+'</b></div>').join('')+'</div>',btn('XP',()=>ranking('points'))+btn('Tore',()=>ranking('goals'))+btn('Zurück',phone,'main'),'Dein Kürzel · RHE '+save.rid.slice(0,5).toUpperCase())}
catch(e){if(page===screen.firstChild)msg(e.message)}}
const gameNames={hub:'Stadt & Kampagne',coop:'Koop · 3 Wellen',pen:'Elfmeter',duel:'1 gegen 1'};
function rooms(){tip('Freunde einladen','Mit Code beitreten. Zum Einladen im laufenden Spiel Pause → Freund einladen. Raids können bis zu 75 % des Tresorgelds kosten.',
btn('Raum erstellen',()=>connect('hub'),'main mini')+btn('Kurzspiele',short10,'mini')+'<div style="width:100%;display:flex;gap:8px;justify-content:center"><input id="code" maxlength=7 autocomplete=off autocapitalize=characters placeholder="Raumcode">'+btn('Beitreten',()=>connect('', $('code').value.trim().toUpperCase()),'main')+btn('Zurück',()=>mode==='menu'?menu():phone())+'</div>','Rheydt · Zwei Handys')}
async function connect(kind,code){
if(!kind&&!/^[A-F0-9]{7}$/.test(code))return msg('Der Code hat sieben Zeichen');
let n=net={host:!!kind,kind,code,peer:null,seq:0,hits:[],seen:0,applied:0,damage:0,started:false,choices:[],serial:0,last:0,stamp:Date.now(),tick:0};
function cancel(){if(net===n){stopRoom();rooms()}}
tip('Verbinde …','Raum wird vorbereitet',btn('Zurück',cancel));
try{
let d=await rpc({op:kind?'new':'join',kind,code,state:{ready:true,v10:true,door:door10(),starters:starters10()}});if(net!==n)return;
Object.assign(n,d);
if(n.host)tip(n.code,'Dein Freund öffnet im Spiel Online und gibt diesen Code ein. Warte auf den zweiten Spieler …',btn('Abbrechen',cancel),gameNames[kind]+' · Raumcode');
else beginRoom();
exchange(n)
}catch(e){cancel();msg(e.message)}}
function beginRoom(){
active=true;net.started=true;side=null;P.drive=null;objective=null;damageBlink=0;readyWorld();
if(net.kind==='hub')return startHub(net);if(net.kind==='coop'){skyTime(2);side={kind:'coop',wave:1,n:3};enterFight('coop');if(!net.host)foes=[]}
if(net.kind==='duel'){skyTime(1);startField('duel')}
if(net.kind==='pen'){skyTime(0);mode='pen';net.k=0;net.score=[0,0];net.fx=0;net.rest=0;penaltyStep(0)}
close();if(net.kind!=='pen')msg(net.kind==='coop'?'Drei Wellen · Bleibt zusammen!':net.host?'Grün · Angriff nach oben':'Rot · Angriff nach unten',3300)}
function packet(n){
if(!n.started)return {ready:true,v10:true,door:door10()};
let a={tick:++n.tick};
if(n.kind==='hub')return hubPacket(n,a);if(n.kind==='pen')return {...a,choices:n.choices};
if(n.kind==='coop'){
let {x,z,duck,hp,yaw}=P;a.p={x,z,duck,hp,yaw};
if(n.host)Object.assign(a,{wave:side.wave,damage:n.damage,attacker:n.attacker,foes:foes.map(({x,z,yaw,kind,i,hp,armor,laser,moving,flash})=>({x,z,yaw,kind,i,hp,armor,laser,moving,flash}))});
else a.hits=n.hits;
}else if(n.host){a.s=[players[0],players[5]].map(({x,z,yaw,motion,slide,shoot})=>({x,z,yaw,motion,slide,shoot}));Object.assign(a,{ball,owner,clock:round.clock,score:round.score})}
else Object.assign(a,{v:vector(),fast:sprinting(),cmd:n.cmd});
return a}
function sendHit(i,d,h){let n=net;n.hits.push([++n.seq,side?.wave??n.index,i,d,h]);if(n.hits.length>16)n.hits.shift()}
function receive(n,b){
if(!b)return;
if(b.end)return result(n,b.end);
if(b.tick!==n.last){n.stamp=Date.now();n.last=b.tick}
if(!n.started)beginRoom();
n.peer=b;if(n.kind==='hub')return receiveHub(n,b);
if(n.kind==='coop'&&b.p){
if(n.host){for(let [s,w,i,d,h] of (b.hits||[])){if(s<=n.seen)continue;n.seen=s;if(w===side.wave)applyHit(foes[i],clamp(d,0,277),h)}}
else if(b.foes){if(b.wave!==side.wave){side.wave=b.wave;P.hp=skill(0)?135:100;P.dead=false;P.ammo=weapons.map(w=>w[1]);msg('Welle '+b.wave+' / 3')}
foes=b.foes.map((f,i)=>({...f,tx:f.x,tz:f.z,...(n.lastWave===b.wave&&foes[i]?{x:foes[i].x,z:foes[i].z}:{})}));n.lastWave=b.wave;if(b.damage>n.applied){hurt(b.damage-n.applied,b.attacker||P);n.applied=b.damage}}}
}
async function exchange(n){
if(net!==n||n.done)return;
try{
let pending=n.bid;let r=await rpc({op:n.host?'host':'guest',key:n.key,code:n.code,state:packet(n)});
if(net!==n||n.done)return;
if(pending&&pending===n.bid){n.bid=null;if(r.occupied)msg('Diese Wohnung ist nicht verfügbar');else moveIn10(pending)}
receive(n,r.peer);n.errors=0;
if(n.started&&Date.now()-n.stamp>26000)return result(n,{title:'Verbindung beendet',left:true})
}catch(e){if(net!==n||n.done)return;if((n.errors=(n.errors||0)+1)>=5)return result(n,{title:'Verbindung unterbrochen',left:true})}
if(net===n&&!n.done)setTimeout(()=>exchange(n),n.started&&n.kind!=='pen'?55:460)}
function leavePrompt(){
tip('Raum verlassen?','Die Partie mit deinem Freund endet dann.',btn('Weiterspielen',close,'main')+btn('Verlassen',()=>finishOnline('Raum verlassen',false,null,true)),'Raum '+net.code)}
function finishOnline(title,win,score=null,left=false){
let n=net;if(!n||n.done)return;
let end={title,win,score,left};n.done=true;
rpc({op:n.host?'host':'guest',key:n.key,code:n.code,state:{end}}).catch(()=>{});
result(n,end)}
function result(n,e){
if(net!==n)return;stopRoom();side=null;if(n.live&&n.plan.kind==="free"&&!transfer&&!inCell()){visit=n.priorVisit;close();msg("Kollege offline · Du spielst weiter");return}if(transfer||inCell())return;
let a=n.host?0:1,win=e.score?e.score[a]>e.score[1-a]:e.win;
if(!e.left){if(e.score){save.goals+=Number(e.score[a])||0;calendar().tally+=Number(e.score[a])||0}grant(win?150:35,win?120:35,win?'Teamgeist':'')}
let title=e.left?'Raum geschlossen':gameNames[n.kind],line=e.score?Number(e.score[a])+' : '+Number(e.score[1-a])+' · ':'';
tip(title,e.left?'Die Verbindung wurde beendet.':line+(win?'Geschafft · +150 € · +120 XP':'Partie beendet · +35 € · +35 XP'),btn('Zur Story',()=>start(save.chapter,true),'main'),'Online · Rheydt')}
function queueKick(kind,q){net.cmd={s:++net.serial,kind,v:footballDirection(),power:power(),target:q?[q.x,q.y]:null}}
function remoteStep(p,dt){
let n=net,[x,z]=n.peer?.v||[0,0],cmd=n.peer?.cmd;
if(xy(x,z)>.06)stepTo(p,p.x+hold(x,1),p.z+hold(z,1),dt*(n.peer?.fast?9.6:6.14));
if(cmd&&cmd.s>n.seen){n.seen=cmd.s;
if(cmd.kind==='slide'&&p.cool<=0&&owner!==5){beginSlide(p,[x,z])}
if(cmd.kind==='shoot'&&owner===5)strike(hold(cmd.v[0],1),hold(cmd.v[1],1),clamp(cmd.power,.12,1));
if(cmd.kind==='target'&&owner===5){kick(clamp(cmd.target[0],street.x-4,street.x+4),street.z+round.l,29,.49,-1,true);flight.endY=clamp(cmd.target[1],.22,2.8)}}}
function guestKick(dt){
let b=net.peer;if(b?.s){for(let i of [0,1]){let p=players[i*5],s=b.s[i];Object.assign(p,{...s,x:mix(p.x,s.x,Math.min(dt*21,1)),z:mix(p.z,s.z,Math.min(dt*21,1))})}ball=b.ball;owner=b.owner;round.clock=b.clock;round.score=b.score}fieldView()}

function aimPenalty(x,y){
let n=net;if(!n||n.fx||n.choices[n.k])return;
let ray=V(x*2/W-1,1-y*2/H,0).unproject(cam).sub(cam.position);let v=cam.position.clone().addScaledVector(ray,(home.z-23-cam.position.z)/ray.z);
n.choices[n.k]=[hold(v.x-home.x,4),clamp(v.y,.21,3.15)];sound(476)}
function penaltyStep(dt){
let n=net,k=n.k,who=k%2,me=n.host?0:1,mine=n.choices[k],other=n.peer?.choices?.[k];
let X=home.x,Z=home.z-23,shot=who===me?mine:other,dive=who===me?other:mine,px=0,py=0,roll=0;
ball={x:X,y:.26,z:Z+11};
if(shot&&dive){
if(!n.fx){sound(91,.22,'noise',.13);n.goal=Math.abs(shot[0])<3.12&&shot[1]<2.42&&(Math.abs(shot[0]-dive[0])>1.16||Math.abs(shot[1]-dive[1])>1.31);if(n.goal)n.score[who]++}
n.fx+=dt;let f=clamp(n.fx/.53,0,1),stretch=Math.sin(clamp(n.fx/.97,0,1)*PI);px=hold(dive[0],2.42)*Math.min(1,f*1.14);py=.64*stretch*clamp(dive[1],.2,1.8);roll=hold(dive[0],1)*1.21*stretch;
ball.x+=shot[0]*f;ball.y+=(shot[1]-.26)*f+Math.sin(f*PI)*.41;ball.z-=(n.goal?11.8:10.4)*f;
if(n.fx>=2){n.k++;n.fx=0;if(n.k>=6&&n.k%2===0&&n.score[0]!==n.score[1]){if(n.host)return finishOnline('Elfmeter',n.score[0]>n.score[1],n.score);n.wait=true}}}
pose(players[who?4:9],X+px,Z+.5,PI,n.fx?5:0,py,roll);ballMesh.visible=true;ballMesh.position.set(ball.x,ball.y,ball.z);look(X,2.1,Z+16.45,X,.75,Z,34)}
function penHUD(L){
let n=net,mine=n.choices[n.k],shooting=(n.host?0:1)===n.k%2;
rect(W/2-34*L,L*3,68*L,L*11,'#081822d9');txt('GRÜN   '+n.score.join('  :  ')+'   ROT    /    '+(n.k+1)+'. SCHUSS',W/2,L*8.6,L*4.68);
txt(n.wait?'ABPFIFF':n.fx>.5?n.goal?'TOR!':'KEIN TOR':mine?'WARTE AUF GEGENSPIELER':shooting?'SCHIESSE · TIPPE INS TOR':'HALTE · TIPPE AUF DIE VERMUTETE ECKE',W/2,H-8*L,L*5.2,lime);
if(mine&&!n.fx){let [x,y]=project(home.x+mine[0],mine[1],home.z-23);dot(x,y,L*2.7,'#cafa6366');dot(x,y,L*.89,lime)}}
