// Fahrtrichtung aus den OSM-Wegen. In der X/Z-Ebene ist rechts (-dz,dx).
function markLane(a,b,w,one){
 const add=(p,q)=>{(p.lanes??=[]).push({a:p,b:q,yaw:ang(p,q),off:one?.36:Math.min(1.86,w*.236),w})}
 if(one!==-1)add(a,b);if(one!==1)add(b,a)
}
function lanePoint(l,f){
 return {x:mix(l.a.x,l.b.x,f)+Math.cos(l.yaw)*l.off,z:mix(l.a.z,l.b.z,f)+Math.sin(l.yaw)*l.off,yaw:l.yaw}
}
let lanePool;
function seedLanes(){
 lanePool??=roadNodes.flatMap(a=>a.lanes||[]).filter(l=>l.w>5.6&&delta(l.a,l.b)>10&&l.a.car.some(e=>e[0]===l.b));
 for(let v of cars.slice(4,8)){
 let best=Infinity,at;
 for(let l of lanePool){
 let p=lanePoint(l,.44),d=delta(p,v);if(d>=best||carBarrier(p,v))continue;
 best=d;at=l}
 v.lane=at;if(at)Object.assign(v,lanePoint(at,.44));else v.moving=false
 }
 for(let p of people){let [x,z]=laneSide(p.x,p.z);Object.assign(p,{x,z,baseZ:z,cross:null})}
}
function trafficRoute(v,dt){
 let l=v.lane;if(!l)return;
 let dest=lanePoint(l,1),d=delta(v,dest);
 if(d<1.6){
 let next=(l.b.lanes||[]).filter(q=>q.b!==l.a&&q.w>=5&&l.b.car.some(e=>e[0]===q.b)&&Math.abs(wrap(q.yaw-l.yaw))<2.22)
 .sort((a,b)=>Math.abs(wrap(a.yaw-l.yaw))-Math.abs(wrap(b.yaw-l.yaw)))[0];
 if(!next){v.moving=false;v.speed=0;return}
 v.lane=l=next;dest=lanePoint(l,1)}
 let a=ang(v,dest),angle=wrap(a-v.yaw),yaw=v.yaw+hold(angle,dt*2.7);
 let s=(5+(v.extra13?v.i%8:v.i)*.56)*clamp(1-Math.abs(angle)*.65,.23,1);
 if(redFor13(v,l,d)||yield13(v,yaw))s=0;
 let pos=m=>({x:v.x+Math.sin(yaw)*m,z:v.z-Math.cos(yaw)*m,yaw});
 if(carBarrier(pos(1.35),v,true))s=0;
 v.speed+=clamp(s-v.speed,-dt*12,dt*3);
 let q=pos(dt*v.speed);
 if(!carBarrier(q,v,true))Object.assign(v,q);else v.speed=0
}
// A small work queue keeps distant detail construction out of the main driving step.
let work8=[],recent8=new Set(),lastHeading8=0;
function detailsNearby(){
 let speed=P.drive?.speed||0,y=P.yaw+(speed<0?PI:0),ahead=Math.min(74,Math.abs(speed)*3);
 let target=pt(P.x+Math.sin(y)*ahead,P.z-Math.cos(y)*ahead);
 if(!detailAt||delta(detailAt,P)>6||Math.abs(wrap(y-lastHeading8))>.44||Math.abs((detailAt.a||0)-ahead)>14){
  detailAt={x:P.x,z:P.z,a:ahead};lastHeading8=y;work8=[];
  for(let zone of detailTiles.values()){
   let d=delta(zone,P),lead=delta(zone,target);
   if(zone.node)zone.node.visible=d<(renderer.cpu?76:94);
   if(!zone.done&&(d<88||lead<96)){zone.priority=d*.52+lead*.48;work8.push(zone)}
  }
  work8.sort((a,b)=>a.priority-b.priority);
  for(let q of recent8)if(delta(q,P)>202&&recent8.size>112){
    town.remove(q.node);q.node.traverse(o=>{if(o.isMesh&&o.userData.baked)o.geometry.dispose()});
    q.node=null;q.done=false;q.at=0;recent8.delete(q)
  }
 }
 let end=performance.now()+(frameDt>.036?1.4:3.3);
 while(work8.length&&performance.now()<end){
  let z=work8[0];if(!z.node){z.node=obj(town);z.at=0;recent8.add(z)}
  let child=obj(z.node);
  for(let k=0;k<4&&z.at<z.items.length;k++){z.items[z.at++](child);if(performance.now()>end)break}
  batch(child);for(let o of child.children){o.castShadow=false;o.userData.baked=true}
  if(z.at===z.items.length){z.done=true;work8.shift()}
 }
}
