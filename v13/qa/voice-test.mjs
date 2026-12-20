import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
// Exercise the worklet with generated sound, without accessing a person's microphone.
const stub=()=>{};
let worklet,block;
runInNewContext(readFileSync('public/voice.js','utf8'),{sampleRate:48000,AudioWorkletProcessor:class{port={postMessage:s=>block=s.slice()}},registerProcessor:(name,C)=>worklet=new C});
worklet.process([[Float32Array.from({length:2880},(_,i)=>.5*Math.sin(i*2*Math.PI*440/48000))]]);
assert.equal(block.length,720);
function client(){
 let api={};let context={api,crypto,btoa,atob,Uint8Array,addEventListener:stub,document:{addEventListener:stub},net:{},window:{isSecureContext:true},navigator:{mediaDevices:{getUserMedia:async()=>({getAudioTracks:()=>[{}],getTracks:()=>[]})}},AudioWorkletNode:class{port={};connect(){}disconnect(){}},close:stub,msg:stub,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),ac:{currentTime:1,resume:stub,audioWorklet:{addModule:async()=>{}},createGain:()=>({gain:{},connect:stub,disconnect:stub}),createMediaStreamSource:()=>({connect:stub,disconnect:stub}),createBuffer:()=>({getChannelData:()=>api.samples=new Float32Array(720)}),createBufferSource:()=>({connect:stub,start:stub})}};
 runInNewContext(readFileSync('game-src/funk.js','utf8')+'\nObject.assign(api,{enable10,quiet10,listen10,sendVoice10,capture:x=>voice10.encoder.port.onmessage({data:x})})',context);return api
}
let a=client(),b=client(),at={hear10:true},bt={hear10:true};
await Promise.all([a.enable10(0),b.enable10(0)]);a.sendVoice10(at);b.sendVoice10(bt);
await Promise.all([a.listen10(bt),b.listen10(at)]);await a.capture(block);a.sendVoice10(at);
assert(at.pcm?.length);await b.listen10({...at,gain:1});assert(Math.max(...b.samples)>.45);
await a.listen10({...bt,hear10:false});await a.capture(block);
let quiet={};a.sendVoice10(quiet);assert(!quiet.pcm);
a.quiet10();b.quiet10();console.log('OK · Testton mit 440 Hz, Sprachübertragung, Wiedergabepuffer und Stummschaltung')
