const divisions=['Kreisliga','Bezirksliga','Landesliga','Oberliga'];
// V9 · Eine Liga mit acht Vereinen, sieben Spieltagen und echter Tabelle. Platz 1 und 2 steigen auf, 7 und 8 ab.
const leagueClubs=[
 ['SC Odenkirchen','TuS Wickrath','SV Giesenkirchen','DJK Mülfort','FC Hockstein','SpVg Hardterbroich','BW Geneicken'],
 ['SV Viersen-Süd','FC Korschenbroich','TuS Jüchen','SC Dülken','VfR Neersen','DJK Kaldenkirchen','SV Schiefbahn'],
 ['SC Krefeld-Nord','TuS Grevenbroich','VfB Neuss-Süd','FC Erkelenz','SV Wegberg','Union Kempen','SF Nettetal'],
 ['TuS Düsseldorf-Ost','SC Duisburg-Süd','FC Moers-Asberg','SV Velbert-Mitte','SG Ratingen-West','VfL Hilden','SC Wuppertal-Ost']];
const kitPool=[0xb12e27,0x1d4fa0,0xf2d230,0x6b2a8c,0xe8e8e2,0x1b1f24,0xe36a1c,0x7a1f2f,0x2a8fd4];
const marketPool=[['Efe Kaya','ST',75,310],['Noah Brandt','TW',78,390],['Miro Sahin','ZM',82,550],['Toni Braun','IV',84,610],['Kaan Demir','ST',89,860],['Nico Blum','ZM',91,990]];
function shortOf(n){
 let w=String(n).replace(/[^A-Za-zÄÖÜäöüß\- ]/g,'').split(/[\s-]+/).filter(x=>x&&!/^(SC|SV|FC|TuS|DJK|SpVg|BW|RW|VfR|VfB|VfL|SG|SF|SpVgg|Union|Sportfreunde|Borussia|Rot|Weiß|Blau)$/i.test(x));
 return ((w[0]||String(n)).replace(/[^A-Za-zÄÖÜäöü]/g,'').slice(0,3)||'RHE').toUpperCase()
}
function myClub(){
 if(!save.clubName){save.clubName=save.club?clubNames[save.club]:'SV Rheydt 09';persist()}
 if(save.clubShortOf!==save.clubName){save.clubShort=shortOf(save.clubName);save.clubShortOf=save.clubName}
 return {name:save.clubName,short:save.clubShort||shortOf(save.clubName),color:clubColors[save.colors||0]}
}
function saison(){
 let a=save.season??={level:0,n:1,played:0,pts:0,form:0,bought:[],log:[]};
 if(!a.table||a.table.length!==8||a.days!==7)newTable(a);
 return a
}
function newTable(a){
 let old=clamp(a.played||0,0,6);a.days=7;a.table=Array.from({length:8},(_,id)=>({id,sp:0,s:0,u:0,n:0,tf:0,tg:0,pts:0}));
 if(old){let me=a.table[0],w=Math.min(old,Math.floor((a.pts||0)/3)),d=Math.min(old-w,(a.pts||0)-w*3);Object.assign(me,{sp:old,s:w,u:d,n:old-w-d,pts:w*3+d});for(let r=0;r<old;r++)simRound(a,r)}
 a.played=old;a.pts=a.table[0].pts
}
function fixtures(r){
 let rest=[1,2,3,4,5,6,7],rot=rest.slice(r%7).concat(rest.slice(0,r%7)),list=[0,...rot],pairs=[];
 for(let i=0;i<4;i++)pairs.push([list[i],list[7-i]]);return pairs
}
function clubPower(a,id){return 57+a.level*6+((id*37+a.n*11)%9)-3}
function clubName(id,a=saison()){return id?leagueClubs[a.level][id-1]:myClub().name}
function opp(){
 let a=saison(),id=fixtures(Math.min(a.played,6))[0][1],name=clubName(id,a);
 return {id,name,short:shortOf(name),power:clubPower(a,id),color:kitPool[(id+a.level*2)%kitPool.length]}
}
function record(a,id,gf,ga){let e=a.table[id];e.sp++;e.tf+=gf;e.tg+=ga;if(gf>ga){e.s++;e.pts+=3}else if(gf===ga){e.u++;e.pts++}else e.n++}
function simRound(a,r){for(let [h,g] of fixtures(r)){if(!h||!g)continue;let [x,y]=simulate(clubPower(a,h)+2,clubPower(a,g));record(a,h,x,y);record(a,g,y,x)}}
function standings(a=saison()){return a.table.slice().sort((p,q)=>q.pts-p.pts||(q.tf-q.tg)-(p.tf-p.tg)||q.tf-p.tf||p.id-q.id)}
function rank(a=saison()){return standings(a).findIndex(e=>e.id===0)+1}
function strength(){let a=saison();return 60+a.level*3+squad().reduce((s,name)=>s+((marketPool.find(p=>p[0]===name)?.[2]||61)-61)/5,0)+a.form*1.6+(furkanOVR()-65)*.35}
function transfers(){
 let a=saison();
 tip('Transfermarkt','Startelf · Furkan 12 · '+squad().filter(n=>n!=='Furkan').join(' · ')+'<br>Der stärkste Spieler je Position spielt. Furkan steht immer in der Startelf. Verkauf zum halben Preis.','<div class="sheet">'+marketPool.map(([name,pos,r,cost],i)=>{
 let have=a.bought.includes(i),fee=have?Math.floor(cost/2):cost;
 return btn(name+' · '+pos+' '+r+' <span>'+(have?'Verkaufen':'Kaufen')+' '+fee+' €</span>',()=>{
 if(have){a.bought=a.bought.filter(k=>k!==i);save.money+=fee}
 else{if(save.money<fee)return msg('Zu wenig Bargeld');save.money-=fee;a.bought.push(i)}
 persist();transfers()},have?'main':'')}).join('')+btn('Büro verlassen',close)+'</div>',statusLine())
}
function simulate(a,b){
 let goals=(k)=>{let n=0;for(let i=0;i<7;i++)n+=Number(Math.random()<clamp(.213+k*.005,.065,.51));return n};
 return [goals(a-b),goals(b-a)]
}
function settle(x,y,name,sim){
 let a=saison(),o=opp(),points=x>y?3:x===y?1:0,cash=(points===3?175:points?68:22)+(sim?0:30*x),xp=sim?30:70+x*10;
 record(a,0,x,y);record(a,o.id,y,x);simRound(a,a.played);
 a.log.push((name||o.name)+' '+x+'–'+y);a.log=a.log.slice(-6);a.played++;a.pts=a.table[0].pts;a.form=clamp(a.form+(points===3?1:points===0?-1:0),-4,4);
 let detail='+'+points+' Pkt. · Platz '+rank(a)+' · '+a.pts+' Pkt.';
 if(!sim)save.goals+=x;
 if(a.played>=7){
 let pos=rank(a),change=pos<=2&&a.level<3?1:pos>=7&&a.level>0?-1:0;
 detail+=' · '+(pos===1?(change>0?'Meister · Aufstieg':'Meister'):change>0?'Aufstieg':change<0?'Abstieg':'Klassenerhalt')+' in die '+divisions[clamp(a.level+change,0,3)];
 cash+=pos===1?650:change>0?450:change===0?150:0;
 a.last={level:a.level,pos,n:a.n};a.n++;a.level=clamp(a.level+change,0,3);a.played=0;a.pts=0;a.table=null;newTable(a)
 }
 grant(cash,xp);return detail+' · +'+cash+' € · +'+xp+' XP'
}
function seasonResult(x,y,name,sim){
 let line=settle(x,y,name,sim);
 mode='road';readyWorld();visit=true;P.drive=null;objective=null;close();showFrame();msg(name+'   '+x+' : '+y+'   /   '+line,5200)
}
// V9 · Spielerprofil von Furkan 12. Training verbessert Werte, kostet Frische und bringt kein Geld.
save.pro??={tempo:67,schuss:65,pass:61,dribbling:66,ausdauer:63,prog:{}};save.fit??=100;save.fitAt??=Date.now();
const proSkills=[['tempo','Tempo'],['schuss','Schuss'],['pass','Passen'],['dribbling','Dribbling'],['ausdauer','Ausdauer']];
function fitness(){let now=Date.now();save.fit=clamp((save.fit??100)+(now-(save.fitAt||now))/90000,0,100);save.fitAt=now;return save.fit}
function furkanOVR(){let p=save.pro;return Math.round(p.tempo*.2+p.schuss*.27+p.pass*.15+p.dribbling*.24+p.ausdauer*.14)}
function needFor(v){return 40+(v-60)*3}
function improve(gains,cost=15){
 let f=fitness(),mul=.3+.7*f/100,out=[],p=save.pro;
 for(let [k,v] of Object.entries(gains)){if(!(v>0))continue;p.prog[k]=(p.prog[k]||0)+v*mul;let up=0;
 while(p[k]<95&&p.prog[k]>=needFor(p[k])){p.prog[k]-=needFor(p[k]);p[k]++;up++}
 let name=proSkills.find(q=>q[0]===k)[1];out.push(up?name+' +'+up+' → '+p[k]:name+' '+Math.min(99,Math.round(100*p.prog[k]/needFor(p[k])))+' %')}
 save.fit=Math.max(0,f-cost);persist();return out.join(' · ')+(f<45?' · müde, wirkt schwächer':'')
}
function bar8(v){let n=Math.round(clamp(v,0,1)*10);return '▰'.repeat(n)+'▱'.repeat(10-n)}
function profileUI(back=leagueUI){
 let p=save.pro,f=Math.round(fitness());
 handset('<h3>Furkan 12</h3><div class="list8"><article>Sturm · Gesamt <strong>'+furkanOVR()+'</strong>Frische '+f+' %   '+bar8(f/100)+'</article>'+proSkills.map(([k,n])=>'<article>'+n+' <b style="float:right">'+p[k]+'</b><br><span style="letter-spacing:.1em">'+bar8((p.prog[k]||0)/needFor(p[k]))+'</span></article>').join('')+'<article>Training am Platz neben dem Grenzlandstadion: Slalom für Dribbling, Torschuss, Passspiel und Sprints für Tempo und Ausdauer. Schlaf zu Hause füllt die Frische auf.</article></div>'+btn('Zurück',back,'return8'),back)
}
function tableUI(back=leagueUI){
 let a=saison(),me=myClub();
 handset('<h3>'+divisions[a.level]+'</h3><div class="list8">'+standings(a).map((e,i)=>'<button style="'+(e.id?'':'background:#2f5d24c4')+'"><span>'+(i+1)+'. '+clubName(e.id,a)+'</span><b>'+e.sp+' Sp · '+(e.tf-e.tg>0?'+':'')+(e.tf-e.tg)+' · '+e.pts+'</b></button>').join('')+'<article>Spieltag '+Math.min(a.played+1,7)+' von 7 · Platz 1 und 2 steigen auf'+(a.level?', 7 und 8 steigen ab':'')+'.</article></div>'+btn('Zurück',back,'return8'),back)
}
const leaguePvP=()=>inHub()&&net.plan.kind==='league';
function awayTick(p,dt){
 let n=net,b=n.peer,v=b?.v||[0,0],cmd=b?.cmd;
 if(xy(...v)>.08)stepTo(p,p.x+hold(v[0],1),p.z+hold(v[1],1),dt*(b.fast?9.6:6.14));
 if(!cmd||cmd.s<=n.seen)return;n.seen=cmd.s;
 if(cmd.kind==='switch'){n.away=clamp(Math.floor(cmd.target),5,8);return}
 if(cmd.kind==='slide'&&owner<5)beginSlide(p,v);
 if(owner!==p.idx)return;
 if(cmd.kind==='pass'&&cmd.target){let j=cmd.target.i;
 if(j===-1||[5,6,7,8].includes(j))sendPass(cmd.target)}
 if(cmd.kind==='shoot')strike(hold(cmd.v[0],1),hold(cmd.v[1],1),clamp(cmd.k,.12,1));
 if(cmd.kind==='target'){kick(clamp(cmd.target.x,home.x-4,home.x+4),home.z+round.l,29,.49,-1,true);flight.endY=clamp(cmd.target.y,.22,2.8)}
}
function clubSet(){
 let c=myClub();return {club:save.club||0,name:c.name,short:c.short,power:strength(),colors:save.colors||0}
}
function teamStats(v){
 let name=String(v?.name||clubNames[clamp(Math.floor(+v?.club||0),0,3)]).replace(/[<>&"'`]/g,'').slice(0,20)||'Gast';
 return {club:clamp(Math.floor(+v?.club||0),0,3),name,short:shortOf(String(v?.short||name)).slice(0,3),power:clamp(+v?.power||62,55,98),colors:clamp(Math.floor(+v?.colors||0),0,3)}
}
function raidNow(){return inHub()&&net.plan.kind==='raid'&&inside?.raid}
function stake(){
 let s=save.security;
 return {cash:Math.min(500,Math.ceil(save.vault*[.25,.15,.08][s])),gun:save.stored[0]??-1,lock:s}
}
function raidingTerms(v){
 return (v?.cash||0)+' €'+(weapons[v?.gun]?' und '+weapons[v.gun][0]:'')+' · Schutz '+(v?.lock||0)+'/2'
}
function openRaid(n,a){
 let atk=a.who===mine();
 inside={...(interiors.flat??=makeInterior('flat')),door:flatDoor,raid:true};
 Object.assign(P,{x:atk?0:2.99,z:atk?3.05:-.89,yaw:atk?.13:-1.22,pit:-.09,motion:0});
 inside.room.add(buddy.root);buddy.root.visible=false;
 n.held=false;close();msg(atk?'Zum Schrank · Öffnen gedrückt halten':'Zum Eindringling · Abwehr gedrückt halten',3800)
}
function raidTick(n,a,b,dt){
 if(b?.round!==a.id||!b.p)return;
 let v=b.p;buddy.root.visible=true;buddy.root.position.set(v.x,0,v.z);buddy.root.rotation.y=PI-v.yaw;
 if(!buddy.actions[v.motion===1?1:0].isRunning()){buddy.mix.stopAllAction();buddy.actions[v.motion===1?1:0].play()}
 buddy.mix.update(dt);
 if(!n.host)return;
 let inv=a.who?v:P,def=a.who?P:v,active=a.who?b.held:n.held,guard=a.who?n.held:b.held;
 let z=delta(inv,pt(.7,-3.12));
 if(active&&z<1.78)a.progress=Math.min(1,(a.progress||0)+dt/(4.2+a.risk.lock*2.35));
 else a.progress=Math.max(0,(a.progress||0)-dt*.035);
 a.block=guard&&delta(inv,def)<1.86?(a.block||0)+dt:Math.max(0,(a.block||0)-dt*2);
 if(a.block>=2.6||a.time>=45)finishJob(1-a.who);
 else if(a.progress>=1)finishJob(a.who)
}
function raidHUD(L){
 let a=net.plan,atk=mine()===a.who;
 rect(W/2-51*L,3*L,102*L,14*L,'#071a1ddd');
 txt((atk?'ANGRIFF':'ABWEHR')+'    /    '+Math.ceil(Math.max(0,45-a.time))+' S    ·    SCHRANK '+Math.round((a.progress||0)*100)+' %',W/2,L*8,L*4.6,lime);
 rect(W/2-48*L,12*L,96*L,1.3*L,'#344442');rect(W/2-48*L,12*L,96*L*(a.progress||0),1.3*L,lime);
 rect(W/2-48*L,14*L,96*L*clamp((a.block||0)/2.6,0,1),1.3*L,'#ff8364');
 let q=atk?pt(.7,-3.12):net.peer?.p;
 if(!q)return;let d=delta(P,q);
 let angle=wrap(ang(P,q)-P.yaw);arrow(W/2,H*.71,L*2.18,angle,lime);
 txt((atk?'SCHRANK':'GAST')+'   '+d.toFixed(1)+' M   /   '+(d<(atk?1.78:1.86)?'HALTEN':'NÄHER GEHEN'),W/2,H*.8,L*4.2)
}
function payRaid(n,a){
 let atk=a.who===mine(),win=a.finished.winner===a.who;
 if(!win||a.finished.winner<0)return a.finished.winner<0?'Raid abgebrochen':'Wohnung verteidigt';
 if(!atk&&(!n.consent||n.consent.id!==a.risk?.id))return "Kein Einsatz";let v=atk?a.risk:n.consent;
 if(!v)return 'Raid beendet';
 let cash=clamp(Math.floor(+v.cash||0),0,500),j=v.gun;
 if(atk){
 save.money+=cash;
 if(weapons[j]&&!save.kit.includes(j)&&!save.stored.includes(j)){save.stored.push(j);save.confiscated=(save.confiscated||[]).filter(k=>k!==j);if(!save.owned.includes('gun'+j))save.owned.push('gun'+j)}
 }else{
 save.vault=Math.max(0,save.vault-cash);
 if(weapons[j]){save.stored=save.stored.filter(k=>k!==j);save.owned=save.owned.filter(k=>k!=='gun'+j);save.confiscated=[...new Set([...(save.confiscated||[]),j])]}}
 persist();return (atk?'Beute · ':'Verlust · ')+raidingTerms(v)
}

function sessionId(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')}
function squad(){
 let a=saison(),pick={};
 for(let i of a.bought){let [name,pos,r]=marketPool[i];if(!pick[pos]||pick[pos].r<r)pick[pos]={name,r}}
 return ['ST','LA','ZM','IV','TW'].map((pos,i)=>pick[pos]?.name||['Furkan','Timo','Cem','Ben','Jan'][i])
}
function stripeAway(index){
 let c=index<0?0xb12e27:clubColors[index];
 for(let p of players.slice(5,9)){
 p.look.get('m'+0x087659)?.color.set(c);
 p.body.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.map){
 let canvas=o.material.map.image,k=canvas.getContext('2d');k.fillStyle='#'+new T.Color(c).getHexString();k.fillRect(0,0,128,128);k.fillStyle='#fff';k.fillText([12,7,5,8][p.idx-5],64,100);o.material.map.needsUpdate=true}})}
}
