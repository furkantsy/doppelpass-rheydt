// The server forwards only short encrypted frames. Private keys never leave this browser.
let micModule10,voice10;
const encode10=u=>btoa(String.fromCharCode(...new Uint8Array(u))),decode10=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function quiet10(){
 const v=voice10;voice10=null;if(!v)return;
 v.source?.disconnect();v.encoder?.disconnect();v.output?.disconnect();
 for(let track of v.stream?.getTracks()||[])track.stop()
}
function radio10(){
 if(!inHub())return;
 let v=voice10;
 handset('<h3>Funk</h3><div class="list8"><article>RAUM '+net.code+'<strong>'+(v?.enabled?(v.channel?'Kanal 0'+v.channel:'Umgebung'):'Mikrofon aus')+'</strong>In der Nähe hörst du Stimmen bis 22 m. Auf demselben Funkkanal hört ihr euch überall im Raum. Beide müssen das Mikrofon aktivieren.</article>'+
 btn('Umgebung'+(v?.enabled&&!v.channel?' ✓':''),()=>enable10(0))+
 [1,2,3].map(i=>btn('Funk · 0'+i+(v?.channel===i?' ✓':''),()=>enable10(i))).join('')+
 btn('Mikrofon aus',()=>{quiet10();close();msg('Mikrofon aus')})+'</div>'+btn('Zurück',phone,'return8'),phone)
}
async function enable10(channel){
 let n=net;
 if(voice10?.enabled){voice10.channel=channel;voice10.frames=[];voice10.heard=0;close();msg(channel?'Funk 0'+channel:'Umgebung aktiv');return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!ac?.audioWorklet||!crypto.subtle)return msg('Mikrofon braucht HTTPS und einen aktuellen Browser');
 quiet10();let v=voice10={channel,frames:[],seq:0,last:0,next:0};
 try{
  let stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
  if(voice10!==v||net!==n||document.hidden){stream.getTracks().forEach(x=>x.stop());return}
  v.stream=stream;await ac.resume();
  v.pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
  v.pub=encode10(await crypto.subtle.exportKey('raw',v.pair.publicKey));
  await (micModule10??=ac.audioWorklet.addModule('/voice.js?v=10'));
  if(voice10!==v||n!==net)return;
  v.output=ac.createGain();v.output.connect(ac.destination);
  v.source=ac.createMediaStreamSource(stream);v.encoder=new AudioWorkletNode(ac,'speech10');
  v.source.connect(v.encoder);v.encoder.connect(ac.destination);
  v.encoder.port.onmessage=async e=>{
   if(voice10!==v||!v.key||!v.heard||Date.now()-v.heard>1300)return;
   let key=v.key,iv=crypto.getRandomValues(new Uint8Array(12)),id=++v.seq,band=v.channel;
   try{let data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,e.data);
   if(key===v.key&&band===v.channel){v.frames.push([id,encode10(iv),encode10(data)]);v.frames.sort((a,b)=>a[0]-b[0]);v.frames=v.frames.slice(-8)}}catch{}
  };
  stream.getAudioTracks()[0].onended=()=>{if(v===voice10)quiet10()};
  v.enabled=true;close();msg(channel?'Funk 0'+channel+' · Mikrofon an':'Umgebung · Mikrofon an')
 }catch(e){if(v===voice10){quiet10();msg(e.name==='NotAllowedError'?'Mikrofon gesperrt · Browserfreigabe prüfen':'Mikrofon nicht verfügbar')}}
}
function sendVoice10(a){
 let v=voice10;if(!v?.enabled)return;
 a.channel=v.channel;a.mic=v.pub;if(v.frames.length)a.pcm=v.frames
}
async function listen10(b){
 let v=voice10;if(!v?.enabled)return;
 if(!b.mic){v.frames=[];v.heard=0;return}
 v.heard=b.hear10?Date.now():0;if(!v.heard)v.frames=[];
 try{
  if(v.peer!==b.mic){
   v.peer=b.mic;v.key=null;v.frames=[];v.last=0;v.next=0;
   let key=await crypto.subtle.importKey('raw',decode10(b.mic),{name:'ECDH',namedCurve:'P-256'},false,[]);
   let shared=await crypto.subtle.deriveKey({name:'ECDH',public:key},v.pair.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   if(v.peer!==b.mic)return;v.key=shared
  }
  if(!v.key||!b.pcm||v.reading||!v.heard)return;
  v.reading=true;
  try{
   for(let [i,nonce,data] of b.pcm.slice(v.last?-8:-3)){
    if(i<=v.last||v!==voice10)continue;v.last=i;
    let u=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode10(nonce)},v.key,decode10(data)));
    if(u.length!==720||v.next>ac.currentTime+.48)continue;
    let buf=ac.createBuffer(1,720,12000),f=buf.getChannelData(0);
    for(let j=0;j<u.length;j++){let x=u[j]-128;f[j]=Math.sign(x)*Math.expm1(Math.abs(x)*Math.log(256)/127)/255}
    let src=ac.createBufferSource();src.buffer=buf;src.connect(v.output);
    v.output.gain.value=clamp(b.gain,0,1);if(v.next<ac.currentTime)v.next=ac.currentTime+.105;
    src.start(v.next);v.next+=.06
   }
  }finally{v.reading=false}
 }catch{if(v.peer===b.mic&&!v.key)v.peer=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet10()});
addEventListener('pagehide',quiet10)
