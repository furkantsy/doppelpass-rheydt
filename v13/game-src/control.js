let stickFast=false,aimDrag=null,wheelOpen=false;
save.sense??=1.1;save.keysSize??=1;save.inset??=0;save.quality??=1;
function clearHands(){stickFast=wheelOpen=false;aimDrag=null}
function sprinting(){return !!(stickFast||down.sprint||keys.ShiftLeft)}
function settings(){
function choice(title,key,values,names){
return btn(title+' · '+names[Math.max(0,values.indexOf(save[key]))],()=>{save[key]=values[(values.indexOf(save[key])+1)%values.length];persist();resize();settings()})}
tip('Steuerung & Bild','Links bis über den Rand ziehen zum Sprinten. Rechts frei wischen. Die Werte werden auf diesem Gerät gespeichert.',
'<div class="sheet">'+choice('Zieltempo','sense',[.75,1.1,1.45,1.85],['Ruhig','Normal','Schnell','Sehr schnell'])+choice('Tasten','keysSize',[.88,1,1.13],['Klein','Normal','Groß'])+choice('Abstand','inset',[0,5,10],['Rand','Mitte','Innen'])+btn('Regenton · '+(save.dryAudio?'Aus':'An'),()=>{save.dryAudio=!save.dryAudio;persist();settings()})+choice('Grafik','quality',[0,1,2],['Flüssig','Hoch','Ultra'])+btn('Blut · '+(save.blood===false?'Aus':'An'),()=>{save.blood=save.blood===false;persist();settings()})+btn('Vollbild',fullscreen)+btn('Zurück',phone,'main')+'</div>', 'Touch · Querformat')}
function controls(){
let body='<div id="joy"><div id="knob"></div></div><button id="pause">II</button>';
if(!inside&&!net||inHub()&&!raidNow())body+='<button id="phone">'+(inHub()&&(!roaming10()||inside||mode!=='road')?'Funk':'Handy')+'</button>';
function add(id,s,x,y,big=false){body+='<button id="'+id+'" class="'+(big?'strong':'')+'" style="transform:scale('+save.keysSize+');bottom:'+y+'vh;right:calc(3.2vw + '+(x+save.inset)+'vh)">'+s+'</button>'}
if(transfer)body='';
else if(inCell()){add('use','Bank',5,10,true);if(inside.press)add('moveAct','Ende',26,7)}
else if(raidNow()){add('use',mine()===net.plan.who?'Öffnen':'Abwehr',5,10,true)}
else if(inside){add('use','Wohnung',5,10,true);add('moveAct','Raus',26,7)}else if(mode==='pen')body='<button id="pause">II</button>';
else if(mode==='field'){add('shoot','Schuss',6,11,true);if(!round.tiny){add('pass','Pass',29,8);if(!isTeam())add('change','Wechsel',26,28)}}
else if(P.drive){if(!P.seat){add('gas','Gas',4,10,true);add('back','Bremse',26,7);add('drift','Drift',22,25)}add('use','Raus',3,35);if(P.drive===cars[0]&&!P.seat)add('roof','Dach',21,43)}
else if(mode==='fight'){add('fire','Feuer',5,11,true);add('zoom','Ziel',27,7);add('duck','Ducken',25,25);body+='<button id="mag" aria-label="Laden oder Waffenrad"></button>'}
else {add('use','Umfeld',5,10,true);if(!lock10())add('moveAct','Springen',26,7);if(!lock10()){add('otherCar','Auto',23,25);add('defend','Feuer',2,33);add('block','Block',47,7);add('dodge','Weg',44,25);add('upper','Haken',25,43)}}
touch.innerHTML=body;refreshKeys()}
function refreshKeys(){
if($('roof'))$('roof').hidden=Math.abs(P.drive?.speed||0)>1;if(mode==='field'&&$('shoot')){
if(round.drill){let stage=round.drill.stage;$('shoot').hidden=stage!==2;$('pass').hidden=stage!==1;$('change').hidden=true;return}
 let offBall=isTeam()&&owner!==myIndex()&&owner<5;
$('shoot').hidden=offBall&&!down.shoot;
let own=leaguePvP()&&!net.host?owner>=5:owner===myIndex()||(round.kind!=='duel'&&owner>=0&&owner<5);
let atk=own||owner<0||down.shoot;
let str=atk?'Schuss':'Grätsche';if($('shoot').textContent!==str)$('shoot').textContent=str;
if($('pass')){$('pass').hidden=offBall&&!down.pass;let pt=!atk&&!offBall?'Tackling':'Pass';if($('pass').textContent!==pt)$('pass').textContent=pt}
}
if(mode==='road'&&!P.drive)roadAction();
if($('joy'))$('joy').classList.toggle('fast',sprinting());
}
function roadAction(){
let u=$('use');if(!u||P.drive||raidNow())return;if(inCell()){let task=jailAction();u.hidden=!task;u.textContent=task;return}
if(guard11()){u.hidden=false;u.textContent='Abwehren';return}if(inside){u.hidden=!currentSpot();u.textContent=currentSpot()?.label||'';return}let a=nearest(),s=!!a&&delta(P,a)<5.35?'Einsteigen':'';
if(lock10())s=hubAction(s);else{
 let local=localTarget();s=local?.text||(footJob?'Paket':s||'Umfeld');
 streetAim=save.kit.length>0&&people.some(p=>p.hostile&&!p.ko&&delta(p,P)<23);if($('defend'))$('defend').hidden=!streetAim;let extra=$('moveAct'),attack=(bout13&&!bout13.over)||nearbyOfficer()||friendly(3.6);if(extra)extra.textContent=attack?save.baton?'Stock':'Schlag':'Springen';
 if($('otherCar'))$('otherCar').hidden=!(local&&a&&!footJob&&delta(P,a)<5.35)
}
if(roaming10())s=hubAction(s);u.hidden=!s;if(u.textContent!==s)u.textContent=s}
function input(id,yes){
if(paused)return;down[id]=yes;$(id)?.classList.toggle('on',yes);
if(mode==='field'&&id==='pass'&&yes&&$('pass')?.textContent==='Tackling'){standTackle13();return}
if(mode==='field'&&['shoot','pass'].includes(id)){
 if(round.break9>0||round.set?.delay>0||round.drill&&(round.drill.wait||id!==(round.drill.stage===1?'pass':round.drill.stage===2?'shoot':''))){if(!yes){aimDrag=null;heldAt=0}return;}
if(yes){heldAt=t||.001;aimDrag={id,dx:0,dy:0}}
else if(aimDrag){if(id==='shoot'){if(round.kind==='duel'&&net&&!net.host)queueKick('shoot');else shootBall()}else passBall();aimDrag=null;heldAt=0}return}
if(transfer)return;
if(raidNow()){if(id==='use')net.held=yes;if(yes&&id==='pause')duoMenu();return}
if(id==='block'){P.block13=yes&&!P.drive;return}
if(!yes)return;
if(id==='dodge')return dodge13();if(id==='upper')return upper13();
if(inCell()){if(id==='use')cellUse();if(id==='pause')pause();if(id==='moveAct'&&inside.press){inside.press=false;inside.bar.position.y=1.53;inside.lift.root.visible=false;controls()}return}
if(id==='use'&&guard11())return block11();if(inHub()&&id==='phone')return phone();if(inside){if(id==='use')useInside();if(id==='moveAct')leaveBuilding();if(id==='pause')pause();if(id==='phone')insideMenu();return}if(id==='defend')return streetFire();if(id==='otherCar')return vehicle();if(id==='roof')return roofToggle();if(id==='pause')return pause();if(id==='phone')return phone();
if(mode==='field'){if(id==='change')changePlayer();if(id==='tackle'){if(round.kind==='duel'&&net&&!net.host)queueKick('slide');else tackle()}}
else if(mode==='fight'){if(id==='duck'){if(sprinting()&&!P.duck&&!(P.slideCd>0)){P.slide=.54;P.slideCd=1.35;P.duck=true}else P.duck=!P.duck}if(id==='zoom')P.zoom=!P.zoom;if(id==='fire')fire();if(id==='swap')switchGun();if(id==='reload')reload()}
else if(id==='use'){if(inHub()&&useHub())return;if(mode==='road'&&!lock10()&&!P.drive)actionFoot();else vehicle()}
else if(id==='moveAct'&&mode==='road'&&!lock10()&&!P.drive){
 if(bout13&&!bout13.over)fist8(bout13.foe);else if(nearbyOfficer())punchOfficer();else if(friendly(3.6))strikePed(friendly(3.6));else if(!P.leap){P.leap=.65;sound(133,.04,'noise',.04)}
}
}
function weaponRing(a){wheelOpen=true;let w=document.createElement('div');w.id='ring';touch.append(w);let items=isPvP()?[0,1]:save.kit;
a.nodes=items.map((i,j)=>{let angle=-PI/2+(j-(items.length-1)/2)*.57;let x=W/2+H*.34*Math.cos(angle),y=H*.93+H*.34*Math.sin(angle);
let q=document.createElement('div');q.textContent=weapons[i][0];q.style.cssText='left:'+x+'px;top:'+y+'px';w.append(q);return {x,y,q,i}})}
function downAt(e){
if(paused)return;if(transfer){fingers[e.pointerId]={id:'orbit',x:e.clientX,y:e.clientY};return}let x=e.clientX,y=e.clientY,id=e.target.closest('button')?.id;
if(mode==='pen'&&!id)return aimPenalty(x,y);
if(!inside&&!id&&mode==='road'&&x<.34*H&&y<.34*H)return cityPlan();if(!id)id=(x<W*.43&&(mode!=='field'||y>H*.51)&&!Object.values(fingers).some(a=>a.id==='joy'))?'joy':'look';
if(id==='shoot'&&$('shoot').textContent==='Grätsche')id='tackle';
let a=fingers[e.pointerId]={x,y,id,ox:x,oy:y,age:t};
if(id==='joy'){$('joy').style.left=x-H*.155+'px';$('joy').style.top=y-H*.155+'px'}
else if(id==='mag'){a.timer=setTimeout(()=>{if(!paused&&fingers[e.pointerId]===a)weaponRing(a)},310)}
else if(id!=='fire')input(id,true)
}
function moveAt(e){
let a=fingers[e.pointerId];if(!a||paused)return;
let x=e.clientX-a.x,y=e.clientY-a.y;
if(a.id==='orbit'){if(transfer)transfer.turn=wrap(transfer.turn+x*4.85/H);a.x=e.clientX;return}if(a.id==='look'&&mode==='road'&&P.drive===cars[0]){cameraOrbit=wrap(cameraOrbit+x*4.85/H);orbitPitch=clamp(orbitPitch-y*1.52/H,-.044,.57);orbitTime=t+1.15;a.x=e.clientX;a.y=e.clientY}
if(a.id==='joy'){let r=Math.max(H*.112,xy(x,y));joy=[x/r,y/r];stickFast=xy(x,y)>H*.14;$('knob').style.transform='translate('+joy[0]*10.5+'vh,'+joy[1]*10.5+'vh)'}
if((a.id==='shoot'||a.id==='pass')&&aimDrag){aimDrag.dx=x;aimDrag.dy=y}
if((a.id==='look'||a.id==='fire')&&mode!=='field'&&!P.drive){
let speed=save.sense*(P.zoom?.43:1);P.yaw+=x*speed*5.25/H;P.pit=clamp(P.pit-y*speed*2.15/H,-.88,.75);a.x=e.clientX;a.y=e.clientY}
if(a.nodes){for(let node of a.nodes)node.q.classList.toggle('picked',xy(e.clientX-node.x,e.clientY-node.y)<H*.092)}
}
function upAt(e){
let a=fingers[e.pointerId];if(!a)return;clearTimeout(a.timer);
if(e.type==='pointercancel'){reset();controls();return}
moveAt(e);let tap=xy(e.clientX-a.ox,e.clientY-a.oy)<H*.04;
if(a.id==='joy'){joy=[0,0];stickFast=false;if($('knob')){$('knob').style.transform='';$('joy').style.left='';$('joy').style.top=''}}
if(inside&&!inCell()&&!raidNow()&&tap&&(a.id==='look'||a.id==='joy')){let spot=hotspots.find(s=>Math.abs(a.ox-s.x)<s.w*.57&&Math.abs(a.oy-s.y)<.06*H);if(spot){delete fingers[e.pointerId];reset();return spot.task()}}if(mode==='field'&&tap&&(a.id==='look'||a.id==='joy'))fieldTap(a.ox,a.oy);
if(a.id==='fire')fire();
if(a.id==='mag'){if(a.nodes){let n=a.nodes.find(v=>v.q.classList.contains('picked'));if(n){P.gun=n.i;P.reload=0;P.zoom=false}wheelOpen=false;$('ring')?.remove()}else reload()}
input(a.id,false);delete fingers[e.pointerId]}
touch.onpointerdown=e=>{touch.setPointerCapture(e.pointerId);downAt(e)};
touch.onpointermove=moveAt;touch.onpointercancel=touch.onpointerup=upAt;

function myIndex(){if(leaguePvP()&&!net.host)return net.away??5;return round.kind==='duel'&&net&&!net.host?5:isTeam()&&!net.host?1:selected}
function changePlayer(i){if(round.drill||round.set)return;
if(round.tiny||isTeam())return;if(leaguePvP()&&!net.host){let j=i??(5+(myIndex()-4)%4);for(let k=0;k<4&&bench11(j);k++)j=5+(j-4)%4;if(j>=5&&j<9)teamCmd('switch',j);return}
if(i===undefined){let list=[0,1,2,3].filter(j=>!bench11(j)&&j!==selected);let [x,z]=vector(),p=players[selected];list.sort((l,r)=>delta(players[l],ball)-delta(players[r],ball));if(xy(x,z)>.3){let score=j=>((players[j].x-p.x)*x+(players[j].z-p.z)*z)/(delta(p,players[j])||1);list.sort((l,r)=>score(r)-score(l))}
i=list[0]}
if(i==null||bench11(i)||i===selected||i>3)return;
selected=i;round.lock=true;sound(720,.075)}
function footballDirection(p=players[myIndex()]){
let [x,z]=vector(),drag=aimDrag&&xy(aimDrag.dx,aimDrag.dy)>.025*H;
if(drag){x=aimDrag.dx;z=aimDrag.dy}
let k=xy(x,z);
return k>.06?[x/k,z/k]:[Math.sin(p.yaw),-Math.cos(p.yaw)]}
function power(){return clamp((t-heldAt)/.86,.12,1)}
function passChoice(p){
let [x,z]=footballDirection(p),prefer=-1,bestScore=-10,drag=aimDrag&&xy(aimDrag.dx,aimDrag.dy)>.025*H;
if(isTeam()&&!drag&&xy(...vector())<.1){let a=players[p.idx===0?1:0];return {x:a.x,z:a.z,i:a.idx}}
for(let a of players.slice(p.team?5:0,p.team?9:4)){if(a===p||bench11(a.idx))continue;let d=delta(p,a),s=((a.x-p.x)*x+(a.z-p.z)*z)/(d||1)-d*.006;
if(s>bestScore){prefer=a.idx;bestScore=s}}
let target=players[prefer];if(!target)return null;
if(drag&&bestScore<.79){let d=6+power()*16;return {x:p.x+x*d,z:p.z+z*d,i:-1}}
let lead=drag?power()*2.75:0,v=Math.min(.57,delta(p,target)/20);
 return {x:target.x+x*lead+hold((target.vx9||0)*v,2),z:target.z+z*lead+hold((target.vz9||0)*v,2),i:prefer}}
function sendPass(a){
if(!a||owner<0||freeze>0||round.set?.delay>0)return;
let d=delta(a,ball);kick(a.x,a.z,clamp(11+d*.56+(!net&&owner===0?ability9()[1]*.134:0),12,27),d>16?.9:.24,a.i);
if(leaguePvP()&&a.i>=5)net.away=a.i;else if(a.i>=0&&!isTeam()&&!round.drill)selected=a.i;round.skill|=1}
function passBall(){if(leaguePvP()&&!net.host)return teamCmd('pass',passChoice(players[myIndex()]));
if(round.tiny||freeze>0)return;
if(isTeam()&&!net.host)return teamCmd('pass',passChoice(players[1]));
if(isTeam()&&owner!==0)return;if(owner>=0&&owner<5)sendPass(owner!==selected?{...pt(players[selected].x,players[selected].z),i:selected}:passChoice(players[owner]))}
function shootBall(){
 if(!round.tiny){
 if(owner!==myIndex()||round.ended||round.set?.delay>0)return;
 if(round.set?.type==='EINWURF')return passBall();
 let a=targetAim9();if(net&&!net.host&&!roaming10())return teamCmd('aim',a);return finish9(a)}
 if(leaguePvP()&&!net.host)return teamCmd('shoot');
if(isTeam()&&!net.host)return teamCmd('shoot');
if(owner!==selected||owner<0||freeze>0||round.ended)return;
let [x,z]=footballDirection(),k=power();
strike(x,z,k)}
function strike(x,z,k){
let d=13+k*32;kick(ball.x+x*d,ball.z+z*d,14+k*19,.19+k*1.98,-1,true);round.skill|=2}
function fieldTap(x,y){
if(round.break9>0||freeze>0||round.ended||round.set?.delay>0||round.drill&&(round.drill.wait||round.drill.stage===0))return;
let idx=myIndex(),near=-1,min=H*.067;
if(!round.tiny)for(let p of players.slice(idx>=5?5:0,idx>=5?9:4)){
let [u,v,w]=project(p.x,1,p.z),d=xy(u-x,v-y);
if(!bench11(p.idx)&&d<min&&w>0&&w<1){min=d;near=p.idx}}
if(near>=0){if(round.drill&&round.drill.stage!==1)return;if(leaguePvP()&&!net.host){if(owner===idx&&near!==idx)teamCmd('pass',{x:players[near].x,z:players[near].z,i:near});else changePlayer(near);return}
if(owner>=0&&owner<5&&near!==owner){
let a={x:players[near].x,z:players[near].z,i:near};
if(isTeam()&&!net.host)return teamCmd('pass',a);
if(!isTeam()||owner===idx)sendPass(a)
}else changePlayer(near);return}
if(owner!==idx||round.set?.type==='EINWURF'||round.drill&&round.drill.stage!==2)return;
let z=round.center.z+(idx>=5?1:-1)*round.l;
let [u,v,w]=project(round.center.x-3.2,0,z),[r,h]=project(round.center.x+3.2,2.46,z);
if(w<0||w>1||x<Math.min(u,r)-6||x>Math.max(u,r)+6||y<Math.min(v,h)-5||y>Math.max(v,h)+6)return;
let g=V(x*2/W-1,1-y*2/H,0).unproject(cam).sub(cam.position);let q=cam.position.clone().addScaledVector(g,(z-cam.position.z)/g.z);
if(!round.tiny){let a={x:q.x,y:q.y,k:.76};if(net&&!net.host&&!roaming10())return teamCmd('aim',a);return finish9(a)}
 if(net&&!net.host){if(isTeam()||leaguePvP())return teamCmd('target',{x:q.x,y:q.y,z});return queueKick('target',q)}
kick(q.x,z,29,.49,-1,true);flight.endY=clamp(q.y,.22,2.8)}
function aimHud(L){
if(!aimDrag||owner!==myIndex())return;
let pass=aimDrag.id==='pass',p=players[owner],a=pass?passChoice(p):null,[x,z]=footballDirection(),k=power(),d=pass&&a?delta(a,ball):13+k*32;
if(!pass&&!round.tiny){let g=targetAim9();d=delta(g,ball)||1;x=(g.x-ball.x)/d;z=(g.z-ball.z)/d}if(pass&&a){x=(a.x-ball.x)/(d||1);z=(a.z-ball.z)/(d||1)}
let color=pass?'#65f2fe':lime,prev=project(ball.x,.22,ball.z);
for(let f=.3;f<d;f+=.37){let u=ball.x+f*x,v=ball.z+f*z;if(Math.abs(v-round.center.z)>round.l||Math.abs(u-round.center.x)>round.w)break;
let b=project(u,.22,v);if(b[2]>1||b[1]>H)break;
segment(prev[0],prev[1],b[0],b[1],'#051510a0',L*1.08);segment(prev[0],prev[1],b[0],b[1],color,L*.56);prev=b}
dot(prev[0],prev[1],1.22*L,color)}
function tackle(){if(round.drill||round.set)return;if(leaguePvP()&&!net.host)return teamCmd('slide');
if(isTeam()&&!net.host)return teamCmd('slide');
if(owner>=0&&owner<5)return;
beginSlide(players[selected],vector())}
function beginSlide(p,[x,z]){
if(p.cool>0||p.slide>0)return;
let v=xy(x,z);p.yaw=v>.2?Math.atan2(x,-z):p.yaw;p.slide=.78;p.cool=1.48;p.contacted=false;
p.slideSpeed=sprinting()?9.1:6.5;sound(211,.17,'noise',.05)}
function sliding(p,dt){
let f=p.slide/.78,s=(p.slideSpeed||7)*dt*Math.pow(f,1.35);
p.x+=Math.sin(p.yaw)*s;p.z-=Math.cos(p.yaw)*s;
if(f<.21||f>.94||p.contacted||owner<0||players[owner].team===p.team)return;
let feet=pt(p.x+Math.sin(p.yaw)*.92,p.z-Math.cos(p.yaw)*.92);
let gap=delta(feet,players[owner]),db=delta(feet,ball);
 if(db<.61&&ball.y<.8&&(db<gap-.08||round.tiny)){p.contacted=true;let old=players[owner];old.cool=.69;possess(p.idx,.83);sound(145,.14)}
else if(gap<.86&&!round.tiny){p.contacted=true;foul9(p,players[owner])}}
function slidePose(p){
let f=clamp(p.slide/.78,0,1),k=Math.min(1,(1-f)*6,f*4);
p.body.rotation.x=-k*.91;p.body.rotation.z=k*.49;
p.body.position.y=-.51*k;
for(let a of ['R','L']){let leg=p.body.getObjectByName('Thigh'+a);if(leg)leg.rotation.x=-k*(a==='R'?.74:.18)}
}

