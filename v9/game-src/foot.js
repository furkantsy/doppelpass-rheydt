let players=[],selected=0,owner=-1,lastOwner=0,flight=null,contest=0,ballMesh,disc,freeze=0,friendSlot=5;
const hold=(a,b)=>clamp(a,-b,b);
function initPitch(){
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
function startField(kind){if(!net&&['league','home','derby'].includes(kind))return startPro(kind);stripeAway(-1);
teamColors(isTeam()?net.plan.colors:save.colors||0);mode='field';P.drive=null;objective=null;P.zoom=false;let tiny=['street','duel'].includes(kind);
round={kind,tiny,center:tiny?street:home,w:tiny?9:15,l:tiny?14:23,secs:kind==='versusLeague'?90:kind==='street'?55:kind==='duel'?90:180,clock:0,score:[0,0],ended:false,extra:false,skill:0,goals:0};resetField(0);fieldView()}
function inSquad(i){return !round.tiny||i%5===0}
function resetField(side){if(leaguePvP())net.away=5;let {center,w,l}=round;players.forEach((p,i)=>{
let dir=i<5?1:-1,[x,z]=[[0,.115],[-.65,.32],[.56,.54],[.06,.7],[0,.939]][i%5];Object.assign(p,{x:center.x+x*w*dir,z:center.z+z*l*dir,yaw:i<5?0:PI,dir,motion:0,attempt:0,slide:0,dive:0,cool:0,shoot:0,base:[x*w*dir,z*l*dir]})});round.lock=false;owner=side*5;lastOwner=owner;selected=0;flight=null;contest=side===0?2.36:1.04;ball={...center,y:.273};freeze=0}
function best(team,loc,keeper=true){let a=-1,d=1e6;players.forEach((p,i)=>{if(!inSquad(i)||p.team!==team||(!keeper&&p.keeper))return;let k=delta(p,loc);if(k<d){d=k;a=i}});return a}
function possess(i,delay=.53){owner=lastOwner=i;if(leaguePvP()&&i>=5&&i<=8)net.away=i;flight=null;contest=delay;ball.y=.273;if(i<4&&!isTeam()&&!round.lock)selected=i;players[i].cool=.35}
function kick(x,z,spd,height,aim=-1,shot=false){
let p=players[owner];if(!p)return;let r=ang(ball,{x,z});p.yaw=r;p.shoot=.34;flight={vx:Math.sin(r)*spd,vz:-Math.cos(r)*spd,age:0,total:Math.max(.15,Math.hypot(x-ball.x,z-ball.z)/spd),height,aim,shot,by:owner};lastOwner=owner;owner=-1;sound(114,.135,'triangle',.24);sound(130,.087,'noise',.095)}
function stepTo(p,x,z,d){let dx=x-p.x,dz=z-p.z,length=xy(dx,dz);if(length<.1){p.motion=0;return}p.yaw=Math.atan2(dx,-dz);let s=Math.min(d,length)/length;p.x+=dx*s;p.z+=dz*s;p.motion=1}
function goal(side){round.score[side]++;freeze=2.15;round.next=1-side;msg(side?'Gegentor':'TOR FÜR '+(isTeam()?net.plan.clubs[0].name:myClub().name).toUpperCase()+'!',1580);sound(side?270:890,.42);effect('pfiff',.7);effect(side?'buh':'jubel',side?.4:.85);effect('netz',.7);if(!side){round.goals++;if(!net){calendar().tally++;persist()}}}
function stepBall(dt){
let q=round,f=flight,X=q.center.x,Z=q.center.z,l=q.l,w=q.w;
if(owner>=0){let a=players[owner];ball.x=a.x+Math.sin(a.yaw)*.52;ball.z=a.z-Math.cos(a.yaw)*.52;ball.y=.267+Math.abs(Math.sin(t*8))*.086;return}
if(!f)return;
f.age+=dt;ball.x+=f.vx*dt;ball.z+=f.vz*dt;ball.y=.265+(f.endY!==undefined?(f.endY-.265)*Math.min(1,f.age/f.total):0)+Math.sin(clamp(f.age/f.total,0,1)*PI)*f.height;
let h=f.vz<0?9:4,g=players[h],dz=Math.abs(ball.z-Z);
if(!q.tiny&&f.shot&&dz>l-5.8&&Math.abs(ball.x-X)<5){if(!g.attempt){g.attempt=1;g.dive=.61;g.diveDir=Math.sign(ball.x-g.x)||1;g.guess=rand()<(h===4?.9:[.24,.39,.61][save.difficulty])?1:-1}
g.x+=g.diveDir*g.guess*dt*(h===4?8.2:6.6);g.x=clamp(g.x,X-3,X+3);
if(Math.abs(ball.z-g.z)<.98&&Math.abs(ball.x-g.x)<(g.guess===1?(h===4?1.96:1.26):.56)&&ball.y<2.38){possess(h);msg('Gehalten',860);return}}
if(dz>=l){
if(Math.abs(ball.x-X)<3.15&&ball.y<2.4){goal(ball.z<Z?0:1);return}
let i=ball.z<Z?5:0;possess(q.tiny?i:i+4);msg('Abstoß',840);return}
if(Math.abs(ball.x-X)>w){let i=best(lastOwner<5?1:0,ball,false);possess(i);return}
if(f.age>.08){for(let i=0;i<10;i++){let p=players[i];if(!inSquad(i)||p.keeper||f.by===i&&f.age<f.total+.24)continue;
if(delta(p,ball)<(f.aim===i?1.6:f.shot?.62:.87)&&ball.y<1.46){possess(i);return}}}
if(f.age>f.total){
 f.vx*=Math.exp(-dt*7);f.vz*=Math.exp(-dt*7);
 if(f.age-f.total>1.7){let i=best(0,ball,false),j=best(1,ball,false);let a=delta(players[i],ball)<delta(players[j],ball)?i:j;if(delta(players[a],ball)<1.6)possess(a)}
}
}
function match(dt){if(round?.pro)return proStep(dt);
let q=round;if((isTeam()||leaguePvP())&&!net.host)return guestTeam(dt);if(q.kind==='duel'&&net&&!net.host){guestKick(dt);return}
if(q.ended)return;
q.clock+=dt;if(freeze>0){freeze-=dt;if(freeze<=0){if(q.extra||q.clock>=q.secs){if((q.kind==='derby'||isTeam())&&q.score[0]===q.score[1])resetField(q.next);return whistle()}resetField(q.next);players.forEach(p=>p.attempt=0)}fieldView();return}
contest-=dt;
if(q.clock>=q.secs&&!q.extra&&(!flight||flight.age>=flight.total+.16))return whistle();
let [x,z]=vector(),X=q.center.x,Z=q.center.z,l=q.l,w=q.w,atk=owner>=5,near=best(1,ball,false),back=best(0,ball,false);
if(q.foul>0){q.foul-=dt;fieldView();return}if(isTeam())selected=0;
for(let [i,p] of players.entries()){
if(!inSquad(i))continue;
let ox=p.x,oz=p.z;p.cool-=dt;p.slide-=dt;p.dive-=dt;p.shoot-=dt;p.motion=0;if(p.dive<=0)p.attempt=0;
let team=p.team,owns=i===owner,enemy=team?owner>=0&&owner<5:atk;
if(p.keeper){
if(owns&&p.cool<=0){let j=team?7:2;kick(players[j].x,players[j].z,18,1.22,j)}
else if(!owns&&p.dive<=0)stepTo(p,X+hold((ball.x-X)*.26,2.38),Z+p.dir*(l-1.11),3.7*dt);
p.yaw=p.team?PI:0;continue}
if(p.slide>0){sliding(p,dt)}
else if(leaguePvP()&&i===net.away){awayTick(p,dt)}
else if(isTeam()&&i===1){remoteTeam(p,dt)}
else if(i===selected){if(xy(x,z)>.06){let v=sprinting()?9.6:6.14;stepTo(p,p.x+x,p.z+z,dt*v);p.motion=sprinting()?2:1}}

else if(q.kind==='duel'&&i===5){remoteStep(p,dt)}
else if(owns&&!team){
 if(isTeam()&&p.cool<=0){let j=delta(players[0],p)<delta(players[1],p)?0:1;sendPass({x:players[j].x,z:players[j].z,i:j})}
 else if(!isTeam()){if(p.cool<=0&&owner!==selected)sendPass({x:players[selected].x,z:players[selected].z,i:selected})}
}
else if(owns){
let r=Z+l-p.z;if(r<7.1&&p.cool<=0){kick(X+(rand()-.5)*8.32,Z+l,18+rand()*7,1.22,-1,true)}
else {stepTo(p,X+Math.sin(t*.92)*3,Z+l,dt*[3.45,4.76,5.93][save.difficulty]);
if(!q.tiny&&p.cool<=0&&r>11&&delta(p,players[selected])<3.6&&rand()<dt*2.15){let j=pick([5,6,7,8].filter(n=>n!==i));kick(players[j].x,players[j].z,16,.47,j)}}
}else if(team&&enemy&&contest>1.16&&delta(p,ball)<6){p.yaw=ang(p,ball)}
else if((team&&i===near&&enemy)||(!team&&enemy&&i!==selected&&delta(p,ball)<5)||flight?.aim===i||flight&&flight.age>flight.total&&i===(team?near:back)){
stepTo(p,ball.x,ball.z,dt*(team?[3.93,5.13,6.21][save.difficulty]:5.85))}
else{
let up=team?atk:owner>=0&&!atk;let goalZ=Z+p.base[1]+(ball.z-Z)*.49-(up?l*.45:0)*p.dir;
stepTo(p,X+p.base[0]+(ball.x-X)*.28,clamp(goalZ,Z-l+3,Z+l-3),dt*4.85)}
if(q.kind==='league'||leaguePvP()){let boost=leaguePvP()?net.plan.clubs[team].power:team?63+saison().level*5:strength();let f=clamp(1+(boost-62)*.005,.94,1.18);p.x=ox+(p.x-ox)*f;p.z=oz+(p.z-oz)*f}p.x=clamp(p.x,X-w+.51,X+w-.51);p.z=clamp(p.z,Z-l+.71,Z+l-.71);
if(enemy&&p.slide<=0&&p.cool<=0&&owner>=0&&contest<=0&&delta(p,players[owner])<(team?1:1.23)&&rand()<dt*(team?1.5:4.7)){possess(i,.82);p.slide=0}
}
stepBall(dt);fieldView()}
function whistle(){
let q=round;if(q?.pro)return proWhistle();if((q.kind==='derby'||isTeam())&&q.score[0]===q.score[1]){q.extra=true;msg('Unentschieden · Das nächste Tor entscheidet',4000);return}
q.ended=true;if(q.kind==='league')return seasonResult(q.score[0],q.score[1],opp().name,false);if(leaguePvP()){net.plan.scores=q.score.slice();return finishJob(q.score[0]===q.score[1]?-1:q.score[0]>q.score[1]?0:1)}if(isTeam())return finishJob(q.score[0]>q.score[1]?2:-1);if(q.tiny)return endStreet();storyEnd(q)}
function storyEnd(q){
save.goals+=q.goals;let win=q.score[0]>q.score[1],pay=90+q.goals*30+(win?120:0);grant(pay,110+q.goals*10,win?'Heimsieg':'');sound(1850,.35);
if(q.kind==='derby'){save.branch=win?'win':'loss';persist()}
let id=q.kind==='home'?'2':win?'5a':'5b';save.chapter=id;save.step=0;persist();
tip('Abpfiff · '+q.score.join(' : '),(q.list?q.list+'<br>':'')+(q.kind==='home'?'In der Kabine vibriert dein Handy. Mert hat siebenmal angerufen.':win?'Der Coach jubelt. Auf deinem Handy kommt eine Nachricht von Kaan an. „Lauf.“':'Das Stadion schweigt. Kaan schickt dir einen Standort und einen Countdown.')+(q.extra||''),btn('Weiter →',()=>start(id),'main'),'+'+pay+' € · '+(110+q.goals*10)+' XP')}
function fieldView(){if(round?.pro)return proView();
let q=round,{x:X,z:Z}=q.center;
for(let [i,p] of players.entries())if(inSquad(i)){let sliding=p.slide>0,dive=p.dive>0?Math.sin(PI*p.dive/.61):0;
pose(p,p.x,p.z,p.yaw,dive?5:p.shoot>0?4:p.motion?2:0,dive*.63,dive*.97*(p.diveDir||1)*(p.guess||1));if(!sliding){p.body.position.y=0;p.body.rotation.x=0}}
let p=players[myIndex()];disc.visible=ballMesh.visible=true;disc.position.set(p.x,.075,p.z);ballMesh.position.set(ball.x,ball.y,ball.z);ballMesh.rotation.x-=.068;let x=X+hold(((p.x+ball.x)*.5-X)*.81,q.w*.67),z=Z+hold((p.z+ball.z)*.5-Z,q.l-2);
let offset=q.tiny?9.9:12.3;
let spread=clamp(delta(p,ball)*.35,0,9);z+=spread*.48;
if(q.camX==null){q.camX=x;q.camZ=z}
let alpha=1-Math.exp(-Math.max(.01,frameDt)*10);x=q.camX=mix(q.camX,x,alpha);z=q.camZ=mix(q.camZ,z,alpha);

look(x,(q.tiny?8.6:11.4)+spread,z+offset,x,.5,z-3.5,54)
}

