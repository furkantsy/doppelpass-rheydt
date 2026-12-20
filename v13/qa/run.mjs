// Eine eigene temporäre Kopie für den Testaufbau. Kein Überschreiben des normalen Spiels.
import {build} from 'esbuild';
import {cpSync, readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
const dir=mkdtempSync(join(tmpdir(),'doppelpass-test-'));
process.on('exit',()=>rmSync(dir,{recursive:true,force:true}));
for(const f of ['server.mjs','rooms.mjs','schema.sql','public'])cpSync(f,join(dir,f),{recursive:true});
const read=f=>readFileSync(f,'utf8');
let js=JSON.parse(read('files.json')).map(f=>read('game-src/'+f)).join('\n');
const code=js.replace(';menu();requestAnimationFrame(tick)',';menu();qaBar();requestAnimationFrame(tick)');
if(js===code)throw Error('Aufruf von menu() in boot() prüfen');
await build({stdin:{contents:code+'\n'+read('qa/qa10.js'),resolveDir:process.cwd()},bundle:true,target:'chrome95',outfile:join(dir,'public','spiel.js')});
const {server}=await import(pathToFileURL(join(dir,'server.mjs')).href);
const app=server(':memory:');
app.listen(8181,'127.0.0.1',()=>console.log('http://127.0.0.1:8181 öffnen und V13 Prüfen antippen.'));
process.once('SIGINT',()=>app.close());
