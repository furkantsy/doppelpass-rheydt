// The same mesh and component names are used by the native Android build.
let megane,driverMesh,hardTop,ccWheels=[],ccBrake,cameraOrbit=0,orbitPitch=.19,orbitTime=0;
function mainVehicle(){
 const root=megane.scene;scene.add(root);root.visible=false;
 hardTop=root.getObjectByName('Hardtop');driverMesh=root.getObjectByName('Fahrer');
 for(let name of ['VornL','VornR','HintenL','HintenR'])ccWheels.push(root.getObjectByName(name));
 root.traverse(a=>{if(!a.isMesh)return;a.castShadow=!a.material.transparent;a.receiveShadow=true;
 let m=a.material;if(m.name==='LED')ccBrake=m;
 if(m.name==='PlatinSilber'){m.envMapIntensity=1.38;m.metalness=.53;m.roughness=.206}
 if(m.name==='Chrom')m.envMapIntensity=1.58;
 if(m.name==='Verbundglas'&&renderer.cpu)a.visible=false;
 if(m.name==='Schild')m.emissive.setHex(0x282826)
 });
 hardTop.visible=!!save.ccRoof;driverMesh.visible=false;
 contact(root,1.58,3.04,.054);
 return root
}
function roofToggle(){if(save.motor11)return msg("Nur beim Mégane CC");
 if(P.drive!==cars[0])return;
 if(Math.abs(P.drive.speed)>1)return msg('Zum Öffnen oder Schließen bitte anhalten');
 hardTop.visible=!hardTop.visible;save.ccRoof=hardTop.visible;persist();sound(209,.35,'sawtooth',.02);
 msg(hardTop.visible?'Glasdach geschlossen':'Cabrio · Dach offen')
}
function carMotion(){
 let v=cars[0];if(!v?.root.visible)return;driverMesh.visible=P.drive===v||!!(inHub()&&net.peer?.ride===0);
 let speed=P.drive===v?v.speed:0;
 for(let [i,w] of ccWheels.entries()){
 w.rotation.order='YXZ';w.rotation.x-=speed*frameDt/.329;
 w.rotation.y=i<2&&P.drive===v?-vector()[0]*.39:0}
 if(ccBrake)ccBrake.emissive.setHex(P.drive===v&&down.back?0xff2211:tod===2?0x930400:0x370100)
}
function orbitCamera(a){
 if(t>orbitTime&&Math.abs(a.speed)>1){cameraOrbit*=Math.exp(-frameDt*4);orbitPitch=mix(orbitPitch,.23,frameDt*3)}
 let yaw=P.yaw+cameraOrbit,s=Math.sin(yaw),c=Math.cos(yaw),d=5.86;
 while(d>2.48&&blocked(P.x-s*d,P.z+c*d,.125))d-=.19;
 let y=.847+d*Math.tan(orbitPitch);
 look(P.x-s*d,Math.min(3.82,y),P.z+c*d,P.x+s*.88,.79,P.z-c*.88,51+Math.min(8,Math.abs(a.speed)*.26))
}
function firstPark(i){
 let spots=[[17.65,35.5,2.91],[377.15,101,0],[360,122,1.56],[115.58,25.71,-.049],[128.05,24.3,1.54],[-324,577,-.35]];
 let [x,z,yaw]=spots[i];
 let swap=cars.find(q=>q.spot&&delta(q,{x,z})<1.6);
 if(swap)swap.on=false;
 if(i===1){Object.assign(P,{x:374.69,z:104.09,yaw:.33,pit:.063})}
 if(i===2){Object.assign(P,{x:356.83,z:124.25,yaw:1.04,pit:.06})}
 if(i===5)Object.assign(P,{x:-326.6,z:574.1,yaw:-1.38,pit:.18});
 let me=cars[0];if(!streetCar({x,z,yaw})&&!cars.some(q=>q!==me&&q.on&&boxHit(q,{x,z,yaw})))Object.assign(me,{x,z,yaw});
 else if(swap)swap.on=true;
 cameraOrbit=0;orbitPitch=.19
}
function clothDetails(a){
 let body=a.body.getObjectByName('Spine'),j=0x323d46;
 let top=obj(body);
 for(let [y,r,d] of [[-.065,.194,.151],[-.044,.201,.154],[.003,.202,.152],[.021,.201,.15],[.364,.231,.151]]){
 let p=mesh(top,new T.TorusGeometry(r,.004,4,26),0,y,0,mat(j));p.rotation.x=PI/2;p.scale.y=d/r}
 for(let f of [-1,1]){
 beam(top,[f*.178,.361,-.113],[f*.103,.426,-.136],.004,0x444b50);
 let k=a.body.getObjectByName(f<0?'KneeL':'KneeR');
 for(let d of [-.36,-.339,-.319])orb(k,0,d,-.002,.066,.013,.067,0x222631);
 for(let i=0;i<3;i++)box(k,0,-.369+i*.009,.143-i*.021,.091,.006,.008,0xe1e1dc);
 }
 batch(top);
 let head=a.body.getObjectByName('Head'),hair=obj(head);
 shell(hair,[[.045,.066,.051,0,-.058],[.091,.089,.092,0,-.028],[.145,.096,.105,0,-.012],[.183,.1,.111,0,.001]],0x251e1a,'',22);
 for(let i=0;i<22;i++){let x=i/21-.5;orb(hair,x*.174,.22-.04*x*x,.041+.016*Math.cos(i*3),.023,.031,.083,0x1d1b19).rotation.y=-.36}
 batch(hair)
}
