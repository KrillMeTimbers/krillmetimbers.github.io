(() => {
 const d=window.KRILL_TOPIC_DATA,s=window.KRILL_DATA||{},root=document.getElementById("crew-topic-performance");if(!d||!root)return;
 const names=["Jon","Ben","Ant","Sammy","Ali","James","Neil"],topics=d.topics,colours=s.playerColours||{},cats=d.mixCats,catColours={"Deep Cut":"#C45B12","Squid":"#C66BC4","Schooler":"#55A8DB","Plankton":"#A9A1D8","No Answer":"#78838C","One in a Krillion":"#E7C34D"};let players=[],topic=8;
 const $=id=>document.getElementById(id),fmt=n=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:2}),pct=n=>(100*Number(n)).toFixed(1)+"%",esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const overall=p=>{let a=d.players[p],n=a.reduce((v,r)=>v+r[0],0),pts=a.reduce((v,r)=>v+r[1],0);return{responses:n,points:pts,average:pts/n}},teamOverall=()=>({responses:d.records,points:d.totalPoints,average:d.totalPoints/d.records}),values=p=>d.players[p].map(x=>x[2]);
 const mixFor=(p,i)=>p?d.mix[p][i]:d.teamMix[i],mixAll=p=>p?d.mix[p].reduce((a,r)=>r.map((v,j)=>v+a[j]),[0,0,0,0,0,0,0]):d.teamMix.reduce((a,r)=>r.map((v,j)=>v+a[j]),[0,0,0,0,0,0,0]);
 const topicExtremes=p=>{const rows=p?d.players[p]:d.team,ranked=rows.map((r,i)=>({name:topics[i],average:r[2]})).sort((a,b)=>b.average-a.average);return{strong:ranked[0],weak:ranked[ranked.length-1]}};
 function highlight(){root.querySelectorAll("[data-series]").forEach(g=>{const selected=players.includes(g.dataset.series),dimmed=players.length>0&&!selected;g.classList.toggle("is-selected",selected);g.classList.toggle("is-dimmed",dimmed)});root.querySelectorAll("[data-player]").forEach(b=>{const selected=players.includes(b.dataset.player);b.setAttribute("aria-pressed",String(selected));b.disabled=players.length>=2&&!selected});const all=$("topic-player-controls").querySelector("[data-all]");all.setAttribute("aria-pressed",String(!players.length));const status=$("topic-player-controls").querySelector("[data-selection-status]");if(status)status.textContent=players.length===0?"No players selected · choose up to two":players.length===1?players[0]+" selected · choose one more player, or click again to clear":"Two players selected · click a selected name to remove it";}
 function chart(){const mobile=window.matchMedia("(max-width:600px)").matches,W=mobile?760:860,H=mobile?720:620,cx=W/2,cy=mobile?360:300,R=mobile?250:220,N=topics.length,MAX=80,axisFont=mobile?16:11,gridFont=mobile?13:10,pt=(i,v)=>{let a=-Math.PI/2+i*2*Math.PI/N,r=R*v/MAX;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]};let x='<svg class="topic-radar-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Player and topic spider chart using '+d.records+' historical player-question records, with an 80-point radial scale">';[20,40,60,80].forEach(v=>{x+='<polygon class="topic-grid-ring" points="'+Array.from({length:N},(_,i)=>pt(i,v).join(",")).join(" ")+'"/><text class="topic-grid-label" style="font-size:'+gridFont+'px" x="'+(cx+7)+'" y="'+(cy-R*v/MAX+4)+'">'+v+'</text>'});for(let i=0;i<N;i++){
let [ax,ay]=pt(i,MAX),[lx,ly]=pt(i,95),anchor=lx<cx-20?"end":lx>cx+20?"start":"middle";
let labelLines=mobile?[["Food & Drink"],["Geography &","Places"],["Culture, Arts &","Entertainment"],["Sport &","Recreation"],["Technology &","Everyday Life"],["Science & Nature"],["History &","Politics"],["Language &","Literature"]][i]:[topics[i]];
let lineStart=ly-((labelLines.length-1)*9);
x+=`<line class="topic-axis-line" x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}"/><text class="topic-axis-label" style="font-size:${mobile?17:axisFont}px" data-axis="${i}" role="button" tabindex="0" text-anchor="${anchor}" x="${lx}" y="${lineStart}">${labelLines.map((line,j)=>`<tspan x="${lx}" dy="${j===0?0:18}">${esc(line)}</tspan>`).join("")}</text>`
}names.forEach(n=>{let vs=values(n),colour=colours[n]||"#9AAFC4",pts=vs.map((v,i)=>pt(i,v).join(",")).join(" ");x+='<g data-series="'+n+'" class="topic-radar-series"><polygon points="'+pts+'" fill="'+colour+'" fill-opacity=".07" stroke="'+colour+'" stroke-width="3"/>'+vs.map((v,i)=>{let [a,b]=pt(i,v);return'<circle cx="'+a+'" cy="'+b+'" r="4.5" fill="'+colour+'" stroke="#10212b" stroke-width="1.5"/>'}).join("")+'</g>'});$("topic-radar-chart").innerHTML=x+"</svg>";$("topic-radar-chart").querySelectorAll("[data-axis]").forEach(el=>{let choose=()=>{topic=+el.dataset.axis;details();controls()};el.addEventListener("click",choose);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}})});highlight()}
 function controls(){
 const el=$("topic-axis-controls");
 if(!el.dataset.bound){
  el.innerHTML=topics.map((t,i)=>'<button type="button" data-topic="'+i+'" aria-pressed="false">'+esc(t)+'</button>').join("")+'<button type="button" data-topic="8" aria-pressed="false">ALL TOPICS</button>';
  el.addEventListener("click",e=>{
   const b=e.target.closest("button[data-topic]");
   if(!b||!el.contains(b))return;
   e.preventDefault();
   const next=Number(b.dataset.topic);
   if(!Number.isInteger(next)||next<0||next>8)return;
   topic=next;
   el.querySelectorAll("button[data-topic]").forEach(button=>button.setAttribute("aria-pressed",String(Number(button.dataset.topic)===topic)));
   details();
  });
  el.dataset.bound="true";
 }
 el.querySelectorAll("button[data-topic]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.topic)===topic)));
 }
 function bars(m){let n=m[6]||0;return cats.map((c,i)=>{let v=m[i]||0;return'<div class="topic-category-row"><span>'+esc(c)+'</span><div class="topic-category-track"><i style="width:'+(n?v/n*100:0)+'%;background:'+catColours[c]+'"></i></div><b>'+v+'</b><small>'+(n?pct(v/n):"—")+'</small></div>'}).join("")}
 function detailBase(p,idx){let all=idx===8,row=all?null:d.players[p][idx],base=all?overall(p):{responses:row[0],points:row[1],average:row[2]},m=all?mixAll(p):mixFor(p,idx),game=overall(p);return{base,m,avgGame:game.points/(game.responses/7)}}
 function playerCard(p,idx){let q=detailBase(p,idx),ext=topicExtremes(p),colour=colours[p]||"#9AAFC4";return'<section class="topic-compare-card"><h4 style="color:'+colour+'"><i style="background:'+colour+'"></i>'+esc(p)+'</h4><div class="topic-compare-metrics"><div><small>Average points / answer</small><strong>'+fmt(q.base.average)+'</strong></div><div><small>Average score / game</small><strong>'+fmt(q.avgGame)+'</strong></div></div><div class="topic-compare-extremes"><div class="player-best-topic"><small>Strongest topic</small><strong>'+esc(ext.strong.name)+'</strong><b>'+fmt(ext.strong.average)+' pts / answer</b></div><div class="player-weak-topic"><small>Weakest topic</small><strong>'+esc(ext.weak.name)+'</strong><b>'+fmt(ext.weak.average)+' pts / answer</b></div></div><div class="topic-compare-count">Total Questions on Record: '+fmt(q.base.responses)+'</div><div class="topic-category-list">'+bars(q.m)+'</div></section>'}
 function details(){let all=topic===8,crew=!players.length,label=all?"ALL TOPICS":topics[topic],identity=players.length?players.map(p=>'<span style="color:'+(colours[p]||"#9AAFC4")+'">'+esc(p)+'</span>').join(' <span class="comparison-join">+</span> '):"CREW AVERAGE",playerTitle='<span class="topic-title-identity">'+identity+'</span><span class="topic-title-topic">'+esc(label)+'</span>';
 if(players.length===2){
  const pair=players;
  const playerStats=pair.map(name=>{
   const record=d.overall?.[name]||[0,0,0],answers=Number(record[0])||0,points=Number(record[1])||0;
   return{name,answers,points,avgAnswer:answers?points/answers:0,games:answers/7,avgGame:answers?points/(answers/7):0,mix:mixAll(name)};
  });
  const rounds=(s.tournamentDays||[]).map(day=>{
   const a=(day.scores||[]).find(row=>row.name===pair[0]);
   const b=(day.scores||[]).find(row=>row.name===pair[1]);
   const complete=row=>row&&Array.isArray(row.answers)&&row.answers.length===7&&row.answers.every(answer=>Number.isFinite(Number(answer.points))&&Number.isFinite(Number(answer.questionNumber)));
   if(!complete(a)||!complete(b)||!Number.isFinite(Number(a.total))||!Number.isFinite(Number(b.total)))return null;
   return{puzzle:day.puzzle,date:day.date,a,b};
  }).filter(Boolean).sort((a,b)=>Number(a.puzzle)-Number(b.puzzle));
  let gameWins=[0,0],gameDraws=0;
  rounds.forEach(round=>{const av=Number(round.a.total),bv=Number(round.b.total);if(av>bv)gameWins[0]++;else if(bv>av)gameWins[1]++;else gameDraws++});
  let questionWins=[0,0],questionDraws=0,questionCount=0;
  rounds.forEach(round=>{
   const aMap=new Map(round.a.answers.map(answer=>[Number(answer.questionNumber),Number(answer.points)]));
   const bMap=new Map(round.b.answers.map(answer=>[Number(answer.questionNumber),Number(answer.points)]));
   [...aMap.keys()].filter(number=>bMap.has(number)).forEach(number=>{
    const av=aMap.get(number),bv=bMap.get(number);questionCount++;
    if(av>bv)questionWins[0]++;else if(bv>av)questionWins[1]++;else questionDraws++;
   });
  });
  const categoryNames=d.mixCats||["Deep Cut","Squid","Schooler","Plankton","No Answer","One in a Krillion"];
  const maxShare=Math.max(1,...playerStats.flatMap(player=>categoryNames.map((_,i)=>player.mix[i]/Math.max(1,player.mix[6])*100)));
  const categoryRows=categoryNames.map((category,i)=>{
   const a=playerStats[0],b=playerStats[1],ac=Number(a.mix[i])||0,bc=Number(b.mix[i])||0;
   const ap=a.mix[6]?ac/a.mix[6]*100:0,bp=b.mix[6]?bc/b.mix[6]*100:0;
   return'<div class="h2h-category-row"><div class="h2h-category-name">'+esc(category)+'</div><div class="h2h-category-player"><div class="h2h-category-track"><i style="width:'+(ap/maxShare*100)+'%;background:'+(colours[a.name]||"#9AAFC4")+'"></i></div><strong>'+ac+' <small>'+pct(ap)+'</small></strong></div><div class="h2h-category-player"><div class="h2h-category-track"><i style="width:'+(bp/maxShare*100)+'%;background:'+(colours[b.name]||"#9AAFC4")+'"></i></div><strong>'+bc+' <small>'+pct(bp)+'</small></strong></div></div>';
  }).join("");
  const colourA=colours[pair[0]]||"#9AAFC4",colourB=colours[pair[1]]||"#9AAFC4";
  const statCard=(player,label,value)=>'<div class="h2h-stat"><small>'+label+'</small><strong style="color:'+(colours[player.name]||"#9AAFC4")+'">'+fmt(value)+'</strong><span>'+fmt(player.answers)+' answers in source snapshot</span></div>';
  const gameLabel=rounds.length+' comparable '+(rounds.length===1?'game':'games');
  const questionLabel=questionCount+' comparable '+(questionCount===1?'question':'questions');
  const resultBlock=(title,wins,draws,sample)=>'<section class="h2h-result"><div class="h2h-section-heading"><strong>'+title+'</strong><small>'+sample+'</small></div><div class="h2h-result-score"><strong style="color:'+colourA+'">'+wins[0]+'</strong><span>–</span><strong style="color:'+colourB+'">'+wins[1]+'</strong></div><div class="h2h-result-labels"><span>'+esc(pair[0])+'</span><span>'+esc(pair[1])+'</span></div>'+(draws?'<p>'+draws+' tied '+(draws===1?'result':'results')+'</p>':'')+'</section>';
  const estimateNote='<p class="h2h-data-note">Averages and category mix use the combined historical and tournament record. Game and question results use matched December rounds with complete answer-score records.</p>'+(pair.includes("Neil")?'<p class="h2h-data-note">Neil’s authorised Puzzle #143 estimate is included in his aggregate averages and category mix, but excluded from game and question comparisons because a complete answer-score record is unavailable.</p>':"");
  $("topic-detail-panel").innerHTML='<div class="h2h-panel"><p class="eyebrow">ALL-RECORD AVERAGES · MATCHED DECEMBER ROUNDS</p><h3 class="topic-detail-title">HEAD TO HEAD</h3><div class="h2h-player-headings"><strong style="color:'+colourA+'">'+esc(pair[0])+'</strong><strong style="color:'+colourB+'">'+esc(pair[1])+'</strong></div><div class="h2h-average-grid">'+statCard(playerStats[0],"AVERAGE POINTS / ANSWER",playerStats[0].avgAnswer)+statCard(playerStats[1],"AVERAGE POINTS / ANSWER",playerStats[1].avgAnswer)+statCard(playerStats[0],"AVERAGE POINTS / GAME",playerStats[0].avgGame)+statCard(playerStats[1],"AVERAGE POINTS / GAME",playerStats[1].avgGame)+'</div><div class="h2h-contests">'+resultBlock("GAME HEAD TO HEAD",gameWins,gameDraws,gameLabel)+resultBlock("QUESTION HEAD TO HEAD",questionWins,questionDraws,questionLabel)+'</div><section class="h2h-category-section"><div class="h2h-section-heading"><strong>ANSWER CATEGORY BREAKDOWN</strong><small>Count · share of each player’s answers</small></div><div class="h2h-category-legend"><span style="color:'+colourA+'">● '+esc(pair[0])+'</span><span style="color:'+colourB+'">● '+esc(pair[1])+'</span></div>'+categoryRows+'</section>'+estimateNote+'</div>';
  return;
 }
 let p=players[0]||null,row=p?(all?null:d.players[p][topic]):(all?null:d.team[topic]),base=p?(all?overall(p):{responses:row[0],points:row[1],average:row[2]}):(all?teamOverall():{responses:row[0],points:row[1],average:row[2]}),m=p?(all?mixAll(p):mixFor(p,topic)):(all?mixAll(null):mixFor(null,topic)),ext=all?topicExtremes(p):null;
 const gameStats=p?overall(p):teamOverall(),games=p?gameStats.responses/7:d.playerGames,avgGame=gameStats.points/games;
 const stat=(name,value,cls="")=>'<div'+(cls?' class="'+cls+'"':'')+'><small>'+name+'</small><strong>'+value+'</strong></div>';
 const topicStat=(name,item,cls)=>'<div class="topic-highlight '+cls+'"><small>'+name+'</small><strong><span>'+esc(item.name)+'</span><b>'+fmt(item.average)+' pts / answer</b></strong></div>';
 let stats;
 if(all){stats=stat("Average points / answer",fmt(base.average))+stat("Average score / game",fmt(avgGame));if(ext)stats+=topicStat("Strongest Topic",ext.strong,"topic-strongest")+topicStat("Weakest Topic",ext.weak,"topic-weakest")}
 else if(!p){let ranked=d.team.map((r,i)=>({name:topics[i],average:r[2]})).sort((a,b)=>b.average-a.average),rank=ranked.findIndex(x=>x.name===topics[topic])+1;stats=stat("Average points / answer",fmt(base.average))+stat("Crew topic rank",rank+" of "+topics.length)}
 else stats=stat("Average points / answer",fmt(base.average))+stat("Average score / game",fmt(avgGame));
 $("topic-detail-panel").innerHTML='<p class="eyebrow">SELECTED PERFORMANCE · '+fmt(d.records)+'-RECORD DATASET</p><h3 class="topic-detail-title">'+playerTitle+'</h3><div class="topic-detail-stats">'+stats+'</div><div class="topic-category-heading"><span>ANSWER CATEGORY BREAKDOWN</span><small>n='+fmt(m[6])+'</small></div><div class="topic-category-list">'+bars(m)+'</div><p class="topic-record-count">Total Questions on Record: '+fmt(base.responses)+'</p>'}
 function setup(){$("topic-player-controls").innerHTML=''+names.map(n=>'<button type="button" data-player="'+n+'" aria-pressed="false"><i style="background:'+(colours[n]||"#9AAFC4")+'"></i>'+n+'</button>').join("")+'<button type="button" data-all aria-pressed="true">ALL CREW</button><span class="topic-selection-status" data-selection-status aria-live="polite">No players selected · choose up to two</span>';$("topic-player-controls").querySelectorAll("[data-player]").forEach(b=>b.addEventListener("click",()=>{let n=b.dataset.player;if(players.includes(n))players=players.filter(x=>x!==n);else if(players.length<2)players.push(n);highlight();details();b.blur()}));$("topic-player-controls").querySelector("[data-all]").addEventListener("click",()=>{players=[];highlight();details()});chart();controls();details()}
 const tab=document.querySelector("[data-crew-topic-tab]");if(tab)tab.addEventListener("click",()=>{document.querySelectorAll("[data-crew-tab],[data-crew-topic-tab]").forEach(b=>{let on=b===tab;b.classList.toggle("is-active",on);b.setAttribute("aria-selected",String(on))});document.querySelectorAll(".crew-tab-panel").forEach(p=>{let on=p.id==="crew-topic-panel";p.hidden=!on;p.classList.toggle("is-active",on)})});setup();
})();