const roaming10=()=>inHub()&&net.plan?.kind==='free';
const lock10=()=>inHub()&&!roaming10();
const scene10=()=>raidNow()?'raid':inside||roaming10()&&mode!=='road'?'private':mode==='road'?'street':mode;
const door10=()=>{let h=homeOf8();return {id:h.id||0,x:h.x,z:h.z}};
const starters10=()=>houses.filter(h=>h.id>10).map(h=>h.id);
function setHome10(h){
 save.residence=h.id||0;save.deeds=h.id?[h.id]:[];
 for(let a of houses)a.board.visible=!owned8(a);persist()
}
function buy10(h){
 if(!inHub())return buy13(h);
 if(owned8(h))return enterBuilding(h);
 if(save.move11)return msg("Erst den Umzug abschließen");if(inHub()&&(net.offer||net.ok||net.bid))return msg('Erst die laufende Anfrage beenden');
 if(save.money<h.price)return msg('Dir fehlen '+(h.price-save.money)+' €');
 if(bid8?.id!==h.id||t>bid8.until){bid8={id:h.id,until:t+5};return msg('Umziehen für '+h.price+' €? Erneut tippen · Alte Wohnung wird frei',4700)}
 bid8=null;
 if(inHub()){net.bid=h;return msg('Prüfe Wohnung …')}
 moveIn10(h)
}
function moveIn10(h){
 if(!h||inside||P.drive||alert||!soloWalk()||delta(P,h)>3||save.money<h.price)return;
 save.money-=h.price;save.move11={to:h.id,phase:0};objective={...homeOf8(),label:'Umzug · Kiste abholen'};navAt=-1;persist();msg('Bezahlt · Hol die Kiste aus deiner bisherigen Wohnung')
}
function doorway10(h){
 if(delivery11(h))return enterBuilding(h);
 if(!owned8(h)&&!check11(h))return;
 
 if(!roaming10())return buy10(h);
 if(owned8(h))return enterBuilding(h);
 if(bid8?.id===h.id&&t<=bid8.until)return buy10(h);
 tip(h.label,'Ein Umzug gibt die alte Wohnung frei. Für einen Raid musst du hier den richtigen Eingang gefunden haben.',
 btn('Umziehen · '+h.price+' €',()=>{close();buy10(h)},'main mini')+btn('Raid versuchen',()=>{
 if(net.offer||net.ok||net.bid)return msg('Beende zuerst den laufenden Auftrag');
 if(net.nextRaid>Date.now())return msg('Nächster Versuch in '+Math.ceil((net.nextRaid-Date.now())/1000)+' s');
 net.nextRaid=Date.now()+30000;net.offer={id:sessionId().slice(0,8),kind:'raid',at:h.id||0};
 net.raidUntil=Date.now()+27000;close();msg('Einbruch · Bis zu 22 Sekunden an der Tür bleiben')
 },'mini')+btn('Zurück',close,'mini'),'Wohnhaus · '+statusLine())
}
function plate10(o,dm){
 o.traverse(m=>{if(m.material?.name==='FT12')m.visible=!dm;if(m.material?.name==='DM12')m.visible=dm})
}
function fleet10(n){
 const me=cars[0],other=cars[1];
 if(!crewCar){crewCar=(me.original11||me.root).clone();scene.add(crewCar);other.baseRoot=other.root}
 other.remoteKey11=null;other.root.visible=false;other.root=n?crewCar:other.baseRoot;
 other.on=false;other.remoteKey11=null;other.root.visible=false;other.own=!!n;
 plate10(me.root,!!n&&!n.host);plate10(crewCar,!!n&&n.host);
 if(n)crewCar.getObjectByName('Fahrer').visible=false
}
function park10(h){
 let me=cars[0];
 let nodes=roadNodes.filter(a=>delta(a,h)<80).sort((a,b)=>delta(a,h)-delta(b,h));
 for(let node of nodes)for(let [to] of node.car){
 let yaw=ang(node,to);
 for(let d of [2.4,1.7,-2.4,0]){
 let q={x:node.x+d*Math.cos(yaw),z:node.z+d*Math.sin(yaw),yaw};
 if(delta(q,h)>3.3&&!carBarrier(q,me)){Object.assign(me,q);return}
 }}
 firstPark(1)
}
function arrive10(n){
 visit=active=true;mode='road';skyTime(0);
 if(!n.host&&n.first){let h=houses.find(q=>q.id===n.first);if(h)setHome10(h)}
 const h=homeOf8();park10(h);
 Object.assign(P,{x:h.x,z:h.z,yaw:h.yaw+PI,hp:save.homeHP||100});
 enterBuilding(h);
 msg(h.label+'  /  MG '+(n.host?'FT':'DM')+' 12 · Handy → Funk oder Story',4800)
}
function restore10(n,a){
 visit=active=true;mode='road';let back=n.back10;
 if(back){Object.assign(P,back.p);Object.assign(cars[0],back.car);n.back10=null}
 if(a.arc){n.returnArc=null;route10(n,a);showFrame();chapterCard(a.arc,()=>intro(a.arc));return}
 skyTime(0);showFrame();close();msg('Freie Stadt · '+n.code+' · Handy → Story')
}
function remember10(n){
 const me=cars[0],where=inside?ret:P;
 n.back10={p:{x:where.x,z:where.z,yaw:where.yaw,pit:.08,hp:P.hp||100},car:{x:me.x,z:me.z,yaw:me.yaw,hp:me.hp}};
 if(P.drive&&!P.seat){let q=freeDoor(P.drive);if(q)Object.assign(n.back10.p,q)}
}
function openWorld10(n,a){
 a.hoop12=hoop12;a.reserved11=save.move11?.to;a.loot11=n.loot11;a.move11=save.move11?.phase;a.rob11=n.rob11;a.lost11=n.lost11;a.door=door10();a.v10=true;a.scene=scene10();
 if(n.bid)a.bid=n.bid.id||'gracht';
 let car=cars[0];a.nearCar={motor:save.motor11,x:car.x,z:car.z,yaw:car.yaw,roof:hardTop.visible,hp:car.hp};
 if(a.scene==='private'){delete a.p;delete a.road;delete a.walkers;delete a.patrol;delete a.ride}
 if(n.offer?.kind==='raid'&&(Date.now()>n.raidUntil||P.drive||inside||delta(P,houses.find(h=>h.id===n.offer.at)||flatDoor)>2.65)){
 n.offer=a.offer=null;msg('Keine Reaktion an dieser Tür')}
 sendVoice10(a);
 if(n.host)a.story=n.story;
 if(a.scene==='fight'&&n.plan.kind==='mission'){
 if(n.host)Object.assign(a,{damage:n.damage,attacker:n.attacker,foes:foes.map(({x,z,yaw,kind,i,hp,armor,laser,moving,flash})=>({x,z,yaw,kind,i,hp,armor,laser,moving,flash}))});
 else a.hits=n.hits
 }
 return a
}
function other10(n,b){
 listen10(b);
 if(b.story&&!n.host)n.story=b.story;
 if(!b.p){n.remote=null;remoteBox=null}
 if(b.ride===0)b.ride=1;else if(b.ride===1)b.ride=0;
 if(b.release?.i===0)b.release=null;
 if(!inHub()||mode!=='road')return;
 let v=cars[1],q=b.nearCar;
 if(q&&P.drive!==v){
  if(!v.on||b.ride!==1)Object.assign(v,{x:q.x,z:q.z,yaw:q.yaw,speed:0});
  v.on=true;v.hp=q.hp;v.moving=false;
  let key=JSON.stringify(q.motor||null);
 if(key!==v.remoteKey11){v.remoteKey11=key;v.root.visible=false;if(v.root!==crewCar)scene.remove(v.root);v.root=q.motor&&/^[A-Z]{1,2} ?[0-9]{1,4}$/.test(q.motor.reg)&&Number.isInteger(q.motor.model)&&cars11[q.motor.model]?vehicle11(q.motor):crewCar}
 if(v.root===crewCar)v.root.getObjectByName('Fahrer').visible=b.ride===1;
  if(v.root===crewCar)v.root.getObjectByName('Hardtop').visible=!!q.roof
 }else if(P.drive!==v)v.on=false;
 if(P.seat&&(!b.p||b.ride==null)){P.seat=false;P.drive=null;controls()}
}
function radioHud10(){
 if(!inHub()||!voice10?.enabled)return;
 let u=H/100;rect(3*u,3*u,29*u,6.6*u,'#071d20df');
 txt(voice10.channel?'●  FUNK  0'+voice10.channel:'●  MIKRO  AN',17.5*u,6.3*u,3.55*u,lime)
}
function phone10(){
 let n=net;
 if(!roaming10()||mode!=='road'||inside)return radio10();
 let names=['Karte','Verein','Zuhause','Team','Aufträge','Ziele','Inventar','Pokale','System','Story','Rang','Funk'];
 let actions=[cityPlan,leagueUI,estateApp,duoMenu,()=>footJob?errands():errands(false),career,shop,achievements,settings,storyPhone10,()=>navigate8({...cars[0],label:'MG '+(save.motor11?.reg||(n.host?'FT':'DM')+' 12')}),radio10];
 const colors=['#168aa3','#178b4b','#b46d32','#3b6cef','#755be5','#bd3d54','#586478','#c99315','#525e6f','#1e9b86','#365793','#bd4936'];
 let apps=names.map((name,i)=>btn('<span style="background:'+colors[i]+'"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(i===11?'M8 5a4 4 0 018 0v6a4 4 0 01-8 0zM5 10v1a7 7 0 0014 0v-1M12 18v4M8 22h8':i===10?'M2 12l3-7h14l3 7v7h-3v-2H5v2H2zM3 11h18M6 14h2M16 14h2':appIcons[name])+'"/></svg></span>'+(i===10?'Auto':name),actions[i],'app8')).join('');
 handset('<div class="widget8"><small>RAUM  /  '+n.code+'</small><strong>'+save.money+' €</strong><span>'+ (voice10?.enabled?voice10.channel?'Funk 0'+voice10.channel:'Mikrofon · Umgebung':'Mikrofon aus')+'</span></div><div class="apps8">'+apps+'</div>'+btn('Schließen',close,'return8'))
}
// The host owns the co-op checkpoint. Single-player saves are independent.
function storyPhone10(){
 let n=net,a=n.plan,id=a.arc||n.story||'1';
 if(a.arc)return tip(chapters[id][0],chapters[id][2]+' Erreicht beide das Ziel. Das Handy zeigt nur deinen Weg.',
 btn('Route',()=>{objective={...a.target};navAt=-1;close()},'main')+btn('Gemeinsam pausieren',()=>{n.cancel=true;close()})+btn('Raum verlassen',leavePrompt),'Koop · Kapitel '+id);
 if(n.offer||n.ok||footJob)return msg('Schließe zuerst die laufende Aufgabe ab');
 tip(id==='7'?'Neue Saison':chapters[id][0],(id==='7'?'Kampagne gemeinsam neu starten? ':chapters[id][2]+' ')+'Der gemeinsame Kontrollpunkt wird beim Gastgeber gespeichert.',
 btn('Zusammen spielen',()=>{n.offer={kind:'story',id:sessionId().slice(0,8)};close();msg('Dein Kollege kann die Kampagne jetzt annehmen')},'main mini')+btn('Zurück',phone,'mini'),'Koop · Kapitel '+id)
}
function arc10(n,id,branch){n.kick11=false;
 let plan={id:n.index+1,kind:'free',arc:id==='7'?null:id,time:0,phase:0,branch:branch||n.plan.branch||save.branch10||''};
 if(id==='7')plan.done=true;
 hubStage(n,plan)
}
function route10(n,a){
 let id=a.arc;n.hint10=false;
 skyTime(id==='1'?0:['2','4'].includes(id)?1:2);
 if(!a.target)a.target=id==='1'||id==='4'?{...stadiumGate}:id==='2'||id==='5b'?{...market,label:id==='2'?'Mert · Marktplatz':'Mert befreien'}:id==='3'?{...depot,label:'Güterbahnhof'}:id==='6'?{...castle,label:'Schloss Rheydt'}:{x:105.34,z:-44.43,label:'Flucht · Hauptstraße'};
 objective={...a.target};n.phase10=a.phase;navAt=-1;if(id==='5a')trail(2,'gang')
}
function storyTick10(n,a,b,dt){
 if(!a.arc)return;
 if(n.phase10!==a.phase){n.phase10=a.phase;objective={...a.target};navAt=-1;msg(a.target.label)}
 if(a.arc==='5b'&&!a.phase)stageTime=Math.max(0,150-a.time);else stageTime=0;
 if(!inside&&mode==='road'&&delta(P,a.target)<24&&!n.hint10){n.hint10=true;msg(['1','3','4','6'].includes(a.arc)?'Beide aussteigen und zum Treffpunkt gehen':'Beide im Auto zum Ziel · Mitfahren zählt',4500)}
 if(!n.host)return;
 if(atGate11()&&['1','4'].includes(a.arc)&&!n.kick11)return;
 if(n.cancel||b?.round===a.id&&b.cancel)return hubStage(n,{id:n.index+1,kind:'free'});
 if(!b||b.round!==a.id||mode!=='road'||inside||transfer)return;
 a.time+=dt;
 if(a.arc==='5b'&&!a.phase&&a.time>150){a.time=0;msg('Zeit abgelaufen · Noch ein Versuch');return}
 if(!b.p||b.scene!=='street')return;
 let id=a.arc,foot=['1','3','4','6'].includes(id),r=foot?9:22;
 if(delta(P,a.target)>r||delta(b.p,a.target)>r||foot&&(P.drive||b.ride!=null))return;
 if(id==='1'||id==='4'||id==='3'||id==='6'){
  return hubStage(n,{id:n.index+1,kind:['1','4'].includes(id)?'team':'mission',arc:id,branch:a.branch,colors:save.colors||0,club:save.club||0,scores:[0,0],time:0})
 }
 if(!P.drive||b.ride==null)return;
 if(id==='2')return arc10(n,'3');
 if(id==='5b')return arc10(n,'6');
 if(id==='5a'){
  if(a.phase===2)return arc10(n,'6');
  a.target=a.phase++?{x:424.4,z:-81.66,label:'Dorfbroicher Straße'}:{x:168.32,z:-50.38,label:'Hauptstraße'}
 }
}
function next10(n,a){
 let w=a.finished.winner;
 if(a.arc&&w!==-2){
 if(a.arc==='1')return arc10(n,'2');
 if(a.arc==='4')return arc10(n,w===2?'5a':'5b',w===2?'win':'loss');
 if(w!==2)return arc10(n,a.arc);
 if(a.arc==='3')return arc10(n,'4');
 if(a.arc==='6'){
  if(!a.choice){a.choice=true;
  const end=i=>{a.resolution=i;close();a.endAt=Date.now()+2400;save.end10=i;persist();msg(i)};
  return tip('Merts Aufnahme','Nele will die Beweise veröffentlichen. Was macht ihr?',
  btn('An Nele senden',()=>end('Offene Karten'),'main mini')+btn('Löschen',()=>end('Abseits'),'mini'),'Schloss Rheydt · Finale')}
  if(!a.resolution)return;
  return arc10(n,'7')
 }}
 hubStage(n,{id:n.index+1,kind:'free'})
}
function storyCombat10(n,b){
 if(n.plan.kind!=='mission'||n.index!==b.round||mode!=='fight'||n.plan.finished)return;
 if(n.host){for(let [s,w,i,d] of b.hits||[]){
 if(s<=n.seen||w!==n.index||!foes[i])continue;
 n.seen=s;applyHit(foes[i],clamp(d,0,277))
 }}else if(b.foes){
 foes=b.foes.map((f,i)=>({...f,tx:f.x,tz:f.z,...(foes[i]?{x:foes[i].x,z:foes[i].z}:{})}));
 if(b.damage>n.applied){hurt(b.damage-n.applied,b.attacker||P);n.applied=b.damage}
 }
}
function short10(){
 tip('Kurzspiele','Für eine freie Stadt mit Kampagne wähle Online → Raum erstellen.',
 ['coop','pen','duel'].map(k=>btn(gameNames[k],()=>connect(k),'mini')).join('')+btn('Zurück',rooms,'mini'))
}
