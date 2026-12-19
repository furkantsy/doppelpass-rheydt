// V9 · Elf gegen elf im Grenzlandstadion. Ballphysik mit Luftwiderstand, Drall und Aufprall,
// Positionsspiel im 4-4-2, Pressing, Deckung, Laufwege, Torwart mit Reaktionszeit,
// Einwurf, Ecke, Abstoß, Freistoß, Elfmeter, Abseits, Karten, Halbzeit und Statistik.
const FORM8=[[0,.02,'TW'],[.7,.2,'RV'],[.23,.15,'IV'],[-.23,.15,'IV'],[-.7,.2,'LV'],[.72,.47,'RM'],[.2,.42,'ZM'],[-.2,.42,'ZM'],[-.72,.47,'LM'],[.17,.73,'ST'],[-.17,.71,'ST']];
const NUM8=[[1,2,4,5,3,7,6,8,11,12,9],[1,2,4,5,3,7,6,8,11,9,10]];
const firstNames=['Jonas','Leon','Tim','Can','Luca','Elias','Noah','Mats','Yusuf','Deniz','Finn','Paul','Ole','Jan','Mert','Kerem','Nils','Ben','Emir','Lars','Milan','Arne','Tobias','Robin'];
const lastNames=['Wolters','Peters','Yilmaz','Hoffmann','Janssen','Kaya','Schmitz','Becker','Aydin','Krüger','Lemmen','Dahmen','Hilgers','Coenen','Boms','Theißen','Özdemir','Kremer','Heinen','Cüppers','Wynands','Mertens','Hommers','Lambertz'];
const G8=9.81,BR8=.11,DRAG8=.011;
let proPool=[],proRef,PB=null,pros=[];
const half8=()=>round.clock<round.secs/2?1:2;
function proActors(){
 if(proPool.length)return;
 for(let i=0;i<22;i++){let a=person(0x087659,'1');a.body.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.map)a.numMat=o.material});proPool.push(a)}
 proRef=person(0x15191c);proRef.look.get('m'+0x152931)?.color.set(0x15191c);proRef.look.get('m'+0xf5ebca)?.color.set(0x15191c)
}
function dress(a,kit,num,shorts,socks,skin,hair){
 a.look.get('m'+0x087659)?.color.set(kit);a.look.get('m'+0x152931)?.color.set(shorts);a.look.get('m'+0xf5ebca)?.color.set(socks);
 a.look.get('m'+0xb8754f)?.color.set(skin);a.look.get('m'+0x221b19)?.color.set(hair);
 if(a.numMat){let c=a.numMat.map.image,k=c.getContext('2d'),col=new T.Color(kit);k.fillStyle='#'+col.getHexString();k.fillRect(0,0,128,128);k.font='900 96px Arial';k.textAlign='center';let s8=srgb8(kit);k.fillStyle=s8[0]*.3+s8[1]*.59+s8[2]*.11>.6?'#141414':'#ffffff';k.fillText(num,64,100);a.numMat.map.needsUpdate=true}
}
const srgb8=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
function roleStats(r,role,rand8){
 let j=()=>(rand8()-.5)*8,c=v=>clamp(Math.round(v),32,97);
 let m={TW:[-14,-30,-8,-20,-10,0],IV:[-4,-12,-2,-7,9,2],LV:[2,-10,0,-2,4,2],RV:[2,-10,0,-2,4,2],ZM:[0,-2,5,2,2,3],LM:[5,-3,1,5,-6,1],RM:[5,-3,1,5,-6,1],ST:[4,6,-2,3,-16,0]}[role];
 return {pace:c(r+m[0]+j()),shoot:c(r+m[1]+j()),pass:c(r+m[2]+j()),drib:c(r+m[3]+j()),def:c(r+m[4]+j()),stam:c(r+m[5]+j()),gk:role==='TW'?c(r+4+j()):20}
}
function proSquads(kind){
 let a=saison(),me=myClub(),seed=a.n*131+a.played*17+(kind==='derby'?7:kind==='home'?3:0),rand8=()=>(seed=seed*16807%2147483647)/2147483647;
 let o=kind==='derby'?{name:'Gladbach Nord',short:'GLN',power:65+save.difficulty*3,color:0x1b1f24}:kind==='home'?{name:'VfB Rheindahlen',short:'VFB',power:58+save.difficulty*2,color:0xb12e27}:kind==='training'?{name:'Trainingsgruppe',short:'TRG',power:62,color:0xe36a1c}:opp();
 let homeKit=me.color,awayKit=o.color,c1=srgb8(homeKit),c2=srgb8(awayKit);
 if(Math.abs(c1[0]-c2[0])+Math.abs(c1[1]-c2[1])+Math.abs(c1[2]-c2[2])<.45)awayKit=c1[0]+c1[1]+c1[2]>1.5?0x1b1f24:0xeeeee8;
 let base=58+a.level*4+a.form*.8,bought=squad(),buy=pos=>{let n=bought[['ST','LA','ZM','IV','TW'].indexOf(pos)];let m=marketPool.find(q=>q[0]===n);return m?{name:n,r:m[2]}:null};
 let mine=FORM8.map(([fx,fz,role],k)=>{
 if(k===9){let p=save.pro;return {name:'Furkan',role,st:{pace:p.tempo,shoot:p.schuss,pass:p.pass,drib:p.dribbling,def:44,stam:p.ausdauer,gk:20},furkan:true}}
 let b=k===0?buy('TW'):k===2?buy('IV'):k===6?buy('ZM'):k===8?buy('LA'):k===10?buy('ST'):null;
 let name=b?.name||firstNames[(k*7+3)%firstNames.length]+' '+lastNames[(k*5+1)%lastNames.length];
 return {name,role,st:roleStats(b?.r||base+(k===0?2:0),role,rand8)}});
 let theirs=FORM8.map(([fx,fz,role],k)=>({name:firstNames[Math.floor(rand8()*firstNames.length)]+' '+lastNames[Math.floor(rand8()*lastNames.length)],role,st:roleStats(o.power+(rand8()-.5)*6,role,rand8)}));
 return [{name:me.name,short:me.short,kit:homeKit,shorts:0xf4f4ee,gk:0xebb132,list:mine},{name:o.name,short:o.short,kit:awayKit,shorts:awayKit===0xeeeee8?0x1b1f24:0x1d2329,gk:0x29b9cf,list:theirs,power:o.power}]
}
function startPro(kind,drill=null){
 proActors();buildArena();stripeAway(-1);
 if(net)return;mode='field';P.drive=null;objective=null;P.zoom=false;readyWorld();
 let sq=proSquads(drill?'training':kind),a=saison(),night=kind==='derby'||(kind==='league'&&a.played%2===1);
 skyTime(drill?0:night?1:0);
 let crowd=drill?0:kind==='derby'?7600:kind==='home'?1800:[420,950,1900,3300][a.level]+Math.round(Math.random()*240);
 round={pro:true,kind,drill,teams:sq,dir:[1,-1],clock:0,secs:drill?9999:(save.matchLen||6)*60,score:[0,0],state:'dead',freeze:0,restart:null,sel:9,poss:-1,excite:.2,chant:6,crowd,lights:night,events:[],goals:0,banner:null,stats:{poss:[0,0],shots:[0,0],onT:[0,0],pass:[0,0],passOk:[0,0],fouls:[0,0],corners:[0,0],cards:[0,0],off:[0,0]},scorers:[],kick:0,secondHalf:false,ended:false,lastSwitch:-5,auto:false,minuteShown:-1,extra:false};
 pros=[];
 for(let t=0;t<2;t++)sq[t].list.forEach((d,k)=>{let a=proPool[t*11+k],[fx,fz,role]=FORM8[k];
 Object.assign(a,{team:t,k,idx:t*11+k,fx,fz,role,name:d.name,num:NUM8[t][k],st:d.st,furkan:!!d.furkan,x:AX,z:AZ,vx:0,vz:0,yaw:0,stamina:t===0&&d.furkan?clamp(.55+fitness()/220,.6,1):1,cool:0,slide:0,dive:0,kickT:0,noTouch:0,stun:0,yellow:0,off:false,think:Math.random()*.4,run:0,hold:0,want:null,jump:0});
 let skin=[0xb8754f,0xd8a27e,0x8a5536,0xe7bc98,0x6e4128][(k*3+t)%5],hair=[0x221b19,0x3b2a1e,0x5c4330,0x1a1614,0x9b7a52][(k+2*t)%5];
 dress(a,k===0?sq[t].gk:sq[t].kit,String(a.num),k===0?0x1d2329:sq[t].shorts,k===0?0x1d2329:sq[t].kit,skin,hair);pros.push(a)});
 let dark=sq.some(s=>srgb8(s.kit).reduce((a,b)=>a+b)<.75),rk=dark?0xd8ee3a:0x15191c;dress(proRef,rk,'',0x15191c,0x15191c,0xc98f6a,0x2a2320);
 PB={x:AX,y:BR8,z:AZ,vx:0,vy:0,vz:0,spin:0,owner:-1,last:-1,lastTeam:-1,flight:null,roll:0};ball=PB;
 if(drill){setupDrill(drill);return}
 arenaPeople(crowd,sq[0].kit,sq[1].kit);
 kickoff(0,true);round.freeze=4.2;round.intro=4.2;effect('applaus',.6);round.chant=10;
 round.camX=AX;round.camZ=AZ;arenaShow();proView();controls();
 msg(sq[0].name+'  –  '+sq[1].name+'   ·   '+(kind==='league'?divisions[a.level]+' · Spieltag '+(a.played+1):kind==='derby'?'Stadtderby':'Heimspiel'),3600)
}
const pteam=t=>pros.filter(p=>p.team===t&&!p.off&&!p.out);
const keeper8=t=>pros.find(p=>p.team===t&&p.k===0&&!p.off);
const goalZ=t=>AZ+round.dir[t]*HL,ownZ=t=>AZ-round.dir[t]*HL;
const depth8=(t,z)=>((z-AZ)*round.dir[t]+HL)/(2*HL);
const fromDepth=(t,f)=>AZ-round.dir[t]*HL+round.dir[t]*f*2*HL;
const fieldX=(t,fx)=>AX-round.dir[t]*fx*HW;
function banner(s,d=1.6){round.banner={s,until:t+d}}
function whistle8(n=1){effect(n>2?'abpfiff':'pfiff',.8,n===2?1.04:1);if(n===2)setTimeout(()=>effect('pfiff',.75,1.06),260)}
function kickoff(team,first=false){
 let q=round;q.state='dead';q.freeze=first?2.4:1.6;q.restart={type:'kickoff',team,x:AX,z:AZ};
 PB.owner=-1;PB.flight=null;Object.assign(PB,{x:AX,y:BR8,z:AZ,vx:0,vy:0,vz:0,spin:0});
 for(let p of pros){if(p.off||p.out)continue;let pos=kickPos(p,team);Object.assign(p,pos,{vx:0,vz:0,slide:0,dive:0,stun:0,run:0,kickT:0,hold:0});p.yaw=Math.atan2(0,-q.dir[p.team])}
 banner(first?'ANSTOSS':'ANSTOSS · '+q.teams[team].short,1.4)
}
function kickPos(p,team){
 let t=p.team,fz=Math.min(.46,p.fz*.62),fx=p.fx*.85;
 if(t===team&&p.k===9)return {x:AX+.4,z:AZ-round.dir[t]*.2};
 if(t===team&&p.k===10)return {x:AX-round.dir[t]*6,z:AZ-round.dir[t]*.6};
 if(p.k===0)fz=.012;
 let x=fieldX(t,fx),z=fromDepth(t,fz);if(t!==team&&dist(x,z,AX,AZ)<9.3){let a=Math.atan2(x-AX,z-AZ);x=AX+Math.sin(a)*9.4;z=AZ+Math.cos(a)*9.4}
 return {x,z}
}
// Abseitslinie aus Sicht des angreifenden Teams t (Tiefe 0..1)
function offLine(t){
 let d=pteam(1-t).map(p=>depth8(t,p.z)).sort((a,b)=>b-a);return Math.max(.5,d[1]??.5,depth8(t,PB.z))
}
function nearestTo(list,q){let b=null,d=1e9;for(let p of list){let k=dist(p.x,p.z,q.x,q.z);if(k<d){d=k;b=p}}return b}
function vmax(p){let s=p.st;return (5.9+s.pace*.034)*(p.stamina<.35?.72+p.stamina*.8:1)*(PB.owner===p.idx?.9:1)*(p.yellow?1:1)}
function acc8(p){return 6.2+p.st.pace*.026}
function steer(p,x,z,urgent=false,h){
 let dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),top=vmax(p),jog=top*.62;
 let want=d<.25?0:Math.min(d*2.1,urgent&&p.stamina>.2&&d>3?top:jog);
 return [d>.01?dx/d*want:0,d>.01?dz/d*want:0,want>jog*1.02]
}
function moveP(p,vx,vz,sprint,h){
 if(p.stun>0||p.dive>0||p.kickT>.12){vx=vz=0}
 let ax=vx-p.vx,az=vz-p.vz,a=Math.hypot(ax,az),lim=acc8(p)*h*(p.stun>0?.3:1);if(a>lim){ax*=lim/a;az*=lim/a}
 p.vx+=ax;p.vz+=az;let s=Math.hypot(p.vx,p.vz);
 p.stamina=clamp(p.stamina+(sprint&&s>5?-.026*(1.55-p.st.stam/100):.009)*h,0,1);
 if(p.slide>0){let f=p.slide/.66;p.vx=Math.sin(p.yaw)*p.slideV*f;p.vz=-Math.cos(p.yaw)*p.slideV*f}
 if(p.dive>0){p.x+=p.diveV*h;p.x=clamp(p.x,AX-GOALW-1.3,AX+GOALW+1.3)}
 p.x+=p.vx*h;p.z+=p.vz*h;p.speed=Math.hypot(p.vx,p.vz);
 if(p.speed>.35&&p.slide<=0&&p.dive<=0){let face=PB.owner<0&&p.press&&dist(p.x,p.z,PB.x,PB.z)<5?Math.atan2(PB.x-p.x,-(PB.z-p.z)):Math.atan2(p.vx,-p.vz);p.yaw+=wrap(face-p.yaw)*Math.min(1,h*(PB.owner===p.idx?7:10))}
 p.x=clamp(p.x,AX-HW-4,AX+HW+4);p.z=clamp(p.z,AZ-HL-4,AZ+HL+4)
}
function separate(){
 for(let i=0;i<pros.length;i++){let a=pros[i];if(a.off||a.out)continue;for(let j=i+1;j<pros.length;j++){let b=pros[j];if(b.off||b.out)continue;
 let dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz;if(d<.5&&d>1e-6){d=Math.sqrt(d);let f=(.71-d)*.5/d;a.x-=dx*f;a.z-=dz*f;b.x+=dx*f;b.z+=dz*f}}}
}
// Ballflug: Schwerkraft, Luftwiderstand, Magnus-Effekt, Aufprall und Rasenreibung
function ballPhysics(h){
 let b=PB;if(b.owner>=0)return;
 let v=Math.hypot(b.vx,b.vy,b.vz);
 if(b.y>BR8+.01||b.vy>0){b.vx-=DRAG8*v*b.vx*h;b.vz-=DRAG8*v*b.vz*h;b.vy-=(G8+DRAG8*v*b.vy)*h;b.vx+=-b.spin*b.vz*.06*h;b.vz+=b.spin*b.vx*.06*h}
 else{let s=Math.hypot(b.vx,b.vz);if(s>0){let f=Math.max(0,s-(1.3+.28*s)*(1-wet*.28)*h)/s;b.vx*=f;b.vz*=f}b.vy=0;b.y=BR8;b.spin*=Math.exp(-h*3)}
 b.spin*=Math.exp(-h*.6);
 let ox=b.x,oz=b.z;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
 if(b.y<BR8){b.y=BR8;if(b.vy<-1.2){b.vy=-b.vy*(.52-wet*.1);b.vx*=.86+wet*.08;b.vz*=.86+wet*.08;if(b.flight&&b.flight.bounce++===0)b.flight.landed=true}else b.vy=0}
 b.roll+=Math.hypot(b.vx,b.vz)*h/BR8;
 // Pfosten und Latte
 for(let s of [-1,1]){let gz=AZ+s*HL;if(Math.abs(b.z-gz)>.4)continue;
 for(let d of [-1,1]){let dx=b.x-(AX+d*GOALW),dz=b.z-gz,r=Math.hypot(dx,dz);if(r<.17&&b.y<GOALH){let nx=dx/r,nz=dz/r,vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=1.65*vn*nx;b.vz-=1.65*vn*nz;effect('pfosten',clamp(-vn/14,.3,1));round.excite=Math.max(round.excite,.9);crowdReact('oh');banner('PFOSTEN!',1)}b.x=AX+d*GOALW+nx*.171;b.z=gz+nz*.171}}
 if(Math.abs(b.x-AX)<GOALW&&Math.abs(b.y-GOALH)<.17&&Math.abs(b.z-gz)<.17){let dy=b.y-GOALH,dz=b.z-gz,r=Math.hypot(dy,dz)||.01,ny=dy/r,nz=dz/r,vn=b.vy*ny+b.vz*nz;if(vn<0){b.vy-=1.6*vn*ny;b.vz-=1.6*vn*nz;effect('pfosten',clamp(-vn/14,.3,1));crowdReact('oh');banner('LATTE!',1)}}
 // Netz
 if(Math.abs(b.z-AZ)>HL+.05&&Math.abs(b.x-AX)<GOALW&&b.y<GOALH+.05&&Math.abs(b.z-AZ)<HL+2.4){let back=AZ+s8(b.z)*(HL+1.85-b.y*.4);if(Math.abs(b.z-AZ)>Math.abs(back-AZ)){b.z=back;b.vz*=-.12;b.vx*=.4}}}
}
const s8=z=>z>AZ?1:-1;
function predict(n=48,step=.06){
 let b={...PB},out=[];for(let i=1;i<=n;i++){let v=Math.hypot(b.vx,b.vy,b.vz);
 if(b.y>BR8+.01||b.vy>0){b.vx-=DRAG8*v*b.vx*step;b.vz-=DRAG8*v*b.vz*step;b.vy-=G8*step}else{let s=Math.hypot(b.vx,b.vz);if(s>0){let f=Math.max(0,s-(1.3+.28*s)*(1-wet*.28)*step)/s;b.vx*=f;b.vz*=f}b.vy=0}
 b.x+=b.vx*step;b.y=Math.max(BR8,b.y+b.vy*step);b.z+=b.vz*step;if(b.y<=BR8&&b.vy<-1.2)b.vy=-b.vy*.52;out.push({t:i*step,x:b.x,y:b.y,z:b.z})}
 return out
}
function interceptPoint(p,path){
 let top=vmax(p);for(let q of path){if(q.y>2.1&&p.k!==0)continue;if(dist(p.x,p.z,q.x,q.z)<=top*q.t*.92+.7)return q}return path.at(-1)||PB
}
function kickBall(p,vx,vy,vz,kind,spin=0,target=-1){
 let b=PB,q=round;b.owner=-1;b.vx=vx;b.vy=vy;b.vz=vz;b.spin=spin;b.y=Math.max(b.y,BR8+.01);b.last=p.idx;b.lastTeam=p.team;
 p.kickT=.34;p.noTouch=.32;p.hold=0;
 let flight={kind,by:p.idx,team:p.team,target,age:0,tried:new Set(),bounce:0,off:null};
 if(['pass','through','cross','lob','throw'].includes(kind)&&q.state==='play'&&!q.drill){let line=offLine(p.team);flight.off=new Set(pteam(p.team).filter(m=>m!==p&&depth8(p.team,m.z)>line+.004).map(m=>m.idx))}
 b.flight=flight;let sp=Math.hypot(vx,vy,vz);
 effect('kick',clamp(.25+sp/34,.25,1),clamp(1.25-sp/60,.8,1.25));
 if(kind==='shot'){q.stats.shots[p.team]++;shotAim(flight);q.excite=Math.max(q.excite,.55);q.lastShot={team:p.team,idx:p.idx,at:t}}
 if(['pass','through','cross','lob'].includes(kind))q.stats.pass[p.team]++;
 if(target>=0)pros[target].want={t:t+3};
 if(q.state==='restart'){q.state='play';q.restart=null}
}
function shotAim(f){
 // Wo kreuzt der Ball die Torlinie? Für Torwart und Statistik.
 let path=predict(40,.04),gz=goalZ(f.team);
 for(let q of path){if(Math.abs(q.z-AZ)>=HL-.05&&s8(q.z)===s8(gz)){f.cross={x:q.x,y:q.y,t:q.t};f.onT=Math.abs(q.x-AX)<GOALW&&q.y<GOALH;if(f.onT)round.stats.onT[f.team]++;return}}
 f.cross=null;f.onT=false
}
function gain8(p,silent=false){
 let b=PB,q=round,f=b.flight;
 if(f&&f.off&&f.off.has(p.idx)&&p.team===f.team&&q.state==='play'){q.stats.off[p.team]++;whistle8();banner('ABSEITS',1.6);return setRestart('free',1-p.team,p.x,p.z,'indirect')}
 if(f&&['pass','through','cross','lob','throw'].includes(f.kind)&&f.team===p.team&&f.by!==p.idx)q.stats.passOk[p.team]++;
 b.owner=p.idx;b.last=p.idx;b.lastTeam=p.team;b.flight=null;b.vy=0;b.y=BR8;p.noTouch=0;p.want=null;p.hold=0;p.think=.15+Math.random()*.2;
 if(q.poss!==p.team&&!silent){q.poss=p.team}
 q.poss=p.team;
 if(p.team===0&&!q.auto&&!q.drill){if(q.sel!==p.idx){q.sel=p.idx}}
}
function looseBall(){
 let b=PB,f=b.flight;
 for(let p of pros){if(p.off||p.out||p.noTouch>0||p.stun>0||p.dive>0)continue;
 let d=Math.hypot(p.x-b.x,p.z-b.z),sp=Math.hypot(b.vx,b.vz);
 if(p.k===0&&inBox(p.team,b.x,b.z)&&b.y<2.75&&d<1.25&&!(f&&f.kind==='shot')){gain8(p);p.hold=.9+Math.random()*.6;if(f&&f.kind==='cross'){banner('ABGEFANGEN',.8)}return}
 if(b.y>1.25&&b.y<2.5&&d<.75&&p.k!==0&&!(f?.tried.has(p.idx))){f?.tried.add(p.idx);if(header(p))return;continue}
 if(b.y<1.05&&d<.78){
 if(f&&f.kind==='shot'&&f.team!==p.team){if(!f.tried.has(p.idx)){f.tried.add(p.idx);if(Math.random()<.45){blockShot(p);return}}continue}
 let mine=f&&f.target===p.idx,chance=mine||sp<8?1:clamp(1.3-sp/20+(p.st.drib-60)/180,.15,1);
 if(f&&f.tried.has(p.idx)&&!mine)continue;f?.tried.add(p.idx);
 if(Math.random()<chance){gain8(p);return}
 else{b.vx*=.6;b.vz*=.6;b.vx+=(Math.random()-.5)*3;b.vz+=(Math.random()-.5)*3;p.noTouch=.3}}}
}
function blockShot(p){
 let b=PB,keep=Math.random()<.4;b.vx=(keep?b.vx*.35:-b.vx*.25)+(Math.random()-.5)*5;b.vz=(keep?b.vz*.35:-b.vz*.3)+(Math.random()-.5)*3;b.vy=Math.random()*(keep?5:3);b.last=p.idx;b.lastTeam=p.team;b.flight={kind:'loose',by:p.idx,team:p.team,target:-1,age:0,tried:new Set([p.idx]),bounce:0};
 p.noTouch=.4;effect('kick',.5,.9);banner('GEBLOCKT',.9);crowdReact('oh')
}
function header(p){
 let b=PB,t=p.team,gz=goalZ(t),dGoal=dist(p.x,p.z,AX,gz),q=round;p.jump=.45;
 if(dGoal<15&&Math.abs(p.x-AX)<14){let aim=AX+(Math.random()-.5)*5.5,d=Math.hypot(aim-b.x,gz-b.z),v=12+p.st.shoot*.06,e=(1-p.st.shoot/100)*.18;let a=Math.atan2(aim-b.x,gz-b.z)+(Math.random()-.5)*e*2;
 kickBall(p,Math.sin(a)*v,-1.5+Math.random()*2.5,Math.cos(a)*v,'shot');banner('KOPFBALL',.8);return true}
 let away=Math.atan2(0,round.dir[t])+(Math.random()-.5)*1.4,v=11;
 let mate=nearestTo(pteam(t).filter(m=>m!==p&&m.k),{x:p.x+Math.sin(away)*14,z:p.z+Math.cos(away)*14});
 if(mate&&dist(mate.x,mate.z,p.x,p.z)<18&&Math.random()<.55){let a=Math.atan2(mate.x-b.x,mate.z-b.z);kickBall(p,Math.sin(a)*9,3,Math.cos(a)*9,'pass',0,mate.idx)}
 else kickBall(p,Math.sin(away)*v,5,Math.cos(away)*v,'loose');
 return true
}
const inBox=(t,x,z)=>Math.abs(x-AX)<20.16&&depth8(t,z)<16.5/(2*HL)&&depth8(t,z)>-.02;
function keeperHold(p){p.hold=1.1+Math.random()*.8;round.poss=p.team;banner('GEHALTEN',.8);if(round.kind!=='training'){effect('applaus',.5);round.excite=Math.max(round.excite,.5)}}
// Torwart: Stellungsspiel auf der Linie Ball–Tormitte, Reaktion und Hechtsprung
function keeperAI(k,h){
 let t=k.team,gz=ownZ(t),d=round.dir[t],b=PB,f=b.flight;
 if(b.owner===k.idx){k.hold-=h;if(k.hold<=0&&round.state==='play')distribute(k);return [0,0,false]}
 if(f&&f.kind==='shot'&&f.team!==t&&f.cross){
 let react=.2+(100-k.st.gk)/100*.32+(t===1?[.08,0,-.05][save.difficulty]:0);
 if(f.age>react&&!f.saved){let rem=f.cross.t-f.age,dx=f.cross.x-k.x;
 if(k.dive<=0&&Math.abs(dx)>.85&&rem<.55&&rem>0){k.dive=.7;k.diveDir=Math.sign(dx);k.diveV=clamp(dx/Math.max(.18,rem),-7.5,7.5);k.diveY=clamp(f.cross.y-.4,0,1.5)}
 if(k.dive<=0)return [clamp(dx*6,-5.5,5.5),(gz+d*.35-k.z)*4,true]}
 saveCheck(k,f)
 return [0,0,false]}
 if(b.owner<0&&inBox(t,b.x,b.z)&&!(f&&f.kind==='shot')){let path=predict(30,.06),q=interceptPoint(k,path);let mine=nearestTo(pros.filter(p=>!p.off&&p.k),q);if(dist(k.x,k.z,q.x,q.z)<dist(mine.x,mine.z,q.x,q.z)+1.5&&(q.y<2.7))return steer(k,q.x,q.z,true,h)}
 let bd=dist(b.x,b.z,AX,gz),ang=Math.atan2(b.x-AX,(b.z-gz)*d),out=clamp(bd*.1,1,inBox(t,b.x,b.z)&&b.owner>=0&&pros[b.owner].team!==t?6:4.5);
 return steer(k,AX+Math.sin(ang)*out*1.1,gz+d*Math.cos(ang)*out,false,h)
}
function saveCheck(k,f){
 let b=PB;if(f.saved||Math.abs(b.z-k.z)>1.7)return;
 let cy=k.dive>0?.55+k.diveY*.7:1.1,reach=(k.dive>0?1.35:.95)+k.st.gk*.004,d=Math.hypot(b.x-k.x,(b.y-cy)*.8,b.z-k.z);
 if(d<reach&&b.y<GOALH+.35){f.saved=true;let sp=Math.hypot(b.vx,b.vz),catchP=clamp(.82-sp/38+(k.st.gk-60)/110,.12,.92);
 round.excite=Math.max(round.excite,.8);crowdReact(k.team===0?'applaus':'oh');
 if(Math.random()<catchP){gain8(k,true);keeperHold(k)}
 else{let behind=Math.random()<.45;b.vz=behind?b.vz*.32:-b.vz*.28;b.vx=(k.diveDir||Math.sign(b.x-k.x)||1)*(3+Math.random()*4);b.vy=behind?3.5+Math.random()*2:2+Math.random()*3.5;b.last=k.idx;b.lastTeam=k.team;b.flight={kind:'loose',by:k.idx,team:k.team,target:-1,age:0,tried:new Set([k.idx]),bounce:0};k.noTouch=.5;banner('PARIERT',1);effect('kick',.6,.8)}}
}
function distribute(k){
 let t=k.team,mates=pteam(t).filter(p=>p.k),opps=pteam(1-t),best=null,score=-1e9;
 for(let m of mates){let d=dist(k.x,k.z,m.x,m.z),space=Math.min(...opps.map(o=>dist(o.x,o.z,m.x,m.z))),s=space*.5-Math.abs(d-22)*.06+depth8(t,m.z)*2;if(s>score){score=s;best=m}}
 if(!best)return;let d=dist(k.x,k.z,best.x,best.z);
 if(d<28&&Math.random()<.6)groundPass(k,best,d);else loftTo(k,best.x+round.dir[t]*0,best.z,'lob',best.idx,1.6+d*.02)
}
// Pässe und Schüsse
function groundSpeed(d){return clamp(Math.sqrt(26+2*2.9*(1-wet*.28)*d),8,26)}
function groundPass(p,q,d,lead=1,err=null){
 let sp=groundSpeed(d),tt=d/(sp*.75),tx=q.x+q.vx*tt*lead,tz=q.z+q.vz*tt*lead,e=err??(1-p.st.pass/100)*.11*(p.speed>6?1.4:1);
 let a=Math.atan2(tx-PB.x,tz-PB.z)+(Math.random()-.5)*e*2;sp=groundSpeed(dist(PB.x,PB.z,tx,tz))*(1+(Math.random()-.5)*e);
 kickBall(p,Math.sin(a)*sp,.4,Math.cos(a)*sp,'pass',0,q.idx)
}
function loftTo(p,x,z,kind,target=-1,T=null){
 let d=dist(PB.x,PB.z,x,z),e=(1-p.st.pass/100)*.12;T=T??clamp(.9+d*.032,.9,2.6);
 x+=(Math.random()-.5)*d*e;z+=(Math.random()-.5)*d*e;
 let a=Math.atan2(x-PB.x,z-PB.z),lo=2,hi=45;
 for(let i=0;i<14;i++){let v=(lo+hi)/2,vx=Math.sin(a)*v,vz=Math.cos(a)*v,vy=G8*T/2,bx=0,by=BR8+.01,s=0;
 while(by>=BR8&&s<5){let w=Math.hypot(vx,vy,vz);vx-=DRAG8*w*vx*.02;vz-=DRAG8*w*vz*.02;vy-=G8*.02;bx+=Math.hypot(vx,vz)*.02;by+=vy*.02;s+=.02}
 if(bx<d)lo=v;else hi=v}
 let v=(lo+hi)/2;kickBall(p,Math.sin(a)*v,G8*T/2,Math.cos(a)*v,kind,0,target)
}
function shootAt(p,aimX,aimY,power,chip=false){
 let gz=goalZ(p.team),b=PB,d=dist(b.x,b.z,aimX,gz),press=pressure(p);
 if(chip){loftTo(p,aimX,gz-round.dir[p.team]*.5,'shot',-1,clamp(.75+d*.03,.8,1.6));PB.flight.kind='shot';shotAim(PB.flight);return}
 let v=15+power*15+p.st.shoot*.06,e=(.034+(1-p.st.shoot/100)*.16)*(.6+power*.7)*(1+press*.9)*(p.speed>7?1.25:1)*(d>22?1.2:1)*(p.team===1?[1.3,1,.85][save.difficulty]:1);
 let a=Math.atan2(aimX-b.x,gz-b.z)+(Math.random()-.5)*e*2,tt=d/(v*.92);
 let vy=(aimY-b.y)/tt+.5*G8*tt+(Math.random()-.5)*e*14+(power>.9?(power-.9)*24:0);
 let curl=clamp((aimX-AX)*.04,-.25,.25)*(p.st.shoot/90)*(Math.random()<.5?1:.4);
 kickBall(p,Math.sin(a)*v,vy,Math.cos(a)*v,'shot',-curl*round.dir[p.team]);
 if(round.kind!=='training'){round.excite=Math.max(round.excite,.65)}
}
function pressure(p){let d=99;for(let o of pteam(1-p.team))d=Math.min(d,dist(o.x,o.z,p.x,p.z));return clamp(1-(d-1)/5,0,1)}
function laneSafe(t,ax,az,bx,bz){
 let m=99,L=Math.hypot(bx-ax,bz-az)||1;
 for(let o of pteam(1-t)){let u=clamp(((o.x-ax)*(bx-ax)+(o.z-az)*(bz-az))/(L*L),0,1),px=ax+(bx-ax)*u,pz=az+(bz-az)*u,react=u*L/16*4.2;m=Math.min(m,Math.hypot(o.x-px,o.z-pz)-react-.6)}
 return m
}
// Entscheidung am Ball
function carrierAI(p,h){
 let t=p.team,q=round,gz=goalZ(t),dGoal=dist(p.x,p.z,AX,gz),d=q.dir[t],press=pressure(p),mates=pteam(t).filter(m=>m!==p&&!m.off);
 p.think-=h;
 let drib=()=>{let ahead=pteam(1-t).filter(o=>depth8(t,o.z)>depth8(t,p.z)&&dist(o.x,o.z,p.x,p.z)<7),side=0;for(let o of ahead)side+=Math.sign(p.x-o.x||.1)*(7-dist(o.x,o.z,p.x,p.z));
 let tx=clamp(p.x+side*.9+(AX-p.x)*(dGoal<30?.25:.04),AX-HW+2,AX+HW-2);return steer(p,tx,p.z+d*8,press>.3||dGoal<35,h)};
 if(p.think>0)return drib();
 let noise=t===1?[.5,.3,.12][save.difficulty]:.22;p.think=.2+Math.random()*.28;
 let best={v:.35+Math.random()*noise-press*.25+(dGoal>40?.1:0),act:'drib'};
 let angle=Math.abs(p.x-AX)/Math.max(1,Math.abs(p.z-gz));
 if(dGoal<30&&angle<1.3){let lane=laneSafe(t,p.x,p.z,AX,gz),k=keeper8(1-t);let v=1.58-dGoal*.034-angle*.35+(lane>0?.25:-.15)+(p.st.shoot-60)/120+Math.random()*noise;if(dGoal<12)v+=.4;if(v>best.v)best={v,act:'shoot'}}
 let line=offLine(t);
 for(let m of mates){if(m.k===0&&depth8(t,p.z)>.35)continue;let dd=dist(p.x,p.z,m.x,m.z);if(dd<4||dd>45)continue;
 let gain=depth8(t,m.z)-depth8(t,p.z),safe=laneSafe(t,p.x,p.z,m.x,m.z),space=Math.min(...pteam(1-t).map(o=>dist(o.x,o.z,m.x,m.z)));
 if(depth8(t,m.z)>line+(Math.random()<noise*.3?.014:0))continue;
 let v=gain*2.4+clamp(space/7,0,1)*.7+clamp(safe/3,-1,1)*.9-dd*.008+(m.run>0?.2:0)+Math.random()*noise*.8;if(dd>32)v-=.25;
 if(v>best.v)best={v,act:dd>30||safe<0&&dd>16?'lob':'pass',m,dd};
 if((m.run>0||m.role==='ST'||m.role[1]==='M')&&gain>.04){let tx=m.x+(m.x>AX?-1:1)*2,tz=m.z+d*(7+Math.random()*5);if(Math.abs(tz-AZ)<HL-3){let s2=laneSafe(t,p.x,p.z,tx,tz),sp2=Math.min(...pteam(1-t).map(o=>dist(o.x,o.z,tx,tz)));let v2=gain*2.6+.35+clamp(sp2/6,0,1)*.6+clamp(s2/3,-1,1)*.8+Math.random()*noise-(depth8(t,tz)>.97?.5:0);if(v2>best.v)best={v:v2,act:'through',m,tx,tz}}}}
 if(Math.abs(p.x-AX)>HW*.55&&depth8(t,p.z)>.78){let v=.9+Math.random()*noise;let box=mates.filter(m=>inBox(1-t,m.x,m.z)).length;v+=box*.12;if(v>best.v)best={v,act:'cross'}}
 if(depth8(t,p.z)<.2&&press>.6&&Math.random()<.6)best={v:9,act:'clear'};
 switch(best.act){
 case 'shoot':{let k=keeper8(1-t),far=k?(k.x>AX?-1:1):(Math.random()<.5?-1:1),aim=AX+far*(GOALW-.25-Math.random()*.8);shootAt(p,aim,.3+Math.random()*1.6,.55+Math.random()*.4);return [p.vx,p.vz,false]}
 case 'pass':groundPass(p,best.m,best.dd);return [p.vx*.5,p.vz*.5,false];
 case 'lob':loftTo(p,best.m.x+best.m.vx*1.2,best.m.z+best.m.vz*1.2,'lob',best.m.idx);return [0,0,false];
 case 'through':{let dd=dist(p.x,p.z,best.tx,best.tz),sp=clamp(groundSpeed(dd)*.95,9,24),a=Math.atan2(best.tx-PB.x,best.tz-PB.z)+(Math.random()-.5)*(1-p.st.pass/100)*.15;kickBall(p,Math.sin(a)*sp,.3,Math.cos(a)*sp,'through',0,best.m.idx);best.m.run=2.2;return [0,0,false]}
 case 'cross':{let tx=AX+(Math.random()-.5)*12,tz=gz-d*(6+Math.random()*7);loftTo(p,tx,tz,'cross',-1,1.25);return [0,0,false]}
 case 'clear':{let a=(Math.random()-.5)*1.1;loftTo(p,clamp(p.x+Math.sin(a)*30,AX-HW+3,AX+HW-3),p.z+d*35,'lob',-1,1.9);return [0,0,false]}}
 return drib()
}
// Laufwege ohne Ball
function anchor8(p){
 let t=p.team,q=round,poss=q.poss===t,bp=clamp(depth8(t,PB.z),0,1),bx=(PB.x-AX)/HW;
 let zf=clamp(p.fz*.56+bp*.5+(poss?.1:-.05),.06,.93);
 if(p.fz<.3&&!poss)zf=Math.min(zf,Math.max(.08,bp-.05));
 if(p.fz>.6&&poss)zf=Math.min(zf,offLine(t)-.006);
 let xf=p.fx*(poss?.95:.68)-bx*round.dir[t]*(poss?.22:.42);
 return {x:fieldX(t,clamp(xf,-.95,.95)),z:fromDepth(t,zf)}
}
function offBallAI(p,h,roles){
 let t=p.team,q=round,b=PB,carrier=b.owner>=0?pros[b.owner]:null,mine=carrier&&carrier.team===t;
 if(p.want&&b.owner<0&&b.flight&&b.flight.target===p.idx){let path=predict(36,.05),pt=interceptPoint(p,path);return steer(p,pt.x,pt.z,true,h)}
 if(roles.chase===p){let path=b.owner<0?predict(36,.05):null,pt=path?interceptPoint(p,path):b;return steer(p,pt.x,pt.z,true,h)}
 if(roles.press===p&&carrier){let lead=.3,tx=carrier.x+carrier.vx*lead,tz=carrier.z+carrier.vz*lead,gz=ownZ(t),dd=dist(p.x,p.z,tx,tz);
 if(dd<1.6){let rate=(.7+p.st.def/100*1.3)*(t===1?[.6,1,1.35][save.difficulty]:1);if(p.cool<=0&&Math.random()<rate*h*2.2)standTackle(p)}
 let gx=tx+(AX-tx)*.08,gzz=tz+(gz-tz)*(dd>3?.08:.02);return steer(p,gx,gzz,dd>2.5,h)}
 if(roles.press2===p&&carrier){let dd=dist(p.x,p.z,carrier.x,carrier.z);if(dd<1.6&&p.cool<=0&&Math.random()<h*2.4)standTackle(p);return steer(p,carrier.x,carrier.z,true,h)}
 if(roles.cover===p&&carrier){let gz=ownZ(t),k=clamp(7/Math.max(1,dist(carrier.x,carrier.z,AX,gz)),0,.8);return steer(p,carrier.x+(AX-carrier.x)*k,carrier.z+(gz-carrier.z)*k,true,h)}
 let a=anchor8(p);
 if(mine){
 if(p.run>0){p.run-=h;let line=offLine(t),tz=fromDepth(t,Math.min(.95,line+.08));return steer(p,a.x*.6+p.x*.4,tz,true,h)}
 if((p.role==='ST'||p.role==='LM'||p.role==='RM')&&carrier&&depth8(t,carrier.z)>.42&&Math.random()<h*.35&&p.stamina>.35){p.run=1.8}
 if(roles.support.includes(p)&&carrier){let ang=Math.atan2(a.x-carrier.x,a.z-carrier.z),r=11;let tx=carrier.x+Math.sin(ang)*r,tz=carrier.z+Math.cos(ang)*r;if(laneSafe(t,carrier.x,carrier.z,tx,tz)<.5)tx+=(tx>carrier.x?3.5:-3.5);return steer(p,clamp(tx,AX-HW+1,AX+HW-1),tz,false,h)}
 return steer(p,a.x,a.z,dist(p.x,p.z,a.x,a.z)>12,h)}
 // Deckung: zwischen Gegenspieler und eigenem Tor
 let m=p.mark;if(m&&!m.off){let gz=ownZ(t),dd=Math.max(1,dist(m.x,m.z,AX,gz)),k=1.7/dd;let tx=m.x+(AX-m.x)*k,tz=m.z+(gz-m.z)*k;if(p.fz<.3){tz=fromDepth(t,Math.min(depth8(t,tz),depth8(t,a.z)+.03))}return steer(p,tx*.72+a.x*.28,tz*.72+a.z*.28,dist(p.x,p.z,tx,tz)>7,h)}
 return steer(p,a.x,a.z,dist(p.x,p.z,a.x,a.z)>9,h)
}
function rolesFor(t){
 let q=round,b=PB,carrier=b.owner>=0?pros[b.owner]:null,list=pteam(t).filter(p=>p.k),r={support:[],chase:null,press:null,cover:null};
 let target=b.owner<0?(interceptAt(b)||b):b;
 let sorted=list.slice().sort((a,c)=>dist(a.x,a.z,target.x,target.z)-dist(c.x,c.z,target.x,target.z));
 if(b.owner<0){if(!(b.flight&&b.flight.target>=0&&pros[b.flight.target].team===t))r.chase=sorted[0];if(b.flight&&b.flight.team!==t&&sorted[1]&&dist(sorted[1].x,sorted[1].z,target.x,target.z)<9)r.cover=sorted[1]}
 else if(carrier.team!==t){r.press=sorted[0];r.cover=sorted[1];if(q.pressHelp&&t===0){r.press2=sorted.find(p=>p.idx!==q.sel&&p!==r.press)||sorted[1];if(r.press.idx===q.sel)r.press2=sorted[1]}
 let opps=pteam(1-t).filter(o=>o!==carrier&&o.k),free=list.filter(p=>p!==r.press&&p!==r.cover);for(let p of free)p.mark=null;
 for(let o of opps.sort((a,c)=>depth8(t,a.z)-depth8(t,c.z))){let best=null,d=15;for(let p of free){if(p.mark)continue;let a=anchor8(p),k=dist(a.x,a.z,o.x,o.z);if(k<d){d=k;best=p}}if(best)best.mark=o}}
 else{for(let p of list)p.mark=null;r.support=list.filter(p=>p!==carrier).sort((a,c)=>dist(a.x,a.z,carrier.x,carrier.z)-dist(c.x,c.z,carrier.x,carrier.z)).slice(0,2)}
 return r
}
let interceptCache=null;
function interceptAt(b){if(interceptCache&&interceptCache.at===round.tick)return interceptCache.p;let path=predict(30,.06),r=path.find(q=>q.y<1.3)??path.at(-1);interceptCache={at:round.tick,p:r};return r}
// Zweikämpfe
function standTackle(p){
 let c=PB.owner>=0?pros[PB.owner]:null;p.cool=.85;if(!c||c.team===p.team)return;
 let d=dist(p.x,p.z,PB.x,PB.z);if(d>1.55){p.stun=.25;return}
 let behind=Math.abs(wrap(Math.atan2(p.x-c.x,-(p.z-c.z))-c.yaw))>2.1,chance=.42+(p.st.def-c.st.drib)/100*.9-(d-.8)*.25+(c.speed>6.5?.12:0)-(behind?.12:0);
 if(Math.random()<chance){effect('kick',.45,.85);if(Math.random()<.6)gain8(p);else{c.noTouch=.4;let a=Math.random()*PI*2;kickBall(p,Math.sin(a)*4,.5,Math.cos(a)*4,'loose')}c.stun=.35}
 else{p.stun=.45;if(behind&&Math.random()<.4||Math.random()<.08)foul(p,c)}
}
function startSlide(p){
 if(p.slide>0||p.cool>0||p.k===0)return;p.slide=.66;p.slideV=Math.max(6.8,p.speed+1.5);p.cool=1.6;p.slideHit=false;effect('kick',.25,.6);sound(211,.17,'noise',.05)
}
function slideTick(p,h){
 p.slide-=h;if(p.slide<=0||p.slideHit)return;
 let fx=p.x+Math.sin(p.yaw)*.85,fz=p.z-Math.cos(p.yaw)*.85,c=PB.owner>=0?pros[PB.owner]:null;
 if(dist(fx,fz,PB.x,PB.z)<.85&&PB.y<.55&&(!c||c.team!==p.team)){p.slideHit=true;if(c){c.noTouch=.5;c.stun=.6}
 if(Math.random()<.35)gain8(p);else kickBall(p,Math.sin(p.yaw)*7+(Math.random()-.5)*3,.6,-Math.cos(p.yaw)*7+(Math.random()-.5)*3,'loose');return}
 for(let o of pteam(1-p.team)){if(dist(fx,fz,o.x,o.z)<.62&&(PB.owner===o.idx||dist(o.x,o.z,PB.x,PB.z)<3)){p.slideHit=true;o.stun=.9;let behind=Math.abs(wrap(Math.atan2(p.x-o.x,-(p.z-o.z))-o.yaw))>2.2;foul(p,o,behind?.6:.3);return}}
}
function foul(p,v,card=.18){
 let q=round;if(q.state!=='play')return;q.stats.fouls[p.team]++;whistle8();
 let last=pteam(p.team).filter(o=>depth8(v.team,o.z)>depth8(v.team,v.z)).length<=1&&depth8(v.team,v.z)>.6;
 let red=last&&Math.random()<.5,yellow=!red&&Math.random()<card+(last?.4:0);
 if(red||yellow&&p.yellow){p.off=true;q.stats.cards[p.team]++;banner('ROTE KARTE · '+p.name.toUpperCase(),2.4);effect('buh',p.team===1?.3:.8);if(q.sel===p.idx)q.sel=pteam(0)[1]?.idx??q.sel;p.x=AX-HW-6;p.z=AZ}
 else if(yellow){p.yellow=1;q.stats.cards[p.team]++;banner('GELBE KARTE · '+p.name.toUpperCase(),2);effect('buh',p.team===1?.35:.6)}
 else banner('FOUL',1.2);
 if(inBox(p.team,v.x,v.z)){setRestart('penalty',v.team,AX,goalZ(v.team)-q.dir[v.team]*11)}else setRestart('free',v.team,v.x,v.z)
}
// Spielunterbrechungen
function setRestart(type,team,x,z,note=''){
 let q=round;q.state='dead';q.freeze=type==='penalty'?2.2:type==='corner'?1.8:1.3;q.restart={type,team,x:clamp(x,AX-HW,AX+HW),z:clamp(z,AZ-HL,AZ+HL),note};
 PB.flight=null;if(PB.owner>=0){PB.owner=-1}PB.vx*=.2;PB.vz*=.2;
 if(type==='corner')q.stats.corners[team]++;
 banner({throw:'EINWURF',corner:'ECKE',goal:'ABSTOSS',free:note==='indirect'?'INDIREKTER FREISTOSS':'FREISTOSS',penalty:'ELFMETER!'}[type]+' · '+q.teams[team].short,1.6);
 if(type==='penalty'){q.excite=1;crowdReact('applaus')}
}
function restartSpot(){
 let r=round.restart,t=r.team;
 if(r.type==='goal')return {x:AX+(r.x>AX?1:-1)*5,z:ownZ(t)+round.dir[t]*5.5};
 if(r.type==='corner')return {x:AX+(r.x>AX?1:-1)*(HW-.3),z:goalZ(t)-round.dir[t]*.3};
 if(r.type==='throw')return {x:AX+(r.x>AX?1:-1)*(HW-.12),z:clamp(r.z,AZ-HL+1,AZ+HL-1)};
 return {x:r.x,z:r.z}
}
function restartTargets(){
 // Positionen während der Unterbrechung. Angreifer in den Strafraum bei Ecken, Mauer bei Freistößen.
 let q=round,r=q.restart,s=restartSpot(),t=r.team,out=new Map();
 let taker=r.type==='goal'?keeper8(t):r.type==='penalty'?(t===0?pros.find(p=>p.furkan&&!p.off)||nearestTo(pteam(t).filter(p=>p.k),s):pteam(t).filter(p=>p.k).sort((a,b)=>b.st.shoot-a.st.shoot)[0]):nearestTo(pteam(t).filter(p=>p.k),s);
 r.taker=taker;
 for(let p of pros){if(p.off||p.out)continue;let a=anchor8(p);
 if(r.type==='penalty'){if(p===taker)a={x:s.x,z:s.z-round.dir[t]*.9};else if(p.k===0&&p.team!==t)a={x:AX,z:goalZ(t)};else{let side=(p.idx%2?1:-1),ex=AX+side*(8+p.k%5*2.2);a={x:ex,z:goalZ(t)-round.dir[t]*(18+p.k%3)}}}
 else if(r.type==='corner'&&p.k){let gz=goalZ(t),d=round.dir[t];
 if(p.team===t&&p!==taker&&['ST','IV','ZM'].includes(p.role)&&p.k!==3){let spots=[[-3,6],[2.5,7.5],[0,10.5],[-5,9],[4.5,5.5]];let sp=spots[p.k%5];a={x:AX+sp[0],z:gz-d*sp[1]}}
 if(p.team!==t&&p.fz<.5){let near=[[-2,4],[2.5,6],[0,8],[-4.5,7],[4,9],[1,12]][p.k%6];a={x:AX+near[0],z:gz-d*near[1]}}}
 else if(r.type==='free'&&p.team!==t&&p.k&&p.fz<.5&&dist(s.x,s.z,AX,goalZ(t))<32){let gz=goalZ(t),ang=Math.atan2(AX-s.x,gz-s.z),slot={2:-1,3:0,6:1,7:2}[p.k];if(slot!==undefined&&(p.k<7||dist(s.x,s.z,AX,gz)<22)){a={x:s.x+Math.sin(ang)*9.15+Math.cos(ang)*slot*.62,z:s.z+Math.cos(ang)*9.15-Math.sin(ang)*slot*.62}}}
 if(p===taker)a={x:s.x-Math.sin(Math.atan2(AX-s.x,goalZ(t)-s.z))*.7,z:s.z-Math.cos(Math.atan2(AX-s.x,goalZ(t)-s.z))*.7};
 if(p.team!==t&&p!==taker){let rr=r.type==='throw'?2.5:r.type==='goal'?0:9.15,dd=dist(a.x,a.z,s.x,s.z);if(dd<rr){let ang=Math.atan2(a.x-s.x,a.z-s.z);a={x:s.x+Math.sin(ang)*rr,z:s.z+Math.cos(ang)*rr}}
 if(r.type==='goal'&&inBox(t,a.x,a.z))a={x:a.x,z:ownZ(t)+round.dir[t]*18}}
 out.set(p,a)}
 return out
}
function beginRestart(){
 let q=round,r=q.restart,s=restartSpot(),p=r.taker||restartTargets()&&r.taker;
 Object.assign(PB,{x:s.x,y:BR8,z:s.z,vx:0,vy:0,vz:0,spin:0,owner:-1,flight:null});
 if(r.type==='kickoff'){p=pros.find(o=>o.team===r.team&&o.k===9&&!o.off)||pteam(r.team)[1]}
 if(!p)p=pteam(r.team)[0];
 let ga=Math.atan2(AX-s.x,goalZ(r.team)-s.z);
 if(r.type==='throw'){p.x=s.x;p.z=s.z;p.yaw=Math.atan2(AX-s.x,0)}
 else if(r.type==='kickoff'){p.yaw=Math.atan2(0,round.dir[r.team])}
 else{p.x=s.x-Math.sin(ga)*.6;p.z=s.z-Math.cos(ga)*.6;p.yaw=Math.atan2(Math.sin(ga),-Math.cos(ga))}
 p.vx=p.vz=0;
 gain8(p,true);PB.owner=p.idx;q.poss=r.team;q.state='restart';q.restartT=0;q.taker=p;
 if(r.team===0&&!q.auto)q.sel=p.idx;
 whistle8()
}
function restartAI(p,h){
 let q=round,r=q.restart;q.restartT+=h;if(!r)return;
 let user=r.team===0&&!q.auto&&q.sel===p.idx;if(user&&q.restartT<7)return;
 if(q.restartT<(r.type==='penalty'?1.4:r.type==='kickoff'?.5:.9))return;
 let t=p.team,mates=pteam(t).filter(m=>m!==p&&m.k);
 if(r.type==='kickoff'){let m=nearestTo(mates,{x:p.x,z:p.z-round.dir[t]*8});groundPass(p,m,dist(p.x,p.z,m.x,m.z),.4,.02);return}
 if(r.type==='penalty'){let far=Math.random()<.5?-1:1;shootAt(p,AX+far*(GOALW-.6-Math.random()*1.2),.3+Math.random()*1.5,.6+Math.random()*.3);return}
 if(r.type==='corner'){let gz=goalZ(t),tz=gz-round.dir[t]*(5+Math.random()*7),tx=AX+(Math.random()-.5)*9;loftTo(p,tx,tz,'cross',-1,1.35);return}
 if(r.type==='free'&&r.note!=='indirect'&&dist(PB.x,PB.z,AX,goalZ(t))<28&&Math.random()<.55){let far=Math.random()<.5?-1:1;shootAt(p,AX+far*(GOALW-.5),1.4+Math.random()*.6,.75);if(PB.flight)PB.spin=far*round.dir[t]*-1.4;return}
 let m=mates.sort((a,b)=>{let sa=laneSafe(t,p.x,p.z,a.x,a.z)+depth8(t,a.z)*3,sb=laneSafe(t,p.x,p.z,b.x,b.z)+depth8(t,b.z)*3;return sb-sa})[0];
 if(!m)return;let d=dist(p.x,p.z,m.x,m.z);
 if(r.type==='throw'){let a=Math.atan2(m.x-PB.x,m.z-PB.z),v=clamp(5+d*.55,6,14);PB.y=2;kickBall(p,Math.sin(a)*v,2.5,Math.cos(a)*v,'throw',0,m.idx);return}
 if(r.type==='goal'&&Math.random()<.55){loftTo(p,AX+(Math.random()-.5)*30,AZ+round.dir[t]*(Math.random()*15),'lob',-1,2)}else if(d<30)groundPass(p,m,d);else loftTo(p,m.x,m.z,'lob',m.idx)
}
// Spieler-Eingabe
function stickWorld(){
 let [jx,jz]=vector();if(Math.hypot(jx,jz)<.06)return [0,0];
 let f=cam.getWorldDirection(V(0,0,0)),fl=Math.hypot(f.x,f.z)||1,fx=f.x/fl,fz=f.z/fl;
 return [-fz*jx+fx*-jz,fx*jx+fz*-jz]
}
function proInput(id,yes){
 let q=round,me=pros[q.sel];if(!me||q.ended)return;
 if(q.drill?.input?.(id,yes))return;
 let attack=PB.owner===me.idx||PB.owner>=0&&pros[PB.owner].team===0&&q.state==='restart'&&q.taker===me;
 if(yes){
 if(id==='change')return proSwitch();
 if(!attack&&(id==='tackle'||id==='shoot'))return startSlide(me);
 if(!attack&&id==='pass')return standTackle(me);
 if(!attack&&id==='through'){q.pressHelp=true;return}
 heldAt=t||.001;aimDrag={id,dx:0,dy:0};return}
 if(id==='through')q.pressHelp=false;
 if(!aimDrag||aimDrag.id!==id)return;let power=clamp((t-heldAt)/.9,.08,1);aimDrag=null;heldAt=0;
 if(PB.owner!==me.idx)return;
 userKick(me,id,power)
}
function userKick(me,id,power){
 let q=round,r=q.state==='restart'?q.restart:null,[wx,wz]=stickWorld(),hasDir=Math.hypot(wx,wz)>.2;
 if(!hasDir){wx=Math.sin(me.yaw);wz=-Math.cos(me.yaw)}
 let dl=Math.hypot(wx,wz);wx/=dl;wz/=dl;
 if(r?.type==='throw'){let m=pickMate(me,wx,wz),d=m?dist(me.x,me.z,m.x,m.z):12;let a=m?Math.atan2(m.x-PB.x,m.z-PB.z):Math.atan2(wx,wz),v=clamp(5+d*.55,6,10+power*7);PB.y=2;kickBall(me,Math.sin(a)*v,2.6,Math.cos(a)*v,'throw',0,m?m.idx:-1);return}
 if(id==='shoot'){let gz=goalZ(0),aimX;
 if(hasDir&&Math.sign(wz)===Math.sign(gz-me.z)&&Math.abs(wz)>.15){aimX=me.x+wx*(gz-me.z)/wz}else aimX=AX+(hasDir?Math.sign(wx)||1:(me.x>AX?-1:1))*1.8;
 aimX=clamp(aimX,AX-GOALW+.35,AX+GOALW-.35);shootAt(me,aimX,.25+power*power*1.9,power);return}
 if(id==='lob'){let gz=goalZ(0);if(dist(me.x,me.z,AX,gz)<24&&Math.sign(wz)===Math.sign(gz-me.z)){shootAt(me,clamp(me.x+wx*(gz-me.z)/(wz||1),AX-2.5,AX+2.5),2,power,true);return}
 let m=pickMate(me,wx,wz);if(m)loftTo(me,m.x+m.vx*.9,m.z+m.vz*.9,r?.type==='corner'||Math.abs(me.x-AX)>HW*.5?'cross':'lob',m.idx);else{let d=14+power*30;loftTo(me,me.x+wx*d,me.z+wz*d,'cross')}return}
 let m=pickMate(me,wx,wz);
 if(id==='through'&&m){let lead=6+power*10,tx=m.x+wx*lead*.35,tz=m.z+round.dir[0]*lead;let dd=dist(me.x,me.z,tx,tz),sp=clamp(groundSpeed(dd)*.95,9,24),e=(1-me.st.pass/100)*.12,a=Math.atan2(tx-PB.x,tz-PB.z)+(Math.random()-.5)*e;kickBall(me,Math.sin(a)*sp,.3,Math.cos(a)*sp,'through',0,m.idx);m.run=2;return}
 if(m){groundPass(me,m,dist(me.x,me.z,m.x,m.z),.8+power*.6)}else{let sp=10+power*12;kickBall(me,wx*sp,.3,wz*sp,'pass')}
}
function pickMate(me,wx,wz){
 let best=null,score=-9;for(let m of pteam(0)){if(m===me)continue;let dx=m.x-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz);if(d<2.5)continue;let c=(dx*wx+dz*wz)/d;if(c<.55)continue;let s=c*1.6-d/55+(m.k===0?-.6:0);if(s>score){score=s;best=m}}return best
}
function proSwitch(target=null){
 let q=round,me=pros[q.sel];let list=pteam(0).filter(p=>p.k&&p!==me);if(!list.length)return;
 let b=PB.owner<0?(interceptAt(PB)||PB):PB;let n=target||list.sort((a,c)=>dist(a.x,a.z,b.x,b.z)-dist(c.x,c.z,b.x,b.z))[0];
 if(n){q.sel=n.idx;q.lastSwitch=t;sound(720,.06)}
}
function proTap(x,y){
 let q=round,me=pros[q.sel],near=null,min=H*.075;
 for(let p of pteam(0)){let [u,v,w]=project(p.x,1,p.z),d=xy(u-x,v-y);if(d<min&&w>0&&w<1){min=d;near=p}}
 if(!near)return;
 if(PB.owner===me.idx&&near!==me){if(q.state==='restart'&&q.restart?.type==='throw'){userKick(me,'pass',.5);return}groundPass(me,near,dist(me.x,me.z,near.x,near.z),1)}
 else if(PB.owner<0||pros[PB.owner].team===1)proSwitch(near)
}
// Hauptschleife
function proStep(dt){
 let q=round;if(q.ended)return;
 let n=Math.max(1,Math.ceil(dt/.017));for(let i=0;i<n&&!q.ended;i++)proTick(dt/n);
 proView()
}
function proTick(h){
 let q=round,b=PB;q.tick=(q.tick||0)+1;
 q.excite=Math.max(.12,q.excite-h*.12);q.chant-=h;
 for(let p of pros){p.cool-=h;p.kickT-=h;p.noTouch-=h;p.stun-=h;p.jump=Math.max(0,p.jump-h);if(p.dive>0){p.dive-=h;if(p.dive<=0)p.diveV=0}}
 if(q.drill)q.drill.tick?.(h);
 if(q.state==='dead'||q.state==='goal'||q.state==='half'){
 q.freeze-=h;let targets=q.state==='dead'&&q.restart&&q.restart.type!=='kickoff'?restartTargets():null;
 for(let p of pros){if(p.off||p.out)continue;let a=targets?.get(p);if(q.state==='goal'&&q.celebrate){let c=q.celebrate;a=p.team===c.team?{x:c.x+(p.k%3-1)*1.4,z:c.z+(p.k%4-1.5)*1.2}:anchor8(p)}
 if(a){let [vx,vz,s]=steer(p,a.x,a.z,q.state==='goal',h);moveP(p,vx,vz,s,h)}else moveP(p,0,0,false,h)}
 if(PB.owner<0)ballPhysics(h);
 if(q.freeze<=0){if(q.state==='half'){secondHalf();return}if(q.state==='goal'){if(q.goldenEnd)return proFinish();kickoff(1-q.lastGoal);return}beginRestart()}
 return}
 if(q.state==='play'){q.clock+=h;if(q.poss>=0)q.stats.poss[q.poss]+=h}
 if(!q.drill&&q.state==='play'&&!(b.flight&&b.flight.kind==='shot')){
 if(!q.secondHalf&&q.clock>=q.secs/2)return halftime();
 if(q.clock>=q.secs&&!q.extra){if(q.kind==='derby'&&q.score[0]===q.score[1]){q.extra=true;q.golden=true;banner('VERLÄNGERUNG · GOLDEN GOAL',3);whistle8(2);msg('Unentschieden · Das nächste Tor entscheidet',3500)}else return fullTime()}}
 // Rollen und Bewegung
 let r0=rolesFor(0),r1=rolesFor(1),me=pros[q.sel];
 if(!q.auto&&!q.drill&&me&&q.state==='play'&&PB.owner>=0&&pros[PB.owner].team===1&&t-q.lastSwitch>1.2){let best=r0.press;if(best&&best!==me&&dist(me.x,me.z,b.x,b.z)>dist(best.x,best.z,b.x,b.z)+4){q.sel=best.idx}}
 if(!q.auto&&!q.drill&&me&&PB.owner<0&&q.state==='play'&&t-q.lastSwitch>.8&&b.flight&&b.flight.team===1&&r0.chase&&r0.chase!==me&&dist(me.x,me.z,b.x,b.z)>12)q.sel=r0.chase.idx;
 me=pros[q.sel];let rt=q.state==='restart'&&q.restart&&q.restart.type!=='kickoff'?restartTargets():null;
 for(let p of pros){
 if(p.off||p.out)continue;let [vx,vz,s]=[0,0,false];
 if(p.slide>0){slideTick(p,h);moveP(p,0,0,false,h);continue}
 if(q.state==='restart'&&PB.owner===p.idx){restartAI(p,h);moveP(p,0,0,false,h);continue}
 if(q.state==='restart'&&q.restart?.type==='kickoff'){moveP(p,0,0,false,h);continue}
 if(rt&&(p!==me||q.auto)){let tg=rt.get(p);if(tg)[vx,vz,s]=steer(p,tg.x,tg.z,false,h);moveP(p,vx,vz,s,h);continue}
 let roles=p.team?r1:r0,ov=q.drill?.ai&&(p!==me||q.auto)?q.drill.ai(p,h):null;
 if(ov)[vx,vz,s]=ov;
 else if(p===me&&!q.auto){let [wx,wz]=stickWorld(),top=vmax(p),sp=sprinting()&&p.stamina>.05?top:top*.66;vx=wx*sp;vz=wz*sp;s=sprinting();
 if(Math.hypot(wx,wz)<.06&&PB.owner<0&&PB.flight?.target===p.idx&&!q.drill?.lock){let path=predict(30,.05),pt=interceptPoint(p,path);[vx,vz,s]=steer(p,pt.x,pt.z,true,h)}if(q.drill?.lock&&PB.owner===p.idx){vx=vz=0;if(Math.hypot(wx,wz)>.2)p.yaw+=wrap(Math.atan2(wx,-wz)-p.yaw)*Math.min(1,h*4)}}
 else if(p.k===0)[vx,vz,s]=keeperAI(p,h);
 else if(PB.owner===p.idx){if(q.state==='play')[vx,vz,s]=carrierAI(p,h)}
 else [vx,vz,s]=offBallAI(p,h,roles);
 moveP(p,vx,vz,s,h)}
 separate();
 // Ball am Fuß oder frei
 if(q.drill?.noBall)return;
 if(b.owner>=0){let p=pros[b.owner],fwd=.52+Math.min(.55,p.speed*.07);let tx=p.x+Math.sin(p.yaw)*fwd,tz=p.z-Math.cos(p.yaw)*fwd,k=Math.min(1,h*(9+p.st.drib*.08));
 if(p.k===0&&p.hold>0){tx=p.x+Math.sin(p.yaw)*.35;tz=p.z-Math.cos(p.yaw)*.35;b.y=1.05}else b.y=BR8;
 if(q.state==='restart'&&q.restart?.type==='throw'){b.y=2.05;tx=p.x;tz=p.z}
 b.x+=(tx-b.x)*k;b.z+=(tz-b.z)*k;b.vx=p.vx;b.vz=p.vz;b.roll+=p.speed*h/BR8}
 else{ballPhysics(h);if(b.flight)b.flight.age+=h;
 for(let k of [keeper8(0),keeper8(1)])if(k&&b.flight?.kind==='shot'&&b.flight.team!==k.team)saveCheck(k,b.flight);
 if(q.state==='play')looseBall()}
 if(q.state!=='play')return;
 // Tor, Aus, Ecke, Abstoß
 if(Math.abs(b.z-AZ)>HL+BR8){let end=s8(b.z),scorer=q.dir[0]===end?0:1;
 if(Math.abs(b.x-AX)<GOALW-.05&&b.y<GOALH)return goal8(scorer);
 if(q.drill)return q.drill.out?.();
 if(b.flight?.kind==='shot'&&Math.abs(b.x-AX)<GOALW+2.6&&b.y<GOALH+1.6){crowdReact('oh');banner('KNAPP VORBEI',1)}
 let defender=1-scorer;if(b.lastTeam===defender)return setRestart('corner',scorer,b.x,b.z);return setRestart('goal',defender,b.x,b.z)}
 if(Math.abs(b.x-AX)>HW+BR8&&!(b.flight?.kind==='throw'&&b.flight.age<.3)){if(q.drill)return q.drill.out?.();return setRestart('throw',1-b.lastTeam,b.x,b.z)}
 // Stimmung
 if(b.owner>=0){let p=pros[b.owner],dg=dist(p.x,p.z,AX,goalZ(p.team));if(dg<26)q.excite=Math.max(q.excite,.45+(26-dg)/60);if(p.team===0&&depth8(0,p.z)>.6&&q.chant<-18)q.chant=22}
 if(q.chant<-40)q.chant=18
}
function goal8(team){
 let q=round,b=PB,f=b.flight,ls=q.lastShot,scorer=f&&f.team===team?pros[f.by]:b.lastTeam===team?pros[b.last]:ls&&ls.team===team&&t-ls.at<5?pros[ls.idx]:b.last>=0?pros[b.last]:null;
 if(q.drill)return q.drill.goal?.(team,f);
 q.score[team]++;q.state='goal';q.freeze=4.4;q.lastGoal=team;q.excite=1;q.chant=team===0?24:q.chant;
 let net=arenaNets.find(n=>s8(b.z)===n.s);if(net)net.bulge=1;
 let own=scorer&&scorer.team!==team,min=minute8();
 q.scorers.push({team,name:scorer?scorer.name+(own?' (ET)':''):'?',min});
 if(team===0){q.goals+=scorer?.furkan?1:0;if(!net8())calendar().tally++;}
 banner((team===0?'TOR FÜR '+q.teams[0].name.toUpperCase():'TOR · '+q.teams[1].short)+'   ·   '+(scorer?scorer.name:'')+' '+min+'′',3.6);
 effect('netz',.9);whistle8();setTimeout(()=>effect(team===0?'jubel':'buh',team===0?1:.55,team===0?1:1.05),120);if(team===1)setTimeout(()=>effect('jubel',.22,1.12),200);
 q.celebrate={team,x:AX+(b.x>AX?1:-1)*(HW-2),z:AZ+s8(b.z)*(HL-3)};
 scoreBoard([q.teams[0].short,q.teams[1].short],q.score,min+'′');
 if(q.golden)q.goldenEnd=true;
 persist()
}
const net8=()=>!!net;
function minute8(){let q=round,m=q.clock/q.secs*90;return Math.min(q.extra?120:90,Math.floor(m)+1)}
function halftime(){let q=round;q.secondHalf=true;q.state='half';q.freeze=3.2;whistle8(2);banner('HALBZEIT   '+q.score.join(' : '),3);effect('applaus',.6)}
function secondHalf(){let q=round;q.dir=[-q.dir[0],-q.dir[1]];kickoff(1);banner('2. HALBZEIT',1.6)}
function fullTime(){let q=round;q.state='end';q.ended=true;whistle8(3);setTimeout(()=>effect(q.score[0]>=q.score[1]?'jubel':'buh',q.score[0]>q.score[1]?.8:.45,.92),600);setTimeout(proFinish,1500)}
function proWhistle(){let q=round;if(q.drill)return q.drill.end?.();q.ended=true;proFinish()}
function proFinish(){
 let q=round;if(q.done)return;q.done=true;q.ended=true;q.state='end';
 let [x,y]=q.score,s=q.stats,tot=s.poss[0]+s.poss[1]||1,pct=Math.round(100*s.poss[0]/tot);
 save.fit=Math.max(0,fitness()-22);
 let lines='<div class="sheet" style="grid-template-columns:1fr auto 1fr;font-size:3.6vh;gap:.4vh 2vh">'+[['Ballbesitz',pct+' %',(100-pct)+' %'],['Schüsse',s.shots[0],s.shots[1]],['aufs Tor',s.onT[0],s.onT[1]],['Pässe angekommen',s.pass[0]?Math.round(100*s.passOk[0]/s.pass[0])+' %':'–',s.pass[1]?Math.round(100*s.passOk[1]/s.pass[1])+' %':'–'],['Ecken',s.corners[0],s.corners[1]],['Fouls',s.fouls[0],s.fouls[1]],['Abseits',s.off[0],s.off[1]]].map(([n,a,b])=>'<b style="text-align:right">'+a+'</b><span style="text-align:center">'+n+'</span><b>'+b+'</b>').join('')+'</div>';
 let goals=q.scorers.map(g=>(g.team?'◦ ':'● ')+g.name+' '+g.min+'′').join(' · ')||'Keine Tore';
 if(q.kind==='league'){let line=settle(x,y,q.teams[1].name,false);
 return tip('Abpfiff  '+x+' : '+y,q.teams[0].name+' – '+q.teams[1].name+'<br>'+goals+'<br><small>'+line+'</small>'+lines,btn('Weiter',()=>{proExit()},'main')+btn('Tabelle',()=>{proExit();tableUI(close)}),'Grenzlandstadion · '+divisions[saison().level])}
 storyEnd({kind:q.kind,score:q.score,goals:q.goals,extra:lines,list:goals})
}
function proExit(){
 round.ended=true;mode='road';readyWorld();visit=true;P.drive=null;objective=null;Object.assign(P,{x:stadiumGate.x,z:stadiumGate.z+2.5,yaw:0,pit:.08});skyTime(0);close();showFrame()
}
// Bild
function proView(){
 let q=round,b=PB;
 for(let p of pros){if(p.off||p.out)continue;
 let anim=p.dive>0?5:p.kickT>0?4:p.slide>0?2:p.k===0&&b.owner===p.idx&&p.hold>0?3:q.state==='restart'&&q.restart?.type==='throw'&&b.owner===p.idx?5:p.speed>4.6?2:p.speed>.6?1:0;
 let y=p.dive>0?Math.sin(PI*p.dive/.7)*(.25+p.diveY*.5):p.jump>0?Math.sin(PI*p.jump/.45)*.35:0,roll=p.dive>0?Math.sin(PI*p.dive/.7)*1.1*(p.diveDir||1):0;
 pose(p,p.x,p.z,p.dive>0?Math.atan2(0,round.dir[p.team]):p.yaw,anim,y,roll);
 let act=p.actions[anim];if(act)act.timeScale=anim===2?clamp(p.speed/7,.6,1.25):anim===1?clamp(p.speed/2.2,.5,1.6):1;
 if(p.slide<=0){p.body.position.y=0;if(p.dive<=0)p.body.rotation.x=0}}
 if(proRef){let tx=b.x-9*Math.sign(b.x-AX||1),tz=b.z-q.dir[0]*4;proRef.rx??=AX;proRef.rz??=AZ;let k=Math.min(1,frameDt*1.6),ox=proRef.rx,oz=proRef.rz;proRef.rx+=(tx-proRef.rx)*k;proRef.rz+=(tz-proRef.rz)*k;let sp=Math.hypot(proRef.rx-ox,proRef.rz-oz)/Math.max(.001,frameDt);pose(proRef,proRef.rx,proRef.rz,Math.atan2(b.x-proRef.rx,-(b.z-proRef.rz)),sp>4?2:sp>.5?1:0)}
 disc.visible=true;ballMesh.visible=!q.drill?.noBall;let me=pros[q.sel];if(me&&!q.auto){disc.position.set(me.x,.06,me.z);disc.visible=true}else disc.visible=false;
 ballMesh.position.set(b.x,b.y,b.z);ballMesh.rotation.x=b.roll;ballMesh.rotation.y=Math.atan2(b.vx,b.vz);
 // Fernsehkamera von der Haupttribüne
 let cfg=[[28,14,40],[21,10.5,44],[38,19,36]][save.proCam||0];
 let lead=clamp(b.vz*.3,-7,7),cz=clamp(b.z+lead,AZ-HL+12,AZ+HL-12),cx=clamp(b.x,AX-HW+4,AX+HW-4);
 if(q.drill?.cam){[cx,cz]=q.drill.cam()}
 q.camX??=cx;q.camZ??=cz;let k=1-Math.exp(-Math.max(.01,frameDt)*2.6);q.camX=mix(q.camX,cx,k);q.camZ=mix(q.camZ,cz,k);
 let camX=Math.max(AX-HW-12.5,q.camX-cfg[0]);
 if(q.intro>0){q.intro-=frameDt;let f=clamp(1-q.intro/4.2,0,1),e=f*f*(3-2*f),a=-1.1+e*1.1;let wx=AX-Math.cos(a)*95,wz=AZ+Math.sin(a)*95;look(mix(wx,camX,e),mix(38,cfg[1],e),mix(wz,q.camZ,e),mix(AX,q.camX+2,e),.4,mix(AZ,q.camZ,e),mix(52,cfg[2],e))}
 else look(camX,cfg[1],q.camZ,q.camX+2,.4,q.camZ,cfg[2]);
 let m=minute8();if(m!==q.minuteShown){q.minuteShown=m;if(!q.drill)scoreBoard([q.teams[0].short,q.teams[1].short],q.score,m+'′')}
}
function proHud(L){
 let q=round,C=W/2,me=pros[q.sel];
 if(q.drill?.hud)q.drill.hud(L);
 else{rect(L*4,L*4,L*66,L*10,'#071b19e8');rect(L*4,L*4,L*.83,L*10,lime);
 txt(q.teams[0].short+'   '+q.score.join('  :  ')+'   '+q.teams[1].short,L*30,L*9,5.4*L);
 txt(q.extra?'GG':Math.min(q.extra?120:90,Math.floor(q.clock/q.secs*90))+'′',L*61,L*9,4.6*L,lime)}
 if(me&&!q.auto&&!me.off){let [x,y,z]=project(me.x,2.25,me.z);if(z>0&&z<1){arrow(x,y,L*1.4,PI,lime);txt(me.name.split(' ')[0].toUpperCase()+' '+me.num,x,y-L*3.4,L*2.9,'#fff');rect(x-L*5,y-L*1.6,L*10,L*.7,'#0a1a1bcc');rect(x-L*5,y-L*1.6,L*10*me.stamina,L*.7,me.stamina>.35?lime:'#ff8b67')}}
 if(aimDrag&&heldAt){rect(C-17*L,H-13*L,34*L,L*2,'#0a1a1b');rect(C-17*L,H-13*L,34*L*clamp((t-heldAt)/.9,.05,1),2*L,aimDrag.id==='shoot'?lime:'#65f2fe')}
 if(q.banner&&q.banner.until>t){let s=q.banner.s,w=Math.min(W*.8,(s.length*2.35+8)*L);rect(C-w/2,H*.2,w,L*8,'#061416e6');txt(s,C,H*.2+L*4,L*4.6,s.startsWith('TOR')?lime:'#fff')}
 // Übersichtskarte unten in der Mitte
 if(!q.drill||q.drill.radar){let rw=L*34,rh=rw*68/105,rx=C-rw/2,ry=H-rh-L*2.2;
 rect(rx,ry,rw,rh,'#0d3b23b8');c.strokeStyle='#ffffff70';c.lineWidth=1;c.strokeRect(rx,ry,rw,rh);segment(C,ry,C,ry+rh,'#ffffff50',1);
 let px=(z)=>rx+(z-AZ+HL)/(2*HL)*rw,py=(x)=>ry+(1-(x-AX+HW)/(2*HW))*rh;
 for(let p of pros){if(p.off||p.out)continue;dot(px(p.z),py(p.x),L*(p.idx===q.sel?1.1:.75),p.idx===q.sel?lime:'#'+new T.Color(p.k===0?q.teams[p.team].gk:q.teams[p.team].kit).getHexString())}
 dot(px(PB.z),py(PB.x),L*.62,'#fff')}
 let [bx,by,bz]=project(PB.x,PB.y,PB.z);if(!q.drill?.noBall&&(bz>1||bx<0||bx>W||by<0||by>H))arrow(clamp(bx,6*L,W-6*L),clamp(by,8*L,H-8*L),2*L,Math.atan2(bx-W/2,-(by-H/2))*(bz>1?-1:1),'#fff');
 if(q.intro>0)txt(q.teams[0].name.toUpperCase()+'   –   '+q.teams[1].name.toUpperCase(),C,H*.32,L*5.4,lime),txt('GRENZLANDSTADION  ·  '+(q.kind==='league'?divisions[saison().level].toUpperCase():q.kind==='derby'?'STADTDERBY':'HEIMSPIEL')+'  ·  '+q.crowd+' ZUSCHAUER',C,H*.41,L*3.4);
 if(q.state==='restart'&&q.restart?.team===0&&q.taker&&q.taker.idx===q.sel)txt({throw:'EINWURF · PASS ODER ANTIPPEN',corner:'ECKE · FLANKE ODER PASS',goal:'ABSTOSS',free:'FREISTOSS · SCHUSS ODER PASS',penalty:'ELFMETER · RICHTUNG HALTEN UND SCHIESSEN',kickoff:'ANSTOSS · PASS'}[q.restart.type]||'',C,H*.31,L*3.6,lime)
}
function proKeys(){
 let q=round,me=pros[q.sel],has=me&&PB.owner===me.idx,def=!has&&!(q.state==='restart');
 let set=(id,s,hide=false)=>{let e=$(id);if(!e)return;e.hidden=hide&&!down[id];if(e.textContent!==s)e.textContent=s};
 if(q.drill?.keys)return q.drill.keys(set,has);
 let r=q.state==='restart'?q.restart?.type:'';
 set('shoot',has?(r==='throw'?'Wurf':'Schuss'):'Grätsche');
 set('pass',has?(r==='throw'?'Kurz':'Pass'):'Tackling',!has&&PB.owner>=0&&pros[PB.owner].team===0);
 set('through',has?'Steil':'Pressing',!has&&!(PB.owner>=0&&pros[PB.owner].team===1));
 set('lob',r==='corner'?'Flanke':'Hoch',!has);
 set('change','Wechsel',has)
}
function proControls(add){add('shoot','Schuss',6,11,true);add('pass','Pass',28,6);add('through','Steil',25,24);add('lob','Hoch',8,33);add('change','Wechsel',44,20)}
// Torjubel, Stöhnen, Pfiffe der Zuschauer
function crowdReact(kind){
 let q=round;if(!q?.pro||q.kind==='training'||q.drill)return;if(t<(q.reactAt||0))return;q.reactAt=t+1.2;
 if(kind==='oh')effect('oh',.55+Math.min(.4,q.crowd/12000));if(kind==='applaus')effect('applaus',.45)
}
