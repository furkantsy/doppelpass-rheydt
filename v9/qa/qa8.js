function qaBar(){
 let btn7=document.createElement('button');document.body.append(btn7);btn7.style='position:fixed;top:2px;left:2px;z-index:45;font-size:12px;min-height:23px;max-width:95vw';btn7.textContent='V9 Prüfen';
 let tests=[];function check(k,p){if(!p)throw Error(k);tests.push(k)}
 btn7.onclick=()=>{
 let before=save,write=persist;save={...fresh(),vault:1000,security:1,stored:[3],money:720,sound:false,deeds:[],channel:0};persist=()=>{};
 try{
 spawnFlat();check('WG',inside.points.length===5);channel8();check('TV',save.channel===1);leaveBuilding();check('Tür',localTarget()?.text==='Betreten'&&!streetBlocked(P.x,P.z,.38));
 check('Haus'+houses.length,houses.length===10);
 for(let h of houses)if(!roadPlan(P,h,true).length||streetBlocked(h.x,h.z,.4))throw Error('Anfahrt '+h.id);
 let h=houses[0];Object.assign(P,pt(h.x,h.z));housing(h);housing(h);check('Kauf',owned8(h)&&inside?.door===h);leaveBuilding();
 quickMarket(1);let way=roadPlan(P,stadiumGate,true);check('Nord'+Math.round(way.length?delta(way.at(-1),stadiumGate):999),way.length&&delta(way.at(-1),stadiumGate)<21);
 Object.assign(P,pt(275,-839));check('Trainingsplatz',worldAction()?.text==='Training');let cash8=save.money;startSlalom();
 for(let i=0;i<5;i++){P.x=277+i*2.52;P.z=-839+(i%2?1:-1);careerTick(.02)}
 check('Training',(save.pro.prog.dribbling>0||save.pro.dribbling>66)&&save.money===cash8&&save.fit<100);Object.assign(P,stadiumGate);worldAction().task();check('Anpfiff',round.kind==='league'&&round.pro&&pros.length===22);for(let i=0;i<40;i++)step(.03);whistle();check('Tabelle',saison().played===1&&saison().table.reduce((s,e)=>s+e.sp,0)===8);
 quickMarket(1);wanted(3);wanted(3);wanted(3);check('Hitze',alert<4);for(let i=0;i<6;i++){t+=3;wanted(3)}t+=5;arrestCheck();check('Flucht',alert===5&&!transfer);
 let v=cars.find(a=>a.tag==='police'&&a.chasing);check('Polizei',!!v);dismount(v);check('Kontakt',v.link?.active);
 P.arrest=true;arrestCheck();check('Transport',transfer&&save.vault===1000&&!save.money&&!save.kit.length);
 let a=transfer;for(let i=0;i<800&&transfer?.boarding;i++)transport(.04);let from8=pt(v.x,v.z);for(let i=0;i<235&&transfer;i++)transport(.04);
 check('Strecke'+Math.round(delta(v,station8)),transfer&&!transfer.boarding&&delta(v,station8)>110&&delta(from8,v)>10);
 for(let seq of [1,2]){t+=2;receiveRam({ride:0,p:v,ram:{id:a.id,x:v.x,z:v.z,speed:21,seq}})}
 check('Rettung',!transfer&&!save.sentence&&!P.drive);quickMarket(1);wanted(1);v=cars.find(z=>z.tag==='police'&&z.chasing);dismount(v);arrest(v.link);for(let j=0;j<6200&&transfer;j++)transport(.04);check('Hbf',inCell()&&delta(v,station8)<42);insideFrame(0);paint();
 Object.assign(P,pt(-1.3,0));cellUse();check('Bank',inside.press);for(let i=0;i<6;i++){down.use=false;cellTick(1.2);down.use=true;cellTick(1.2)}
 check('Satz',!inside.press);P.x=7.6;P.z=-17.4;cellTick(.016);check('Hof',!inside);
 save.season=undefined;
 quickMarket(1);midnight(0);check('Nacht',tod===2&&footJob.night);let money=save.money;
 let p=people[0];Object.assign(p,{x:P.x+.78,z:P.z,wait:0});fist8(p);t+=.32;swingStep(P);check('Schlag',p.energy<72&&p.hostile);
 t+=2;swingStep(P);P.punch=0;counter8(p,false);t+=.4;swingStep(p);check('Konter',P.hp<100);hit8(p,100);check('KO',!!p.ko);
 let police8=units[0];Object.assign(police8,{x:P.x+.8,z:P.z,active:true});hit8(police8,115);check('Stock',police8.ko&&pickups.some(q=>q.item==='Stock'));grab8(pickups.find(q=>q.item==='Stock'));check('Beute',save.baton);
 quickMarket(1);check('Spur',cars.slice(4,8).every(v=>v.lane));check('Wege'+people.filter(o=>onLane(o.x,o.z)).map(o=>[o.x,o.z]),people.every(o=>!onLane(o.x,o.z)));

 for(let i=0;i<7;i++)settle(2,0,'SV',true);check('Aufstieg',saison().level===1&&save.money>1000&&saison().table[0].sp===0);
 for(let i=0;i<7;i++)settle(0,2,'SV',true);check('Abstieg',saison().level===0);
 save.clubName='FC Testelf';check('Name',myClub().short==='TES'&&opp().name!==myClub().name);
 startField('league');close();for(let i=0;i<80;i++)step(.03);whistle();check('Liga',saison().played===1);
 let n=net={host:true,kind:'hub',started:true,code:'TEST',serial:0,tick:0};startHub(n);
 n.peer={round:0,clubSet:clubSet(),consent:{id:'xyz',...stake()}};acceptJob(n,{kind:'raid',id:'xyz'},0);n.peer={round:1,p:{x:3,z:0}};check('Raid',raidNow());
 n.held=true;P.x=.69;P.z=-2.83;let cash=save.money;
 for(let i=0;i<240;i++)step(.034);check('Beute',save.money===cash+150);
 hubStage(n,{id:2,kind:'free'});n.consent={id:'def',...stake()};acceptJob(n,{kind:'raid',id:'def'},1);n.peer={round:3,p:{x:3,z:-1}};n.held=true;
 for(let i=0;i<94;i++)step(.034);check('Abwehr',n.plan.finished?.winner===0&&save.vault===1000);
 hubStage(n,{id:4,kind:'free'});acceptJob(n,{kind:'league'},0);n.peer={round:n.index,v:[0,1],p:{x:0,z:0}};let z=players[5].z;
 for(let i=0;i<22;i++)step(.034);check('5v5',players[5].z>z);check('Paket',JSON.stringify(packet(n)).length<15500);whistle();check('Duo',saison().played===2);
 btn7.textContent=tests.join(' · ')+' OK';net=null;inside=null;menu()
 }catch(e){btn7.textContent=tests.join(' ')+' FEHLER '+e.message+' '+e.stack.slice(0,134);console.error(e);paused=true}finally{save=before;persist=write}
 }
}
