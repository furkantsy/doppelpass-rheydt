import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,createReadStream,statSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve,extname,sep} from "node:path";
import {play} from "./rooms.mjs";

const base=fileURLToPath(new URL(".",import.meta.url));
const root=resolve(base,"public");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".bin":"application/octet-stream",".glb":"model/gltf-binary",".webp":"image/webp",".wav":"audio/wav",".svg":"image/svg+xml",".ttf":"font/ttf",".txt":"text/plain; charset=utf-8"};
export function server(dbPath=process.env.DB_PATH||resolve(base,"rheydt.sqlite")){
 const sql=new DatabaseSync(dbPath);
 sql.exec(readFileSync(resolve(base,"schema.sql"),"utf8"));
 // Adapter for the same room and leaderboard code that runs in the hosted game.
 const db={
  prepare(text){const q=sql.prepare(text);return {all:()=>({results:q.all()}),bind(...v){return {run:()=>q.run(...v),first:()=>q.get(...v),all:()=>({results:q.all(...v)})}}}},
  batch(items){sql.exec("BEGIN");try{for(const q of items) q.run();sql.exec("COMMIT")}catch(e){sql.exec("ROLLBACK");throw e}}
 };
 const app=createServer(async(req,res)=>{
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Cache-Control","no-store");
  function reply(status,text){res.statusCode=status;res.end(text)}
  try{
   const url=new URL(req.url,"http://localhost");
   if(url.pathname==="/match"){
    if(req.method!=="POST")return reply(405,"{}");
    if(!req.headers['content-type']?.startsWith("application/json"))return reply(415,"{}");
    let chunks=[],bytes=0;
    for await(const part of req){bytes+=part.length;if(bytes>20000)return reply(413,"{}");chunks.push(part)}
    const response=await play(new Request(url,{method:"POST",body:Buffer.concat(chunks)}),db);
    res.setHeader("Content-Type","application/json");
    return reply(response.status,await response.text())
   }
   if(!["GET","HEAD"].includes(req.method))return reply(405,"");
   const rel=url.pathname==="/"?"/spiel.html":decodeURIComponent(url.pathname);
   const name=resolve(root,"."+rel);
   const type=types[extname(name)];
   if(!name.startsWith(root+sep)||!type)return reply(404,"");
   const info=statSync(name,{throwIfNoEntry:false});
   if(!info?.isFile())return reply(404,"");
   res.setHeader("Content-Type",type);
   res.setHeader("Content-Length",info.size);
   if(req.method==="HEAD")return res.end();
   createReadStream(name).on("error",()=>res.destroy()).pipe(res);
  }catch{reply(400,"{}")}
 });
 app.on("close",()=>sql.close());
 return app
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8080);
 server().listen(port,host,()=>console.log("DOPPELPASS läuft auf http://"+host+":"+port+"  |  Strg+C beendet den Server."))
}
