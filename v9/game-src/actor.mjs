import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'node:fs';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend()})}};
let PI=Math.PI,V=(...a)=>new T.Vector3(...a),tex={},materials={};
function mat(col){if(!materials[col]){let m=new T.MeshStandardMaterial({color:col,roughness:.72});m.name='m'+col;materials[col]=m}return materials[col]}
const obj=(o,x=0,y=0,z=0)=>{let g=new T.Group();o.add(g);g.position.set(x,y,z);return g};
function mesh(o,geo,x,y,z,m){let q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q}
const cube=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,14,10),tubeGeo=new T.CylinderGeometry(1,1,1,14);
function box(o,x,y,z,w,h,d,m,k=''){let geo=cube;if(tex[k]){geo=cube.clone();let uv=geo.attributes.uv;let r={wall:3.85,road:6,steel:2.9,brick:3.24,metal:1,grass:5,sea:10,quay:66}[k];for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/r,uv.getY(i)*(i>=8&&i<16?d:h)/r)
if(k==='quay'){for(let i=8;i<12;i++)uv.setY(i,uv.getY(i)*.75)}}let b=mesh(o,geo,x,y,z,typeof m==='object'?m:mat(m,k));b.scale.set(w,h,d);return b}
function orb(o,x,y,z,w,h,d,col,k){let q=mesh(o,ballGeo,x,y,z,mat(col,k));q.scale.set(w,h,d);return q}
function pole(o,x,y,z,r,h,col,k){let q=mesh(o,tubeGeo,x,y,z,mat(col,k));q.scale.set(r,h,r);return q}
function beam(o,a,b,r,m,k){let v=V(...a),u=V(...b),mid=v.clone().lerp(u,.5),q=pole(o,...mid.toArray(),r,v.distanceTo(u),m,k);q.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return q}
function batch(o){o.updateWorldMatrix(true,true);let inv=o.matrixWorld.clone().invert(),groups=new Map();o.traverse(q=>{if(!q.isMesh)return;let a=groups.get(q.material)||[];let g=q.geometry.clone();g.applyMatrix4(inv.clone().multiply(q.matrixWorld));a.push(g);groups.set(q.material,a)});o.clear();for(const [m,a] of groups){let g=mergeGeometries(a);mesh(o,g,0,0,0,m);a.forEach(g=>g.dispose())}return o}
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
const root=new T.Group();root.name='Rig';
function part(parent,name,...p){let o=obj(parent,...p);o.name=name;return o}
let skin=0xb8754f,hair=0x221b19,kit=0x087659,leg=0x152931,white=0xf5ebca,boots=0x20232b;
let hip=part(root,'Hip',0,.865,0),body=part(hip,'Spine'),head=part(body,'Head',0,.602,.015);
let chest=obj(body);
shell(chest,[[-.073,.143,.112],[.004,.172,.123],[.044,.162,.126],[.079,.176,.111],[.104,.157,.111],[.163,.15,.107],[.28,.165,.112],[.381,.207,.119],[.425,.219,.119],[.471,.225,.103],[.499,.178,.085],[.529,.091,.077],[.52,.07,.07]],kit,'',18);
shell(chest,[[.497,.073,.065],[.61,.062,.07],[.65,.066,.074]],skin);
shell(chest,[[.509,.116,.085],[.531,.09,.08],[.515,.061,.061]],white);
for(let s of [-1,1]){beam(chest,[s*.101,.508,0],[s*.213,.47,0],.014,white)}
orb(chest,.104,.391,.106,.026,.032,.006,white);
batch(chest);
shell(head,[[-.038,.052,.04,0,.043],[.001,.076,.087,0,.023],[.036,.084,.093,0,.016],[.087,.092,.107,0,.003],[.12,.093,.109],[.164,.093,.107],[.198,.076,.083],[.224,.035,.044]],skin,'',16);
shell(head,[[.11,.095,.094,0,-.013],[.154,.1,.116],[.181,.103,.119],[.212,.091,.109],[.232,.057,.086],[.24,.006,.009]],hair,'',16);
orb(head,0,.185,.058,.099,.048,.075,hair);
orb(head,0,.052,.112,.017,.024,.021,skin);orb(head,0,.016,.111,.025,.004,.004,0x743c30);
for(let s of [-1,1]){orb(head,s*.091,.058,.001,.017,.031,.019,skin);orb(head,s*.037,.084,.104,.016,.006,.005,hair);orb(head,s*.037,.103,.105,.023,.005,.006,hair)}
batch(head);
for(let s of [-1,1]){
let i=s<0?'L':'R',th=part(hip,'Thigh'+i,s*.09,0,0),sh=part(th,'Knee'+i,0,-.409,.007),arm=part(body,'Arm'+i,s*.215,.426,0),fore=part(arm,'Elbow'+i,0,-.29,0);
let t=obj(th);shell(t,[[-.428,.059,.067],[-.387,.065,.069],[-.246,.077,.089],[-.159,.088,.096],[-.011,.092,.106]],skin);shell(t,[[-.225,.097,.106],[-.208,.103,.118],[-.069,.104,.12],[.024,.095,.118],[.035,.083,.101]],leg);pole(t,0,-.207,0,.102,.017,white).scale.z=.116;batch(t);
shell(sh,[[-.392,.035,.044],[-.31,.04,.045],[-.227,.051,.056,0,-.009],[-.158,.065,.073,0,-.014],[-.104,.063,.071],[-.077,.059,.061]],white);pole(sh,0,-.101,0,.065,.023,kit);orb(sh,0,-.033,0,.06,.095,.064,skin);
orb(sh,0,-.395,.048,.057,.05,.134,boots);orb(sh,0,-.428,.05,.058,.016,.13,0xe6882b);batch(sh);
let sl=obj(arm);orb(sl,0,0,0,.086,.084,.091,kit);grip(sl,[0,-.012,0],[0,-.157,0],.086,.072,kit);pole(sl,0,-.151,0,.074,.016,white);grip(sl,[0,-.135,0],[0,-.296,0],.065,.044,skin);batch(sl);
orb(fore,0,0,0,.046,.054,.047,skin);grip(fore,[0,0,0],[0,-.119,0],.042,.05,skin);grip(fore,[0,-.119,0],[0,-.25,0],.05,.029,skin);orb(fore,0,-.296,.009,.036,.073,.049,skin);pole(fore,0,-.238,0,.034,.027,white);batch(fore)
}
let clips=[];
for(let [name,speed,step,lean] of [['Stand',2.2,.018,0],['Gehen',1.03,.453,.06],['Rennen',.655,.89,.23],['Zielen',1.27,.05,.119],['Schuss',.43,.2,.17],['Parade',.6,.02,.08]]){
let tracks=[],times=Array.from({length:17},(_,i)=>i*speed/16),aim=name==='Zielen',kick=name==='Schuss',keeper=name==='Parade';
function rotate(node,fn){let vals=times.flatMap(t=>new T.Quaternion().setFromEuler(new T.Euler(...fn(t/speed*2*PI))).toArray());tracks.push(new T.QuaternionKeyframeTrack(node+'.quaternion',times,vals))}
rotate('Spine',u=>[-lean*-1+.013*Math.sin(u),.14*step*Math.sin(u),.027*step*Math.sin(u)]);
rotate('Head',u=>[-lean,.08*step*Math.sin(u),0]);
for(let s of [-1,1]){
let i=s<0?'L':'R';
rotate('Thigh'+i,u=>[kick&&s>0?Math.sin(u)*.99:-s*step*Math.sin(u)-step*.145,0,s*(aim?.22:.052)]);
rotate('Knee'+i,u=>[.07+Math.max(0,-s*Math.cos(u))*step*1.25,0,0]);
rotate('Arm'+i,u=>[aim?-1.27:keeper?-1.1:s*step*Math.sin(u)*.91+.08,aim?-s*.38:0,s*(keeper?1.38:kick?.91:.164)]);
rotate('Elbow'+i,u=>[aim?-.32:keeper?-.81:-.23-step*(.71-.21*s*Math.cos(u)),0,0])
}
tracks.push(new T.VectorKeyframeTrack('Hip.position',times,times.flatMap(t=>[0,.862+step*.053*Math.cos(t*4*PI/speed),0])));
clips.push(new T.AnimationClip(name,speed,tracks))}
let out=await new GLTFExporter().parseAsync(root,{binary:true,animations:clips,trs:true});fs.writeFileSync(process.argv[2],Buffer.from(out));
