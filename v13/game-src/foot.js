let players=[],selected=0,owner=-1,lastOwner=0,flight=null,contest=0,ballMesh,disc,freeze=0,friendSlot=5;
const hold=(a,b)=>clamp(a,-b,b);
function initPitch(){ref9=person(0xefe235);
for(let i=0;i<10;i++){let p=person(i%5===4?(i===4?0xebb132:0x29b9cf):i<5?0x037754:0xb12e27,[12,7,5,8,1][i%5]+'');p.team=i<5?0:1;p.idx=i;p.keeper=i%5===4;players.push(p)}
disc=mesh(scene,new T.RingGeometry(.63,.723,32),0,.069,0,mat(0xcafa63,'lit'));disc.rotation.x=-PI/2;
ballMesh=orb(scene,0,.24,0,.258,.258,.258,white);let ball=ballMesh;

{
let a=document.createElement('canvas');a.width=1024;a.height=512;let k=a.getContext('2d');k.fillStyle='#efece5';k.fillRect(0,0,1024,512);
for(let j=0;j<6;j++)for(let i=-1;i<12;i++){
let x=(i+(j%2)*.5)*102.4,y=(j+.5)*85.33;
k.beginPath();for(let n=0;n<6;n++){let u=PI*n/3;k.lineTo(x+59*Math.sin(u),y+57*Math.cos(u))}k.closePath();k.strokeStyle='#696258';k.lineWidth=2;k.stroke();if((j+i*2)%4===0){
k.fillStyle='#101e2b';k.fill();k.strokeStyle='#cc952c';k.lineWidth=3;k.stroke()}}
let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;ball.material=new T.MeshStandardMaterial({map:m});ball.geometry=new T.SphereGeometry(1,36,22)
}
}
function startField(kind){players.forEach(p=>p.cards=0);stripeAway(-1);
teamColors(isTeam()?net.plan.colors:save.colors||0);mode='field';P.drive=null;objective=null;P.zoom=false;let tiny=['street','duel'].includes(kind);
Object.assign(ref9,{x:home.x+4,z:home.z+2});if(!tiny&&kind!=='training')whistle9();round={stats:[stats9(),stats9()],kind,tiny,center:tiny?street:home,w:tiny?9:15,l:tiny?14:23,secs:kind==='versusLeague'?90:kind==='street'?55:kind==='duel'?90:180,clock:0,score:[0,0],ended:false,extra:false,skill:0,goals:0};resetField(0);fieldView()}
function inSquad(i){return !bench11(i)&&(!round.tiny||i%5===0)}
function resetField(side){aimDrag=null;heldAt=0;if(leaguePvP())net.away=bench11(5)?[6,7,8].find(i=>!bench11(i)):5;let {center,w,l}=round;players.forEach((p,i)=>{
let dir=i<5?1:-1,[x,z]=[[0,.115],[-.65,.32],[.56,.54],[.06,.7],[0,.939]][i%5];Object.assign(p,{x:center.x+x*w*dir,z:center.z+z*l*dir,yaw:i<5?0:PI,dir,motion:0,stamina:1,dx:0,dz:0,vx9:0,vz9:0,stumble:0,attempt:0,slide:0,dive:0,cool:0,shoot:0,base:[x*w*dir,z*l*dir]})});round.set=null;round.lock=false;owner=bench11(side*5)?best(side,center,false):side*5;lastOwner=owner;selected=bench11(0)?best(0,center,false):0;flight=null;contest=side===0?2.36:1.04;ball={...center,y:.273};freeze=0}
function best(team,loc,keeper=true){let a=-1,d=1e6;players.forEach((p,i)=>{if(!inSquad(i)||p.team!==team||(!keeper&&p.keeper))return;let k=delta(p,loc);if(k<d){d=k;a=i}});return a}
function possess(i,delay=.53){if(bench11(i))i=best(players[i].team,ball,false);owner=lastOwner=i;if(leaguePvP()&&i>=5&&i<=8)net.away=i;flight=null;contest=delay;ball.y=.273;if(i<4&&!isTeam()&&!round.lock)selected=i;players[i].cool=.35}
function kick(x,z,spd,height,aim=-1,shot=false){
let p=players[owner];if(!p||round.set?.delay>0)return;
 if(round.set?.type==='EINWURF'){height=1.53;shot=false}
 if(!round.drill){round.stats[p.team][shot?'shots':'passes']++;if(shot&&!round.tiny)effect('chance',.19,.97+rand()*.05)}
 round.set=null;
 let r=ang(ball,{x,z});p.yaw=r;p.shoot=.34;flight={vx:Math.sin(r)*spd,vz:-Math.cos(r)*spd,age:0,total:Math.max(.15,Math.hypot(x-ball.x,z-ball.z)/spd),height,aim,shot,by:owner};lastOwner=owner;owner=-1;sound(114,.135,'triangle',.24);sound(130,.087,'noise',.095)}
function stepTo(p,x,z,d){let dx=x-p.x,dz=z-p.z,length=xy(dx,dz);if(length<.1){p.motion=0;return}p.yaw=Math.atan2(dx,-dz);let s=Math.min(d,length)/length;p.x+=dx*s;p.z+=dz*s;p.motion=1}
function goal(side){round.score[side]++;if(!round.tiny)effect('jubel',side?.32:.58,.97+.05*rand());freeze=2.15;round.next=1-side;msg('TOR  ·  '+names9()[side].toUpperCase()+'    '+round.score.join(' : '),1730);if(!side){round.goals++;if(!net){calendar().tally++;persist()}}}
function stepBall(dt){
let q=round,f=flight,X=q.center.x,Z=q.center.z,l=q.l,w=q.w;
if(owner>=0){let a=players[owner];ball.x=a.x+Math.sin(a.yaw)*.52;ball.z=a.z-Math.cos(a.yaw)*.52;ball.y=.267+Math.abs(Math.sin(t*8))*.086;return}
if(!f)return;
advance9(dt);if(f.wall12&&ball.y<1.98){for(let i of f.wall12)if(delta(ball,players[i])<.64){possess(i);msg("Mauer blockt");return}}
let h=f.vz<0?9:4,g=players[h],dz=Math.abs(ball.z-Z);
if(!q.tiny&&f.shot&&dz>l-6.2&&Math.abs(ball.x-X)<5.5){
 let cross=ball.x+(g.z-ball.z)*f.vx/(f.vz||1);
 if(!g.attempt){g.attempt=1;g.dive=.61;g.diveDir=Math.sign(cross-g.x)||1;g.guess=rand()<(h===4?.84:[.46,.68,.85][save.difficulty])?1:-1}
 let dx=g.diveDir*g.guess;
 g.x=clamp(g.x+dx*dt*(h===4?7.4:6.42),X-3.1,X+3.1);
 if(Math.abs(ball.z-g.z)<.55&&Math.abs(ball.x-g.x-dx*.29)<(h===4?1.32:1.13)&&ball.y<2.1){
 q.stats[g.team].saves++;
 if(Math.abs(ball.x-g.x)>.84&&rand()<.66){f.shot=false;f.aim=-1;f.vx=dx*10;f.vz=-Math.sign(f.vz)*5.5;f.height=.55;f.age=0;f.total=.78;f.endY=.21;lastOwner=h;msg('Abgewehrt!',690);return}
 possess(h);msg('Gehalten',860);return}}
if(dz>=l-.0001){
let ax=Math.abs(ball.x-X),bar=Math.abs(ball.y-2.44)<.136&&ax<3.33;
if(!q.tiny&&(bar||Math.abs(ax-3.2)<.13&&ball.y<2.58)){
 ball.z=Z+Math.sign(ball.z-Z)*(l-.22);
 Object.assign(f,{vz:-f.vz*.59,vx:bar?f.vx*.74:-f.vx*.53,age:0,total:.52,startY:ball.y,endY:.21,height:bar?.06:.32,shot:false,aim:-1});
 sound(727,.19,'triangle',.13);msg(bar?'Latte!':'Pfosten!',720);return
}
if(Math.abs(ball.x-X)<3.15&&ball.y<2.4){goal(ball.z<Z?0:1);return}
let i=ball.z<Z?5:0;
 if(!q.tiny&&players[lastOwner]?.team===players[i].team){
 restart9('ECKE',1-players[i].team,X+(ball.x<X?-1:1)*w,ball.z);return}
 possess(q.tiny?i:i+4);msg('Abstoß',840);return}
if(Math.abs(ball.x-X)>w){if(!q.tiny)return restart9('EINWURF',lastOwner<5?1:0,ball.x,ball.z);let i=best(lastOwner<5?1:0,ball,false);possess(i);return}
if(f.age>.08){for(let i=0;i<10;i++){let p=players[i];if(!inSquad(i)||p.keeper||f.by===i&&f.age<f.total+.24)continue;
if(delta(p,ball)<(f.aim===i?1.6:f.shot?.62:.87)&&ball.y<1.46){possess(i);return}}}
if(f.age>f.total){
 f.vx*=Math.exp(-dt*7);f.vz*=Math.exp(-dt*7);
 if(f.age-f.total>1.7){let i=best(0,ball,false),j=best(1,ball,false);let a=delta(players[i],ball)<delta(players[j],ball)?i:j;if(delta(players[a],ball)<1.6)possess(a)}
}
}
function match(dt){
let q=round;if((isTeam()||leaguePvP())&&!net.host)return guestTeam(dt);if(q.kind==='duel'&&net&&!net.host){guestKick(dt);return}
if(q.ended)return;
 if(q.drill)return practice9(dt);
 if(q.set){deadBall9(dt);fieldView();return}
 if(!q.tiny&&!q.half&&q.clock>=q.secs/2&&!freeze&&!flight){q.half=true;resetField(1);whistle9();msg('HALBZEIT   /   '+q.score.join(' : ')+'   ·   Anstoß '+names9()[1],2150);q.break9=2.28;return fieldView()}
 if(q.break9>0){q.break9-=dt;return fieldView()}
 q.clock+=dt;if(freeze>0){freeze-=dt;if(freeze<=0){if(q.extra||q.clock>=q.secs){if((q.kind==='derby'||isTeam())&&q.score[0]===q.score[1])resetField(q.next);return whistle()}resetField(q.next);players.forEach(p=>p.attempt=0)}fieldView();return}
contest-=dt;
if(q.clock>=q.secs&&!q.added13&&!q.tiny&&!q.drill&&!net){q.added13=true;let n=1+Math.floor(Math.random()*4)+Math.min(2,(q.stats?.[0]?.fouls||0)+(q.stats?.[1]?.fouls||0)>>1);q.secs+=n*q.secs/90;q.extra13=n;msg('Nachspielzeit · +'+n+' Minuten',2200)}
if(q.clock>=q.secs&&!q.extra&&(!flight||flight.age>=flight.total+.16))return whistle();
let [x,z]=vector(),X=q.center.x,Z=q.center.z,l=q.l,w=q.w,atk=owner>=5,near=best(1,ball,false),back=best(0,ball,false);
if(q.foul>0){q.foul-=dt;fieldView();return}if(isTeam())selected=0;
for(let [i,p] of players.entries()){
if(!inSquad(i))continue;
let ox=p.x,oz=p.z;p.cool-=dt;p.slide-=dt;p.dive-=dt;p.shoot-=dt;p.motion=0;if(p.dive<=0)p.attempt=0;
let team=p.team,owns=i===owner,enemy=team?owner>=0&&owner<5:atk;
if(i!==selected)p.stamina=clamp(p.stamina+.06*dt,0,1);if(p.stumble>0){p.stumble-=dt;continue}if(p.keeper){
if(owns&&p.cool<=0){let j=team?7:2;if(bench11(j))j=best(team,ball,false);kick(players[j].x,players[j].z,18,1.22,j)}
else if(!owns&&p.dive<=0)stepTo(p,X+hold((ball.x-X)*.26,2.38),Z+p.dir*(l-1.11),3.7*dt);
p.yaw=p.team?PI:0;continue}
if(!q.tiny&&enemy&&i===near&&team&&!leaguePvP()&&p.slide<=0&&p.cool<=0&&contest<=0&&delta(p,players[owner])<2.6&&rand()<dt*[.38,.74,1.14][save.difficulty]){
 let a=ang(p,players[owner])+(rand()-.5)*.49;beginSlide(p,[Math.sin(a),-Math.cos(a)])}
 if(p.slide>0){sliding(p,dt);if(q.set)break}
else if(leaguePvP()&&i===net.away){awayTick(p,dt)}
else if(isTeam()&&i===1){remoteTeam(p,dt)}
else if(i===selected){run9(p,[x,z],dt)}

else if(q.kind==='duel'&&i===5){remoteStep(p,dt)}
else if(owns&&!team){
 if(isTeam()&&p.cool<=0){let j=delta(players[0],p)<delta(players[1],p)?0:1;sendPass({x:players[j].x,z:players[j].z,i:j})}
 else if(!isTeam()){if(p.cool<=0&&owner!==selected)sendPass({x:players[selected].x,z:players[selected].z,i:selected})}
}
else if(owns){
let r=Z+l-p.z;if(r<7.1&&p.cool<=0){kick(X+(rand()-.5)*8.32,Z+l,18+rand()*7,1.22,-1,true)}
else {stepTo(p,X+Math.sin(t*.92)*3,Z+l,dt*[3.45,4.76,5.93][save.difficulty]);
if(!q.tiny&&p.cool<=0&&r>11&&delta(p,players[selected])<3.6&&rand()<dt*2.15){let open=-Infinity,j=-1;
 for(let n=5;n<9;n++)if(i!==n){
 let v=players[n],dx=v.x-p.x,dz=v.z-p.z,space=8,lane=4,dd=dx*dx+dz*dz;
 for(let b of players.slice(0,4)){
 let u=clamp(((b.x-p.x)*dx+(b.z-p.z)*dz)/(dd||1),.1,1);
 space=Math.min(space,delta(v,b));lane=Math.min(lane,dist(b.x,b.z,p.x+dx*u,p.z+dz*u))}
 let rating=space+lane*1.52+dz*.31-.08*Math.sqrt(dd);
 if(rating>open){open=rating;j=n}}
 if(open>1.3){let v=players[j];kick(v.x+hold((v.vx9||0)*.33,1.2),v.z+hold((v.vz9||0)*.33,1.2),16,.47,j)}}}
}else if(team&&enemy&&contest>1.16&&delta(p,ball)<6){p.yaw=ang(p,ball)}
else if((team&&i===near&&enemy)||(!team&&enemy&&i!==selected&&delta(p,ball)<5)||flight?.aim===i||flight&&flight.age>flight.total&&i===(team?near:back)){
stepTo(p,ball.x,ball.z,dt*(team?[3.93,5.13,6.21][save.difficulty]:5.85))}
else{
let up=team?atk:owner>=0&&!atk;let goalZ=Z+p.base[1]+(ball.z-Z)*.49-(up?l*.45:0)*p.dir;
stepTo(p,X+p.base[0]+(ball.x-X)*.28,clamp(goalZ,Z-l+3,Z+l-3),dt*4.85)}
if(q.kind==='league'||leaguePvP()){let boost=leaguePvP()?net.plan.clubs[team].power:team?power11():strength();let f=clamp(1+(boost-62)*.005,.94,1.18);p.x=ox+(p.x-ox)*f;p.z=oz+(p.z-oz)*f}p.x=clamp(p.x,X-w+.51,X+w-.51);p.z=clamp(p.z,Z-l+.71,Z+l-.71);
p.vx9=(p.x-ox)/dt;p.vz9=(p.z-oz)/dt;
 }
if(!q.tiny&&!q.set)spacing11();
if(!q.set)stepBall(dt);fieldView()}
function whistle(){
let q=round;if((q.kind==='derby'||isTeam())&&q.score[0]===q.score[1]){q.extra=true;msg('Unentschieden · Das nächste Tor entscheidet',4000);return}
q.ended=true;if(!q.tiny)whistle9(true);if(q.kind==='league')return seasonResult(q.score[0],q.score[1],rivals[saison().played],false);if(leaguePvP()){net.plan.scores=q.score.slice();return finishJob(q.score[0]===q.score[1]?-1:q.score[0]>q.score[1]?0:1)}if(isTeam())return finishJob(q.score[0]>q.score[1]?2:-1);if(q.tiny)return endStreet();save.goals+=q.goals;let win=q.score[0]>q.score[1],pay=90+q.goals*30+(win?120:0);grant(pay,110+q.goals*10,win?'Heimsieg':'');sound(1850,.35);

if(q.kind==='derby'){save.branch=win?'win':'loss';persist()}
let id=q.kind==='home'?'2':win?'5a':'5b';save.chapter=id;save.step=0;persist();
tip('Abpfiff · '+q.score.join(' : '),q.kind==='home'?'In der Kabine vibriert dein Handy. Mert hat siebenmal angerufen.':win?'Der Coach jubelt. Auf deinem Handy kommt eine Nachricht von Kaan an. „Lauf.“':'Das Stadion schweigt. Kaan schickt dir einen Standort und einen Countdown.',btn('Weiter →',()=>start(id),'main'),'+'+pay+' € · '+(110+q.goals*10)+' XP')}
function fieldView(){
let q=round,{x:X,z:Z}=q.center;
if(!q.drill&&!q.tiny)referee9();
 for(let [i,p] of players.entries())if(inSquad(i)&&!(eyes11()&&i===myIndex())&&(!q.drill||i===0||q.drill.stage===1&&i<4)){let sliding=p.slide>0,dive=p.dive>0?Math.sin(PI*p.dive/.61):0;
pose(p,p.x,p.z,p.yaw,dive?5:p.shoot>0?4:p.motion?2:0,dive*.63,dive*.97*(p.diveDir||1)*(p.guess||1));if(!sliding){p.body.position.y=0;p.body.rotation.z=0;p.body.rotation.x=p.stumble>0?1.08*Math.sin(p.stumble/.76*PI):0}}
let p=players[myIndex()];disc.visible=ballMesh.visible=true;disc.position.set(p.x,.075,p.z);ballMesh.position.set(ball.x,ball.y,ball.z);ballMesh.rotation.x-=.068;let x=X+hold(((p.x+ball.x)*.5-X)*.81,q.w*.67),z=Z+hold((p.z+ball.z)*.5-Z,q.l-2);
let offset=q.tiny?9.9:q.drill?.stage===2?7.8:12.7;
let spread=clamp(delta(p,ball)*.35,0,9);z+=spread*.48;
if(q.camX==null){q.camX=x;q.camZ=z}
let alpha=1-Math.exp(-Math.max(.01,frameDt)*10);x=q.camX=mix(q.camX,x,alpha);z=q.camZ=mix(q.camZ,z,alpha);

if(eyes11()){look(p.x,1.63,p.z,home.x,.95,home.z-p.dir*23,65);disc.visible=false;return}
let shot=q.drill?.stage===2||q.set?.type==='STRAFSTOSS'&&!q.set.side;
 look(x,(q.tiny?8.6:shot?4.7:11.8)+spread,z+(shot?7.8:offset),x,.5,z-(shot?6:3.5),shot?48:54)
}

