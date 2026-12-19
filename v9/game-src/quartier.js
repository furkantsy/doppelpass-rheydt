const frontages=[],houses=[],stadiumGate={x:256,z:-845,label:'Grenzlandstadion'},station8=pt(-322,574);
const listings=[
 ['Studio',680,-406,375],['Dachwohnung',1250,314,317],['Altbau',1850,-292,-140],['Gartenwohnung',2380,385,-220],
 ['Maisonette',3450,-153,198],['Stadthaus',4700,58,477],['Loft',5950,215,132],['Stadtvilla',7200,394,680],
 ['Penthouse',9600,-145,396],['Panorama-Penthouse',13500,62,-200]];
save.deeds??=[];save.channel??=0;
function owned8(h){return save.deeds.includes(h.id)}
function northRoad(){
 // Approximate extension beyond the original survey boundary.
 let road=(n,p,w=8,one=0)=>osm.road.push([n,w,p,'secondary',one]);
 road('Gartenstraße',[[141.1,-495],[118.6,-575],[97,-649],[88,-717],[90,-765]],7,1);
 road('Gartenstraße',[[90,-765],[81,-716],[90,-647],[112.4,-573.4]],7,1);
 road('Seminarstraße',[[90,-765],[122,-778],[172,-794],[214,-808],[238,-819],[256,-822],[286,-822],[325,-818]]);
 road('Jahnplatz',[[256,-822],[256,-833],[275,-833],[286,-822]],6);
 road('Jahnplatz',[[256,-833],[228,-833],[214,-808]],6);
 road('Stadioneingang',[[256,-833],[256,-845]],2.6);
 // A footway does not participate in the vehicle graph.
 osm.road.at(-1)[3]='footway'
}
function northPark(){
 let g=obj(town);
 for(let x=-670;x<620;x+=80)for(let z=-1136;z< -496;z+=80)
 deck([[x,z],[x+80,z],[x+80,z+80],[x,z+80]],-.052,mat(0x73905b,'grass'),7);
 for(let i=0;i<38;i++){
 let z=-525-i*6,x=146+(z+505)*.26;
 for(let s of [-1,1]){plant(x+s*(13+i%4),z,8+i%6);
 if(i%4||z< -739&&s===1)continue;
 let a=x+s*41,h=8+(i%3)*3;
 box(g,a,h/2,z,19,h,18,[0xae8772,0xdfd7c6,0xc0ad95][i%3],'plaster');
 box(g,a,h,z,20,.47,19,0x53504c);lineBlock(a-9.5*s,z-9,a-9.5*s,z+9);
 lineBlock(a-9.5,z-9,a+9.5,z-9);lineBlock(a-9.5,z+9,a+9.5,z+9);lineBlock(a+9.5*s,z-9,a+9.5*s,z+9);
 for(let y=1;y<h-1;y+=3)for(let k=-6;k<7;k+=3)
 box(g,a-9.56*s,y+.75,z+k,.13,1.56,1.52,0x53626b,'metal')
 }}
 deck([[218,-842],[293,-842],[293,-827],[218,-827]],-.014,pavers,4);
 for(let i=0;i<20;i++){plant(139+i*4,-829-i*.92,11+i%6);plant(302+i*3,-841-i,10+i%6)}
 for(let i=0;i<7;i++)stripe([225+i*4,-841],[225+i*4,-836],.11,.041,bayPaint);
 for(let x of [247,265]){
 box(g,x,2.4,-848,2.5,4.8,2.1,0xa84936,'brick');lineBlock(x-1.3,-848,x+1.3,-848,.95);
 for(let k=0;k<8;k++)pole(g,x+Math.sign(x-256)*(2+k*3),1.33,-848,.07,2.66,0x344c47)}
 box(g,256,4.42,-848,21,1.7,1.2,0x193e36);sign(g,256,4.44,-846.89,20.4,1.32,'GRENZLANDSTADION   •   RHEYDT','#153e35','#fdfff9');
 box(g,256,5.48,-848,22,.24,2.6,0x969da4);
 for(let x of [237,275]){box(g,x,1.74,-851,15,3.48,6,0xa25239,'brick');box(g,x,3.56,-851,16,.22,7,0x334040);lineBlock(x-8,-848,x+8,-848)}
 for(let x of [250,256,262])pole(g,x,1.42,-848,.086,2.84,0x333e42);
 lineBlock(219,-848,293,-848);
 buildArena();
 // Training area
 box(g,282,.035,-839,14,.05,6,0x52814c,'grass');
 for(let i=0;i<5;i++){let x=277+i*2.52,z=-839+(i%2?1:-1);mesh(g,new T.ConeGeometry(.22,.58,12),x,.35,z,mat(0xff7626));pole(g,x,.32,z,.139,.08,0xffede1)}
 sign(g,282,1.88,-843,7,.84,'TRAINING   /   SLALOM');
 sign(g,243,2.45,-847.7,6,.86,'SPIELPLAN   /   TRIBÜNE');
 sign(g,268,2.45,-847.7,5,.86,'VEREINSBÜRO');
 batch(g)
}
function prepareHomes(){
 let g=obj(town);
 for(let [i,[name,price,x,z]] of listings.entries()){
 let best=Infinity,home;
 for(let s of frontages){
 let a=s.a+s.nz*s.w*.5,b=s.b-s.nx*s.w*.5,d=dist(a,b,x,z);
 if(d>best+50||houses.some(h=>dist(h.x,h.z,a,b)<80)||onLane(a,b,.3))continue;
 let u=a+s.nx*1.52,v=b+s.nz*1.52;if(streetBlocked(u,v,.56)||onLane(u,v,.12))continue;
 if(![3,5,8,11].some(k=>onLane(a+s.nx*k,b+s.nz*k)))continue;
 let rank=d+(i>7?Math.max(0,22-s.h)*6:0);
 if(rank>=best)continue;
 let q=pt(u,v),n=accessNode(q,true,39);
 if(!n||!sight(q,n)||citySlots.some(k=>intrusion(k,q,.52)))continue;
 best=rank;home={id:i+1,name,price,x:u,z:v,sx:a,sz:b,yaw:Math.atan2(s.nx,s.nz),kind:'flat',label:name,level:Math.max(1,Math.floor(s.h/3))}
 }
 if(!home)continue;
 houses.push(home);
 frontDoor(g,home.sx,home.sz,home.yaw,true,String(i+1));
 let board=obj(town,home.sx,0,home.sz);board.rotation.y=home.yaw;
 sign(board,0,3.17,.23,3.89,.83,'ZU KAUFEN    '+price+' €','#0c3935','#efffb2');home.board=board;board.visible=!owned8(home)
 }
 batch(g);frontages.length=0
}
function homeOf8(){return houses.find(h=>h.id===save.residence&&owned8(h))||flatDoor}
function mapPin(p){return [flatDoor,stadiumGate,...houses].sort((a,b)=>delta(p,a)-delta(p,b)).find(h=>delta(h,p)<59)}
function atlasPins(k){
 for(let h of [...houses,flatDoor,stadiumGate]){
 k.save();k.translate(h.x,h.z);k.scale(1,1.35);
 k.fillStyle=h===stadiumGate?'#7ce4fb':h===flatDoor||owned8(h)?lime:'#ffd565';
 k.strokeStyle='#122323';k.lineWidth=5;k.beginPath();k.arc(0,0,32,0,7);k.fill();k.stroke();k.fillStyle='#061b21';k.font='bold 34px Arial';k.textAlign='center';k.fillText(h===stadiumGate?'S':h===flatDoor?'H':h.id,0,12);k.restore()
 }
}
function navigate8(h){
 if(mode!=='road'||side||footJob||inside||!visit&&save.chapter!=='7'&&!inHub())return msg('Ziele im freien Stadtspiel setzen');
 objective={x:h.x,z:h.z,label:h.label};navAt=-1;close();
 msg(h.label+(h.price&&!owned8(h)?' · '+h.price+' € · Kauf am Eingang':' · Route aktiv'),3500)
}
let bid8=null,training8=null,waiting8=null,board8,boardKey8='';
function housing(h){
 if(owned8(h)){save.residence=h.id;persist();return enterBuilding(h)}
 if(save.money<h.price)return msg(h.name+' · '+h.price+' € · Dir fehlen '+(h.price-save.money)+' €');
 if(bid8?.id!==h.id||t>bid8.until){bid8={id:h.id,until:t+5};return msg('Zum Kauf für '+h.price+' € erneut tippen',4500)}
 save.money-=h.price;save.deeds.push(h.id);save.residence=h.id;h.board.visible=false;bid8=null;persist();enterBuilding(h);msg('Eingezogen · '+h.name)
}
function worldAction(){
 if(!soloWalk()||alert||footJob||P.drive||inside)return;
 let h=houses.find(a=>delta(P,a)<2.52&&sight(P,a));
 if(h)return {text:owned8(h)?'Einziehen':bid8?.id===h.id&&bid8.until>t?'Bestätigen':'Kaufen',task:()=>housing(h)};
 if(delta(P,stadiumGate)<4)return {text:'Anpfiff',task:stadiumGame};
 if(dist(P.x,P.z,243,-845)<3.8)return {text:'Simulieren',task:()=>{let o=opp(),[x,y]=simulate(strength(),o.power);seasonResult(x,y,o.name,true)}};
 if(dist(P.x,P.z,268,-845)<3.8)return {text:'Transfers',task:transfers};
 if(dist(P.x,P.z,275,-839)<3.5&&!training8)return {text:'Training',task:trainingMenu};
}
function stadiumGame(){readyWorld();
 if(waiting8){let kind=waiting8;waiting8=null;visit=false;startField(kind);close();return}
 startField('league');close()
}
function careerTick(dt){
 if(training8){
 let a=training8;a.time-=dt;if(P.drive||a.time<0||delta(P,stadiumGate)>50){training8=null;return msg('Training beendet · Versuch es erneut')}
 if(dist(P.x,P.z,277+a.i*2.52,-839+(a.i%2?1:-1))<1.17){a.i++;sound(610,.12);if(a.i===5)slalomDone(a)}
 }
}
function pin8(q,y,label,color=lime){
 let [x,v,z]=project(q.x,y,q.z);if(z<0||z>=1||x<25||x>W-25||v<0||v>H)return;
 let u=H/100,w=(label.length*1.95+7)*u;rect(x-w*.5,v-u*2.86,w,u*5.72,'#071c20ec');txt(label,x,v,3.65*u,color)
}
function worldHud(L){
 if(inHub()||!soloWalk())return;
 for(let h of houses)if(delta(P,h)<22&&sight(P,h))pin8(h,2.17,owned8(h)?h.name:h.name+'   '+h.price+' €');
 if(delta(P,stadiumGate)>55)return;
 if(training8){let a=training8;pin8(pt(277+a.i*2.52,-839+(a.i%2?1:-1)),1.2,'▼ '+(a.i+1));txt('SLALOM   '+a.i+' / 5   ·   '+Math.ceil(a.time)+' s',W/2,L*24,4.6*L,lime);return}
 let s=saison();
 pin8(stadiumGate,2.75,waiting8==='home'?'HEIMSPIEL':waiting8?'DERBY':'ANPFIFF');
 pin8(pt(243,-845),2.1,'SIMULIEREN');pin8(pt(275,-839),1.77,'TRAINING');pin8(pt(268,-845),2.2,'TRANSFERS');
 if(delta(P,stadiumGate)<25){rect(W/2-51*L,H*.17,102*L,L*7,'#102123dc');txt(waiting8?'COACH NELE  /  Zum Haupteingang':'SPIELTAG '+(s.played+1)+'  /  '+opp().name+'   ·   Platz '+rank(s)+'   ·   '+s.pts+' Pkt.',W/2,H*.205,4*L)}
}
