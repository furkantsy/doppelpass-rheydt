// V13 · Verkehr: mehr fahrende Autos rund um Furkan, Ampeln an großen Kreuzungen mit Haltelinie,
// Rücksicht auf Fußgänger, Rotlichtverstöße kosten Bußgeld; weniger Verkehr in der Nacht.
let extraCars13=[],signals13=[],sigMats13=null;
on13('boot',()=>{
 let cols=[0x7b858c,0x1f292a,0xd1d2cd,0x9f151a,0x306692,0x434448,0xbec4c6,0x2a343a,0x27463b,0xe3e1da,0x842421,0x171c22];
 for(let i=0;i<12;i++){let root=auto(cols[i]);root.visible=false;let v={root,lamp:null,i:cars.length,available:true,extra13:true};cars.push(v);extraCars13.push(v)}
 // Ampeln: Knoten mit mindestens drei Fahrbahnen und breiten Straßen, nahe am Zentrum
 sigMats13={red:mat(0xff3b2f,'lit'),green:mat(0x3dff7a,'lit'),off:mat(0x2a2522),amber:mat(0xffb52c,'lit')};
 let nodes=roadNodes.filter(n=>(n.car||[]).length>=3&&(n.lanes||[]).some(l=>l.w>=7.4)).sort((a,b)=>dist(a.x,a.z,40,40)-dist(b.x,b.z,40,40)).slice(0,22);
 for(let n of nodes){
  if(signals13.some(s=>delta(s,n)<30))continue;
  let s={x:n.x,z:n.z,node:n,lamps:[]};n.signal13=s;
  let lanes=(n.lanes||[]).slice(0,4);
  for(let l of lanes){let a=l.yaw+PI,ox=Math.sin(a)*(l.w*.5+1.6)+Math.cos(a)*(l.w*.5+.8),oz=-Math.cos(a)*(l.w*.5+1.6)+Math.sin(a)*(l.w*.5+.8),x=n.x+ox,z=n.z+oz;
   if(streetBlocked(x,z,.15)||onLane(x,z,.1))continue;
   let g=obj(town,x,0,z);g.rotation.y=-l.yaw;pole(g,0,1.6,0,.06,3.2,0x2f3437,'metal');box(g,0,3.2,0,.32,.9,.26,0x1b1f22);
   let r=box(g,0,3.48,-.14,.18,.18,.04,sigMats13.off),y=box(g,0,3.2,-.14,.18,.18,.04,sigMats13.off),gr=box(g,0,2.92,-.14,.18,.18,.04,sigMats13.off);
   s.lamps.push({r,y,g:gr,axis:Math.abs(Math.sin(l.yaw+PI))>.7?1:0})}
  if(s.lamps.length)signals13.push(s);else n.signal13=null}
});
// Phase: 14 s Achse A grün, 3 s gelb, 14 s Achse B grün, 3 s gelb
function phase13(){let c=(t%34);return c<14?[0,'g']:c<17?[0,'y']:c<31?[1,'g']:[1,'y']}
function lightFor13(axis){let [a,s]=phase13();return a===axis?s:'r'}
function axisOf13(yaw){return Math.abs(Math.sin(yaw))>.7?1:0}
function redFor13(v,l,d){let n=l.b,s=n?.signal13;if(!s||d>16||d<4.5)return false;let st=lightFor13(axisOf13(l.yaw));return st==='r'||st==='y'&&d>9}
let sigTick13=0;
on13('tick',dt=>{
 if(mode!=='road')return;
 if(t>sigTick13){sigTick13=t+.25;for(let s of signals13){if(delta(s,P)>160)continue;for(let q of s.lamps){let st=lightFor13(q.axis);q.r.material=st==='r'?sigMats13.red:sigMats13.off;q.y.material=st==='y'?sigMats13.amber:sigMats13.off;q.g.material=st==='g'?sigMats13.green:sigMats13.off}}}
 // Rotlichtverstoß des Spielers
 let v=P.drive;if(v&&Math.abs(v.speed)>5&&!inHub()){for(let s of signals13){if(delta(v,s)>5)continue;if(t<(s.cool13||0))continue;s.cool13=t+8;
  if(lightFor13(axisOf13(v.yaw))==='r'){save.points13=(save.points13||0)+1;save.fines13=(save.fines13||0)+90;text13('Bußgeldstelle MG','Rotlichtverstoß an einer Ampelkreuzung: 90 € und 1 Punkt.');if(alert)police=Math.max(police,5)}}}
});
// Zusätzlicher Verkehr: verteilt auf Fahrspuren 70–190 m um Furkan, in der Nacht nur die Hälfte
function seedExtra13(v,far){
 if(!lanePool)return false;let best=null;
 for(let k=0;k<30;k++){let l=lanePool[Math.floor(Math.random()*lanePool.length)],p=lanePoint(l,.3+Math.random()*.4),d=delta(p,P);
  if(d<(far?95:70)||d>190||carBarrier(p,v,true))continue;if(far&&sight(P,p))continue;best={l,p};break}
 if(!best)return false;Object.assign(v,best.p,{lane:best.l,moving:true,on:true,tag:'traffic',chasing:false,own:false,speed:4,dx:0,dz:0,hp:100,link:null,cargo13:0,parcels13:0});return true
}
on13('road',()=>{
 let h=clock13().h,n=h>=23||h<6?6:12;
 extraCars13.forEach((v,i)=>{v.tag='traffic';v.own=false;v.chasing=false;if(i<n&&!inHub())seedExtra13(v,false);else{v.on=false;v.moving=false}})
});
let respawn13=0;
on13('tick',()=>{
 if(mode!=='road'||inHub()||t<respawn13)return;respawn13=t+1.5;
 let h=clock13().h,n=h>=23||h<6?6:12;
 extraCars13.forEach((v,i)=>{if(v===P.drive||v.own)return;if(i>=n){if(v.on&&delta(v,P)>120){v.on=false;v.moving=false}return}
  if(!v.on||delta(v,P)>230||!v.moving&&!v.lane)seedExtra13(v,true)})
});
// Rücksicht: Verkehr hält vor Fußgängern auf der Fahrbahn
function yield13(v,yaw){for(let p of people){if(p.off13||p.ko)continue;let dx=p.x-v.x,dz=p.z-v.z;if(Math.abs(dx)>7||Math.abs(dz)>7)continue;let f=dx*Math.sin(yaw)-dz*Math.cos(yaw),s=Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw));if(f>1&&f<6.5&&s<1.5)return true}return false}
