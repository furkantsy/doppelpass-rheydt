function qaBar(){
 let btn7=document.createElement('button');document.body.append(btn7);btn7.style='position:fixed;top:2px;left:2px;z-index:45;font-size:12px;min-height:23px;max-width:95vw';btn7.textContent='V13 Prüfen';
 let tests=[];function check(k,p){if(!p)throw Error(k);tests.push(k)}
 btn7.onclick=()=>{
 let before=save,write=persist;save={...fresh(),vault:1000,security:1,stored:[3],money:720,sound:false,deeds:[],channel:0};persist=()=>{};
 try{
 spawnFlat();check('WG',inside.points.length===7&&inside.points.some(p=>p.label==='Kleidung'));channel8();check('TV',save.channel===1);leaveBuilding();check('Tür',localTarget()?.text==='Betreten'&&!streetBlocked(P.x,P.z,.38));
 check('Haus'+houses.length,houses.length===16);
 for(let h of houses)if(!roadPlan(P,h,true).length||streetBlocked(h.x,h.z,.4))throw Error('Anfahrt '+h.id);
 let h=houses[0];Object.assign(P,pt(h.x,h.z));save.money=40000;moveIn13(h,h.price,false);check('Kauf',save.move11?.to===h.id&&save.move11.boxes===4&&!owned8(h));
 function haul(h){
 let o=homeOf8();Object.assign(P,pt(o.x,o.z));enterBuilding(o);useInside();leaveBuilding();
 let c=cars[0];Object.assign(P,pt(c.x,c.z));action11().task();Object.assign(c,pt(h.x,h.z));Object.assign(P,pt(h.x,h.z));action11().task();doorway10(h);useInside();leaveBuilding();check('Kiste',owned8(h))}
 function haul13(h){let m=save.move11,o=homeOf8(),c=cars[0],home0=pt(c.x,c.z);Object.assign(P,pt(o.x,o.z));enterBuilding(o);
  for(let p of inside.points.filter(p=>['TV','Schlafen','Schrank','Essen'].includes(p.label))){Object.assign(P,pt(p.x,p.z));boxSpot13()?.task()}
  check('Packen',m.packed===m.boxes);let trips=0;
  while(save.move11&&trips<5){trips++;
   while(m.taken<m.boxes&&(c.cargo13||0)<cap13(c)){if(!inside){Object.assign(P,pt(o.x,o.z));enterBuilding(o)}Object.assign(P,pt(0,2.97));boxSpot13().task();Object.assign(P,pt(c.x+2.3,c.z));moveAct13().task()}
   Object.assign(c,pt(h.x+6,h.z));while((c.cargo13||0)>0){Object.assign(P,pt(c.x+2.3,c.z));moveAct13().task();Object.assign(P,pt(h.x,h.z));moveAct13().task()}
   Object.assign(c,home0)}
  check('Kiste'+trips,owned8(h)&&!save.move11&&trips===2)}
 haul13(h);check('Ausstellung',displays12.length===9);check('Händler',!streetBlocked(dealer11.x,dealer11.z,.35));
 save.motor11={model:1,color:0xbb0000,reg:'XY 1'};applyCar11();check('SUV',cars[0].root.scale.y>1);save.motor11=null;applyCar11();
 
 quickMarket(1);let way=roadPlan(P,stadiumGate,true);check('Nord'+Math.round(way.length?delta(way.at(-1),stadiumGate):999),way.length&&delta(way.at(-1),stadiumGate)<21);
 let campusPath=roadPlan(P,campus9,true);check('Campus'+Math.round(delta(campusPath.at(-1),campus9)),delta(campusPath.at(-1),campus9)<60&&!streetBlocked(campus9.x,campus9.z,.4));
 let beforeTraining=save.money;Object.assign(P,campus9);worldAction().task();
 for(let [x,z] of route9){Object.assign(players[0],{x:home.x+x,z:home.z+z+.52});step(.02)}
 check('Dribbling',round.drill.stage===1&&ability9()[0]===2);
 let pal=players[round.drill.target];sendPass({x:pal.x,z:pal.z,i:pal.idx});for(let i=0;i<60;i++)step(.03);
 check('Pass',round.drill.turn===1);round.drill.hits=3;endDrill9();
 for(let [x,y] of corners9){finish9({x:home.x+x,y,k:.72});for(let i=0;i<54&&mode==='field';i++)step(.03)}
 check('Training',mode==='road'&&save.money===beforeTraining&&ability9()[2]===2);
 Object.assign(P,stadiumGate);save.club=3;worldAction().task();check('Anpfiff',round.kind==='league'&&names9()[0]===clubNames[3]);
 foul9(players[7],players[0]);check('Freistoss',round.set.type==='FREISTOSS'&&owner===0);step(1);
 aimDrag={id:'shoot',dx:-H*.1,dy:-H*.12};let g9=targetAim9();shootBall();aimDrag=null;check('Zielen',g9.x<home.x-1&&g9.y>1&&flight.vx<0&&!round.set);
 players[0].z=home.z-18;foul9(players[7],players[0]);check('Elfer',round.set.type==='STRAFSTOSS'&&round.set.extra==='ROT'&&bench11(7)&&eyes11());
 step(1);finish9({x:home.x-2.7,y:1.75,k:.85});for(let i=0;i<10;i++)step(.03);
 check('Schuss',round.stats[0].shots===2);
 for(let [x,y] of [[3.2,1.1],[.5,2.44]]){
  freeze=0;owner=-1;lastOwner=0;ball={x:home.x+x,z:home.z-22.8,y:.21};flight={age:0,vz:-10,vx:0,total:.02,endY:y,shot:true,by:0,height:.1};stepBall(.02);
  check(x===3.2?'Pfosten':'Latte',flight.vz>0&&!freeze)}
 whistle();check('Club',save.club===3);
 quickMarket(1);check('Wand',!report11(true)&&report11(cars[3]));
 let snapshot11=[P.x,P.z,save.money,save.chapter,save.residence].join();
 attach11({key:'test',code:'TEST'},{scene:'private'},false);
 check('Einladung',net.live&&net.plan.kind==='free'&&packet(net).plan.live&&[P.x,P.z,save.money,save.chapter,save.residence].join()===snapshot11);
 result(net,{left:true});check('Solo',!net&&active);wanted(3);wanted(3);wanted(3);check('Hitze',alert<4);for(let i=0;i<6;i++){t+=3;wanted(3)}t+=5;arrestCheck();check('Flucht',alert===5&&!transfer);
 let v=cars.find(a=>a.tag==='police'&&a.chasing);check('Polizei'+cars.filter(a=>a.chasing).length,!!v&&delta(v,P)>=72);for(let k=0;k<645&&!units.some(o=>o.active);k++){t+=.034;traffic(.034)}v=cars.find(a=>a.link?.active);check("Anfahrt"+Math.round(Math.min(...cars.filter(q=>q.chasing).map(q=>delta(q,P)))),!!v);
 P.arrest=true;arrestCheck();check('Transport',transfer&&save.vault===1000&&!save.money&&!save.kit.length);
 let a=transfer;for(let i=0;i<1900&&transfer?.boarding;i++)transport(.04);let from8=pt(v.x,v.z);for(let i=0;i<235&&transfer;i++)transport(.04);
 check('Strecke'+Math.round(delta(v,station8)),transfer&&!transfer.boarding&&delta(v,station8)>110&&delta(from8,v)>10);
 for(let seq of [1,2]){t+=2;receiveRam({ride:0,p:v,ram:{id:a.id,x:v.x,z:v.z,speed:21,seq}})}
 check('Rettung',!transfer&&!save.sentence&&!P.drive);quickMarket(1);wanted(1);v=cars.find(z=>z.tag==='police'&&z.chasing);dismount(v);arrest(v.link);for(let j=0;j<6200&&transfer;j++)transport(.04);check('Hbf',inCell()&&delta(v,station8)<42);insideFrame(0);paint();
 Object.assign(P,pt(-1.3,0));cellUse();check('Bank',inside.press);for(let i=0;i<6;i++){down.use=false;cellTick(1.2);down.use=true;cellTick(1.2)}
 check('Satz',!inside.press);jailState13().card=true;P.x=7.58;P.z=-17.0;jailAct13()[1]();check('Hof',!inside);
 save.season=undefined;
 quickMarket(1);midnight(0);check('Nacht',tod===2&&footJob.night);let money=save.money;
 let p=people[0];Object.assign(p,{x:P.x+.78,z:P.z,wait:0});fist8(p);t+=.32;swingStep(P);check('Schlag',p.energy<72&&p.hostile);
 t+=2;swingStep(P);P.punch=0;counter8(p,false);t+=.4;swingStep(p);check('Konter',P.hp<100);hit8(p,100);check('KO',!!p.ko);
 let police8=units[0];Object.assign(police8,{x:P.x+.8,z:P.z,active:true});hit8(police8,115);check('Stock',police8.ko&&pickups.some(q=>q.item==='Stock'));grab8(pickups.find(q=>q.item==='Stock'));check('Beute',save.baton);
 quickMarket(1);check('Spur',cars.slice(4,8).every(v=>v.lane));check('Wege'+people.filter(o=>onLane(o.x,o.z)).map(o=>[o.x,o.z]),people.every(o=>!onLane(o.x,o.z)));

 let m0=save.money;for(let i=0;i<6;i++)settle(2,0,'SV',true);check('Aufstieg',saison().level===1&&save.money-m0===6*(60+save.contract13.wage)+400);
 for(let i=0;i<6;i++)settle(0,2,'SV',true);check('Abstieg',saison().level===0);
 startField('league');close();for(let i=0;i<80;i++)step(.03);whistle();check('Liga',saison().played===1);
 let n=net={host:true,kind:'hub',started:true,code:'TEST',serial:0,tick:0};startHub(n);
 check('Wohnung',!!inside&&inside.door===homeOf8());leaveBuilding();
 let home10=homeOf8(),entry10=houses[2];save.money=200000;moveTest();
 function moveTest(){Object.assign(P,pt(entry10.x,entry10.z));moveIn10(entry10);haul(entry10);check('Umzug',!owned8(home10)&&owned8(entry10)&&save.deeds.length===1)}
 let orig=n;stopRoom();n=net={host:false,kind:'hub',started:true,code:'TEST',serial:0,tick:0,first:12};startHub(n);
 let dm=0,ft=0;cars[0].root.traverse(m=>{if(m.visible&&m.material?.name==='DM12')dm++;if(m.visible&&m.material?.name==='FT12')ft++});
 check('Gast',inside.door.id===12);check('Park'+Math.round(delta(ret,cars[0])),delta(ret,cars[0])<85);check('DM12-'+dm+'-'+ft,dm>0&&!ft);
  check('Privat',packet(n).p==null);leaveBuilding();stopRoom();
 n=net=orig;startHub(n);leaveBuilding();
 for(let id of ['1','2','3','4','5a','5b','6']){
  arc10(n,id);close();let a=n.plan;let q=a.target;
  Object.assign(P,pt(q.x,q.z));if(['2','5a','5b'].includes(id))P.drive=cars[0];
  let b=n.peer={round:a.id,p:pt(q.x,q.z),ride:P.drive?1:null,scene:'street'};if(id==='1')check('Tor',worldAction()?.text==='Gegeneinander');n.kick11=true;storyTick10(n,a,b,.02);
  check('K'+id,n.plan.kind===(['1','4'].includes(id)?'team':['3','6'].includes(id)?'mission':'free'));
  if(['3','6'].includes(id)){let hp=foes[0].hp;storyCombat10(n,{round:n.index,hits:[[1,n.index,0,10]]});check('Treffer',foes[0].hp<hp)}
  P.drive=null;hubStage(n,{id:n.index+1,kind:'free'});close()
 }
 startHub(n);leaveBuilding();
 check('Limit',check11(houses[5])&&check11(houses[8])&&!check11(houses[9]));
 let peer={offer:{kind:'raid',at:door10().id,id:'xyz'}};save.vault=2000;save.security=0;raid11(n,peer);n.alarm11.start-=11000;raid11(n,peer);raid11(n,peer);check('Raub',save.vault===500);
  hubStage(n,{id:4,kind:'free'});acceptJob(n,{kind:'league'},0);n.peer={round:n.index,v:[0,1],p:{x:0,z:0}};let z=players[5].z;
 for(let i=0;i<22;i++)step(.034);check('5v5',players[5].z>z);check('Paket',JSON.stringify(packet(n)).length<15500);whistle();check('Duo',saison().played===2);
 btn7.textContent=tests.join(' · ')+' OK';net=null;inside=null;menu()
 }catch(e){btn7.textContent=tests.join(' ')+' FEHLER '+e.message+' '+e.stack.slice(0,134);console.error(e);paused=true}finally{save=before;persist=write}
 }
}
