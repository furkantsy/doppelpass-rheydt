// Low-latency mono downsampling, 60 ms blocks with logarithmic companding.
class Speech extends AudioWorkletProcessor{
 constructor(){super();this.chunk=new Uint8Array(720);this.i=this.phase=this.sum=this.n=0}
 process(inputs){
  const audio=inputs[0]?.[0];if(!audio)return true;
  for(let x of audio){
   this.sum+=x;this.n++;this.phase+=12000;
   if(this.phase<sampleRate)continue;
   this.phase-=sampleRate;
   const v=Math.max(-1,Math.min(1,this.sum/this.n));this.n=this.sum=0;
   this.chunk[this.i++]=128+Math.round(Math.sign(v)*127*Math.log1p(255*Math.abs(v))/Math.log(256));
   if(this.i===720){this.port.postMessage(this.chunk);this.i=0}
  }
  return true
 }
}
registerProcessor('speech10',Speech)
