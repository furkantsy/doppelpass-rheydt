const skills9=['Ballkontrolle','Passspiel','Abschluss'];
function ability9(){return save.furkan9??=[0,0,0]}
function profile9(){return skills9.map((n,i)=>n+' '+(60+ability9()[i])).join(' · ')}
function pitchNames9(){
 tip('Vereinsname','Aktuell spielst du für '+clubNames[save.club||0]+'. Wähle deinen Verein für alle Spieltage.',
 clubNames.map((name,i)=>btn(name,()=>{save.club=i;persist();clubhouse()},i===(save.club||0)?'main mini':'mini')).join('')+btn('Zurück',clubhouse,'mini'),'Vereinsprofil')
}
function trainingStart9(){
 readyWorld();startField('training');close();trainingRound9(0);msg('Furkan · Dribble mit Ball durch alle fünf Tore',2600)
}
const route9=[[-2,7],[1.8,3],[-1.95,-1],[1.68,-5],[0,-9]];
const corners9=[[-2.2,1.58],[2.18,.66],[-2.1,.64],[2,1.64],[.1,1.71]];
function trainingRound9(stage){
 let a=round.drill={stage,hits:0,turn:0,wait:0,time:[38,39,48][stage],clean:true};
 round.kind='training';round.clock=0;
 resetField(0);
 for(let [i,m] of markers9.entries()){m.visible=stage===0;m.position.set(route9[i][0],0,route9[i][1])}
 target9.visible=stage===2;
 if(stage===1)msg('Passfolge · Spiele den markierten Mitspieler an',2500);
 if(stage===2)msg('Zielschießen · Zieh am Schussknopf oder tippe ins Tor',2600);
 nextRep9()
}
function nextRep9(){
 let a=round.drill;a.wait=0;flight=null;owner=selected=lastOwner=0;
 for(let p of players){p.motion=0;p.shoot=p.slide=p.dive=0;p.x=home.x+55;p.z=home.z}
 function set(i,x,z){Object.assign(players[i],{x:home.x+x,z:home.z+z,yaw:i?PI:0})}
 if(a.stage===0)set(0,0,11);
 if(a.stage===1){
 set(0,0,4);set(1,-6,-2);set(2,5,-4);set(3,0,-6.8);a.target=[1,2,3,2,1][a.turn]}
 if(a.stage===2){
 set(0,[-1.5,2,-3,3,0][a.turn],-12-a.turn%2*2);
 let [x,y]=corners9[a.turn];target9.position.set(x,y,-22.96)}
 stepBall(0);fieldView()
}
function rep9(good){
 let a=round.drill;if(a.wait)return;
 if(good){a.hits++;sound(820,.13)}else sound(187,.16);
 a.turn++;a.wait=.78;
 msg(good?'Sauber!':'Daneben',620)
}
function endDrill9(){
 let a=round.drill,skill=ability9(),before=skill[a.stage];
 let plus=a.hits===5?2:a.hits>=3?1:0;
 skill[a.stage]=Math.min(30,before+plus);persist();
 let tip9=skills9[a.stage]+'  '+a.hits+'/5   ·   '+(before+60)+' → '+(60+skill[a.stage]);
 if(a.stage<2){trainingRound9(a.stage+1);msg(tip9+'   /   Jetzt '+skills9[a.stage+1],2250);return}
 exitPractice9();msg(tip9+'   /   Einheit beendet',3600)
}
function exitPractice9(){
 mode='road';readyWorld();objective=waiting8?{...stadiumGate}:null;navAt=-1;visit=true;close();showFrame()
}
function practice9(dt){
 let a=round.drill;a.time-=dt;
 if(a.time<=0)return endDrill9();
 if(a.wait){a.wait-=dt;if(a.wait<=0){if(a.turn>=5)return endDrill9();nextRep9()}fieldView();return}
 let p=players[0];p.motion=0;p.shoot-=dt;
 if(a.stage===0){
 run9(p,vector(),dt);p.x=clamp(p.x,home.x-14,home.x+14);p.z=clamp(p.z,home.z-20,home.z+20);stepBall(dt);
 let [x,z]=route9[a.hits];
 if(dist(ball.x,ball.z,home.x+x,home.z+z)<1.31){markers9[a.hits++].visible=false;sound(570,.1);if(a.hits===5)return endDrill9()}
 }else if(a.stage===1){
 for(let i=1;i<=3;i++)players[i].x=home.x+[-1,-6,5,0][i]+Math.sin(t*1.35+i)*1.78;
 if(flight){advance9(dt);if(flight){let hit=players.slice(1,4).find(q=>delta(q,ball)<1.28);
 if(hit||flight.age>=flight.total+.16)rep9(hit?.idx===a.target)}}
 }else if(flight){advance9(dt);
 if(ball.z<=home.z-23||flight.age>1.8){let [x,y]=corners9[a.turn];rep9(dist(ball.x-home.x,ball.y,x,y)<.92)}}
 fieldView()
}
function run9(p,[x,z],dt){
 let v=xy(x,z),fast=sprinting()&&p.stamina>.05;
 let trained=(!net||roaming10())&&p.idx===0?ability9()[0]:0;
 let speed=fast?8.3+trained*.031:5.86+trained*.015;
 p.stamina=clamp(p.stamina+dt*(fast&&v>.25?-.069:.049),0,1);
 let blend=1-Math.exp(-dt*((v<.1?16:9)+trained*.105));
 p.dx=mix(p.dx||0,x*speed,blend);p.dz=mix(p.dz||0,z*speed,blend);
 p.x+=p.dx*dt;p.z+=p.dz*dt;
 if(xy(p.dx,p.dz)>.43){p.yaw=Math.atan2(p.dx,-p.dz);p.motion=fast?2:1}
}
function targetAim9(){
 let p=players[myIndex()],d=aimDrag,drag=d&&xy(d.dx,d.dy)>H*.016;
 let u=drag?d.dx/(H*.145):vector()[0]*.78;
 let h=drag?.62-d.dy/(H*.112):.68;
 return {x:home.x+(eyes11()?p.dir:1)*hold(u,1.14)*3.16,y:clamp(h,.21,2.7),z:home.z-p.dir*23,k:power()}
}
function finish9(a){
 if(owner<0||freeze>0||round.set?.delay>0)return;
 let p=players[owner],z=home.z-p.dir*23,k=clamp(+a.k||.6,.12,1),y=clamp(+a.y||.25,.19,2.76);
 let x=clamp(+a.x||home.x,home.x-3.68,home.x+3.68);
 let skill=(!net||roaming10())&&p.idx===0?ability9()[2]:0;
 // A long hit rises more than a close finish. The chosen point is on the goal plane.
 let wall=round.set?.wall12,distance=dist(x,z,ball.x,ball.z);
 kick(x,z,13+k*17+skill*.12,Math.min(distance*.038,.94)*(1.33-k*.79),-1,true);
 if(flight){if(wall){flight.wall12=wall;flight.height=.3+2.55*k;flight.vz*=.84;flight.vx*=.84;flight.total/=.84}flight.endY=y;round.skill|=2}
}
function advance9(dt){
 let f=flight;if(!f)return;
 if(f.shot&&f.age<f.total&&f.age+dt>=f.total)dt=f.total-f.age;
 f.age+=dt;ball.x+=f.vx*dt;ball.z+=f.vz*dt;
 let u=clamp(f.age/f.total,0,1);
 ball.y=(f.startY??.207)+((f.endY??.207)-(f.startY??.207))*u+4*u*(1-u)*f.height
}
function foul9(p,victim){
 if(round.set||round.tiny||round.drill)return;
 let penalty=Math.abs(victim.x-home.x)<7.5&&(home.z-victim.z)*victim.dir>16.5;
 p.slide=0;p.cool=1.6;p.cards=(p.cards||0)+1;victim.stumble=.76;
 round.stats[p.team].fouls++;
 let red=p.cards>1&&!isTeam()&&players.filter(a=>a.team===p.team&&!a.keeper&&inSquad(a.idx)).length>1;
 if(red){p.cards=0;(round.bins??={})[p.idx]=round.secs+9999;
 if(selected===p.idx)selected=best(0,ball,false);
 if(leaguePvP()&&net.away===p.idx)net.away=best(1,ball,false);
 msg('ROT · Platzverweis bis Abpfiff',2400)}
 restart9(penalty?'STRAFSTOSS':'FREISTOSS',victim.team,victim.x,victim.z,red?'ROT':'GELB',victim.idx)
}
function restart9(type,side,x,z,extra='',who){
 if(round.tiny||round.drill)return;
 aimDrag=null;heldAt=0;let q=round,dir=side?-1:1,pen=type==='STRAFSTOSS',fre=type==='FREISTOSS',goalZ=home.z-dir*23;
 if(pen){x=home.x;z=home.z-dir*17.5}
 x=clamp(x,home.x-14.9,home.x+14.9);z=clamp(z,home.z-22.8,home.z+22.8);
 let i=isTeam()&&!side?0:who??best(side,{x,z},false),p=players[i];
 owner=lastOwner=i;flight=null;contest=1.2;ball={x,z,y:.207};selected=side?selected:i;if(leaguePvP()&&side)net.away=i;
 q.set={type,side,extra,delay:.91,ready:0,x,z,i};
 let yaw=ang(ball,{x:home.x,z:type==='ECKE'||type==='EINWURF'?home.z:goalZ});
 for(let a of players){
 a.dx=a.dz=a.slide=a.shoot=a.motion=a.dive=a.attempt=0;
 if(a===p){Object.assign(p,{x:x-Math.sin(yaw)*.57,z:z+Math.cos(yaw)*.57,yaw});continue}
 if(a.keeper){a.x=home.x;a.z=home.z+a.dir*22.32;continue}
 if(pen||delta(a,ball)<4.4){a.x=home.x+((a.idx%5)-1.5)*3.4;a.z=home.z-dir*(a.team===side?9:13)}
 }
 if(fre&&Math.abs(z-goalZ)<19){
 let wall=players.filter(a=>inSquad(a.idx)&&a.team!==side&&!a.keeper).sort((a,b)=>delta(a,ball)-delta(b,ball));
 q.set.wall12=wall.slice(0,2).map(p=>p.idx);for(let k=0;k<Math.min(2,wall.length);k++){let a=wall[k];a.x=x+4.4*Math.sin(yaw)+(k-.5)*.81;a.z=z-4.4*Math.cos(yaw);a.yaw=ang(a,ball)}
 }
 if(type==='ECKE'){let a=players.find(a=>a.team===side&&!a.keeper&&a!==p);a.x=home.x+Math.sign(x-home.x)*1.3;a.z=goalZ+dir*4.4}
 whistle9();msg((extra?extra+'  ·  ':'')+type+'  /  '+names9()[side],1540)
}
function deadBall9(dt){
 let q=round,a=q.set,p=players[a.i];a.delay-=dt;
 for(let m of players)m.stumble=Math.max(0,(m.stumble||0)-dt);
 if(a.delay>0)return;
 a.ready+=dt;
 if(a.side&&leaguePvP()){let cmd=net.peer?.cmd;if(cmd&&cmd.s>net.seen&&['target','pass','aim'].includes(cmd.kind))awayTick(p,0);return}
 if(!a.side||a.ready<.98)return;
 if(a.type==='STRAFSTOSS'||a.type==='FREISTOSS'&&delta(p,pt(home.x,home.z+23))<17){
 finish9({x:home.x+(rand()-.5)*6.06,y:.35+rand()*1.7,k:.58+rand()*.31})
 }else{
 let j=players.filter(o=>o.team===1&&o!==p&&!o.keeper).sort((u,v)=>delta(u,ball)-delta(v,ball))[0];kick(j.x,j.z,14,.32,j.idx)
 }}
function referee9(){
 let a=round.set;
 if(!a){
 let x=clamp(ball.x-home.x+(ball.x>home.x?-4.1:4.1),-13,13),z=hold(ball.z-home.z+3.42,19);
 stepTo(ref9,home.x+x,home.z+z,Math.min(.2,frameDt*5.82))
 }else stepTo(ref9,a.x+(a.x>home.x?-2:2),a.z+2,frameDt*6);
 ref9.yaw=ang(ref9,ball);pose(ref9,ref9.x,ref9.z,ref9.yaw,ref9.motion?2:0)
}
function gesture9(){
 if(mode!=='field'||round.tiny||round.drill||!round.set)return;
 let right=ref9.body.getObjectByName('ArmR');right.rotation.x=round.set.extra==='GELB'?-2.96:-1.55
}
function stats9(){return {shots:0,passes:0,fouls:0,saves:0}}
function pitchHud9(L){
 let q=round,p=players[myIndex()],C=W*.5;
 if(q.drill){
 let a=q.drill;rect(3*L,3*L,74*L,12*L,'#081c20ee');
 txt(skills9[a.stage].toUpperCase()+'   '+a.hits+'/5    ·    '+Math.ceil(a.time)+' s',40*L,9*L,5*L,lime);
 let label=['Mit Ball durch die Tore','Pass zum markierten Spieler','Triff den gelben Ring'][a.stage];
 txt(label,C,H-L*7,4.2*L);
 if(a.stage===1){let u=players[a.target],[x,y]=project(u.x,2.18,u.z);arrow(x,y,2*L,PI,'#ffde53')}
 }else{
 let [a,b]=names9(),u=3*L,v=3*L;
 rect(u,v,68*L,9.3*L,'#0b2028ec');rect(u,v,.85*L,9.3*L,lime);
 let abbrev=n=>n.slice(0,3).toUpperCase();
 txt(abbrev(a),u+8*L,v+4.8*L,4.9*L);rect(u+15*L,v,18*L,9.3*L,lime);txt(q.score.join('  :  '),u+24*L,v+4.8*L,5.4*L,'#142d27');
 txt(abbrev(b),u+40*L,v+4.8*L,4.9*L);
 txt(q.extra?'GG':q.tiny?Math.ceil(q.secs-q.clock)+' s':Math.min(90,Math.floor(q.clock/q.secs*90))+'′',u+57*L,v+4.8*L,4.7*L,lime);
 if(!q.tiny){
 txt(a+'  ·  '+b,u+1*L,v+12.9*L,3.35*L,'#ffffff','left');
 if(q.set){txt(q.set.type+'   /   '+(q.set.delay>0?'PFIFF ABWARTEN':q.set.i===myIndex()?'ZIEHEN & LOSLASSEN':names9()[q.set.side]),C,24*L,4.35*L,'#ffdf84')}
 if(['GELB','ROT'].includes(q.set?.extra)){let [x,y]=project(ref9.x,2.44,ref9.z);rect(x,y,2.5*L,4*L,q.set.extra==='ROT'?'#f33':'#ffce21')}
 for(let a of players)if(a.cards&&inSquad(a.idx)){let [x,y,w]=project(a.x,2.25,a.z);if(w>0&&w<1)rect(x+2*L,y,1.35*L,2.1*L,'#ffdb23')}
 let name=p.team?'GAST':q.sub12?.[p.idx]||squad()[p.idx];rect(C-19*L,H-9*L,38*L,7.4*L,'#112229dc');
 txt(([12,7,5,8,1][p.idx%5])+'   '+name.toUpperCase(),C,H-5.8*L,L*3.82);
 rect(C-19*L,H-2.2*L,38*L*(p.stamina??1),.7*L,lime)
 }}
 if(aimDrag?.id!=='shoot'||owner!==myIndex()||q.tiny)return;
 let a=targetAim9(),w=L*33,h=L*12.6,x=C-w/2,y=5*L;
 rect(x-1.6*L,y-1.6*L,w+3.2*L,h+3*L,'#081822c9');
 for(let i=0;i<9;i++)rect(x+w*i/8,y,.23*L,h,'#ffffff55');
 for(let i=0;i<4;i++)rect(x,y+h*i/3,w,.26*L,'#ffffff55');
 rect(x,y,w,L*.6,'#fff');for(let s of [0,1])rect(x+s*w,y,L*.52,h,'#fff');
 let u=x+w*(.5+(a.x-home.x)/6.4),v=y+h*(1-a.y/2.44);
 dot(u,v,1.53*L,'#0d1d19');dot(u,v,1.09*L,lime);
 let [xx,yy,zz]=project(a.x,a.y,a.z);if(zz>0&&zz<1){dot(xx,yy,1.1*L,'#101917');dot(xx,yy,.74*L,lime)}
}

