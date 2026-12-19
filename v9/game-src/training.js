// V9 · Training am Grenzlandstadion. Jede Einheit verbessert Furkans Werte und kostet Frische, bringt aber kein Geld.
const drillNames={slalom:'Slalom · Dribbling',schuss:'Torschuss · Schuss',pass:'Passspiel · Passen',sprint:'Sprints · Tempo & Ausdauer'};
function trainingMenu(){
 let f=Math.round(fitness());
 tip('Training','Frische '+f+' %. Jede Einheit kostet Frische. Müde trainierst du weniger wirksam. Zu Hause schlafen füllt sie wieder auf.<br>Furkan · Gesamt '+furkanOVR()+' · '+proSkills.map(([k,n])=>n+' '+save.pro[k]).join(' · '),
 '<div class="sheet">'+btn(drillNames.slalom,()=>{close();startSlalom()},'main')+btn(drillNames.schuss,()=>trainingStart('schuss'))+btn(drillNames.pass,()=>trainingStart('pass'))+btn(drillNames.sprint,()=>trainingStart('sprint'))+btn('Spielerprofil',()=>profileUI(trainingMenu))+btn('Zurück',close)+'</div>','Trainingsplatz · Grenzlandstadion')
}
function tooTired(){if(fitness()<10){msg('Zu müde · Schlaf zu Hause oder warte etwas');return true}return false}
function startSlalom(){if(tooTired())return;training8={i:0,time:24,start:t};msg('Laufe im Slalom durch alle fünf Markierungen!')}
function slalomDone(a){
 let used=t-a.start,points=clamp(18+(24-used)*2.4,12,52);training8=null;
 msg('Slalom in '+used.toFixed(1)+' s · '+improve({dribbling:points,tempo:points*.3}),5200);sound(880,.18)
}
function trainingStart(kind){
 if(tooTired())return;startPro('league',kind);close()
}
function setupDrill(kind){
 let q=round,me=pros[9];q.sel=9;q.state='play';q.excite=0;q.chant=-99;
 for(let p of pros){p.out=true}
 me.out=false;let gz=AZ+HL;
 arenaPeople(0,0x087659,0xb12e27);
 let d={kind,score:0,tries:0,start:t,pause:0,radar:false,log:[]};q.drill=d;
 const place=(p,x,z,yaw)=>Object.assign(p,{x,z,vx:0,vz:0,yaw,out:false,stun:0,slide:0,dive:0});
 const giveBall=()=>{Object.assign(PB,{x:me.x+Math.sin(me.yaw)*.6,y:BR8,z:me.z-Math.cos(me.yaw)*.6,vx:0,vy:0,vz:0,spin:0,flight:null});gain8(me,true);q.state='play'};
 if(kind==='schuss'){
 let k=pros[11];place(k,AX,gz-.4,0);k.st={...k.st,gk:50+save.difficulty*4};
 let spots=[[0,18],[-8,16.5],[8,17],[-13,22],[11,20],[0,25],[-5,12],[6,13]];
 d.total=spots.length;d.lock=true;
 d.next=()=>{if(d.tries>=d.total)return d.end();let [x,dz]=spots[d.tries];d.tries++;place(me,AX+x,gz-dz-.6,PI);place(k,AX,gz-.4,0);giveBall();d.wait=0;d.live=true};
 d.goal=(team,f)=>{if(!d.live)return;d.live=false;let precise=f?.cross&&Math.abs(Math.abs(f.cross.x-AX)-GOALW)<1.25&&(f.cross.y<.7||f.cross.y>1.6);d.score+=precise?11:7;d.log.push(precise?'◆':'●');banner(precise?'TOR · PRÄZISE':'TOR',1);effect('netz',.8);let n=arenaNets.find(n=>n.s===1);if(n)n.bulge=1;d.pause=1.4};
 d.out=()=>{if(!d.live)return;d.live=false;d.log.push('○');banner('DANEBEN',.9);d.pause=1.1};
 d.tick=h=>{if(d.pause>0){d.pause-=h;if(d.pause<=0)d.next();return}
 if(!d.live)return;if(PB.owner===k.idx||PB.owner<0&&PB.flight&&PB.flight.age>.6&&Math.hypot(PB.vx,PB.vz)<.8){d.live=false;d.log.push('✕');banner('GEHALTEN',.9);d.pause=1.2}};
 d.gains=()=>({schuss:6+d.score*1.15,dribbling:2});
 d.next()}
 if(kind==='pass'){
 let mates=[5,6,7,8].map(i=>pros[i]),foes=[pros[17],pros[18]],spots=[[-14,8],[13,10],[-9,-15],[16,-12]];
 place(me,AX,AZ,PI);mates.forEach((m,i)=>place(m,AX+spots[i][0],AZ+spots[i][1],Math.atan2(AX-(AX+spots[i][0]),-(AZ-(AZ+spots[i][1])))));
 foes.forEach((f,i)=>place(f,AX,AZ+[7,-8][i],0));
 d.total=10;d.time=45;d.target=mates[0];d.pause=.6;
 d.pick=()=>{let list=mates.filter(m=>m!==d.target);d.target=list[Math.floor(Math.random()*list.length)];d.at=t};
 d.next=()=>{if(d.tries>=d.total||d.time<=0)return d.end();place(me,me.x,me.z,me.yaw);if(PB.owner!==me.idx)giveBall();d.pick();d.live=true};
 d.ai=(p,h)=>{if(p===me)return null;let home=p.home??=pt(p.x,p.z);
 if(PB.owner===p.idx){p.backT=(p.backT||0)+h;if(p.backT>.55){p.backT=0;if(mates.includes(p)&&d.live&&PB.flight===null){d.tries++;if(p===d.target){let quick=clamp(1-(t-d.at)/4,0,1);d.score+=6+quick*4;d.log.push('●')}else d.log.push('○');d.live=false;d.pause=.15}
 else if(foes.includes(p)){d.tries++;d.log.push('✕');d.live=false;d.pause=.15}groundPass(p,me,dist(p.x,p.z,me.x,me.z),0,.01)}return [0,0,false]}
 if(PB.flight&&PB.flight.target===p.idx){let path=predict(30,.05),q2=interceptPoint(p,path);return steer(p,q2.x,q2.z,true,h)}
 if(foes.includes(p)){let tx=home.x+Math.sin(t*.9+p.idx)*1.4,tz=home.z+Math.cos(t*.7+p.idx)*1.4;return steer(p,tx,tz,false,h)}
 return steer(p,home.x,home.z,false,h)};
 d.tick=h=>{d.time-=h;if(d.pause>0){d.pause-=h;return}if(!d.live&&!d.ended&&PB.owner===me.idx)d.next();if(d.time<=0&&!d.ended)d.end()};
 d.out=()=>{d.tries++;d.log.push('✕');d.live=false;giveBall();d.pause=.4};
 d.goal=()=>{d.out()};
 d.gains=()=>({pass:5+d.score*.9});
 d.next()}
 if(kind==='sprint'){
 let cones=[pt(AX-24,AZ-16),pt(AX-24,AZ+16)];place(me,cones[0].x,cones[0].z-1.5,PI);me.stamina=1;
 Object.assign(PB,{x:cones[0].x-1.5,z:cones[0].z,y:BR8,vx:0,vy:0,vz:0,owner:-1,flight:null});
 d.total=6;d.leg=0;d.time=0;d.cones=cones;d.radar=false;d.live=false;d.pause=1.2;d.noBall=true;
 d.tick=h=>{if(d.pause>0){d.pause-=h;if(d.pause<=0){d.live=true;d.t0=t;whistle8()}return}if(!d.live)return;d.time=t-d.t0;
 let c=cones[(d.leg+1)%2];if(dist(me.x,me.z,c.x,c.z)<1.6){d.leg++;sound(620+d.leg*40,.1);d.tries=d.leg;if(d.leg>=d.total){d.live=false;let par=d.total*32/7.4;d.score=clamp(Math.round((par/d.time)*30),6,42);d.end()}}};
 d.gains=()=>({tempo:d.score*.9,ausdauer:d.score*.75});
 d.cam=()=>[AX-14,me.z]}
 d.end=()=>{if(d.ended)return;d.ended=true;q.ended=true;let res=improve(d.gains(),15);
 tip(drillNames[kind],(kind==='sprint'?d.total+' Läufe in '+d.time.toFixed(1)+' s':d.log.join(' ')+'<br>Punkte '+Math.round(d.score))+'<br><b>'+res+'</b><br><small>Frische '+Math.round(save.fit)+' %</small>',btn('Nochmal',()=>trainingStart(kind),'main')+btn('Fertig',()=>{proExit()}),'Training · Grenzlandstadion')};
 d.end8=d.end;
 d.hud=L=>{rect(L*4,L*4,L*70,L*10,'#071b19e8');rect(L*4,L*4,L*.83,L*10,lime);
 txt(drillNames[kind].toUpperCase(),L*36,L*7.2,3.4*L,lime);txt(kind==='sprint'?'LAUF '+Math.min(d.leg+1,d.total)+' / '+d.total+'   ·   '+(d.time||0).toFixed(1)+' S':(Math.min(d.tries,d.total))+' / '+d.total+'   ·   '+Math.round(d.score)+' P'+(kind==='pass'?'   ·   '+Math.max(0,Math.ceil(d.time))+' S':''),L*36,L*11.4,3.4*L);
 if(kind==='pass'&&d.target&&d.live){let [x,y,z]=project(d.target.x,2.4,d.target.z);if(z>0&&z<1){arrow(x,y,L*1.6,PI,'#65f2fe');txt('PASS',x,y-L*3.4,L*3,'#65f2fe')}}
 if(kind==='sprint'){let c=d.cones[(d.leg+1)%2];let [x,y,z]=project(c.x,1.4,c.z);if(z>0&&z<1){arrow(x,y,L*1.6,PI,lime)}txt(me.stamina>.3?'Am Stickrand sprinten · Ausdauer im Blick behalten':'Puste geht aus · kurz traben',W/2,H*.88,L*3.4)}
 if(kind==='schuss')txt('Richtung halten · Schuss gedrückt halten für Kraft · Ecken zählen mehr',W/2,H*.9,L*3.3)};
 d.keys=(set,has)=>{set('shoot',kind==='pass'?'Schuss':'Schuss',kind!=='schuss');set('pass','Pass',kind!=='pass');set('through','Steil',true);set('lob','Hoch',kind!=='schuss'||!has);set('change','Wechsel',true)};
 d.input=(id,yes)=>{if(kind==='sprint')return true;if(id==='change'||id==='through')return true;return false};
 // Zylinder als Markierungen
 for(let p of pros)if(p.out){p.x=AX-HW-8;p.z=AZ}
 round.camX=me.x;round.camZ=me.z;proView();controls();
 msg(drillNames[kind]+' · '+{schuss:'8 Schüsse aus verschiedenen Lagen',pass:'Spiele den markierten Mitspieler an',sprint:'6 Sprints zwischen den Markierungen'}[kind],3200)
}
