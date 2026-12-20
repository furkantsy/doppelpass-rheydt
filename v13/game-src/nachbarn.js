let voiceID=0,voicing,voiceAt=0,voiceCache={},queuedLine='',captionUntil=0,caption='',neighbour;
const personName=p=>p?.id13?.name||['Cem','Timo','Ben','Arda','Lukas','Emre','Rami','Jan','Nico','Samir','Mika','Erik','Murat','Ali','Lennart','Luis','Hamza','Chris'][people.indexOf(p)]||'Nachbar';
function silence(){
 ++voiceID;try{voicing?.stop()}catch{}voicing=null;captionUntil=0
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
function lineClip(i){
 return voiceCache[i]??=fetch('/ton/wort'+i+'.wav').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{delete voiceCache[i];return null})
}
async function speak(i,p=null,ambient=false){
 silence();let k=voiceID;
 if(ambient){caption=(p?personName(p)+'  ·  ':'')+worte[i];captionUntil=t+3.1}
 if(!ac||!save.sound)return;
 let b=await lineClip(i);if(!b||k!==voiceID||document.hidden||!save.sound)return;
 let g=ac.createGain(),s=voicing=ac.createBufferSource(),pan=ac.createStereoPanner?.();
 s.buffer=b;s.playbackRate.value=p?[1,.955,1.04,.924,1.075][people.indexOf(p)%5]:1;
 g.gain.value=ambient?.54:.92;
 s.connect(g);
 if(p&&pan&&ambient){pan.pan.value=.55*Math.sin(ang(P,p)-P.yaw);g.connect(pan).connect(ac.destination)}else g.connect(ac.destination);
 s.onended=()=>{if(voicing===s)voicing=null};s.start()
}
function greet(p){
 if(!p||p.ko||p.hostile||P.drive||p.fall>0||p.flee>t||alert||lock10()||inside||!sight(P,p))return;
 if(delta(p,P)<4.4&&P.motion!==2&&!p.laneLocked){
 p.wait=t+5.4;p.laneLocked=true;
 if(t>voiceAt&&!voicing&&!paused){voiceAt=t+14;speak([0,2,1,16,22,18,14,13][people.indexOf(p)%8],p,true)}
 }}
function friendly(range=3.45){
 if(P.drive||inside||mode!=='road'||lock10())return;
 return people.filter(p=>!(p.ko||p.fall>0||p.flee>t)&&delta(P,p)<range&&sight(P,p)).sort((a,b)=>delta(a,P)-delta(b,P))[0]
}
function meet(p,id){
 if(!p)return;
 neighbour=p;p.wait=t+5.3;p.laneLocked=true;P.yaw=ang(P,p);P.pit=.045;
 pose(p,p.x,p.z,ang(p,P),0);let dx=Math.sin(P.yaw),dz=-Math.cos(P.yaw),d=clamp(delta(p,P),1.55,3.8);
 hero.show=false;look(p.x-dx*d,1.55,p.z-dz*d,p.x,1.29,p.z,48);render(0);c.clearRect(0,0,W,H);
 let n=people.indexOf(p);id??=[20,0,1,22,2][n%5];
 let opt=(s,fn)=>btn(s,fn,'mini');
 let out=()=>{speak(7,p);voiceAt=t+12;close()};
 let opts=opt('Neuigkeiten',()=>meet(p,[18,20,13,16,21,15][((p.news=(p.news||0)+1)+n)%6]))+
 opt('Arbeit',()=>{speak(5,p);errands(true)})+opt('Wo ist …?',()=>directions(p))+btn('Bis dann',out,'main mini');
 show('<small class="gold">RHEYDT &nbsp; / &nbsp; '+personName(p)+'</small><p>„'+worte[id]+'“</p><div class="row">'+opts+'</div>','talk');speak(id,p)
}
function directions(p){
 let go=(q,i)=>btn(q.label,()=>{speak(i,p);if(soloWalk()&&!footJob){objective=q;navAt=-1;close();msg('Route · '+q.label)}else{close();msg(worte[i])}},'mini');
 show('<small class="gold">'+personName(p)+'</small><p>Wo willst du hin?</p><div class="row">'+go(homeOf8(),19)+go(shopDoor,4)+go({...pt(cars[0].x,cars[0].z),label:'Mégane'},3)+btn('Zurück',()=>meet(p,2),'main mini')+'</div>','talk')
}
function strikePed(p){fist8(p)}
function walkerState(p,dt){
 if(lock10())return false;if(hostile8(p,dt))return true;
 if(p.flee>t){
 let hit=p.stagger>t,y=p.escape,s=hit?1.73:3.85;
 let x=p.x+Math.sin(y)*s*dt,z=p.z-Math.cos(y)*s*dt;
 if(onLane(x,z,.4)||blocked(x,z,.29)||overlaps({x,z},.31))p.escape+=1.17;
 else{p.x=x;p.z=z}
 p.baseZ=p.z;pose(p,p.x,p.z,hit?y+PI:y,hit?0:2,0,hit?-.21*Math.sin((p.stagger-t)*7):0);return true}
 if(delta(p,P)>7)p.laneLocked=false;
 if(p.wait>t&&!P.drive&&delta(p,P)<5&&!alert){pose(p,p.x,p.z,ang(p,P),0);return true}
 return false
}
function nearHud(L){
 if(inside||P.drive||lock10())return;
 let p=friendly(),door=nearestDoor(15),q=door;
 if(p&&(!q||delta(P,q)>3))q=p;
 if(q){
 let [x,y,z]=project(q.x,q===p?2.16:2.67,q.z);
 if(z>0&&z<1&&x>17*L&&x<W-15*L&&y>5*L&&y<H*.81){
 let name=q===p?personName(p):q.label,s=name.length*1.04+4;
 rect(x-s*L/2,y-2.6*L,s*L,L*5.2,'#0a1a1bdb');txt(name.toUpperCase(),x,y,3.3*L,lime)}}
 if(captionUntil>t)txt(caption,W*.5,H*.75,3.8*L)
}
function neighbourSpawn(){
 let p=people[0];
 let [x,z]=laneSide(371.25,102.8);Object.assign(p,{x,z,baseX:x,baseZ:z,cross:null,lane:null,wait:t+20,laneLocked:false,fall:0,flee:0});
 voiceAt=0
}

