import assert from 'node:assert/strict';
import {server} from './server.mjs';
import {once} from 'node:events';
import {readdirSync} from 'node:fs';
const app=server(':memory:');
app.listen(0,'127.0.0.1');await once(app,'listening');
const root='http://127.0.0.1:'+app.address().port;
async function post(data){const r=await fetch(root+'/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});assert.equal(r.status,200);return r.json()}
try{
 const index=await (await fetch(root)).text();assert(index.includes('/spiel.js?v=9'));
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
}finally{app.close()}

