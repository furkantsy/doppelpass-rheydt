const inHub=()=>net?.kind==='hub'&&net.started;
const isTeam=()=>inHub()&&net.plan?.kind==='team';
const isPvP=()=>inHub()&&net.plan?.kind==='versus';
const mine=()=>net.host?0:1;
const activities={league:'Ligaduell · 5 gegen 5',sim:'Ligaduell simulieren',raid:'Wohnungsraid',versus:'Schießduell',chase:'Verfolgung',heist:'Kiosküberfall',team:'Gemeinsames Heimspiel'};
const kiosk=pt(-6.7,0),garage=pt(-29.89,-72.91);
let buddy,crewCar,remotePatrol;
function startHub(n){
n.plan={id:0,kind:'free'};n.index=0;n.events=[];n.caught=0;n.oldEvent=0;n.responded='';n.lastPaid=-1;n.spot=null;
hubStage(n,n.plan)}
function hubStage(n,a){
if(inside?.raid){scene.add(buddy.root);buddy.root.visible=false;inside=null}let old=n.plan;n.plan=a;n.index=a.id;n.released=null;n.stageStart=Date.now();n.events=[];n.oldEvent=0;n.picks=0;n.meDead=0;n.revival=0;n.remote=null;n.spot=null;n.hand=null;n.offer=null;n.ok=null;n.cancel=false;n.grab=false;n.capture=0;n.caught=0;n.protect=0;n.epoch=0;n.cmd=null;n.seen=0;n.drop=null;
let i=mine();readyWorld();initRoad();alert=police=stageTime=damageBlink=0;objective=null;foes=[];readyWorld();
if(a.kind==='league'){skyTime(0);n.away=5;startField('versusLeague');teamColors(a.clubs[0].colors);stripeAway(a.clubs[0].colors===a.clubs[1].colors?-1:a.clubs[1].colors);close();msg(i?'Gast · Angriff nach unten':'Heim · Angriff nach oben');return}
if(a.kind==='raid'){mode='road';return openRaid(n,a)}
if(a.kind==='sim'){mode='road';P.x=20;P.z=37;showFrame();close();msg('Liga · Form und Kader werden verglichen');return}
if(a.kind==='versus'){
 skyTime(1);enterFight(a.zone?'final':'depot');foes=[];
 Object.assign(P,duelSpawn(i,a.zone),{hp:100,gun:1,ammo:weapons.map(w=>w[1])});fightView();close();msg('Bis 5 · Beide starten mit KAR 4 und P9',2400);return}
if(a.kind==='team'){skyTime(0);startField('team');close();msg((a.clubs?.[0]?.name||clubNames[a.club]||clubNames[0])+(i?' · Du bist Nr. 7 · Links außen':' · Du bist Nr. 12 · Sturm'));return}
mode='road';skyTime(a.kind==='heist'?2:a.kind==='free'?0:1);
P.x=20+i*5.6;P.z=36.7;P.yaw=2.84;P.pit=.37;cars[0].x=16.2;cars[0].z=35.5;cars[1].x=29;cars[1].z=35.5;cars[0].yaw=cars[1].yaw=2.9;
cars[1].own=true;
if(a.kind==='chase'){take(cars[i],true);P.z=P.drive.z=i?25:32;P.x=P.drive.x=115.58;P.yaw=P.drive.yaw=-.049}
if(a.kind==='heist')objective={...kiosk,label:'Kiosk am Markt'};
showFrame();close();
msg(a.kind==='free'?'Vereint am Markt · Über Team eine Aktion vorschlagen':a.kind==='heist'?'Einer geht zum Kiosk · Einer bleibt im Wagen':i===a.who?'Du jagst · 20 Sekunden warten':'Du fliehst · 20 Sekunden Vorsprung',3450)
}
function duelSpawn(i,zone){return zone?{x:-60,z:i?-65:-48,yaw:i?PI:0,pit:-.02}:{x:61.5,z:i?-60:-43,yaw:i?PI:0,pit:-.02}}
function duoMenu(){
let n=net,a=n.plan;if(n.peer?.van)return msg('Befreie deinen Freund · Ramme den Polizeiwagen');if(a.kind!=='free')return tip(activities[a.kind],a.kind==='raid'?'Angriff am Schrank halten. Abwehr in der Nähe des Angreifers 2,6 Sekunden halten.':a.kind==='league'||a.kind==='sim'?'Das Ergebnis zählt für beide als Spieltag.':a.kind==='chase'?'Halte dich als Jäger 2 Sekunden im Umkreis von 5 m. Ein neuer Hinweis kommt alle 10 Sekunden.':a.kind==='heist'?'Am Kiosk muss einer aussteigen und die Beute holen. Danach gemeinsam zur markierten Garage flüchten.':a.kind==='team'?'Ihr steuert die 12 und die 7. Tippt im Stand auf Pass für den Doppelpass. Zieht für eine andere Richtung.':'Fünf Abschüsse gewinnen. Antippen zum Feuern, zum Zielen ziehen und loslassen.',
btn('Weiter',close,'main')+btn('Aktion beenden',()=>{n.cancel=true;close()})+btn('Raum verlassen',leavePrompt),'Raum '+n.code)
let offer=n.peer?.offer;
if(offer&&offer.id!==n.responded&&activities[offer.kind])return offerUI(n,offer);
if(n.offer)return tip('Einladung gesendet',activities[n.offer.kind]+' · Warte auf deinen Mitspieler.',btn('Weiter erkunden',close,'main')+btn('Zurückziehen',()=>{n.offer=null;close()}),'Raum '+n.code);
tip('Zusammen in Rheydt','Dein Mitspieler entscheidet mit. Nach jeder Aktion trefft ihr euch wieder am Markt.',
'<div class="sheet">'+Object.entries(activities).map(([k,s])=>btn(s,()=>describeJob(k))).join('')+btn('Stadtplan',cityPlan)+btn('Zur Stadt',close,'main')+btn('Raum verlassen',leavePrompt)+'</div>','Raum '+n.code+' · '+statusLine())}
function describeJob(kind){
let text={league:'90 Sekunden. Beide Vereine spielen um Punkte und Siegprämien. Dein Team greift als Gastgeber nach oben an.',sim:'Ein gemeinsames Ergebnis aus Kaderstärke, Form und Zufall zählt für beide als Ligaspiel.',raid:'Du greifst die Wohnung deines Freundes an. 45 Sekunden Zeit. Nur die ausdrücklich bestätigte Beute ist im Spiel.',versus:'Gleiche Ausrüstung. Wer zuerst fünf Abschüsse schafft, erhält 350 €.',chase:'Du jagst deinen Kollegen. Er erhält 20 Sekunden Vorsprung und muss fünf Minuten entkommen. 450 € für den Sieger.',team:'Ihr spielt im selben Team gegen den VfB. Jeder steuert einen Feldspieler. Für einen Sieg erhält jeder 300 €.',heist:'Einer holt die Beute, der andere fährt. Schafft ihr es in 90 Sekunden zur Garage, erhält jeder 600 €.'};
function propose(zone){net.offer={id:sessionId().slice(0,8),kind,zone};close();msg('Vorschlag gesendet')}
tip(activities[kind],text[kind],btn(kind==='versus'?'Güterbahnhof':'Einladen',()=>propose(0),'main')+(kind==='versus'?btn('Schloss',()=>propose(1)):'')+btn('Zurück',duoMenu),'Team · Einladung')}
function offerUI(n,o){
tip(activities[o.kind],o.kind==='raid'?'Du verteidigst 45 Sekunden lang deine Wohnung. Bei Niederlage verlierst du aus deinem Lager genau '+raidingTerms(stake())+'. Abwehr in der Nähe des Angreifers halten.':o.kind==='league'||o.kind==='sim'?'Zählt für deinen aktuellen Spieltag. '+(o.kind==='sim'?'Form, Kader und Zufall entscheiden.':'Ihr spielt 5 gegen 5 selbst.') :o.kind==='versus'?(o.zone?'Schloss Rheydt':'Güterbahnhof')+' · Bis 5 Abschüsse':o.kind==='chase'?'Du fliehst fünf Minuten lang. Du erhältst 20 Sekunden Vorsprung.':o.kind==='heist'?'Zusammen zum Kiosk fahren und mit der Beute entkommen.':'Gemeinsam gegen den VfB antreten.',btn('Annehmen',()=>{if(o.kind==='raid')n.consent={...stake(),id:o.id};n.ok=o.id;n.responded=o.id;n.offer=null;close()},'main')+btn('Ablehnen',()=>{n.no=n.responded=o.id;close()}),'Dein Mitspieler lädt dich ein')}
function acceptJob(n,o,who){
if(!Object.hasOwn(activities,o.kind))return;
let risk=who?n.consent:n.peer?.consent;
if(o.kind==='raid'&&risk?.id!==o.id)return;
hubStage(n,{id:n.index+1,kind:o.kind,who,risk:o.kind==='raid'?{id:o.id,cash:clamp(+risk.cash||0,0,500),gun:risk.gun,lock:clamp(+risk.lock||0,0,2)}:null,clubs:[clubSet(),teamStats(n.peer?.clubSet)],club:save.club||0,colors:save.colors||0,zone:o.zone===1?1:0,scores:[0,0],time:0,stage:0})}
function finishJob(winner){
if(!inHub()||!net.host||net.plan.kind==='free'||net.plan.finished)return;
let a=net.plan;a.finished={winner,kind:a.kind,score:isTeam()?round.score:a.scores};a.cool=3.3;a.endAt=Date.now()+3200;
awardJob(net,a)}
function awardJob(n,a){
if(n.lastPaid===a.id)return;n.lastPaid=a.id;
if(a.kind==='raid'){let r=payRaid(n,a);n.consent=null;close();msg(r,3100);return}
if((a.kind==='league'||a.kind==='sim')&&a.finished.winner!==-2){
 let [x,y]=a.finished.score.map(k=>clamp(Math.round(+k||0),0,99));if(!n.host)[x,y]=[y,x];
 let line=settle(x,y,'Freund',a.kind==='sim');close();msg(x+' : '+y+' · '+line,3100);return}
let e=a.finished,win=e.winner===2||e.winner===mine(),cash=win?({versus:350,heist:600,chase:450,team:300}[a.kind]||0):0;
if(e.winner!==-2){let d=calendar();d.rounds++;if(a.kind==='team')d.tally+=Math.min(99,Number(e.score[0])||0);persist()}if(win){if(a.kind==='team'){save.won=(save.won||0)+1;save.goals+=Number(e.score[0])||0}grant(cash,130,'Duo · '+activities[a.kind])}
close();msg((e.winner===-2?'Abgebrochen':win?'Gewonnen · +'+cash+' €':'Verloren')+' · Zurück zum Markt',3250)}
function hubPacket(n,a){
let v=P.drive;
Object.assign(a,{clubSet:clubSet(),held:n.held,consent:n.consent,round:n.index,offer:n.offer,ok:n.ok,no:n.no,cancel:n.cancel,grab:n.grab,seat:P.seat,ride:transfer?undefined:v?.i,van:transfer&&!transfer.boarding?{id:transfer.id,hp:transfer.hp}:null,ram:n.ram,release:n.drop,
p:{x:P.x,z:P.z,yaw:P.yaw,hp:P.hp,motion:P.motion,duck:P.duck,dead:P.dead,epoch:n.epoch,guard:n.protect>0,speed:v?.speed,body:v?.hp,alert},
hits:n.events,patrol:cars.filter(z=>z.chasing&&z.on).map(z=>[z.x,z.z,z.yaw])});
if(n.host){a.plan=n.plan;if(mode==='road'){a.road=cars.slice(0,8).map(z=>[z.x,z.z,z.yaw,+z.moving]);a.walkers=people.map(z=>[z.x,z.z,z.dv,z.fall||0,z.air||0])}}
if(isTeam()||leaguePvP()){
 if(n.host){a.away=n.away;a.s=players.map(({x,z,yaw,motion,slide,shoot,dive,diveDir,guess})=>({x,z,yaw,motion,slide,shoot,dive,diveDir,guess}));Object.assign(a,{ball,owner,clock:round.clock,score:round.score})}
 else Object.assign(a,{v:vector(),fast:sprinting(),cmd:n.cmd})}
return a}
function receiveHub(n,b){
if(!b.p)return;if(transfer&&b.ram)receiveRam(b);
if(!n.host&&b.plan&&b.plan.id>=n.index){
 if(n.index!==b.plan.id){
 if(b.plan.kind==='raid'&&(b.plan.who===0?n.consent?.id!==b.plan.risk?.id||!n.consent:n.offer?.kind!=='raid'))return;
 if(['league','sim'].includes(b.plan.kind)&&n.offer?.kind!==b.plan.kind&&!n.ok)return;
 hubStage(n,b.plan)}else n.plan=b.plan;
 if(b.plan.finished)awardJob(n,b.plan)}
if(n.index!==b.round)return;
let a=n.plan;
if(a.kind==='free'){
 if(transfer||b.van)return; if(n.offer&&b.no===n.offer.id){n.offer=null;msg('Vorschlag abgelehnt')}
 if(n.host&&n.offer&&b.ok===n.offer.id)return acceptJob(n,n.offer,0);
 if(n.host&&b.offer&&n.ok===b.offer.id)return acceptJob(n,b.offer,1);
 if(b.offer&&Object.hasOwn(activities,b.offer.kind)&&n.responded!==b.offer.id&&n.popped!==b.offer.id&&(!n.offer||!n.host)){
 n.popped=b.offer.id;offerUI(n,b.offer)}
}
if(!n.remote||n.remote.epoch!==b.p.epoch)n.remote={...b.p};
if(b.release&&b.release.id!==n.released){n.released=b.release.id;let v=cars[b.release.i];if(v&&P.drive!==v)Object.assign(v,{x:b.release.x,z:b.release.z,yaw:b.release.yaw,moving:false,own:true})}
if(isPvP()){
 for(let [s,epoch,d] of b.hits||[]){
 if(s<=n.oldEvent)continue;n.oldEvent=s;
 if(epoch!==n.epoch||P.dead||n.protect>0||a.finished)continue;
 hurt(clamp(d,0,110),b.p);if(P.dead)P.respawn=2.6}
}
if(a.kind==='heist'&&a.stage===1&&n.alarm!==a.id){n.alarm=a.id;wanted(3);msg('Alarm · Beide zur Garage!',2000)}
}
function syncOther(dt){
let n=net,b=n.peer,r=n.remote;if(!b?.p||b.round!==n.index||!r)return;
function follow(v,x,z,yaw,max=29){
 let m=xy(v.x-x,v.z-z);let f=Math.min(1,dt*14,dt*max/(m||.001));v.x=mix(v.x,x,f);v.z=mix(v.z,z,f);v.yaw+=wrap(yaw-v.yaw)*Math.min(1,dt*17)}
follow(r,b.p.x,b.p.z,b.p.yaw,b.ride!=null?37:10);
Object.assign(r,{hp:b.p.hp,duck:b.p.duck,dead:b.p.dead,guard:b.p.guard,motion:b.p.motion});
if(mode!=='road')return;
let otherCar=cars[b.ride];
if(!n.host&&b.road)for(let [i,[x,z,y,m]] of b.road.entries()){let v=cars[i];if(!v||v===P.drive||v===otherCar)continue;follow(v,x,z,y);v.moving=!!m}
if(otherCar&&!b.seat){
 if(P.drive===otherCar&&!P.seat&&n.host)return;
 if(P.drive===otherCar&&!P.seat){P.seat=true;controls()}
 Object.assign(otherCar,{on:true,moving:false,chasing:false,x:r.x,z:r.z,yaw:r.yaw,hp:b.p.body||100,speed:b.p.speed||0})
}
if(P.seat){if(!otherCar){P.seat=false;controls()}else{P.x=r.x;P.z=r.z;P.yaw=r.yaw}}
if(!b.van&&(b.ride==null&&n.plan.kind!=='chase'||b.ride==null&&n.plan.time>20))pose(buddy,r.x,r.z,r.yaw,r.motion||0);
remoteBox=null;
if(b.van){
 if(n.trackVan!==b.van.id){Object.assign(r,b.p);n.trackVan=b.van.id;msg("Polizeitransport · Ramme den Wagen mit Tempo",3600)}
 remoteBox={x:r.x,z:r.z,yaw:r.yaw,on:true,chasing:true};remotePatrol.visible=true;remotePatrol.position.set(r.x,0,r.z);remotePatrol.rotation.y=-r.yaw;return}
if(b.patrol?.length&&!alert){let [x,z,y]=b.patrol[0];remoteBox={x,z,yaw:y,on:true};remotePatrol.visible=true;remotePatrol.position.set(x,0,z);remotePatrol.rotation.y=-y}
}
function hubAction(s){
let n=net,a=n.plan,b=n.peer;
if(a.kind==='heist'&&!a.stage&&!P.drive&&delta(P,kiosk)<3.2)return 'Beute';
if(a.kind!=='chase'&&b?.ride!=null&&b.p&&delta(P,b.p)<5.4)return 'Mitfahren';
return s}
function useHub(){
let n=net,b=n.peer;
if(!P.drive&&hubAction('')==='Beute'){n.grab=true;msg('Beute geholt · Steig ein!');return true}
if(!P.drive&&hubAction('')==='Mitfahren'){P.drive=cars[b.ride];P.seat=true;reset();controls();return true}
if(P.drive){
let v=P.drive;if(!P.seat)n.drop={id:++n.picks,i:v.i,x:v.x,z:v.z,yaw:v.yaw};
P.seat=false}
if(!P.drive&&n.plan.kind==='chase'&&nearest()?.i===b?.ride){msg('Der Wagen ist besetzt');return true}return false}
function hubTick(dt){
let n=net,a=n.plan,b=n.peer;
if(a.finished){if(n.host&&Date.now()>=a.endAt)hubStage(n,{id:n.index+1,kind:'free'});return false}
if(n.host&&a.kind!=='free'){
 if(n.cancel||b?.round===n.index&&b.cancel){finishJob(-2);return false}
 if(b?.round!==n.index)return false;
 a.time=Math.max(a.time,(Date.now()-n.stageStart)*.001);
 if(a.kind==='sim'&&a.time>2.5){let [x,y]=a.scores=simulate(a.clubs[0].power,a.clubs[1].power);finishJob(x===y?-1:x>y?0:1);return false}
 if(a.kind==='versus'){
 a.scores=[(b.p?.epoch||0)+Number(!!b.p?.dead),n.epoch+Number(!!P.dead)];
 if(Math.max(...a.scores)>=5)finishJob(a.scores[0]>=5?0:1)
 }
 if(a.kind==='chase'&&b.p){
 let d=delta(P,b.p),runner=a.who?P:b.p;
 if(a.time>20){if(!a.ping||a.time-a.mark>=10){a.ping=pt(runner.x,runner.z);a.mark=a.time}
 n.capture=d<5&&clear(P,b.p)?n.capture+dt:0;a.progress=n.capture;
 if(n.capture>=2)finishJob(a.who);else if(a.time>=320)finishJob(1-a.who)}
 if(P.hp<=0||b.p.hp<=0)finishJob(P.hp<=0?1:0)
 }
 if(a.kind==='heist'&&b.p){
 if(!a.stage&&((n.grab&&delta(P,kiosk)<4)||(b.grab&&delta(b.p,kiosk)<4))){a.stage=1;a.alarm=a.time;wanted(3);msg('Fahndung · Flieht zur Garage')}
 if(a.stage&&delta(P,garage)<8&&delta(b.p,garage)<8)finishJob(2);
 else if(a.stage&&a.time-a.alarm>=90||P.hp<=0||b.p.hp<=0)finishJob(-1)}
}
if(a.kind==='raid'){raidTick(n,a,b,dt);return true}if(a.kind==='league')return true;syncOther(dt);
if(a.kind==='heist'&&objective?.x!==(a.stage?garage.x:kiosk.x))objective=a.stage?{...garage,label:'Garage · Mühlenstr.'}:{...kiosk,label:'Kiosk am Markt'};
if(a.kind==='chase'){
 if(objective?.x!==a.ping?.x||objective?.z!==a.ping?.z)objective=a.who===mine()&&a.ping?{...a.ping,label:'Letzte Sichtung'}:null;
 if(a.who===mine()&&a.time<20){showCars();roadCamera();return false}}
return true}
function hubHud(L){
let n=net,a=n.plan,b=n.peer;
if(!n.remote||b?.round!==n.index)return;
if(mode==='road'&&a.kind!=='chase'){
let r=n.remote;
let [x,y,z]=project(r.x,2.38,r.z);if(z>0&&z<1&&!P.seat&&delta(r,P)>1.1&&!(x<36*L&&y<48*L))txt('TEAM · '+Math.round(delta(P,r))+' M',x,y,3.8*L,'#67fbff')}
let s='';
if(a.kind==='chase')s=(mine()===a.who?'JÄGER':'FLUCHT')+'  ·  '+(a.time<20?'VORSPRUNG '+Math.ceil(20-a.time):Math.ceil(320-a.time))+' S'+(a.progress>0?' · '+Math.round(50*a.progress)+' %':'');
if(a.kind==='heist'&&a.stage)s='BEUTE   /   '+Math.max(0,Math.ceil(90-a.time+a.alarm))+' S';
if(a.kind==='free'&&!objective)s='RHEYDT   /   '+n.code;
if(s)txt(s,W/2,L*(a.kind==='free'?8:25),4.4*L,'#8df1ff')}
function teamCmd(kind,target){net.cmd={s:++net.serial,kind,v:footballDirection(),k:power(),target}}
function remoteTeam(p,dt){
let n=net,b=n.peer,v=b?.v||[0,0],cmd=b?.cmd;
if(xy(...v)>.08)stepTo(p,p.x+hold(v[0],1),p.z+hold(v[1],1),dt*(b.fast?9.6:6.14));
if(!cmd||cmd.s<=n.seen)return;n.seen=cmd.s;
if(cmd.kind==='slide'&&owner>=5)beginSlide(p,v);
if(owner!==1)return;
if(cmd.kind==='pass'&&cmd.target)sendPass(cmd.target);
if(cmd.kind==='shoot')strike(hold(cmd.v[0],1),hold(cmd.v[1],1),clamp(cmd.k,.12,1));
if(cmd.kind==='target'){kick(cmd.target.x,home.z-23,29,.49,-1,true);flight.endY=clamp(cmd.target.y,.22,2.8)}}
function guestTeam(dt){
let b=net.peer;if(leaguePvP()&&b?.away>=5&&b.away<=8)net.away=b.away;if(b?.s?.length===10){players.forEach((p,i)=>{let v=b.s[i];Object.assign(p,{...v,x:mix(p.x,v.x,dt*15),z:mix(p.z,v.z,dt*15)})});ball=b.ball;owner=b.owner;round.clock=b.clock;round.score=b.score}fieldView()}

function duelCombat(dt){
let n=net,r=n.remote;n.protect-=dt;foes=[];
if(r&&!r.dead&&r.hp>0)foes=[{...r,i:0,kind:1,armor:0}];
fightView()}
function postDuelHit(a,d){
let n=net;if(a.guard||n.plan.finished)return;
n.events.push([++n.seq,a.epoch,d]);if(n.events.length>16)n.events.shift()}
function pathStep(a,to,dt,speed,r){
let d=delta(a,to);if(d<.09)return;
let step=Math.min(d,speed*dt),turn=ang(a,to);
let valid=b=>!blocked(a.x+Math.sin(b)*step,a.z-Math.cos(b)*step,r);
if(!valid(turn)||a.detour>0){
 if(!a.detour||a.detour<=0){
 let options=[1,-1].map(s=>{let b=turn+s*1.52,k=0;for(let i=1;i<=9;i++){let p=pt(a.x+Math.sin(b)*i,a.z-Math.cos(b)*i);if(blocked(p.x,p.z,r))break;k+=clear(p,to,.1,.1)?7:1}return [k,b]});a.wall=options.sort((a,b)=>b[0]-a[0])[0][1];a.detour=.66}
 a.detour-=dt;if(clear(a,to,.1,.1)&&valid(turn))a.detour=0;
 else turn=a.wall}
for(let k of [0,.47,-.47,.96,-.96,1.58,-1.58,2.4,-2.4,3.14])if(valid(turn+k)){
a.x+=Math.sin(turn+k)*step;a.z-=Math.cos(turn+k)*step;return turn+k}}
function walkers(dt){
populate();let hub=inHub(),n=net;
for(let [i,p] of people.entries()){
let snap=hub&&!n.host?n.peer?.walkers?.[i]:null;
if(snap&&!(p.fall>0)){
p.x=mix(p.x,snap[0],dt*8);p.z=mix(p.z,snap[1],dt*8);p.dv=snap[2];
if(snap[3]>.05){pose(p,p.x,p.z,0,0,(snap[4]||0)+.15,1.51);continue}}
let v=P.seat?null:P.drive;
if(hub&&n.host&&n.peer?.ride!=null&&!n.peer.seat&&delta(n.peer.p,p)<2.6)v=cars[n.peer.ride];
if(p.fall>0){
 p.lane=null;p.baseZ=p.z;p.fall-=dt;p.air+=p.lift*dt;p.lift-=dt*12.7;
 if(p.air<0){p.air=0;p.lift=Math.abs(p.lift)>.9?-p.lift*.2:0}
 let f=Math.exp(-dt*(p.air>0?1:6));p.dx*=f;p.dz*=f;
 move(p,p.dx*dt,p.dz*dt,.28);
 let roll=Math.min(1,p.fall/.7,(5.5-p.fall)/.28)*1.51;
 pose(p,p.x,p.z,p.heading,0,p.air+.156*(1-Math.cos(roll)),roll);
 continue}
if(p.ko){fallen(p);continue}if(v&&Math.abs(v.speed)>3.2){
 let x=p.x-v.x,z=p.z-v.z,u=x*Math.cos(v.yaw)+z*Math.sin(v.yaw),w=x*Math.sin(v.yaw)-z*Math.cos(v.yaw);
 if(Math.abs(u)<1.17&&Math.abs(w)<2.42){
 let speed=Math.abs(v.speed);Object.assign(p,{fall:5.5,air:.12,lift:clamp(speed*.27,1.25,5.6),dx:Math.sin(v.yaw)*v.speed*.62+u*1.5,dz:-Math.cos(v.yaw)*v.speed*.62,heading:v.yaw});
 if(P.drive===v&&!P.seat){wanted(speed>13?3:2);v.hp-=Math.ceil(speed*.4);v.speed*=.79;damageBlink=.21;msg('Unfall · Polizei unterwegs');collideSound(speed)}
 continue}}
if(walkerState(p,dt))continue;if(!snap){
let speed=delta(P,p)<5&&P.drive?1.32:1.16;
if(p.lane)pathWalk(p,speed,dt);else if(p.cross){let nx=p.x+p.dv*dt*speed;if(Math.abs(nx-p.cross)>6.7||overlaps({x:nx,z:p.z},.28)||onLane(nx,p.z,.4)||blocked(nx,p.z,.23))p.dv*=-1;else p.x=nx}
else{let z=p.z+p.dv*dt*speed;if(Math.abs(z-p.baseZ)>13||overlaps({x:p.x,z},.28)||onLane(p.x,z,.4)||blocked(p.x,z,.17))p.dv*=-1;else p.z=z}}
if(delta(P,p)<73)pose(p,p.x,p.z,p.lane?p.face:p.cross?p.dv*1.57:p.dv>0?PI:0,1)}
}
function calendar(){
let id=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());
if(save.day?.id!==id){save.day={id,km:0,tally:0,rounds:0,claimed:[]};persist()}
return save.day}
function career(){
let d=calendar(),jobs=[['1,5 km fahren',Math.floor(d.km),1500,170],['3 Tore erzielen',d.tally,3,200],['Eine Teamaktion beenden',d.rounds,1,250]];
let list=jobs.map(([name,now,max,bonus],i)=>{
let done=d.claimed.includes(i);
return btn(name+' <span>'+(done?'✓':now>=max?'+'+bonus+' €':Math.min(now,max)+' / '+max)+'</span>',()=>{
 if(done||now<max)return msg('Schließe diese Aufgabe heute ab.');
 d.claimed.push(i);grant(bonus,60);career()},!done&&now>=max?'main':'')}).join('');
tip('Tagesziele','Bis Mitternacht · Tippe auf die Belohnung, um sie abzuholen.',
'<div class="sheet">'+list+btn('Mein Verein',clubhouse)+btn('Immobilien',estate)+btn('Zurück',phone)+'</div>',statusLine())}
function estate(){estateApp()}
const clubNames=['Rheydt 09','Marktelf','Südkurve','Schlosskicker'],clubColors=[0x087659,0x1261a3,0x712b7f,0x2a3749];
function teamColors(choice=save.colors||0){
for(let p of players.slice(0,4)){p.look.get('m'+0x087659)?.color.set(clubColors[choice]);
p.body.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.map){
let c=o.material.map.image,k=c.getContext('2d');k.fillStyle='#'+new T.Color(clubColors[choice]).getHexString();k.fillRect(0,0,128,128);k.fillStyle='#fff';k.fillText([12,7,5,8][p.idx],64,100);o.material.map.needsUpdate=true}})}}
function clubhouse(){
let a=saison(),c=myClub();
tip(c.name,divisions[a.level]+' · Saison '+a.n+' · Platz '+rank(a)+' · Kürzel '+c.short+(a.last?'<br>Letzte Saison: Platz '+a.last.pos+' in der '+divisions[a.last.level]:'')+'<br>Der Name bleibt gespeichert, bis du ihn hier selbst änderst. Im Team gilt die Auswahl des Gastgebers.',
btn('Liga',leagueUI,'main mini')+btn('Name ändern',renameClub)+btn('Trikot · '+['Grün','Blau','Violett','Grau'][save.colors||0],()=>{save.colors=((save.colors||0)+1)%4;teamColors();persist();clubhouse()})+btn('Zurück',career,'main'),'Vereinsprofil · '+statusLine())}
function renameClub(){
 tip('Vereinsname','Bis zu 20 Zeichen. Das Kürzel für Anzeigetafel und Tabelle wird automatisch gebildet und lässt sich danach anpassen.','<div style="width:100%;display:flex;gap:8px;flex-wrap:wrap"><input id="clubname" maxlength=20 autocomplete=off style="width:12em;text-transform:none;letter-spacing:0" value="'+myClub().name.replace(/"/g,'')+'"><input id="clubshort" maxlength=3 autocomplete=off style="width:4em" value="'+myClub().short+'"></div>'+btn('Speichern',()=>{
 let v=$('clubname').value.replace(/[<>&"'`]/g,'').trim().slice(0,20),k=$('clubshort').value.replace(/[^A-Za-zÄÖÜäöü]/g,'').toUpperCase().slice(0,3);
 if(v.length<2)return msg('Mindestens zwei Zeichen');let auto=v!==save.clubName;save.clubName=v;save.clubShort=k.length===3&&!auto?k:shortOf(v);save.clubShortOf=v;persist();arenaClub(v);clubhouse()},'main')+btn('Zurück',clubhouse),'Verein')}

