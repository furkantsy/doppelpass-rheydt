import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const $=s=>document.getElementById(s),screen=$('screen'),touch=$('touch'),hud=$('hud'),c=hud.getContext('2d'),PI=Math.PI,V=(...a)=>new T.Vector3(...a),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(x,z,a,b)=>Math.hypot(x-a,z-b),rand=Math.random;

import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
let W,H,dpr,t=0,mode='menu',save,ac,noise,paused=true,sky,panoReady=false,pan=document.createElement('canvas'),tod=0;
function softRenderer(){
let canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false}),width,height,im,zbuf,rgba,cache=new WeakMap(),buf=new Float32Array(400000),m=new T.Matrix4(),vp=m.clone(),nmat=new T.Matrix3(),temp=new T.Color(),sx,sy;
function setSize(w,h){canvas.width=width=Math.min([1152,1800,2400][save?.quality??1],Math.round(w*[1.07,1.59,2.1][save?.quality??1]));canvas.height=height=Math.max(1,Math.round(h*width/w));im=ctx.createImageData(width,height);rgba=im.data;zbuf=new Float32Array(width*height)}
let reversible=false;let R,G,B,texels,tw,th;
function tri(ax,ay,az,au,av,bx,by,bz,bu,bv,cx,cy,cz,cu,cv,light){
let a=1/az,b=1/bz,d=1/cz;ax=sx+ax*sx*a;ay=sy-ay*sy*a;bx=sx+bx*sx*b;by=sy-by*sy*b;cx=sx+cx*sx*d;cy=sy-cy*sy*d;
light*=daylight;let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(width-1,Math.floor(Math.max(ax,bx,cx))),top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(height-1,Math.floor(Math.max(ay,by,cy)));
if(l>r||top>bottom)return;
let D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(reversible?Math.abs(D)<.001:D>=-.001)return;
let ua=(by-cy)/D,va=(cx-bx)/D,ub=(cy-ay)/D,vb=(ax-cx)/D;
let haze=Math.min(.96,Math.pow((az+bz+cz)*.00242,1.84)),red=R*light*(1-haze),green=G*light*(1-haze),blue=B*light*(1-haze);
au*=a;av*=a;bu*=b;bv*=b;cu*=d;cv*=d;
for(let y=top;y<=bottom;y++){
let f=ua*(l-cx)+va*(y-cy),g=ub*(l-cx)+vb*(y-cy),k=y*width+l;
for(let x=l;x<=r;x++,k++,f+=ua,g+=ub){
let h=1-f-g;if(f<-.00001||g<-.00001||h<-.00001)continue;
let z=f*a+g*b+h*d;if(z<=zbuf[k])continue;let o=k*4;
if(texels){let tx=(f*au+g*bu+h*cu)*tw/z,ty=(1-(f*av+g*bv+h*cv)/z)*th,X=Math.floor(tx),Y=Math.floor(ty),xx=X&(tw-1),yy=Y&(th-1),i=4*(xx+yy*tw);
if(texels[i+3]<112)continue;let dx=tx-X,dy=ty-Y,i1=xx===tw-1?i:i+4,i2=yy===th-1?i:i+4*tw,i3=i1+i2-i;
let A=(1-dx)*(1-dy),B=dx*(1-dy),C=dy*(1-dx),D=dx*dy;
rgba[o]=red*(texels[i]*A+texels[i1]*B+texels[i2]*C+texels[i3]*D)/255+fogR*haze;rgba[o+1]=green*(texels[i+1]*A+texels[i1+1]*B+texels[i2+1]*C+texels[i3+1]*D)/255+fogG*haze;rgba[o+2]=blue*(texels[i+2]*A+texels[i1+2]*B+texels[i2+2]*C+texels[i3+2]*D)/255+fogB*haze}
else {rgba[o]=red+fogR*haze;rgba[o+1]=green+fogG*haze;rgba[o+2]=blue+fogB*haze}zbuf[k]=z;
}}}
function drawObj(q){if(!q.isMesh||q===sky||!fr.intersectsObject(q))return;
let mat=q.material,geo=q.geometry,idx=geo.index?.array;if(!idx)return;
const v=geo.attributes.position.array,norm=geo.attributes.normal.array,uv=geo.attributes.uv.array;
m.multiplyMatrices(vp,q.matrixWorld);let e=m.elements,n=nmat.getNormalMatrix(q.matrixWorld).elements;
reversible=mat.side===T.DoubleSide;let rgb=temp.copy(mat.color).convertLinearToSRGB();R=rgb.r*255;G=rgb.g*255;B=rgb.b*255;
texels=null;if(mat.map){let a=mat.map.image;tw=a.width;th=a.height;if(!cache.has(a))cache.set(a,a.getContext('2d').getImageData(0,0,tw,th).data);texels=cache.get(a)}
if(v.length*2>buf.length)buf=new Float32Array(v.length*2);
for(let j=0;j<v.length;j+=3){let x=v[j],y=v[j+1],z=v[j+2];buf[j]=x*e[0]+y*e[4]+z*e[8]+e[12];buf[j+1]=x*e[1]+y*e[5]+z*e[9]+e[13];buf[j+2]=x*e[3]+y*e[7]+z*e[11]+e[15]}
for(let j=0;j<idx.length;j+=3){let i=idx[j]*3,k=idx[j+1]*3,l=idx[j+2]*3,az=buf[i+2],bz=buf[k+2],cz=buf[l+2];
if(Math.max(az,bz,cz)<.05)continue;
let ax=buf[i],ay=buf[i+1],bx=buf[k],by=buf[k+1],cx=buf[l],cy=buf[l+1];
if((ax>az&&bx>bz&&cx>cz)||(ax<-az&&bx<-bz&&cx<-cz)||(ay>az&&by>bz&&cy>cz)||(ay<-az&&by<-bz&&cy<-cz))continue;
let u=norm[i],v=norm[i+1],w=norm[i+2],x=u*n[0]+v*n[3]+w*n[6],y=u*n[1]+v*n[4]+w*n[7],z=u*n[2]+v*n[5]+w*n[8];
let normL=Math.hypot(x,y,z)||1,light=mat.isMeshBasicMaterial?1:.83+.042*y/normL+.35*Math.max(0,(.36*x+.51*y-.783*z)/normL);
if(mat.metalness>.45){let f=Math.abs((y*.73+z*.63+x*.27)/normL);light=.42+.53*Math.abs(y/normL)+.47*Math.pow(f,3)+.29*Math.pow(1-Math.abs(z/normL),6)}
let a=idx[j]*2,b=idx[j+1]*2,d=idx[j+2]*2;if(geo.attributes.color){temp.fromBufferAttribute(geo.attributes.color,idx[j]).convertLinearToSRGB();R=temp.r*255;G=temp.g*255;B=temp.b*255}
if(Math.min(az,bz,cz)>.05)tri(ax,ay,az,uv[a],uv[a+1],bx,by,bz,uv[b],uv[b+1],cx,cy,cz,uv[d],uv[d+1],light);
else{let vs=[[ax,ay,az,uv[a],uv[a+1]],[bx,by,bz,uv[b],uv[b+1]],[cx,cy,cz,uv[d],uv[d+1]]],out=[];for(let s=0;s<3;s++){let p=vs[s],q=vs[(s+1)%3];if(p[2]>=.05)out.push(p);if((p[2]>=.05)!==(q[2]>=.05)){let t=(.05-p[2])/(q[2]-p[2]);out.push(p.map((v,i)=>v+(q[i]-v)*t))}}
for(let s=2;s<out.length;s++)tri(...out[0],...out[s-1],...out[s],light)}
}}
let fr=new T.Frustum();function render(scene,camera){
sx=width*.5;sy=height*.5;zbuf.fill(0);scene.updateMatrixWorld();camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(vp);
if(this.autoClear){
if(panoReady){
ctx.fillStyle="#222b33";ctx.fillRect(0,0,width,height);let f=sy*camera.projectionMatrix.elements[5],yaw=-camera.rotation.y;
let x0=(.255+yaw/PI)*pan.width,wy=pan.height*.955/f;
let yy=pan.height*(.852-camera.rotation.x*.955);
let tileW=PI*f,hh=pan.height/wy;
let origin=sx-x0/pan.width*tileW;
for(let i=-3;i<=3;i++){
let x=origin+i*tileW;if(x>width||x+tileW<0)continue;
ctx.save();ctx.translate(x+(i%2?tileW:0),sy-yy/wy);if(i%2)ctx.scale(-1,1);ctx.drawImage(pan,0,0,tileW+.7,hh);ctx.restore()}
rgba.set(ctx.getImageData(0,0,width,height).data)
}else{
let horizon=sy*(1+Math.tan(camera.rotation.x)*camera.projectionMatrix.elements[5]);
for(let y=0;y<height;y++){let f=clamp((horizon-y)*1.62/height,0,1);for(let p=y*width*4;p<(y+1)*width*4;p+=4){rgba[p]=255-183*f;rgba[p+1]=201-63*f;rgba[p+2]=155+36*f;rgba[p+3]=255}}}}
scene.traverseVisible(drawObj);ctx.putImageData(im,0,0)}
return{setPixelRatio(){},clearDepth(){},render,setSize,shadowMap:{},cpu:true}}

const renderer=!$('world').getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})?softRenderer():new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.035,350);
scene.add(cam);scene.fog=new T.FogExp2(0xf3bd96,.0134);
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(Math.max(devicePixelRatio,[1,1.35,2][save?.quality??1]),[1.4,2.25,3.35][save?.quality??1],[1440,2080,3100][save?.quality??1]/W);renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();hud.width=W*dpr;hud.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}
resize();addEventListener('resize',resize);
let seed=345;function rng(){seed=seed*16807%2147483647;return seed/2147483647}
function texture(kind){
let a=document.createElement('canvas'),s=512;a.width=a.height=s;let b=a.getContext('2d'),img=b.createImageData(s,s);
let scale=kind==='road'?75:kind==='grass'?52:kind==='wall'?46:28;
for(let i=0;i<s*s;i++){
let x=i%s,y=i>>9,base=kind==='plaster'?235+16*(rng()-.5):218+scale*(rng()-.5)+Math.sin(x*.024+Math.sin(y*.025))*5+Math.cos(y*.037+x*.019)*4;
if(kind==='sea')base=192+19*Math.sin(y*.53+1.6*Math.cos(x*.035+y*.15))+rng()*30;
if(kind==='grass')base-=y<256?0:24;
if(kind==='steel')base+=((x%64)<5?-62:(x%64)<10?24:0);
for(let j=0;j<3;j++)img.data[4*i+j]=base;img.data[4*i+3]=255}b.putImageData(img,0,0);
for(let i=0;i<1800;i++){b.fillStyle=rng()>.5?'#00000012':'#ffffff21';b.fillRect(rng()*s,rng()*s,kind==='sea'?rng()*75:rng()*3,kind==='wall'?rng()*34:kind==='grass'?6:2)}
if(kind==='wall'){b.strokeStyle='#00000039';b.lineWidth=2;for(let i=0;i<=512;i+=256){b.strokeRect(0,i,512,256);for(let u of [25,487])for(let v of [22,234]){b.fillStyle='#24242460';b.beginPath();b.arc(u,i+v,3,0,7);b.fill()}}}
if(kind==='road'){for(let i=0;i<6;i++){b.strokeStyle='#402b2233';b.beginPath();let x=rng()*s,y=rng()*s;b.moveTo(x,y);for(let j=0;j<13;j++)b.lineTo(x+=rng()*21-9,y+=rng()*16);b.stroke()}}
let tex=new T.CanvasTexture(a);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
const mats={},tex={};for(let k of ['plaster','wall','road','steel','grass','sea','metal','brick','quay'])tex[k]=texture(k);
function mat(col,k=''){let key=col+k;if(!mats[key])mats[key]=k==='lit'?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,map:tex[k]||null,roughness:k==='metal'?.33:k==='quay'?.57:.84,metalness:k==='metal'?.36:.015,bumpMap:['steel','wall','brick','quay'].includes(k)?tex[k]:null,bumpScale:k==='quay'?.002:.014});return mats[key]}
const obj=(o,x=0,y=0,z=0)=>{let g=new T.Group();o.add(g);g.position.set(x,y,z);return g};
function mesh(o,geo,x,y,z,m){let q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q}
const cube=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,10,7),tubeGeo=new T.CylinderGeometry(1,1,1,14);
function box(o,x,y,z,w,h,d,m,k=''){let geo=cube;if(tex[k]){geo=cube.clone();let uv=geo.attributes.uv;let r={plaster:3.4,wall:3.85,road:6,steel:2.9,brick:3.24,metal:1,grass:5,sea:10,quay:66}[k]||3;for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/r,uv.getY(i)*(i>=8&&i<16?d:h)/r)
if(k==='quay'){for(let i=8;i<12;i++)uv.setY(i,uv.getY(i)*.75)}}let b=mesh(o,geo,x,y,z,typeof m==='object'?m:mat(m,k));b.scale.set(w,h,d);return b}
function orb(o,x,y,z,w,h,d,col,k){let q=mesh(o,ballGeo,x,y,z,mat(col,k));q.scale.set(w,h,d);return q}
function pole(o,x,y,z,r,h,col,k){let q=mesh(o,tubeGeo,x,y,z,mat(col,k));q.scale.set(r,h,r);return q}
function beam(o,a,b,r,m,k){let v=V(...a),u=V(...b),mid=v.clone().lerp(u,.5),q=pole(o,...mid.toArray(),r,v.distanceTo(u),m,k);q.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return q}
function batch(o){o.updateWorldMatrix(true,true);let inv=o.matrixWorld.clone().invert(),groups=new Map();o.traverse(q=>{if(!q.isMesh)return;let a=groups.get(q.material)||[];let g=q.geometry.clone();if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));g.applyMatrix4(inv.clone().multiply(q.matrixWorld));a.push(g);groups.set(q.material,a)});o.clear();for(const [m,a] of groups){let g=mergeGeometries(a);mesh(o,g,0,0,0,m);a.forEach(g=>g.dispose())}return o}
function sign(o,x,y,z,w,h,name,bg='#213942',fg='#fff4cb',rot=0){
let a=document.createElement('canvas');a.width=512;a.height=128;let b=a.getContext('2d');b.fillStyle=bg;b.fillRect(0,0,512,128);b.font='900 83px Arial';b.textAlign='center';b.fillStyle=fg;b.fillText(name,256,95,475);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;let q=box(o,x,y,z,w,h,.03,new T.MeshBasicMaterial({map}));q.rotation.y=rot;return q}
function shell(o,rings,m,k='',sides=14,axis=false){
let v=[],idx=[],uv=[];
for(let j=0;j<rings.length;j++){
let [y,rx,rz,x=0,z=0]=rings[j];
for(let i=0;i<=sides;i++){
let a=i*PI*2/sides,s=Math.sin(a),q=Math.cos(a),e=axis?.48:1;
let xx=x+rx*Math.sign(s)*Math.abs(s)**e,zz=z+rz*Math.sign(q)*Math.abs(q)**e;
v.push(xx,axis?zz:y,axis?-y:zz);uv.push(i/sides,j/(rings.length-1));
if(j&&i){let d=j*(sides+1)+i;idx.push(d-sides-2,d-sides-1,d,d-sides-2,d,d-1)}
}}
let geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return mesh(o,geo,0,0,0,mat(m,k))}
function grip(o,a,b,r1,r2,m,k=''){
let v=V(...a),u=V(...b),mid=v.clone().lerp(u,.5),q=mesh(o,new T.CylinderGeometry(r2,r1,v.distanceTo(u),10),...mid.toArray(),mat(m,k));q.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return q}
function rifle(o,short=false){
let g=obj(o),len=short?.22:.47;
let dark=0x171c22,top=0x41494b,rail=0x71706a,bronze=0xb08b52;
shell(g,[[-.155,.003,.003,0,.003],[-.143,.035,.045],[-.125,.047,.055],[.09,.047,.055],[.13,.041,.046],[.16,.037,.04],[.17,.003,.003]],top,'metal',12,true);
beam(g,[0,-.013,.051],[0,-.183,.119],.037,dark,'metal');
box(g,0,.056,-.05,.062,.015,.382,dark,'metal');
for(let i=0;i<(short?7:21);i++)box(g,0,.071,.122-i*.023,.069,.012,.014,top,'metal');
for(let s of [-1,1]){
box(g,.045*s,.016,-.05,.008,.036,.137,dark);
box(g,.05*s,.016,-.057,.006,.02,.092,rail,'metal');
for(let i=0;i<5;i++)box(g,.045*s,0,.127-i*.013,.008,.056,.006,dark).rotation.x=.23;
for(let z of [-.117,.03,.096])pole(g,.049*s,-.022,z,.007,.011,rail,'metal').rotation.z=PI/2;
}
beam(g,[0,.012,-len+.035],[0,.012,-len-.16],.018,dark,'metal');
beam(g,[0,.012,-len-.085],[0,.012,-len-.164],.026,top,'metal');
if(!short){
beam(g,[0,0,.136],[0,0,.41],.041,dark,'metal');
beam(g,[0,0,.194],[0,0,.392],.052,top,'metal');
box(g,0,-.15,-.079,.07,.217,.089,ink,'metal').rotation.x=.21;
beam(g,[0,.004,-.114],[0,.004,-.49],.052,0x53504a,'metal');
for(let j=0;j<10;j++){let z=-.182-.028*j;for(let s of [-1,1])box(g,.047*s,.012,z,.012,.033,.016,0x0d1117);box(g,0,.047,z,.072,.022,.013,top)}
box(g,0,.084,.013,.094,.023,.137,dark);
for(let z of [-.032,.067]){let ring=mesh(g,new T.TorusGeometry(.051,.008,7,28),0,.141,z,mat(dark,'metal'));for(let s of [-1,1])beam(g,[s*.042,.081,z],[s*.05,.139,z],.009,top)}
for(let j=0;j<18;j++){let a=j*.349;beam(g,[Math.cos(a)*.053,.141+Math.sin(a)*.053,-.031],[Math.cos(a)*.053,.141+Math.sin(a)*.053,.067],.0094,dark,'metal')}
pole(g,0,.205,.018,.026,.018,top,'metal');pole(g,0,.216,.018,.021,.005,bronze);
pole(g,-.064,.14,.02,.026,.023,top,'metal').rotation.z=PI/2;
for(let j=0;j<12;j++){let a=j*PI/6;box(g,-.077,.14+.024*Math.sin(a),.02+.024*Math.cos(a),.008,.005,.006,rail)}
orb(g,0,.141,-.031,.003,.003,.003,0xff3d06,'lit');
for(let s of [-1,1])box(g,.029*s,.092,.073,.017,.007,.006,bronze);
}else{box(g,0,.043,-.055,.084,.051,.365,top,'metal');for(let s of [-1,1])box(g,.026*s,.082,.119,.017,.025,.02,dark);box(g,0,.084,-.217,.011,.029,.013,0xffba55,'lit')}
return batch(g)}
function auto(col,rim){
let g=obj(scene),tire=0x11161a,glass=0x263e49,alloy=rim||0x96a7ad;
shell(g,[[-2.25,.04,.06,0,.526],[-2.21,.86,.22,0,.536],[-2.07,.962,.314,0,.57],[-1.42,1.026,.344,0,.598],[-.92,.963,.348,0,.618],[.1,.95,.349,0,.611],[1.35,1.011,.337,0,.584],[1.95,.953,.266,0,.543],[2.23,.843,.203,0,.499],[2.265,.1,.049,0,.51]],col,'metal',20,true);
shell(g,[[-1.796,.785,.04,0,.883],[-1.482,.831,.127,0,.987],[-.658,.838,.259,0,1.135],[.329,.841,.257,0,1.136],[1.04,.856,.068,0,.932],[1.13,.802,.032,0,.878]],glass,'metal',16,true);
shell(g,[[-.935,.465,.025,0,1.343],[-.62,.685,.049,0,1.39],[.292,.71,.041,0,1.393],[.522,.653,.03,0,1.344]],col,'metal',14,true);
for(let s of [-1,1]){
beam(g,[s*.82,.907,1.09],[s*.66,1.37,.38],.045,col,'metal');beam(g,[s*.854,.938,-1.62],[s*.642,1.37,-.63],.071,col,'metal');
beam(g,[s*.85,.884,-.164],[s*.72,1.395,-.16],.04,tire);beam(g,[s*.97,.289,-1.3],[s*.97,.27,1.29],.047,tire);
orb(g,s*1.001,1.002,-.666,.126,.058,.099,col,'metal');
for(let j of [-1,1]){
let z=j*1.422;
for(let [x,r,m,w] of [[.903,.379,tire,.282],[1.05,.274,alloy,.022],[1.066,.242,steel,.016],[1.08,.087,alloy,.021]])pole(g,s*x,.392,z,r,w,m,'metal').rotation.z=PI/2;
for(let i=0;i<10;i++){let a=i*PI/5;beam(g,[s*1.082,.392,z],[s*1.078,.392+.253*Math.sin(a),z+.253*Math.cos(a)],.016,alloy)}
beam(g,[s*.445,.677,j*2.236],[s*.87,.717,j*2.176],.032,j<0?0xfff0cc:0xff280d,'lit');
beam(g,[s*.445,.618,j*2.236],[s*.87,.66,j*2.176],.012,j<0?0xffd079:0xff1809,'lit')}
beam(g,[s*.57,.304,2.184],[s*.57,.304,2.292],.08,alloy,'metal');
box(g,s*.976,.782,-.319,.043,.037,.179,tire)}
box(g,0,.462,2.225,.925,.218,.079,tire);box(g,0,.494,2.276,.465,.117,.012,white);box(g,0,.496,-2.238,1,.287,.056,tire);
beam(g,[-.874,.274,2.138],[.874,.274,2.138],.059,tire);batch(g);contact(g,1.58,2.9,.053);return g}
const steel=0x30414d,ink=0x151f29,red=0xc84b2f,white=0xf5f2e4,yellow=0xffb52c,cyan=0x28bea8;
const gunScene=new T.Scene(),gunCam=new T.PerspectiveCamera(54,1,.018,8);
gunScene.add(new T.HemisphereLight(0xfff4dd,0x7890a0,2.52));let glight=new T.DirectionalLight(0xffdea6,2.17);glight.position.set(3,5,-2);gunScene.add(glight);
const guns=[rifle(gunScene),rifle(gunScene,true)];
for(let g of guns){
let arms=obj(g),glove=0x302e28,cloth=0x555449;
grip(arms,[.06,-.24,.24],[0,-.118,.07],.065,.047,ink,'metal');
if(g===guns[0]){
grip(arms,[-.337,-.253,.043],[-.103,-.113,-.225],.101,.061,cloth,'metal');
grip(arms,[-.172,-.158,-.147],[-.142,-.139,-.18],.081,.072,ink,'metal');
grip(arms,[-.143,-.14,-.178],[-.105,-.117,-.224],.079,.07,glove,'metal');
orb(arms,-.068,-.065,-.285,.059,.069,.092,glove,'metal').rotation.x=-.58;
for(let j=0;j<4;j++){let z=-.239-j*.036;grip(arms,[-.067,-.073,z],[.009,-.058,z],.019,.016,ink,'metal');orb(arms,-.081,-.062,z,.021,.023,.017,0x514f43,'metal')}
grip(arms,[-.096,-.054,-.252],[-.049,.016,-.336],.026,.018,glove,'metal')
}
batch(arms)}
for(let i=2;i<=4;i++){
 let g=guns[0].clone();gunScene.add(g);guns.push(g);
 if(i===2){g.scale.set(.9,.91,.74);box(g,0,-.077,-.28,.074,.164,.066,0x354847,'metal')}
 if(i===3){for(let s of [-1,1])beam(g,[s*.035,.02,-.26],[s*.035,.02,-.86],.031,0x766857,'metal');grip(g,[0,-.012,-.13],[0,-.012,-.41],.068,.068,0x8c4a26,'metal')}
 if(i===4){for(let z of [.118,-.154]){mesh(g,new T.TorusGeometry(.056,.016,8,36),0,.141,z,mat(ink,'metal'))}beam(g,[0,.012,-.51],[0,.012,-.96],.029,0x2a333b,'metal');box(g,0,-.02,-.44,.084,.085,.36,0x46584e,'metal')}
}
function sound(f=500,d=.1,type='sine',v=.08){if(!ac||!save.sound)return;let a=ac.currentTime,n=type==='noise'?ac.createBufferSource():ac.createOscillator(),gain=ac.createGain();if(type==='noise')n.buffer=noise;else{n.type=type;n.frequency.value=f;n.frequency.exponentialRampToValueAtTime(f*.43,a+d)}
gain.gain.setValueAtTime(v,a);gain.gain.exponentialRampToValueAtTime(.0001,a+d);n.connect(gain);gain.connect(ac.destination);n.start();n.stop(a+d)}
function audio(){try{if(!ac){ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=rand()*2-1}ac.resume();startMix()}catch{}}
const city=obj(scene),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();scene.add(sun,sun.target,hemi);
let fogR=201,fogG=210,fogB=209,daylight=1;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,far:180});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.034;sun.shadow.bias=-.00015;sun.castShadow=true;
pan.width=2048;pan.height=768;
const skyMap=new T.CanvasTexture(pan);skyMap.colorSpace=T.SRGBColorSpace;skyMap.wrapS=T.MirroredRepeatWrapping;
sky=mesh(scene,new T.SphereGeometry(258,36,24),0,0,0,new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{pano:{value:skyMap}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform sampler2D pano;
void main(){vec3 n=normalize(v);float x=atan(n.x,-n.z)/3.14159265+.255;float y=.148+asin(n.y)*.955;gl_FragColor=texture2D(pano,vec2(x,clamp(y,.002,.999)));
#include <colorspace_fragment>
}`}));
sky.receiveShadow=sky.castShadow=false;let castTime=0;
function reflection(i){
if(renderer.cpu)return;
let a=document.createElement('canvas');a.width=512;a.height=256;
let b=a.getContext('2d');b.fillStyle='#484a50';b.fillRect(0,0,512,256);b.drawImage(pan,0,0,512,149);
for(let x=0;x<512;x+=25){let y=106+18*rng();b.fillStyle='#3d4953';b.fillRect(x,y,20,43);b.fillStyle='#ffe2a4';b.fillRect(x+4,y+3,4,4)}
let env=new T.CanvasTexture(a);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
scene.environment?.dispose();scene.environment=env;scene.environmentIntensity=i===2?.37:.56;
}
function skyTime(i){
tod=i;let k=pan.getContext('2d'),g=k.createLinearGradient(0,0,0,682),cols=[['#2d6d9f','#92baca','#fce0be'],['#253957','#a38787','#ffc676'],['#081128','#283856','#6c7588']][i];
cols.forEach((v,j)=>g.addColorStop(j*.5,v));k.fillStyle=g;k.fillRect(0,0,2048,768);
let y=[285,522,324][i],glow=k.createRadialGradient(817,y,10,817,y,308);glow.addColorStop(0,i===2?'#b4d2ec82':'#fff3d3ee');glow.addColorStop(1,'#ffb25300');k.fillStyle=glow;k.fillRect(0,0,2048,768);k.fillStyle='#fffae5';k.beginPath();k.arc(817,y,17,0,PI*2);k.fill();
for(let j=0;j<320;j++){let x=rng()*2048,y=rng()*596,r=24+143*rng();k.save();k.translate(x,y);k.scale(1,.17);let grad=k.createRadialGradient(0,0,1,0,0,r);grad.addColorStop(0,i===2?'#89a2e216':'#fff2e434');grad.addColorStop(1,'#fff2ec00');k.fillStyle=grad;k.fillRect(-r,-r,r*2,r*2);k.restore()}
reflection(i);skyMap.needsUpdate=true;panoReady=true;[fogR,fogG,fogB]=[[201,210,209],[243,183,117],[70,92,122]][i];scene.fog.color.setRGB(fogR/255,fogG/255,fogB/255,T.SRGBColorSpace);scene.fog.density=[.0079,.009,.012][i];daylight=[1,.94,.716][i];hemi.color.set([0xe5f2ff,0xd1e4ff,0xaacbff][i]);hemi.groundColor.set(0xa38d7d);hemi.intensity=[1.63,1.46,1.18][i];sun.color.set([0xffedd7,0xffbd76,0xb3cdff][i]);sun.intensity=[2.5,2.88,1.14][i];castTime=0}
function surfaceMaps(){
let image=new Image();image.src='/surfaces.webp';return image.decode().then(()=>{
for(let [n,k] of ['road','wall','steel','brick'].entries()){
let a=document.createElement('canvas'),s=512;a.width=a.height=s;
a.getContext('2d').drawImage(image,n%2*image.width/2+4,Math.floor(n/2)*image.height/2+4,image.width/2-8,image.height/2-8,0,0,s,s);
let m=tex[k];m.image=a;m.anisotropy=8;m.needsUpdate=true}
})}
let model;
let humans=[];
function person(color,num='',armed=false){
let root=obj(scene),body=model.scene.clone(),mix=new T.AnimationMixer(body);
root.add(body);let chest=body.getObjectByName('Spine'),look=new Map();
body.traverse(q=>{if(!q.isMesh)return;let m=q.material,orig=m.name;if(!look.has(orig)){let n=m.clone();if(orig==='m'+0x087659)n.color.set(color);if(armed&&(orig==='m'+0xf5ebca||orig==='m'+0xb8754f&&q.parent.name!=='Head'))n.color.set(0x282e31);look.set(orig,n)}q.material=look.get(orig);q.castShadow=true;q.receiveShadow=true});
if(num){let a=document.createElement('canvas');a.width=a.height=128;let b=a.getContext('2d');b.fillStyle='#'+new T.Color(color).getHexString();b.fillRect(0,0,128,128);b.font='900 96px Arial';b.textAlign='center';b.fillStyle='#fff';b.fillText(num,64,100);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;box(chest,0,.298,-.119,.228,.226,.007,new T.MeshBasicMaterial({map})).rotation.y=PI}
if(armed){
let vest=obj(chest);
shell(vest,[[.079,.177,.121],[.158,.183,.143],[.357,.23,.149],[.445,.222,.13],[.494,.154,.101]],0x31383c,'metal',16);
for(let s of [-1,1]){box(vest,.119*s,.368,.114,.043,.262,.064,0x151d22).rotation.z=s*.085;for(let i of [1,2])box(vest,.057*s*i,.179,.137,.049,.119,.052,0x444447)}
box(vest,0,.359,.151,.219,.039,.015,color===0x20b2a1?0x56ffdc:0xe37535,'lit');batch(vest);
let gun=rifle(chest);gun.position.set(.079,.424,.432);gun.rotation.y=PI;gun.scale.setScalar(.78);orb(chest,0,.783,0,.121,.089,.133,ink);box(chest,0,.693,.111,.169,.035,.038,ink,'metal');box(chest,0,.365,.124,.234,.053,.025,0xd95132,'lit')}
contact(root,.61,.43,.031);let shadow=pole(root,0,.025,0,.333,.01,0x24352e);shadow.scale.z=.203;shadow.castShadow=false;
let a={root,body,mix,look,actions:model.animations.map(clip=>mix.clipAction(clip)),anim:-1,x:0,z:0,yaw:0,show:false};humans.push(a);return a
}
function pose(a,x,z,yaw,anim=0,y=0,roll=0){
a.show=true;a.root.position.set(x,y,z);a.root.rotation.set(0,PI-yaw,0);a.body.rotation.x=-roll;
if(anim!==a.anim){let prior=a.actions[a.anim];if(prior)prior.fadeOut(.105);a.actions[anim].reset().fadeIn(.11).play();a.anim=anim}
}
function render(dt){if(inside)return insideFrame(dt);ambience(dt);townDraw();if(mode==="road")carMotion();
for(let a of humans){a.root.visible=a.show&&a.root.position.distanceToSquared(cam.position)<5400;if(a.root.visible)a.mix.update(dt)}
armMotion();gesture9();if(mode==='field')for(let p of players)if(p.slide>0)slidePose(p);sky.position.copy(cam.position);castTime-=dt;if(castTime<=0){let focus=mode==='field'||mode==='pen'?ball:P;sun.target.position.set(focus.x,0,focus.z);sun.position.copy(sun.target.position).add(V(-29,tod===1?32:59,-44));renderer.shadowMap.needsUpdate=true;castTime=.115}
renderer.autoClear=true;renderer.render(scene,cam);
if(mode==='fight'&&!P.drive&&!P.dead){renderer.autoClear=false;renderer.clearDepth();gunCam.aspect=W/H;gunCam.updateProjectionMatrix();renderer.render(gunScene,gunCam)}
}
function look(x,y,z,a,b,d,f=60){let clip=mode==="road"?.17:.035;if(cam.near!==clip){cam.near=clip;cam.updateProjectionMatrix()}cam.position.set(x,y,z);cam.rotation.order='YXZ';cam.lookAt(a,b,d);if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld()}
