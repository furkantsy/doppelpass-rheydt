function txt(text,x,y,size,color='#fff',align='center'){
c.font='400 '+size+'px dp,Arial';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.shadowColor='#08151d';c.shadowBlur=4;c.fillText(text,x,y);c.shadowBlur=0}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
function segment(x,y,u,v,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function project(x,y,z){let a=V(x,y,z).project(cam);return [(a.x+1)*W/2,(1-a.y)*H/2,a.z]}
function arrow(x,y,r,angle,col){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.74,r);c.lineTo(0,r*.54);c.lineTo(-r*.74,r);c.fill();c.restore()}
const lime='#cafa63';
function paint(){refreshKeys();
c.clearRect(0,0,W,H);if(transfer)return transportHud(H/100);if(inside)return insideHud(H/100);drawRain();let L=H/100,C=W/2,B=H/2;
$('shade').style.background=damageBlink>0?'radial-gradient(transparent 35%,rgba(244,24,7,'+damageBlink*1.35+'))':'';
if(inHub())hubHud(L);if(mode==='field'&&round?.pro)return proHud(L);if(mode==='field'){
let q=round,idx=myIndex(),p=players[idx],[x,y]=project(p.x,2.38,p.z);
arrow(x,y,L*1.47,PI,idx===5?'#ff8b67':lime);rect(L*4,L*4,L*63,L*10,'#071b19e8');rect(L*4,L*4,L*.83,L*10,lime);
let time=Math.min(90,Math.floor(q.clock/q.secs*90));txt(leaguePvP()?(net.plan.clubs[0].short||'HEI')+'   '+q.score.join(' : ')+'   '+(net.plan.clubs[1].short||'GST'):(isTeam()?net.plan.clubs?.[0]?.short||'RHE':myClub().short)+'   '+q.score.join('  :  ')+'   '+(q.kind==='derby'?'GLN':q.kind==='league'?opp().short:'VFB'),L*26,L*9,5.4*L);
txt(q.extra?'GG':q.tiny?Math.ceil(q.secs-q.clock)+' S':time+'′',L*55,L*9,4.6*L,lime);
if(owner>=0&&owner<5&&q.kind==='home'&&q.clock<14)txt('BALLBESITZ',C,H-5*L,3.8*L,lime);
aimHud(L);if(heldAt){rect(C-17*L,H-13*L,34*L,L*2,'#0a1a1b');rect(C-17*L,H-13*L,34*L*clamp((t-heldAt)/.98,.05,1),2*L,lime)}
let [bx,by,bz]=project(ball.x,ball.y,ball.z);if(bz>1||bx<0||bx>W||by<0||by>H)arrow(clamp(bx,6*L,W-6*L),clamp(by,8*L,H-8*L),2*L,ang(p,ball),whiteCSS);return}
if(mode==='road'){
radar(L);nearHud(L);worldHud(L);combatRoadHud(L);
if(net?.peer?.van){let v=net.peer;txt('TRANSPORT  ·  '+Math.round(delta(P,v.p))+' M  /  '+Math.ceil(v.van.hp)+' %',C,H*.21,4.6*L,lime);arrow(C,H*.28,L*2.15,wrap(ang(P,v.p)-P.yaw),lime)}else if(objective){
let a=wrap(ang(P,routeMarker())-P.yaw),x=C+hold(a,.98)*W*.24;
rect(C-31*L,L*4,62*L,L*9,'#061416dd');txt(objective.label.toUpperCase()+'  ·  '+Math.round(delta(P,objective))+' M',C,L*8.6,4.4*L,lime);arrow(x,17*L,1.89*L,a,'#ffd453')}
if(Math.min(P.x-townLimits[0],P.z-townLimits[1],townLimits[2]-P.x,townLimits[3]-P.z)<12)txt('GEBIETSGRENZE · BITTE WENDEN',C,H*.66,4.3*L,'#ffb459');if(footJob)txt(Math.ceil(footTime)+' S   /   '+footJob.money+' €',C,22*L,L*4.3,'#ffcb71');if(stageTime>0)txt(Math.ceil(stageTime)+' S',C,22*L,L*5,'#ffbd50');if(alert)txt('★'.repeat(alert),W-L*20,L*18,L*4.77,'#ffc347');
txt(P.drive?Math.round(Math.abs(P.drive.speed)*3.6)+' KM/H    /    '+Math.ceil(P.drive.hp)+' %'+(P.drive===cars[0]?'  ·  MÉGANE CC':''):'FURKAN 12    /    '+Math.ceil(P.hp)+' LP',C,H-7*L,L*4.36);
return}
if(mode==='pen')return penHUD(L);if(mode!=='fight')return;
let rem=foes.filter(a=>a.hp>0).length;
rect(4*L,4*L,57*L,10*L,'#041318cc');txt(isPvP()?'DUELL    '+net.plan.scores[mine()]+' : '+net.plan.scores[1-mine()]+'    /    5':(side?'WELLE '+side.wave:save.chapter==='3'?'GÜTERBAHNHOF':'SCHLOSS')+'    /    '+rem+' ZIELE',32.5*L,9*L,L*4.6,lime);
if(net&&!isPvP()){txt('TEAM   + '+Math.ceil(net.peer?.p?.hp||0),W-39*L,8.6*L,L*3.8,'#79ffdf')}
let labels=[];for(let a of foes)if(a.hp>0){
let [x,y,z]=project(a.x,2.19,a.z),visible=clear(P,a,P.duck?.83:1.55,1.54);
if(z>0&&z<1&&(visible||scan>0)){for(let j=0;j<5&&labels.some(([u,v])=>Math.abs(u-x)<21*L&&Math.abs(v-y)<4.8*L);j++)y-=5*L;
labels.push([x,y]);txt(isPvP()?'RIVALE':roles[a.kind].toUpperCase(),x,y-1.6*L,2.68*L,a.armor>0?'#84c0ff':'#fff');rect(x-L*4,y+L*.44,L*8,L*.78,'#1c181b');rect(x-L*4,y+L*.44,L*8*clamp(a.hp/(a.kind===4?225:82),0,1),.78*L,'#fb643f')}
if(a.laser&&visible){let [u,v]=project(a.x,1.43,a.z);if(z<1&&z>0)segment(u,v,C,B,'#ff331cba',1.31);dot(C,B,1.37*L,'#ff000071');dot(C,B,.64*L,'red')}
if(!isPvP()&&(scan>0||rem<=2)&&Math.abs(wrap(ang(P,a)-P.yaw))>1.02){let b=wrap(ang(P,a)-P.yaw);arrow(C+Math.sin(b)*L*18,B-Math.cos(b)*L*18,1.23*L,b,'#ffb835')}
}
for(let s of traces){s.age+=frameDt;let [x,y,z]=project(s.x,1.45,s.z);if(z>0&&z<1){let f=clamp(s.age*4,.09,.92);dot(x,y,L*2.7,'#ff912680');dot(x,y,L*1.15,'#ffed86');segment(mix(x,C,f*.64),mix(y,B,f*.64),mix(x,C,f),mix(y,B,f),'#ffd393',2)}}
traces=traces.filter(a=>a.age<.215);
if(t-lastDmg<1.14){let a=wrap(source-P.yaw);c.beginPath();c.arc(C,B,L*17,a-2.03,a-1.11);c.lineWidth=L*1.71;c.strokeStyle='#ff4937';c.stroke()}
for(let i=0;i<4;i++){let b=i*PI/2+(impact>0?PI/4:0),x=Math.sin(b)*L,y=Math.cos(b)*L;segment(C+1.1*x,B+1.1*y,C+3.1*x,B+3.1*y,impact>0?'#ff693b':'#fff',.43*L)}dot(C,B,1.58,'white');
rect(C-29*L,H-11*L,58*L,9*L,'#081622d9');txt('+ '+Math.ceil(P.hp),C-19*L,H-6.7*L,L*5.2,'#71ffe7');txt(P.reload?'NACHLADEN …':weapons[P.gun][0]+'    /    '+P.ammo[P.gun],C+7*L,H-6.7*L,4.67*L);
if(P.dead)txt('WIEDEREINSTIEG  '+Math.ceil(P.respawn),C,B-12*L,5*L);
if(scan>0)txt('DROHNE  '+Math.ceil(scan)+' S',C,9*L,L*3.6,lime)}
const whiteCSS='#ffffff';let lastFrame=0,frameDt=0;
function step(dt){frameDt=dt;t+=dt;elapsed+=dt;for(let a of humans)a.show=false;
if(remotePatrol)remotePatrol.visible=false;
if(inHub()&&!hubTick(dt))return;
if(mode==='field')match(dt);else if(mode==='road')road(dt);else if(mode==='fight')combat(dt);else if(mode==='pen')penaltyStep(dt)}
function tick(now){let dt=clamp((now-lastFrame)/1000,.001,.5);lastFrame=now;
if(!paused&&active){if(mode==='fight')dt=Math.min(.09,dt);let n=Math.ceil(dt/.034);for(let i=0;i<n&&!paused;i++)step(dt/n);frameDt=dt;if(!paused){render(dt);paint()}}requestAnimationFrame(tick)}
async function boot(){
try{
[model,megane]=await Promise.all([new GLTFLoader().loadAsync('/deniz.glb'),new GLTFLoader().loadAsync('/megane.glb'),surfaceMaps(),readTown(),geoLoad(),document.fonts.load('36px dp')]);calendar();resize();skyTime(0);makeCity();buildTown();initPitch();makeCars();fillParking();initCombat();friend=person(0x20b2a1,'',true);menu();requestAnimationFrame(tick)
}catch(e){console.error(e);$('boot').textContent='Startfehler · '+e.message}}
boot();

