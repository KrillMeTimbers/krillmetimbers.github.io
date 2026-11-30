(() => {
 const D=window.KRILL_DATA||{}, players=D.players||[], days=D.tournamentDays||[];
 const $=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:1});
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const crewNotes={Jon:"A formidable historical average, with a taste for the spectacular swing.",Ben:"Strong historical form and a high ceiling.",Ant:"A dangerous blend of scoring range and deep-cut potential.",James:"A measured campaigner with a strong historical floor.",Sammy:"The largest historical sample in the crew.",Ali:"A steady historical record with plenty still to prove.",Neil:"The smallest historical sample; treat the early numbers with caution."};
 const profileEpithets={Jon:"THE REIGNING FAVOURITE",Ben:"THE DARK HORSE",Ant:"THE WILDCARD",James:"THE CONSISTENT CHALLENGER",Sammy:"THE ENDURANCE SPECIALIST",Ali:"THE QUIET OPERATOR",Neil:"THE MYSTERY ENTRANT"};
 const profileNotes={
  Jon:"The reigning favourite: top historical average and the group’s best score at 495. The 95.6-point standard deviation says the ceiling is spectacular — and so, occasionally, is the floor. Game #133’s 180-point collapse came with a dead phone battery and, by his own account, a septic brain. The man to beat, provided he keeps the ship upright.",
  Ben:"The dark horse: second-highest historical average and a 376-point average across his latest five recorded games (#133–137). A committed Deep Cut hunter who knows his niches — though the Apex Legends answer that earned a Plankton proves that clever can occasionally become too clever. His full answer-level record now includes all 119 logged answers through #137.",
  Ant:"The wildcard: third on historical average, with the firepower to trouble anyone and a confirmed One in a Krillion already in the log. Also the man who, when asked for an insect or arachnid, somehow failed to name himself. A high ceiling, a lively route to it, and never a dull dispatch.",
  James:"The consistent challenger: the lowest scoring variation among the established contenders (SD 52.9) and a remarkably low 2.0% No Answer rate. His danger is the pursuit of perfection — he has admitted that hunting for the ideal answer can cost him points. Sometimes the first good answer is the right answer, James.",
  Sammy:"The endurance specialist, with the largest historical sample (18 games), a 460-point best and the group’s highest Deep Cut rate at 18.3%. The ability is not in doubt; the question is whether it turns up every morning. His #126 post-mortem — “The game didn’t shaft me” — remains a useful starting point for the comeback story.",
  Ali:"The quiet operator: 339.3 across 14 games, with a 363-point average across his latest five recorded games (#133–137). His 2.0% No Answer rate is among the lowest in the group, and a steady hand can be a serious weapon over 31 days. Not always the loudest name in the forecast, but an awkward rival to shake off.",
  Neil:"The mystery entrant: just five recorded games, so the 321.3 average and 12.5 standard deviation come with a very large asterisk. There are hints of a Deep Cut instinct, but the sample is too small to call his level. Could be the quietest threat aboard — or the hardest to price.",
 };
 if($("dispatch-content")){
  if(D.finalNovemberDispatch){
   const r=D.finalNovemberDispatch;
   $("dispatch-content").innerHTML='<div class="dispatch-daily"><p class="eyebrow">THE CAPTAIN’S DAILY DISPATCH · PUZZLE #'+fmt(r.puzzle)+' · '+esc(r.date)+'</p><h3>THE FINAL NOVEMBER BROADSIDE</h3><section><h4>1. THE PODIUM</h4><ol class="dispatch-podium-list">'+r.podium.map(p=>'<li><strong>'+esc(p.name)+'</strong> — <span>'+fmt(p.score)+' pts</span></li>').join("")+'</ol></section><section><h4>2. THE ANSWER OF THE DAY</h4><p><strong>'+esc(r.answerOfDay.name)+' — “'+esc(r.answerOfDay.answer)+'”</strong> earned '+fmt(r.answerOfDay.points)+' points. A proper Deep Cut to finish the month. <a class="dispatch-link" href="vault.html#game-138">Read the full Puzzle #138 answer record ↗</a></p></section><section><h4>3. THE BLOOPER REEL</h4><p>Ant’s “'+esc(r.blooper.answer)+'” for a part of a musical instrument scored '+fmt(r.blooper.points)+'. The instrument department has requested a second opinion.</p></section><section><h4>4. THE ONE IN A KRILLION</h4><p>The clearest miss today was <strong>Saint Lucia</strong> for question 1: “Name a country ending in -ia”.</p></section><section><h4>THE CHAMPIONSHIP</h4><p>The final pre-tournament round has reshuffled the Starting Form forecast. James has surged from 14% yesterday to 38% today, moving into first place. Jon has climbed from 9% to 29%, now second. Ben, yesterday’s favourite at 34%, has slipped to 16%; Ant has moved from 22% to 5%. The latest five-game form now points to James and Jon as the early pace-setters heading into December. Explore the <a class="dispatch-link" href="forecast.html#forecast-grid">Starting Form forecast ↗</a> and the <a class="dispatch-link" href="crew.html#historical-crew-panel">final historical record ↗</a>.</p></section><p class="dispatch-signoff">November’s log is sealed. Tomorrow, the proper contest begins. Keep your powder dry. Krill me timbers.</p></div>';
  }else if(!days.length){
   const lg=[...players].sort((x,y)=>y.longGame-x.longGame),sf=[...players].sort((x,y)=>y.startingForm-x.startingForm);
   const pct=p=>Math.round(Number(p.longGame))+"%",formPct=p=>Math.round(Number(p.startingForm))+"%";
   $("dispatch-content").innerHTML='<div class="dispatch-preseason"><p class="eyebrow">PRE-SEASON DISPATCH</p><h3>THE SHIP IS READY</h3><ul class="dispatch-bullets"><li><strong>THE FAVOURITE:</strong> '+esc(lg[0].name)+' leads the Long Game forecast on '+pct(lg[0])+', with '+esc(lg[1].name)+' ('+pct(lg[1])+') and '+esc(lg[2].name)+' ('+pct(lg[2])+') snapping at his heels. A healthy lead, perhaps — but hardly a safe passage.</li><li><strong>MOST RECENT FORM:</strong> Based on each player’s most recent five games, '+esc(sf[0].name)+' tops Starting Form on '+formPct(sf[0])+', with '+esc(sf[1].name)+' ('+formPct(sf[1])+') and '+esc(sf[2].name)+' ('+formPct(sf[2])+') among the other leading contenders. <a class="dispatch-link" href="forecast.html">Explore all four forecast views ↗</a> and see whose fortunes are rising with the tide.</li><li><strong>THE CREW:</strong> Want to see who is looking sharp? <a class="dispatch-link" href="crew.html">Check out the crew’s current form ↗</a> and historical profiles. The November logbook shuts tomorrow; after that, the December championship takes over.</li></ul><p class="dispatch-signoff">Seven sailors. One crown. Keep your powder dry. Krill me timbers.</p></div>';
  }
 }
if($("historical-positioning")){
  const historicalMetrics=[
   {key:"average",label:"Historical average",high:true,format:v=>fmt(v)},
   {key:"total",label:"Historical total",high:true,format:v=>fmt(v)},
   {key:"best",label:"Best score",high:true,format:v=>fmt(v)},
   {key:"median",label:"Median score",high:true,format:v=>fmt(v)},
   {key:"worst",label:"Lowest score",high:false,format:v=>fmt(v)},
   {key:"sd",label:"Standard deviation",high:false,format:v=>fmt(v)},
   {key:"answerMean",label:"Points per answer",high:true,format:v=>fmt(v)},
   {key:"noAnswerRate",label:"No Answer rate",high:false,format:v=>fmt(v)+"%"},
   {key:"deepCutRate",label:"Deep Cut rate",high:true,format:v=>fmt(v)+"%"},
   {key:"longGame",label:"Long Game probability",high:true,format:v=>fmt(v)+"%"},
   {key:"startingForm",label:"Starting Form probability",high:true,format:v=>fmt(v)+"%"}
  ];
  const recentMetrics=[
   {key:"lastFiveTotal",label:"Last-five total points",high:true,format:v=>fmt(v)},
   {key:"lastFive",label:"Last-five average",high:true,format:v=>fmt(v)},
   {key:"lastFiveBest",label:"Best score (last five)",high:true,format:v=>fmt(v)},
   {key:"lastFiveMedian",label:"Median score (last five)",high:true,format:v=>fmt(v)},
   {key:"lastFiveWorst",label:"Lowest score (last five)",high:false,format:v=>fmt(v)},
   {key:"lastFiveSD",label:"Standard deviation (last five)",high:false,format:v=>fmt(v)},
   {key:"lastFiveAnswerMean",label:"Points per answer (last five)",high:true,format:v=>fmt(v)},
   {key:"lastFiveNoAnswerRate",label:"No Answer rate (last five)",high:false,format:v=>fmt(v)+"%"},
   {key:"lastFiveDeepCutRate",label:"Deep Cut rate (last five)",high:true,format:v=>fmt(v)+"%"},
  ];
  const panel=$("historical-positioning");
  panel.innerHTML='<div class="history-controls"><label for="history-window">DATA WINDOW</label><select id="history-window" class="history-select"><option value="all">All pre-tournament history</option><option value="recent">Last five games · pre-tournament form</option></select><label for="history-metric">RANK BY</label><select id="history-metric" class="history-select"></select></div><div id="history-ranking-table"></div><p class="method-note" id="history-method-note"></p>';
  const metricSelect=$("history-metric"),windowSelect=$("history-window");
  const drawHistory=()=>{
   const recent=windowSelect.value==="recent";
   const options=recent?recentMetrics:historicalMetrics;
   const prior=metricSelect.value;
   metricSelect.innerHTML=options.map(m=>'<option value="'+m.key+'">'+m.label+'</option>').join("");
   if(options.some(m=>m.key===prior))metricSelect.value=prior;
   const metric=options.find(m=>m.key===metricSelect.value)||options[0];
   const ranked=[...players].sort((x,y)=>metric.high?y[metric.key]-x[metric.key]:x[metric.key]-y[metric.key]);
   const maxValue=Math.max(...ranked.map(x=>Number(x[metric.key])||0),1);
   $("history-ranking-table").innerHTML='<div class="crew-history-bars" role="list" aria-label="'+esc(metric.label)+' by crew member">'+ranked.map((x,i)=>{const colour=D.playerColours?.[x.name]||"#9AAFC4",value=Number(x[metric.key])||0,width=Math.max(0,Math.min(100,value/maxValue*100));return '<div class="crew-history-bar-row" role="listitem"><div class="crew-history-bar-meta"><span class="crew-history-rank">'+(i+1)+'</span><strong style="color:'+colour+'">'+esc(x.name)+'</strong><b>'+metric.format(value)+'</b></div><div class="crew-history-track" role="img" aria-label="'+esc(x.name)+': '+metric.format(value)+'"><span style="width:'+width+'%;background:'+colour+'"></span></div></div>';}).join("")+'</div>';
   $("history-method-note").textContent=recent
    ?"Pre-tournament form uses each player’s latest five games through puzzle #138. The measures below are calculated from those five games only."
    :"All historical pre-tournament results through puzzle #138. Rankings update when you choose a different measure. Lower is better for Lowest Score, Standard Deviation and No Answer Rate.";
  };
  windowSelect.addEventListener("change",drawHistory);
  metricSelect.addEventListener("change",drawHistory);
  drawHistory();
 }
 if($("historical-group")&&D.historicalGroup){
  const pts={deepCut:85,squid:60,schooler:30,plankton:10,noAnswer:0},total=Number(D.historicalGroup.answers||0);
  const cats=Object.entries(D.historicalGroup.categories).map(([name,count])=>({name,count,pct:total?count/total*100:0,points:pts[name]??-1})).concat([{name:"oneInAKrillion",count:Number(D.historicalGroup.oneInAKrillion||0),pct:0,points:100}]).sort((x,y)=>y.points-x.points);
  $("historical-group").innerHTML='<article class="chart-panel"><p class="eyebrow">THE FLEET IN NUMBERS · PRE-TOURNAMENT</p><h2>HISTORICAL ANSWER MIX</h2><p class="method-note">'+fmt(total)+' standard-category answer slots across the reconciled historical sample through puzzle #138. One in a Krillion is a separate 100-point achievement and is not included in the standard-category percentages.</p><div class="category-mix">'+cats.map(x=>'<div class="category-mix-row"><span>'+esc(({deepCut:"Deep Cut",squid:"Squid",schooler:"Schooler",plankton:"Plankton",noAnswer:"No Answer",oneInAKrillion:"One in a Krillion"})[x.name])+' · '+x.points+' pts</span><div class="prob-track"><div class="prob-fill" style="width:'+(x.name==="oneInAKrillion"?(x.count?100/total:0).toFixed(2):x.pct.toFixed(2))+'%"></div></div><b>'+(x.name==="oneInAKrillion"?fmt(x.count)+" recorded":fmt(x.count)+" · "+x.pct.toFixed(1)+"%")+'</b></div>').join("")+'</div></article>';
 }
 if($("crew-grid"))$("crew-grid").innerHTML=players.map((p,i)=>'<article class="crew-card"><span class="crew-index">CREW MEMBER 0'+(i+1)+' · PRE-TOURNAMENT</span><h3 style="color:'+(D.playerColours?.[p.name]||"var(--cream)")+'">'+esc(p.name)+'</h3><p class="profile-epithet">'+profileEpithets[p.name]+'</p><div class="crew-stats"><div class="crew-stat"><small>Historical average</small><b>'+fmt(p.average)+'</b></div><div class="crew-stat"><small>Historical total</small><b>'+fmt(p.total)+'</b></div><div class="crew-stat"><small>Games recorded</small><b>'+fmt(p.games)+'</b></div><div class="crew-stat"><small>Best game</small><b>'+fmt(p.best)+'</b></div></div><div class="profile-detail-grid"><div class="profile-detail"><small>Median</small><b>'+fmt(p.median)+'</b></div><div class="profile-detail"><small>Lowest</small><b>'+fmt(p.worst)+'</b></div><div class="profile-detail"><small>Std. deviation</small><b>'+fmt(p.sd)+'</b></div><div class="profile-detail"><small>Points / answer</small><b>'+fmt(p.answerMean)+'</b></div><div class="profile-detail"><small>No Answer</small><b>'+fmt(p.noAnswerRate)+'%</b></div><div class="profile-detail"><small>Deep Cut</small><b>'+fmt(p.deepCutRate)+'%</b></div><div class="profile-detail"><small>Answers logged</small><b>'+fmt(p.answers)+'</b></div><div class="profile-detail"><small><a href="forecast.html#starting-form">'+(p.lastFiveAsOf?'Last-five avg. (to #'+p.lastFiveAsOf+')':'Last-five avg.')+' ↗</a></small><b>'+fmt(p.lastFive)+'</b></div><div class="profile-detail"><small><a href="forecast.html#long-game">Long Game ↗</a></small><b>'+fmt(p.longGame)+'%</b></div><div class="profile-detail"><small><a href="forecast.html#starting-form">Starting Form ↗</a></small><b>'+fmt(p.startingForm)+'%</b></div></div><ul class="profile-context">'+profileNotes[p.name].split(". ").map((bit,i,arr)=>"<li>"+esc(bit+(i<arr.length-1?".":""))+"</li>").join("")+'</ul></article>').join("");

 // Historical / live tournament crew tabs.
 document.querySelectorAll("[data-crew-tab]").forEach(button=>{
  button.addEventListener("click",()=>{
   const tab=button.dataset.crewTab;
   document.querySelectorAll("[data-crew-tab]").forEach(b=>{const active=b===button;b.classList.toggle("is-active",active);b.setAttribute("aria-selected",String(active));});
   document.querySelectorAll(".crew-tab-panel").forEach(panel=>{const active=panel.id===(tab==="historical"?"historical-crew-panel":"tournament-crew-panel");panel.hidden=!active;panel.classList.toggle("is-active",active);});
  });
 });
 function renderTournamentCrew(){
  const target=$("tournament-crew-grid");if(!target)return;
  const metrics=[
   {key:"total",label:"Cumulative points",high:true},{key:"average",label:"Average per game",high:true},
   {key:"best",label:"Highest game",high:true},{key:"worst",label:"Lowest game",high:false},
   {key:"median",label:"Median game",high:true},{key:"sd",label:"Score consistency (SD)",high:false},
   {key:"answerMean",label:"Points per answer",high:true},{key:"deepCuts",label:"Deep Cuts",high:true},
   {key:"squids",label:"Squids",high:true},{key:"noAnswers",label:"No Answers",high:false},
   {key:"lastFive",label:"Latest five-game average",high:true}
  ];
  const rows=players.map((player,index)=>{
   const games=days.map(day=>{
    const score=(day.scores||[]).find(s=>s.name===player.name);
    return score?{day,score,total:Number(score.total??score.points??0)}:null;
   }).filter(Boolean);
   const totals=games.map(g=>g.total),total=totals.reduce((s,v)=>s+v,0),average=games.length?total/games.length:0;
   const sorted=totals.slice().sort((a,b)=>a-b),median=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):0;
   const sd=totals.length>1?Math.sqrt(totals.reduce((s,v)=>s+(v-average)**2,0)/(totals.length-1)):0;
   const best=games.length?games.reduce((a,b)=>b.total>a.total?b:a):null;
   const worst=games.length?games.reduce((a,b)=>b.total<a.total?b:a):null;
   const allAnswers=games.flatMap(g=>(g.score.answers||[]).map(a=>({...a,puzzle:g.day.puzzle??g.day.day,question:a.question||a.prompt||"",answer:a.answer||a.text||a.response||"",points:Number(a.points??a.score??0)})));
   const answerMean=allAnswers.length?allAnswers.reduce((s,a)=>s+a.points,0)/allAnswers.length:0;
   const unique=allAnswers.filter(a=>a.question.trim()).map(answer=>{
    const peerScores=days.filter(day=>String(day.puzzle??day.day)===String(answer.puzzle)).flatMap(day=>(day.scores||[]).filter(s=>s.name!==player.name).flatMap(s=>(s.answers||[]).filter(a=>String(a.question||a.prompt||"").trim().toLowerCase()===String(answer.question).trim().toLowerCase()).map(a=>Number(a.points??a.score??0))));
    return {...answer,margin:peerScores.length?answer.points-Math.max(...peerScores):null};
   }).filter(a=>a.margin!==null).sort((a,b)=>b.margin-a.margin)[0];
   const countAnswers=(kind,points)=>allAnswers.filter(a=>String(a.category||"").toLowerCase().replace(/[^a-z]/g,"")===kind||a.points===points).length;
   const deepCuts=countAnswers("deepcut",85),squids=countAnswers("squid",60),noAnswers=countAnswers("noanswer",0);
   const recent=totals.slice(-5),lastFive=recent.length?recent.reduce((s,v)=>s+v,0)/recent.length:0;
   const linkGame=g=>g?'<a href="vault.html#game-'+encodeURIComponent(g.day.puzzle??g.day.day)+'">Game #'+esc(g.day.puzzle??g.day.day)+' · '+fmt(g.total)+' pts ↗</a>':'—';
   const uniqueLink=unique?'<a href="vault.html#game-'+encodeURIComponent(unique.puzzle)+'">Game #'+esc(unique.puzzle)+' · '+fmt(unique.points)+' pts, '+(unique.margin>0?"+":"")+fmt(unique.margin)+' vs next-best ↗</a>':'Not enough matched answer records yet';
   const metricsHtml='<div class="profile-detail-grid"><div class="profile-detail"><small>Highest game</small><b>'+linkGame(best)+'</b></div><div class="profile-detail"><small>Lowest game</small><b>'+linkGame(worst)+'</b></div><div class="profile-detail"><small>Most unique answer</small><b>'+uniqueLink+'</b></div><div class="profile-detail"><small>Median game</small><b>'+fmt(median)+'</b></div><div class="profile-detail"><small>Score SD</small><b>'+fmt(sd)+'</b></div><div class="profile-detail"><small>Points / answer</small><b>'+fmt(answerMean)+'</b></div><div class="profile-detail"><small>Deep Cuts</small><b>'+deepCuts+'</b></div><div class="profile-detail"><small>Squids</small><b>'+squids+'</b></div><div class="profile-detail"><small>No Answers</small><b>'+noAnswers+'</b></div><div class="profile-detail"><small>Latest five avg.</small><b>'+fmt(lastFive)+'</b></div></div>';
   return {name:player.name,index,total,average,best:best?best.total:0,worst:worst?worst.total:0,median,sd,answerMean,deepCuts,squids,noAnswers,lastFive,games:games.length,answers:allAnswers.length,html:'<article class="crew-card tournament-crew-card"><span class="crew-index">CREW MEMBER 0'+(index+1)+' · DECEMBER CAMPAIGN</span><h3 style="color:'+(D.playerColours?.[player.name]||"var(--cream)")+'">'+esc(player.name)+'</h3><div class="crew-stats"><div class="crew-stat"><small>Tournament total</small><b>'+fmt(total)+'</b></div><div class="crew-stat"><small>Average / game</small><b>'+fmt(average)+'</b></div><div class="crew-stat"><small>Games recorded</small><b>'+games.length+'</b></div><div class="crew-stat"><small>Answers logged</small><b>'+allAnswers.length+'</b></div></div>'+metricsHtml+'<p class="profile-context">“Most unique answer” means the largest points lead over the best recorded answer to the same question from another competitor. It appears when comparable answer records exist.</p></article>'};
  });
  if(!days.length){
   target.innerHTML='<div class="crew-tab-empty"><h3>THE DECEMBER LOG IS NOT OPEN</h3><p>Tournament profiles and rankings will populate as daily scores and answers are entered from 1 December.</p><a href="standings.html">View the championship standings →</a></div>';
   if($("tournament-positioning"))$("tournament-positioning").innerHTML='<p class="eyebrow">THE DECEMBER ORDER</p><h2>TOURNAMENT RANKING</h2><p class="method-note">The ranking selector will activate after the first December results are recorded.</p>';
   return;
  }
  target.innerHTML=rows.map(r=>r.html).join("");
  const control=$("tournament-ranking-control"),table=$("tournament-ranking-table");
  if(control&&table){
   control.innerHTML='<label for="tournament-rank-by">RANK BY</label><select id="tournament-rank-by" class="history-select">'+metrics.map(m=>'<option value="'+m.key+'">'+m.label+'</option>').join("")+'</select>';
   const draw=key=>{const m=metrics.find(x=>x.key===key)||metrics[0],ranked=rows.slice().sort((a,b)=>m.high?b[key]-a[key]:a[key]-b[key]);const maxValue=Math.max(...ranked.map(r=>Number(r[key])||0),1);table.innerHTML='<div class="crew-history-bars" role="list" aria-label="'+esc(m.label)+' by crew member">'+ranked.map((r,i)=>{const colour=D.playerColours?.[r.name]||"#9AAFC4",value=Number(r[key])||0,width=Math.max(0,Math.min(100,value/maxValue*100));return '<div class="crew-history-bar-row" role="listitem"><div class="crew-history-bar-meta"><span class="crew-history-rank">'+(i+1)+'</span><strong style="color:'+colour+'">'+esc(r.name)+'</strong><b>'+fmt(value)+'</b></div><div class="crew-history-track" role="img" aria-label="'+esc(r.name)+': '+fmt(value)+'"><span style="width:'+width+'%;background:'+colour+'"></span></div></div>';}).join("")+'</div>';};
   draw("total");control.querySelector("select").addEventListener("change",e=>draw(e.target.value));
  }
 }
 renderTournamentCrew();
 const probCard=(title,label,desc,key)=>'<article class="forecast-card" id="'+(key==="longGame"?"long-game":"starting-form")+'"><p class="forecast-label">'+label+'</p><h3>'+title+'</h3><p>'+desc+'</p><div class="prob-list">'+[...players].sort((a,b)=>b[key]-a[key]).map(p=>'<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+p[key]+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+p[key].toFixed(1)+'%</span></div>').join("")+'</div></article>';
 if($("forecast-grid")) $("forecast-grid").innerHTML=probCard("THE LONG GAME","PRE-TOURNAMENT · HISTORICAL MODEL","The preserved historical model: longer-run average performance and variability, with uncertainty widened for smaller samples. These are pre-tournament win probabilities.","longGame")+probCard("THE STARTING FORM","PRE-TOURNAMENT · SAME MODEL, LAST FIVE SUBMISSIONS","The Long Game calculation, with the input window reduced to each player’s latest five recorded submissions (four for Neil). This is the pre-tournament snapshot; it freezes before the December campaign.","startingForm")+'<article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · ROLLING FIVE</p><h3>THE HOT STREAK</h3><p>Each player&#39;s latest five December games. A form guide, not the championship forecast.</p><div id="hot-streak-content" class="forecast-empty">No December games yet. This panel will update as scores arrive.</div></article><article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · CHAMPIONSHIP OUTLOOK</p><h3>THE FINAL TIDE</h3><p>Estimated chance of finishing as cumulative-points champion, based on points banked and simulated scores over the remaining days.</p><div class="forecast-empty">The live forecast opens after verified tournament results are recorded and the simulation method is documented.</div></article>';
 if($("awards-grid")) renderAwards();
 function renderAwards(){
  const days=D.tournamentDays||[], names=players.map(p=>p.name), defs=[
   {title:"The Cumulative Champion",description:"Highest cumulative points across the 31 championship days.",metric:"total",unit:"points"},
   {title:"Captain Consistent",description:"Highest average daily score, counting only recorded days and any unanimously approved average-score replacements.",metric:"average",unit:"average points"},
   {title:"The Deep Sea Specialist",description:"Most Deep Cut answers across the tournament.",metric:"deepCuts",unit:"Deep Cuts"},
   {title:"The Ghost Ship",description:"Most No Answer results across the tournament.",metric:"noAnswers",unit:"No Answers"},
   {title:"The Squid Lord",description:"Most Squid answers across the tournament.",metric:"squids",unit:"Squid answers"},
   {title:"Biggest Bellyflopper",description:"Largest spread between a player&#39;s highest and lowest counted daily score.",metric:"range",unit:"point range"}
  ];
  const rows=names.map(name=>{
   const entries=days.map(day=>{
    const s=(day.scores||[]).find(x=>x.name===name);
    return {total:Number(s?.total??s?.points??0),deepCuts:Number(s?.deepCuts??s?.counts?.deepCuts??0),noAnswers:Number(s?.noAnswers??s?.counts?.noAnswers??0),squids:Number(s?.squids??s?.counts?.squids??0)};
   });
   const total=entries.reduce((sum,e)=>sum+e.total,0), count=days.length;
   return {name,total,average:count?total/count:0,deepCuts:entries.reduce((s,e)=>s+e.deepCuts,0),noAnswers:entries.reduce((s,e)=>s+e.noAnswers,0),squids:entries.reduce((s,e)=>s+e.squids,0),range:count?Math.max(...entries.map(e=>e.total))-Math.min(...entries.map(e=>e.total)):0,count};
  });
  const cards=defs.map(def=>{
   const eligible=rows.filter(r=>r.count>0).sort((a,b)=>b[def.metric]-a[def.metric]);
   const best=eligible[0], tied=best?eligible.filter(r=>r[def.metric]===best[def.metric]):[];
   const holder=tied.length>1?"Tied: "+tied.map(r=>r.name).join(" & "):best?best.name:"Awaiting results";
   const val=best?fmt(best[def.metric])+" "+def.unit:"";
   const runners=eligible.slice(tied.length,tied.length+2).map(r=>r.name+" · "+fmt(r[def.metric])).join("  /  ");
   const recorded=best?best.count+" recorded day"+(best.count===1?"":"s"):"No tournament results yet";
   return '<article class="award-card"><p class="eyebrow">LIVE TITLE</p><h3>'+esc(def.title)+'</h3><p>'+esc(def.description)+'</p><div class="award-winner">'+esc(holder)+'</div><p class="award-metric">'+esc(val||recorded)+'</p>'+(runners?'<p class="award-runners">Next: '+esc(runners)+'</p>':'')+'<small class="award-status">'+esc(recorded)+'</small></article>';
  });
  $("awards-grid").innerHTML=cards.join("");
 }
 if($("krillion-list")) $("krillion-list").innerHTML=(D.krillionClub||[]).map(k=>'<span>'+esc(k.name)+' · Game #'+esc(k.puzzle)+'</span>').join("")||"No verified achievements recorded yet.";
 // The official championship leaderboard contains tournament results only.
 if($("leaderboard-body")){
  if(days.length){
   const rows=players.map(p=>{const total=days.reduce((sum,day)=>sum+Number((day.scores||[]).find(s=>s.name===p.name)?.total||0),0);return {name:p.name,total,average:total/days.length};}).sort((x,y)=>y.total-x.total);
   $("leaderboard-body").innerHTML=rows.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</strong></td><td>'+fmt(p.total)+'</td><td>'+fmt(p.average)+'</td></tr>').join("");
   const status=$("standings-status"),foot=$("standings-footnote");
   if(status)status.innerHTML='<i></i> LIVE DECEMBER CHAMPIONSHIP · '+days.length+' RECORDED DAY'+(days.length===1?'':'S')+' OF 31';
   if(foot)foot.textContent='Only December tournament results count here. Historical November scores and player profiles are kept separately on <a href="crew.html#historical-crew-panel">The Crew</a>.';
   drawCumulative(days,players);drawDaily(days[days.length-1],players);drawHot(days,players);
  }else{
   $("leaderboard-body").innerHTML='<tr><td colspan="4" class="empty-cell">The championship table is not open yet. Historical November scores are kept in the pre-tournament records and do not count towards the December crown.</td></tr>';
   const foot=$("standings-footnote");
   if(foot)foot.textContent='The official leaderboard will begin with the first December result. No November historical points are included in this table.';
  }
 }
 if(days.length&&$("forecast-grid"))drawHot(days,players);
 function drawHistoricalBars(id,label,items){
  const target=$(id);if(!target)return;
  const max=Math.max(...items.map(x=>x.value));
  target.innerHTML='<div class="historical-bars" role="img" aria-label="'+esc(label)+'">'+items.map(x=>'<div class="historical-bar-row"><span>'+esc(x.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+((x.value/max)*100)+'%"></div></div><b>'+fmt(x.value)+'</b></div>').join("")+'</div><p class="method-note">'+esc(label)+' · pre-tournament historical data</p>';
 }
 function drawCumulative(ds,ps){const W=760,H=220,L=42,R=12,T=12,B=28,colors=["#d2b779","#86aaa3","#c27d65","#9a9bc0","#d0d0c0","#7c9ab5","#c18baf"];let sums=ps.map(p=>({name:p.name,vals:[0]}));ds.forEach(d=>ps.forEach((p,i)=>{const s=(d.scores||[]).find(x=>x.name===p.name);sums[i].vals.push(sums[i].vals.at(-1)+Number(s?.total||0));}));const max=Math.max(100,...sums.flatMap(s=>s.vals)),x=i=>L+i*(W-L-R)/(ds.length),y=v=>H-B-v/max*(H-T-B);const grid=[0,.25,.5,.75,1].map(q=>'<line x1="'+L+'" y1="'+y(max*q)+'" x2="'+(W-R)+'" y2="'+y(max*q)+'" stroke="rgba(238,231,215,.12)"/><text x="'+(L-8)+'" y="'+(y(max*q)+3)+'" text-anchor="end">'+Math.round(max*q)+'</text>').join("");const lines=sums.map((s,i)=>'<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2.5" stroke-linejoin="round" points="'+s.vals.map((v,j)=>x(j)+','+y(v)).join(" ")+'"/>').join("");$("cumulative-chart").innerHTML='<svg class="chart-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Cumulative tournament points">'+grid+lines+'<text x="'+L+'" y="'+(H-5)+'">START</text><text x="'+(W-R)+'" y="'+(H-5)+'" text-anchor="end">DAY '+ds.length+'</text></svg><div class="chart-legend">'+sums.map((s,i)=>'<span><i class="legend-dot" style="background:'+colors[i]+'"></i>'+esc(s.name)+'</span>').join("")+'</div>';}
 function drawDaily(day,ps){$("daily-chart").innerHTML='<div class="prob-list">'+ps.map(p=>{const v=Number((day.scores||[]).find(s=>s.name===p.name)?.total||0);return '<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+Math.min(100,v/5)+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+fmt(v)+'</span></div>';}).join("")+'</div>';}
 function drawHot(ds,ps){const target=$("hot-streak-content");if(!target)return;const rows=ps.map(p=>{const recent=ds.map(day=>({day,score:(day.scores||[]).find(s=>s.name===p.name)})).filter(x=>x.score).slice(-5);const values=recent.map(x=>Number(x.score.total??x.score.points??0));const avg=values.length?values.reduce((a,b)=>a+b,0)/values.length:0;return {name:p.name,avg,count:values.length};});target.innerHTML='<div class="prob-list">'+rows.sort((a,b)=>b.avg-a.avg).map(p=>'<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+Math.min(100,p.avg/5)+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+(p.count?fmt(p.avg):"—")+(p.count?" ("+p.count+"/5)":"")+'</span></div>').join("")+'</div><p class="method-note">Average of each player’s latest five recorded tournament games (including recorded zero scores). The window rolls forward after each result.</p>';}
 const vault=D.answerVault||[];
 if(vault.length){
  const box=document.querySelector(".vault-empty");
  if(box){
   const categoryEmoji={ "One in a Krillion":"🌟","Deep Cut":"🏮","Squid":"🦑","Schooler":"🐟","Plankton":"🫧","No Answer":"⬛" };
   const shortQuestions={1:"Country ending in -ia",2:"Bone or joint",3:"Laundry product",4:"Pet supply",5:"Cosmetic procedure",6:"Musical-instrument part",7:"Weather forecast"};
   const ordered=[...vault].sort((x,y)=>Number(y.puzzle)-Number(x.puzzle));
   const latest=ordered[0];
   const roundHtml=q=>{
    const curveLeft=55,curveRight=845,curveBase=205,curvePeak=58,curveMean=300,curveSigma=122;
    const scoreX=value=>curveLeft+(Math.max(0,Math.min(700,Number(value)||0))/700)*(curveRight-curveLeft);
    const curveY=value=>curveBase-Math.exp(-0.5*Math.pow((value-curveMean)/curveSigma,2))*(curveBase-curvePeak);
    const curvePath=Array.from({length:141},(_,i)=>{const value=i*5;return (i===0?"M":"L")+scoreX(value).toFixed(1)+" "+curveY(value).toFixed(1);}).join(" ");
    const curveArea=curvePath+" L "+curveRight+" "+curveBase+" L "+curveLeft+" "+curveBase+" Z";
    const scoreMarkers=q.scores.map(x=>{const value=Number(x.total)||0,colour=D.playerColours?.[x.name]||"#9AAFC4",xPos=scoreX(value),yPos=curveY(value);return '<g><line x1="'+xPos.toFixed(1)+'" y1="'+yPos.toFixed(1)+'" x2="'+xPos.toFixed(1)+'" y2="'+curveBase+'" stroke="'+colour+'" stroke-width="2" opacity=".9"/><circle cx="'+xPos.toFixed(1)+'" cy="'+yPos.toFixed(1)+'" r="5" fill="'+colour+'" stroke="#10212A" stroke-width="2"/></g>';}).join("");
    const scoreTicks=[0,100,200,300,400,500,600,700].map(value=>'<g><line x1="'+scoreX(value)+'" y1="'+curveBase+'" x2="'+scoreX(value)+'" y2="'+(curveBase+5)+'" stroke="currentColor" opacity=".45"/><text x="'+scoreX(value)+'" y="'+(curveBase+23)+'" text-anchor="middle">'+value+'</text></g>').join("");
    const scoreLegend=[...q.scores].sort((x,y)=>Number(y.total)-Number(x.total)).map(x=>{const colour=D.playerColours?.[x.name]||"#9AAFC4";return '<div class="vault-distribution-person"><span class="vault-distribution-dot" style="background:'+colour+'"></span><strong style="color:'+colour+'">'+esc(x.name)+'</strong><b>'+fmt(x.total)+' <small>pts</small></b></div>';}).join("");
    const scoreChart='<article class="chart-panel vault-scoreboard"><div class="vault-distribution-heading"><h3>CREW SCORE DISTRIBUTION</h3><span>ESTIMATED CURVE</span></div><div class="vault-distribution-chart"><svg viewBox="0 0 900 255" role="img" aria-label="Estimated normal distribution curve with all seven crew scores marked on the score axis" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vaultCurveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#70D8DF" stop-opacity=".25"/><stop offset="100%" stop-color="#70D8DF" stop-opacity=".015"/></linearGradient></defs><path d="'+curveArea+'" fill="url(#vaultCurveFill)"/><path d="'+curvePath+'" fill="none" stroke="#70D8DF" stroke-width="3" stroke-linecap="round"/><line x1="'+curveLeft+'" y1="'+curveBase+'" x2="'+curveRight+'" y2="'+curveBase+'" stroke="currentColor" opacity=".35"/>'+scoreMarkers+scoreTicks+'<text x="450" y="250" text-anchor="middle" class="vault-distribution-axis-title">SCORE IN POINTS</text></svg></div><div class="vault-distribution-legend">'+scoreLegend+'</div><p class="method-note">The crew scores are exact. The background curve is an illustrative estimate based on the shape and scale shown in the supplied Daily Dive PDF, not the underlying population data.</p></article>';
    const qs=q.questions.map(item=>{
     const answers=[...item.answers].sort((x,y)=>Number(y.points)-Number(x.points));
     return '<article class="archive-question"><p class="eyebrow">QUESTION '+fmt(item.number)+'</p><h3>'+esc(item.question)+'</h3><ol class="vault-answer-list">'+answers.map(x=>'<li class="vault-answer-row"><span class="vault-answer-text"><strong>'+esc(x.answer)+'</strong><small style="color:'+(D.playerColours?.[x.name]||"var(--muted)")+'">'+esc(x.name)+'</small></span><span class="vault-category-emoji" role="img" aria-label="'+esc(x.category)+'" title="'+esc(x.category)+'">'+(categoryEmoji[x.category]||"•")+'</span><b class="vault-answer-points">'+fmt(x.points)+' <small>pts</small></b></li>').join("")+'</ol></article>';
    }).join("");
    const playerViews=q.scores.map(score=>{
     const colour=D.playerColours?.[score.name]||"#9AAFC4";
     const answers=q.questions.map(item=>({item,answer:item.answers.find(x=>x.name===score.name)})).filter(x=>x.answer);
     const answerRows=answers.map(({item,answer})=>'<li class="vault-answer-row"><span class="vault-answer-text"><strong>'+esc(answer.answer)+'</strong><small>'+esc(item.question)+'</small></span><span class="vault-category-emoji" role="img" aria-label="'+esc(answer.category)+'" title="'+esc(answer.category)+'">'+(categoryEmoji[answer.category]||"•")+'</span><b class="vault-answer-points">'+fmt(answer.points)+' <small>pts</small></b></li>').join("");
     return '<article class="vault-player-game"><header><div><p class="eyebrow">INDIVIDUAL GAME</p><h3 style="color:'+colour+'">'+esc(score.name)+'</h3></div><strong>'+fmt(score.total)+' <small>pts</small></strong></header><ol class="vault-answer-list">'+answerRows+'</ol></article>';
    }).join("");
    const research=q.research.map(x=>'<li class="vault-research-row"><strong>'+esc(x.answer)+'</strong><span>'+esc(shortQuestions[x.question]||("Question "+x.question))+'</span></li>').join("");
    return '<section class="archive-round" id="game-'+esc(q.puzzle)+'"><div class="vault-round-heading"><div><p class="eyebrow">'+(q.type==="final-pre-tournament-round"?"FINAL PRE-TOURNAMENT ROUND":"DAILY ANSWER RECORD")+' · '+esc(q.date)+'</p><h2>PUZZLE #'+esc(q.puzzle)+'</h2></div></div><p class="method-note">Complete record of the crew’s answers and scores. '+(q.type==="final-pre-tournament-round"?"This is the final November historical round, not a December tournament day.":"")+'</p>'+scoreChart+'<div class="vault-view-switch" role="group" aria-label="Choose answer summary view"><button type="button" class="vault-view-button is-active" data-vault-view="questions" aria-pressed="true">BY QUESTION</button><button type="button" class="vault-view-button" data-vault-view="players" aria-pressed="false">BY PLAYER</button></div><div class="vault-view-panel is-active" data-vault-panel="questions"><div class="vault-question-grid">'+qs+'</div></div><div class="vault-view-panel" data-vault-panel="players" hidden><div class="vault-player-game-grid">'+playerViews+'</div></div><article class="chart-panel vault-research"><p class="eyebrow">INDEPENDENT ANSWER RESEARCH</p><h3>ONE IN A KRILLION ANSWERS</h3><ul class="vault-research-list">'+research+'</ul><p class="method-note">The rare-answer reference for each question.</p><p><a href="https://krillion-game.com/archive/2026-11-30/">Dated answer archive ↗</a> · <a href="https://krillion.vip/today/krillion-2026-11-30-question/">Second answer-sheet reference ↗</a></p></article></section>';
   };
   const older=ordered.slice(1);
   const archiveLinks=older.length?'<section class="vault-archive-index"><p class="eyebrow">PREVIOUS ROUNDS</p><h2>THE ARCHIVE</h2><div class="vault-archive-links">'+older.map(q=>'<a href="puzzle-'+esc(q.puzzle)+'.html"><strong>Puzzle #'+esc(q.puzzle)+'</strong><span>'+esc(q.date)+' ↗</span></a>').join("")+'</div></section>':'<p class="vault-archive-coming">Earlier rounds will appear here as their individual archive pages are added.</p>';
   box.outerHTML=roundHtml(latest)+archiveLinks;
   document.querySelectorAll(".archive-round").forEach(round=>{
    const buttons=round.querySelectorAll("[data-vault-view]");
    buttons.forEach(button=>button.addEventListener("click",()=>{
     const view=button.dataset.vaultView;
     buttons.forEach(b=>{const active=b===button;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});
     round.querySelectorAll("[data-vault-panel]").forEach(panel=>{const active=panel.dataset.vaultPanel===view;panel.hidden=!active;panel.classList.toggle("is-active",active);});
    }));
   });
  }
 }
 if($("ship-log")&&D.shipLog?.length){
  $("ship-log").className="ship-log";
  $("ship-log").innerHTML=[...D.shipLog].reverse().map(x=>'<article class="log-entry"><p class="eyebrow">'+esc(x.date)+'</p><h2>'+esc(x.title)+'</h2><div class="dispatch-archive">'+x.content+'</div></article>').join("");
 }
})();