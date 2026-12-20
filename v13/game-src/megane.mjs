import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import fs from 'node:fs';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend()})}};
const PI=Math.PI,V=(...a)=>new T.Vector3(...a),seq=n=>Array.from({length:n},(_,i)=>i),both=[-1,1];
const font=new FontLoader().parse(JSON.parse(fs.readFileSync('node_modules/three/examples/fonts/helvetiker_bold.typeface.json','utf8')));
const root=new T.Group();root.name='Megane_II_CC';
function group(n,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);a.name=n;root.add(a);return a}
let body=group('Karosserie'),cap=group('Hardtop'),seats=group('Kabine'),pilot=group('Fahrer'),g=body;
function mat(name,color,metalness=.1,roughness=.45,opacity=1){
 let m=new T.MeshStandardMaterial({name,color,metalness,roughness,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});
 return m}
let silver=mat('PlatinSilber',0xd1d7de,.64,.24),satin=mat('Aluminium',0x939da7,.51,.31),metal=mat('Chrom',0xf3f6f7,.79,.14),black=mat('Dichtungen',0x101419),char=mat('Anthrazit',0x2c3034),leather=mat('Leder',0x38383c,0,.68),rubber=mat('Gummi',0x141519,0,.89),dark=mat('Radkasten',0x080a0c),glass=mat('Verbundglas',0x6a9bac,.16,.13,.32),roof=mat('Panoramadach',0x253743,.38,.16),lamp=mat('Reflektor',0xf4f8ff,.28,.16),ruby=mat('Ruecklicht',0xca0d13,.24,.18),led=mat('LED',0xff2b22,.15,.3),amber=mat('Blinker',0xff9626),white=mat('Schild',0xfffef9,0,.64),blue=mat('EU',0x1446ac),skin=mat('Hautton',0xaa6c4a);
function part(geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a}
function block(x,y,z,w,h,d,m,r=0){return part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function ball(x,y,z,w,h,d,m){let a=part(new T.SphereGeometry(1,16,10),m,x,y,z);a.scale.set(w,h,d);return a}
function cyl(x,y,z,r,h,m,axis='x',N=28){let a=part(new T.CylinderGeometry(r,r,h,N),m,x,y,z);if(axis==='x')a.rotation.z=PI/2;if(axis==='z')a.rotation.x=PI/2;return a}
function line(ps,r,m,n=6){let pts=ps.map(p=>V(...p));let c=ps.length===2?new T.LineCurve3(...pts):new T.CatmullRomCurve3(pts);part(new T.TubeGeometry(c,ps.length===2?1:ps.length*2,r,n,false),m)}
function sheet(rows,m){
 let points=rows.flat(2),ids=[],uv=[],N=rows[0].length;
 for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){uv.push(i/(N-1),j/(rows.length-1));if(i*j){let k=j*N+i;ids.push(k-N-1,k-N,k,k-N-1,k,k-1)}}
 let geo=new T.BufferGeometry();geo.setIndex(ids);geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();part(geo,m)
}
function word(s,x,y,z,w,h,m,f=1){
 let geo=new TextGeometry(s,{font,size:.1,depth:.002,curveSegments:2,bevelEnabled:false});geo.center();geo.computeBoundingBox();let vec=geo.boundingBox.getSize(V()),a=part(geo,m,x,y,z);a.scale.set(w/vec.x,h/vec.y,1);a.rotation.y=f<0?PI:0
}
// Each cross-section follows the sill, door skin, shoulder and hood or boot.
const sections=[[-2.176,.49,.695],[-2.14,.684,.717],[-2.07,.766,.748],[-1.95,.824,.775],[-1.73,.866,.823],[-1.44,.886,.872],[-1.15,.88,.918],[-.91,.867,.94],[-.76,.858,.944],[-.45,.858,.954],[0,.858,.977],[.55,.863,1.005],[.94,.875,1.03],[1.29,.89,1.043],[1.59,.879,1.049],[1.85,.86,1.04],[2.015,.818,1.005],[2.104,.744,.988],[2.16,.565,.965],[2.177,.412,.962]];
function section(z){let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;let [a,b,c]=sections[i-1],[u,v,w]=sections[i],k=(z-a)/(u-a);return [b+(v-b)*k,c+(w-c)*k]}
let wheels=[-1.304,1.218],zs=[...sections.map(s=>s[0]),...wheels.flatMap(c=>seq(23).map(j=>c-.378*Math.cos(PI*j/22)))].sort((a,b)=>a-b);
for(let f of both){
 let rib=[],top=[],foot=[],inside=[];
 for(let z of zs){
 let [w,y]=section(z),d=Math.min(...wheels.map(c=>Math.abs(c-z))),h=d<=.3781?.333+Math.sqrt(Math.max(0,.378**2-d*d)):.185;
 let e=d<=.3781?.02:0,ps=[[w-.08,h],[w-.028+e,h+.022],[w+e,h+.052],[w+.006,Math.max(h+.07,.482)],[w+.004,Math.max(h+.076,y-.177)],[w-.011,y-.098],[w-.021,y-.051],[w-.061,y-.012],[w-.11,y]];
 rib.push(ps.map(([x,v])=>[f*x,v,z]));
 if(z<=-.91||z>=1.29)top.push([[f*(w-.11),y,z],[f*(w-.31),y+.016,z],[0,y+.024,z]]);
 else inside.push([[f*(w-.11),y,z],[f*.703,y-.012,z],[f*.68,.5,z]]);
 foot.push([[f*(w-.08),h,z],[f*.59,h,z],[f*.55,.194,z],[0,.194,z]])}
 sheet(rib,silver);sheet(foot,dark);sheet(inside,char);
 sheet(top.filter(r=>r[0][2]<0),silver);sheet(top.filter(r=>r[0][2]>0),silver);
 for(let c of wheels){
 let arc=seq(29).map(j=>{let a=j*PI/28,z=c-.394*Math.cos(a);return [f*(section(z)[0]+.019),.317+.414*Math.sin(a),z]});
 line(arc,.012,silver);line(arc.map(([x,y,z])=>[x-.021*f,y-.033,z]),.018,dark)}
 let side=(z,y)=>[f*(section(z)[0]+.008),y,z];
 for(let z of [-.87,.537])line([side(z,.27),side(z+.029,.44),side(z+.028,.664),[f*.829,section(z)[1]-.038,z]],.004,char);
 line([side(-.86,.283),side(.43,.283),side(.76,.289)],.012,satin);
 line([side(-.888,.534),side(-.28,.534),side(.791,.542)],.023,satin);
 ball(f*.87,.784,.396,.023,.032,.105,char);block(f*.893,.788,.393,.032,.035,.194,metal,.014);
 line([[f*.735,.94,-.77],[f*.921,.978,-.754]],.031,black);
 ball(f*.967,1.008,-.79,.124,.063,.08,silver);ball(f*.968,1.01,-.737,.113,.055,.034,black);ball(f*.969,1.01,-.719,.096,.043,.018,metal);
 line([[f*.746,.937,-.96],[f*.548,.841,-1.62],[f*.46,.75,-2.066]],.0045,satin);
 line([[f*.778,.939,-.9],[f*.772,.977,0],[f*.782,1.024,.94],[f*.779,1.045,1.298]],.012,metal);
}
// Nose and lower valance
for(let f of both){
 let x=f;
 for(let r of [-1,1]){
 let z=r<0?-2.176:2.177,w=section(z)[0],y=section(z)[1];sheet([[[0,.184,z],[x*(w-.08),.184,z]],[[0,.283,z],[x*w,.283,z]],[[0,y-.06,z],[x*(w-.02),y-.06,z]],[[0,y+.024,z],[x*(w-.11),y,z]]],silver)}
 let p=(a,b,c)=>[f*a,b,c];
 // headlight brow wraps around the front wing
 let base=[p(.465,.541,-2.18),p(.641,.567,-2.154),p(.768,.594,-2.08),p(.83,.626,-1.921)];
 let brow=[p(.46,.681,-2.18),p(.64,.724,-2.157),p(.762,.753,-2.09),p(.829,.769,-1.926)];
 sheet([base,brow],satin);line([...base,...brow.slice().reverse(),base[0]],.009,char);
 for(let [a,b,c,r] of [[.557,.631,-2.184,.053],[.677,.656,-2.155,.067]]){
 cyl(f*a,b,c,r,.027,black,'z').rotation.y=-f*.31;cyl(f*a,b,c-.016,r*.84,.03,metal,'z').rotation.y=-f*.31;
 ball(f*a,b,c-.031,r*.65,r*.68,.028,lamp)}
 line([p(.477,.558,-2.192),p(.651,.58,-2.161),p(.775,.605,-2.103)],.01,lamp);
 line([p(.798,.645,-2.053),p(.805,.709,-2.026)],.013,amber);
 sheet([[p(.131,.51,-2.186),p(.444,.546,-2.185)],[p(.094,.615,-2.187),p(.445,.69,-2.185)]],black);
 line([p(.126,.574,-2.195),p(.437,.623,-2.192)],.009,satin);
 block(f*.354,.339,-2.176,.686,.135,.057,dark,.027);
 for(let y of [.29,.324,.36,.391])block(f*.316,y,-2.208,.457,.009,.009,char);
 cyl(f*.611,.34,-2.211,.045,.02,satin,'z');cyl(f*.611,.34,-2.226,.036,.018,lamp,'z');
 line([p(.02,.228,-2.187),p(.38,.244,-2.178),p(.645,.27,-2.129),p(.771,.309,-2.034)],.028,silver);
 line([p(.274,.458,-2.172),p(.59,.475,-2.167),p(.77,.492,-2.06),p(.85,.532,-1.775)],.035,satin);
 // Rear light cluster
 let U=[p(.477,.966,2.185),p(.645,.987,2.167),p(.78,1.002,2.101),p(.849,1.004,1.828)];
 let L=[p(.504,.766,2.193),p(.676,.766,2.168),p(.801,.783,2.07),p(.872,.852,1.947)];
 sheet([L,U],ruby);line([...U,...L.slice().reverse(),L[0]],.007,char);
 for(let [a,b,c,r,m] of [[.582,.865,2.194,.08,ruby],[.582,.865,2.207,.065,white],[.713,.867,2.174,.075,led],[.713,.867,2.19,.051,ruby]])cyl(f*a,b,c,r,.022,m,'z').rotation.y=f*.32;
 line([p(.83,.831,2.052),p(.86,.95,1.912)],.017,led);
 line([p(.284,.568,2.192),p(.46,.578,2.184),p(.504,.693,2.183),p(.493,.968,2.185)],.005,char);
 line([p(.253,.476,2.198),p(.626,.486,2.155),p(.788,.511,2.065),p(.858,.558,1.873)],.041,satin);
 block(f*.621,.299,2.132,.172,.03,.046,ruby,.014)
}
block(0,.49,2.186,.609,.162,.024,char,.017);
block(0,.984,2.049,.481,.024,.044,led,.01);
for(let x of [-.595,-.509]){cyl(x,.168,2.088,.044,.232,metal,'z');cyl(x,.168,2.207,.034,.006,dark,'z')}
for(let f of both){
 let z=f*2.218,y=f>0?.843:.588;
 for(let j of both){let p=[[0,y+.085,z],[j*.057,y,z],[0,y-.085,z]];line(p,.014,metal);line(p.map(([x,Y,Z])=>[x*.64,y+(Y-y)*.65,Z]),.008,char)}
 let h=f>0?.497:.444;
 block(0,h,z,.544,.131,.026,black,.012);block(0,h,z+f*.015,.524,.113,.009,white);
 block(-f*.234,h,z+f*.021,.048,.113,.004,blue);
 word('D',-f*.234,h-.024,z+f*.025,.018,.023,white,f);
 for(let j=0;j<10;j++)ball(f*(-.234+.013*Math.sin(.628*j)),h+.019+.013*Math.cos(.628*j),z+f*.026,.002,.002,.002,amber);
 word('MG',-f*.129,h+.002,z+f*.024,.12,.08,black,f);for(let suffix of (process.argv[3]==='duo'?['FT','DM']:['FT']))word(suffix+' 12',f*.096,h+.002,z+f*.024,.247,.08,mat(suffix+'12',0x101419),f);
 cyl(-f*.04,h+.011,z+f*.027,.014,.006,satin,'z')
}
word('M E G A N E',0,.698,2.191,.323,.044,metal);

// Laminated windscreen with swept A-pillars
g=body;
let windshield=[[-.964,.938,.759],[-.808,1.067,.734],[-.616,1.208,.698],[-.388,1.358,.654],[-.309,1.401,.64]];
function glazing(list,m){sheet(list.map(([z,y,w])=>seq(13).map(j=>{let k=j/6-1;return [w*k,y+.025*(1-k*k),z-.058*(1-k*k)]})),m)}
glazing(windshield,glass);
for(let f of both){
 let a=windshield.map(([z,y,w])=>[f*w,y,z]);
 line(a,.036,black);line(a.map(([x,y,z])=>[x+f*.023,y+.008,z]),.027,silver);
 line([[f*.606,.954,-.952],[f*.096,.974,-1.022]],.009,black);
}
line([[-.65,1.4,-.314],[0,1.429,-.366],[.65,1.4,-.314]],.027,silver);
block(0,1.319,-.361,.212,.059,.046,black,.018);
g=cap;
let panorama=[[-.31,1.403,.64],[-.11,1.438,.653],[.273,1.445,.644],[.638,1.422,.614],[.848,1.369,.598]];
glazing(panorama,roof);
let rearGlass=[[.85,1.368,.593],[1.054,1.279,.624],[1.368,1.072,.692]];
glazing(rearGlass,roof);
for(let f of both){
 let ps=[...panorama,...rearGlass.slice(1)].map(([z,y,w])=>[f*w,y,z]);
 line(ps,.044,silver);line(ps.map(([x,y,z])=>[x-f*.047,y+.02,z]),.008,char);
 sheet([[[f*.74,.971,-.905],[f*.757,1.002,.383],[f*.77,1.031,1.176]],[[f*.65,1.38,-.306],[f*.64,1.401,.35],[f*.624,1.305,.969]]],glass);
 line([[f*.759,1.017,.452],[f*.642,1.43,.347]],.017,black);
 sheet([[[f*.748,1.012,.824],[f*.77,1.03,1.186],[f*.728,1.055,1.434]],[[f*.62,1.391,.672],[f*.62,1.355,.9],[f*.64,1.266,1.06]]],silver)
}
g=seats;
block(0,.419,.03,1.43,.162,2.52,dark);
block(0,.801,-.765,1.51,.302,.423,char,.087);
block(0,.612,-.077,.203,.195,1.01,black,.04);
line([[0,.64,-.317],[0,.784,-.318]],.017,metal);ball(0,.805,-.317,.033,.036,.034,char);
block(0,.951,1.222,1.512,.166,.414,char,.051);
for(let f of both){
 for(let rear of [false,true]){
 let z=rear?.86:.042,x=f*(rear?.331:.368);
 block(x,.529,z,.55,.139,.54,leather,.063);
 block(x,.788,z+.215,.509,.615,.141,leather,.067).rotation.x=.175;
 block(x,1.15-(rear?.071:0),z+.267,.271,.201,.128,leather,.055);
 for(let a of both){
 line([[x+a*.093,.99,z+.237],[x+a*.093,1.111,z+.263]],.011,metal);
 block(x+a*.211,.796,z+.139,.081,.51,.133,char,.038).rotation.x=.19;
 line([[x+a*.132,.578,z+.098],[x+a*.14,.786,z+.121],[x+a*.11,1.041,z+.18]],.005,satin)}
 }
 block(f*.69,.731,.193,.111,.434,1.78,char,.051);
 line([[f*.49,1.02,1.236],[f*.45,1.174,1.235],[f*.236,1.18,1.236],[f*.173,1.035,1.236]],.031,metal)
}
let sw=part(new T.TorusGeometry(.164,.019,8,32),black,-.366,.915,-.508);sw.rotation.x=-.37;
line([[-.519,.921,-.512],[-.366,.908,-.498],[-.211,.921,-.512]],.026,satin);ball(-.367,.909,-.51,.074,.059,.042,char);
g=pilot;ball(-.369,.864,-.016,.226,.261,.142,char);ball(-.369,1.162,-.06,.099,.134,.107,skin);ball(-.369,1.234,-.048,.108,.096,.117,black);
for(let f of both){line([[-.369+f*.19,.972,-.042],[-.369+f*.242,.826,-.251],[-.369+f*.134,.969,-.46]],.063,char);ball(-.369+f*.134,.98,-.463,.041,.046,.048,skin)}
for(let f of both) for(let j=0;j<2;j++){
 g=group((j?'Hinten':'Vorn')+(f>0?'R':'L'),f*.782,.328,wheels[j]);
 cyl(0,0,0,.323,.199,rubber,'x',40);
 let t=part(new T.TorusGeometry(.271,.051,9,38),rubber,f*.077,0,0);t.rotation.y=PI/2;
 cyl(f*.108,0,0,.229,.031,dark);cyl(f*.126,0,0,.175,.011,satin);
 for(let r of [.205,.22,.059]){let t=part(new T.TorusGeometry(r,.009,7,32),metal,f*.137,0,0);t.rotation.y=PI/2}
 for(let k=0;k<7;k++){
 let a=k*2*PI/7,at=(r,b,th)=>[f*th,Math.cos(a+b)*r,Math.sin(a+b)*r];
 sheet([[at(.037,-.37,.152),at(.038,.37,.152)],[at(.125,-.205,.144),at(.127,.12,.143)],[at(.219,-.08,.136),at(.218,.07,.136)]],metal);
 line([at(.074,.36,.15),at(.201,.199,.142)],.009,metal)}
 cyl(f*.145,0,0,.052,.025,metal);
 for(let k=0;k<4;k++)cyl(f*.159,Math.cos(k*PI/2)*.034,Math.sin(k*PI/2)*.034,.006,.003,black,'x',8)
}
let count=0;
for(let o of root.children){
 let ms=new Map();
 for(let a of o.children){a.updateMatrix();let geo=a.geometry.clone();geo.applyMatrix4(a.matrix);if(!geo.index)geo.setIndex(seq(geo.attributes.position.count));
 if(!ms.has(a.material))ms.set(a.material,[]);ms.get(a.material).push(geo)}
 o.clear();
 for(let [m,arr] of ms){let geo=mergeGeometries(arr);count+=geo.index.count/3;let a=new T.Mesh(geo,m);a.name=o.name+'_'+m.name;o.add(a)}
}
let out=await new GLTFExporter().parseAsync(root,{binary:true,trs:true});
fs.writeFileSync(process.argv[2],Buffer.from(out));console.log('Faces',count, 'GLB',out.byteLength);

