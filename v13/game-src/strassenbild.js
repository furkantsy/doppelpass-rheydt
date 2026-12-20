const detailTiles=new Map();
let detailAt,detailActive=[],trimMaterial;
function attachDetail(x,z,fn){
 let id=Math.floor(x/28)*1000+Math.floor(z/28);
 if(!detailTiles.has(id))detailTiles.set(id,{x:Math.floor(x/28)*28+14,z:Math.floor(z/28)*28+14,items:[]});
 detailTiles.get(id).items.push(fn)
}
function frontDoor(g,x,z,yaw,flat,label){
 let o=obj(g,x,0,z);o.rotation.y=yaw;
 let f=flat?0x314942:0x233d42,silver=0x9ca5a1;
 box(o,0,1.15,.095,1.63,2.3,.145,0x29302c);
 box(o,0,1.12,.189,1.43,2.24,.091,f);
 for(let i=0;i<2;i++)box(o,-.35+i*.69,1.43,.245,.585,1.391,.027,0x435562,'metal');
 for(let i of [-.68,0,.68])box(o,i,1.11,.27,.045,2.19,.049,silver,'metal');
 box(o,.22,1.09,.336,.043,.481,.084,silver,'metal');
 box(o,0,2.45,.52,2.26,.136,1.34,0x5c6363,'metal');
 box(o,0,2.369,.59,.65,.028,.21,0xffefbf,'lit');
 for(let x of [-.88,.88])beam(o,[x,2.374,1.1],[x,1.91,.163],.028,f);
 box(o,0,.035,.43,1.95,.069,.86,0x797975,'wall');
 box(o,-1.01,1.31,.127,.258,.49,.091,silver);
 for(let y=0;y<4;y++)box(o,-1.01,1.18+.094*y,.181,.207,.049,.026,0x353c3f);
 sign(o,1.15,1.86,.163,flat?.54:.64,flat?.44:.235,label,'#164c3c','#fcf9e4')
}
function entranceDetails(){
 let g=obj(town);frontDoor(g,359.89,106.34,-.024,true,'49');
 frontDoor(g,-9.25,.12,PI/2,false,'OFFEN');
 for(let d of portals.slice(2)){
 if(streetBlocked(d.x,d.z,.45))continue;
 frontDoor(g,d.sx,d.sz,d.yaw,false,'OFFEN')}
 batch(g)
}
function wallDetail(p,id,apt,levels,floor,balcony,bw){
 let {a,b,nx,nz,w,H}=p;
 if(w<3.6||H<3)return;
 attachDetail(a+nz*w/2,b-nx*w/2,g=>{
 let o=obj(g,a,0,b);o.rotation.y=Math.atan2(nx,nz);
 let grey=0x686b66,frame=0xdddcd5;
 box(o,w*.5,H-.071,.104,w+.16,.135,.26,0x656562);
 box(o,w*.5,.16,.054,w,.32,.096,0x96948c);
 if(w>6){pole(o,.15,H*.49,.14,.052,H*.97,grey,'metal');
 for(let y=.4;y<H-.21;y+=2.6)pole(o,.15,y,.14,.071,.043,0x444541)}
 if(!balcony)return;
 let x=w-bw*.5;
 for(let l=0;l<levels;l++){
 let y=l*floor;
 box(o,x,y+.107,.44,bw+.13,.184,.91,0x9d9a90);
 box(o,x,y+.617,.777,bw-.055,.838,.088,[0xdbcdb0,0xccc6b5,0xd1dad9][id%3]);
 for(let hh of [.235,1.091])box(o,x,y+hh,.863,bw,.047,.05,0x242724);
 for(let j=.022;j<bw;j+=.188)box(o,w-bw+j,y+.66,.866,.02,.89,.031,0x2b2c2a);
 for(let j of [w-bw,w])box(o,j,y+.65,.452,.057,.96,.874,frame);
 if((l+id)%3===1)continue;
 for(let j=0;j<2;j++){
 let at=x+(j-.5)*bw*.497;
 box(o,at,y+1.094,.97,bw*.421,.179,.235,0x51362b);
 for(let k=0;k<5;k++){
 let u=at+bw*.047*(k-3.5);
 orb(o,u,y+1.234,.986,.144,.103,.155,0x465b2a);
 orb(o,u,y+1.285+.058*Math.sin(k*43+id),1.084,.078,.073,.085,[0xc14064,0xe1889c,0x9d2648][(k+l)%3])}
 }
 }
 })
}
function hedgeDetail(a,b,h,w,wire){
 let d=dist(...a,...b);if(d<.4)return;
 let rot=-Math.atan2(b[1]-a[1],b[0]-a[0]);
 for(let i=0;i<d;i+=12){
 let x=mix(a[0],b[0],i/d),z=mix(a[1],b[1],i/d),s=Math.min(12,d-i);
 attachDetail(x,z,g=>{
 let o=obj(g,x,0,z);o.rotation.y=rot;
 if(wire){
 for(let f of [-1,1]){
 for(let j=0;j<s;j+=.29)box(o,j,h*.5,f*.062,.015,h,.016,0x505751);
 for(let y=.15;y<h;y+=.39)box(o,s*.5,y,f*.062,s,.018,.02,0x444e47)}
 for(let j=0;j<s;j+=1.86)box(o,j,h*.53,0,.078,h*1.06,.078,0x3e4843);return}
 for(let j=.16;j<s;j+=.386){
 let crown=mesh(o,ballGeo,j,h*.715+.085*Math.cos(j*16+x),.066*Math.cos(z+j*39),leafMat);
 crown.scale.set(.483,h*(.346+.083*Math.sin(j*4+z)),w*.671);
 crown.rotation.y=j*.6}
 })
 }}
function barkDetail(x,z,h){
 if(h<3)return;
 attachDetail(x,z,g=>{
 let s=h*.0153,f=x+z*.7;
 grip(g,[x,0,z],[x+.09,h*.42,z],s,s*.55,0x655449,'wall');
 for(let j=0;j<4;j++)grip(g,[x,h*(.19+j*.046),z],[x+Math.sin(j*1.6+f)*h*.126,h*.504,z+Math.cos(j*1.6+f)*h*.121],s*.514,.028,0x655449,'wall');
 if(h<8)return;
 let leaf=mesh(g,new T.PlaneGeometry(h*.61,h*.75),x+.12*h*Math.sin(f),h*.614,z+.11*h*Math.cos(f),treeSkin);
 leaf.rotation.y=f;leaf.rotation.z=.146*Math.cos(f)
 })
}
function roadDetail(a,b,w,d){
 if(d<5||w<5)return;
 let c=(b[0]-a[0])/d,s=(b[1]-a[1])/d;
 for(let f of [-1,1]){
 let l=Math.min(2.4,d*.22);
 for(let j=l;j<d-l;j+=18){
 let x=a[0]+c*j-f*s*w*.5,z=a[1]+s*j+f*c*w*.5,r=Math.min(d-l-j,18);
 if(r<.1)continue;
 attachDetail(x,z,g=>{
 let o=obj(g,x,0,z);o.rotation.y=-Math.atan2(s,c);
 for(let u=0;u<r;u+=3.12){
 let len=Math.min(3.12,r-u);
 box(o,u+len*.5,.025,.07*f,len-.01,.123,.156,0xaca99f,'wall')}
 box(o,r*.5,.006,-.149*f,r,.009,.265,0x605e58,'road');
 if(r>8){
 let k=2+Math.abs(Math.sin(x+z))*3;
 box(o,k,.016,-.24*f,.567,.019,.369,0x39362f);
 for(let i=0;i<11;i++)box(o,k-.25+i*.05,.03,-.24*f,.021,.014,.335,0x66615b)}
 })
 }
 }
}

