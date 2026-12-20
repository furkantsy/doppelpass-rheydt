// Only the room service sees the current door. Never return the raw state to the other player.
type State = Record<string,any>
const distance=(a:any,b:any)=>a&&b?Math.hypot(a.x-b.x,a.z-b.z):Infinity;
export function publicView(self:State,b:State|null,now:number) {
 if(!b)return null;
 if(!b.v10)return b;
 const {reserved11,door,pcm,measured,nearCar,bid,starters,...out}=b;
 const shared=self.scene===b.scene&&self.round===b.round&&b.scene!=='private';
 const d=shared?distance(self.p,b.p):Infinity;
 const radio=self.channel>0&&self.channel===b.channel;
 out.hear10=!!(self.mic&&b.mic&&now-measured<1100&&(radio||!self.channel&&!b.channel&&d<22));
 if(out.hear10&&pcm){
   out.pcm=pcm;out.gain=radio?1:Math.min(1,(22-d)/16)
 }
 delete out.channel;
 if(out.offer?.kind==='raid'&&(!self.door||self.door.id!==out.offer.at||b.scene!=='street'||b.ride!=null||!(distance(b.p,self.door)<=2.7)))delete out.offer;
 if(b.scene==='street'&&self.scene==='street'&&distance(self.p,nearCar)<94)out.nearCar=nearCar;
 if(!shared||b.scene==='street'&&!(d<94)){
  for(const key of ['p','patrol','walkers','road','van','ride','seat','release','ram','hits'])delete out[key]
 }
 return out;
}
