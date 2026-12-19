// V5 | Network edges are validated against the same car hull used in driveSolid.
const blockedStreets=[],walkOnly=[],roadNodes=[],roadZones=new Map();
function buildStreetIndex(){
 for(let [name,w,p,k] of osm.road){
 if(w<4||k==='pedestrian')continue;
 for(let j=1;j<p.length;j++){
 let [x,z]=p[j-1],[u,v]=p[j],l=dist(x,z,u,v);if(l<.01)continue;
 for(let a=Math.floor((Math.min(x,u)-6)/16);a<=Math.floor((Math.max(x,u)+6)/16);a++)
 for(let b=Math.floor((Math.min(z,v)-6)/16);b<=Math.floor((Math.max(z,v)+6)/16);b++){
 let id=a*1000+b;if(!roadZones.has(id))roadZones.set(id,[]);
 roadZones.get(id).push([x,z,(u-x)/l,(v-z)/l,l,w])}
 }}
}
function onLane(a,b,pad=.2){
 for(let [x,z,c,s,l,w] of roadZones.get(idGrid(a,b))||[]){
 let f=clamp((a-x)*c+(b-z)*s,0,l);
 if(dist(a,b,x+c*f,z+s*f)<w*.5+pad)return true}
 return false
}
function laneSide(x,z){
 if(!onLane(x,z))return [x,z];
 for(let d=1;d<9;d+=.6)for(let k=0;k<12;k++){
 let a=x+Math.sin(k*PI/6)*d,b=z+Math.cos(k*PI/6)*d;
 if(!onLane(a,b,.27)&&!streetBlocked(a,b,.2))return [a,b]}
 return [x,z]
}
function filterRoutes(){
 for(let a of pathNet.values()){
 a.car=[];a.foot=[];
 for(let [b,w,type] of a.to){
 let d=delta(a,b),yaw=ang(a,b),drive=type!=='path'&&type!=='pedestrian',walk=true;
 for(let j=0,n=Math.ceil(d/.82);j<=n&& (walk||drive);j++){
 let x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n);
 if(drive&&streetCar({x,z,yaw}))drive=false;
 if(walk&&streetBlocked(x,z,.31))walk=false}
 if(drive)a.car.push([b,w]);
 else if(a.main&&b.main&&type!=='path'&&type!=='pedestrian'&&a.x<=b.x)blockedStreets.push([a,b]);
 if(walk)a.foot.push([b,d])}
 }
 // Snap driving destinations to the connected city network, never a back yard.
 let origin=[...pathNet.values()].filter(q=>q.car.length).sort((a,b)=>delta(a,market)-delta(b,market))[0];
 if(!origin)return;let todo=[origin];origin.reachable=true;
 for(let a of todo){roadNodes.push(a);for(let [b] of a.car)if(!b.reachable){b.reachable=true;todo.push(b)}}
}
function accessNode(p,drive,limit=Infinity){
 let best,score=limit*limit,fallback,near=score;for(let a of drive?roadNodes:pathNet.values()){
 if(!drive&&!a.foot?.length)continue;
 let d=(a.x-p.x)**2+(a.z-p.z)**2;
 if(d<near){near=d;fallback=a}if(d<score&&d<1600&&sight(p,a)){score=d;best=a}}
 return best||fallback
}
function roadPlan(p,q,drive=!!P.drive){
 let a=accessNode(p,drive),b=accessNode(q,drive);if(!a||!b)return [];
 let open=[a],done=new Set(),cost=new Map([[a,0]]),prev=new Map();
 while(open.length){
 let j=0;for(let i=1;i<open.length;i++)if(cost.get(open[i])+delta(open[i],b)<cost.get(open[j])+delta(open[j],b))j=i;
 let n=open[j];open[j]=open.at(-1);open.pop();if(done.has(n))continue;done.add(n);
 if(n===b){
 let points=[];if(!drive||delta(b,q)<4&&sight(b,q))points.push(q);
 for(;n;n=prev.get(n))points.unshift(n);
 return points}
 for(let [dst,w] of drive?n.car:n.foot){let d=cost.get(n)+w;if(d>=(cost.get(dst)??Infinity))continue;prev.set(dst,n);cost.set(dst,d);open.push(dst)}}
 return drive?[]:roadPlan(p,q,true)
}
function mapClarity(b){
 b.lineCap='round';
 for(let [name,w,p,h] of osm.road)if(h==='pedestrian'||w<4){
 b.beginPath();for(let [x,z] of p)b.lineTo(x,z);b.strokeStyle='#536765';b.lineWidth=Math.min(3,w);b.stroke()}
 for(let [a,q] of blockedStreets){b.strokeStyle='#955c4e';b.lineWidth=2.2;b.beginPath();b.moveTo(a.x,a.z);b.lineTo(q.x,q.z);b.stroke()}
 let [x,z,u,v]=townLimits;
 b.fillStyle='rgba(8,15,20,.78)';b.beginPath();b.rect(-670,-470,1450,1450);b.rect(x,z,u-x,v-z);b.fill('evenodd');b.strokeStyle='#d5ad6d';b.lineWidth=2;b.strokeRect(x,z,u-x,v-z)
}
function undercroft(paths,y){
 for(let p of paths)for(let i=1;i<p.length;i++){
 let a=p[i-1],b=p[i],d=dist(...a,...b);
 if(d<.05)continue;lineBlock(...a,...b);
 for(let [l,r] of [[a,b],[b,a]]){
 edgePanel(l,r,0,y,[0,0,d/3.3,y/3.3],mat(0xa6a49f,'wall'));
 let dx=(r[0]-l[0])/d,dz=(r[1]-l[1])/d;
 function at(f){return [l[0]+dx*f+.052*dz,l[1]+dz*f-.052*dx]}
 if(d>4.5&&y>2.65){
 let n=Math.max(1,Math.floor(d/3.05));
 for(let k=0;k<n;k++){
 let L=d*k/n+.38,R=d*(k+1)/n-.38;
 edgePanel(at(L),at(R),.44,Math.min(2.4,y-.77),[.506,.003,.622,.102],facades[1])}}
 edgePanel(at(0),at(d),.03,.31,[],mat(0x41494b))
 }}
}
function lowCeiling(p,y){
 let b=region(p[0][0],p[0][2],mat(0x666967,'wall')),k=b.v.length/3;
 for(let [x,h,z] of p){b.v.push(x,y,z);b.uv.push(x/4,z/4)}
 for(let [i,j,l] of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(a[0],a[2])),[]))b.i.push(k+i,k+j,k+l)
}
let glazing;
function windowSheet(){
 let a=document.createElement('canvas');a.width=a.height=1024;let c=a.getContext('2d');
 for(let i=0;i<16;i++){
 c.save();c.translate(i%4*256,Math.floor(i/4)*256);
 c.drawImage(facades[3].map.image,62,54,886,765,0,0,256,256);
 let gradient=c.createLinearGradient(36,0,100,256);
 gradient.addColorStop(0,['#abc4ce','#8ca4b9','#d5dfe6','#aac0c6'][i%4]);gradient.addColorStop(.52,'#465966');gradient.addColorStop(1,i%3?'#1e2d38':'#a46736');
 c.globalAlpha=i<4?.55:.86;c.fillStyle=gradient;c.fillRect(0,0,256,256);c.globalAlpha=1;
 if(i%4!==1){c.fillStyle='#efe6d660';c.fillRect(0,0,42+i*2,256);for(let j=9;j<55;j+=7){c.fillStyle='#d9d4c938';c.fillRect(j,1,3,256)}}
 if(i%3===0){for(let j=0;j<20+(i%5)*34;j+=5){c.fillStyle='#a5a9a7';c.fillRect(0,j,256,4)}}
 c.fillStyle='#12212b77';c.fillRect(0,0,256,19);c.strokeStyle=i>7?'#303a3e':'#dfddd3';c.lineWidth=17;c.strokeRect(4,4,248,248);c.fillStyle=c.strokeStyle;
 if(i%4!==2)c.fillRect(i%2?84:126,5,8,246);
 if(i>=4&&i<12)c.fillRect(6,64,244,7);
 c.restore()}
 glazing=new T.MeshStandardMaterial({map:canvasTex(a),roughness:.27,metalness:.18})
}
function glassUV(i){i=(i%16+16)%16;let u=(i%4)/4,v=.75-Math.floor(i/4)*.25;return [u+.002,v+.002,u+.248,v+.248]}
function customStation(){
 // Survey footprint facing Bahnhofstraße, central sheltered passage.
 let g=obj(town);
 function wing(a,b,depth,police){
 let [x,z]=b,[u,v]=a,w=dist(x,z,u,v),q=obj(g,x,0,z);q.rotation.y=-Math.atan2(v-z,u-x);
 let zinc=0x5c6565,glass=0x36505d,light=0xc5c3b9,brushed=0x999d9c;
 box(q,w/2,6,-depth/2,w,12,depth,zinc,'metal');
 box(q,w/2,13.4,-depth/2-1,w-2,2.8,depth-3,0x646665,'steel');
 for(let j=0,n=Math.ceil(w/2.95);j<n;j++){
 let r=w/n,c=(j+.5)*r;
 for(let l=0;l<3;l++){
 let h=l*3.86+1.92;
 box(q,c,h,.09,r-.16,3.41,.2,glass,'metal');
 box(q,c,h+.69,.21,r-.09,.092,.17,brushed);
 if(l&&j%4===2)box(q,c,h,.29,r-.3,3.58,.27,leafMat);
 else if(l)box(q,c,h-.6,.22,r-.35,1.63,.085,0x40525b,'metal');
 box(q,c-r/2,h,.28,.16,3.85,.56,light,'metal')}
 box(q,c,13.53,-2.36,r-.4,1.88,.5,glass,'metal')}
 for(let f of [3.84,7.7,11.58])box(q,w/2,f,.3,w,.33,.68,brushed,'metal');
 box(q,w/2,3.68,1.06,w+.25,.22,2.38,zinc);
 sign(q,w*.52,3.02,.52,police?6.2:7.3,.86,police?'POLIZEI':'Rheydt Hbf','#113462','#ffffff');
 for(let [l,r] of [[[0,0],[w,0]],[[0,-depth],[0,0]],[[w,0],[w,-depth]],[[w,-depth],[0,-depth]]]){
 function at([j,k]){return [x+(j*(u-x)-k*(v-z))/w,z+(j*(v-z)+k*(u-x))/w]}
 lineBlock(...at(l),...at(r))}
 }
 wing([-334.1,547],[-344.4,570],17,false);
 wing([-350.2,581.8],[-342.7,602.8],17,true);
 box(g,-354,9,-0+575.8,19,9.3,12.7,0x707876,'steel');
 box(g,-344.3,4.52,575.8,2,.34,13.35,0xc0c1bb);
 sign(g,-343.9,6.81,575.8,11,1.62,'Rheydt Hbf','#163366','#ffffff',PI/2);
 deck([[-369,571],[-342,571],[-341,581.9],[-369,581.9]],.026,pavers,3.25);
 for(let j of [-1,1]){
 box(g,-346.2,2.2,575.8+j*4.68,.74,4.4,.74,0x777e81,'metal');
 box(g,-355,2.2,575.8+j*4.94,17,4.4,.38,0x3e525b,'metal');
 for(let i=0;i<6;i++)box(g,-347-i*3,2.2,575.8+j*4.68,.095,4.4,.19,0xb2b8b6,'metal')}
 for(let i=0;i<4;i++){box(g,-348-i*5,4.27,575.7,.28,.065,8,0xffefcd,'lit')}
 batch(g)
}
// Neighbourhood errands remain separate from story checkpoints and online rooms.
let footJob=null,footTime=0;
const destinations=[{x:-6.7,z:.24,label:'Kiosk am Markt'},{x:-320.1,z:578,label:'Rheydt Hbf'},{x:374.9,z:109,label:'Gracht'},{x:115.8,z:29.49,label:'Limitenstraße'}];
function soloWalk(){return mode==='road'&&!inHub()&&!side&&(visit||save.chapter==='7')}
function localTarget(){
 if(P.drive||inHub())return null;
 if(footJob&&delta(P,footJob)<3.7&&sight(P,footJob))return {text:'Abgeben',task:deliver};
 if(delta(P,kiosk)<3.3&&sight(P,kiosk))return {text:'Kiosk',task:snackBar};
 let p=people.find(p=>!(p.fall>0)&&delta(P,p)<2.78&&sight(P,p));
 if(p&&!alert)return {text:'Reden',task:()=>errands(true)};
 
 return null
}
function nearbyOfficer(){return units.find(o=>o.active&&!(o.stun>0)&&delta(o,P)<=2.24&&sight(P,o))}
function actionFoot(){
 let item=localTarget();if(item)return item.task();
 if(!footJob&&nearest()&&delta(P,nearest())<5.35)return vehicle();
 errands(false)
}
function errands(person=false){
 let can=soloWalk(),opts='',desc=person?'„Ich muss noch ein Paket loswerden. Kannst du das für mich übernehmen?“':'Hier kannst du Kurieraufträge annehmen oder zum Kiosk gehen. Sprich Passanten an, wenn du in ihrer Nähe bist.';
 if(!can)desc='Du bist auf einem Auftrag. Im freien Spiel kannst du hier auch Pakete ausliefern.';
 if(footJob){
 desc='Bring das Paket zu Fuß zum Ziel „'+footJob.label+'“. Noch '+Math.ceil(footTime)+' Sekunden für '+footJob.money+' €.';
 opts=btn('Weg zeigen',()=>{objective=footJob;navAt=-1;close()},'main')+btn('Abbrechen',()=>cancelDelivery('Auftrag abgebrochen'))}
 else if(can){
 let choices=destinations.filter(p=>delta(P,p)>25).sort((a,b)=>delta(P,a)-delta(P,b));
 let target=choices[(save.delivered||0)%Math.min(2,choices.length)];
 let path=roadPlan(P,target,false),last=P,length=0;for(let p of path){length+=delta(p,last);last=p}
 let seconds=35+Math.ceil(Math.max(delta(P,target)*1.48,length)/4.3),money=Math.round(seconds*1.6)+35;
 desc=(person?'„Kannst du das für mich übernehmen?“<br>':'')+'Zu Fuß nach '+target.label+' · '+seconds+' s · '+money+' € + 45 XP';
 opts=btn('Paket nehmen',()=>{footTime=seconds;objective=footJob={...target,money};navAt=-1;close();msg('Zu Fuß ausliefern · Am Ziel „Abgeben“ antippen')},'main')+btn('Zum Kiosk',()=>{objective=destinations[0];navAt=-1;close()})}
 tip(person?'Nachbarschaft':'Unterwegs',desc,opts+btn('Weiter',close),'Rheydt · '+save.money+' €')
}
function snackBar(){
 let cap=save.assets?.includes(1)?125:100,left=Math.max(0,cap-P.hp),food=btn('Brötchen · 4 €',()=>{
 if(!left||save.money<4)return msg(left?'Du brauchst 4 €':'Du bist bereits fit');
 save.money-=4;P.hp+=Math.min(left,35);persist();close();msg('+'+Math.ceil(Math.min(left,35))+' LP')});
 let chance=Date.now()>(save.lockedUntil||0);
 let opts=food+(soloWalk()&&!footJob&&chance&&!alert?btn('Überfallen',()=>{
 save.lockedUntil=Date.now()+240000;grant(85,10);close();wanted(2);msg('Kasse geleert · +85 € · Polizei alarmiert')},'mini'):'');
 tip('Kiosk am Markt',Math.ceil(P.hp)+' / '+cap+' LP · Brötchen gibt bis zu 35 LP. '+(!chance?'Die Kasse ist leer.':''),opts+btn('Weiter',close),'Bargeld · '+save.money+' €')
}
function cancelDelivery(s){footJob=objective=null;footTime=0;navAt=-1;if(paused)close();msg(s)}
function deliver(){if(!footJob||delta(P,footJob)>3.7||P.drive||footTime<=0)return;
 let amount=footJob.money;save.delivered=(save.delivered||0)+1;grant(amount,45);cancelDelivery('Zugestellt · +'+amount+' € · +45 XP');sound(733,.23)}
function footStep(dt){
 if(footJob){footTime-=dt;if(footTime<=0)cancelDelivery('Zeit abgelaufen')}
 if(P.leap>0)P.leap=Math.max(0,P.leap-dt);
 P.punch=Math.max(0,(P.punch||0)-dt);
 if(!P.drive&&P.motion&&!P.leap&&t>(P.stepTime||0)){P.stepTime=t+(P.motion===2?.254:.355);effect('step',.31,.86+Math.random()*.28)}
}
function punchOfficer(){
 if(P.drive||P.punch>0||inHub())return;
 P.punch=.52;
 let o=nearbyOfficer();if(!o){sound(176,.07,'noise',.027);return}
 P.yaw=ang(P,o);o.stun=o.stunStart=2.2;o.kx=Math.sin(P.yaw)*4;o.kz=-Math.cos(P.yaw)*4;custody=0;wanted(1);sound(95,.14,'noise',.14);msg('Gegenwehr · Fahndung steigt')
}
function policeImpact(o,dt){
 let v=P.drive;
 if(!o.stun&&v&&!P.seat&&Math.abs(v.speed)>3.2&&intrusion(v,o,.24)){
 o.stun=o.stunStart=3.25;o.kx=v.dx*.8;o.kz=v.dz*.8;v.speed*=.68;v.hp=Math.max(1,v.hp-9);custody=0;wanted(2);msg('Zusammenstoß · Verstärkung unterwegs');collideSound(Math.abs(v.speed))}
 if(!(o.stun>0))return false;
 o.stun=Math.max(0,o.stun-dt);let r=Math.min(1,(o.stunStart-o.stun)/.32,o.stun/.67)*1.45;
 move(o,o.kx*dt,o.kz*dt,.31);o.kx*=Math.exp(-dt*3.1);o.kz*=Math.exp(-dt*3.1);
 pose(o,o.x,o.z,o.yaw,0,Math.max(0,Math.sin((3.25-o.stun)*5))*Math.max(0,o.stun-2.66)+.156*(1-Math.cos(r)),r);
 return true
}
function armMotion(){
 if(!hero?.show||mode!=='road'||P.drive||!P.punch)return;
 let arm=hero.body.getObjectByName('ArmR'),elbow=hero.body.getObjectByName('ElbowR');
 if(arm&&elbow){let t=1-P.punch/.52;arm.rotation.x=-1.52*Math.sin(PI*t);elbow.rotation.x=-.8*(1-Math.sin(PI*t))}
}
