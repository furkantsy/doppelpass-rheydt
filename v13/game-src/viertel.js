// GeoBasis NRW LoD2, DOP and nDOM. Coordinates in local metres, y up.
let env,buildRecord,landRecord,pavers,leafMat,bayPaint,treeSkin,geoSigns,citySlots=[];
async function geoLoad(){
 let read=async n=>(await fetch('/'+n+'.bin')).arrayBuffer();
 let [a,b,c]=await Promise.all([read('bau'),read('boden'),fetch('/umfeld.json').then(r=>r.json())]);
 buildRecord=new Int16Array(a);landRecord=new Uint16Array(b);env=c
}
function districtTextures(){
 function extract(x,y){
 let a=document.createElement('canvas');a.width=a.height=512;
 a.getContext('2d').drawImage(facades[3].map.image,x+7,y+7,1010,1010,0,0,512,512);
 let map=canvasTex(a);return new T.MeshStandardMaterial({map,roughness:.92,bumpMap:map,bumpScale:.035})}
 pavers=extract(0,1024);leafMat=extract(1024,1024);leafMat.color.setHex(0xa6b29a);
 bayPaint=mat(0xe4e0d3);treeSkin=facades[2];treeSkin.alphaTest=.48;treeSkin.bumpMap=null;treeSkin.color.setHex(0xb9c7bc);
 let a=document.createElement('canvas');a.width=a.height=2048;let b=a.getContext('2d'),img=b.createImageData(2048,2048);
 let land=new Uint8Array(1280*1472),j=0;for(let v of landRecord){let k=j+(v>>2);land.fill(v&3,j,k);j=k}
 const colors=[[151,148,140],[106,126,76],[105,106,103],[68,83,56]];
 let seed=5;
 for(let z=0;z<2048;z++)for(let x=0;x<2048;x++){
 let k=(z*2048+x)*4,col=colors[land[Math.floor(z*1472/2048)*1280+Math.floor(x*1280/2048)]],grain=((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)*24;
 for(let c=0;c<3;c++)img.data[k+c]=col[c]+grain;img.data[k+3]=255}
 b.putImageData(img,0,0);
 for(let [x,z,h] of env.trees){let px=(x+660)*1.6,pz=(z+496)*2048/1472,r=h*.67,g=b.createRadialGradient(px,pz,0,px,pz,r);g.addColorStop(0,'#0a1115ac');g.addColorStop(1,'#0a111500');b.fillStyle=g;b.fillRect(px-r,pz-r,r*2,r*2)}
 let ground=new T.MeshStandardMaterial({map:canvasTex(a),roughness:1});
 ground.onBeforeCompile=s=>{s.uniforms.grit={value:tex.road};s.fragmentShader='uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb *= clamp(0.55 + texture2D(grit, vMapUv*vec2(220.,250.)).rrr*4.8,0.43,1.52);')};
 for(let x=-660;x<620;x+=32)for(let z=-496;z<976;z+=32){
 let y=-.046;quad(region(x,z,ground),[x,y,z+32],[x+32,y,z+32],[x+32,y,z],[x,y,z],(x+660)/1280,1-(z+528)/1472,(x+692)/1280,1-(z+496)/1472)}
 landRecord=null;
}
const shopsDE={supermarket:'MARKT',pharmacy:'APOTHEKE',bank:'BANK',bar:'BAR',post_office:'POST',cafe:'CAFÉ',restaurant:'RESTAURANT',fast_food:'IMBISS',bakery:'BÄCKEREI',clothes:'MODE',hairdresser:'FRISEUR',optician:'OPTIK',kiosk:'KIOSK',convenience:'MARKT',chemist:'DROGERIE',florist:'BLUMEN',books:'BUCHHANDLUNG',butcher:'METZGEREI',shoes:'SCHUHE',ice_cream:'EISCAFÉ',doityourself:'BAUMARKT',electronics:'TECHNIK',mobile_phone:'MOBILFUNK',pub:'GASTSTÄTTE',travel_agency:'REISEBÜRO',bicycle:'FAHRRÄDER',laundry:'WASCHSALON',dentist:'ZAHNARZT',doctors:'PRAXIS',dry_cleaning:'REINIGUNG',beauty:'KOSMETIK',jewelry:'JUWELIER',theatre:'THEATER',hotel:'HOTEL',police:'POLIZEI',fuel:'TANKSTELLE',school:'SCHULE'};
function makeSignSheet(){
 let a=document.createElement('canvas');a.width=a.height=2048;let b=a.getContext('2d'),map=new Map();
 function put(s,bg,fg='#ffffff'){
 if(map.has(s)||map.size>=512)return;
 let i=map.size,x=i%8*256,y=(i>>3)*32;b.fillStyle=bg;b.fillRect(x,y,256,32);b.fillStyle=fg;b.font='bold 24px Arial';b.textAlign='center';b.fillText(s,x+128,y+25,244);
 map.set(s,[(x+1)/2048,1-(y+31)/2048,(x+255)/2048,1-(y+1)/2048])}
 for(let [n] of env.signs)put(n,'#214377');
 for(let s of Object.values(shopsDE))put(s,['#223d43','#825335','#78262a','#314559','#244733'][s.length%5]);
 for(let [x,z,n] of env.stops)put(n,'#f1ecda','#1a2924');
 put('Rheydt Hbf','#152961');
 geoSigns={m:new T.MeshBasicMaterial({map:canvasTex(a)}),map}
}
function realBuildings(){
 let buf=buildRecord,i=0,index=0;
 const roofM=[0x3d3c3b,0x645e59,0x8c8981,0x884a37,0xad6a4a].map(c=>mat(c,'grass'));
 const walls=[0xf2f1ee,0xcac9be,0xe3cead,0xe3e3de,0xc7bdb5,0xe7dcd3].map(c=>mat(c,'plaster'));
 let trim=mat(0x696963),sill=mat(0xaca99f),brick=mat(0xe4d9d4,'brick');
 while(i<buf.length){
 let x=buf[i++]/10,z=buf[i++]/10,h=buf[i++]/10,home=buf[i++],roof=buf[i++],nw=buf[i++],nr=buf[i++],id=index++,kind=env.shops[id];
 if(kind||osm.arch[id]==='sports_hall')shopSpots13.push({id,x,z,kind:kind||'gym'});
 let apt=x>255&&x<410&&z>75&&z<210&&h>8,old=!apt&&home&&h>5&&(roof>2||id%7===1),office=!home&&h>5;
 let wall=apt?walls[[0,3,0,1][id%4]]:old||id%9===1?brick:walls[id%6];
 let arch=osm.arch[id],cut=osm.cuts[id],lift=cut?Math.min(4.35,h):0;
 let ignore=(x>103&&x<133&&z< -404&&z> -434)||(id===4837)||osm.skip.includes(id)||arch==='station';
 if(cut&&!ignore)undercroft(cut,lift);
 if(arch==='theater'||arch==='church')wall=brick;
 if(arch==='office'||arch==='school'||arch==='garage')wall=walls[3];
 let polys=[];
 for(let n=0;n<nw+nr;n++){
 let count=buf[i++],p=[];
 for(let j=0;j<count;j++){let X=buf[i++]/10,Z=buf[i++]/10,Y=buf[i++]/10;p.push([X,Y,Z])}
 if(ignore)continue;
 if(n>=nw){if(lift)lowCeiling(p,lift);
 let b=region(x,z,roofM[roof]),k=b.v.length/3;
 for(let a of p){b.v.push(...a);b.uv.push(a[0]/4,a[2]/4)}
 for(let [l,m,r] of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(a[0],a[2])),[]))b.i.push(k+l,k+r,k+m);
 continue}
 let nx=0,nz=0;
 for(let j=0;j<p.length;j++){
 let [u,y,v]=p[j],[U,Y,V]=p[(j+1)%p.length];nx+=(y-Y)*(v+V);nz+=(u-U)*(y+Y)}
 let len=Math.hypot(nx,nz);if(len<.01)continue;nx/=len;nz/=len;
 let us=p.map(a=>(a[0]-p[0][0])*nz-(a[2]-p[0][2])*nx),lo=Math.min(...us),w=Math.max(...us)-lo;
 let a=p[0][0]+lo*nz,b=p[0][2]-lo*nx;
 let base=Math.min(...p.map(v=>v[1])),high=Math.min(...p.map(v=>v[1]>.8?v[1]:Infinity));
 if(lift)for(let q of p)q[1]=Math.max(q[1],lift);let g=region(x,z,wall),k=g.v.length/3;
 for(let j=0;j<p.length;j++){g.v.push(...p[j]);g.uv.push(us[j]/3.6,p[j][1]/3.6)}
 for(let [l,m,r] of T.ShapeUtils.triangulateShape(p.map((q,j)=>new T.Vector2(us[j],q[1])),[]))g.i.push(k+l,k+m,k+r);
 if(base>.58||!Number.isFinite(high))continue;
 if(!lift)lineBlock(a,b,a+nz*w,b-nx*w);
 if(w<1.6||high<2)continue;
 polys.push({w,a,b,nx,nz,H:Math.min(h,high)})}
 let front,score=-1;
 for(let p of polys){
 let best=0;
 for(let k of [3,6,9,13])if(onLane(p.a+p.nz*p.w/2+p.nx*k,p.b-p.nx*p.w/2+p.nz*k)){best=20-k;break}
 if(best+Math.min(14,p.w)>score){score=best+Math.min(14,p.w);front=p}}

 if(home&&front&&h>=5&&!lift&&!kind)for(let s of polys)if(s.w>5)frontages.push({...s,id,h});for(let side of polys){
 let {w,a,b,nx,nz,H}=side;if(H<1.9)continue;
 let pt=(u,d)=>[a+u*nz+nx*d,b-u*nx+nz*d];
 function panel(l,r,y,height,m,uv=[0,0,1,1],d=.035){edgePanel(pt(l,d),pt(r,d),y,height,uv,m)}
 if(lift){
 if(H>lift+.2){panel(0,w,lift,.23,trim,[],.07);
 let n=Math.max(1,Math.round((H-lift)/3.2)),f=(H-lift)/n;
 if(f>1.8)for(let l=0;l<n;l++)for(let j=1.5;j<w-.84;j+=3.13)panel(j-.83,j+.83,lift+l*f+f*.23,f*.59,glazing,glassUV(id+j*2+l|0),.079)}
 continue}
 let levels=Math.max(1,Math.round(H/(apt?3.25:3.18))),floor=H/levels;
 if(arch==='church'||arch==='theater'){
 if(w>3&&H>4){
 if(arch==='theater'&&nx>.15){
 let n=Math.ceil(w/2.7);for(let j=0;j<n;j++){
 let l=w*j/n,r=w*(j+1)/n;
 panel(l,r,.15,Math.min(6.6,H-.25),glazing,glassUV(10),.12);
 panel(l,l+.14,0,Math.min(H,7),sill,[],.3)}
 panel(0,w,6.54,.48,trim,[],.79);
 if(w>13&&H>10)panel(w/2-5,w/2+5,7.6,1.42,geoSigns.m,geoSigns.map.get('THEATER'),.28)}
 else for(let j=1.46;j<w-.61;j+=3.43){
 panel(j-.68,j+.68,H*.23,H*.52,glazing,glassUV(13),.082);
 panel(j-.91,j-.71,.2,H*.82,trim,[],.16)}
 }continue}
 if(arch==='garage'||arch==='garages'||H<3.42&&w>4&&!kind){
 for(let f=0;f<levels;f++){
 let n=Math.max(1,Math.round(w/3.2));
 for(let j=0;j<n;j++)panel(j*w/n+.09,(j+1)*w/n-.09,f*floor+.1,floor*.73,mat(0x656969,'steel'),[0,0,2,1],.083);
 panel(0,w,f*floor+floor*.79,.28,trim,[],.082)}
 continue}
 if(arch==='school'||arch==='office'||arch==='sports_hall'||arch==='kindergarten'||office&&!kind&&w>9&&H>9){
 for(let f=0;f<levels;f++){
 let n=Math.max(1,Math.round(w/(arch==='school'?1.86:2.28)));
 for(let j=0;j<n;j++)panel(j*w/n+.083,(j+1)*w/n-.083,f*floor+.74,floor*.63,glazing,glassUV((id+f+j%4)%4+(arch==='school'?4:8)),.092);
 panel(0,w,f*floor+.5,.25,trim,[],.14)}
 continue}
 panel(0,w,.001,.41,trim,[],.019);panel(0,w,H-.19,.18,trim,[],.075);
 let store=kind&&side===front&&w>4.5;
 if(store){
 if(['kiosk','bakery','cafe','convenience','supermarket'].includes(kind)&&w>3.9){
 let [sx,sz]=pt(w/2,0),[x,z]=pt(w/2,1.43);
 portals.push({x,z,sx,sz,yaw:Math.atan2(nx,nz),label:shopsDE[kind],kind:kind==='bakery'||kind==='cafe'?kind:'kiosk'})}
 for(let j=0,n=Math.ceil(w/8);j<n;j++)panel(j*w/n,(j+1)*w/n,.07,floor-.13,facades[1],[.51,.004,.988,.144]);
 let span=Math.min(w*.93,6.6);
 panel((w-span)/2,(w+span)/2,floor-.82,.71,geoSigns.m,geoSigns.map.get(shopsDE[kind]),.12)}
 if(w<2.35)continue;
 let start=store?floor:0;
 if(old&&w>6&&w<17&&levels>1){
 let n=Math.max(1,Math.round(w/(old?11.8:13)));
 let u=old?(id%3?.004:.504):(id%2?.004:.504),v=old?.504:.154;
 for(let j=0;j<n;j++)for(let y=start;y+.95<H;y+=floor*3){
 let ph=Math.min(H-y-.14,floor*3);
 panel(j*w/n,(j+1)*w/n,y,ph,facades[1],[u,v+(old&&y>0?.16:0),u+.492,old?.997:.496])}
 continue}
 let endBlock=apt&&Math.abs(nx)>.8&&w<=14,balcony=w>8&&((apt&&!endBlock)||home&&id%4===0&&levels>=2);
 let bw=balcony?Math.min(w*.31,3.55):0,width=w-bw;
 wallDetail(side,id,apt,levels,floor,balcony,bw);let cols=endBlock?1:Math.max(1,Math.round(width/(apt?3.35:2.43+(id%6)*.22)));
 if(w>5&&!apt&&side===front){
 for(let j of [.22,w-.22])panel(j-.078,j+.078,.03,H-.1,sill,[],.093);
 if(id%3===0)for(let l=1;l<levels;l++)panel(0,w,floor*l,.122,sill,[],.142)
 }
 for(let l=store?1:0;l<levels;l++){
 let y=l*floor;
 for(let j=0;j<cols;j++){
 let mid=endBlock?w*(nx>0?.76:.27):(j+.5)*width/cols;
 if(id===2920&&nz>.8&&l===0&&Math.abs(pt(mid,0)[0]-359.9)<1.78)continue; if(id!==2920&&side===front&&l===0&&j===0&&w>5){
 panel(mid-.71,mid+.71,0,2.38,facades[1],[.208,.509,.304,.668],.049);continue}
 let e=Math.min(apt?.94:.66+id%4*.125,width/cols*.4),bh=Math.min(2,floor*(.54+.04*(id%4)));
 if(!apt||j%3===2){
 panel(mid-e,mid+e,y+floor*.255,bh,glazing,glassUV((id%4)*4+((l*7+j+id)%4)),.076);
 if(side===front||apt)panel(mid-e-.045,mid+e+.045,y+floor*.255-.081,.086,sill,[],.142);
 continue}
 panel(mid-e,mid+e,y+floor*.255,bh,facades[3],[(j+id+l)%3?.009:.484,.548,(j+id+l)%3?.484:.009,.987],.052);
 if(apt)panel(mid-e-.05,mid+e+.05,y+floor*.255-.062,.073,sill,[],.134)
 }
 if(balcony){
 panel(w-bw,w,y+.105,floor-.14,facades[3],[.505,.508,.995,.996],.06);
 panel(w-bw-.08,w+.025,y,.15,sill,[],.39);
 for(let u of [w-bw,w]){
 let L=pt(u,.04),R=pt(u,.41);edgePanel(u===w?R:L,u===w?L:R,y,floor,[],walls[0])}
 }
 }
 }
 }
 buildRecord=null
}
function plant(x,z,h,solid=true){
 if(onLane(x,z,.35)||noGreen13(x,z))return;barkDetail(x,z,h);let a=x*.742+z*2.71,w=h*(.38+.086*Math.sin(a));
 for(let k=0;k<4;k++){
 let u=Math.cos(a+k*PI*.5)*w,v=Math.sin(a+k*PI*.5)*w;
 edgePanel([x-u,z-v],[x+u,z+v],0,h,[],treeSkin)}
 if(solid)lineBlock(x-.09,z,x+.09,z,.13)
}
function hedge(a,b,h=.98,w=.71,solid=true,material=leafMat){
 let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)return;
 hedgeDetail(a,b,h,w,w<.25);if(w<.25){for(let y of [.22,h-.07])edgePanel(a,b,y,.055,[],mat(0x505751));if(solid)lineBlock(...a,...b,w/2);return}function q(v,s){return [v[0]+dz/l*w*.5*s,v[1]-dx/l*w*.5*s]}
 let p=[q(a,1),q(b,1),q(b,-1),q(a,-1)];
 for(let i=0;i<4;i++)edgePanel(p[i],p[(i+1)%4],0,h,[0,0,(i%2?w:l)/2,h/2],material);
 deck(p,h,material,2);if(solid)lineBlock(...a,...b,w/2)
}
function furnishings(){
 let buckets=new Map();
 function group(x,z){
 let id=Math.floor(x/80)*1000+Math.floor(z/80);if(!buckets.has(id))buckets.set(id,obj(town));return buckets.get(id)}
 function post(x,z,h=.91,r=.061,blocking=true){
 pole(group(x,z),x,h*.5,z,r,h,0x939798,'metal');
 if(blocking)lineBlock(x-.034,z,x+.034,z,r)}
 for(let v of env.trees)plant(...v);
 for(let [x,z] of env.shrubs)if(!onLane(x,z,1.22)&&!noGreen13(x,z))hedge([x-.76,z],[x+.76,z+.39],1.13,1.3,false);
 for(let [kind,p] of env.border)for(let i=1;i<p.length;i++){
 if(onLane(...p[i-1])||onLane(...p[i])||onLane((p[i][0]+p[i-1][0])/2,(p[i][1]+p[i-1][1])/2))continue;hedge(p[i-1],p[i],kind==='hedge'?1.26:1.04,kind==='hedge'?.73:.18,true,kind==='hedge'?leafMat:mat(0x9c978d,'wall'))}
 for(let [x,z] of env.posts)if(!onLane(x,z,.4)&&dist(x,z,375,95)>1)post(x,z);
 for(let loc of env.lights){let [x,z]=laneSide(...loc);if(onLane(x,z,.26)||streetBlocked(x,z,.16))continue;
 let o=group(x,z);post(x,z,3.54,.063,false);
 box(o,x,3.02,z,.34,1,.29,0x22292c);
 for(let j=0;j<3;j++)for(let d of [-1,1])pole(o,x,3.32-j*.3,z+d*.148,.115,.019,j===((Math.round(x)&1)*2)?(j?0x57f7a5:0xff4539):0x352e27,'lit').rotation.x=PI/2}
 for(let [x,z,name] of env.stops){[x,z]=laneSide(x,z);if(onLane(x,z,.3)||streetBlocked(x,z,.3))continue;
 let o=group(x,z);post(x,z,2.93,.042,false);
 pole(o,x,2.83,z,.28,.119,0xf5df55).rotation.x=PI/2;
 for(let f of [-1,1])box(o,x+f*.092,2.83,z,.063,.323,.14,0x165738);
 box(o,x,2.83,z,.21,.062,.14,0x165738);
 for(let f of [-1,1])edgePanel([x-f*.94,z+f*.07],[x+f*.94,z+f*.07],2.22,.29,geoSigns.map.get(name),geoSigns.m)}
 let placed=[];
 for(let [name,a,b,c,d,w] of env.signs){
 let l=dist(a,b,c,d),u=(c-a)/l,v=(d-b)/l,x=a+u*5-v*(w/2+.63),z=b+v*5+u*(w/2+.63);
 if(!Number.isFinite(x)||onLane(x,z,.54)||onLane(x+u,z+v,.05)||onLane(x-u,z-v,.05)||streetBlocked(x,z,.13)||placed.some(p=>dist(...p,x,z)<11))continue;
 placed.push([x,z]);post(x,z,2.66,.038,false);
 for(let f of [-1,1])edgePanel([x-u*f-v*f*.061,z-v*f+u*f*.061],[x+u*f-v*f*.061,z+v*f+u*f*.061],2.45,.284,geoSigns.map.get(name),geoSigns.m);
 if(placed.length%2===0){
 post(x,z,6.45,.064,false);box(group(x,z),x,6.45,z,.84,.14,.35,0x505664);box(group(x,z),x,6.371,z,.75,.034,.3,0xf8f2d6,'lit')}}
 for(let p of env.rail)for(let i=1;i<p.length;i++){
 let a=p[i-1],b=p[i],l=dist(...a,...b);
 stripe(a,b,3.21,.015,mat(0x96897e,'road'));
 for(let s of [-1,1])stripe(a,b,.12,.064,mat(0x818483,'metal'),s*.72);
 for(let j=0;j<l;j+=.91)stripe([mix(a[0],b[0],j/l),mix(a[1],b[1],j/l)],[mix(a[0],b[0],(j+.24)/l),mix(a[1],b[1],(j+.24)/l)],2.38,.037,mat(0x514b44))}
 for(let p of env.parking)deck(p,.021,pavers,3.52);
 let seed=1276;
 function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 function bay(x,z,yaw,occupied=true,color=-1,style=-1){
 let spot={x,z,yaw};if(streetCar(spot)||citySlots.some(a=>boxHit(a,spot,.2)))return;
 let s=Math.sin(yaw),c=Math.cos(yaw);
 for(let k of [-1.4,1.4])stripe([x-s*2.31+k*c,z+c*2.31+k*s],[x+s*2.31+k*c,z-c*2.31+k*s],.061,.035,bayPaint);
 if(occupied)citySlots.push({...spot,color:color<0?Math.floor(random()*9):color,style:style<0?(random()<.11?2:random()<.53?0:1):style})}
 for(let spot of env.slots)bay(...spot);
 for(let j of [134,151.2,169])for(let f of [-1,1])for(let x=268;x<362;x+=2.84){
 if(j===169&&x>353||j===134&&f<0&&x>347||x>348&&x<354)continue;
 bay(x,j+f*5.45-.024*(x-305),-.024+(random()<.43?PI:0),random()<.67)}
 for(let x of [373.21,374.57,375.93,377.29])post(x,95,.87,.054);
 for(let x of [364.7,366.3,367.9,369.5])if(!onLane(x,121.1,.24))post(x,121.1,.84,.055);
 bay(377.15,101,0,true,0,0);bay(360,122,1.56,true,1,1);
 for(let [x,z] of [[378,94.6],[370.25,99.32]]){
 post(x,z,2.59,.041);let o=group(x,z);
 pole(o,x,2.42,z,.325,.09,0xb32e28).rotation.x=PI/2;
 pole(o,x,2.42,z+.05,.236,.02,0xf7f6ec).rotation.x=PI/2}
 post(372.34,91,5.25,.049);box(group(372,91),372.36,5.25,91,.58,.15,.25,0x74716a);
 for(let h of [[[348,110.3],[357.9,110.54]],[[361.7,110.62],[369.3,110.8]],[[369.3,110.8],[369.65,103.6]],[[380,106],[381.3,114]],[[379,98],[385,99]],[[378.45,94],[377.7,78]],[[371.85,92],[371.66,78]]])hedge(...h);
 for(let t of [[371,86,13],[379.5,88,16],[381,82,12],[366,89,14],[347,112,12],[300,113,15],[382,113,11],[372,144,14],[363,171,15]])plant(...t);
 stripe([375,95],[372.4,27.6],2.65,-.006,mat(0xb7afa4,'wall'));
 stripe([359.88,106.34],[359.6,119.7],2.42,.032,pavers);customStation();railStation(group(-343,587));
 for(let o of buckets.values())batch(o)
}
function compactVehicle(col,style){
 let g=new T.Group(),tyre=0x14181b,glass=0x243341,chrome=0xc0c6c9,van=style===2,R=van?1.87:style?1.51:1.42,B=style?1.98:1.68;
 shell(g,[[-2.205,.01,.01,0,.57],[-2.2,.69,.19,0,.57],[-2.1,.94,.33,0,.57],[-1.3,1,.35,0,.59],[.8,.96,.35,0,.59],[1.84,.965,.298,0,.548],[2.18,.812,.22,0,.49],[2.185,.01,.01,0,.49]],col,'metal',16,true);
 shell(g,[[-B-.008,.01,.01,0,1.0],[-B,.78,.11,0,1.0],[-B+(style?.22:.81),.851,(R-.86)*.5,0,(R+.86)*.5],[.32,.81,(R-.86)*.5,0,(R+.86)*.5],[1.14,.86,.031,0,.91]],glass,'metal',12,true);
 shell(g,[[-B+(style?.18:.65),.66,.051,0,R-.025],[.32,.688,.046,0,R],[.44,.655,.018,0,R-.046]],col,'metal',12,true);
 box(g,0,.866,2.035,1.723,.123,.285,col);
 box(g,0,.872,-1.47,1.51,.11,.68,col);
 for(let f of [-1,1]){
 for(let k of [-.61,.38]){box(g,f*.96,.844,k,.047,.044,.18,chrome);box(g,f*.972,.65,k+.24,.009,.488,.018,tyre)}
 box(g,f*.967,.385,0,.026,.057,2.1,tyre);
 for(let [a,b] of [[[f*.83,.91,B],[f*.68,R,B-(style?.22:.81)]],[[f*.83,.91,-1.14],[f*.68,R,-.32]]])beam(g,a,b,.059,col);
 box(g,f*.821,(R+.86)*.5,.19,.075,R-.86,.121,tyre);box(g,f*.96,1.01,-.75,.259,.12,.181,col);
 if(van)box(g,f*.8,1.305,1.04,.119,.99,1.59,col);
 for(let d of [-1,1]){
 let z=d*1.41;pole(g,f*.902,.364,z,.35,.245,tyre).rotation.z=PI/2;
 pole(g,f*1.032,.364,z,.239,.027,chrome).rotation.z=PI/2;
 pole(g,f*1.05,.364,z,.158,.016,0x394147).rotation.z=PI/2;
 box(g,f*.646,.696,d*2.122,.467,.17,.12,tyre);box(g,f*.652,.705,d*2.134,.425,.148,.115,d<0?0xe5e9dd:0xb21611)}
 box(g,0,.46,f*2.196,.543,.124,.022,0xdededa)}
 box(g,0,.49,2.18,.59,.19,.031,0x44484a);box(g,0,.649,2.154,.093,.076,.06,chrome);
 for(let k of [-1,1]){box(g,k*.66,.63,2.178,.32,.034,.05,0xfe9321);box(g,k*.61,.369,2.193,.29,.042,.044,0xb71413)}
 box(g,0,.605,-2.17,.77,.128,.071,tyre);
 batch(g);let geos=[];
 for(let mesh of g.children){
 let geo=mesh.geometry,c=mesh.material.color,colors=new Float32Array(geo.attributes.position.count*3);
 for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 geo.setAttribute('color',new T.BufferAttribute(colors,3));geos.push(geo)}
 g.clear();mesh(g,mergeGeometries(geos),0,0,0,new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.36}));
 contact(g,1.59,3.25,.048);return g
}
function fillParking(){
 let models=new Map();
 for(let {x,z,yaw,color,style} of citySlots){if(x>103&&x<133&&z< -404&&z> -434)continue;
 let id=color*3+style;
 if(!models.has(id))models.set(id,compactVehicle([0xbec4c6,0x171c22,0xe3e1da,0x42484f,0x1e2b43,0x842421,0x999899,0x2a343a,0xe6e7e5][color],style));
 let root=models.get(id).clone();scene.add(root);root.visible=false;
 cars.push({i:cars.length,root,spot:{x,z,yaw},available:true})}
}
const tours=[['Marktplatz',22,36.7,2.84,.37],['Gracht',374.9,109,-.038,.21],['Parkplatz Gracht',362.7,130.3,-1.154,.1],['Limitenstraße',115.8,29.49,-.052,.17],['Wilhelm-Strauß-Straße',121.8,24.3,1.54,.18],['Rheydt Hbf',-326.6,575.9,-1.59,.23]];
function visitDistrict(i){quickMarket(i)}
function tourMenu(){tip('Stadt erkunden','Wähle deinen Startpunkt. Dein Story-Spielstand bleibt erhalten.','<div class="sheet">'+btn('Haustür · Gracht',()=>frontVisit(flatDoor),'main')+btn('Kiosk am Markt',()=>frontVisit(shopDoor))+tours.map(([n],i)=>btn(n,()=>visitDistrict(i),i===0?'main':'')).join('')+btn('Zurück',mode==='menu'?menu:phone)+'</div>','Rheydt-Mitte')}

// Station concourse and covered bus platforms
function railStation(o){
 for(let [x,z] of [[-324,584],[-311,579],[-297,584],[-316,607],[-304,603],[-287,595]]){
 let p=obj(o,x,0,z);p.rotation.y=-.343;
 box(p,0,3.21,0,3.2,.17,10.6,0x939fa1,'metal');
 for(let k of [-3.6,3.6])pole(p,0,1.6,k,.089,3.2,0x343e45);
 box(p,0,2.88,0,.2,.53,3.51,0x172b3b);
 box(p,0,.59,0,.79,.09,3.52,0x656963);
 for(let k of [-1.4,1.4])pole(p,0,.3,k,.088,.6,0x6a6d67)}
}
