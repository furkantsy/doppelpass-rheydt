// V13 · Fußball: Nachspielzeit (in foot.js), Stehendes Tackling als sichere Alternative zur Grätsche,
// Vertrag mit Gehalt pro Spieltag, Taktik (Formation, Pressing) mit Einfluss auf die Stärke, Verletzungen.
save.contract13??={wage:40,bonus:0,club:save.club||0};save.tactic13??={form:0,press:1};
const forms13=['2-2 Ausgewogen','1-2-1 Raute','3-1 Offensiv'],press13=['Tief stehen','Mittelfeldpressing','Gegenpressing'];
function wageFor13(){let a=saison();return [40,120,300,650][a.level]+Math.round(Math.max(0,strength()-70)*4)}
function tacticBonus13(){ensure13();let tc=save.tactic13;return [0,1,2][tc.form]*(tc.press===2?1:.5)+(tc.press===2?1.5:tc.press===0?-1:0)}
// Stehendes Tackling: kurze Reichweite, seltener Foul, dafür geringere Erfolgschance
function standTackle13(){
 if(round.drill||round.set||owner<5||!players[selected])return;
 let me=players[selected],o=players[owner];if(!o||delta(me,o)>1.7){me.stumble=.25;return msg('Zu weit weg',600)}
 let skill=(ability9?.()[3]||60),chance=.38+(skill-60)/120-(o.slide>0?.2:0);
 if(Math.random()<chance){possess(selected,.3);msg('Ball erobert',700)}
 else if(Math.random()<.14){foul9(me,o)}else{me.stumble=.45;msg('Gegner tankt sich durch',700)}
}
// Gehalt kommt mit jeder Abrechnung eines Ligaspiels, Verletzung nach Live-Spielen möglich
on13('cost',add=>{});
function careerApp13(){
 let c=save.contract13,a=saison(),tc=save.tactic13;
 handset('<h3>Karriere</h3><div class="list8"><article>'+clubNames[save.club||0]+' · '+divisions[a.level]+'<strong>'+euro13(c.wage)+' / Spieltag</strong>Marktwert-Gehalt jetzt '+euro13(wageFor13())+(save.injury13f&&save.time11<save.injury13f?'<br>Verletzt bis Tag '+(1+Math.floor(save.injury13f/1440)):'')+'</article>'
  +btn('<span>Gehalt neu verhandeln</span><b>›</b>',()=>{let w=wageFor13();if(w<=c.wage)return msg('Der Verein sieht keinen Grund · Mehr Stärke oder Aufstieg');if(t<(c.next13||0))return msg('Gerade erst verhandelt');c.next13=t+600;if(Math.random()<.65){c.wage=w;persist();msg('Neuer Vertrag · '+euro13(w)+' pro Spieltag')}else msg('Abgelehnt · Versuch es nach dem nächsten Spiel');careerApp13()})
  +btn('<span>Formation · '+forms13[tc.form]+'</span><b>›</b>',()=>{tc.form=(tc.form+1)%3;persist();careerApp13()})
  +btn('<span>Pressing · '+press13[tc.press]+'</span><b>›</b>',()=>{tc.press=(tc.press+1)%3;persist();careerApp13()})
  +'<article>Taktik wirkt auf simulierte Spiele und die Ausdauer deiner Mitspieler. Gegenpressing kostet mehr Kraft.</article>'+btn('<span>Liga & Tabelle</span><b>›</b>',leagueUI)+'</div>'+btn('Zurück',phone13,'return8'),phone13)
}
apps13.push(['Karriere','M12 3l3 6 6 .9-4.5 4.3 1 6.3L12 17l-5.5 3.5 1-6.3L3 9.9 9 9z',careerApp13]);
on13('tick',dt=>{if(mode==='field'&&round&&!round.drill&&save.tactic13.press===2)for(let i=0;i<4;i++)if(players[i])players[i].stamina=Math.max(.2,(players[i].stamina??1)-dt*.0015)});
// Neue Orte auf begehbare Flächen setzen, sobald die Stadt steht
on13('boot',()=>{for(let p of [school13,depot13,garageSpot13,lot13.abschlepp,lot13.polizei,wholesale13])freeSpot13(p)});
