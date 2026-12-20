// The positive local longitudinal axis is the bonnet. Vehicle dimensions in metres.
const halfW=1.075,halfL=2.27;
let units=[],custody=0,lastSeen=null,visit=false,spotted=false,remoteBox=null;
function axes(v){let c=Math.cos(v.yaw),s=Math.sin(v.yaw);return [[c,s,halfW],[s,-c,halfL]]}
function boxHit(a,b,pad=.01){
 if(Math.abs(a.x-b.x)>5.5+pad||Math.abs(a.z-b.z)>5.5+pad)return false;
 let A=axes(a),B=b.yaw!=null?axes(b):[[1,0,b.w],[0,1,b.d]],x=b.x-a.x,z=b.z-a.z;
 for(let [i,j] of [...A,...B]){
 let dist=Math.abs(i*x+j*z);
 for(let [u,v,w] of A)dist-=Math.abs(u*i+v*j)*w;
 for(let [u,v,w] of B)dist-=Math.abs(u*i+v*j)*w;
 if(dist>=pad)return false}return true}
function intrusion(v,p,r=.38){
 let x=p.x-v.x,z=p.z-v.z;if(Math.abs(x)>3+r||Math.abs(z)>3+r)return null;
 let c=Math.cos(v.yaw),s=Math.sin(v.yaw),u=c*x+s*z,w=s*x-c*z;
 let du=halfW+r-Math.abs(u),dw=halfL+r-Math.abs(w);
 if(du<=0||dw<=0)return null;
 let k=du<dw?(u<0?-du:du):0,l=du>=dw?(w<0?-dw:dw):0;
 return [c*k+s*l,s*k-c*l]}
function solids(){return remoteBox?[...cars,remoteBox]:cars}
function overlaps(p,r=.38){return solids().some(v=>v.on&&intrusion(v,p,r))}
function walkRoad(p,dx,dz,r=.38){
 let pieces=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
 for(let k=0;k<pieces;k++){
 let x=p.x,z=p.z;move(p,dx/pieces,dz/pieces,r);
 for(let n=0;n<3;n++){let hit=false;
 for(let v of solids()){if(!v.on)continue;let d=intrusion(v,p,r);if(!d)continue;
 hit=true;p.x+=d[0]*1.001;p.z+=d[1]*1.001}
 if(!hit)break}
 if(blocked(p.x,p.z,r)||overlaps(p,r)){p.x=x;p.z=z}
 }
 if(overlaps(p,r)){for(let i=1;i<=26;i++)for(let j=0;j<20;j++){let q=pt(p.x+Math.sin(j*.31416)*.16*i,p.z+Math.cos(j*.31416)*.16*i);if(!blocked(q.x,q.z,r)&&!overlaps(q,r)&&clear(p,q,.6,.6)){Object.assign(p,q);return}}}}
function freeDoor(v,r=.38){
 for(let d of [1.64,1.94,2.4,2.97,3.54])for(let [u,w] of [[1,0],[-1,0],[1,.85],[-1,.85],[1,-.85],[-1,-.85],[0,1.81],[0,-1.81]]){
 let c=Math.cos(v.yaw),s=Math.sin(v.yaw),q=pt(v.x+c*u*d+s*w*d,v.z+s*u*d-c*w*d);
 if(!overlaps(q,r)&&!blocked(q.x,q.z,r)&&clear(v,q,.6,.6))return q}}
function carBarrier(q,v,safe=false){
 if(streetCar(q))return true;
 for(let b of solids())if(b!==v&&b.on&&boxHit(q,b,safe?.34:.015))return b;
 if(safe&&!P.drive&&intrusion(q,P,.68))return true;
 if(safe&&inHub()&&net.remote&&net.peer?.ride==null&&intrusion(q,net.remote,.62))return true;
 return false}
function driveSolid(a,dx,dz,turn){
 let steps=Math.ceil((Math.hypot(dx,dz)+2.5*Math.abs(turn))/.18)||1;
 for(let i=0;i<steps;i++){
 let q={x:a.x+dx/steps,z:a.z+dz/steps,yaw:a.yaw+turn/steps},hit=carBarrier(q,a);
 if(hit){
 if(turn){q.yaw=a.yaw;if(!carBarrier(q,a)){Object.assign(a,q);continue}}
 return hit}
 Object.assign(a,q)}
 return false}
function uniform(p){
 streetWear(p,0x1b2b41,true);
 let head=p.body.getObjectByName('Head'),ch=p.body.getObjectByName('Spine');
 pole(head,0,.196,0,.113,.083,0x192a3c);
 orb(head,0,.165,.099,.098,.012,.075,0x122336);
 for(let s of [-1,1])sign(ch,0,.33,s*.155,.307,.077,'POLIZEI','#182639','#f2f6fc',s>0?0:PI)}
function patrolCar(root){
 for(let s of [-1,1]){
 box(root,s*1.013,.594,0,.024,.319,2.55,0x2451a6);
 box(root,s*1.026,.755,0,.024,.045,2.55,0xe5ed68,'lit');
 sign(root,1.038*s,.585,0,1.6,.223,'POLIZEI','#214994','#ffffff',PI*.5*s);
 box(root,s*.52,1.483,0,.29,.12,.34,0x3057ec,'lit')}
 sign(root,0,.562,2.268,1.03,.185,'POLIZEI','#164a93','#ffffff');
 sign(root,0,.961,-1.51,1.21,.246,'POLIZEI','#214994','#ffffff',PI).rotation.x=.5*PI}
function streetWear(p,col,officer=false){
 let ch=p.body.getObjectByName('Spine'),j=officer?0x243b52:col,jeans=officer?0x1b2736:0x242631;
 shell(ch,[[-.097,.193,.14],[-.045,.202,.152],[.046,.195,.143],[.225,.197,.143],[.389,.237,.148],[.463,.225,.124],[.515,.152,.106]],j,'wall',16);
 if(!officer){
 orb(ch,0,.431,-.079,.208,.113,.128,col,'wall');orb(ch,0,.373,-.127,.163,.125,.095,col,'wall');
 for(let s of [-1,1])beam(ch,[s*.05,.48,.106],[s*.079,.26,.159],.007,0x96948f)}
 for(let i of ['L','R']){
 let arm=p.body.getObjectByName('Arm'+i),el=p.body.getObjectByName('Elbow'+i),k=p.body.getObjectByName('Knee'+i),l=p.body.getObjectByName('Thigh'+i);
 grip(arm,[0,0,0],[0,-.309,0],.099,.068,j,'wall');orb(arm,0,-.003,0,.099,.088,.101,j,'wall');
 grip(el,[0,.018,0],[0,-.255,0],.071,.044,j,'wall');
 shell(l,[[-.443,.081,.081],[-.313,.087,.097],[-.207,.107,.124],[.01,.108,.13]],jeans,'wall');
 shell(k,[[-.376,.064,.073],[-.319,.058,.068],[-.132,.081,.092],[-.046,.082,.08],[.012,.079,.081]],jeans,'wall');
 orb(k,0,-.407,.049,.067,.053,.146,officer?0x1c2023:0xbbb9b0);orb(k,0,-.439,.049,.068,.018,.147,officer?ink:white)}
}
function patrolReset(){custody=0;lastSeen=null;spotted=false;remoteBox=null;
 for(let o of units){resetFighter(o);o.club.visible=true;o.active=false;o.stun=0;o.returning=false;o.route=[];o.cool=0;o.vehicle=null}}
function dispatch(n,tag){
 let list=cars.filter(v=>v.tag===tag&&v!==P.drive&&!v.own&&(!inHub()||net.peer?.ride!==v.i));
 let need=n-list.filter(v=>v.chasing&&v.on).length;
 for(let a of list){if(need<=0||a.chasing&&a.on)continue;
 let best=dispatchHere(a,tag);
 if(!best)continue;
 Object.assign(a,best,{chasing:true,on:true,moving:false,hp:100,speed:0,dx:0,dz:0,repath11:0,delay:tag==='police'?.6:0,catchAt:0,link:null,route:[],cool:0,stuck:0});need--}
 lastSeen=pt(P.x,P.z)}
// Replan a short path around buildings and stationary vehicles when line of sight is blocked.
function routeTo(a,b,r,walking){
 let step=walking?1.15:3,open=[{x:a.x,z:a.z,g:0,f:0}],seen=new Set(),end=null,score=Infinity;
 for(let i=0;i<540&&open.length;i++){
 let j=0;for(let k=1;k<open.length;k++)if(open[k].f<open[j].f)j=k;
 let q=open[j];open[j]=open.at(-1);open.pop();let key=Math.round((q.x-a.x)/step)*1000+Math.round((q.z-a.z)/step);
 if(seen.has(key))continue;seen.add(key);let d=delta(q,b);
 if(d<score){score=d;end=q}if(d<step*1.15)break;
 for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(u||v){
 let x=q.x+step*u,z=q.z+step*v;
 if(seen.has(Math.round((x-a.x)/step)*1000+Math.round((z-a.z)/step)))continue;
 if(blocked(x,z,r)||blocked((q.x+x)/2,(q.z+z)/2,r))continue;
 if(cars.some(c=>c.on&&c!==a&&c!==P.drive&&intrusion(c,{x,z},r)))continue;
 let g=q.g+Math.hypot(u,v)*step;open.push({x,z,g,f:g+1.23*dist(x,z,b.x,b.z),prev:q})}}
 let route=[];while(end?.prev){route.unshift(pt(end.x,end.z));end=end.prev}return route}
function steerTo(a,b,dt,walking){
 a.cool=(a.cool||0)-dt;
 if(a.cool<=0){
 a.cool=walking?.54:.86;
 a.route=routeTo(a,b,walking?.34:1.55,walking)}
 while(a.route?.length&&delta(a,a.route[0])<(walking?.83:1.93))a.route.shift();
 return a.route?.[0]||b}
function dismount(v){
 let o=units.find(q=>!q.active);if(!o||v.link)return;
 let q=freeDoor(v);if(!q)return;
 Object.assign(o,q,{vehicle:v,active:true,returning:false,route:[],cool:0,yaw:ang(q,P)});v.link=o;v.speed=0;
 if(!P.drive)msg('Polizei steigt aus · Lauf oder versteck dich',1750)}
function followCar(v,dt){
 if(v.link?.active)return;let law=v.tag==='police',d=delta(v,P),sees=d<48+alert*7&&clear(v,P);
 if(sees&&law){spotted=true;lastSeen=pt(P.x,P.z)}
 let b=sees||!law?P:lastSeen||P;
 if(law&&d>21){
 let path=v.path11||[];
 while(path.length&&delta(v,path[0])<1.6)path.shift();
 if((!path.length||delta(b,v.goal11||v)>28)&&t>(v.repath11||0)){
 let y=P.drive?.yaw??P.yaw,side=[0,-1,1,-1,1][v.i-10],ahead=alert>=3&&side&&P.drive?clamp(P.drive.speed*(v.i>12?2.45:1.35),-15,52):0;
 let aim=pt(b.x+Math.sin(y)*ahead+side*Math.cos(y)*alert,b.z-Math.cos(y)*ahead+side*Math.sin(y)*alert);
 v.goal11=pt(b.x,b.z);v.repath11=t+2;
 path=v.path11=roadPlan(path[0]||v,aim,true).map(m=>pt(m.x,m.z));
 while(path.length&&delta(v,path[0])<2)path.shift()
 }
 if(path.length){
 let m=path[0],distance=delta(v,m),heading=ang(v,m),diff=wrap(heading-v.yaw);
 v.yaw+=hold(diff,dt*3.25);
 v.speed=clamp(v.speed+dt*9,0,Math.min(14+alert*2.85,Math.sqrt(40*distance)+3));
 let ds=Math.min(distance,v.speed*dt*Math.max(0,Math.cos(diff))),q={x:mix(v.x,m.x,ds/distance),z:mix(v.z,m.z,ds/distance),yaw:v.yaw};
 if(!carBarrier(q,v,true)){Object.assign(v,q);v.stuck=0;return}
 v.stuck+=dt;v.speed=0;if(v.stuck<.55)return;
 if(v.stuck>1.3&&d<60&&!P.drive){dismount(v);return}
 }else if(!P.drive&&d<55){dismount(v);return}
 }else if(law&&sees&&alert>=3&&v.i>10&&d>10){
 let side=v.i%2?1:-1,reach=P.drive?clamp(Math.abs(P.drive.speed)*.88,5,21):6;
 let y=P.yaw+(v.i>=13?0:side*.86),q=pt(P.x+Math.sin(y)*reach,P.z-Math.cos(y)*reach);
 if(!streetBlocked(q.x,q.z,1.9)&&sight(P,q))b=q}
 let stop=law?(!P.drive?9.8:(Math.abs(P.drive.speed)<2?8.3:7.3)+Math.min(5,Math.abs(P.drive.speed)*.26)):(!P.drive?6:5.7);
 let gap=b!==P&&sees?Math.min(d-6,delta(v,b)-1):delta(v,b)-stop;
 if(gap<=.45&&sees||!P.drive&&d<=7.8){
 v.speed=0;if(law&&d<17&&(!P.drive||Math.abs(P.drive.speed)<1.4))dismount(v);return}
 let target=law&&d>25&&sight(v,b)?b:steerTo(v,b,dt,false),yaw=ang(v,target),turn=hold(wrap(yaw-v.yaw),dt*2.35);
 let cap=law?14+alert*2.85:17.2;
 let desired=Math.min(cap,Math.sqrt(Math.max(0,(sees?gap:delta(v,b)-2)*12)))*clamp(1.34-Math.abs(wrap(yaw-v.yaw)),.08,1);
 v.speed+=clamp(desired-v.speed,-dt*18,dt*6.8);
 let moved=false;
 for(let k of [turn,0,-dt*1.85,dt*1.85]){
 let h=v.yaw+k,s=Math.min(dt*v.speed,Math.max(0,sees?gap:20)),q={x:v.x+Math.sin(h)*s,z:v.z-Math.cos(h)*s,yaw:h};
 if((d<stop||law&&!P.drive&&d<9)&&delta(q,P)<d||carBarrier(q,v,true))continue;
 Object.assign(v,q);moved=s>.001;break}
 if(!moved){v.speed=0;v.stuck+=dt;if(v.stuck>.85&&law&&d<40&&(!P.drive||Math.abs(P.drive.speed)<2))dismount(v)}else v.stuck=0}
function pursue(o,dt){if(policeImpact(o,dt))return false;
 let v=o.vehicle,d=delta(o,P),visible=d<34+alert*4&&clear(o,P);
 if(visible){spotted=true;lastSeen=pt(P.x,P.z)}
 let returning=P.drive&&Math.abs(P.drive.speed)>2.5&&d>12&&v?.on&&v.chasing;
 if(!!returning!==o.returning){o.returning=!!returning;o.cool=0}
 let b=returning?v:visible?P:lastSeen||P;
 if(returning&&delta(o,v)<3.05){o.active=false;v.link=null;v.cool=0;return}
 if(!returning&&visible&&alert>=3&&d>3.9&&v&&v.i>10){
 let yaw=P.yaw+(v.i%2?1:-1)*(v.i>=13?.34:1.22),q=pt(P.x+Math.sin(yaw)*3.2,P.z-Math.cos(yaw)*3.2);
 if(!streetBlocked(q.x,q.z,.44)&&sight(P,q))b=q}
 let aim=steerTo(o,b,dt,true);o.yaw=ang(o,aim);
 let speed=(5.18+.55*alert+(alert===5&&d>7?.65:0))*dt,run=delta(o,b)>(returning?2:P.drive?1.85:1.09);
 if(run)walkRoad(o,Math.sin(o.yaw)*speed,-Math.cos(o.yaw)*speed,.32);
 pose(o,o.x,o.z,o.yaw,run?2:0);
 if(!visible||exitGrace>0||returning)return false;if(!lock10())counter8(o,true);if(o.groggy>t)return false;
 if(!P.drive){if(d>1.55)return false;for(let v of cars)if(v.on&&intrusion(v,{x:(P.x+o.x)/2,z:(P.z+o.z)/2},.01))return false;return true}
 return Math.abs(P.drive.speed)<1.3&&!!intrusion(P.drive,o,.86)}
function traffic(dt){
 spotted=false;walkers(dt);
 for(let a of cars){if(!a.on||a===P.drive)continue;
 if(a.moving&&(!inHub()||net.host||!net.peer?.road)){
 trafficRoute(a,dt)}
 if(a.chasing){
 if(a.delay>0){a.delay-=dt;continue}
 if(a.tag==='police'&&!alert){a.chasing=false;continue}
 followCar(a,dt)}}
 if(!P.drive)walkRoad(P,0,0);
 let near=0;for(let o of units)if(o.active&&pursue(o,dt))near++;
 custody=near?custody+dt*(1+.37*(near-1)):Math.max(0,custody-2.6*dt);
 if(custody>=2.6){custody=0;P.arrest=true}
 if(alert){
 if(spotted){police=6+alert*2.8;
 if(alert>=4&&t>(traffic.reinforce11||0)){
 traffic.reinforce11=t+3;
 for(let v of cars)if(v.chasing&&v.tag==='police'&&!v.link&&delta(v,P)>178&&v!==P.drive)v.chasing=v.on=false;
 dispatch(alert,'police')
 }}else police-=dt;
 if(police<=0){alert--;heat=Math.min(heat,[0,.8,2,4.2,6.8][alert]);police=4+alert*1.2;if(!alert){for(let v of cars)if(v.tag==='police'&&v!==P.drive&&!v.own){v.chasing=false;if(delta(v,P)>40)v.on=false;v.link=null}patrolReset();msg('Polizei abgeschüttelt')}}}}

