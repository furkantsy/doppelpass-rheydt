import assert from 'node:assert/strict';
import {server} from './server.mjs';
import {once} from 'node:events';
import {readdirSync} from 'node:fs';
const app=server(':memory:');
app.listen(0,'127.0.0.1');await once(app,'listening');
const root='http://127.0.0.1:'+app.address().port;
async function post(data){const r=await fetch(root+'/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});assert.equal(r.status,200);return r.json()}
try{
 const index=await (await fetch(root)).text();assert(index.includes('/spiel.js?v=13'));
 let files=readdirSync(new URL('./public/',import.meta.url),{recursive:true}).filter(x=>x!=='ton');
 for(let name of files){let r=await fetch(root+'/'+name.replaceAll('\\','/'));assert(r.ok,name);assert((await r.arrayBuffer()).byteLength>0)}
 console.log('OK · Startseite und '+files.length+' Dateien');
 for(const kind of ['hub','coop','duel','pen']){
  const a=await post({op:'new',kind,state:{ready:true}}),code=a.code;
  const b=await post({op:'join',code,state:{ready:true}});
  assert.equal(b.kind,kind);assert(b.peer.ready);
  for(const name of kind==='hub'?['raid','league','sim']: [kind]){
   const host=await post({op:'host',key:a.key,code,state:{plan:{kind:name}}});assert(host.peer);
   const guest=await post({op:'guest',key:b.key,code,state:{ok:name}});assert.equal(guest.peer.plan.kind,name);
   assert.equal((await post({op:'host',key:a.key,code,state:{plan:{kind:name}}})).peer.ok,name)
  }
  if(kind==='hub'){
   const van={id:'fahrt8',hp:100},ram={id:van.id,seq:1,x:20,z:32,speed:20};
   await post({op:'host',key:a.key,code,state:{van,p:{x:21,z:32}}});
   const guest=await post({op:'guest',key:b.key,code,state:{ride:0,p:{x:20,z:32},ram}});
   assert.deepEqual(guest.peer.van,van);
   const host=await post({op:'host',key:a.key,code,state:{van}});
   assert.deepEqual(host.peer.ram,ram);assert.equal(host.peer.ride,0);
   console.log('OK · Transport und Rettung über zwei Raum-Clients');
  }
  console.log('OK · Raum '+kind)
 }
 const r=await post({op:'board',kind:'points',key:'a'.repeat(32),state:{points:23,goals:4}});assert.equal(r.list[0].points,23);console.log('OK · Bestenliste')
 {
 const door={id:11,x:50,z:-40},initial={ready:true,v10:true,door};
 const a=await post({op:'new',kind:'hub',state:initial}),code=a.code;
 const b=await post({op:'join',code,state:{...initial,starters:[11,12,13,14,15,16]}});
 assert(b.first>=12&&b.first<=16);assert.equal(b.peer.door,undefined);
 const host=state=>post({op:'host',key:a.key,code,state}),guest=state=>post({op:'guest',key:b.key,code,state});
 const st={v10:true,round:0,scene:'street',p:{x:50,z:-40},door,nearCar:{x:50,z:-42},mic:'testA',channel:0,pcm:[[3,'nonce','voice']],road:[[1]],patrol:[[2]]};
 const far={v10:true,round:0,scene:'street',p:{x:550,z:210},door:{id:12,x:560,z:210},mic:'testB',channel:0};
 await host(st);const r=(await guest(far)).peer;
 for(const field of ['p','nearCar','door','channel','pcm','road','patrol'])assert(!Object.hasOwn(r,field),field);
 assert(!(await guest({...far,p:{x:72,z:-40}})).peer.pcm);
 assert((await guest({...far,p:{x:59,z:-40}})).peer.pcm);
 assert(!(await guest({...far,scene:'private',p:st.p})).peer.pcm);
 await host({...st,channel:2});assert(!(await guest({...far,channel:1})).peer.pcm);
 const radio=(await guest({...far,channel:2})).peer;assert(radio.pcm&&!radio.p);
 console.log('OK · Verdeckter Start, Entfernungsfilter, Funkkanäle und Innenräume');
 const attack={...far,offer:{kind:'raid',at:11,id:'xyz'}};
 await guest(attack);assert(!(await host(st)).peer.offer);
 await guest({...attack,p:st.p});assert((await host(st)).peer.offer);
 const moved={...st,door:{id:14,x:16,z:-250}};
 assert(!(await host(moved)).peer.offer);
 assert((await guest({...far,p:{x:16,z:-250},bid:14})).occupied);
 assert(!(await guest({...far,bid:11})).occupied);
 const reopened=await post({op:'new',kind:'hub',key:a.key,code,state:initial});assert.equal(reopened.code,code);const newGuest=await post({op:'join',code,state:initial});assert.notEqual(newGuest.key,b.key);console.log('OK · Welt mit gleichem Code neu geöffnet')
 console.log('OK · Raid nur an aktueller Tür, frühere Wohnung freigegeben')
 }
}finally{app.close()}

