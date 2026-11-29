(() => {
 const D=window.KRILL_DATA||{}, players=D.players||[], days=D.tournamentDays||[];
 const $=id=>document.getElementById(id);
 const fmt=n=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:1});
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const crewNotes={Jon:"A formidable historical average, with a taste for the spectacular swing.",Ben:"Strong historical form and a high ceiling.",Ant:"A dangerous blend of scoring range and deep-cut potential.",James:"A measured campaigner with a strong historical floor.",Sammy:"The largest historical sample in the crew.",Ali:"A steady historical record with plenty still to prove.",Neil:"The smallest historical sample; treat the early numbers with caution."};
 $("crew-grid").innerHTML=players.map((p,i)=>'<article class="crew-card"><span class="crew-index">CREW MEMBER 0'+(i+1)+'</span><h3>'+esc(p.name)+'</h3><div class="crew-stats"><div class="crew-stat"><small>Historical average</small><b>'+fmt(p.average)+'</b></div><div class="crew-stat"><small>Historical best</small><b>'+fmt(p.best)+'</b></div><div class="crew-stat"><small>Games recorded</small><b>'+fmt(p.games)+'</b></div><div class="crew-stat"><small>Historical median</small><b>'+fmt(p.median)+'</b></div></div><p class="profile-note">'+crewNotes[p.name]+'</p></article>').join("");
 const probCard=(title,label,desc,key)=>'<article class="forecast-card"><p class="forecast-label">'+label+'</p><h3>'+title+'</h3><p>'+desc+'</p><div class="prob-list">'+[...players].sort((a,b)=>b[key]-a[key]).map(p=>'<div class="prob-row"><span>'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+p[key]+'%"></div></div><span class="prob-value">'+p[key].toFixed(1)+'%</span></div>').join("")+'</div></article>';
 $("forecast-grid").innerHTML=probCard("THE LONG GAME","PRE-TOURNAMENT · HISTORICAL MODEL","The preserved historical model: longer-run average performance and variability, with uncertainty widened for smaller samples. These are pre-tournament win probabilities, not live odds.","longGame")+probCard("THE STARTING FORM","PRE-TOURNAMENT · RECENT FORM","The preserved pre-tournament recent-form view, based on the last five historical submissions (four for Neil). It is not the live December Hot Streak.","startingForm")+
 '<article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · ROLLING FIVE</p><h3>THE HOT STREAK</h3><p>Each player's latest five December games, updated as results arrive. This is a form guide, not the championship forecast.</p><div id="hot-streak-content" class="forecast-empty">No December games yet. This panel will update as tournament scores arrive.</div></article>'+
 '<article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · CHAMPIONSHIP OUTLOOK</p><h3>THE FINAL TIDE</h3><p>Estimated chance of finishing as cumulative-points champion, based on points already banked and simulated scores over the remaining days.</p><div class="forecast-empty">The live forecast opens after the first verified tournament results are recorded and the simulation assumptions are documented.</div></article>';
 $("awards-grid").innerHTML=(D.awards||[]).map(a=>'<article class="award-card"><h3>'+esc(a.title)+'</h3><p>'+esc(a.description)+'</p><div class="award-winner">'+(a.winner?'Current holder: '+esc(a.winner):'Awaiting December results')+'</div></article>').join("");
 $("krillion-list").innerHTML=(D.krillionClub||[]).map(k=>'<span>'+esc(k.name)+' · Puzzle #'+esc(k.puzzle)+(k.date?' · '+esc(k.date):' · date unconfirmed')+'</span>').join("")||"No verified achievements recorded yet.";
 if(days.length){
   const latest=days[days.length-1], totals={};
   players.forEach(p=>totals[p.name]=0);
   days.forEach(day=>(day.scores||[]).forEach(s=>totals[s.name]=(totals[s.name]||0)+Number(s.total||0)));
   const sorted=players.map(p=>({name:p.name,total:totals[p.name]||0,average:days.length?(totals[p.name]||0)/days.length:0,best:Math.max(0,...days.flatMap(d=>(d.scores||[]).filter(s=>s.name===p.name).map(s=>s.total||0)))})).sort((a,b)=>b.total-a.total);
   $("leaderboard-body").innerHTML=sorted.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+esc(p.name)+'</strong></td><td>'+fmt(p.total)+'</td><td>'+fmt(p.average)+'</td><td>'+days.length+'</td><td>'+fmt(p.best)+'</td></tr>').join("");
   document.querySelector(".status-strip")?.remove();
   drawCumulative(days,players); drawDaily(latest,players); drawHotStreak(days,players);
 }
 function drawCumulative(ds,ps){
   const W=760,H=220,L=42,R=12,T=12,B=28,colors=["#d2b779","#86aaa3","#c27d65","#9a9bc0","#d0d0c0","#7c9ab5","#c18baf"];
   let sums=ps.map(p=>({name:p.name,vals:[0]}));
   ds.forEach(d=>ps.forEach((p,i)=>{const s=(d.scores||[]).find(x=>x.name===p.name);sums[i].vals.push(sums[i].vals.at(-1)+Number(s?.total||0));}));
   const max=Math.max(100,...sums.flatMap(s=>s.vals)),x=i=>L+i*(W-L-R)/(ds.length),y=v=>H-B-v/max*(H-T-B);
   const grid=[0,.25,.5,.75,1].map(q=>'<line x1="'+L+'" y1="'+y(max*q)+'" x2="'+(W-R)+'" y2="'+y(max*q)+'" stroke="rgba(238,231,215,.12)"/><text x="'+(L-8)+'" y="'+(y(max*q)+3)+'" text-anchor="end">'+Math.round(max*q)+'</text>').join("");
   const lines=sums.map((s,i)=>'<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="'+s.vals.map((v,j)=>x(j)+','+y(v)).join(" ")+'"/>').join("");
   $("cumulative-chart").innerHTML='<svg class="chart-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Cumulative tournament points by competitor">'+grid+lines+'<text x="'+L+'" y="'+(H-5)+'">START</text><text x="'+(W-R)+'" y="'+(H-5)+'" text-anchor="end">DAY '+ds.length+'</text></svg><div class="chart-legend">'+sums.map((s,i)=>'<span><i class="legend-dot" style="background:'+colors[i]+'"></i>'+esc(s.name)+'</span>').join("")+'</div>';
 }
 function drawDaily(day,ps){
   const scores=ps.map(p=>({name:p.name,value:Number((day.scores||[]).find(s=>s.name===p.name)?.total||0)}));
   $("daily-chart").innerHTML='<div class="prob-list">'+scores.map(s=>'<div class="prob-row"><span>'+esc(s.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+Math.min(100,s.value/5)+'%"></div></div><span class="prob-value">'+fmt(s.value)+'</span></div>').join("")+'</div>';
 }
 function drawHotStreak(ds,ps){
   const recent=ds.slice(-5);
   if(!recent.length)return;
   const rows=ps.map(p=>({name:p.name,values:recent.map(d=>Number((d.scores||[]).find(s=>s.name===p.name)?.total||0)).filter(v=>v>0)})).map(p=>({...p,avg:p.values.length?p.values.reduce((a,b)=>a+b,0)/p.values.length:0})).sort((a,b)=>b.avg-a.avg);
   $("hot-streak-content").innerHTML='<div class="prob-list">'+rows.map(p=>'<div class="prob-row"><span>'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+Math.min(100,p.avg/5)+'%"></div></div><span class="prob-value">'+(p.values.length?fmt(p.avg):"—")+'</span></div>').join("")+'</div><p class="chart-note">Average across '+recent.length+' most recent tournament day(s); full five-game form unlocks after five rounds.</p>';
 }
 const vault=D.answerVault||[];
 if(vault.length){
   const container=document.querySelector("#vault .vault-empty");
   if(container)container.outerHTML='<div class="answer-vault-list">'+vault.map(q=>'<article class="archive-question"><p class="eyebrow">PUZZLE #'+esc(q.puzzle)+' · '+esc(q.date||"DATE UNCONFIRMED")+'</p><h3>'+esc(q.question)+'</h3><div class="table-wrap"><table><thead><tr><th>Competitor</th><th>Personal best answer</th><th>Points</th></tr></thead><tbody>'+(q.personalBests||[]).map(a=>'<tr><td>'+esc(a.name)+'</td><td>'+esc(a.answer)+'</td><td>'+fmt(a.points)+'</td></tr>').join("")+'</tbody></table></div></article>').join("")+'</div>';
 }
})();