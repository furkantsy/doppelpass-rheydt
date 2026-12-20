// V13 · Wirtschaft: abgestimmte Verdienste und Prämien, realistische Immobilienpreise, Miete oder Kauf,
// wechselnde Angebote, laufende Kosten, Kapitalanlagen mit Mieteinnahmen, Möbel und versteckte Fremdwohnungen.
save.invest13??=[];save.furn13??=[];save.seenAt13??={};
if(save.started===false&&!save.money&&!save.econ13)save.money=250;save.econ13=1;
// Immobilienpreise (Kauf) — einfache Jobs bringen 60–200 €, ein Penthouse ist ein Langzeitziel
const prices13=[24000,46000,68000,89000,135000,210000,260000,420000,590000,980000,19000,21000,23000,25000,26000,28000];
listings.forEach((l,i)=>{if(prices13[i])l[1]=prices13[i]});
flatDoor.price=0;
const rent13=h=>Math.max(18,Math.round((h.price||16000)*.0011));
const extras13=h=>h.id>=9&&h.id<=10?'Dachterrasse, Panoramablick, Tiefgarage':h.id>=6&&h.id<=8?'Großer Grundriss, Balkon':h.id>=1&&h.id<=5?'Altbau-Charme, Kellerabteil':'Kompakt, frisch renoviert';
// Angebote wechseln alle 2–3 Spieltage: manche Häuser sind vergeben, Preise schwanken
function period13(){return Math.floor((save.time11/1440)/2.5)}
function market13(h){ensure13();
 if(!h.id)return {open:true,price:0};let p=period13(),k=hash13('h'+h.id+'p'+p);
 return {open:owned8(h)||save.invest13.includes(h.id)||(k%5)!==0,price:Math.round(h.price*(.9+(k%21)/100)/500)*500}
}
function refreshBoards13(){for(let h of houses)if(h.board)h.board.visible=!owned8(h)&&!save.invest13.includes(h.id)&&market13(h).open}
on13('day',refreshBoards13);on13('boot',refreshBoards13);
// Kaufen, mieten oder als Kapitalanlage erwerben
function buy13(h){
 if(owned8(h))return enterBuilding(h);
 if(save.move11)return msg('Erst den Umzug abschließen');
 let m=market13(h);if(!m.open)return msg(h.name+' · Gerade vergeben. In ein paar Tagen wieder schauen');
 let rent=rent13(h),dep=rent*3;
 tip(h.name,extras13(h)+'. Kaufpreis '+euro13(m.price)+' · Miete '+euro13(rent)+' pro Spieltag (Kaution '+euro13(dep)+').<br>Nebenkosten bei Eigentum etwa '+euro13(Math.round(m.price*.00018))+' pro Tag.',
 btn('Kaufen & einziehen · '+euro13(m.price),()=>{close();moveIn13(h,m.price,false)},'main')+btn('Mieten · '+euro13(dep)+' Kaution',()=>{close();moveIn13(h,dep,true)})+(h.id&&!save.invest13.includes(h.id)?btn('Als Anlage kaufen',()=>{if(!pay13(m.price,'Kapitalanlage '+h.name))return;save.invest13.push(h.id);refreshBoards13();close();text13('Hausverwaltung','Du besitzt jetzt '+h.name+' als Kapitalanlage. Mieteinnahmen kommen jeden Spieltag.')}):'')+btn('Zurück',close),'Wohnen · Rheydt')
}
function moveIn13(h,cost,rented){
 if(!h||inside||P.drive||alert||delta(P,h)>3.5)return msg('Direkt am Eingang stehen');
 if(!pay13(cost,rented?'Kaution '+h.name:'Kauf '+h.name))return;
 save.move11={to:h.id,phase:0,boxes:boxCount13(h),rent13:rented};save.rented13=rented?h.id:null;objective={...homeOf8(),label:'Umzug · Kartons packen'};navAt=-1;persist();
 msg((rented?'Mietvertrag':'Kaufvertrag')+' unterschrieben · Hol die Kartons aus deiner alten Wohnung',3600)
}
// Laufende Kosten einmal pro Spieltag: Miete, Nebenkosten, Kfz-Steuer und Versicherung, Mieteinnahmen
on13('day',d=>{
 if(inHub())return;let lines=[],sum=0,add=(n,w)=>{sum+=n;lines.push((n>0?'+':'')+euro13(n)+' '+w)};
 let home=homeOf8();
 if(save.rented13&&home.id===save.rented13)add(-rent13(home),'Miete '+home.name);
 else if(home.id)add(-Math.round(home.price*.00018),'Nebenkosten');
 else add(-14,'Miete Gracht 49');
 let cars=[save.motor11,...(save.garage11||[]).filter(c=>c!==save.motor11)].filter(Boolean);
 for(let c of cars)add(-carModel13(c).tax,'Kfz '+carModel13(c).name);
 if(!save.motor11)add(-models13.megane.tax,'Kfz Mégane');
 for(let id of save.invest13){let h=houses.find(q=>q.id===id);if(h){add(Math.round(h.price*.00042),'Miete von '+h.name);if(Math.random()<.08)add(-Math.round(h.price*.004),'Reparatur '+h.name)}}
 run13('cost',add);
 save.money+=sum;if(sum)(save.ledger13??=[]).push([save.time11|0,sum,'Tagesabrechnung']);
 if(save.money<-300&&save.rented13){save.rented13=null;save.residence=0;save.deeds=[];text13('Hausverwaltung','Miete nicht bezahlt. Die Wohnung ist gekündigt, du bist zurück in der Gracht 49.')}
 persist();if(lines.length)text13('Kontoauszug · Tag '+d,lines.join(' · ')+' = '+euro13(sum))
});
// Versteckte Fremdwohnungen: nur einen Spieltag lang auf der Minimap, danach nur noch im Handy
function mapKnown13(h){ensure13();if(!h.id||owned8(h)||save.invest13.includes(h.id)||h===stadiumGate||h===campus9)return true;let at=save.seenAt13[h.id];return at!=null&&save.time11-at<1440}
on13('tick',()=>{for(let id of save.seen11||[])if(save.seenAt13[id]==null)save.seenAt13[id]=save.time11|0});
// Möbel: im Möbelhaus (Handy) kaufen, in der Wohnung auf feste Plätze stellen und drehen
const furniture13={sofa:['Ecksofa',890,0x5b6d7a],tv:['Großer Fernseher',1290,0x111418],plant:['Zimmerpflanze',60,0x3f6b3a],table:['Esstisch',420,0x8b6b4a],lamp:['Stehlampe',140,0xe8e2cf],rug:['Teppich',230,0x7a4b3a],shelf:['Bücherregal',310,0x6b5040],arcade:['Spielautomat',2400,0x2b3f8a]};
const slots13=[[1.2,1.6],[3.6,2.6],[-4.2,-1],[1.4,-.2],[3.8,.4],[-.8,2.8]];
function furnMenu13(){
 handset('<h3>Möbelhaus</h3><div class="list8">'+Object.entries(furniture13).map(([k,[n,p]])=>btn('<span>'+n+'</span><b>'+euro13(p)+' ›</b>',()=>{if(save.furn13.length>=slots13.length)return msg('Kein Platz mehr');if(!pay13(p,n))return;let used=new Set(save.furn13.map(f=>f.slot)),slot=slots13.findIndex((_,i)=>!used.has(i));save.furn13.push({k,slot,rot:0});persist();msg(n+' geliefert · In der Wohnung umstellen')})).join('')+'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
function furnBuild13(i){
 let room=i.room;if(room.userData.furn13)room.remove(room.userData.furn13);let g=obj(room);room.userData.furn13=g;
 for(let f of save.furn13){let [x,z]=slots13[f.slot],o=obj(g,x,0,z);o.rotation.y=f.rot*PI/2;let [,,c]=furniture13[f.k];
  if(f.k==='sofa'){box(o,0,.25,0,2,.5,.9,c);box(o,0,.6,-.35,2,.5,.2,c);box(o,.85,.25,.7,.3,.5,1.2,c)}
  if(f.k==='tv'){box(o,0,.3,0,1.6,.6,.4,0x2a2f33);box(o,0,1.15,-.05,1.8,1,.05,c);box(o,0,1.15,-.02,1.7,.92,.01,0x23415a,'lit')}
  if(f.k==='plant'){pole(o,0,.25,0,.22,.5,0xc0ad8e);orb(o,0,.9,0,.45,.6,.45,c)}
  if(f.k==='table'){box(o,0,.74,0,1.6,.05,.9,c);for(let a of [-1,1])for(let b of [-1,1])box(o,a*.7,.37,b*.38,.06,.74,.06,c)}
  if(f.k==='lamp'){pole(o,0,.8,0,.03,1.6,0x333333);mesh(o,new T.CylinderGeometry(.18,.28,.3,20),0,1.65,0,mat(c,'lit'))}
  if(f.k==='rug')box(o,0,.012,0,2.2,.01,1.5,c);
  if(f.k==='shelf'){box(o,0,1,0,1.2,2,.35,c);for(let j=0;j<4;j++)box(o,0,.3+j*.45,.05,1.1,.25,.25,[0x8c2f2f,0x2f5d8c,0xd8b44a,0x3f6b3a][j])}
  if(f.k==='arcade'){box(o,0,.9,0,.7,1.8,.7,c);box(o,0,1.35,.31,.55,.45,.02,0x48d1ff,'lit')}}
 batch(g)
}
function arrange13(){
 if(!save.furn13.length)return msg('Noch keine Möbel · Handy → Mehr → Geschäft → Möbelhaus');
 tip('Einrichten','Möbel auf einen anderen Platz stellen oder drehen.',save.furn13.map((f,j)=>btn(furniture13[f.k][0]+' · Platz '+(f.slot+1),()=>{let used=new Set(save.furn13.map(q=>q.slot));let n=(f.slot+1)%slots13.length;for(let k=0;k<slots13.length&&used.has(n);k++)n=(n+1)%slots13.length;f.slot=n;persist();furnBuild13(inside);arrange13()},'mini')+btn('↻',()=>{f.rot=(f.rot+1)%4;persist();furnBuild13(inside);arrange13()},'mini')).join('')+btn('Fertig',close,'main mini'),'Zuhause')
}
on13('enter',door=>{let i=inside;if(!i||i.cell||door.kind!=='flat')return;furnBuild13(i);if(!i.points.some(p=>p.label==='Einrichten'))i.points.push({x:0,z:1.2,label:'Einrichten',task:arrange13,r:1.2});
 if(door.id>=9&&door.id<=10&&!i.room.userData.view13){let g=obj(i.room);i.room.userData.view13=g;box(g,-5.0,1.5,0,.04,2.6,6.6,new T.MeshStandardMaterial({color:0x9fc4d8,transparent:true,opacity:.25}));
  let a=document.createElement('canvas');a.width=1024;a.height=256;let k=a.getContext('2d'),gr=k.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#f6b073');gr.addColorStop(1,'#33475e');k.fillStyle=gr;k.fillRect(0,0,1024,256);
  for(let x=0;x<1024;x+=18){let h=40+Math.random()*120;k.fillStyle='#1c2633';k.fillRect(x,256-h,16,h);k.fillStyle='#ffd98a';for(let y=256-h+6;y<250;y+=12)if(Math.random()<.4)k.fillRect(x+4,y,3,4)}
  box(g,-5.06,1.6,0,.02,2.8,6.6,new T.MeshBasicMaterial({map:canvasTex(a)}))}});
// Prämien und Verdienste angleichen
on13('boot',()=>{});
