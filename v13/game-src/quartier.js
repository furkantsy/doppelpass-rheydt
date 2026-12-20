const frontages=[],houses=[],stadiumGate={x:295.8,z:-790.8,label:'Grenzlandstadion'},station8=pt(-322,574);
const listings=[
 ['Studio',680,-406,375],['Dachwohnung',1250,314,317],['Altbau',1850,-292,-140],['Gartenwohnung',2380,385,-220],
 ['Maisonette',3450,-153,198],['Stadthaus',4700,58,477],['Loft',5950,215,132],['Stadtvilla',7200,394,680],
 ['Penthouse',9600,-145,396],['Panorama-Penthouse',13500,62,-200],
 ...[[-220,245],[145,-183],[-320,43],[127,351],[255,557],[-85,587]].map(([x,z],i)=>['Apartment '+(i+1),680,x,z])];
Object.assign(flatDoor,{id:0,price:680,name:'Gracht 49'});
save.residence??=save.deeds?.at(-1)||0;
if(save.deeds?.length>1)save.legacyHomes10??=save.deeds.slice();
save.deeds=save.residence?[save.residence]:[];save.channel??=0;
function owned8(h){return (save.residence||0)===(h.id||0)}
function prepareHomes(){
 let g=obj(town);
 for(let [i,[name,price,x,z]] of listings.entries()){
 let best=Infinity,home;
 for(let s of frontages){
 let a=s.a+s.nz*s.w*.5,b=s.b-s.nx*s.w*.5,d=dist(a,b,x,z);
 if(d>best+50||houses.some(h=>dist(h.x,h.z,a,b)<80)||onLane(a,b,.3))continue;
 let u=a+s.nx*1.52,v=b+s.nz*1.52;if(streetBlocked(u,v,.56)||onLane(u,v,.12))continue;
 if(![3,5,8,11].some(k=>onLane(a+s.nx*k,b+s.nz*k)))continue;
 let rank=d+(i>7&&i<10?Math.max(0,22-s.h)*6:0);
 if(rank>=best)continue;
 let q=pt(u,v),n=accessNode(q,true,39);
 if(!n||!sight(q,n)||citySlots.some(k=>intrusion(k,q,.52)))continue;
 best=rank;home={id:i+1,name,price,x:u,z:v,sx:a,sz:b,yaw:Math.atan2(s.nx,s.nz),kind:'flat',label:name,level:Math.max(1,Math.floor(s.h/3))}
 }
 if(!home)continue;
 houses.push(home);
 frontDoor(g,home.sx,home.sz,home.yaw,true,String(i+1));
 let board=obj(town,home.sx,0,home.sz);board.rotation.y=home.yaw;
 sign(board,0,3.17,.23,3.89,.83,'WOHNHAUS    '+price+' €','#0c3935','#efffb2');home.board=board;board.visible=!owned8(home)
 }
 batch(g);frontages.length=0
}
function homeOf8(){return houses.find(h=>h.id===save.residence&&owned8(h))||flatDoor}
function mapPin(p){return [flatDoor,stadiumGate,campus9,...houses].filter(h=>known11(h)&&mapKnown13(h)).sort((a,b)=>delta(p,a)-delta(p,b)).find(h=>delta(h,p)<59)}
function atlasPins(k){
 for(let h of [...houses,flatDoor,stadiumGate,campus9].filter(h=>known11(h)&&mapKnown13(h))){
 k.save();k.translate(h.x,h.z);k.scale(1,1.35);
 k.fillStyle=h===stadiumGate?'#7ce4fb':owned8(h)?lime:'#ffd565';
 k.strokeStyle='#122323';k.lineWidth=5;k.beginPath();k.arc(0,0,32,0,7);k.fill();k.stroke();k.fillStyle='#061b21';k.font='bold 34px Arial';k.textAlign='center';k.fillText(h===campus9?'T':h===stadiumGate?'S':owned8(h)?'H':h===flatDoor?'G':h.id,0,12);k.restore()
 }
}
function navigate8(h){
 if(mode!=='road'||side||footJob||inside||!visit&&save.chapter!=='7'&&!inHub())return msg('Ziele im freien Stadtspiel setzen');
 objective={x:h.x,z:h.z,label:h.label};navAt=-1;close();
 msg(h.label+(h.price&&!owned8(h)?' · '+h.price+' € · Kauf am Eingang':' · Route aktiv'),3500)
}
let bid8=null,training8=null,waiting8=null,board8,boardKey8='';
function housing(h){return buy10(h)}
function worldAction(){
 if(!soloWalk()||alert||footJob||P.drive||inside)return;
 let q=action11();if(q)return q;
 let h=[flatDoor,...houses].find(a=>delta(P,a)<2.62&&sight(P,a));
 if(h)return {text:owned8(h)?'Betreten':roaming10()?'Haustür':bid8?.id===h.id&&bid8.until>t?'Bestätigen':'Kaufen',task:()=>doorway10(h)};
 if(roaming10()&&net.plan.arc)return;
 if(delta(P,stadiumGate)<4)return {text:'Anpfiff',task:stadiumGame};
 if(delta(P,plan9)<3.8)return {text:'Simulieren',task:()=>{let a=saison(),[x,y]=simulate(strength(),power11());seasonResult(x,y,rivals[a.played],true)}};
 if(delta(P,office9)<3.8)return {text:'Transfers',task:transfers};
 if(delta(P,campus9)<5.9)return {text:'Training',task:trainingStart9};
}
function stadiumGame(){if(roaming10())return describeJob('league');if(save.injury13f&&save.time11<save.injury13f)return msg('Verletzt · Der Arzt lässt dich heute nicht spielen');readyWorld();
 if(waiting8){let kind=waiting8;waiting8=null;visit=false;startField(kind);close();return}
 startField('league');close();msg('Spieltag '+(saison().played+1)+' · '+rivals[saison().played])
}
function careerTick(){}
function pin8(q,y,label,color=lime){
 let [x,v,z]=project(q.x,y,q.z);if(z<0||z>=1||x<25||x>W-25||v<0||v>H)return;
 let u=H/100,w=(label.length*1.95+7)*u;rect(x-w*.5,v-u*2.86,w,u*5.72,'#071c20ec');txt(label,x,v,3.65*u,color)
}
function worldHud(L){meter12(L);
 if(!soloWalk())return;if(delta(P,dealer11)<45)pin8(dealer11,4.4,'AUTOZENTRUM SCHMITZ');
 for(let h of [flatDoor,...houses])if(known11(h)&&delta(P,h)<22&&sight(P,h))pin8(h,2.17,owned8(h)?h.name:h.name+'   '+h.price+' €');
 if(delta(P,campus9)<75)pin8(campus9,2.4,'TRAINING · CAMPUSPARK');
 if(delta(P,stadiumGate)>60)return;
 let s=saison();
 pin8(stadiumGate,2.75,waiting8==='home'?'HEIMSPIEL':waiting8?'DERBY':'ANPFIFF');
 pin8(plan9,2.1,'SIMULIEREN');pin8(office9,2.2,'TRANSFERS');
 if(delta(P,stadiumGate)<25){rect(W/2-51*L,H*.17,102*L,L*7,'#102123dc');txt(waiting8?'COACH NELE  /  Zum Haupteingang':'SPIELTAG '+(s.played+1)+'  /  '+rivals[s.played]+'   ·   Form '+s.form+'   ·   '+s.pts+' Pkt.',W/2,H*.205,4*L)}
}
