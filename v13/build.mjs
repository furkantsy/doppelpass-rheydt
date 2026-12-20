import {build} from "esbuild";
import {readFileSync} from "node:fs";
const files=JSON.parse(readFileSync('files.json','utf8'));
const contents=files.map(n=>readFileSync('game-src/'+n,'utf8')).join('\n');
await build({stdin:{contents,resolveDir:process.cwd(),loader:'js'},bundle:true,target:'chrome95',minify:true,outfile:'public/spiel.js'});
await build({entryPoints:['rooms.ts'],bundle:true,format:'esm',outfile:'rooms.mjs'});
