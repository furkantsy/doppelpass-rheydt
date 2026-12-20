import {publicView} from './privacy';
const send=(d:unknown,s=200)=>Response.json(d,{status:s,headers:{"Cache-Control":"no-store"}});
const rnd=()=>crypto.randomUUID().replaceAll('-','');
export async function play(req:Request,db:D1Database){
if(req.method!=="POST")return send({},405);
try{const raw=await req.text();if(raw.length>29000)return send({},413);
const {op,code,key,state,kind}=JSON.parse(raw);
const now=Date.now(), limit=now-1200000;if(state?.v10)state.measured=now;const body=JSON.stringify(state||{});
if(op==='board'){
if(!/^[a-f0-9]{32}$/.test(key))return send({},403);
const score=(x:number)=>Math.max(0,Math.min(9999999,Number(x)|0));
await db.prepare("INSERT INTO scores(id,name,points,goals) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET points=max(points,excluded.points),goals=max(goals,excluded.goals)").bind(key,'RHE '+key.slice(0,5).toUpperCase(),score(state.points),score(state.goals)).run();
const board=await db.prepare("SELECT name,points,goals FROM scores ORDER BY "+(kind==='goals'?'goals':'points')+" DESC LIMIT 8").all();return send({list:board.results})}
if(op==='new'&&['hub','coop','duel','pen'].includes(kind)){const id=rnd().slice(0,7).toUpperCase(),k=rnd();
if(kind==="hub"&&key&&code){const r=await db.prepare("UPDATE sessions SET host=?,guest=NULL,b=NULL,at=? WHERE code=? AND a=? AND kind='hub' RETURNING code").bind(body,now,code,key).first();if(r)return send({key,code})}
await db.batch([db.prepare('DELETE FROM sessions WHERE at<?').bind(limit),db.prepare('INSERT INTO sessions(code,a,at,host,kind) VALUES (?,?,?,?,?)').bind(id,k,now,body,kind)]);return send({code:id,key:k})}
if(!/^[A-F0-9]{7}$/.test(code))return send({error:'Bitte gib sieben Zeichen ein.'},400);
if(op==='join'){const k=rnd();const r=await db.prepare("UPDATE sessions SET b=?,guest=?,at=? WHERE code=? AND b IS NULL AND at>? RETURNING kind,host").bind(k,body,now,code,limit).first();
if(r){
const host=JSON.parse(String(r.host));
let first=state?.door?.id;
if(r.kind==='hub'&&state?.v10&&(!first||first===host.door?.id)){
 const pool=(state.starters||[]).filter((i:number)=>i>=11&&i<=16&&i!==host.door?.id);
 first=pool[crypto.getRandomValues(new Uint32Array(1))[0]%pool.length]||1
}
return send({key:k,kind:r.kind,first,peer:publicView(state||{},host,now)})}
return send({error:'Raum voll, falsch oder abgelaufen'},404)}
if(!/^[a-f0-9]{32}$/.test(key)||!['host','guest'].includes(op))return send({},403);
const host=op==='host',self=host?'host':'guest',other=host?'guest':'host';
const r=await db.prepare(`UPDATE sessions SET ${self}=CASE WHEN json_extract(${self},'$.end') IS NULL THEN ? ELSE ${self} END,at=? WHERE code=? AND ${host?'a':'b'}=? AND at>? RETURNING ${other} AS peer`).bind(body,now,code,key,limit).first();
if(r){
 const peer=r.peer?JSON.parse(String(r.peer)):null;
 const bid=state?.bid==='gracht'?0:state?.bid;
 const blocked=!!state?.bid&&((bid===peer?.reserved11||bid===peer?.door?.id&&Math.hypot((state.p?.x??Infinity)-peer.door.x,(state.p?.z??Infinity)-peer.door.z)<3.2)||peer?.bid===state.bid);
 return send({peer:publicView(state||{},peer,now),occupied:blocked})
}
return send({error:'Raum abgelaufen'},404)
}catch{return send({error:'Verbindung zur Spielwelt fehlgeschlagen.'},500)}}
