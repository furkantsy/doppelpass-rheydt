const divisions=['Kreisliga','Bezirksliga','Landesliga','Oberliga'],rivals=['Odenkirchen','Wickrath','Giesenkirchen','Mülfort','Hockstein','Hardterbroich'];
const marketPool=[['Efe Kaya','ST',75,310],['Noah Brandt','TW',78,390],['Miro Sahin','ZM',82,550],['Toni Braun','IV',84,610],['Kaan Demir','ST',89,860],['Nico Blum','ZM',91,990]];

function saison(){return save.season??={level:0,n:1,played:0,pts:0,form:0,bought:[],log:[]}}
function strength(){let a=saison();return (typeof tacticBonus13==='function'?tacticBonus13():0)+62+ability9().reduce((s,n)=>s+n,0)*.058+squad().reduce((s,name)=>s+((marketPool.find(p=>p[0]===name)?.[2]||61)-61)/5,0)+a.form*1.6}
function transfers(){
 let a=saison();
 tip('Transfermarkt','Startelf · '+squad().join(' · ')+'<br>Der stärkste Spieler je Position startet. Verkauf zum halben Preis.','<div class="sheet">'+marketPool.map(([name,pos,r,cost],i)=>{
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
 let a=saison(),points=x>y?3:x===y?1:0,cash=Math.round(((points===3?60:points?25:10)+(sim?0:10*x))*(1+a.level*.6)),xp=sim?30:70+x*10;
 record11(x,y);cash+=save.contract13?.wage||0;if(!sim&&Math.random()<.06){save.injury13f=save.time11+1440;text13('Vereinsarzt','Zerrung im Oberschenkel. Einen Spieltag Pause, danach bist du wieder dabei.')}a.log.push(name+' '+x+'–'+y);a.log=a.log.slice(-6);a.played++;a.pts+=points;a.form=clamp(a.form+(points===3?1:points===0?-1:0),-4,4);
 let detail='+'+points+' Pkt. · '+a.pts+' / 18';
 if(!sim)save.goals+=x;
 if(a.played>=6){
 let change=a.pts>=12?1:a.pts<5?-1:0;
 let next=clamp(a.level+change,0,3);
 detail+=' · '+(next>a.level?'Aufstieg':next<a.level?'Abstieg':change===1?'Meister':'Klassenerhalt');
 cash+=change===1?[400,800,1500,3000][a.level]:change===0?100*(a.level+1):0;a.n++;a.pts=a.played=0;a.level=next
 }
 grant(cash,xp);return detail+' · +'+cash+' € · +'+xp+' XP'
}
function seasonResult(x,y,name,sim){
 let line=settle(x,y,name,sim);
 mode='road';readyWorld();visit=true;P.drive=null;objective=null;close();showFrame();msg(clubNames[save.club||0]+'   '+x+' : '+y+'   '+name+'   /   '+line,5200)
}
const leaguePvP=()=>inHub()&&net.plan.kind==='league';
function awayTick(p,dt){
 let n=net,b=n.peer,v=b?.v||[0,0],cmd=b?.cmd;
 if(xy(...v)>.08)stepTo(p,p.x+hold(v[0],1),p.z+hold(v[1],1),dt*(b.fast?9.6:6.14));
 if(!cmd||cmd.s<=n.seen)return;n.seen=cmd.s;
 if(cmd.kind==='switch'){let next=clamp(Math.floor(cmd.target),5,8);if(!bench11(next))n.away=next;return}
 if(cmd.kind==='slide'&&owner<5)beginSlide(p,v);
 if(owner!==p.idx)return;
 if(cmd.kind==='pass'&&cmd.target){let j=cmd.target.i;
 if(j===-1||[5,6,7,8].includes(j))sendPass(cmd.target)}
 if(cmd.kind==='aim'&&cmd.target)return finish9(cmd.target);if(cmd.kind==='shoot')strike(hold(cmd.v[0],1),hold(cmd.v[1],1),clamp(cmd.k,.12,1));
 if(cmd.kind==='target'){kick(clamp(cmd.target.x,home.x-4,home.x+4),home.z+round.l,29,.49,-1,true);flight.endY=clamp(cmd.target.y,.22,2.8)}
}
function clubSet(){
 return {club:save.club||0,power:strength(),colors:save.colors||0}
}
function teamStats(v){
 return {club:clamp(Math.floor(+v?.club||0),0,3),power:clamp(+v?.power||62,55,98),colors:clamp(Math.floor(+v?.colors||0),0,3)}
}
function raidNow(){return inHub()&&net.plan.kind==='raid'&&inside?.raid}
function stake(){
 let s=save.security;
 return {cash:Math.floor(save.vault*[.75,.45,.20][s]),gun:save.stored[0]??-1,lock:s}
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
 let cash=Math.max(Math.floor(+v.cash||0),0),j=v.gun;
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
