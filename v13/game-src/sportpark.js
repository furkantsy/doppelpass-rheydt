// Geodata in metres, east / south. The gate and track have different centres.
const campus9={x:367.8,z:-714.8,label:'Campuspark · Training'},plan9=pt(283,-787.1),office9=pt(304,-791.7);
function northRoad(){
 const n=osm.nord;
 // Add a routing anchor on the long Jahnplatz segment, then a short walk to the steps.
 let way=n.roads.find(a=>a[0]==='Jahnplatz'&&a[2].length===4);
 if(way){
 let [a,b]=way[2].slice(-2),u=(-703-a[1])/(b[1]-a[1]),turn=[mix(a[0],b[0],u),-703];
 way[2].splice(-1,0,turn);
 n.roads.push(['Zum Campuspark',2.4,[turn,[337,-707.5],[357.5,-712.4]],'footway',0])
 }
 osm.road.push(...n.roads);
 for(let [i,h,p] of n.houses)osm.bld.push([i,h*3.1,p]);
 for(let [s,p] of n.sport)osm.area.push([1,p]);
 for(let [k,p] of n.land)if(k)env.parking.push(p);
}
function northWalls(n){
 for(let [id,f,p] of n.houses){
 let h=f*3.14+.27,clay=id%3===0,skin=clay?mat(0xe4c6b8,'brick'):mat([0xebe6d9,0xcac6b9,0xe5e4dd,0xd3c2a8][id%4],'plaster');
 deck(p,h,mat(id%4?0x535756:0x856155,'wall'));
 for(let i=0;i<p.length;i++){
 let a=p[i],b=p[(i+1)%p.length],d=dist(...a,...b);if(d<.02)continue;
 lineBlock(...a,...b);edgePanel(a,b,0,h,[0,0,d/3,h/3],skin);
 if(d<2.1)continue;
 const spot=(u,v)=>[a[0]+((b[0]-a[0])*u-(b[1]-a[1])*v)/d,a[1]+((b[1]-a[1])*u+(b[0]-a[0])*v)/d];
 edgePanel(spot(-.09,.1),spot(d+.09,.1),h-.27,.28,[],mat(0x474b4c));
 edgePanel(spot(0,.05),spot(d,.05),0,.46,[],mat(0x8c8984));
 let c=Math.max(1,Math.floor(d/2.63));
 for(let k=0;k<c;k++)for(let j=0;j<f;j++){
 let l=d*(k+.5)/c,r=Math.min(d*.34,id%2?.83:1.04),door=k===0&&!j&&d>4.5;
 let y=door?.05:.85+j*3.14;
 edgePanel(spot(l-r,.069),spot(l+r,.069),y,door?2.45:1.58,glassUV((id+j+2*k)%12),glazing)
 }
 }}
}
function sportLamps(g,x,z,h){
 pole(g,x,h*.5,z,.14,h,0x939693,'metal');
 let a=obj(g,x,h,z);a.rotation.x=.32;a.rotation.y=z>0?PI:0;
 box(a,0,0,0,h*.21,h*.102,.35,0x26373e);
 for(let i=-2;i<3;i++)for(let j of [-1,1])box(a,i*h*.04,j*h*.024,.19,h*.035,h*.039,.12,0xfff9df,'lit')
}
function loop9(g,r,len,w,y,color){
 for(let s of [-1,1]){
 box(g,s*r,y,0,w,.022,2*len,color);
 let q=mesh(g,new T.RingGeometry(r-w/2,r+w/2,50,1,s<0?0:PI,PI),0,y+.006,s*len,mat(color));q.rotation.x=-PI/2
 }}
function parkField(g,w,l){
 box(g,0,.008,0,w+3,.063,l+3,0x468858,'grass');
 for(let s of [-1,1]){
 for(let x of [-w/2,w/2])box(g,x,.053,0,.13,.014,l,white);
 for(let z of [0,l*s*.5])box(g,0,.055,z,w,.012,.14,white);
 box(g,0,.055,s*(l/2-15),36,.014,.14,white);
 for(let side of [-1,1]){
 box(g,side*18,.054,s*(l/2-7.5),.14,.017,15,white);
 pole(g,side*3.66,1.22,s*l*.5,.078,2.44,white)}
 box(g,0,2.44,s*l*.5,7.44,.15,.15,white);
 }
 let q=mesh(g,new T.RingGeometry(8.9,9.05,56),0,.067,0,mat(white));q.rotation.x=-PI/2
}
function northPark(){
 const n=osm.nord;
 for(let x=-670;x<620;x+=80)for(let z=-1136;z< -496;z+=80)
 deck([[x,z],[x+80,z],[x+80,z+80],[x,z+80]],-.078,mat(0x779060,'grass'),8);
 northWalls(n);
 for(let [x,z] of n.trees)plant(x,z,10+Math.abs(x)%5,false);
 for(let [k,p] of n.land)if(!k)deck(p,-.054,mat(0x658449,'grass'),6);
 let g=obj(town);
 for(let [tag,p] of n.sport){
 if(tag!=='soccer'){
 deck(p,-.016,mat(tag==='tennis'?0xbc7655:tag==='field_hockey'?0x3e7977:0x788786,'wall'));
 for(let i=0;i<p.length;i++)stripe(p[i],p[(i+1)%p.length],.11,.023,mat(white));
 if(tag==='tennis'&&p.length===4)beam(g,V(...[mix(p[0][0],p[1][0],.5),1,mix(p[0][1],p[1][1],.5)]).toArray(),[mix(p[2][0],p[3][0],.5),1,mix(p[2][1],p[3][1],.5)],.043,white);
 continue}
 let x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;
 let field=obj(g,x,0,z),s=dist(...p[0],...p[1]),d=dist(...p[1],...p[2]),w=Math.min(s,d),l=Math.max(s,d);
 field.rotation.y=.237;parkField(field,w,l);
 if(z<-830){
 loop9(field,40,44,8,.021,0xb8654c);for(let i=0;i<=6;i++)loop9(field,36.1+i*1.29,44,.075,.045,0xffe6cd);
 for(let i=0;i<17;i++){
 box(field,-47-i*.92,i*.38,0,1.02,.58,93,0xa7a6a0);
 box(field,46+i*.84,i*.28,0,.93,.42,92,0x989893)}
 for(let i=-43;i<44;i+=8)pole(field,-60,7,i,.21,14,0x56595a);
 box(field,-54,13,0,18,.62,96,0x777e81).rotation.z=-.105;
 sign(field,-44.95,13.69,0,41,1.5,'GRENZLANDSTADION   •   RHEYDT','#254439','#fff',PI/2);
 for(let f of [-1,1])for(let u of [-1,1])sportLamps(field,f*45,u*53,27);
 }else{
 for(let u of [-1,1]){
 for(let k of [-1,0,1])sportLamps(field,u*(w/2+5),k*l*.48,15);
 for(let k=-5;k<=5;k++)pole(field,k*3.8,3.8,u*(l/2+3.46),.055,7.6,0x4c5753);
 for(let j=1;j<=7;j++)box(field,0,j,u*(l/2+3.46),38,.026,.026,0x485954);
 if(w>60)for(let a of [-1,1])for(let i=0;i<4;i++)box(field,u*(w/2+2.9+i*.75),.19+.38*i,a*11,.8,.42,18,0xadc2bb)
 }}
 }
 // Historic turnstile line on the south side. Clear passage through the central gates.
 let gate=obj(g,295.8,0,-793.4);gate.rotation.y=.24;
 deck([[276,-791],[309,-799],[315,-777],[280,-768]],-.032,pavers,3);
 for(let x of [-11.2,-7.2,-3.6,0,3.4,6.8]){
 for(let u of [-1,1])box(gate,x+u*1.34,1.54,0,.2,3.08,.32,0x53615c);
 box(gate,x,2.96,0,3.08,.17,2.27,0x9ca5a0);
 if(x===0||x===3.4)continue;
 box(gate,x,1.35,0,1.95,2.7,1.98,0xb6ab8e,'brick');
 box(gate,x,1.67,1.02,1.54,1.13,.09,0x40525c,'metal');
 box(gate,x,1.1,1.16,1.68,.105,.42,0xdddac9);
 lineBlock(295.8+.971*x-1,-793.4-.238*x,295.8+.971*x+1,-793.4-.238*x,.93)
 }
 sign(gate,-1.7,3.91,.73,9.2,.65,'GRENZLANDSTADION','#ece9df','#213e38');
 for(let [x,label] of [[-13,'SPIELPLAN'],[8.9,'VEREINSBÜRO']]){
 box(gate,x,1.14,3.2,2.96,2.24,.15,0x314146);
 sign(gate,x,1.6,3.3,2.8,.56,label);sign(gate,x,.89,3.3,2.8,.68,'RHEYDT  •  JAHNPLATZ','#f4f3e7','#324239')}
 let cp=obj(g,357.5,0,-712.4);cp.rotation.y=.235;
 for(let u of [-1,1])box(cp,0,2,4.2*u,.25,4,.25,0x364247);
 sign(cp,0,3.46,0,9,1.14,'CAMPUSPARK  RHEYDT','#143a3d','#fff',-PI/2);
 for(let i=-3;i<=3;i++)box(cp,5+i*.94,.032+i*.003,0,.92,.07,4.71,0xbcbbb4);
 for(let [a,b,num] of [[[83,-736],[268,-784],15],[[130,-573],[308,-612],14],[[317,-662],[295,-754],9],[[353,-640],[520,-679],15],[[207,-839],[271,-853],7],[[115,-842],[88,-957],13],[[154,-867],[182,-785],8],[[350,-802],[444,-827],9]]){
 for(let j=0;j<num;j++){let f=j/num,x=mix(a[0],b[0],f),z=mix(a[1],b[1],f);if(!streetBlocked(x,z,.6))plant(x,z,9+(j*13)%7,false)}}
 for(let [x,z,n] of [[333,-630,'Jahnplatz'],[332,-636,'Nordstraße'],[98,-723,'Seminarstraße'],[300,-772,'Grenzlandstadion'],[351,-638,'Campuspark']]){
 if(onLane(x,z,.15))continue;
 pole(g,x,1.58,z,.056,3.16,0x9b9d9c);sign(g,x,2.87,z,3.24,.56,n,'#214678','#ffffff',.24)}
 park12(g,gate);venue11(g,gate);batch(g)
}
