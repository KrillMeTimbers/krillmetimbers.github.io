(() => {
 const D=window.KRILL_DATA||{}, players=D.players||[], days=D.tournamentDays||[];
 const $=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:1});
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

 // Shared Ship's Telegraph ticker: short, display-ready highlights from the latest recorded round.
 function mountShipTicker(){
  const header=document.querySelector(".site-header");
  if(!header||document.querySelector(".ship-ticker"))return;
  const days=[...(D.tournamentDays||[])].filter(x=>Array.isArray(x.scores));
  const latest=days.sort((x,y)=>Number(y.puzzle)-Number(x.puzzle))[0];
  if(!latest)return;
  const cumulative={};
  days.forEach(day=>(day.scores||[]).forEach(p=>{cumulative[p.name]=(cumulative[p.name]||0)+Number(p.total||0)}));
  const championship=Object.entries(cumulative).map(([name,total])=>({name,total})).sort((x,y)=>y.total-x.total);
  championship.splice(3);
  const rankedScores=[...(latest.scores||[])].sort((x,y)=>Number(y.total)-Number(x.total));
  const podium=rankedScores.filter((score,i)=>i<3||Number(score.total)===Number(rankedScores[2].total));
  const colour=p=>(D.playerColours||{})[p.name]||"#b79a62";
  const players=arr=>arr.map((p,i)=>'<span class="ticker-player" style="--ticker-player:'+colour(p)+'">'+(arr.findIndex(x=>Number(x.total)===Number(p.total))+1)+'. '+esc(p.name)+' <b>'+fmt(p.total)+'</b></span>').join('<span class="ticker-separator">◆</span>');
  const items=[];
  if(championship.length)items.push('<span class="ticker-kicker">CHAMPIONSHIP ORDER</span>'+players(championship));
  if(podium.length)items.push('<span class="ticker-kicker">#'+fmt(latest.puzzle)+' PODIUM</span>'+players(podium));
  const titleTotals={};
  days.forEach(day=>(day.scores||[]).forEach(p=>{
   const t=titleTotals[p.name]||(titleTotals[p.name]={squids:0,deepCuts:0});
   t.squids+=Number(p.squids||0);
   t.deepCuts+=Number(p.deepCuts||0);
  }));
  const titleRows=Object.entries(titleTotals).map(([name,v])=>({name,...v}));
  const squidLord=[...titleRows].sort((x,y)=>y.squids-x.squids||x.name.localeCompare(y.name))[0];
  const deepCutSpecialist=[...titleRows].sort((x,y)=>y.deepCuts-x.deepCuts||x.name.localeCompare(y.name))[0];
  if(squidLord&&squidLord.squids>0)items.push('<span class="ticker-kicker">CURRENT SQUID LORD</span><span class="ticker-player" style="--ticker-player:'+((D.playerColours||{})[squidLord.name]||"#b79a62")+'">'+esc(squidLord.name)+'</span><b>'+fmt(squidLord.squids)+' Squids under his control</b>');
  if(deepCutSpecialist&&deepCutSpecialist.deepCuts>0)items.push('<span class="ticker-kicker">STANDING DEEP-CUT SPECIALIST</span><span class="ticker-player" style="--ticker-player:'+((D.playerColours||{})[deepCutSpecialist.name]||"#b79a62")+'">'+esc(deepCutSpecialist.name)+'</span><b>'+fmt(deepCutSpecialist.deepCuts)+' Deeply successful dives</b>');
  const lastOneInAKrillion={...(D.oneInAKrillionLast||{date:"2026-11-10",player:"Ant"})};
  let lastNames=Array.isArray(lastOneInAKrillion.players)?[...lastOneInAKrillion.players]:[lastOneInAKrillion.player];
  days.forEach(day=>(day.scores||[]).forEach(p=>(p.answers||[]).forEach(answer=>{
   if(answer.category==="One in a Krillion"&&answer.answer&&Number(answer.points)>=100){
    if(!lastOneInAKrillion.date||day.date>lastOneInAKrillion.date){lastOneInAKrillion.date=day.date;lastNames=[p.name];}
    else if(day.date===lastOneInAKrillion.date&&!lastNames.includes(p.name))lastNames.push(p.name);
   }
  })));
  lastOneInAKrillion.player=lastNames.filter(Boolean).join(" & ");
  const lastKrillionDay=Date.parse(lastOneInAKrillion.date+"T00:00:00Z");
  const now=new Date();
  const todayUtc=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  const krillionDays=Math.max(0,Math.floor((todayUtc-lastKrillionDay)/86400000));
  items.push('<span class="ticker-krillion-count" aria-label="'+fmt(krillionDays)+' days since the last One in a Krillion"><span class="ticker-krillion-count-number">'+fmt(krillionDays)+'</span><span class="ticker-krillion-count-copy"> DAYS SINCE '+esc((lastOneInAKrillion.player||"THE CREW").toUpperCase())+'’S LAST ONE IN A KRILLION</span></span>');
  items.push('<span class="ticker-kicker">DAILY ANSWERS · PUZZLE</span><a href="puzzle-'+fmt(latest.puzzle)+'.html">#'+fmt(latest.puzzle)+' ↗</a>');
  if(!items.length)return;
  const sequence=items.map((item,i)=>'<span class="ticker-item">'+(i?'<span class="ticker-separator">⚓</span>':"")+item+'</span>').join("");
  const ticker=document.createElement("section");
  ticker.className="ship-ticker";
  ticker.setAttribute("aria-label","Current championship order and latest puzzle podium");
  ticker.innerHTML='<span class="ticker-label">SHIP’S TELEGRAPH</span><div class="ticker-window"><div class="ticker-track"><div class="ticker-sequence">'+sequence+'</div><div class="ticker-sequence" aria-hidden="true">'+sequence+'</div></div></div><button class="ticker-pause" type="button" aria-label="Pause ticker" aria-pressed="false">Ⅱ</button>';
  const setStickyOffset=()=>ticker.style.setProperty("--ship-header-height",header.getBoundingClientRect().height+"px");
  setStickyOffset();
  header.insertAdjacentElement("afterend",ticker);
  window.addEventListener("resize",setStickyOffset,{passive:true});
  if("ResizeObserver"in window){const observer=new ResizeObserver(setStickyOffset);observer.observe(header);}
  const track=ticker.querySelector(".ticker-track");
  const tickerDuration=68;
  let tickerStart;
  try{
   tickerStart=Number(sessionStorage.getItem("krillionShipTickerStart"));
   if(!tickerStart){tickerStart=Date.now();sessionStorage.setItem("krillionShipTickerStart",String(tickerStart));}
  }catch(_){tickerStart=Date.now();}
  const tickerPhase=((Date.now()-tickerStart)/1000)%tickerDuration;
  track.style.animationDelay="-"+tickerPhase+"s";
  const pause=ticker.querySelector(".ticker-pause");
  pause.addEventListener("click",()=>{const paused=ticker.classList.toggle("is-paused");pause.setAttribute("aria-pressed",String(paused));pause.setAttribute("aria-label",paused?"Resume ticker":"Pause ticker");pause.textContent=paused?"▶":"Ⅱ";});
 }
 mountShipTicker();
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
  if(days.length&&D.dailyDispatch){
   const r=D.dailyDispatch;
   const heading=r.firstPuzzle?'SHIP’S DISPATCH · PUZZLES #'+fmt(r.firstPuzzle)+'–'+fmt(r.puzzle):'TODAY’S DISPATCH · PUZZLE #'+fmt(r.puzzle);
   $("dispatch-content").innerHTML='<div class="dispatch-daily"><p class="eyebrow">'+heading+' · '+esc(r.date)+'</p><h3>'+esc(r.title||"THE DAILY BROADSIDE")+'</h3>'+r.content+'</div>';
  }else if(D.finalNovemberDispatch){
   const r=D.finalNovemberDispatch;
   $("dispatch-content").innerHTML='<div class="dispatch-daily"><p class="eyebrow">TODAY’S DISPATCH · PUZZLE #'+fmt(r.puzzle)+' · '+esc(r.date)+'</p><h3>THE FINAL NOVEMBER BROADSIDE</h3><section><h4>1. THE PODIUM</h4><ol class="dispatch-podium-list">'+r.podium.map(p=>'<li><strong>'+esc(p.name)+'</strong> — <span>'+fmt(p.score)+' pts</span></li>').join("")+'</ol></section><section><h4>2. THE ANSWER OF THE DAY</h4><p><strong>'+esc(r.answerOfDay.name)+' — “'+esc(r.answerOfDay.answer)+'”</strong> earned '+fmt(r.answerOfDay.points)+' points. A proper Deep Cut to finish the month. <a class="dispatch-link" href="puzzle-138.html">Read the full Puzzle #138 answer record ↗</a></p></section><section><h4>3. THE BLOOPER REEL</h4><p>Ant’s “'+esc(r.blooper.answer)+'” for a part of a musical instrument scored '+fmt(r.blooper.points)+'. The instrument department has requested a second opinion.</p></section><section><h4>4. THE ONE IN A KRILLION</h4><p>The clearest miss today was <strong>Saint Lucia</strong> for question 1: “Name a country ending in -ia”.</p></section><section><h4>THE CHAMPIONSHIP</h4><p>The final pre-tournament round has reshuffled the Starting Form forecast. James has surged from 14% yesterday to 38% today, moving into first place. Jon has climbed from 9% to 29%, now second. Ben, yesterday’s favourite at 34%, has slipped to 16%; Ant has moved from 22% to 5%. The latest five-game form now points to James and Jon as the early pace-setters heading into December. Explore the <a class="dispatch-link" href="forecast.html#forecast-grid">Starting Form forecast ↗</a> and the <a class="dispatch-link" href="crew.html#historical-crew-panel">final historical record ↗</a>.</p></section><p class="dispatch-signoff">November’s log is sealed. Tomorrow, the proper contest begins. Keep your powder dry. Krill me timbers.</p></div>';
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
  const total=Number(D.historicalGroup.answers||0);
  const colours={deepCut:"#C45B12",squid:"#C66BC4",schooler:"#55A8DB",plankton:"#A9A1D8",noAnswer:"#78838C"};
  const labels={deepCut:"Deep Cut",squid:"Squid",schooler:"Schooler",plankton:"Plankton",noAnswer:"No Answer"};
  const categoryOrder=["deepCut","squid","schooler","plankton","noAnswer"];
  const cats=categoryOrder.filter(name=>D.historicalGroup.categories[name]!==undefined).map(name=>({name,label:labels[name],count:Number(D.historicalGroup.categories[name]||0),pct:total?Number(D.historicalGroup.categories[name]||0)/total*100:0}));
  $("historical-group").innerHTML='<article class="chart-panel"><p class="eyebrow">THE FLEET IN NUMBERS · PRE-TOURNAMENT</p><h2>HISTORICAL ANSWER MIX</h2><p class="method-note">'+fmt(total)+' standard-category answer slots across the reconciled historical sample through puzzle #138. One in a Krillion is shown separately as a 100-point achievement. Neil’s seven authorised #143 estimated scores are included in aggregates, not verified submitted answers.</p><div class="tournament-answer-mix">'+cats.map(x=>'<div class="category-mix-row"><span>'+x.label+'</span><div class="prob-track"><div class="prob-fill" style="width:'+x.pct.toFixed(2)+'%;background:'+colours[x.name]+'"></div></div><b>'+fmt(x.count)+' · '+Math.round(x.pct)+'%</b></div>').join("")+'</div><div class="tournament-krillion-total"><span>🌟 One in a Krillion</span><b>'+fmt(Number(D.historicalGroup.oneInAKrillion||0))+' recorded</b></div></article>';
 }
 if($("crew-grid"))$("crew-grid").innerHTML=players.map((p,i)=>'<article class="crew-card"><span class="crew-index">CREW MEMBER 0'+(i+1)+' · PRE-TOURNAMENT</span><h3 style="color:'+(D.playerColours?.[p.name]||"var(--cream)")+'">'+esc(p.name)+'</h3><p class="profile-epithet">'+profileEpithets[p.name]+'</p><div class="crew-stats"><div class="crew-stat"><small>Historical average</small><b>'+fmt(p.average)+'</b></div><div class="crew-stat"><small>Historical total</small><b>'+fmt(p.total)+'</b></div><div class="crew-stat"><small>Games recorded</small><b>'+fmt(p.games)+'</b></div><div class="crew-stat"><small>Best game</small><b>'+fmt(p.best)+'</b></div></div><div class="profile-detail-grid"><div class="profile-detail"><small>Median</small><b>'+fmt(p.median)+'</b></div><div class="profile-detail"><small>Lowest</small><b>'+fmt(p.worst)+'</b></div><div class="profile-detail"><small>Std. deviation</small><b>'+fmt(p.sd)+'</b></div><div class="profile-detail"><small>Points / answer</small><b>'+fmt(p.answerMean)+'</b></div><div class="profile-detail"><small>No Answer</small><b>'+fmt(p.noAnswerRate)+'%</b></div><div class="profile-detail"><small>Deep Cut</small><b>'+fmt(p.deepCutRate)+'%</b></div><div class="profile-detail"><small>Answers logged</small><b>'+fmt(p.answers)+'</b></div><div class="profile-detail"><small><a href="forecast.html#starting-form">'+(p.lastFiveAsOf?'Last-five avg. (to #'+p.lastFiveAsOf+')':'Last-five avg.')+' ↗</a></small><b>'+fmt(p.lastFive)+'</b></div><div class="profile-detail"><small><a href="forecast.html#long-game">Long Game ↗</a></small><b>'+fmt(p.longGame)+'%</b></div><div class="profile-detail"><small><a href="forecast.html#starting-form">Starting Form ↗</a></small><b>'+fmt(p.startingForm)+'%</b></div></div><ul class="profile-context">'+profileNotes[p.name].split(". ").map((bit,i,arr)=>"<li>"+esc(bit+(i<arr.length-1?".":""))+"</li>").join("")+'</ul></article>').join("");

 let tournamentWindow="all";
 // Historical / live tournament crew tabs.
 document.querySelectorAll("[data-crew-tab]").forEach(button=>{
  button.addEventListener("click",()=>{
   const tab=button.dataset.crewTab;
   document.querySelectorAll("[data-crew-tab]").forEach(b=>{const active=b===button;b.classList.toggle("is-active",active);b.setAttribute("aria-selected",String(active));});
   document.querySelectorAll(".crew-tab-panel").forEach(panel=>{const active=panel.id===(tab==="historical"?"historical-crew-panel":tab==="topics"?"crew-topic-panel":"tournament-crew-panel");panel.hidden=!active;panel.classList.toggle("is-active",active);});
  });
 });
 // Deep-link support for the Rivalry Room from the homepage and shared URLs.
 if(window.location.hash==="#crew-topic-panel"){
  const rivalryTab=document.querySelector('[data-crew-tab="topics"]');
  if(rivalryTab){
   rivalryTab.click();
   const rivalryPanel=document.getElementById("crew-topic-panel");
   if(rivalryPanel)window.requestAnimationFrame(()=>rivalryPanel.scrollIntoView({behavior:"smooth",block:"start"}));
  }
 }
 function renderTournamentCrew(){
  const target=$("tournament-crew-grid");if(!target)return;
  const selectedDays=tournamentWindow==="recent"?days.slice(-5):days;
  const metricDefs=[
   {key:"total",label:"Cumulative points",high:true,format:fmt},
   {key:"average",label:"Average per game",high:true,format:fmt},
   {key:"best",label:"Highest game",high:true,format:fmt},
   {key:"worst",label:"Lowest game",high:false,format:fmt},
   {key:"median",label:"Median game",high:true,format:fmt},
   {key:"sd",label:"Score consistency (SD)",high:false,format:fmt},
   {key:"answerMean",label:"Points per answer",high:true,format:fmt},
   {key:"deepCuts",label:"Deep Cut answers",high:true,format:fmt},
   {key:"deepCutRate",label:"Deep Cut rate",high:true,format:v=>fmt(v)+"%"},
   {key:"squids",label:"Squid answers",high:true,format:fmt},
   {key:"squidRate",label:"Squid rate",high:true,format:v=>fmt(v)+"%"},
   {key:"schoolers",label:"Schooler answers",high:true,format:fmt},
   {key:"plankton",label:"Plankton answers",high:true,format:fmt},
   {key:"noAnswers",label:"No Answer results",high:false,format:fmt},
   {key:"noAnswerRate",label:"No Answer rate",high:false,format:v=>fmt(v)+"%"},
   {key:"oneInAKrillion",label:"One in a Krillion",high:true,format:fmt},
   {key:"lastFive",label:"Latest five-game average",high:true,format:fmt}
  ];
  const normalise=value=>String(value||"").toLowerCase().replace(/[^a-z]/g,"");
  const classify=answer=>{
   const category=normalise(answer.category);
   if(category.includes("oneinakrillion")||Number(answer.points??answer.score)===100)return "oneInAKrillion";
   if(category.includes("deepcut")||Number(answer.points??answer.score)===85)return "deepCuts";
   if(category.includes("tooclever")||Number(answer.points??answer.score)===15)return "tooClever";
   if(category==="squid"||Number(answer.points??answer.score)===60)return "squids";
   if(category==="schooler"||Number(answer.points??answer.score)===30)return "schoolers";
   if(category==="plankton"||Number(answer.points??answer.score)===10)return "plankton";
   if(category==="noanswer"||Number(answer.points??answer.score)===0)return "noAnswers";
   return "other";
  };
  const rows=players.map((player,index)=>{
   const games=selectedDays.map(day=>{
    const score=(day.scores||[]).find(item=>item.name===player.name);
    return score?{day,score,total:Number(score.total??score.points??0)}:null;
   }).filter(Boolean);
   const totals=games.map(game=>game.total),total=totals.reduce((sum,value)=>sum+value,0);
   const average=games.length?total/games.length:null;
   const sorted=totals.slice().sort((x,y)=>x-y);
   const median=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):null;
   const sd=totals.length>1?Math.sqrt(totals.reduce((sum,value)=>sum+(value-average)**2,0)/(totals.length-1)):null;
   const best=games.length?games.reduce((x,y)=>y.total>x.total?y:x):null;
   const worst=games.length?games.reduce((x,y)=>y.total<x.total?y:x):null;
   const allAnswers=games.flatMap(game=>[...(game.score.answers||[]),...(game.score.estimatedAnswers||[])].map(answer=>({...answer,puzzle:game.day.puzzle??game.day.day,question:answer.question||answer.prompt||"",answer:answer.answer||answer.text||answer.response||"",points:Number(answer.points??answer.score??0)})));
   const counts={deepCuts:0,squids:0,schoolers:0,plankton:0,tooClever:0,noAnswers:0,oneInAKrillion:0};
   allAnswers.forEach(answer=>{const key=classify(answer);if(Object.prototype.hasOwnProperty.call(counts,key))counts[key]++;});
   const answerSlots=allAnswers.length,standardSlots=counts.deepCuts+counts.squids+counts.schoolers+counts.plankton+counts.tooClever+counts.noAnswers;
   const answerMean=answerSlots?allAnswers.reduce((sum,answer)=>sum+answer.points,0)/answerSlots:null;
   const rate=count=>standardSlots?count/standardSlots*100:null;
   const recent=totals.slice(-5),lastFive=recent.length?recent.reduce((sum,value)=>sum+value,0)/recent.length:null;
   const unique=allAnswers.filter(answer=>!answer.estimated&&answer.question.trim()).map(answer=>{
    const peerScores=selectedDays.filter(day=>String(day.puzzle??day.day)===String(answer.puzzle)).flatMap(day=>(day.scores||[]).filter(score=>score.name!==player.name).flatMap(score=>(score.answers||[]).filter(item=>String(item.question||item.prompt||"").trim().toLowerCase()===String(answer.question).trim().toLowerCase()).map(item=>Number(item.points??item.score??0))));
    return {...answer,margin:peerScores.length?answer.points-Math.max(...peerScores):null};
   }).filter(answer=>answer.margin!==null).sort((x,y)=>y.margin-x.margin)[0];
   const gameLink=game=>game?'<a href="vault.html#game-'+encodeURIComponent(game.day.puzzle??game.day.day)+'">Game #'+esc(game.day.puzzle??game.day.day)+' · '+fmt(game.total)+' pts ↗</a>':'Awaiting results';
   const uniqueLink=unique?'<a href="vault.html#game-'+encodeURIComponent(unique.puzzle)+'">Game #'+esc(unique.puzzle)+' · '+fmt(unique.points)+' pts, '+(unique.margin>0?"+":"")+fmt(unique.margin)+' vs next-best ↗</a>':'Awaiting comparable answers';
   const show=value=>value===null?"—":fmt(value);
   const detail=(label,value)=>'<div class="profile-detail"><small>'+label+'</small><b>'+value+'</b></div>';
   const metricsHtml='<div class="profile-detail-grid">'+
    detail("Highest game",gameLink(best))+detail("Lowest game",gameLink(worst))+
    detail("Most unique answer",uniqueLink)+detail("Median game",show(median))+
    detail("Score SD",show(sd))+detail("Points / answer",show(answerMean))+
    detail("Deep Cuts",show(answerSlots?counts.deepCuts:null))+detail("Deep Cut rate",counts.deepCuts+counts.squids+counts.schoolers+counts.plankton+counts.tooClever+counts.noAnswers?fmt(rate(counts.deepCuts))+"%":"—")+
    detail("Squids",show(answerSlots?counts.squids:null))+detail("Schoolers",show(answerSlots?counts.schoolers:null))+
    detail("Plankton",show(answerSlots?counts.plankton:null))+detail("Too Clever",show(answerSlots?counts.tooClever:null))+detail("No Answers",show(answerSlots?counts.noAnswers:null))+
    detail("No Answer rate",standardSlots?fmt(rate(counts.noAnswers))+"%":"—")+
    detail("One in a Krillion",show(answerSlots?counts.oneInAKrillion:null))+
    detail("Latest five avg.",lastFive===null?"—":fmt(lastFive)+" <small>("+recent.length+" games)</small>")+
   '</div>';
   const empty=!games.length;
   return {name:player.name,index,total,average,best:best?best.total:null,worst:worst?worst.total:null,median,sd,answerMean,
    deepCuts:counts.deepCuts,deepCutRate:rate(counts.deepCuts),squids:counts.squids,squidRate:rate(counts.squids),
    schoolers:counts.schoolers,plankton:counts.plankton,tooClever:counts.tooClever,noAnswers:counts.noAnswers,noAnswerRate:rate(counts.noAnswers),
    oneInAKrillion:counts.oneInAKrillion,lastFive,games:games.length,answers:answerSlots,
    html:'<article class="crew-card tournament-crew-card'+(empty?' is-awaiting-results':'')+'"><span class="crew-index">CREW MEMBER 0'+(index+1)+' · DECEMBER CAMPAIGN</span><h3 style="color:'+(D.playerColours?.[player.name]||"var(--cream)")+'">'+esc(player.name)+'</h3><div class="crew-stats"><div class="crew-stat"><small>Tournament total</small><b>'+show(games.length?total:null)+'</b></div><div class="crew-stat"><small>Average / game</small><b>'+show(average)+'</b></div><div class="crew-stat"><small>Games recorded</small><b>'+games.length+'</b></div><div class="crew-stat"><small>Answers logged</small><b>'+show(answerSlots||null)+'</b></div></div>'+metricsHtml+'<p class="profile-context">'+(empty?'Ready for the first verified December result. This profile will populate automatically as tournament data is added.':'“Most unique answer” means the largest points lead over the best recorded answer to the same question from another competitor. It appears only when comparable answer records exist.')+'</p></article>'};
  });
  target.innerHTML=rows.map(row=>row.html).join("");
  const mixTarget=$("tournament-answer-mix");
  if(mixTarget){
   const totals=rows.reduce((sum,row)=>{sum.deepCuts+=row.deepCuts;sum.squids+=row.squids;sum.schoolers+=row.schoolers;sum.plankton+=row.plankton;sum.tooClever+=row.tooClever;sum.noAnswers+=row.noAnswers;sum.oneInAKrillion+=row.oneInAKrillion;return sum;},{deepCuts:0,squids:0,schoolers:0,plankton:0,tooClever:0,noAnswers:0,oneInAKrillion:0});
   const standard=totals.deepCuts+totals.squids+totals.schoolers+totals.plankton+totals.tooClever+totals.noAnswers;
   const categories=[["Deep Cut",totals.deepCuts,"#C45B12"],["Squid",totals.squids,"#C66BC4"],["Schooler",totals.schoolers,"#55A8DB"],["Plankton",totals.plankton,"#A9A1D8"],["Too Clever",totals.tooClever,"#9A8B65"],["No Answer",totals.noAnswers,"#78838C"]];
   mixTarget.innerHTML='<article class="chart-panel"><p class="eyebrow">THE FLEET IN NUMBERS · DECEMBER</p><h2>TOURNAMENT ANSWER MIX</h2><p class="method-note">'+(tournamentWindow==="recent"?"Across the latest five recorded tournament days.":"Across all recorded tournament days.")+' '+standard+' standard-category answer opportunities. One in a Krillion is shown separately as a 100-point achievement. Neil’s seven authorised #143 estimated scores are included in aggregates, not verified submitted answers.</p><div class="tournament-answer-mix">'+categories.map(([label,count,colour])=>{const pct=standard?count/standard*100:0;return '<div class="category-mix-row"><span>'+label+'</span><div class="prob-track"><div class="prob-fill" style="width:'+pct+'%;background:'+colour+'"></div></div><b>'+count+' · '+Math.round(pct)+'%</b></div>';}).join("")+'</div><div class="tournament-krillion-total"><span>🌟 One in a Krillion</span><b>'+totals.oneInAKrillion+' recorded</b></div></article>';
  }
  const control=$("tournament-ranking-control"),chart=$("tournament-ranking-table");
  if(control&&chart){
   control.innerHTML='<div class="history-controls"><label for="tournament-window">DATA WINDOW</label><select id="tournament-window" class="history-select"><option value="all"'+(tournamentWindow==="all"?' selected':'')+'>All tournament games</option><option value="recent"'+(tournamentWindow==="recent"?' selected':'')+'>Last five games</option></select><label for="tournament-rank-by">RANK BY</label><select id="tournament-rank-by" class="history-select">'+metricDefs.filter(metric=>!(tournamentWindow==="recent"&&metric.key==="lastFive")).map(metric=>'<option value="'+metric.key+'">'+metric.label+'</option>').join("")+'</select></div>';
   const draw=key=>{
    const metric=metricDefs.find(item=>item.key===key)||metricDefs[0];
    const ranked=rows.slice().sort((x,y)=>{
     const xv=x[metric.key],yv=y[metric.key];
     if(xv===null||xv===undefined)return 1;if(yv===null||yv===undefined)return -1;
     return metric.high?yv-xv:xv-yv;
    });
    const hasResults=days.length>0;
    const values=ranked.map(row=>Number(row[metric.key])).filter(Number.isFinite);
    const maxValue=Math.max(...values,1);
    chart.innerHTML='<div class="crew-history-bars'+(hasResults?'':' is-empty')+'" role="list" aria-label="'+esc(metric.label)+' by crew member">'+ranked.map((row,index)=>{
     const value=row[metric.key],available=value!==null&&value!==undefined&&Number.isFinite(Number(value));
     const width=available?Math.max(0,Math.min(100,Number(value)/maxValue*100)):0;
     return '<div class="crew-history-bar-row" role="listitem"><div class="crew-history-bar-meta"><span class="crew-history-rank">'+(hasResults?index+1:"—")+'</span><strong style="color:'+(D.playerColours?.[row.name]||"#9AAFC4")+'">'+esc(row.name)+'</strong><b>'+(available?metric.format(value):"Awaiting first result")+'</b></div><div class="crew-history-track" role="img" aria-label="'+esc(row.name)+': '+(available?metric.format(value):"no results yet")+'"><span style="width:'+width+'%;background:'+(D.playerColours?.[row.name]||"#9AAFC4")+'"></span></div></div>';
    }).join("")+'</div><p class="method-note">'+(hasResults?'Rankings use verified December tournament records only. The latest-five average uses up to five recorded games; the sample size is shown in each player dossier.':'The ranking chart is ready. It will populate from December tournament results only; no November scores are carried into this view.')+'</p>';
   };
   const windowSelect=control.querySelector("#tournament-window"),select=control.querySelector("#tournament-rank-by");
   windowSelect.addEventListener("change",event=>{tournamentWindow=event.target.value;renderTournamentCrew();});
   select.addEventListener("change",event=>draw(event.target.value));
   draw("total");
  }
 } renderTournamentCrew();
 const probCard=(title,label,desc,key)=>'<article class="forecast-card" id="'+(key==="longGame"?"long-game":"starting-form")+'"><p class="forecast-label">'+label+'</p><h3>'+title+'</h3><p>'+desc+'</p><div class="prob-list">'+[...players].sort((a,b)=>b[key]-a[key]).map(p=>'<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+p[key]+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+p[key].toFixed(1)+'%</span></div>').join("")+'</div></article>';

const FORECAST_VERSION="krill-mc-v1";
const inputKey=day=>JSON.stringify([day.date,day.puzzle,day.scores.map(s=>[s.name,s.total??s.points??0])]);
const modelKey=D=>JSON.stringify([D.forecastMeta.simulationCount,D.forecastMeta.randomSeed,D.forecastMeta.pooledSD,D.forecastMeta.variancePrior,D.tournament.days,D.players.map(p=>p.name)]);
function seedFor(D,salt,sample){
 let seed=(Number(D.forecastMeta.randomSeed)||42)>>>0;
 const t=salt+"|"+sample.map(day=>day.date+":"+day.puzzle+":"+day.scores.map(s=>s.name+"="+(s.total??s.points??0)).join(",")).join("|");
 for(let i=0;i<t.length;i++)seed=Math.imul(seed^t.charCodeAt(i),16777619)>>>0;
 return seed||0x6d2b79f5;
}
function validModel(m,D,round,kind,previous){
 const names=D.players.map(p=>p.name),n=names.length,window=kind==="hot"?Math.min(5,round):round;
 const salt=round<=5?"shared-first-five":kind==="hot"?"hot-streak":"final-tide";
 const prefix=D.tournamentDays.slice(0,round),sample=prefix.slice(-window);
 if(!m||m.runs!==D.forecastMeta.simulationCount||m.remaining!==D.tournament.days-round||m.window!==window||m.seedSalt!==salt||m.seed!==seedFor(D,salt,sample)||!Array.isArray(m.rows)||m.rows.length!==n)return false;
 const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7;
 const places=new Set(),columns=new Array(n).fill(0);
 for(let i=0;i<n;i++){
  const p=m.rows[i],old=previous?.rows.find(q=>q.name===p?.name);
  if(!p||p.name!==names[i]||!Number.isInteger(p.place)||p.place<1||p.place>n||places.has(p.place)||p.movement!==(old?old.place-p.place:null)||!Array.isArray(p.finishProbabilities)||p.finishProbabilities.length!==n||p.finishProbabilities.some(v=>!Number.isFinite(v)||v<0||v>100)||!Number.isFinite(p.mean)||!Number.isFinite(p.sd)||p.sd<0||!near(p.banked,prefix.reduce((s,d)=>s+(d.scores.find(x=>x.name===p.name)?.total??d.scores.find(x=>x.name===p.name)?.points??0),0))||!near(p.finishProbabilities.reduce((s,v)=>s+v,0),100)||!near(p.probability,p.finishProbabilities[0])||!near(p.exactProbability,p.finishProbabilities[p.place-1])||!near(p.expectedPlace,p.finishProbabilities.reduce((s,v,j)=>s+v*(j+1),0)/100))return false;
  places.add(p.place);p.finishProbabilities.forEach((v,j)=>columns[j]+=v);
 }
 const order=[...m.rows].sort((a,b)=>a.expectedPlace-b.expectedPlace||b.probability-a.probability||a.name.localeCompare(b.name));
 return columns.every(v=>near(v,100))&&order.every((p,i)=>p.place===i+1);
}
function validRound(r,D,i,previous){
 const day=D.tournamentDays[i];
 return !!r&&r.round===i+1&&r.puzzle===day.puzzle&&r.date===day.date&&r.inputKey===inputKey(day)&&validModel(r.hot,D,i+1,"hot",previous?.hot)&&validModel(r.tide,D,i+1,"tide",previous?.tide)&&(i>=5||JSON.stringify(r.hot.rows)===JSON.stringify(r.tide.rows));
}
function validForecast(f,D){
 try{return !!f&&f.schema===1&&f.modelVersion===FORECAST_VERSION&&f.modelKey===modelKey(D)&&Array.isArray(f.rounds)&&f.rounds.length===D.tournamentDays.length&&f.rounds.every((r,i)=>validRound(r,D,i,f.rounds[i-1]));}catch(_){return false;}
}

 const storedForecast=window.KRILL_FORECAST_DATA;
 const validStoredForecast=($("forecast-grid")||$("full-forecast-history"))&&validForecast(storedForecast,D);
 const storedHistory=()=>validStoredForecast?storedForecast.rounds.map((r,i)=>({day:days[i],round:r.round,rows:[...r.tide.rows].sort((a,b)=>a.place-b.place)})):[];
 function forecastHistory(){return storedHistory().slice(-5);}
 function bindTwoPlayerComparison(buttons,all,key,render){
 let selected=[];
 const update=()=>{
  buttons.forEach(button=>button.setAttribute("aria-pressed",String(selected.includes(button.dataset[key]))));
  all?.setAttribute("aria-pressed",String(!selected.length));
  render(selected);
 };
 all?.addEventListener("click",()=>{selected=[];update();});
 buttons.forEach(button=>button.addEventListener("click",()=>{
  const name=button.dataset[key];
  if(selected.includes(name))selected=selected.filter(p=>p!==name);
  else selected=[...selected,name].slice(-2);
  update();
 }));
 update();
}
 const forecastHistoryLink='<a class="forecast-history-link" href="forecast-history.html">View full forecast history ↗</a>';
 function renderFinishingForecast(current){
 const grid=$("forecast-grid");
 if(!grid)return;
 const shell=(id,title,desc,body)=>`<article class="forecast-card" id="${id}"><p class="forecast-label">LIVE TOURNAMENT · FINAL TIDE</p><h3>${title}</h3><p>${desc}</p>${body}</article>`;
 if(!current){
  grid.insertAdjacentHTML("beforeend",shell("predicted-final-standings","PREDICTED FINAL STANDINGS","Predicted championship order and exact-place probabilities.",'<div class="forecast-empty">'+(days.length?'Forecast data unavailable or stale — awaiting verified forecast publication.':'Awaiting the first verified result.')+'</div>')+shell("forecast-progression","FORECAST PROGRESSION","Predicted finishing positions across the latest five completed games.",'<div class="forecast-empty">'+(days.length?'Forecast data unavailable or stale — awaiting verified forecast publication.':'Awaiting the first verified result.')+'</div>'+forecastHistoryLink));
  return;
 }
 const history=forecastHistory(current),latest=history.at(-1),previous=history.at(-2);
 const colour=name=>D.playerColours?.[name]||"#9AAFC4";
 const pct=n=>n>0&&n<0.05?"&lt;0.1%":n<100&&n>=99.95?"&gt;99.9%":n.toFixed(1)+"%";
 const ordinal=n=>n+(n===1?"st":n===2?"nd":n===3?"rd":"th");
 const rows=latest.rows.map(p=>{
  const old=previous?.rows.find(q=>q.name===p.name);
  const delta=old?old.place-p.place:null;
  const movement=delta===null?"—":delta>0?"▲ "+delta:delta<0?"▼ "+(-delta):"—";
  const movementLabel=delta===null?"No previous forecast":delta>0?`Up ${delta}`:delta<0?`Down ${-delta}`:"Unchanged";
  return `<tr><td>${ordinal(p.place)}</td><td><strong style="color:${colour(p.name)}">${esc(p.name)}</strong></td><td><span class="forecast-movement ${delta>0?"forecast-up":delta<0?"forecast-down":""}" aria-label="${movementLabel}" title="${movementLabel}">${movement}</span></td><td><div class="forecast-exact"><div class="prob-track" aria-hidden="true"><div class="prob-fill" style="width:${p.exactProbability}%;background:${colour(p.name)}"></div></div><span>${pct(p.exactProbability)}</span></div></td></tr>`;
 }).join("");
 const table=`<div class="forecast-rank-wrap"><table class="forecast-rank-table"><thead><tr><th scope="col">Place</th><th scope="col">Player</th><th scope="col">Move</th><th scope="col">Prediction %</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 grid.insertAdjacentHTML("beforeend",shell("predicted-final-standings","PREDICTED FINAL STANDINGS","The model’s current projected championship order, with the probability of finishing in that exact place.",table)+shell("forecast-progression","FORECAST PROGRESSION","How the predicted finishing order has shifted over the last five completed games.",""));
 renderForecastProgression($("forecast-progression"),history);
}
 function renderForecastProgression(target,history,full=false){
 if(!target||!history.length)return;
 const colour=name=>D.playerColours?.[name]||"#9AAFC4";
 const pct=n=>n>0&&n<0.05?"&lt;0.1%":n<100&&n>=99.95?"&gt;99.9%":n.toFixed(1)+"%";
 const ordinal=n=>n+(n===1?"st":n===2?"nd":n===3?"rd":"th");
 const W=full?Math.max(520,80+72*(history.length-1)):520,H=340,L=44,R=36,T=36,B=60,N=players.length;
 const x=i=>history.length===1?(L+W-R)/2:L+i*(W-L-R)/(history.length-1);
 const y=p=>T+(p-1)*(H-T-B)/Math.max(1,N-1);
 const gridLines=Array.from({length:N},(_,i)=>`<g><line x1="${L}" y1="${y(i+1)}" x2="${W-R}" y2="${y(i+1)}" stroke="currentColor" opacity=".14"/><text x="${L-10}" y="${y(i+1)+4}" text-anchor="end">${ordinal(i+1)}</text></g>`).join("");
 const ticks=history.map((h,i)=>`<g><line x1="${x(i)}" y1="${T}" x2="${x(i)}" y2="${H-B}" stroke="currentColor" opacity=".10"/><text x="${x(i)}" y="${H-B+23}" text-anchor="middle">R${h.round}</text><text x="${x(i)}" y="${H-B+42}" text-anchor="middle" class="forecast-game-label">#${esc(h.day.puzzle)}</text></g>`).join("");
 const series=players.map(p=>{
  const points=history.map((h,i)=>({h,i,p:h.rows.find(r=>r.name===p.name)}));
  return `<g class="forecast-series" data-forecast-player="${esc(p.name)}"><polyline points="${points.map(o=>`${x(o.i)},${y(o.p.place)}`).join(" ")}" fill="none" stroke="${colour(p.name)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${points.map(o=>{const label=`${p.name} · Game #${o.h.day.puzzle} · ${ordinal(o.p.place)} · ${pct(o.p.exactProbability)}`;return `<circle class="forecast-point" tabindex="0" role="button" aria-label="${esc(label.replace("&lt;","<").replace("&gt;",">"))}" data-point-label="${esc(label.replace("&lt;","<").replace("&gt;",">"))}" data-point-player="${esc(p.name)}" data-point-index="${o.i}" cx="${x(o.i)}" cy="${y(o.p.place)}" r="${full?4.5:5.5}" fill="${colour(p.name)}"><title>${label}</title></circle>`;}).join("")}</g>`;
 }).join("");
 const probabilityLabels=players.map(p=>`<g class="forecast-probability-labels" data-forecast-labels="${esc(p.name)}" aria-hidden="true" style="display:none">${history.map((h,i)=>{const row=h.rows.find(r=>r.name===p.name);return `<text class="forecast-marker-probability" x="${x(i)}" y="${y(row.place)-11}" text-anchor="middle" style="fill:${colour(p.name)}">${pct(row.exactProbability)}</text>`;}).join("")}</g>`).join("");
 const legend=players.map(p=>`<button type="button" class="vault-flow-legend-button" data-forecast-filter="${esc(p.name)}" aria-pressed="false"><span style="background:${colour(p.name)}"></span>${esc(p.name)}</button>`).join("");
 const graph=`<svg class="recent-form-svg forecast-position-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Predicted finishing positions, first to seventh, across the most recent completed games">${gridLines}${ticks}${series}${probabilityLabels}</svg>`;
 const chart=`${full?`<div class="forecast-history-scroll" tabindex="0" role="region" aria-label="Full forecast history chart; scroll horizontally to see every round"><div style="min-width:${W}px">${graph}</div></div><div class="forecast-history-nav"><button type="button" data-history-first>← First round</button><button type="button" data-history-latest>Latest round →</button></div>`:graph}<div class="forecast-point-detail" aria-live="polite" aria-atomic="true"><p class="forecast-detail-heading">Hover or tap a marker for all seven probabilities.</p><div class="forecast-detail-grid" aria-label="Finishing position probabilities">${Array.from({length:N},(_,i)=>`<div class="forecast-detail-place"><span>${ordinal(i+1)}</span><strong data-forecast-probability>—</strong></div>`).join("")}</div></div><p class="chart-instruction-label">Select up to two players to compare their forecasts. Selecting a third replaces the first.</p><div class="vault-flow-legend forecast-legend">${legend}<button type="button" class="vault-flow-legend-button" data-forecast-all aria-pressed="true">SHOW ALL</button></div>`;
 target.insertAdjacentHTML("beforeend",chart+(full?"":forecastHistoryLink));
 if(full){
  const scroll=target.querySelector(".forecast-history-scroll");
  target.querySelector("[data-history-first]").addEventListener("click",()=>{scroll.scrollLeft=0;});
  target.querySelector("[data-history-latest]").addEventListener("click",()=>{scroll.scrollLeft=scroll.scrollWidth;});
 }
 const groups=target.querySelectorAll("[data-forecast-player]"),labelGroups=target.querySelectorAll("[data-forecast-labels]"),buttons=target.querySelectorAll("[data-forecast-filter]"),all=target.querySelector("[data-forecast-all]"),detail=target.querySelector(".forecast-point-detail");
 const detailHeading=detail.querySelector(".forecast-detail-heading"),detailCells=detail.querySelectorAll("[data-forecast-probability]");
 const resetDetail=()=>{
  detailHeading.textContent="Hover or tap a marker for all seven probabilities.";
  detailHeading.style.color="";
  detailCells.forEach(cell=>{cell.textContent="—";cell.parentElement.classList.remove("is-predicted");cell.parentElement.style.removeProperty("--detail-player");});
 };
 bindTwoPlayerComparison(buttons,all,"forecastFilter",selected=>{
  groups.forEach(g=>{const active=selected.includes(g.dataset.forecastPlayer);g.style.opacity=!selected.length||active?"1":".15";g.querySelector("polyline").style.strokeWidth=active?"4":"3";g.querySelectorAll("circle").forEach(c=>c.setAttribute("tabindex",!selected.length||active?"0":"-1"));});
  labelGroups.forEach(g=>{g.style.display=selected.includes(g.dataset.forecastLabels)?"":"none";});
  resetDetail();
 });
 target.querySelectorAll(".forecast-point").forEach(point=>{
  const show=()=>{
   const snapshot=history[Number(point.dataset.pointIndex)],row=snapshot?.rows.find(r=>r.name===point.dataset.pointPlayer);
   if(!row)return;
   detailHeading.textContent=row.name+" · Game #"+snapshot.day.puzzle+" · Predicted "+ordinal(row.place);
   detailHeading.style.color=colour(row.name);
   detailCells.forEach((cell,i)=>{
    cell.textContent=pct(row.finishProbabilities[i]).replace("&lt;","<").replace("&gt;",">");
    cell.parentElement.classList.toggle("is-predicted",i+1===row.place);
    cell.parentElement.style.setProperty("--detail-player",colour(row.name));
   });
  };
  ["mouseenter","focus","click"].forEach(e=>point.addEventListener(e,show));
  point.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show();}});
 });
}


 function mountFullForecastHistory(){
 const target=$("full-forecast-history");if(!target)return;
 const panel=$("forecast-progression"),progress=$("forecast-history-progress");
 if(!days.length){progress.textContent="Awaiting the first verified tournament result.";return;}
 if(!validStoredForecast){progress.textContent="Forecast data unavailable or stale — awaiting verified forecast publication.";return;}
 progress.textContent=days.length+" of "+(D.tournament?.days||31)+" championship rounds recorded · Game #"+days[0].puzzle+"–"+days.at(-1).puzzle;
 renderForecastProgression(panel,storedHistory(),true);
 }
 const liveCard=(title,label,desc,id,result)=>'<article class="forecast-card" id="'+id+'"><p class="forecast-label">'+label+'</p><h3>'+title+'</h3><p>'+desc+'</p><div class="prob-list">'+[...result.rows].sort((x,y)=>y.probability-x.probability).map(p=>'<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+p.probability.toFixed(2)+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+p.probability.toFixed(1)+'%</span></div>').join("")+'</div><p class="method-note">'+(result.window?result.window+" recorded game"+(result.window===1?"":"s")+" in the model window · "+result.remaining+" remaining · "+fmt(result.runs)+" simulations":"Awaiting the first verified tournament result")+'</p></article>';
 const liveForecasts=validStoredForecast&&days.length?storedForecast.rounds.at(-1):null;
 if($("forecast-grid")) $("forecast-grid").innerHTML=probCard("THE LONG GAME","PRE-TOURNAMENT · HISTORICAL MODEL","The preserved historical model: longer-run average performance and variability, with uncertainty widened for smaller samples. These are pre-tournament win probabilities.","longGame")+probCard("THE STARTING FORM","PRE-TOURNAMENT · SAME MODEL, LAST FIVE SUBMISSIONS","The Long Game calculation, with the input window reduced to each player’s latest five recorded submissions. This is the pre-tournament snapshot; it freezes before the December campaign.","startingForm")+(liveForecasts?liveCard("THE HOT STREAK","LIVE TOURNAMENT · ROLLING FIVE", "Estimated championship-winning chance using each player’s latest five tournament scores. The window rolls forward after every result.","hot-streak-forecast",liveForecasts.hot)+liveCard("THE FINAL TIDE","LIVE TOURNAMENT · FULL CAMPAIGN","Estimated championship-winning chance using every tournament result to date, with banked points carried into the remaining-days simulation.","final-tide-content",liveForecasts.tide):'<article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · ROLLING FIVE</p><h3>THE HOT STREAK</h3><p>Five-game rolling championship forecast, updated after each verified result.</p><div class="forecast-empty">'+(days.length?'Forecast data unavailable or stale — awaiting verified forecast publication.':'The forecast opens when the first tournament results are recorded.')+'</div></article><article class="forecast-card"><p class="forecast-label">LIVE TOURNAMENT · FULL CAMPAIGN</p><h3>THE FINAL TIDE</h3><p>Full-tournament championship forecast, based on points banked and simulated scores over the remaining days.</p><div class="forecast-empty">'+(days.length?'Forecast data unavailable or stale — awaiting verified forecast publication.':'The forecast opens when the first tournament results are recorded.')+'</div></article>');

 if($("forecast-grid"))renderFinishingForecast(liveForecasts?.tide);
 if($("full-forecast-history"))mountFullForecastHistory();

 if($("awards-grid")) renderAwards();
 function renderAwards(){
  const days=D.tournamentDays||[], names=players.map(p=>p.name), defs=[
   {title:"The Cumulative Champion",description:"Highest cumulative points across the 31 championship days.",metric:"total",unit:"points"},
   {title:"Captain Consistent",description:"Highest average daily score, counting only recorded days and any unanimously approved average-score replacements.",metric:"average",unit:"average points"},
   {title:"The Deep Sea Specialist",description:"Most Deep Cut answers across the tournament.",metric:"deepCuts",unit:"Deep Cuts"},
   {title:"The Ghost Ship",description:"Most No Answer results across the tournament.",metric:"noAnswers",unit:"No Answers"},
   {title:"The Squid Lord",description:"Most Squid answers across the tournament.",metric:"squids",unit:"Squid answers"},
   {title:"Biggest Bellyflopper",description:"Largest spread between a player's highest and lowest counted daily scores.",metric:"range",unit:"point range"}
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
 // Championship charts use tournament data directly; the leaderboard markup is optional.
 {
  if($("leaderboard-body")){
   if(days.length){
    const rows=players.map(p=>{const total=days.reduce((sum,day)=>sum+Number((day.scores||[]).find(s=>s.name===p.name)?.total||0),0);return {name:p.name,total,average:total/days.length};}).sort((x,y)=>y.total-x.total);
    $("leaderboard-body").innerHTML=rows.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</strong></td><td>'+fmt(p.total)+'</td><td>'+fmt(p.average)+'</td></tr>').join("");
   }else{
    $("leaderboard-body").innerHTML='<tr><td colspan="4" class="empty-cell">The championship table is not open yet. Historical November scores are kept in the pre-tournament records and do not count towards the December crown.</td></tr>';
   }
  }
  const status=$("standings-status"),foot=$("standings-footnote");
  if(status&&days.length)status.innerHTML='<i></i> LIVE DECEMBER CHAMPIONSHIP · '+days.length+' RECORDED DAY'+(days.length===1?'':'S')+' OF 31';
  if(foot)foot.textContent=days.length?'Only December tournament results count here. Historical November scores and player profiles are kept separately on The Crew.':'The official championship will begin with the first December result. November historical points are excluded.';
  if(days.length){
   drawCumulative(days,players);
   drawDaily(days[days.length-1],players);
   drawRecentForm(days,players);
   drawHot(days,players);
  }
 }
 if(days.length&&$("forecast-grid"))drawHot(days,players);
 function drawHistoricalBars(id,label,items){
  const target=$(id);if(!target)return;
  const max=Math.max(...items.map(x=>x.value));
  target.innerHTML='<div class="historical-bars" role="img" aria-label="'+esc(label)+'">'+items.map(x=>'<div class="historical-bar-row"><span>'+esc(x.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+((x.value/max)*100)+'%"></div></div><b>'+fmt(x.value)+'</b></div>').join("")+'</div><p class="method-note">'+esc(label)+' · pre-tournament historical data</p>';
 }
 function cumulativeRoundTicks(count,mobile){
 const limit=mobile?7:12;
 if(count<=limit)return Array.from({length:count+1},(_,i)=>i);
 const step=[1,2,3,4,5,6,7,8,10,15,20,30].find(n=>Math.ceil(count/n)<=limit)||Math.ceil(count/limit);
 const ticks=[0];
 for(let i=step;i<count;i+=step)if(count-i>=Math.ceil(step*.75))ticks.push(i);
 ticks.push(count);
 return ticks;
}
 function drawCumulative(ds,ps){
  const target=$("cumulative-chart");if(!target)return;
  target.classList.remove("chart-placeholder","compact");
  const mobile=window.matchMedia("(max-width: 650px)").matches;
  const W=mobile?520:900,H=mobile?440:300,L=mobile?58:42,R=mobile?28:22,T=mobile?26:18,B=mobile?48:30;
  const colours=ps.map(p=>D.playerColours?.[p.name]||"#9AAFC4");
  const sums=ps.map((p,i)=>({name:p.name,colour:colours[i],vals:[0]}));
  ds.forEach(day=>ps.forEach((p,i)=>{const score=(day.scores||[]).find(x=>x.name===p.name);sums[i].vals.push(sums[i].vals.at(-1)+Number(score?.total??score?.points??0));}));
  const rawMax=Math.max(100,...sums.flatMap(s=>s.vals));
  const targetInterval=rawMax/5;
  const magnitude=Math.pow(10,Math.floor(Math.log10(targetInterval)));
  const scaled=targetInterval/magnitude;
  const niceFactor=scaled<=1?1:scaled<=2?2:scaled<=5?5:10;
  const interval=niceFactor*magnitude;
  const max=Math.ceil(rawMax/interval)*interval;
  const tickCount=Math.round(max/interval);
  const x=i=>L+i*(W-L-R)/Math.max(ds.length,1),y=v=>H-B-v/max*(H-T-B);
  const grid=Array.from({length:tickCount+1},(_,step)=>{
   const value=step*interval;
   return '<g><line x1="'+L+'" y1="'+y(value)+'" x2="'+(W-R)+'" y2="'+y(value)+'" stroke="rgba(238,231,215,.13)"/><text x="'+(L-8)+'" y="'+(y(value)+4)+'" text-anchor="end">'+Math.round(value).toLocaleString("en-GB")+'</text></g>';
  }).join("");
  const vertical=ds.map((d,i)=>'<line x1="'+x(i+1)+'" y1="'+T+'" x2="'+x(i+1)+'" y2="'+(H-B)+'" stroke="rgba(238,231,215,.055)"/>').join("");
  const roundLabels=cumulativeRoundTicks(ds.length,mobile).map(i=>'<text class="cumulative-round-label" x="'+x(i)+'" y="'+(H-9)+'" text-anchor="middle">'+(i===0?"0":"R"+i)+'</text>').join("");
  const playerGroups=sums.map(s=>{
   const points=s.vals.map((v,j)=>j===0?"":'<circle cx="'+x(j)+'" cy="'+y(v)+'" r="'+(mobile?(ds.length>20?3.2:4.2):3.2)+'" fill="'+s.colour+'"><title>'+esc(s.name)+' · Round '+j+' · Game #'+esc(ds[j-1].puzzle??"—")+' · '+fmt(v)+' cumulative points</title></circle>').join("");
   const line='<polyline fill="none" stroke="'+s.colour+'" stroke-width="'+(mobile?4:3)+'" stroke-linecap="round" stroke-linejoin="round" points="'+s.vals.map((v,j)=>x(j)+','+y(v)).join(" ")+'"/>';
   return '<g class="cumulative-player" data-cumulative-player="'+esc(s.name)+'" style="color:'+s.colour+'">'+line+points+'</g>';
  }).join("");
  const legend=sums.map(s=>'<button type="button" class="vault-flow-legend-button cumulative-player-filter" data-cumulative-filter="'+esc(s.name)+'" aria-pressed="false" title="'+esc(s.name)+' · '+fmt(s.vals[s.vals.length-1])+' points"><span style="background:'+s.colour+'"></span>'+esc(s.name)+' <b>'+fmt(s.vals[s.vals.length-1])+' pts</b></button>').join("");
  target.innerHTML='<svg class="chart-svg standings-cumulative-svg '+(mobile?'is-mobile-chart':'')+'" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Cumulative tournament points by player over '+ds.length+' rounds">'+grid+vertical+playerGroups+roundLabels+'</svg><p class="chart-instruction-label">Click on a player to highlight them.</p><div class="chart-legend standings-legend">'+legend+'<button type="button" class="vault-flow-legend-button" data-cumulative-all aria-pressed="true">SHOW ALL</button></div>';
  const filters=target.querySelectorAll("[data-cumulative-filter]");
  const showAll=()=>{
   target.querySelectorAll(".cumulative-player").forEach(group=>group.classList.remove("is-dimmed","is-highlighted"));
   filters.forEach(filter=>filter.setAttribute("aria-pressed","false"));
   target.querySelector("[data-cumulative-all]")?.setAttribute("aria-pressed","true");
  };
  target.querySelector("[data-cumulative-all]")?.addEventListener("click",showAll);
  filters.forEach(button=>button.addEventListener("click",()=>{
   const name=button.getAttribute("data-cumulative-filter");
   const wasActive=button.getAttribute("aria-pressed")==="true";
   filters.forEach(filter=>filter.setAttribute("aria-pressed",String(!wasActive&&filter===button)));
   target.querySelector("[data-cumulative-all]")?.setAttribute("aria-pressed",String(wasActive));
   target.querySelectorAll(".cumulative-player").forEach(group=>{
    const active=group.getAttribute("data-cumulative-player")===name;
    group.classList.toggle("is-dimmed",!wasActive&&!active);
    group.classList.toggle("is-highlighted",!wasActive&&active);
   });
  }));
 }
 function drawDaily(day,ps){
  const target=$("daily-chart");if(!target)return;
  target.classList.remove("chart-placeholder","compact");
  const emojis={"One in a Krillion":"🌟","Deep Cut":"🏮","Squid":"🦑","Schooler":"🐟","Plankton":"🫧","Too Clever":"🤡","No Answer":"⬛"};
  const normalise=value=>String(value||"").toLowerCase().replace(/[^a-z]/g,"");
  const emojiFor=answer=>{
   const category=normalise(answer.category),points=Number(answer.points??answer.score);
   if(category.includes("oneinakrillion")||points===100)return emojis["One in a Krillion"];
   if(category.includes("deepcut")||points===85)return emojis["Deep Cut"];
   if(category.includes("tooclever")||points===15)return emojis["Too Clever"];
   if(category==="squid"||points===60)return emojis.Squid;
   if(category==="schooler"||points===30)return emojis.Schooler;
   if(category==="plankton"||points===10)return emojis.Plankton;
   if(category==="noanswer"||points===0)return emojis["No Answer"];
   return "•";
  };
  const roundNumber=days.indexOf(day)+1;
  const gameNumber=day.puzzle??"—";
  const dateLabel=day.date?new Date(day.date+"T00:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):"Date not recorded";
  const entries=ps.map(p=>{
   const score=(day.scores||[]).find(s=>s.name===p.name),answers=score?.answers||[];
   let marks=answers.length?answers.map(answer=>'<span class="daily-answer-emoji" title="'+esc(answer.category||"Answer")+' · '+fmt(answer.points??answer.score??0)+' pts" aria-label="'+esc(answer.category||"Answer")+'">'+emojiFor(answer)+'</span>').join(""):"";
   if(!answers.length&&score){
    const counts=score.counts||{},fallback=[["deepCuts","Deep Cut"],["squids","Squid"],["schoolers","Schooler"],["plankton","Plankton"],["noAnswers","No Answer"],["oneInAKrillion","One in a Krillion"]];
    marks=fallback.map(([key,label])=>Array.from({length:Math.max(0,Number(score[key]??counts[key]??0))},()=>'<span class="daily-answer-emoji" title="'+label+'">'+emojis[label]+'</span>').join("")).join("");
   }
   const total=score?Number(score.total??score.points??0):null,colour=D.playerColours?.[p.name]||"#9AAFC4";
   return {name:p.name,total,colour,marks};
  }).sort((x,y)=>(y.total??-1)-(x.total??-1));
  target.innerHTML='<div class="daily-game-meta"><span>ROUND '+roundNumber+'</span><span>GAME #'+esc(gameNumber)+'</span><span>'+esc(dateLabel)+'</span></div><div class="daily-score-list">'+entries.map(p=>'<div class="daily-score-row"><strong class="daily-player-name" style="color:'+p.colour+'">'+esc(p.name)+'</strong><div class="daily-answer-emojis">'+(p.marks||'<span class="daily-no-answers">Total recorded</span>')+'</div><b class="daily-total">'+(p.total===null?"—":fmt(p.total)+' <small>pts</small>')+'</b></div>').join("")+'</div>';
 }
 function drawRecentForm(ds,ps){
  const target=$("form-chart");if(!target)return;
  target.classList.remove("chart-placeholder","compact");
  const mobile=window.matchMedia("(max-width: 650px)").matches;
  const recent=ds.slice(-5),W=mobile?520:760,H=mobile?560:360,L=mobile?72:66,R=mobile?22:20,T=mobile?28:20,B=mobile?112:66,maxScore=500;
  const firstRound=ds.length-recent.length+1,roundValues=recent.map((day,i)=>firstRound+i);
  const minRound=Math.min(...roundValues),maxRound=Math.max(...roundValues),roundPad=roundValues.length===1?0.5:Math.max(.5,(maxRound-minRound)*.08);
  const x=round=>L+(round-(minRound-roundPad))/((maxRound+roundPad)-(minRound-roundPad))*(W-L-R);
  const y=score=>H-B-(Math.max(0,Math.min(maxScore,Number(score)||0))/maxScore)*(H-T-B);
  const scoreTicks=[0,100,200,300,400,500].map(value=>'<g><line x1="'+L+'" y1="'+y(value)+'" x2="'+(W-R)+'" y2="'+y(value)+'" stroke="currentColor" opacity=".12"/><text x="'+(L-10)+'" y="'+(y(value)+4)+'" text-anchor="end">'+value+'</text></g>').join("");
  const roundTicks=recent.map((day,i)=>{
   const round=roundValues[i],pos=x(round),game=esc(day.puzzle??"—");
   return '<g><line x1="'+pos+'" y1="'+T+'" x2="'+pos+'" y2="'+(H-B)+'" stroke="currentColor" opacity=".10"/><text x="'+pos+'" y="'+(H-B+(mobile?28:20))+'" text-anchor="middle">ROUND '+round+'</text><text x="'+pos+'" y="'+(H-B+(mobile?54:36))+'" text-anchor="middle" class="recent-form-game-label">GAME #'+game+'</text></g>';
  }).join("");
  const series=ps.map(player=>{
   const points=recent.map((day,i)=>{const score=(day.scores||[]).find(s=>s.name===player.name);return score?{round:roundValues[i],value:Number(score.total??score.points??0),day}:null;}).filter(Boolean);
   const colour=D.playerColours?.[player.name]||"#9AAFC4";
   const path=points.map((point,i)=>(i?"L":"M")+x(point.round).toFixed(1)+","+y(point.value).toFixed(1)).join(" ");
   const dots=points.map(point=>'<circle class="recent-form-point" cx="'+x(point.round).toFixed(1)+'" cy="'+y(point.value).toFixed(1)+'" r="'+(mobile?7:5)+'" fill="'+colour+'"><title>'+esc(player.name)+' · Round '+point.round+' · Game #'+esc(point.day.puzzle??"—")+' · '+fmt(point.value)+' points</title></circle>').join("");
   return '<g class="recent-form-player" data-recent-player="'+esc(player.name)+'"><path d="'+path+'" fill="none" stroke="'+colour+'" stroke-width="'+(mobile?3.5:2.7)+'" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'+dots+'</g>';
  }).join("");
  const legend=ps.map(player=>'<button type="button" class="vault-flow-legend-button recent-form-filter" data-recent-filter="'+esc(player.name)+'" aria-pressed="false"><span style="background:'+(D.playerColours?.[player.name]||"#9AAFC4")+'"></span>'+esc(player.name)+'</button>').join("");
  target.innerHTML='<div class="recent-form-chart-wrap"><svg class="recent-form-svg '+(mobile?'is-mobile-chart':'')+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Recent form: championship round numbers and game numbers on the horizontal axis, scores on the vertical axis">'+scoreTicks+roundTicks+series+'<text x="16" y="'+((T+H-B)/2)+'" text-anchor="middle" transform="rotate(-90 16 '+((T+H-B)/2)+')">SCORE (POINTS)</text></svg></div><p class="chart-instruction-label">Select up to two players to compare recent form. Selecting a third replaces the first.</p><div class="vault-flow-legend recent-form-legend">'+legend+'<button type="button" class="vault-flow-legend-button" data-recent-all aria-pressed="true">SHOW ALL</button></div>';
  const groups=target.querySelectorAll(".recent-form-player"),buttons=target.querySelectorAll("[data-recent-filter]");
  bindTwoPlayerComparison(buttons,target.querySelector("[data-recent-all]"),"recentFilter",selected=>{
   groups.forEach(group=>{const active=selected.includes(group.dataset.recentPlayer);group.style.opacity=!selected.length||active?"1":".12";group.querySelector("path").style.strokeWidth=active?(mobile?"5":"4"):(mobile?"3.5":"2.7");});
  });
 }
 function drawHot(ds,ps){const target=$("hot-streak-content");if(!target)return;const rows=ps.map(p=>{const recent=ds.map(day=>({day,score:(day.scores||[]).find(s=>s.name===p.name)})).filter(x=>x.score).slice(-5);const values=recent.map(x=>Number(x.score.total??x.score.points??0));const avg=values.length?values.reduce((a,b)=>a+b,0)/values.length:0;return {name:p.name,avg,count:values.length};});target.innerHTML='<div class="prob-list">'+rows.sort((a,b)=>b.avg-a.avg).map(p=>'<div class="prob-row"><span style="color:'+(D.playerColours?.[p.name]||"inherit")+'">'+esc(p.name)+'</span><div class="prob-track"><div class="prob-fill" style="width:'+Math.min(100,p.avg/5)+'%;background:'+(D.playerColours?.[p.name]||"var(--gold)")+'"></div></div><span class="prob-value">'+(p.count?fmt(p.avg):"—")+(p.count?" ("+p.count+"/5)":"")+'</span></div>').join("")+'</div><p class="method-note">Average of each player’s latest five recorded tournament games (including recorded zero scores). The window rolls forward after each result.</p>';}

 function renderStandingsMetric(){
  const controls=$("standings-metric-controls"),chart=$("standings-metric-chart");
  if(!controls||!chart)return;
  const metrics=[
   {key:"total",label:"Cumulative points",high:true,format:fmt},
   {key:"average",label:"Average per game",high:true,format:fmt},
   {key:"best",label:"Highest game",high:true,format:fmt},
   {key:"worst",label:"Lowest game",high:false,format:fmt},
   {key:"median",label:"Median game",high:true,format:fmt},
   {key:"sd",label:"Score consistency (SD)",high:false,format:fmt},
   {key:"answerMean",label:"Points per answer",high:true,format:fmt},
   {key:"deepCuts",label:"Deep Cut answers",high:true,format:fmt},
   {key:"deepCutRate",label:"Deep Cut rate",high:true,format:v=>fmt(v)+"%"},
   {key:"squids",label:"Squid answers",high:true,format:fmt},
   {key:"squidRate",label:"Squid rate",high:true,format:v=>fmt(v)+"%"},
   {key:"schoolers",label:"Schooler answers",high:true,format:fmt},
   {key:"plankton",label:"Plankton answers",high:true,format:fmt},
   {key:"noAnswers",label:"No Answer results",high:false,format:fmt},
   {key:"noAnswerRate",label:"No Answer rate",high:false,format:v=>fmt(v)+"%"},
   {key:"oneInAKrillion",label:"One in a Krillion",high:true,format:fmt},
   {key:"lastFive",label:"Latest five-game average",high:true,format:fmt}
  ];
  const classify=answer=>{
   const category=String(answer.category||"").toLowerCase().replace(/[^a-z]/g,"");
   const points=Number(answer.points??answer.score);
   if(category.includes("oneinakrillion")||points===100)return "oneInAKrillion";
   if(category.includes("deepcut")||points===85)return "deepCuts";
   if(category.includes("tooclever")||points===15)return "tooClever";
   if(category==="squid"||points===60)return "squids";
   if(category==="schooler"||points===30)return "schoolers";
   if(category==="plankton"||points===10)return "plankton";
   if(category==="noanswer"||points===0)return "noAnswers";
   return null;
  };
  const draw=()=>{
   const windowSelect=controls.querySelector("#standings-metric-window");
   const metricSelect=controls.querySelector("#standings-metric-rank");
   const selectedDays=windowSelect.value==="recent"?days.slice(-5):days;
   const metric=metrics.find(item=>item.key===metricSelect.value)||metrics[0];
   const rows=players.map(player=>{
    const games=selectedDays.map(day=>({day,score:(day.scores||[]).find(item=>item.name===player.name)})).filter(item=>item.score);
    const scores=games.map(game=>Number(game.score.total??game.score.points??0));
    const total=scores.reduce((sum,value)=>sum+value,0);
    const sorted=scores.slice().sort((a,b)=>a-b);
    const median=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):null;
    const average=scores.length?total/scores.length:null;
    const sd=scores.length>1?Math.sqrt(scores.reduce((sum,value)=>sum+(value-average)**2,0)/(scores.length-1)):null;
    const counts={deepCuts:0,squids:0,schoolers:0,plankton:0,tooClever:0,noAnswers:0,oneInAKrillion:0};
    const answers=games.flatMap(game=>[...(game.score.answers||[]),...(game.score.estimatedAnswers||[])]);
    answers.forEach(answer=>{const key=classify(answer);if(key)counts[key]++;});
    const standard=counts.deepCuts+counts.squids+counts.schoolers+counts.plankton+counts.tooClever+counts.noAnswers;
    const rate=key=>standard?counts[key]/standard*100:null;
    const recentScores=days.map(day=>(day.scores||[]).find(item=>item.name===player.name)).filter(Boolean).slice(-5).map(score=>Number(score.total??score.points??0));
    return {name:player.name,total,average,best:scores.length?Math.max(...scores):null,worst:scores.length?Math.min(...scores):null,median,sd,
     answerMean:answers.length?answers.reduce((sum,a)=>sum+Number(a.points??a.score??0),0)/answers.length:null,
     deepCuts:counts.deepCuts,deepCutRate:rate("deepCuts"),squids:counts.squids,squidRate:rate("squids"),
     schoolers:counts.schoolers,plankton:counts.plankton,noAnswers:counts.noAnswers,noAnswerRate:rate("noAnswers"),
     oneInAKrillion:counts.oneInAKrillion,lastFive:recentScores.length?recentScores.reduce((sum,value)=>sum+value,0)/recentScores.length:null};
   });
   const ranked=rows.slice().sort((a,b)=>{
    const x=a[metric.key],y=b[metric.key];
    if(x===null||x===undefined)return 1;if(y===null||y===undefined)return -1;
    return metric.high?y-x:x-y;
   });
   const values=ranked.map(row=>Number(row[metric.key])).filter(Number.isFinite);
   const maxValue=Math.max(...values,1),hasResults=days.length>0;
   chart.innerHTML='<div class="crew-history-bars'+(hasResults?'':' is-empty')+'" role="list" aria-label="'+esc(metric.label)+' by crew member">'+ranked.map((row,index)=>{
    const value=row[metric.key],available=value!==null&&value!==undefined&&Number.isFinite(Number(value));
    const width=available?Math.max(0,Math.min(100,Number(value)/maxValue*100)):0;
    const colour=D.playerColours?.[row.name]||"#9AAFC4";
    return '<div class="crew-history-bar-row" role="listitem"><div class="crew-history-bar-meta"><span class="crew-history-rank">'+(hasResults&&available?index+1:"—")+'</span><strong style="color:'+colour+'">'+esc(row.name)+'</strong><b>'+(available?metric.format(value):"Awaiting first result")+'</b></div><div class="crew-history-track" role="img" aria-label="'+esc(row.name)+': '+(available?metric.format(value):"no results yet")+'"><span style="width:'+width+'%;background:'+colour+'"></span></div></div>';
   }).join("")+'</div><p class="method-note">'+(hasResults?'December tournament records, including Neil’s authorised #143 estimate in aggregates. The all-games and latest-five windows are calculated independently; lower is better for Lowest Game, Score Consistency and No Answer measures.':'This chart is ready for December results. November history is deliberately excluded from the championship measures.')+'</p>';
  };
  controls.innerHTML='<label for="standings-metric-window">DATA WINDOW</label><select id="standings-metric-window" class="history-select"><option value="all">All tournament games</option><option value="recent">Last five games</option></select><label for="standings-metric-rank">RANK BY</label><select id="standings-metric-rank" class="history-select">'+metrics.map(item=>'<option value="'+item.key+'">'+item.label+'</option>').join("")+'</select>';
  controls.querySelector("#standings-metric-window").addEventListener("change",draw);
  controls.querySelector("#standings-metric-rank").addEventListener("change",draw);
  draw();
 }
 renderStandingsMetric();
 const vault=D.answerVault||[];
 if(vault.length){
  const box=document.querySelector(".vault-empty");
  if(box){
   const categoryEmoji={ "One in a Krillion":"🌟","Deep Cut":"🏮","Squid":"🦑","Schooler":"🐟","Plankton":"🫧","Too Clever":"🤡","No Answer":"⬛" };
   const shortQuestions={1:"Country ending in -ia",2:"Bone or joint",3:"Laundry product",4:"Pet supply",5:"Cosmetic procedure",6:"Musical-instrument part",7:"Weather forecast"};
   const ordered=[...vault].sort((x,y)=>Number(y.puzzle)-Number(x.puzzle));
   const selectedPuzzle=Number(document.body.dataset.vaultPuzzle||0);
   const latest=ordered.find(item=>Number(item.puzzle)===selectedPuzzle)||ordered[0];
   const roundHtml=q=>{
    const curveLeft=55,curveRight=845,curveBase=205,curvePeak=58,curveShape=Array.isArray(q.curveShape)&&q.curveShape.length>1?q.curveShape:null,curveMean=Number(q.curveMean??300),curveSigma=Number(q.curveSigma??122);
    const scoreX=value=>curveLeft+(Math.max(0,Math.min(700,Number(value)||0))/700)*(curveRight-curveLeft);
    const curveY=value=>{if(curveShape){const pos=Math.max(0,Math.min(700,Number(value)||0))/(Number(q.curveShapeStep)||10),lo=Math.min(curveShape.length-1,Math.floor(pos)),hi=Math.min(curveShape.length-1,lo+1),frac=pos-lo,height=Number(curveShape[lo]||0)*(1-frac)+Number(curveShape[hi]||0)*frac;return curveBase-Math.max(0,Math.min(1,height))*(curveBase-curvePeak);}return curveBase-Math.exp(-0.5*Math.pow((value-curveMean)/curveSigma,2))*(curveBase-curvePeak);};
    const curvePath=Array.from({length:141},(_,i)=>{const value=i*5;return (i===0?"M":"L")+scoreX(value).toFixed(1)+" "+curveY(value).toFixed(1);}).join(" ");
    const curveArea=curvePath+" L "+curveRight+" "+curveBase+" L "+curveLeft+" "+curveBase+" Z";
    const scoreMarkers=q.scores.map((x,i)=>{const value=Number(x.total)||0,colour=D.playerColours?.[x.name]||"#9AAFC4",xPos=scoreX(value),yPos=curveY(value),radius=5+4*q.scores.slice(i+1).filter(y=>Number(y.total)===value).length;return '<g><title>'+esc(x.name)+' · '+fmt(value)+' pts</title><line x1="'+xPos.toFixed(1)+'" y1="'+yPos.toFixed(1)+'" x2="'+xPos.toFixed(1)+'" y2="'+curveBase+'" stroke="'+colour+'" stroke-width="2" opacity=".9"/><circle cx="'+xPos.toFixed(1)+'" cy="'+yPos.toFixed(1)+'" r="'+radius+'" fill="'+colour+'" stroke="#10212A" stroke-width="2"/></g>';}).join("");
    const scoreTicks=[0,100,200,300,400,500,600,700].map(value=>'<g><line x1="'+scoreX(value)+'" y1="'+curveBase+'" x2="'+scoreX(value)+'" y2="'+(curveBase+5)+'" stroke="currentColor" opacity=".45"/><text x="'+scoreX(value)+'" y="'+(curveBase+23)+'" text-anchor="middle">'+value+'</text></g>').join("");
    const scoreLegend=[...q.scores].sort((x,y)=>Number(y.total)-Number(x.total)).map(x=>{const colour=D.playerColours?.[x.name]||"#9AAFC4";return '<div class="vault-distribution-person"><span class="vault-distribution-dot" style="background:'+colour+'"></span><strong style="color:'+colour+'">'+esc(x.name)+'</strong><b>'+fmt(x.total)+' <small>pts</small></b></div>';}).join("");
    const modelled=q.curveModel==="percentile";
    const anchor=Number(q.curveAnchorScore),percentile=Number(q.curvePercentile);
    const chartDescription=modelled
      ? "Estimated global score distribution with crew scores. "+anchor+" points is at the "+percentile+"th percentile."
      : "Estimated global Krillion score distribution with crew scores overlaid";
    let anchorGuide="",curveNote="";
    if(modelled){
     const x=scoreX(anchor).toFixed(1),y=curveY(anchor).toFixed(1);
     anchorGuide='<g aria-hidden="true"><path d="M'+x+' 82 V'+y+'" stroke="#EAC680" stroke-dasharray="4 4"/><text x="'+x+'" y="69" text-anchor="middle" fill="#EAC680" style="font-size:16px;font-weight:700;opacity:1">'+anchor+' pts · Top '+(100-percentile)+'%</text></g>';
     curveNote='<p class="method-note">James scored <strong>'+anchor+' points</strong> at the <strong>'+percentile+'th percentile</strong> worldwide. The global chart was unavailable, so this estimate uses the bell curve from puzzle #150 adjusted to put '+(100-percentile)+'% of scores above '+anchor+'.</p>';
    }
    const scoreChart='<article class="chart-panel vault-scoreboard"><div class="vault-distribution-heading"><h3>GLOBAL KRILLION SCORE DISTRIBUTION</h3><span>ESTIMATED GLOBAL CURVE</span></div><div class="vault-distribution-chart"><svg viewBox="0 0 900 255" role="img" aria-label="'+esc(chartDescription)+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vaultCurveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#70D8DF" stop-opacity=".25"/><stop offset="100%" stop-color="#70D8DF" stop-opacity=".015"/></linearGradient></defs><path d="'+curveArea+'" fill="url(#vaultCurveFill)"/><path d="'+curvePath+'" fill="none" stroke="#70D8DF" stroke-width="3" stroke-linecap="round"/><line x1="'+curveLeft+'" y1="'+curveBase+'" x2="'+curveRight+'" y2="'+curveBase+'" stroke="currentColor" opacity=".35"/>'+anchorGuide+scoreMarkers+scoreTicks+'<text x="450" y="250" text-anchor="middle" class="vault-distribution-axis-title">SCORE IN POINTS</text></svg></div><div class="vault-distribution-legend">'+scoreLegend+'</div>'+curveNote+'</article>';
    const qs=q.questions.map(item=>{
     const answers=[...item.answers].sort((x,y)=>Number(y.points)-Number(x.points));
     return '<article class="archive-question"><p class="eyebrow">QUESTION '+fmt(item.number)+(item.topic?' · '+esc(item.topic):'')+'</p><h3>'+esc(q.shortQuestions?.[item.number]||shortQuestions[item.number]||item.question)+'</h3><ol class="vault-answer-list">'+answers.map(x=>'<li class="vault-answer-row"><span class="vault-answer-text"><strong>'+esc(x.answer)+'</strong><small style="color:'+(D.playerColours?.[x.name]||"var(--muted)")+'">'+esc(x.name)+'</small></span><span class="vault-category-emoji" role="img" aria-label="'+esc(x.category)+'" title="'+esc(x.category)+'">'+(categoryEmoji[x.category]||"•")+'</span><b class="vault-answer-points">'+fmt(x.points)+' <small>pts</small></b></li>').join("")+'</ol></article>';
    }).join("");
    const playerViews=q.scores.map(score=>{
     const colour=D.playerColours?.[score.name]||"#9AAFC4";
     const answers=q.questions.map(item=>({item,answer:item.answers.find(x=>x.name===score.name)})).filter(x=>x.answer);
     const answerRows=answers.map(({item,answer})=>'<li class="vault-answer-row"><span class="vault-answer-text"><strong>'+esc(answer.answer)+'</strong><small>'+esc(q.shortQuestions?.[item.number]||shortQuestions[item.number]||item.question)+'</small></span><span class="vault-category-emoji" role="img" aria-label="'+esc(answer.category)+'" title="'+esc(answer.category)+'">'+(categoryEmoji[answer.category]||"•")+'</span><b class="vault-answer-points">'+fmt(answer.points)+' <small>pts</small></b></li>').join("");
     return '<article class="vault-player-game"><header><div><p class="eyebrow">INDIVIDUAL GAME</p><h3 style="color:'+colour+'">'+esc(score.name)+'</h3></div><strong>'+fmt(score.total)+' <small>pts</small></strong></header><ol class="vault-answer-list">'+answerRows+'</ol></article>';
    }).join("");
    const flowCategories=[
     {name:"No Answer",emoji:"⬛",y:340},
     {name:"Too Clever",emoji:"🤡",y:312},
     {name:"Plankton",emoji:"🫧",y:285},
     {name:"Schooler",emoji:"🐟",y:230},
     {name:"Squid",emoji:"🦑",y:175},
     {name:"Deep Cut",emoji:"🏮",y:120},
     {name:"One in a Krillion",emoji:"🌟",y:65}
    ];
    const flowY=category=>flowCategories.find(c=>c.name===category)?.y??340;
    const flowX=number=>80+(Math.max(1,Math.min(7,Number(number)||1))-1)*90;
    const flowGrid=flowCategories.map(c=>'<g><line x1="55" y1="'+c.y+'" x2="650" y2="'+c.y+'" stroke="currentColor" opacity=".12" stroke-dasharray="3 6"/><text x="55" y="'+(c.y+7)+'" text-anchor="end" class="vault-flow-axis-emoji">'+c.emoji+'</text></g>').join("");
    const flowTicks=Array.from({length:7},(_,i)=>'<g><line x1="'+(80+i*90)+'" y1="42" x2="'+(80+i*90)+'" y2="370" stroke="currentColor" opacity=".07"/><text x="'+(80+i*90)+'" y="397" text-anchor="middle">Q'+(i+1)+'</text></g>').join("");
    const flowLines=q.scores.map(score=>{
     const colour=D.playerColours?.[score.name]||"#9AAFC4";
     const points=q.questions.map(item=>({item,answer:item.answers.find(a=>a.name===score.name)})).filter(p=>p.answer);
     const path=points.map((p,i)=>(i?"L":"M")+flowX(p.item.number).toFixed(1)+","+flowY(p.answer.category)).join(" ");
     const markers=points.map(({item,answer})=>'<g><circle class="vault-flow-point" tabindex="0" role="button" aria-label="'+esc(score.name)+', question '+fmt(item.number)+', '+esc(answer.category)+', '+fmt(answer.points)+' points. Select for answer details." data-player="'+esc(score.name)+'" data-question="'+esc(item.number)+'" cx="'+flowX(item.number)+'" cy="'+flowY(answer.category)+'" r="5.5" fill="'+colour+'" stroke="#10212A" stroke-width="1.2"><title>'+esc(score.name)+' · Q'+fmt(item.number)+' · '+esc(answer.category)+' · '+fmt(answer.points)+' pts</title></circle>'+(answer.category==="Too Clever"||Number(answer.points)===15?'<text x="'+(flowX(item.number)+10)+'" y="'+(flowY(answer.category)-8)+'" font-size="18" aria-label="Too Clever">🤡</text>':'')+'</g>').join("");
     return '<g class="vault-flow-player" data-player-group="'+esc(score.name)+'"><path d="'+path+'" fill="none" stroke="'+colour+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>'+markers+'</g>';
    }).join("");
    const flowLegend=q.scores.map(score=>{const colour=D.playerColours?.[score.name]||"#9AAFC4";return '<button type="button" class="vault-flow-legend-button" data-player-filter="'+esc(score.name)+'" aria-pressed="false"><span style="background:'+colour+'"></span>'+esc(score.name)+'</button>';}).join("");
    const showAllButton='<button type="button" class="vault-flow-legend-button vault-flow-show-all" data-player-show-all aria-pressed="true">SHOW ALL</button>';
    const answerFlow='<article class="chart-panel vault-answer-flow"><div class="vault-distribution-heading"><h3>THE DETAILED DIVE</h3></div><div class="vault-flow-chart"><svg viewBox="0 0 700 420" role="group" aria-label="Interactive chart of each player’s answer category across questions one to seven" xmlns="http://www.w3.org/2000/svg">'+flowGrid+flowTicks+flowLines+'<text x="350" y="418" text-anchor="middle" class="vault-distribution-axis-title">QUESTION</text></svg></div><p class="vault-flow-instruction">Choose a player to reveal their line and answers.</p><div class="vault-flow-legend">'+flowLegend+showAllButton+'</div><div class="vault-flow-detail" aria-live="polite"><p class="eyebrow">THE SEVEN QUESTIONS</p><ol class="vault-flow-question-list">'+q.questions.map(item=>'<li><b>Q'+fmt(item.number)+'</b><span>'+esc(q.shortQuestions?.[item.number]||shortQuestions[item.number]||item.question)+'</span></li>').join("")+'</ol></div></article>';
    const research=(q.research||[]).map(x=>'<li class="vault-research-row"><strong>'+esc(x.answer)+'</strong><span>'+esc((q.shortQuestions?.[x.question]||shortQuestions[x.question]||("Question "+x.question)))+'</span></li>').join("");
    const researchHtml=q.research?.length?'<article class="chart-panel vault-research"><p class="eyebrow">INDEPENDENT ANSWER RESEARCH</p><h3>ONE IN A KRILLION ANSWERS</h3><ul class="vault-research-list">'+research+'</ul><p class="method-note">The rare-answer reference for each question.</p><p><a href="'+esc(q.sourceUrl||"https://krillion-game.com/archive/2026-11-30/")+'">Dated answer archive ↗</a> · <a href="'+esc(q.secondarySourceUrl||"https://krillion.vip/today/krillion-2026-11-30-question/")+'">Second answer-sheet reference ↗</a></p></article>':"";
    const navigationRounds=ordered.filter(round=>
     Number.isInteger(Number(round.puzzle))&&Number(round.puzzle)>0&&
     Array.isArray(round.scores)&&round.scores.length===7&&
     round.scores.map(score=>score?.name).sort().join("|")===(D.players||[]).map(player=>player.name).sort().join("|")&&
     round.scores.every(score=>score&&Number.isFinite(Number(score.total)))
    );
    const currentRoundIndex=navigationRounds.findIndex(round=>Number(round.puzzle)===Number(q.puzzle));
    const nextRound=currentRoundIndex>0?navigationRounds[currentRoundIndex-1]:null;
    const previousRound=currentRoundIndex>=0&&currentRoundIndex<navigationRounds.length-1?navigationRounds[currentRoundIndex+1]:null;
    const navLink=(round,side)=>{
     const label=side==="next"?'<span class="vault-nav-desktop">NEXT PUZZLE →</span><span class="vault-nav-mobile">Next →</span>':'<span class="vault-nav-desktop">← PREVIOUS PUZZLE</span><span class="vault-nav-mobile">← Previous</span>';
     return round?'<a class="vault-puzzle-nav-link vault-puzzle-nav-'+side+'" href="puzzle-'+fmt(round.puzzle)+'.html" aria-label="'+(side==="next"?"Next puzzle "+fmt(round.puzzle):"Previous puzzle "+fmt(round.puzzle))+'">'+label+'</a>':'<span class="vault-puzzle-nav-link vault-puzzle-nav-'+side+' is-disabled" aria-disabled="true" tabindex="-1">'+label+'</span>';
    };
    const puzzleNavigation='<nav class="vault-puzzle-navigation" aria-label="Puzzle navigation">'+navLink(previousRound,"previous")+navLink(nextRound,"next")+'</nav>';
    if(q.scoresOnly){
     return '<section class="archive-round" id="game-'+esc(q.puzzle)+'"><div class="vault-round-heading"><div><p class="eyebrow">DAILY ANSWER RECORD · '+esc(q.date)+'</p><h2>PUZZLE #'+esc(q.puzzle)+'</h2></div>'+puzzleNavigation+'</div>'+scoreChart+'<p class="method-note">'+esc(q.vaultNote)+'</p></section>';
    }
    return '<section class="archive-round" id="game-'+esc(q.puzzle)+'"><div class="vault-round-heading"><div><p class="eyebrow">'+(q.type==="final-pre-tournament-round"?"FINAL PRE-TOURNAMENT ROUND":"DAILY ANSWER RECORD")+' · '+esc(q.date)+'</p><h2>PUZZLE #'+esc(q.puzzle)+'</h2></div>'+puzzleNavigation+'</div>'+scoreChart+'<div class="vault-view-switch" role="group" aria-label="Choose answer summary view"><button type="button" class="vault-view-button is-active" data-vault-view="flow" aria-pressed="true">DETAILED DIVE</button><button type="button" class="vault-view-button" data-vault-view="questions" aria-pressed="false">BY QUESTION</button><button type="button" class="vault-view-button" data-vault-view="players" aria-pressed="false">BY PLAYER</button></div><div class="vault-view-panel" data-vault-panel="questions" hidden><div class="vault-question-grid">'+qs+'</div></div><div class="vault-view-panel" data-vault-panel="players" hidden><div class="vault-player-game-grid">'+playerViews+'</div></div><div class="vault-view-panel is-active" data-vault-panel="flow">'+answerFlow+'</div>'+researchHtml+'</section>';
   };
   box.outerHTML=roundHtml(latest);
   document.querySelectorAll(".archive-round").forEach(round=>{
    const buttons=round.querySelectorAll("[data-vault-view]");
    const flow=round.querySelector(".vault-answer-flow");
    if(flow){
     const detail=flow.querySelector(".vault-flow-detail");
     const renderAll=()=>{
      flow.querySelectorAll(".vault-flow-legend-button").forEach(button=>{
       const isAll=button.hasAttribute("data-player-show-all");
       button.setAttribute("aria-pressed",String(isAll));
       button.classList.toggle("is-selected",isAll);
      });
      flow.querySelectorAll(".vault-flow-player").forEach(group=>{
       group.classList.remove("is-dimmed","is-highlighted");
       group.style.opacity="1";
      });
      detail.innerHTML='<p class="eyebrow">THE SEVEN QUESTIONS</p><ol class="vault-flow-question-list">'+latest.questions.map(item=>'<li><b>Q'+fmt(item.number)+'</b><span>'+esc(latest.shortQuestions?.[item.number]||shortQuestions[item.number]||item.question)+'</span></li>').join("")+'</ol>';
     };
     const renderPlayer=name=>{
      if(!latest.scores.some(score=>score.name===name))return;
      flow.querySelectorAll("[data-player-filter]").forEach(button=>{
       const active=button.getAttribute("data-player-filter")===name;
       button.setAttribute("aria-pressed",String(active));
       button.classList.toggle("is-selected",active);
      });
      const allButton=flow.querySelector("[data-player-show-all]");
      if(allButton){allButton.setAttribute("aria-pressed","false");allButton.classList.remove("is-selected");}
      flow.querySelectorAll(".vault-flow-player").forEach(group=>{
       const active=group.getAttribute("data-player-group")===name;
       group.classList.toggle("is-dimmed",!active);
       group.classList.toggle("is-highlighted",active);
       group.style.opacity=active?"1":".10";
      });
      const emojis={"One in a Krillion":"🌟","Deep Cut":"🏮","Squid":"🦑","Schooler":"🐟","Plankton":"🫧","Too Clever":"🤡","No Answer":"⬛"};
      const rows=latest.questions.map(item=>{
       const answer=item.answers.find(entry=>entry.name===name);
       if(!answer)return "";
       return '<li data-flow-answer-question="'+fmt(item.number)+'"><b>Q'+fmt(item.number)+'</b><span class="vault-flow-question-prompt">'+esc(latest.shortQuestions?.[item.number]||shortQuestions[item.number]||item.question)+'</span><span class="vault-flow-player-answer">'+esc(answer.answer)+'</span><span class="vault-flow-answer-category" aria-label="'+esc(answer.category)+'">'+(emojis[answer.category]||"•")+'</span><strong>'+fmt(answer.points)+' pts</strong></li>';
      }).join("");
      detail.innerHTML='<p class="eyebrow" style="color:'+(D.playerColours?.[name]||"#9AAFC4")+'">'+esc(name)+' · ANSWERS</p><ol class="vault-flow-question-list vault-flow-player-list">'+rows+'</ol>';
     };
     flow.querySelector("[data-player-show-all]")?.addEventListener("click",renderAll);
     flow.querySelectorAll("[data-player-filter]").forEach(button=>{
      button.addEventListener("click",event=>{event.preventDefault();renderPlayer(button.getAttribute("data-player-filter"));});
     });
     flow.querySelectorAll(".vault-flow-point").forEach(point=>{
      const select=()=>{
       renderPlayer(point.getAttribute("data-player"));
       const row=detail.querySelector('[data-flow-answer-question="'+point.getAttribute("data-question")+'"]');
       row?.classList.add("is-current");
      };
      point.addEventListener("click",select);
      point.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();select();}});
     });
    }
    buttons.forEach(button=>button.addEventListener("click",()=>{
     const view=button.dataset.vaultView;
     buttons.forEach(b=>{const active=b===button;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});
     round.querySelectorAll("[data-vault-panel]").forEach(panel=>{const active=panel.dataset.vaultPanel===view;panel.hidden=!active;panel.classList.toggle("is-active",active);});
    }));
   });
  }
 }

 // Answer Vault archive navigation and personal records are derived from the curated
 // puzzle records, so the lists refresh automatically whenever a verified round is added.
 const expectedVaultPlayers=(D.players||[]).map(player=>player.name).sort().join("|");
 const validVaultRounds=[...vault].filter(q=>
  Number.isInteger(Number(q.puzzle))&&Number(q.puzzle)>0&&
  Array.isArray(q.scores)&&q.scores.length===7&&
  q.scores.map(score=>score?.name).sort().join("|")===expectedVaultPlayers&&
  q.scores.every(score=>score&&Number.isFinite(Number(score.total)))
 ).sort((a,b)=>Number(b.puzzle)-Number(a.puzzle));
 const archiveLink=(q)=>'<a href="puzzle-'+fmt(q.puzzle)+'.html"><strong>Puzzle #'+fmt(q.puzzle)+'</strong><span>'+esc(q.date||"Date not recorded")+' ↗</span></a>';
 if(document.body.dataset.vaultPuzzle && !$("vault-recent-links")){
  document.querySelector("main .content-section")?.insertAdjacentHTML("beforeend",`
   <div class="vault-intro-grid">
   <article class="vault-card">
   <span class="vault-icon">⌕</span>
   <p class="eyebrow">PREVIOUS DAILY RECORDS</p>
   <h2>
   <a href="archive.html">THE ARCHIVE LEDGER</a>
   </h2>
   <p>A growing index of links to earlier puzzle records. Choose a day to revisit its questions, crew answers and scores.</p>
   <div id="vault-recent-links">
   </div>
   <p class="vault-card-archive-link vault-full-archive-cta">
   <a href="archive.html">VIEW THE FULL ARCHIVE →</a>
   </p>
   </article>
   <article class="vault-card">
   <span class="vault-icon">✧</span>
   <p class="eyebrow">INDIVIDUAL ROUND RECORDS</p>
   <h2>PERSONAL BESTS &amp; WORSTS</h2>
   <p>Each player’s highest- and lowest-scoring recorded rounds, linked directly to the puzzle and score.</p>
   <div id="vault-personal-records" class="vault-personal-records">
   </div>
   <p class="method-note">Records cover complete archived rounds, including the November historical close.</p>
   </article>
   </div>
  `);
 }
 const recentLinks=$("vault-recent-links");
 if(recentLinks){
  const recent=validVaultRounds.slice(0,5);
  recentLinks.innerHTML=recent.length?'<div class="vault-archive-links">'+recent.map(archiveLink).join("")+'</div>':'<p class="method-note">No complete archived rounds are available yet.</p>';
 }
 const personalRecords=$("vault-personal-records");
 if(personalRecords){
  const names=(D.players||[]).map(p=>p.name);
  personalRecords.innerHTML=names.map(name=>{
   const records=validVaultRounds.map(round=>{
    const score=(round.scores||[]).find(row=>row.name===name);
    return score?{round,total:Number(score.total)}:null;
   }).filter(Boolean);
   if(!records.length)return '<article class="vault-personal-record"><h3>'+esc(name)+'</h3><p class="method-note">No complete round records available.</p></article>';
   const best=[...records].sort((a,b)=>b.total-a.total||Number(b.round.puzzle)-Number(a.round.puzzle))[0];
   const worst=[...records].sort((a,b)=>a.total-b.total||Number(b.round.puzzle)-Number(a.round.puzzle))[0];
   const recordLink=(label,record)=>'<div class="vault-personal-result"><span>'+label+'</span><a href="puzzle-'+fmt(record.round.puzzle)+'.html">#'+fmt(record.round.puzzle)+' · '+esc(record.round.date||"Date not recorded")+'</a><strong>'+fmt(record.total)+' pts</strong></div>';
   return '<article class="vault-personal-record"><h3 style="color:'+(D.playerColours?.[name]||"var(--cream)")+'">'+esc(name)+'</h3>'+recordLink("BEST ROUND",best)+recordLink("LOWEST ROUND",worst)+'</article>';
  }).join("");
 }
 const fullArchive=$("vault-full-archive-list");
 if(fullArchive){
  fullArchive.innerHTML=validVaultRounds.length?'<div class="vault-archive-links">'+validVaultRounds.map(archiveLink).join("")+'</div>':'<p class="method-note">No complete archived rounds are available yet.</p>';
 }
 if($("ship-log")&&D.shipLog?.length){
  $("ship-log").className="ship-log";
  $("ship-log").innerHTML=[...D.shipLog].reverse().map(x=>'<article class="log-entry"><p class="eyebrow">'+esc(x.date)+'</p><h2>'+esc(x.title)+'</h2><div class="dispatch-archive">'+x.content+'</div></article>').join("");
 }
})();
