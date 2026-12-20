// Nahkampf und Nachtdienst im freien Stadtspiel.
const pickups=[],splashes=[];
let nightAt=0,nextShot=0,streetAim=false;
function streetReset(){
 for(let q of pickups)scene.remove(q.root);pickups.length=splashes.length=0;
 for(let p of [...people,...units])resetFighter(p);
 nightAt=t+8;nextShot=0;streetAim=false
}
function resetFighter(p){
 Object.assign(p,{ko:0,energy:units.includes(p)?112:72,windup:0,retaliate:0,hostile:false,groggy:0,swing:null,bandit:false,robbed:0,pistol:false,stolen:0,lootPaid:false,alerted:0,hitCd:0});
 if(p.sidearm)p.sidearm.visible=false
}
function handProp(p,law){
 let el=p.body.getObjectByName('ElbowR');
 if(law){
 let g=obj(el,0,-.268,.038);pole(g,0,.139,0,.029,.604,0x151a21);pole(g,0,-.072,0,.037,.19,0x373c43);
 g.rotation.x=-1.38;p.club=g
 }else{
 let g=obj(el,0,-.26,.049);box(g,0,-.069,0,.045,.213,.071,0x2a3036);box(g,0,-.012,-.052,.041,.09,.133,0x191c24);
 p.sidearm=g;g.visible=false}
}
function blood8(q,height){
 if(save.blood===false)return;
 for(let i=0;i<8;i++)splashes.push({x:q.x,z:q.z,y:height,dx:Math.random()*1.5-.75,dz:Math.random()*1.5-.75,dy:Math.random()*1.31,age:0})
}
function drop8(p){
 if(p.lootPaid)return;p.lootPaid=true;
 let law=units.includes(p),cash=law?0:(p.stolen||0)+(Math.random()<.78?4+Math.floor(Math.random()*28):0);
 let item=law?'Stock':p.pistol?'P9':!cash&&Math.random()<.4?'Stock':'';
 if(!item&&!cash)return;
 let root=obj(scene,p.x,.15,p.z);
 if(item==='Stock')pole(root,0,.039,0,.045,.64,0x282e37).rotation.z=1.48;
 if(item==='P9'){box(root,0,0,0,.12,.105,.32,0x171f22);box(root,.081,0,.104,.18,.1,.082,0x333333)}
 if(cash)for(let k=0;k<3;k++)box(root,.15,.035*k,0,.294,.033,.146,k===1?0xefe9d4:0x739c74).rotation.y=.17*k;
 let ring=mesh(root,new T.RingGeometry(.36,.39,25),0,-.07,0,mat(0xc5f077,'lit'));ring.rotation.x=-PI/2;
 pickups.push({root,x:p.x,z:p.z,cash,item,until:t+60})
}
function grab8(q){
 if(!q||!pickups.includes(q)||delta(P,q)>2.35||P.drive)return;
 pickups.splice(pickups.indexOf(q),1);scene.remove(q.root);save.money+=q.cash;
 let gain=q.item;
 if(q.item==='Stock'){save.baton=true}
 if(q.item==='P9'){
 if(save.kit.includes(0)||save.stored.includes(0)){save.money+=8;gain='8 € für doppelte P9'}
 else{save.kit.push(0);save.confiscated=save.confiscated?.filter(i=>i!==0)||[];if(!save.owned.includes('gun0'))save.owned.push('gun0')}
 }
 persist();sound(750,.11);msg([q.cash?'+'+q.cash+' €':'',gain].filter(Boolean).join(' · '))
}
function knockdown(p){
 if(p.ko)return;
 p.ko=t;p.hostile=false;p.windup=p.retaliate=p.stun=0;p.swing=null;
 if(p.sidearm)p.sidearm.visible=false;
 if(p.club)p.club.visible=false;
 drop8(p);p.pistol=0;if(units.includes(p)){custody=0;msg('Streife außer Gefecht')}
}
function fallen(p){
 let k=clamp((t-p.ko)/.49,0,1),r=1.535*k*k;
 pose(p,p.x,p.z,p.yaw,0,.19*(1-Math.cos(r)),r);
 if(!units.includes(p)&&t-p.ko>35&&delta(p,P)>73)resetFighter(p)
}
function wind8(a,other,law=false){
 let hand=a.chain=(a.chain||0)+1;
 a.swing={at:t,target:other,right:law||a===P&&save.baton||hand%2===1,hook:hand%3===0,law,club:law||a===P&&save.baton,duration:a===P?.49:law?.84:.74,hit:false}
}
function fist8(p){
 if(!p||P.drive||inside||lock10()||P.swing||P.punch>0||p.ko)return;
 let law=units.includes(p);
 P.yaw=ang(P,p);P.punch=.47;
 let d=delta(P,p);if(d>1.31)walkRoad(P,Math.sin(P.yaw)*(d-1.31),-Math.cos(P.yaw)*(d-1.31));
 wind8(P,p);P.guard=t+3.1;
 if(law||!p.bandit&&!p.hostile)wanted(1);
 if(!law){p.cross=null;p.wait=0;p.lane=null;
 if(p.bandit||people.indexOf(p)%3!==2){p.hostile=true;p.retaliate=Math.max(p.retaliate,t+.57);if(!p.alerted){p.alerted=t;speak(25,p,true)}}
 else {p.flee=t+7;p.stagger=t+.38;p.escape=P.yaw;speak(8,p,true)}}
}
function hit8(p,n){
 if(p.ko)return;
 p.energy-=n;p.groggy=t+.245;p.guard=t+3;blood8(p,1.52);effect('schlag',.8,.89+Math.random()*.23);
 if(units.includes(p))custody=Math.max(0,custody-.87);
 let yaw=ang(P,p);walkRoad(p,Math.sin(yaw)*.25,-Math.cos(yaw)*.25,.31);
 if(p.energy<=0)knockdown(p)
}
function hurt8(p,power){
 if(t<(P.invulnerable||0)||P.drive||transfer)return;
 if(t<(P.dodge13||0)){msg('Ausgewichen',500);return}
 if(P.block13&&(P.stam13??100)>0){power*=.25;P.counter13=t+.55;P.stam13=Math.max(0,(P.stam13??100)-9)}
 blood8(P,1.36);P.groggy=t+.24;damageBlink=.23;P.hp=Math.max(1,P.hp-power);
 if(!units.includes(p)&&p.bandit&&!p.robbed&&delta(P,p)<2){
 let n=Math.min(save.money,25+Math.floor(Math.random()*40));save.money-=n;p.stolen=n;p.robbed=t;persist();
 if(n){msg('Überfallen · '+n+' € gestohlen · Hol sie zurück!');p.hostile=false;p.flee=t+9;p.escape=ang(P,p);p.pistol=false;p.sidearm.visible=false}
 }
 if(P.hp===1&&!units.includes(p)){P.invulnerable=t+6;P.hp=30;p.hostile=false;p.flee=t+12;p.escape=ang(P,p);p.pistol=false;p.sidearm.visible=false;msg('Niedergeschlagen · Geh nach Hause und erhole dich')}
}
function swingStep(a){
 let f=a.swing;if(!f)return;
 let phase=(t-f.at)/f.duration;
 if(!f.hit&&phase>.46){
 f.hit=true;
 let victim=f.target;
 if(!victim.ko&&delta(a,victim)<(f.club?2.36:1.88)&&sight(a,victim)&&!(a.groggy>t)){
 if(a===P)hit8(victim,(f.club?44:f.hook?36:28)*punch13());
 else{hurt8(a,f.law?18:12);effect('schlag',.69,.75)}
 }else sound(83,.12,'noise',.024)}
 if(phase>=1)a.swing=null
}
function meleePose(m,a){
 if(!m.show||a.ko)return;
 let f=a.swing;if(!f&&!(a.guard>t)&&!(a.groggy>t))return;
 let b=m.body,torso=b.getObjectByName('Spine'),head=b.getObjectByName('Head');
 let phase=f?clamp((t-f.at)/f.duration,0,1):0,reach=Math.max(0,1-Math.abs(phase-.48)*2.1),load=Math.sin(Math.min(1,phase*3.1)*PI);
 let stagger=clamp(((a.groggy||0)-t)*4,0,1),side=f?.right?1:-1;
 torso.rotation.y=side*(.28*load-.57*reach);torso.rotation.x=.21*reach-.32*stagger;
 head.rotation.x=-.24*stagger;head.rotation.y=-torso.rotation.y*.66;
 for(let s of ['L','R']){
 let arm=b.getObjectByName('Arm'+s),el=b.getObjectByName('Elbow'+s),k=s==='R'?1:-1,r=side===k?reach:0;
 arm.rotation.x=-.71-.9*r+.29*stagger-(f?.club&&side===k?load*1.35:0);
 arm.rotation.z=k*(.17+r*(f?.hook?.84:.12));arm.rotation.y=-k*(.12+r*(f?.hook?.64:.1));
 el.rotation.x=-2.03+(f?.hook?1.27:1.91)*r;el.rotation.y=0
 }
}
function armMotion(){
 if(!hero?.show||mode!=='road'||P.drive)return;
 hero.club.visible=!!save.baton;meleePose(hero,P);
 for(let o of [...units,...people])meleePose(o,o)
}
function counter8(p,law){
 if(p.ko||p.swing||P.drive||p.groggy>t||p.retaliate>t||!sight(p,P))return;
 if(delta(p,P)<(law?1.99:1.68)){p.guard=t+3;wind8(p,P,law);p.retaliate=t+1.53}
}
function hostile8(p,dt){
 if(p.ko){fallen(p);return true}
 if(!p.hostile)return false;
 let d=delta(p,P),a=ang(p,P);
 if(d>39||P.drive&&d>12||t-p.alerted>37){p.hostile=false;p.pistol=false;p.sidearm.visible=false;return false}
 let visible=sight(p,P),shoot=p.pistol&&visible&&d<14&&d>3;
 if(shoot&&p.retaliate<t&&p.groggy<t&&!P.drive){
 p.retaliate=t+2.52;sound(96,.18,'noise',.14);p.bang=t;
 if(Math.random()<(sprinting()?.19:.51)){hurt8(p,16);msg('Treffer · Geh in Deckung!',740)}
 }
 if(!shoot&&d>1.21&&!p.swing&&p.groggy<t){let step=Math.min(d-1.19,dt*(p.bandit?4.6:3.74));walkRoad(p,Math.sin(a)*step,-Math.cos(a)*step,.3)}
 counter8(p,false);pose(p,p.x,p.z,a,shoot?3:d>1.5&&!p.swing?2:0);p.guard=shoot?0:t+2;
 return true
}
function streetFire(){
 if(!streetAim||t<nextShot||P.drive||!save.kit.length)return;
 let gun=save.kit.at(-1),w=weapons[gun];nextShot=t+Math.max(.24,w[3]);sound(100,.175,'noise',.185);
 let victim=people.filter(p=>p.hostile&&!p.ko&&sight(P,p)&&delta(P,p)<25&&Math.abs(wrap(ang(P,p)-P.yaw))<Math.atan2(.58,delta(P,p))).sort((a,b)=>delta(P,a)-delta(P,b))[0];
 if(victim)hit8(victim,Math.min(70,w[2]));P.pit+=.032
}
function midnight(i){
 if(P.drive)return msg('Steig aus, um den Fußauftrag zu starten');
 if(!soloWalk()||alert||footJob)return msg('Nur im freien Stadtspiel ohne Fahndung');
 let goals=[shopDoor,station8,flatDoor],g=goals[i];
 if(delta(P,g)<30)g=goals[(i+1)%3];
 let label=g.label||'Rheydt Hbf';footTime=Math.round(78+delta(P,g)*.58);
 objective=footJob={x:g.x,z:g.z,label,money:[150,220,180][i],night:true,when:t+6,triggered:false};
 skyTime(2);nightAt=t+6;navAt=-1;close();msg('22:30   /   Zu Fuß nach '+label+' · '+footJob.money+' €',3600)
}
function ambush8(){
 let p=people.find(o=>!o.ko&&!o.hostile&&!o.fall&&delta(o,P)>23);if(!p)return;
 let yaw=objective?ang(P,objective):P.yaw;
 for(let i=0;i<26;i++){
 let a=yaw+Math.sin(i*17)*1.61,d=10+i%6,x=P.x+Math.sin(a)*d,z=P.z-Math.cos(a)*d;
 if(onLane(x,z,.24)||streetBlocked(x,z,.44)||overlaps({x,z})||!sight(P,{x,z}))continue;
 resetFighter(p);let armed=Math.random()<.46;
 Object.assign(p,{x,z,baseZ:z,bandit:true,hostile:true,alerted:t,pistol:armed,retaliate:t+2.8,lane:null,cross:null,flee:0,wait:0});
 p.sidearm.visible=armed;voiceAt=t+11;speak(armed?26:24,p,true);msg(armed?'Bewaffneter Angreifer · Deckung suchen!':'Überfall · Weiche aus oder wehr dich!',2200);return true
 }
}
function streetFightTick(dt){
 if(lock10()||transfer||inside)return;
 for(let p of [P,...units,...people])swingStep(p);
 for(let j=pickups.length-1;j>=0;j--){let q=pickups[j];q.root.visible=mode==='road';if(t>q.until){scene.remove(q.root);pickups.splice(j,1)}}
 for(let b of splashes){b.age+=dt;b.y+=b.dy*dt;b.dy-=dt*7;b.x+=b.dx*dt;b.z+=b.dz*dt}
 while(splashes.length&&splashes[0].age>.48)splashes.shift();
 if(soloWalk()&&tod===2&&!P.drive&&nightAt<t&&!alert&&!bout13&&!people.some(a=>a.hostile)){
 if(ambush8()){nightAt=t+68;if(footJob)footJob.triggered=true}else nightAt=t+3
 }
}
function combatRoadHud(L){
 for(let q of pickups)if(delta(q,P)<9)pin8(q,.54,[q.cash?q.cash+' €':'',q.item].filter(Boolean).join('  '),'#fada73');
 for(let b of splashes){let [x,y,z]=project(b.x,b.y,b.z);if(z>0&&z<1)dot(x,y,L*.52,'#901d20')}
 for(let a of people)if(a.hostile&&delta(a,P)<23){pin8(a,2.14,a.pistol?'BEWAFFNET':'ANGRIFF','#ff977e');
 if(t-a.bang<.12){let [x,y,z]=project(a.x,1.31,a.z);if(z>0&&z<1)dot(x,y,1.37*L,'#ffb548')}}
 if(streetAim&&!P.drive){let [x,y,z]=project(P.x+Math.sin(P.yaw)*9,1.32,P.z-Math.cos(P.yaw)*9);if(z>0&&z<1){dot(x,y,1.03*L,'#111');dot(x,y,.62*L,'white')}}
 if(damageBlink>0&&!P.drive){c.strokeStyle='rgba(170,21,17,.6)';c.lineWidth=4*L;c.strokeRect(0,0,W,H)}
}
