import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const flatDoor={x:359.86,z:107.55,label:'Gracht 49',kind:'flat',yaw:-.024},shopDoor={x:-7.9,z:.12,label:'Kiosk am Markt',kind:'kiosk',yaw:PI/2};
let portals=[flatDoor,shopDoor],inside=null,interiors={},ret,hotspots=[];
function nearestDoor(r=2.9){
 let best;for(let a of portals){let d=delta(P,a);if(d<r&&sight(P,a)){r=d;best=a}}return best
}
function woodSurface(){
 let a=document.createElement('canvas');a.width=a.height=1024;let c=a.getContext('2d');
 for(let i=0;i<20;i++)for(let j=-1;j<3;j++){
 let x=j*512+(i*137)%512,y=i*51.2;
 c.fillStyle=['#a47750','#bd9066','#b48860','#b2825b','#ae7c55'][((i+2)*(j+4))%5];c.fillRect(x,y,512,52);
 c.fillStyle='#4225139e';c.fillRect(x,y,512,1);c.fillRect(x,y,1,51);
 for(let k=0;k<90;k++){let v=Math.random()*48+2;c.beginPath();c.moveTo(x,v+y);c.bezierCurveTo(x+160,v+y+Math.random()*7-3,x+250,v+y+Math.random()*8-4,x+512,v+y);c.strokeStyle=k%2?'#f7d8aa21':'#47251223';c.lineWidth=.2+Math.random()*.93;c.stroke()}}
 let map=canvasTex(a);map.repeat.set(2,1.6);return new T.MeshStandardMaterial({map,roughness:.58,bumpMap:map,bumpScale:.011})
}
function makeInterior(kind){
 if(rooms13[kind])return rooms13[kind]();
 let room=new T.Scene(),g=obj(room),limits=[],points=[],flat=kind==='flat',bake=kind==='bakery',food=bake||kind==='cafe';
 let B=(...a)=>box(g,...a),O=(...a)=>orb(g,...a),C=(...a)=>pole(g,...a),S=(...a)=>sign(g,...a),stop=(x,z,w,d)=>limits.push({x,z,w:w*.5+.27,d:d*.5+.27});
 let oak=0xa77853,coal=0x20272a,cream=0xebe4d7,teal=0x2d5150,white=0xf6f1e8,al=0x8e999b;
 function cushion(x,y,z,w,h,d,m,r=.075){return mesh(g,new RoundedBoxGeometry(w,h,d,2,r),x,y,z,mat(m,'plaster'))}
 function lamp(x,z,y){
 C(x,(y+3.01)*.5,z,.009,3.01-y,coal);
 mesh(g,new T.CylinderGeometry(.145,.316,.25,28),x,y,z,mat(coal));C(x,y-.127,z,.28,.008,0xffe6be,'lit');
 let l=new T.PointLight(0xffddb4,8.7,5.9,1.8);room.add(l);l.position.set(x,y-.27,z)}
 function plant(x,z,h){
 C(x,.21,z,.236,.42,0xc0ad8e);C(x,.422,z,.209,.02,0x44332a);
 for(let j=0;j<20;j++){let a=j*2.39,y=.51+(j%8)*.081*h,u=x+Math.sin(a)*.23,v=z+Math.cos(a)*.24;
 beam(g,[x,.4,z],[u,y,v],.011,0x354927);let l=O(u,y,v,.095,.258,.049,[0x355d37,0x4c7036,0x638445][j%3]);l.rotation.set(.66*Math.cos(a),a,-Math.sin(a)*.89)}
 }
 function frame(x,y,z,w,h,col,fg,txt){
 B(x,y,z,w,h,.064,coal);B(x,y,z+.035,w-.075,h-.075,.015,col);
 S(x,y,z+.049,w-.15,h*.36,txt,'#'+col.toString(16).padStart(6,'0'),fg)
 }
 let wall=flat?0xe1d6c6:0xdbd6c8;
 B(0,-.08,0,10.2,.16,8.2,flat?woodSurface():0xc2bbb0,flat?'':'wall');
 B(0,3.08,0,10.2,.16,8.2,0xf3ebdf);
 for(let s of [-1,1]){
 B(0,1.5,s*4.06,10,3,.12,s<0?teal:wall,'plaster');
 B(s*5.06,1.5,0,.12,3,8,wall,'plaster');
 B(0,.067,s*3.97,10,.134,.05,0xa39b8d);B(s*4.97,.067,0,.05,.134,8,0xa39b8d);
 B(0,2.95,s*3.975,10,.09,.07,cream)}
 B(0,1.12,3.915,1.29,2.24,.16,coal);B(0,1.09,3.819,1.126,2.18,.052,0x856448);
 B(.34,1,3.766,.21,.038,.08,al,'metal');S(0,1.68,3.77,.65,.16,'AUSGANG','#243d37','#ffffff',PI);
 let point=(x,z,label,task,r=2)=>points.push({x,z,label,task,r});
 if(flat){
 // Wohnzimmer und Schlafzimmer
 B(-2.87,.024,.15,3.76,.045,3.41,0xa69881,'wall');
 for(let s of [-1,1])for(let n=0;n<3;n++)B(-2.87,.049,.15+s*(1.55-n*.055),3.7,.008,.021,0x655f57);
 B(-2.28,.35,1.56,3.44,.52,1,0x343936);stop(-2.28,1.56,3.55,1.18);
 for(let j=0;j<3;j++){
 let x=-3.34+j*1.055;
 cushion(x,.53,1.39,1.042,.25,.91,0x857f72);
 cushion(x,.865,1.87,1.045,.796,.32,0x716e62).rotation.x=.089}
 for(let f of [-1,1]){cushion(-2.27+1.67*f,.595,1.52,.24,.63,1.13,0x787561);
 cushion(-2.28+f*1.24,.86,1.46,.52,.535,.21,f<0?0xc47749:teal).rotation.z=f*.21}
 C(-2.63,.454,-.37,.68,.069,oak);C(-2.63,.248,-.37,.285,.405,coal);stop(-2.63,-.37,1.27,1.27);
 B(-2.7,.523,-.44,.45,.057,.29,0xf1eddd);B(-2.7,.561,-.44,.43,.022,.27,0x31535a);C(-2.29,.584,-.22,.082,.182,0xe5dfcf);
 B(-2.33,.319,-3.61,3.57,.57,.65,oak);stop(-2.33,-3.61,3.57,.65);
 for(let i=0;i<4;i++)B(-3.65+i*.88,.33,-3.273,.858,.41,.031,0x5e4435);
 B(-2.33,1.47,-3.873,2.57,1.47,.112,0x111618);B(-2.33,1.47,-3.807,2.485,1.38,.022,0x213341,'metal');
 makeTV(room);point(-2.32,-2.46,'TV',channel8,2.68);
 plant(-4.39,-3.29,1.83);plant(-4.29,3.25,1.2);
 for(let s of [-1,1]){
 B(-4.93,1.68,s*.95,.09,1.99,1.87,white);
 B(-4.86,1.68,s*.95,.06,1.8,1.73,0xc9dce6,'lit');
 for(let k=0;k<8;k++)B(-4.73,1.51,s*(1.79+.092*k),.099,2.89,.103,k%2?0xa9a394:cream);
 B(-4.8,1.73,s*.95,.08,.063,1.8,white)}
 B(-4.73,.63,0,.51,.069,3.84,cream);
 B(1.69,1.49,-2.62,.145,2.98,2.76,wall,'plaster');stop(1.69,-2.62,.15,2.76);
 B(3.43,.347,-2.58,2.08,.54,2.46,oak);stop(3.43,-2.58,2.11,2.46);
 cushion(3.43,.649,-2.58,2.07,.26,2.41,cream);
 cushion(3.43,.758,-2.19,2.15,.21,1.79,0x78918d);
 for(let x of [2.91,3.94])cushion(x,.861,-3.48,.9,.22,.52,white);
 B(3.43,.94,-3.87,2.2,1.08,.13,oak);
 frame(3.43,2.12,-3.89,1.1,1.25,0x1e2926,'#edddba','FURKAN   12');
 point(3.36,-1.34,'Schlafen',sleepIn,2.1);
 B(.71,1.15,-3.63,1.21,2.3,.73,0x343d3a);stop(.71,-3.63,1.21,.73);
 for(let i of [.424,1]){B(i,1.143,-3.253,.55,2.22,.026,teal);for(let n=0;n<5;n++)B(i,1.93-n*.041,-3.232,.38,.018,.022,coal);B(i+.117,1.1,-3.217,.035,.23,.04,al)}
 point(.69,-3.09,'Schrank',locker);
 B(-.54,.522,-3.53,.84,.99,.73,0x181f21);B(-.54,.531,-3.137,.735,.87,.086,0x3c4748);
 S(-.54,.774,-3.08,.46,.138,'SAFE','#232f33','#f6e5bb');stop(-.54,-3.53,.84,.73);
 point(-.54,-3.05,'Tresor',safeMenu);
 // Küche
 B(4.62,.48,1.51,.76,.96,4.52,teal);stop(4.62,1.51,.76,4.53);
 B(4.59,.99,1.51,.89,.091,4.53,oak);
 for(let j=0;j<5;j++){let z=-.29+j*.79;
 B(4.225,.48,z,.04,.875,.77,0x40655d);B(4.18,.826,z,.071,.032,.3,al);
 B(4.692,2.237,z,.56,.915,.773,cream);B(4.39,1.91,z,.033,.027,.29,coal)}
 B(4.62,1.047,.25,.58,.035,.822,coal);
 for(let j=0;j<2;j++)C(4.62,1.073,.04+.42*j,.189,.012,0x4b5155);
 B(4.53,1.04,1.21,.52,.028,.79,al);
 C(4.83,1.24,1.21,.023,.435,al);B(4.71,1.45,1.21,.28,.042,.044,al);
 B(4.36,1.085,3.27,1.02,2.17,1.13,al,'metal');B(3.845,1.46,3.27,.063,1.35,1.114,0xe2e1d8);B(3.788,1.38,2.87,.05,.76,.044,coal);
 for(let j=0;j<6;j++)O(4.48+.14*Math.sin(j),1.116,2.12+.14*Math.cos(j),.105,.106,.096,j%2?0x9a3016:0xef982d);
 point(4,1.93,'Essen',meal,2.55);
 lamp(-2.65,-.48,2.34);lamp(2.81,1.31,2.47);
 }else{
 let col=food?0x885735:0x366058;
 for(let s of [-1,1]){
 B(4.46*s,1.16,-.49,.95,2.32,6.53,col);stop(4.46*s,-.49,.95,6.53);
 for(let i=0;i<5;i++){
 let y=.33+i*.414;B(3.81*s,y,-.49,.57,.054,6.61,cream);
 for(let j=0;j<23;j++){let z=-3.49+j*.269;
 if(food&&i<3)O(s*3.77,y+.13,z,.227,.098,.12,j%3?0xeeb15a:0xbb7b37);
 else{let shade=[0xb74732,0x487256,0xe9b243,0x637892,0xfcf1de][(Math.floor(j/4)+i)%5];
 C(3.76*s,y+.18,z,.09,.298,shade);C(3.76*s,y+.195,z,.092,.069,cream)}}}}
 B(0,.515,-1.81,5.23,1.03,.82,col);B(0,1.063,-1.81,5.36,.097,.94,0xdbc29a);stop(0,-1.81,5.23,.82);
 for(let k=0;k<32;k++)B(-2.49+.16*k,.543,-1.39,.055,.92,.05,0x493e32);
 B(.8,1.29,-1.81,.61,.361,.13,coal);B(.8,1.29,-1.733,.561,.31,.047,0x516462);
 for(let i=0;i<8;i++)O(-1.95+i*.245,1.23,-1.8,.12,.099,.2,0xd18c42);
 S(0,2.19,-3.91,4.04,.71,food?'KAFFEE    &    BACKWAREN':kind==='super13'?'SUPERMARKT    /    RHEYDT':'KIOSK    /    RHEYDT','#25433a','#fff3d4');
 for(let j of [-2,0,2])lamp(j,-1.82,2.51);
 let clerk=person(0x37534a);streetWear(clerk,0x37534a);scene.remove(clerk.root);room.add(clerk.root);humans.splice(humans.indexOf(clerk),1);clerk.root.position.set(.13,0,-2.61);clerk.actions[0].play();
 room.userData.clerk=clerk;
 point(0,-1.19,'Kasse',counter,3.15);plant(-2.9,3.41,1.6)
 }
 let light=new T.HemisphereLight(0xfff9f1,0x9d8a76,1.66);room.add(light);
 let sunRoom=new T.DirectionalLight(0xfff1d7,1.47);sunRoom.position.set(-4,5,2);room.add(sunRoom);
 batch(g);return {room,limits,points}
}


function spawnFlat(){
 quickMarket(1);let h=homeOf8();Object.assign(P,{x:h.x,z:h.z,yaw:h.yaw+PI,hp:save.homeHP||100});
 if(h.id&&!save.car13){let n=accessNode(h,true);if(n)for(let [m] of n.car){let v={x:n.x,z:n.z,yaw:ang(n,m)};if(!carBarrier(v,cars[0])){Object.assign(cars[0],v);break}}}enterBuilding(h)
}
function enterBuilding(door){
 if(alert)return msg('Schüttle zuerst die Polizei ab');
 if(!soloWalk()||footJob)return msg('Gebäude sind im freien Spiel außerhalb von Aufträgen geöffnet');
 silence();ret={x:P.x,z:P.z,yaw:door.yaw,hp:P.hp};let type=door.kind;
 if(type==='flat'&&!owned8(door)&&!delivery11(door))return doorway10(door)
 let key=door.id?'flat'+door.id:type;
 if(!interiors[key]){interiors[key]=makeInterior(type);if(door.id)styleHome(interiors[key],door)}
 inside={...interiors[key],door};
 Object.assign(P,{x:0,z:type==='flat'?2.97:1.55,yaw:type==='flat'?-.15:0,pit:-.156,motion:0,punch:0,leap:0});
 run13('enter',door);close();effect('door',.56);insideFrame(0);paint();
 msg(type==='flat'?door.label+'   ·   Deine Wohnung':'Willkommen   ·   '+door.label,1500)
}
function leaveBuilding(){
 if(!inside)return;
 let out=inside.door;inside=null;silence();Object.assign(P,{x:ret.x,z:ret.z,yaw:ret.yaw,pit:.06,motion:0});
 if(objective===out)objective=null;
 navAt=-1;voiceAt=t+3;effect('door',.64,.95);close();road(0);render(0);paint()
}
function insideFrame(dt){
 if(!inside)return;let {room}=inside;
 tvTick(room.userData.tv);room.userData.clerk?.mix.update(dt);
 let pitch=clamp(P.pit,-.88,.75);
 look(P.x,1.58,P.z,P.x+Math.sin(P.yaw),1.58+Math.tan(pitch),P.z-Math.cos(P.yaw),68);
 if(inside.press)look(.44,1.92,1.48,-2.54,.99,-.35,47);for(let k in loops)channel(k,k==='tropfen'&&!save.dryAudio?wet*.022:0);
 mixGate();renderer.autoClear=true;renderer.render(room,cam)
}
function insideStep(dt){if(inCell()){cellTick(dt);if(!inCell()||inside.press)return}
 let [x,z]=vector(),v=dt*(sprinting()?3.3:2.33);
 P.yaw+=dt*2*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0));
 let dx=(x*Math.cos(P.yaw)-z*Math.sin(P.yaw))*v,dz=(x*Math.sin(P.yaw)+z*Math.cos(P.yaw))*v;
 P.motion=xy(x,z)>.09?1:0;let free=(a,b)=>inCell()?cellFree(a,b):Math.abs(a)<4.59&&Math.abs(b)<3.46&&!inside.limits.some(q=>Math.abs(a-q.x)<q.w&&Math.abs(b-q.z)<q.d);
 if(free(P.x+dx,P.z))P.x+=dx;if(free(P.x,P.z+dz))P.z+=dz;
 if(xy(dx,dz)>.003&&t>(P.stepTime||0)){P.stepTime=t+.42;effect('step',.125,.78)}
}
function currentSpot(){return boxSpot11()||inside.points.filter(a=>delta(P,a)<a.r).sort((a,b)=>delta(a,P)-delta(b,P))[0]}
function useInside(){if(robHold13())return;let q=currentSpot();if(q)q.task()}
function insideMenu(){msg('Gehe zu einem markierten Gegenstand')}
function insideHud(L){
 hotspots=[];if(inCell())return jailHud(L);if(raidNow())return raidHUD(L);let q=currentSpot();
 rect(4*L,4*L,55*L,12*L,'#071c1def');rect(4*L,4*L,L,12*L,lime);
 txt(inside.door.label.toUpperCase(),8*L,8*L,4*L,lime,'left');txt(Math.ceil(P.hp)+' LP    /    '+save.money+' €',8*L,13*L,3*L,'white','left');
 for(let p of inside.points){
 let [x,y,z]=project(p.x,p.label==='Schlafen'?1.04:1.49,p.z);
 if(z<=0||z>=1||x<L*16||x>W-17*L||y<H*.18||y>H*.79)continue;
 let w=L*(p.label.length*2.1+8);
 rect(x-w*.5,y-3.13*L,w,6.26*L,'#061b1ce8');txt(p.label.toUpperCase(),x,y,3.8*L,lime);
 dot(x,y+4.9*L,L*.69,lime);hotspots.push({x,y,w,task:()=>delta(P,p)<p.r?p.task():msg("Geh näher an "+p.label)})}
 txt('GRACHT    /    WOHNUNG'.replace('GRACHT    /    WOHNUNG',inside.door.kind==='flat'?'RHEYDT    /    WOHNUNG':'RHEYDT    /    LADEN'),W/2,H-6*L,L*3.4)
}
function meal(){
 let cap=save.assets?.includes(1)?125:100,gain=Math.min(cap-P.hp,35);
 P.hp+=gain;save.homeHP=P.hp;persist();close();msg(gain>0?'Abendbrot   ·   +'+Math.round(gain)+' LP':'Du bist satt   ·   '+cap+' LP')
}
function sleepIn(){sleepClock13();
 P.hp=save.assets?.includes(1)?125:100;save.homeHP=P.hp;save.nights=(save.nights||0)+1;persist();
 skyTime(0);Object.assign(P,{x:2.38,z:-.69,yaw:2.58,pit:-.18});close();
 $('world').animate?.([{opacity:0},{opacity:1}],{duration:1100});msg('07:30   ·   Ausgeschlafen   /   '+P.hp+' LP')
}
function locker(){if(save.move11?.phase)return msg("Schrank verpackt · Erst einräumen");
 let owned=new Set([...save.kit,...save.stored||[]]);let opts='';
 for(let i of owned){let active=save.kit.includes(i);opts+=btn(weapons[i][0]+(active?' · Lagern':' · Mitnehmen'),()=>{
 
 save.kit=save.kit.filter(v=>v!==i);save.stored=(save.stored||[]).filter(v=>v!==i);
 (active?save.stored:save.kit).push(i);persist();locker()
 },active?'mini':'mini main')}
 tip('Waffenschrank','Bei dir · '+(save.kit.map(i=>weapons[i][0]).join(', ')||'leer · Leihwaffe für Story')+'<br>Gelagert · '+((save.stored||[]).map(i=>weapons[i][0]).join(', ')||'leer'),opts+btn('Zurück',close,'mini'),'Zuhause')
}
function counter(){
 let cap=save.assets?.includes(1)?125:100,opts='',chance=Date.now()>(save.lockedUntil||0);
 let buy=(n,price,gain)=>btn(n+' · '+price+' €',()=>{
 if(save.money<price)return msg('Dir fehlen '+(price-save.money)+' €');
 if(P.hp>=cap)return msg('Deine Lebenspunkte sind voll');
 save.money-=price;P.hp=Math.min(cap,P.hp+gain);persist();close();if(price===4)speak(12);msg('Gestärkt · '+Math.ceil(P.hp)+' LP')},'mini');
 opts+=buy('Brötchen',4,35)+buy('Wasser',2,14)+btn('Kurierjob',()=>{leaveBuilding();errands(true);speak(5)},'mini');
 if(chance&&['kiosk','super13'].includes(inside.door.kind))opts+=btn('Überfallen',shopRobbery13,'mini');
 tip(inside.door.label,'„'+worte[11]+'“',opts+btn('Zurück',close,'main mini'),save.money+' €   /   '+Math.ceil(P.hp)+' LP');speak(11)
}
function frontVisit(q){
 quickMarket(q===flatDoor?1:0);Object.assign(P,{x:q.x+Math.sin(q.yaw)*1.13,z:q.z+Math.cos(q.yaw)*1.13,yaw:-q.yaw,pit:.07});
 showFrame();controls();msg(q.label+'   ·   Betreten antippen')
}

