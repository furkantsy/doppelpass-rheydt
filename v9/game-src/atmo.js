const loops={},clips={},paths=[],weatherNames=['Wechselhaft','Klar','Regen'],drops=Array.from({length:390},()=>[Math.random(),Math.random(),Math.random()]);
let mixOut,wet=.45,windLevel=0,lastZone,weatherClock=0,shake=0;
function startMix(){
 if(mixOut||!ac)return;
 mixOut=ac.createGain();mixOut.gain.value=0;mixOut.connect(ac.destination);
 for(let id of ['motor','tropfen','wind','brake','roll','schlag','birds','siren','door','crash','step','stadion','gesang','jubel','oh','buh','applaus','pfiff','abpfiff','kick','netz','pfosten']){
 fetch('/ton/'+id+'.wav').then(r=>r.arrayBuffer()).then(buf=>ac.decodeAudioData(buf)).then(buffer=>{
 clips[id]=buffer;if(['step','crash','door','schlag','jubel','oh','buh','applaus','pfiff','abpfiff','kick','netz','pfosten'].includes(id))return;
 let src=ac.createBufferSource(),g=ac.createGain(),pan=ac.createStereoPanner?.();
 g.gain.value=0;src.buffer=buffer;src.loop=true;src.connect(g);if(pan)g.connect(pan).connect(mixOut);else g.connect(mixOut);src.start();loops[id]={src,g,pan}
 }).catch(()=>{})}
}
function effect(id,vol=1,rate=1){
 if(!ac||!save.sound)return;
 if(!clips[id])return sound(100,.16,'noise',vol*.11);
 let src=ac.createBufferSource(),g=ac.createGain();src.buffer=clips[id];src.playbackRate.value=rate;g.gain.value=vol;src.connect(g).connect(mixOut);src.start()
}
function collideSound(s){shake=clamp(s*.007,.023,.18);effect('crash',clamp(.24+s*.036,.28,1),1.2-Math.min(.45,s*.023))}
function channel(id,v,rate=1,side=0){
 let q=loops[id];if(!q)return;let a=ac.currentTime;
 q.g.gain.setTargetAtTime(v,a,.13);q.src.playbackRate.setTargetAtTime(rate,a,.07);
 q.pan?.pan.setTargetAtTime(side,a,.15)
}
function mixGate(){if(mixOut)mixOut.gain.setTargetAtTime(!paused&&save.sound&&!document.hidden?.91:0,ac.currentTime,.052)}
document.addEventListener('visibilitychange',mixGate);
function ambience(dt){
 weatherClock+=dt;windLevel=.56+.24*Math.sin(t*.85)+.17*Math.sin(t*.32);
 let goal=[clamp(.4-.69*Math.cos(weatherClock/22),0,.87),0,1][save.weather||0];wet=mix(wet,goal,dt*1.6);
 sun.intensity=[2.5,2.88,1.14][tod]*(1-wet*.66);scene.fog.density=([.0079,.009,.012][tod]+wet*.005)*(mode==='field'&&round?.pro?.4:1);
 daylight=[1,.94,.716][tod]*(1-.163*wet);
 for(let m of Object.values(mats))if(m.map===tex.road){m.roughness=.85-.59*wet;m.color.setScalar(.78-wet*.35)}
 if(shake>0&&mode==='road'){cam.position.y+=Math.sin(t*82)*shake;cam.position.x+=Math.cos(t*112)*shake*.63;shake=Math.max(0,shake-dt*.42)}
 mixGate();if(!mixOut)return;
 let road=mode==='road',car=road&&P.drive,v=car?Math.abs(car.speed):0,closed=car&&(car!==cars[0]||hardTop.visible),open=closed?.34:1,walk=road?people.filter(p=>!p.fall).sort((a,b)=>delta(a,P)-delta(b,P))[0]:null;
 let by=walk?clamp(1-delta(walk,P)/13,0,1):0,dir=a=>a?Math.sin(ang(P,a)-P.yaw-(car?cameraOrbit:0)):0;
 let policeCar=road?cars.find(a=>a.on&&a.chasing&&a.tag==='police'):null,trafficVol=0;
 if(road)for(let a of cars)if(a.on&&a.moving&&a!==car)trafficVol=Math.max(trafficVol,clamp(1-delta(P,a)/24,0,1));
 let rev=v<10?v:5+(v-10)%8;
 channel('motor',car?.22+v*.009:trafficVol*.135,car?.67+rev*.156:1.26);
 channel('roll',v*(.008+wet*.007)+trafficVol*.08,.77+v*.029);
 channel('brake',car&&v>4&&(down.drift||down.back&&car.speed>0)?.24:0,.89+v*.013);
 channel('siren',policeCar?clamp(1-delta(P,policeCar)/87,0,1)*.32:0,1,dir(policeCar));
 channel('wind',(.013+windLevel*.025+v*.006)*open,.86+.22*windLevel);
 channel('tropfen',save.dryAudio?0:wet*.185*(closed?.37:1),.95+.069*windLevel);
 if(road&&!paused)greet(walk);
 // V9 · Stadionklang: Grundrauschen der Zuschauer, Gesänge der Heimkurve
 let fieldM=mode==='field',proM=fieldM&&round?.pro&&!round.drill,crowdN=proM?round.crowd:fieldM&&!round?.drill?500:0,fill=clamp(crowdN/4000,.12,1),ex=round?.excite??.3;
 channel('stadion',crowdN?(.05+.22*fill)*(.65+ex*.95):0,.97+ex*.06);
 channel('gesang',proM&&round.chant>0&&!round.ended?.05+.22*fill:0,1);
 channel('birds',0,1)
}
function drawRain(){
 if(wet<.04)return;
 c.save();c.fillStyle='rgba(53,76,98,'+wet*.115+')';c.fillRect(0,0,W,H);
 let drift=(windLevel-.27)*Math.cos(cam.rotation.y)*.45;
 for(let j=0;j<3;j++){
 c.beginPath();c.strokeStyle='rgba(223,239,250,'+(.105+j*.055)+')';c.lineWidth=(.48+j*.27)*H/500;
 for(let i=j;i<drops.length*wet;i+=3){let [u,v,f]=drops[i],r=t*(1.34+f*.67+j*.24)+v,x=(u+r*drift+.11*Math.floor(r)+100)%1*W,y=(r%1)*H,d=H*(.008+.017*f+.009*j);c.moveTo(x,y);c.lineTo(x+d*drift*W/H,y+d)}
 c.stroke()}c.restore()
}
function trackPath(a,b,w,kind){
 let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<6||kind==='motorway')return;
 for(let sign of w<4||kind==='pedestrian'?[0]:[-1,1]){
 let f=sign*(w/2+.92)/l;
 paths.push({x:a[0]-dz*f,z:a[1]+dx*f,dx:dx/l,dz:dz/l,l})}
}
function populate(){
 if(inHub()||lastZone&&delta(P,lastZone)<16)return;let first=!lastZone;lastZone=pt(P.x,P.z);
 let options=[];
 for(let a of paths){let q=clamp((P.x-a.x)*a.dx+(P.z-a.z)*a.dz,1,a.l-1);
 if(dist(a.x+q*a.dx,a.z+q*a.dz,P.x,P.z)>105)continue;
 for(let d=Math.max(1,q-97);d<a.l-1&&d<q+97;d+=12){
 let x=a.x+a.dx*d,z=a.z+a.dz*d,r=dist(P.x,P.z,x,z);
 if(r>(first?6:70)&&r<101&&!onLane(x,z,.53)&&!blocked(x,z,.35)&&!overlaps({x,z},.46))options.push({x,z,r,a,d})}}
 options.sort((a,b)=>a.r-b.r);
 for(let p of people){
 if(p.ko||p.hostile||p.flee>t||p.fall>0||delta(p,P)<81)continue;
 let next=options.find(q=>people.every(o=>delta(o,q)>10));if(!next)break;
 Object.assign(p,{x:next.x,z:next.z,lane:next.a,along:next.d,baseZ:next.z,cross:null,dv:Math.random()<.5?1:-1})
 }}
function pathWalk(p,speed,dt){
 let a=p.lane,d=p.along+p.dv*speed*dt,x=a.x+a.dx*d,z=a.z+a.dz*d;
 if(d<.38||d>a.l-.38||onLane(x,z,.4)||blocked(x,z,.27)||overlaps({x,z},.34))p.dv*=-1;
 else{p.x=x;p.z=z;p.along=d}
 p.face=Math.atan2(a.dx*p.dv,-a.dz*p.dv)
}

