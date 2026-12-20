// V13 · Gemeinsame Haken: Jede neue Datei hängt sich hier ein, statt ältere Dateien umzubauen.
if(!(save.time11>1))save.time11=8*60;
const hooks13={tick:[],act:[],hud:[],day:[],hour:[],enter:[],road:[],boot:[]};
const on13=(k,f)=>(hooks13[k]??=[]).push(f);
function run13(k,...a){for(let f of hooks13[k]||[]){try{let r=f(...a);if(r!==undefined&&r!==null&&r!==false)return r}catch(e){console.warn('V13',k,e)}}}
function ensure13(){let s=save;s.inbox13??=[];s.stats13??={};s.found13??=[];s.npc13??={};s.rep13??=0;s.record13??=[];s.outfit13??=0;s.carInfo13??={};s.invest13??=[];s.furn13??=[];s.seenAt13??={};s.career13??={xp:0,done:{}};s.contract13??={wage:40,bonus:0,club:s.club||0};s.tactic13??={form:0,press:1};s.bank13??={acc:0,loan:0};s.fit13??={str:0,stam:0};s.box13??={w:0,l:0,streak:0,title:false};s.biz13??={};s.weatherAuto13??=true;if(s.license13===undefined)s.license13=!!(s.garage11?.length||s.motor11)}
function tick13(dt){ensure13();
 let before=save.time11;
 if(mode==='road'&&!inside)P.gy=P.drive?0:Math.max(ground13(P.x,P.z),ringGround13(P.x,P.z));else P.gy=0;
 run13('tick',dt);
 let after=before+dt;
 if(Math.floor(before/60)!==Math.floor(after/60))run13('hour',Math.floor(after/60)%24);
 if(Math.floor(before/1440)!==Math.floor(after/1440))run13('day',1+Math.floor(after/1440));
}
// Kontextaktion "Umfeld": zuerst neue Orte und Personen, danach alles Bisherige
function act13(){return run13('act')}
function hud13(L){run13('hud',L)}
const clock13=()=>{let m=save.time11%1440;return {h:Math.floor(m/60),m:Math.floor(m%60),day:1+Math.floor(save.time11/1440)}};
const hhmm13=()=>{let c=clock13();return String(c.h).padStart(2,'0')+':'+String(c.m).padStart(2,'0')};
const euro13=n=>Math.round(n).toLocaleString('de-DE')+' €';
function pay13(n,why){if(save.money<n){msg('Dir fehlen '+euro13(n-save.money)+(why?' · '+why:''));return false}save.money-=n;(save.ledger13??=[]).push([save.time11|0,-n,why||'']);save.ledger13=save.ledger13.slice(-60);persist();return true}
function earn13(n,why,xp=0){n=Math.round(n);save.money+=n;save.xp+=xp;(save.ledger13??=[]).push([save.time11|0,n,why||'']);save.ledger13=save.ledger13.slice(-60);persist();return n}
// Orte der neuen Systeme auf freie Gehwegflächen schieben (nicht in Häuser, nicht auf die Fahrbahn)
function freeSpot13(p,r=.45){
 if(!streetBlocked(p.x,p.z,r)&&!onLane(p.x,p.z,.3)&&!inBuilding13(p.x,p.z,.4))return;
 for(let i=1;i<=40;i++)for(let j=0;j<16;j++){let x=p.x+Math.cos(j*PI/8)*i*.5,z=p.z+Math.sin(j*PI/8)*i*.5;
  if(!streetBlocked(x,z,r)&&!onLane(x,z,.3)&&!inBuilding13(x,z,.4)){p.x=x;p.z=z;return}}
}
