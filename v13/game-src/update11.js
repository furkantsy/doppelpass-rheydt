function report11(hit){return !!hit&&hit!==true&&hit.on===true&&!hit.chasing&&cars.includes(hit)}
let lobby11=null;
function online11(){
 if(net)return duoMenu();
 if(!active)return rooms();
 let code=lobby11?.code;
 tip(code||'Freund einladen',code?'Deine Welt bleibt offen. Dein Kollege gibt diesen Code unter Online ein.':'Dein Freund steigt in deinen Spielstand ein. Ein erfolgreicher Raid kostet bis zu 75 % des Tresorgelds.',
 (code?btn('Zugang schließen',()=>{lobby11=null;save.access11=null;persist();close()},'mini'):btn('Welt öffnen',invite11,'main mini'))+btn('Weiter',close,'mini'),'Deine Welt · '+statusLine())
}
async function invite11(){
 if(lobby11)return;
 let l=lobby11={};
 try{
 let d=await rpc({op:'new',kind:'hub',...save.access11,state:{ready:true,v10:true,door:door10()}});
 if(lobby11!==l)return;Object.assign(l,d);save.access11={code:d.code,key:d.key};persist();online11();poll11(l)
 }catch{lobby11=null;msg('Welt konnte nicht geöffnet werden')}
}
async function poll11(l){
 if(l!==lobby11||net||!active)return;
 try{
 let r=await rpc({op:'host',key:l.key,code:l.code,state:{ready:true,v10:true,door:door10()}});
 if(lobby11!==l||net||!active)return;
 if(r.peer&&!r.peer.end){
 if(side||mode==='field'&&(round.drill||round.tiny)||inCell()||transfer){setTimeout(()=>poll11(l),700);return}
 attach11(l,r.peer);return
 }
 }catch{if(lobby11===l){lobby11=null;msg('Einladung abgelaufen · Über Team neu öffnen')}return}
 setTimeout(()=>poll11(l),1050)
}
function attach11(l,b,send=true){
 lobby11=null;
 let id=waiting8?(waiting8==='derby'?'4':'1'):!visit&&save.chapter!=='7'?save.chapter:null;
 if(mode==='field')id=round.kind==='home'?'1':round.kind==='derby'?'4':null;
 const a={id:1,kind:mode==='field'?'team':mode==='fight'?'mission':'free',arc:id,phase,time:0,colors:save.colors||0,club:save.club||0,scores:[0,0],branch:save.branch,live:true};
 if(id&&mode==='road'&&objective)a.target={x:objective.x,z:objective.z,label:objective.label};
 if(id==='2'&&save.step===1&&mode==='road'){a.arc='3';a.target={...depot,label:'Güterbahnhof'}}
 let n=net={host:true,kind:'hub',started:true,code:l.code,key:l.key,serial:0,tick:0,index:1,plan:a,peer:b,seq:0,hits:[],seen:0,events:[],oldEvent:0,epoch:0,damage:0,applied:0,stamp:Date.now(),stageStart:Date.now(),picks:0,story:save.chapter,live:true,priorVisit:visit,phase10:phase};
 if(mode!=='road'){remember10(n);if(mode==='fight')n.back10.p={...(id==='6'?castle:depot),yaw:0,pit:.08,hp:100};else selected=0}
 if(P.drive===cars[1]){let car=P.drive;[cars[1],cars[2]]=[cars[2],cars[1]];cars[1].i=1;car.i=2}
 fleet10(n);visit=true;
 if(id&&mode==='road'&&!a.target)route10(n,a);
 close();msg('Dein Kollege ist in deiner Welt · '+l.code);if(send)exchange(n)
}
function atGate11(){return roaming10()&&!inside&&!P.drive&&net.peer?.scene==='street'&&net.peer?.ride==null&&net.peer.p&&delta(P,stadiumGate)<8&&delta(net.peer.p,stadiumGate)<8&&delta(P,net.peer.p)<6}
function raid11(n,b){
 if(b.loot11&&b.loot11.id===n.offer?.id&&n.offer.kind==='raid'){
 let cash=Math.max(0,Math.floor(+b.loot11.cash||0));n.offer=null;grant(cash,20);msg('Raid · +'+cash+' €');return
 }
 let o=b.offer;
 if(o?.kind!=='raid'||o.at!==door10().id){n.alarm11=null;return}
 if(o.id===n.loot11?.id||o.id===n.block11)return;
 if(n.alarm11?.id!==o.id){n.alarm11={id:o.id,start:Date.now()};msg('Einbruch! Am Tresor oder vor deiner Tür abwehren',5000)}
 if(Date.now()-n.alarm11.start>=[10000,16000,22000][save.security]){
 let cash=Math.floor(save.vault*[.75,.45,.2][save.security]);save.vault-=cash;persist();n.loot11={id:o.id,cash};n.alarm11=null;msg('Einbruch · '+cash+' € verloren')
 }
}
function guard11(){return roaming10()&&net.alarm11&&!P.drive&&(inside?inside.door===homeOf8():delta(P,homeOf8())<4)}
function block11(){net.no=net.block11=net.alarm11.id;net.alarm11=null;msg('Raid abgewehrt')}
function table11(){
 let a=saison(),rows=a.rows11??=rivals.map((name,i)=>({name,i,pts:0,gd:0,form:0,base:[61,73,65,58,70,62][i]}));
 return [...rows,{name:clubNames[save.club||0],i:-1,pts:a.pts,gd:a.diff11||0,form:a.form,base:strength()}].sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.base-a.base)
}
function power11(){
 let a=saison(),rows=table11(),i=rows.findIndex(o=>o.i===a.played),v=rows[i];
 return Math.round(v.base+4*a.level+(3-i)*2.5+v.form*1.5)
}
function record11(x,y){
 let a=saison();table11();
 function add(o,u,v){o.pts+=u>v?3:u===v?1:0;o.gd+=u-v;o.form=clamp(o.form+Math.sign(u-v),-3,3)}
 add(a.rows11[a.played],y,x);a.diff11=(a.diff11||0)+x-y;
 for(let k=1;k<=2;k++){let l=a.rows11[(a.played+k)%6],r=a.rows11[(a.played+6-k)%6];let [u,v]=simulate(l.base,r.base);add(l,u,v);add(r,v,u)}
 if(a.played===5){a.rows11=null;a.diff11=0}
}
function bench11(i){return (round.bins?.[i]||0)>round.clock}
function spacing11(){
 let q=round,X=q.center.x,Z=q.center.z;
 for(let k=0;k<4;k++)for(let i=0;i<9;i++)for(let j=i+1;j<10;j++){
 if(bench11(i)||bench11(j))continue;
 let a=players[i],b=players[j],x=b.x-a.x,z=b.z-a.z,d=xy(x,z);
 if(d>=.98)continue;if(d<.001){x=d=.001;z=0}
 let f=(.98-d)/d,w=owner===i?.16:owner===j?.84:.5;
 for(let [p,v] of [[a,-w],[b,1-w]]){p.x=clamp(p.x+x*f*v,X-q.w+.46,X+q.w-.46);p.z=clamp(p.z+z*f*v,Z-q.l+.5,Z+q.l-.5)}
 }}
function eyes11(){return round.set&&['FREISTOSS','STRAFSTOSS'].includes(round.set.type)&&round.set.i===myIndex()}
save.seen11??=[];save.time11??=0;save.check11??=[];
function known11(h){return h.id==null||owned8(h)||save.seen11.includes(h.id)}
function day11(){return 'Tag '+(1+Math.floor(save.time11/1440))+' · '+Math.floor(save.time11/60%24)+' Uhr · '+(2-save.check11.length)+' Prüfungen frei'}
function check11(h){
 if(!roaming10()||save.check11.includes(h.id))return true;
 if(save.check11.length>=2){msg('Heute schon zwei Häuser geprüft');return false}
 save.check11.push(h.id);persist();msg(day11());return true
}
let crate11,scan11=0;
function tick11(dt){tick12(dt);
 let prev=save.time11;save.time11+=dt;
 if(Math.floor(prev/1440)!==Math.floor(save.time11/1440))save.check11=[];
 if(Math.floor(prev/15)!==Math.floor(save.time11/15))persist();
 let m=save.move11;
 if(crate11)crate11.visible=false;
 if(mode!=='road'||inside||transfer)return;
 if(m&&[1,3].includes(m.phase)&&!P.drive){
 if(!crate11){crate11=obj(hero.root);box(crate11,0,1.04,-.48,.61,.43,.45,0xb18a57);box(crate11,0,1.04,-.48,.084,.44,.46,0xe2c895)}
 crate11.visible=true
 }
 if(t<scan11)return;scan11=t+.29;
 for(let h of [flatDoor,...houses])if(!known11(h)&&delta(P,h)<19&&sight(P,h)){save.seen11.push(h.id);persist();msg(h.name+' · Wohnhaus entdeckt')}
 if(m&&m.phase===1&&!m.warn){m.warn=true;if(!inHub()&&Math.random()<.48)ambush8()}
}
const dest11=()=>[flatDoor,...houses].find(h=>h.id===save.move11?.to);
const delivery11=h=>save.move11?.phase===3&&h===dest11();
function boxSpot11(){
 if(save.move11?.boxes)return boxSpot13();
 let m=save.move11;if(!m||inside.door.kind!=='flat'||dist(P.x,P.z,0,2.97)>1.65)return;
 if(!m.phase&&owned8(inside.door))return {label:'Kiste nehmen',task:()=>{m.phase=1;objective={...pt(cars[0].x,cars[0].z),label:'Umzug · Eigener Wagen'};navAt=-1;persist();msg('Kiste gepackt · Zum eigenen Wagen gehen')}};
 if(delivery11(inside.door))return {label:'Einräumen',task:()=>{delete save.move11;setHome10(inside.door);objective=null;msg('Eingezogen · Alte Wohnung freigegeben')}}
}
function action11(){
 let m=save.move11,v=cars[0],b=net?.peer;
 if(atGate11())return {text:'Gegeneinander',task:()=>tip('Grenzlandstadion','Ihr seid beide am Eingang.',btn('Gegeneinander',()=>describeJob('league'),'main')+(net.plan.arc&&net.host?btn('Story fortsetzen',()=>{net.kick11=true;close()}):'')+btn('Zurück',close))};
 if(roaming10()&&[1,3].includes(b?.move11)&&b.p&&b.ride==null&&delta(P,b.p)<2.35&&sight(P,b.p))return {text:'Abfangen',task:()=>{net.rob11=sessionId().slice(0,8);msg('Kiste abgefangen?')}};
 if(m&&m.boxes)return local12();
 if(m&&delta(P,v)<5&&sight(P,v)){
 if(m.phase===1)return {text:'Einladen',task:()=>{m.phase=2;objective={...dest11(),label:'Umzug · Neue Wohnung'};navAt=-1;persist();msg('Kiste im Wagen · Fahr zum neuen Haus')}};
 if(m.phase===2&&delta(v,dest11())<68)return {text:'Ausladen',task:()=>{m.phase=3;persist();msg('Kiste durch den neuen Eingang tragen');if(!net)ambush8()}}
 }
 return local12()
}
function rob11(n,b){
 if(b.lost11?.id&&b.lost11.id===n.rob11){n.rob11=null;let v=Math.max(0,Math.floor(b.lost11.cash));grant(v,10);msg('Umzug abgefangen · +'+v+' €')}
 let m=save.move11;
 if(!b.rob11||b.rob11===n.lastRob11)return;
 n.lastRob11=b.rob11;
 if(!m||m.robbed||![1,3].includes(m.phase)||!b.p||P.drive||inside||b.ride!=null||delta(P,b.p)>2.9||!sight(P,b.p))return;
 let cash=Math.floor(save.vault*.25);save.vault-=cash;m.robbed=true;persist();n.lost11={id:b.rob11,cash};msg('Überfallen · '+cash+' € aus der Kiste verloren')
}
const dealer11={x:130,z:-350,label:'Autozentrum Schmitz · Gartenstraße'},cars11=[['City Kompakt',850],['Touring SUV',1650],['Sport Coupé',2400],['Kombi',1400],['Roadster',3100],['Cross',2200],['GT',4200],['Limousine',2850],['Mini',720]];
function buy12(model){
 let [name,price]=cars11[model];

 tip(name,'Farbe und Kennzeichen<br><input type="color" id="paint11" value="#285476"><br>MG <input id="reg11" maxlength="7" placeholder="AB 1234" style="width:9em">',btn('Kaufen · '+price+' €',()=>{
 let reg=$('reg11').value.trim().toUpperCase();
 if(!/^[A-Z]{1,2} ?[1-9][0-9]{0,3}$/.test(reg))return msg('Beispiel · AB 1234');
 if(save.money<price)return msg('Zu wenig Bargeld');
 save.money-=price;let car={model,reg,color:parseInt($('paint11').value.slice(1),16)};(save.garage11??=[]).push(car);choose11(car)
 },'main')+btn('Zurück',close))
 }
function choose11(car){save.motor11=car;persist();applyCar11();close();navigate8({...cars[0],label:car?'MG '+car.reg:'Mégane CC'})}
function applyCar11(){
 let v=cars[0],c=save.motor11;v.original11??=v.root;
 let key=JSON.stringify(c||null);if(v.key11===key)return;
 v.key11=key;v.root.visible=false;if(v.root!==v.original11)scene.remove(v.root);
 v.root=c?vehicle11(c):v.original11
}
function vehicle11(c){
 let g=auto(c.color,c.rim),m=c.model;if(c.m13==='transit')box(g,0,1.62,.55,1.9,1.25,3.3,c.color);g.scale.set(...[[.92,.98,.85],[1,1.18,1],[1,.91,1],[.98,1.06,1],[.93,.84,.9],[1,1.22,.93],[1,.86,1],[1,1,1],[.88,1,.77]][m]);
 if(m===3||m===5)box(g,0,1.14,.86,1.51,.49,1.47,0x263e49,"metal");if(m===1||m===5)for(let i of [-1,1])box(g,i*.6,1.47,0,.07,.07,1.8,0x343b42);
 if(m===2||m===6){box(g,0,1,1.89,1.78,.06,.24,c.color);for(let i of [-1,1])box(g,.54*i,.89,1.89,.06,.22,.07,0x282728)}
 for(let i of [-1,1])sign(g,0,.52,i*2.29,.62,.155,'MG '+c.reg,'#f3f5f2','#121820',i<0?PI:0);
 return g
}
const flags11=[];
function fans11(g){
 for(let side of [-1,1])for(let i=-3;i<=3;i++){
 let h=obj(g,i*4.4,1.5+(i&1)*.8,side*(36+(i&1)*1.6));
 flags11.push(h);pole(h,0,1.6,0,.033,3.2,0xdfdcd1);
 for(let j=0;j<3;j++)box(h,1.12,2.1+j*.41,0,2.25,.42,.04,j===1?0xfef5dd:side===1?0xa82337:0x12664f);
 batch(h)
 }}
function venue11(g,gate){
 for(let x of [-7.2,-3.6,6.8])sign(gate,x,2.62,1.06,2.1,.42,'KASSE  '+(x===6.8?'3':x===-3.6?'2':'1'),'#183939','#fff');
 let field=obj(g,280.8,0,-640.4),ash=obj(g,275.95,0,-661.4),skate=obj(g,285,0,-690);
 field.rotation.y=ash.rotation.y=skate.rotation.y=.24;
 box(ash,0,.016,0,29,.052,19,0xad5941,'wall');
 for(let s of [-1,1]){
 let x=12.4*s;
 pole(field,x,1.65,0,.08,3.3,0x555962);box(field,x,3.46,0,.1,1.07,1.83,0xebe8de);
 for(let i=0;i<16;i++){
 let a=i*PI/8,b=a+PI/8,ring=t=>[x-.34*s+.25*Math.sin(t),3.05,.25*Math.cos(t)];
 beam(field,ring(a),ring(b),.025,0xdf4e1b);
 if(i%2===0)beam(field,ring(a),[x-.34*s+.154*Math.sin(b),2.68,.154*Math.cos(b)],.012,white)
 }
 for(let z of [-2,2])box(field,9*s,.042,z,7,.035,.086,white);
 box(field,5.55*s,.042,0,.09,.035,4,white);
 box(ash,0,.055,s*9,28,.02,.1,white);
 for(let z of [-1.6,1.6])pole(ash,s*14,1,z,.06,2,white);
 box(ash,s*14,2,0,.13,.12,3.32,white);
 for(let i=-5;i<=5;i++)pole(ash,s*14.7,1.8,i*1.9,.05,3.6,0x394845);
 for(let i=1;i<=8;i++)box(ash,s*14.7,i*.44,0,.034,.032,19,0x5a6865);
 box(skate,0,.77,s*7,8,.21,4.6,0x858487).rotation.x=-s*.32;
 box(skate,0,.75,s*10,8,1.5,2,0x68696e);
 for(let k of [-1,1])pole(skate,3*s,.36,2*k,.04,.72,0x45535b);
 box(skate,3*s,.72,0,.09,.09,4.3,0x45535b)
 }
 box(field,0,.04,0,.1,.036,16,white);box(ash,0,.055,0,.1,.02,18,white);
 let count=0;
 for(let [green,p] of osm.area){
 if(!green||p.length<4||count>32)continue;
 let x=0,z=0;for(let [u,v] of p){x+=u/p.length;z+=v/p.length}
 if(z< -570||dist(x,z,play13.x+12,play13.z)<30||onLane(x,z,6)||streetBlocked(x,z,5)||houses.some(h=>dist(x,z,h.x,h.z)<7))continue;
 let within=(u,v)=>{let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside}return inside};
 if(![-4,4].every(u=>[-3,3].every(v=>within(x+u,z+v)&&!onLane(x+u,z+v,1))))continue;
 hedge([x-4,z-3],[x+4,z-3],.95,.68,false);
 if(count++%3)continue;
 box(g,x,.01,z,6,.07,4,0xd4b67f,'wall');
 for(let s of [-1,1])for(let v of [-1,1])beam(g,[x+s*2,0,z+v],[x+s*2,2.4,z],.085,0x8c5035);
 box(g,x,2.4,z,4.4,.15,.15,0x8c5035);
 for(let u of [-1,1]){box(g,x+u,.56,z,.74,.1,.37,0x285955);for(let v of [-.32,.32])pole(g,x+u+v,1.48,z,.02,1.85,0x353c41)}
 }
}
function bank12(){
 let q=round;q.sub12??={};let n=Object.keys(q.sub12).length;
 tip('Ersatzbank',n===3?'Alle Wechsel verbraucht':'Einwechseln · '+['Can','Leo','Eren'][n],
 [0,1,2,3].map(i=>btn((q.sub12[i]||squad()[i])+(bench11(i)?' · ROT':players[i].cards?' · GELB':'')+' · '+Math.round(players[i].stamina*100)+'%',()=>{
 if(bench11(i)||q.sub12[i]||n>=3)return msg('Kein Wechsel möglich');
 q.sub12[i]=['Can','Leo','Eren'][n];Object.assign(players[i],{cards:0,stamina:1,stumble:0,slide:0});close();msg(q.sub12[i]+' kommt für '+squad()[i])
 },'mini')).join('')+btn('Weiter',close))
}
let displays12=[],trial12,hoop12=null,parkBall12,skate12,kick12,challenge12;
const court12=pt(280.8,-640.4),ash12=pt(275.95,-661.4),ramp12=pt(285,-690);
function dealerSite11(){
 Object.assign(dealer11,pt(133,-419));
 let g=obj(town,119,0,-419),glass=new T.MeshStandardMaterial({color:0x9bc7d7,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 box(g,0,.01,0,26,.07,27,0xb7bdbe);box(g,0,5,0,26,.4,27,0x263039);
 for(let s of [-1,1]){
 box(g,0,2.5,s*13,26,5,.2,0xe2e1da);
 lineBlock(106,-419+s*13,132,-419+s*13);
 box(g,13,2.4,s*7.5,.05,4.8,11,glass);lineBlock(132,-419+s*2,132,-419+s*13);
 for(let i=2;i<=13;i+=2.75)box(g,13,2.4,i*s,.17,4.8,.14,0x313a42);
 box(g,0,4.76,s*6,24,.08,.28,white,'lit')
 }
 box(g,-13,2.4,0,.2,5,26,0x384353);lineBlock(106,-432,106,-406);
 sign(g,13.2,5,0,19,1.36,'AUTOZENTRUM SCHMITZ','#1d344b','#ffffff',PI/2);
 cars11.forEach(([name,price],model)=>{
 let x=111+model%3*7,z=-428+Math.floor(model/3)*9;
 if(model===5)z+=2.7;
 let c={model,color:[0x306692,0x434448,0x9f151a,0xd1d2cd,0xe4ac36,0x27463b,0x12171a,0x7b858c,0x9bdacc][model],reg:'S '+(101+model)};
 let root=vehicle11(c);town.add(root);root.position.set(x,.055,z);root.rotation.y=-PI/2;
 sign(root,0,1.95,0,3,.48,name+'  '+price+' €','#172d39','#fff',PI);
 sign(root,0,1.95,0,3,.48,name+'  '+price+' €');
 lineBlock(x-1.6,z,x+1.6,z,.94);displays12.push({x,z,c,root})
 })
}
function preview12(d){
 let v=cars[0],slot;
 for(let z=-418;z<-399;z++)if(!carBarrier({x:135,z,yaw:0},v,true)){slot={x:135,z,yaw:0};break}
 if(save.move11?.phase)return msg('Erst Umzug abschließen');if(!slot)return msg('Ausfahrt belegt');
 trial12={d,old:save.motor11,spot:{x:v.x,z:v.z,yaw:v.yaw,hp:v.hp},end:t+60};
 save.motor11=d.c;applyCar11();save.motor11=trial12.old;Object.assign(v,slot,{hp:100});take(v,true);objective=dealer11;msg('Probefahrt · 60 Sekunden · Aussteigen beendet die Fahrt')
}
function end12(){
 let a=trial12;if(P.drive!==cars[0]&&P.drive){trial12=null;applyCar11();return}if(P.drive)vehicle();if(P.drive)return;
 trial12=null;let v=cars[0];if(delta(P,dealer11)>20&&!alert)Object.assign(P,pt(133,-419));Object.assign(v,a.spot,{speed:0,dx:0,dz:0});applyCar11();objective=dealer11;
 msg('Probefahrt beendet · Am Ausstellungswagen kaufen');a.d.tested=true
}
function park12(g,gate){
 function fence(x,z,u,v,h=2.3){
 if(courtCross13(x,z,u,v))return;
 let n=Math.ceil(dist(x,z,u,v)/2.45);lineBlock(x,z,u,v);
 for(let i=0;i<=n;i++)pole(g,mix(x,u,i/n),h/2,mix(z,v,i/n),.05,h,0x394845);
 for(let j=1;j<=7;j++)beam(g,[x,h*j/7,z],[u,h*j/7,v],.015,0x475a53);
 for(let j=1;j<n*6;j++)pole(g,mix(x,u,j/(n*6)),h/2,mix(z,v,j/(n*6)),.011,h,0x46534c)
 }
 for(let x of [0,3.4])for(let s of [-1,1])for(let i=0;i<4;i++)pole(gate,x+s*(.89+i*.135),1.25,0,.033,2.5,0x384340);
 function lot(x,z,w,d){
 let a=obj(g,x,0,z);a.rotation.y=.24;
 box(a,0,.008,0,w,.04,d,0x978e7e,'wall');
 for(let i=-w/2+2;i<w/2-2;i+=3){
 box(a,i,.04,0,.08,.02,5,0xd8d5c7);
 let X=x+.971*(i+1.5),Z=z-.238*(i+1.5);
 if(Math.floor(i)%3&&!onLane(X,Z,2)&&!streetBlocked(X,Z,2))citySlots.push({x:X,z:Z,yaw:-.24,color:Math.abs(Math.floor(i))%8,style:1})
 }}
 lot(307,-666,14,76);lot(342,-693,27,11);lot(282,-776,21,10);lot(316,-765,18,11);
 for(let [x,z] of [[292,-625],[288,-645],[283,-665],[278,-685],[336,-687],[345,-701],[281,-768],[300,-781],[313,-774]])plant(x,z,13,false);
 for(let a of [[263,-627,295,-635],[295,-635,291,-651],[290,-655,287,-669],[286,-673,280,-700],[263,-627,253,-667],[253,-667,283,-674],[350,-705,356,-707],[359,-709,386,-716],[277,-789,265,-786],[305,-795,324,-800]])fence(...a);
 for(let [x,z,w,d] of [[299,-663,3,78],[321,-651,25,3],[346,-711,24,4],[282,-625,32,3]])box(g,x,.024,z,w,.03,d,0xb4a592,'wall').rotation.y=.24;
 // Cemetery south of Nordstraße
 for(let a of [[171,-576,243,-592],[248,-593,325,-610],[325,-610,343,-535],[343,-535,189,-502],[189,-502,171,-576]])fence(...a,1.55);
 for(let i=0;i<12;i++){
 let x=182+i*12,z=-571-i*2.7;plant(x,z,11+i%5,false);
 for(let j=0;j<6;j++){
 let X=x+2*j,Z=z+8+j*9;if(onLane(X,Z,2)||streetBlocked(X,Z,2))continue;
 box(g,X,.16,Z,2,.32,3,0x44583b);box(g,X,.63,Z+1,.89,1.13,.25,0x777674)
 }}
 parkBall12=orb(town,court12.x,.23,court12.z,.23,.23,.23,0xeb7627);
 kick12=orb(town,ash12.x,.22,ash12.z,.22,.22,.22,white);
 skate12=box(town,285,.12,-690,.26,.085,.88,0xe19a39)
}
function local12(){
 let d=displays12.filter(a=>delta(P,a)<3.6).sort((a,b)=>delta(P,a)-delta(P,b))[0];
 if(d&&!trial12)return {text:d.tested?'Kaufen':'Probefahrt',task:()=>d.tested?buy12(d.c.model):preview12(d)};
 if(delta(P,dealer11)<2.7)return {text:'Garage',task:()=>tip('Eigene Wagen','Zur Auswahl im Verkaufsraum zum Auto gehen.',btn('Mégane CC',()=>choose11(null))+(save.garage11||[]).map(c=>btn('MG '+c.reg,()=>choose11(c))).join('')+btn('Weiter',close))};
 if(challenge12)return {text:challenge12.type===2?'Ollie':'Schuss',task:()=>attempt12(challenge12)};
 if(hoop12)return {text:'Werfen',task:throw12};
 for(let [i,c] of [court12,ash12,ramp12].entries())if(delta(P,c)<3)return {text:['Basketball','Torwand','Skaten'][i],task:()=>{
 if(!i){hoop12={score:0};msg('Zum rechten Korb drehen · Im grünen Bereich werfen')}
 else{challenge12={type:i,c,score:0};msg(i===1?'Auf das östliche Tor zielen und schießen':'Zur Rampe laufen und bei 6–8 m abspringen')}
 }}
}
function throw12(){
 if(hoop12.shot)return;
 let x=292.5,z=-643.26,d=dist(P.x,P.z,x,z),hit=Math.abs(wrap(ang(P,{x,z})-P.yaw))<.32&&Math.abs(Math.sin(t*3))<.39;
 hoop12.shot={t,x:hit?x:x+1.4,z,from:pt(P.x,P.z),hit};
}
function attempt12(a){
 if(a.type===2){if(P.leap>0)return;P.leap=.65;let d=delta(P,a.c);if(d>5.8&&d<8.5&&P.motion)a.score++;msg('Ollies · '+a.score);return}
 if(a.shot)return;
 let goal=pt(289.55,-664.73),d=delta(P,goal);
 a.shot={t,from:pt(P.x,P.z),x:P.x+Math.sin(P.yaw)*d,z:P.z-Math.cos(P.yaw)*d};
 a.shot.hit=delta(a.shot,goal)<1.6
}
function tick12(dt){tick13(dt);
 if(trial12&&mode==='road'&&!P.drive)trialEnd13();
 if(!parkBall12)return;
 for(let a of displays12)a.root.visible=delta(P,a)<105;
 let q=hoop12||challenge12;if(!q)return;
 let c=q.c||court12,b=q.type===2?skate12:q.type?kick12:parkBall12;
 if(mode!=='road'||inside||P.drive||delta(P,c)>16){hoop12=challenge12=null;b.position.set(c.x,q.type===2?.12:.23,c.z);return}
 let s=q.shot;
 if(s){let u=Math.min(1,(t-s.t)/.87);
 b.position.set(mix(s.from.x,s.x,u),q.type?.23+2*u*(1-u):1.55+1.5*u+8*u*(1-u),mix(s.from.z,s.z,u));
 if(u===1){if(s.hit){q.score++;sound(740,.2)}msg((s.hit?'Treffer':'Daneben')+' · '+q.score);q.shot=null}
 }else{b.position.set(P.x+.41*Math.cos(P.yaw),q.type===2?.09+Math.sin(PI*(P.leap||0)/.65)*.75:q.type?.22:.27+Math.abs(Math.sin(t*7)),P.z+.41*Math.sin(P.yaw));if(q.type===2){b.position.x=P.x;b.position.z=P.z;b.rotation.y=-P.yaw}}
}
function meter12(L){
 if(!hoop12)return;
 let x=W/2,y=H*.21;rect(x-18*L,y,36*L,L,'#192529');rect(x-7*L,y,14*L,L,lime);rect(x+Math.sin(t*3)*18*L,y-L,L,3*L,whiteCSS);
 txt('KÖRBE '+hoop12.score+(net?.peer?.hoop12?'  :  '+net.peer.hoop12.score:'')+'   ·   OSTKORB',x,y-3*L,3*L);
 pin8({x:292.5,z:-643.26},3.8,'ZIEL')
}
