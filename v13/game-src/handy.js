const appIcons={
 Karte:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5',
 Verein:'M12 2l9 3-1 10-8 7-8-7L3 5zM8 11l3 3 5-6',
 Zuhause:'M2 11L12 3l10 8M5 10v11h5v-6h4v6h5V10',
 Team:'M3 19v-2a5 5 0 0110 0v2M5 7a3 3 0 106 0 3 3 0 10-6 0M15 5a3 3 0 010 6m1 2a5 5 0 015 5',
 Aufträge:'M3 7h18v13H3zM8 7V4h8v3M3 12l9 2 9-2M12 12v4',
 Ziele:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M8 12a4 4 0 108 0 4 4 0 10-8 0M12 12l9-10',
 Inventar:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 5l9 4',
 Pokale:'M7 3h10v6a5 5 0 01-10 0zM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 3v6m-5 0h10',
 System:'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h10m4 0h4M11 4h4v4h-4zM5 10h4v4H5zM13 16h4v4h-4z',
 Story:'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
 Rang:'M3 21V10h6v11zm6 0V3h6v18m0 0v-7h6v7z',
 Stadt:'M3 21V8h7v13m0 0V3h9v18M1 21h21M6 11v1m0 3v1m8-9v1m0 3v1m0 3v1',
 Mehr:'M5 12h.01M12 12h.01M19 12h.01M3 3h18v18H3z'
}
function handset(content,back=close){
 let now=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 show('<section class="device"><header>'+now+'<i></i><span>▴ 5G ▰</span></header>'+content+btn('<span></span>',back,'gesture')+'</section>','mobile8')
}
function phone(){
 if(transfer||inCell())return;
 if(inHub())return phone10();if(net)return leavePrompt();
 let actions=[cityPlan,leagueUI,estateApp,online11,()=>footJob?errands(false):side?endSide(false):jobs(),career,shop,achievements,settings,()=>start(save.chapter,true),()=>tip('Rangliste','Kürzel, XP und Tore sind nach dem Eintragen öffentlich.',btn('Eintragen',ranking)+btn('Zurück',phone)),tourMenu,phone13];
 let colors=['#168aa3','#178b4b','#b46d32','#3b6cef','#755be5','#bd3d54','#586478','#c99315','#525e6f','#1e9b86','#974dd4','#456ab6','#e0a020'];
 let apps=Object.entries(appIcons).map(([name,d],i)=>btn('<span style="background:'+colors[i]+'"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></span>'+name,actions[i],'app8')).join('');
 handset('<div class="widget8"><small>FURKAN  /  12</small><strong>'+save.money+' €</strong><span>'+ (waiting8?'Coach · Anpfiff am Stadion':'Spieltag '+(saison().played+1)+' · '+rivals[saison().played])+'</span></div><div class="apps8">'+apps+'</div>'+btn('Schließen',close,'return8'))
}
function estateApp(){
 handset('<h3>Wohnen</h3><div class="list8">'+'<article>'+day11()+'</article>'+(save.move11?btn('Umzug · '+['Abholen','Zum Wagen','Zur neuen Wohnung','Einräumen'][save.move11.phase],()=>navigate8(save.move11.phase===0?homeOf8():save.move11.phase===1?{...cars[0],label:'Wagen'}:dest11())):'')+btn('Autozentrum Schmitz ›',()=>navigate8(dealer11))+[flatDoor,...houses].filter(known11).map(h=>btn('<span>'+(h.id?h.id+' · '+h.name:'Gracht 49')+'</span><b>'+(owned8(h)?'Eigentum':h.price+' €')+' ›</b>',()=>navigate8(h))).join('')+'</div>'+btn('Zurück',phone,'return8'),phone)
}
function leagueUI(){
 let a=saison();
 handset('<h3>'+clubNames[save.club||0]+'</h3><div class="list8"><article>'+divisions[a.level]+' · Saison '+a.n+'<strong>'+a.pts+' Punkte</strong>Form '+a.form+'   /   Stärke '+Math.round(strength())+'<br>Spieltag '+(a.played+1)+' von 6<br>Gegen '+rivals[a.played]+'<br>'+a.log.slice(-2).join(' · ')+'</article>'+'<article>'+table11().map((o,i)=>(i+1)+'. '+o.name+' · '+o.pts+' Pkt.').join('<br>')+'</article>'+btn('Route zum Stadion ›',()=>navigate8(stadiumGate))+btn('Training im Campuspark ›',()=>navigate8(campus9))+btn('Vereinsprofil ›',clubhouse)+'<article>Furkan 12<br>'+profile9()+'</article>'+'<article>Spiele am Tor, Training am T im Campuspark, Simulation links am Spielplan. Aufstieg ab 12 Punkten, Abstieg unter 5.</article></div>'+btn('Zurück',phone,'return8'),phone)
}
function makeTV(room){
 let a=document.createElement('canvas');a.width=512;a.height=288;
 let map=canvasTex(a);map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 let panel=mesh(room,new T.PlaneGeometry(2.46,1.37),-2.33,1.47,-3.775,new T.MeshBasicMaterial({map,toneMapped:false}));
 room.userData.tv={map,k:a.getContext('2d'),panel,at:-1}
}
const channels=['Sport 09','Stadtblick','Wetter','Aus'];
function channel8(){save.channel=(save.channel+1)%4;persist();inside.room.userData.tv.at=-1;msg('TV   /   '+channels[save.channel],1100);sound(578,.05)}
function tvTick(a){
 if(!a||a.at>t)return;a.at=t+.12;
 let i=save.channel,k=a.k;
 k.fillStyle=['#155445','#19243c','#235f96','#0c1518'][i];k.fillRect(0,0,512,288);
 if(i===0){
 for(let j=0;j<12;j++){k.fillStyle=j%2?'#338443':'#308041';k.fillRect(j*43,0,43,288)}
 k.strokeStyle='white';k.lineWidth=2;k.strokeRect(17,18,478,252);k.strokeRect(256,18,1,252);k.beginPath();k.arc(256,144,48,0,7);k.stroke();
 for(let j=0;j<11;j++){k.fillStyle=j===10?'#ffffff':j%2?'#f0503f':'#101844';k.beginPath();k.arc(256+Math.sin(t*.84+j*61)*(j===10?105:188),144+Math.cos(t*1.52+j*4)*(j===10?63:101),j===10?5:10,0,7);k.fill()}
 }else if(i===1){
 k.drawImage(mapImg,660+100*Math.sin(t*.2),899,590,340,0,0,512,288);
 k.fillStyle='#ff614a';k.fillRect(15,18,90,35);k.fillStyle='white';k.font='bold 23px Arial';k.fillText('LOKAL',19,44)
 }else if(i===2){
 k.fillStyle='#ffe78b';k.beginPath();k.arc(131,116,54,0,7);k.fill();
 k.fillStyle='white';k.font='bold 40px Arial';k.fillText(wet>.41?'Regen':'Heiter',237,141);
 for(let j=0;j<5;j++){k.beginPath();k.arc(60+33*j+25*Math.cos(t),164,26+8*Math.sin(j),0,7);k.fill()}}
 if(i!==3){k.fillStyle='#081526e0';k.fillRect(0,230,512,58);k.fillStyle='#fafafa';k.font='bold 24px Arial';k.fillText([clubNames[save.club||0]+'    /    '+saison().pts+' Punkte','Rheydt   •   Nachrichten aus dem Viertel','Wetter    /    Mönchengladbach'][i],19,267)}
 a.map.needsUpdate=true
}
function styleHome(data,h){
 let g=obj(data.room),premium=h.id>=8&&h.id<=10,paint=[0x865844,0x35485d,0x374136,0x642e3e,0x705238][h.id%5];
 box(g,-2.86,.062,.1,3.8,.02,3.36,paint,'wall');
 sign(g,2.1,1.76,3.86,2.4,.51,h.name.toUpperCase(),'#2d3439','#f3e5b7',PI);
 for(let k=0;k<4;k++){
 let x=-4.5+k*1.03;
 box(g,x,1.72,3.93,.89,1.33,.069,paint);
 box(g,x,1.8,3.877,.6,.79,.048,0xc0ad8e);
 orb(g,x,1.8,3.82,.26,.26,.025,k%2?0x223441:paint)}
 if(premium){
 for(let i=0;i<36;i++){let u=i%12,j=Math.floor(i/12),z=-1.85+u*.323;
 box(g,-4.76,1.2+j*.45,z,.05,.44,.319,j===2?0x5c7583:0x273b4e,'lit');
 if(j!==2&&u%3)box(g,-4.725,1.2+j*.45,z,.031,.2,.137,0xe5b86b,'lit')}
 for(let f of [-1,1])box(g,0,2.89,3.84*f,9.7,.04,.04,0xffd69a,'lit');
 let light=new T.PointLight(0xffc089,7,5);light.position.set(-2.51,2.57,1.13);data.room.add(light)
 }
 batch(g)
}
