const weapons=[
['P9',13,39,.235,.011,1.04,0],['KAR 4',28,31,.117,.017,1.57,0],['MP 17',38,23,.078,.031,1.42,210],['Streuer',7,19,.625,.065,1.75,310],['Falke',6,113,.91,.003,1.89,480]];
let foes=[],pool=[],traces=[],flash,impact=0,recoil=0,streak=0,scan=0,lastDmg=0,source=0,combatTime=0,combatGoal=0,localKills=0;
const skill=k=>!isPvP()&&save.perk.includes(k);
const roles=['Stürmer','Schütze','Flankierer','Scharfschütze','Boss'];
function initCombat(){for(let i=0;i<11;i++)pool.push(person(i===10?0x672c2d:0x282e33,'',true));flash=orb(gunScene,0,0,0,.033,.031,.083,0xffd164,'lit')}
function enterFight(what){
mode='fight';readyWorld();combatTime=0;lastDmg=-20;localKills=streak=scan=impact=recoil=damageBlink=0;traces=[];
let fin=what==='final';Object.assign(P,fin?pt(-60,-45):pt(what==='coop'&&net&&!net.host?58:61.5,-43),{hp:skill(0)?135:100,yaw:0,pit:-.02,zoom:false,duck:false,drive:null,ammo:weapons.map(w=>w[1]),gun:save.kit.at(-1)??0,wait:0,reload:0,dead:false});
spawn(what);fightView()}
function spawn(what){let fin=what==='final',n=fin?4:what==='depot'?[4,5,6][save.difficulty]:Math.min(9,3+(side?.wave||1));
let pts=fin?[[-65,-62],[-48,-59],[-60,-63],[-69,-54],[-51,-51]]:[[48,-58],[45,-53],[63,-54],[57,-51],[68,-50],[75,-59],[55,-64],[72,-62],[51,-54],[62,-61]];
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let kinds=shuffle([0,1,2,3,...Array.from({length:Math.max(0,n-4)},()=>Math.floor(rand()*3))]);shuffle(pts);if(fin)kinds[n-1]=4;
foes=kinds.map((kind,i)=>{let [x,z]=pts[i];let a={x:x+rand()-.5,z:z+rand()-.5,kind,i,hp:kind===4?225:kind===3?69:82,armor:kind===4?120:0,wait:2.38+rand()*1.77,side:rand()>.5?1:-1,flash:0,aim:0,moving:false,home:pt(x,z),yaw:PI,cover:fin?{x:-53,z:-56,w:4.6}:pick(cover.filter(o=>o.z< -46))};
for(let j=1;j<=6&&blocked(a.x,a.z,.46);j++)Object.assign(a,pt(x,z+j*.65));return a});combatGoal=foes.length}
function switchGun(){if(!save.kit.length)return;P.gun=save.kit[(save.kit.indexOf(P.gun)+1)%save.kit.length];P.reload=0;P.zoom=false;msg(weapons[P.gun][0],700)}
function reload(){if(!P.reload&&P.ammo[P.gun]<weapons[P.gun][1]){P.reload=weapons[P.gun][5-1]*(skill(1)?.64:1);sound(364,.21,'square',.028)}}
function applyHit(a,d,head=false){
if(!a||a.hp<=0)return;if(a.armor>0){let take=Math.min(a.armor,d*(head?.37:.79));a.armor-=take;d-=take}a.hp-=d;
if(a.hp<=0){a.hp=0;streak++;localKills++;save.kills++;sound(1190,.164);if(streak%3===0){scan=11;msg('3er-Serie · Drohne markiert alle Ziele',2400)}if(streak===5)P.hp=Math.min(P.hp+45,skill(0)?135:100);grant(12,17,head?'Präzision':'')}}
function fire(){
if(!active||paused||mode!=='fight'||P.wait>0||P.reload>0||P.dead)return;
let w=weapons[P.gun];if(P.ammo[P.gun]<=0)return reload();
P.wait=w[3];P.ammo[P.gun]--;let spread=w[4]*(P.zoom?.28:1)*(P.duck?.64:1)*(skill(2)?.68:1);
let eye=P.duck?.83:1.602;let best=null;
for(let i=0;i<(P.gun===3?7:1);i++){
let yaw=P.yaw+(rand()-.5)*spread*2,pit=P.pit+recoil*.35+(rand()-.5)*spread*2;
let target,head=false,d=62;
for(let a of foes){if(a.hp<=0)continue;let r=delta(P,a),lateral=Math.abs(wrap(ang(P,a)-yaw))*r,h=eye+Math.tan(pit)*r+(a.duck?.6:0);
if(r<d&&lateral<(h>1.49?.175:.34)&&h>.025&&h<1.84&&clear(P,a,eye,h-(a.duck?.6:0))){d=r;target=a;head=h>1.495}}
if(target){let points=w[2]*(head?2.45:1);impact=head?.21:.136;best=target;if(isPvP())postDuelHit(target,points);else if(net&&!net.host)sendHit(target.i,points,head);else applyHit(target,points,head)}
}
recoil=Math.min(.09,recoil+.036);P.pit=clamp(P.pit+(P.zoom?.003:.008),-.8,.6);sound(119,.126,'triangle',.28);sound(40,.141,'noise',.19);
if(!P.ammo[P.gun])reload()}
function hurt(n,a){
if(P.dead)return;P.hp=Math.max(0,P.hp-n);lastDmg=t;source=ang(P,a);damageBlink=.49;sound(137,.153,'triangle',.25);
if(!P.hp){if(net){P.dead=true;P.respawn=6;return}if(side)return endSide(false);fail('Nutze die niedrigen Kisten. Geduckt bist du dahinter geschützt. Wechsle gegen Flankierer die Seite.')}}
function runAI(dt){
let other=net?.peer?.p;
for(let a of foes){
if(a.hp<=0)continue;let p=other&&other.hp>0&&(P.dead||delta(other,a)<delta(P,a))?other:P;
let eye=p.duck?.83:1.57,d=delta(a,p),v=ang(a,p),los=clear(a,p,1.45,eye),dest=p,speed=a.kind===0?3.08:1.73;
a.yaw=v;a.wait-=dt;a.flash-=dt;
if(a.kind===1){let b=a.cover,peek=(combatTime+a.i)%4.2<2.66;
dest={x:b.x+(peek?(b.w/2+.92)*a.side:0),z:b.z-1.66};speed=2.14}
if(a.kind===2&&d>5){dest={x:p.x+Math.sin(v+1.57*a.side)*Math.min(8,d*.82),z:p.z-Math.cos(v+1.57*a.side)*Math.min(8,d*.82)};speed=2.43}
if(a.kind===3){dest=los?a:pt(p.x+a.side*7,p.z-10);speed=1.54}
if(a.kind===4&&d<7)dest=a;
a.moving=delta(a,dest)>(dest===p?2.7:.34);
if(a.moving){
 if(delta(a,a.home)>18&&delta(a,dest)>delta(a.home,dest)-1)dest=a.home;
 a.pace=mix(a.pace||0,speed,dt*4);pathStep(a,dest,dt,a.pace,.3)
}else a.pace=0;
a.laser=a.kind===3&&a.wait<1.19&&los;
if(!los){a.wait=Math.max(.31,a.wait);continue}
if(a.wait>0||d>48||p.dead)continue;
a.wait=([1.13,1.23,1.42,3.8,.78][a.kind]+rand()*.28)*[1.4,1,.76][save.difficulty];a.flash=.117;
let hit=rand()<(a.kind===3?.95:clamp(.94-d*.012-(p.duck?.11:0),.43,.97));
traces.push({x:a.x,z:a.z,hit,age:0,yaw:v});sound(75,.117,'noise',Math.min(.19,2.4/d));sound(141,.14,'sawtooth',.044);
if(hit){let n=[8,11,9,34,11][a.kind]*[.56,1,1.35][save.difficulty];if(p===P)hurt(n,a);else {net.damage+=n;net.attacker=pt(a.x,a.z)}}
if(paused)return
}}
function combat(dt){
combatTime+=dt;P.wait-=dt;recoil*=Math.exp(-dt*13);impact-=dt;damageBlink-=dt;scan-=dt;
if(P.dead){P.respawn-=dt;if(P.respawn<=0){if(isPvP()){net.epoch++;net.protect=1.2;Object.assign(P,duelSpawn(mine(),net.plan.zone),{hp:100,dead:false,duck:false,zoom:false,ammo:weapons.map(w=>w[1])})}else Object.assign(P,{dead:false,hp:81,x:net?.plan?.arc==='6'?-60:60,z:-41})}}
if(!P.dead){
if(t-lastDmg>4.65)P.hp=Math.min(skill(0)?135:100,P.hp+dt*9.5);
if(P.reload){P.reload=Math.max(0,P.reload-dt);if(!P.reload){P.ammo[P.gun]=weapons[P.gun][1];sound(410)}}
P.slideCd=(P.slideCd||0)-dt;if(P.slide>0){P.slide-=dt;if(P.slide<=0)P.duck=false}
let [x,z]=vector(),s=dt*(P.slide>0?8.7:P.duck?2.73:P.zoom?3.5:sprinting()?8.25:4.9);P.motion=xy(x,z)>.12?2:0;P.yaw+=dt*1.54*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0));
move(P,(x*Math.cos(P.yaw)-z*Math.sin(P.yaw))*s,(x*Math.sin(P.yaw)+z*Math.cos(P.yaw))*s);

}
if(isPvP())return duelCombat(dt);
if(net&&!net.host)for(let f of foes)if(f.tx!==undefined){let k=Math.min(1,dt*4.25/(xy(f.tx-f.x,f.tz-f.z)||.001));f.x=mix(f.x,f.tx,k);f.z=mix(f.z,f.tz,k)}
if(!net||net.host)runAI(dt);if(net?.host&&P.dead&&net.peer?.p?.hp===0)return net.plan?.kind==='mission'?finishJob(-1):finishOnline('Beide am Boden',false);if(paused)return;
fightView();if(foes.every(a=>a.hp<=0)&&(!net||net.host)){if(net?.plan?.kind==='mission')return finishJob(2);if(side)return waveEnd();
grant(245,190,save.chapter==='3'?'Gleis 3':'Am Schloss');if(save.chapter==='3'){
save.chapter='4';save.step=0;persist();dialog([['Nele · Telefon','Ich habe die Polizei gerufen. Im Spind liegt ein Umschlag für dich. Da steht nur „Derby“ drauf.'],['Furkan','Mert ist noch bei denen. Morgen muss ich aufs Feld, egal was passiert.']],()=>start('4'))}
else finale()}}
function fightView(){
for(let a of foes){if(a.hp<=0)continue;let h=pool[a.kind===4?10:a.i];h.root.scale.setScalar(a.kind===4?1.115:1);pose(h,a.x,a.z,a.yaw,a.moving?2:3,a.duck?-.59:0)}
if(net&&!isPvP()&&net.peer?.p&&net.peer.p.hp>0){let p=net.peer.p;pose(friend,p.x,p.z,p.yaw,3)}
let y=P.duck?.83:1.6;let pitch=P.pit+recoil*.48;
look(P.x,y,P.z,P.x+Math.sin(P.yaw),y+Math.tan(pitch),P.z-Math.cos(P.yaw),P.zoom?(P.gun===4?24:40):65);
guns.forEach((g,i)=>{g.visible=i===(P.gun===0?1:P.gun===1?0:P.gun);g.position.set(P.zoom?.018:.177,P.reload?-.426:P.zoom?-.151:-.226+Math.sin(t*4)*.003,-.634+recoil*.79);g.rotation.set(recoil*.67,P.zoom?.025:.183,P.reload?-.86:-.036)});
flash.visible=recoil>.023;flash.position.set(P.zoom?.012:.067,-.168,P.gun===0?-.95:-1.221);
if($('zoom'))$('zoom').classList.toggle('on',P.zoom);if($('duck'))$('duck').classList.toggle('on',P.duck)}

