(() => {
 const source=window.KRILL_TOPIC_DATA,pre=window.KRILL_TOPIC_PRE_DATA,s=window.KRILL_DATA||{},root=document.getElementById("crew-topic-performance");if(!source||!pre||!root)return;let d=source,period="all";
 function periodData(mode){
  if(mode==="all")return source;
  const names=["Jon","Ben","Ant","Sammy","Ali","James","Neil"],topics=source.topics,cloneMix=x=>x.map(r=>r.slice()),subtract=(a,b)=>a.map((v,i)=>v-(b[i]||0));
  const players={},mix={},overall={};let records=0,totalPoints=0,playerGames=0;
  names.forEach(name=>{
   const p=pre.p[name],full=source.players[name],rows=[],mixRows=[];
   for(let i=0;i<topics.length;i++){
    const count=mode==="pre"?p[0][i]:full[i][0]-p[0][i],points=mode==="pre"?p[1][i]:full[i][1]-p[1][i],preMix=p[2][i].slice(0,6).concat([0,p[2][i][6]]),m=mode==="pre"?preMix:subtract(source.mix[name][i],preMix),n=m[7]||0;
    mixRows.push(m);rows.push([count,points,count?points/count:0,n?m[0]/n:0,n?m[4]/n:0,full[i][5]]);
   }
   const answers=mode==="pre"?p[3]:source.overall[name][0]-p[3],points=mode==="pre"?p[4]:source.overall[name][1]-p[4],games=mode==="pre"?p[5]:source.overall[name][0]/7-p[5];
   players[name]=rows;mix[name]=mixRows;overall[name]=[answers,points,answers?points/answers:0];records+=answers;totalPoints+=points;playerGames+=games;
  });
  const team=[],teamMix=topics.map((_,i)=>[0,0,0,0,0,0,0,0]);
  names.forEach(name=>mix[name].forEach((m,i)=>m.forEach((v,k)=>teamMix[i][k]+=v)));
  topics.forEach((_,i)=>{const count=names.reduce((n,p)=>n+players[p][i][0],0),points=names.reduce((n,p)=>n+players[p][i][1],0),m=teamMix[i],n=m[7]||0;team.push([count,points,count?points/count:0,n?m[0]/n:0,n?m[4]/n:0,"Period aggregate"])});
  const h2hPairs={},topicH2hPairs={};
  Object.keys(source.h2hPairs||{}).forEach(key=>{const a=source.h2hPairs[key],b=pre.g[key]||[0,0,0,0,0,0,0];h2hPairs[key]=mode==="pre"?b:a.map((v,i)=>v-b[i]);});
  Object.keys(source.topicH2hPairs||{}).forEach(key=>{topicH2hPairs[key]={};topics.forEach(t=>{const a=source.topicH2hPairs[key]?.[t]||[0,0,0,0],b=pre.t[key]?.[t]||[0,0,0,0];topicH2hPairs[key][t]=mode==="pre"?b:a.map((v,i)=>v-b[i]);});});
  return {...source,players,mix,overall,team,teamMix,records,totalPoints,playerGames,h2hPairs,topicH2hPairs,period:mode};
 }
 const names=["Jon","Ben","Ant","Sammy","Ali","James","Neil"],topics=d.topics,colours=s.playerColours||{},cats=d.mixCats,catColours={"Deep Cut":"#C45B12","Squid":"#C66BC4","Schooler":"#55A8DB","Plankton":"#A9A1D8","No Answer":"#78838C","One in a Krillion":"#E7C34D","Too Clever":"#E7A9BF"},categoryEmoji={"One in a Krillion":"🌟","Deep Cut":"🏮","Squid":"🦑","Schooler":"🐟","Plankton":"🫧","No Answer":"⬛","Too Clever":"🤡"};let players=[],topic=8;
 const $=id=>document.getElementById(id),fmt=n=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:2}),pct=n=>(100*Number(n)).toFixed(1)+"%",esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const questionCounts=()=>d.distinctQuestionCounts?.[period]||d.distinctQuestionCounts?.all||[],questionTotal=()=>questionCounts().reduce((a,b)=>a+b,0),questionCountFor=idx=>idx===8?questionTotal():questionCounts()[idx]||0;
 const overall=p=>{let a=d.players[p],n=a.reduce((v,r)=>v+r[0],0),pts=a.reduce((v,r)=>v+r[1],0);return{responses:n,points:pts,average:pts/n}},teamOverall=()=>({responses:d.records,points:d.totalPoints,average:d.totalPoints/d.records}),values=p=>d.players[p].map(x=>x[2]);
 const mixFor=(p,i)=>p?d.mix[p][i]:d.teamMix[i],mixAll=p=>p?d.mix[p].reduce((a,r)=>r.map((v,j)=>v+a[j]),[0,0,0,0,0,0,0,0]):d.teamMix.reduce((a,r)=>r.map((v,j)=>v+a[j]),[0,0,0,0,0,0,0,0]);
 const topicExtremes=p=>{const rows=p?d.players[p]:d.team,ranked=rows.map((r,i)=>({name:topics[i],average:r[2]})).sort((a,b)=>b.average-a.average);return{strong:ranked[0],weak:ranked[ranked.length-1]}};
 function highlight(){root.querySelectorAll("[data-series]").forEach(g=>{const selected=players.includes(g.dataset.series),dimmed=players.length>0&&!selected;g.classList.toggle("is-selected",selected);g.classList.toggle("is-dimmed",dimmed)});root.querySelectorAll("[data-player]").forEach(b=>{const selected=players.includes(b.dataset.player);b.setAttribute("aria-pressed",String(selected));b.disabled=players.length>=2&&!selected});const all=$("topic-player-controls").querySelector("[data-all]");all.setAttribute("aria-pressed",String(!players.length));const status=$("topic-player-controls").querySelector("[data-selection-status]");if(status)status.textContent=players.length===0?"No players selected · choose up to two":players.length===1?players[0]+" selected · choose one more player, or click again to clear":"Two players selected · click a selected name to remove it";}
 function chart(){const mobile=window.matchMedia("(max-width:600px)").matches,W=mobile?760:860,H=mobile?720:620,cx=W/2,cy=mobile?360:300,R=mobile?250:220,N=topics.length,MAX=80,axisFont=mobile?16:11,gridFont=mobile?13:10,pt=(i,v)=>{let a=-Math.PI/2+i*2*Math.PI/N,r=R*v/MAX;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]};let x='<svg class="topic-radar-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Player and topic spider chart using '+questionTotal()+' distinct questions, with an 80-point radial scale">';[20,40,60,80].forEach(v=>{x+='<polygon class="topic-grid-ring" points="'+Array.from({length:N},(_,i)=>pt(i,v).join(",")).join(" ")+'"/><text class="topic-grid-label" style="font-size:'+gridFont+'px" x="'+(cx+7)+'" y="'+(cy-R*v/MAX+4)+'">'+v+'</text>'});for(let i=0;i<N;i++){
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
 function bars(m){let n=m[7]||0;return cats.map((c,i)=>{let v=m[i]||0,emoji=categoryEmoji[c]||"•";return'<div class="topic-category-row"><span class="topic-category-emoji" title="'+esc(c)+'" aria-label="'+esc(c)+'">'+emoji+'</span><div class="topic-category-track"><i style="width:'+(n?v/n*100:0)+'%;background:'+catColours[c]+'"></i></div><b>'+v+'</b><small>'+(n?Math.round(v/n*100)+"%":"—")+'</small></div>'}).join("")}
 function detailBase(p,idx){let all=idx===8,row=all?null:d.players[p][idx],base=all?overall(p):{responses:row[0],points:row[1],average:row[2]},m=all?mixAll(p):mixFor(p,idx),game=overall(p);return{base,m,avgGame:game.points/(game.responses/7)}}
 function playerCard(p,idx){let q=detailBase(p,idx),ext=topicExtremes(p),colour=colours[p]||"#9AAFC4";return'<section class="topic-compare-card"><h4 style="color:'+colour+'"><i style="background:'+colour+'"></i>'+esc(p)+'</h4><div class="topic-compare-metrics"><div><small>Average points / answer</small><strong>'+fmt(q.base.average)+'</strong></div><div><small>Average score / game</small><strong>'+fmt(q.avgGame)+'</strong></div></div><div class="topic-compare-extremes"><div class="player-best-topic"><small>Strongest topic</small><strong>'+esc(ext.strong.name)+'</strong><b>'+fmt(ext.strong.average)+' pts / answer</b></div><div class="player-weak-topic"><small>Weakest topic</small><strong>'+esc(ext.weak.name)+'</strong><b>'+fmt(ext.weak.average)+' pts / answer</b></div></div><div class="topic-compare-count">Questions answered in topic: '+fmt(q.base.responses)+'</div><div class="topic-category-list">'+bars(q.m)+'</div></section>'}
 function details(){let all=topic===8,crew=!players.length,label=all?"ALL TOPICS":topics[topic],identity=players.length?players.map(p=>'<span style="color:'+(colours[p]||"#9AAFC4")+'">'+esc(p)+'</span>').join(' <span class="comparison-join">+</span> '):"CREW AVERAGE",playerTitle='<span class="topic-title-identity">'+identity+'</span><span class="topic-title-topic">'+esc(label)+'</span>';
 if(players.length===2){
  const pair=players;
  const topicMode=topic!==8;
  const playerStats=pair.map(name=>{
   const record=d.overall?.[name]||[0,0,0],answers=Number(record[0])||0,points=Number(record[1])||0;
   const topicRow=topicMode?d.players[name][topic]:null;
   const topicAnswers=topicMode?Number(topicRow[0])||0:answers;
   const topicPoints=topicMode?Number(topicRow[1])||0:points;
   const topicAverage=topicAnswers?topicPoints/topicAnswers:0;
   const ranked=d.players[name].map((row,index)=>({index,average:Number(row[2])||0})).sort((a,b)=>b.average-a.average);
   const rankIndex=ranked.findIndex(row=>row.index===topic);
   const rank=topicMode&&rankIndex>=0?rankIndex+1:null;
   const rankHue=rank===null?0:Math.round(8-(rank-1))*120/7;
   const rankColour=rank===null?"#64717a":"hsl("+rankHue+",58%,38%)";
   return{name,answers:topicAnswers,points:topicPoints,avgAnswer:topicAverage,avgGame:answers?points/(answers/7):0,rank,rankColour,mix:topicMode?mixFor(name,topic):mixAll(name)};
  });
  const keyForward=pair[0]+"|"+pair[1],keyReverse=pair[1]+"|"+pair[0],stored=d.h2hPairs?.[keyForward]||d.h2hPairs?.[keyReverse]||[0,0,0,0,0,0,0];
  const reversed=!d.h2hPairs?.[keyForward]&&!!d.h2hPairs?.[keyReverse];
  const roundsCount=stored[0],gameWins=reversed?[stored[3],stored[1]]:[stored[1],stored[3]],gameDraws=stored[2];
  const questionWins=reversed?[stored[5],stored[4]]:[stored[4],stored[5]],questionDraws=stored[6],questionCount=stored[4]+stored[5]+stored[6];
  const categoryNames=d.mixCats||["Deep Cut","Squid","Schooler","Plankton","No Answer","One in a Krillion"];
  const maxShare=Math.max(1,...playerStats.flatMap(player=>categoryNames.map((_,i)=>player.mix[i]/Math.max(1,player.mix[7])*100)));
  const categoryRows=categoryNames.map((category,i)=>{
   const a=playerStats[0],b=playerStats[1],ac=Number(a.mix[i])||0,bc=Number(b.mix[i])||0;
   const ap=a.mix[7]?ac/a.mix[7]:0,bp=b.mix[7]?bc/b.mix[7]:0;
   const aPct=ap*100,bPct=bp*100;
   return'<div class="h2h-category-row"><div class="h2h-category-name topic-category-emoji" title="'+esc(category)+'" aria-label="'+esc(category)+'">'+(categoryEmoji[category]||"•")+'</div><div class="h2h-category-player"><div class="h2h-category-track"><i style="width:'+(aPct/maxShare*100)+'%;background:'+(colours[a.name]||"#9AAFC4")+'"></i></div><strong>'+ac+' <small>'+Math.round(ap*100)+'%'+'</small></strong></div><div class="h2h-category-player"><div class="h2h-category-track"><i style="width:'+(bPct/maxShare*100)+'%;background:'+(colours[b.name]||"#9AAFC4")+'"></i></div><strong>'+bc+' <small>'+Math.round(bp*100)+'%'+'</small></strong></div></div>';
  }).join("");
  const statCard=(player,label,value,sub)=>'<div class="h2h-stat"><small>'+label+'</small><strong style="color:'+(colours[player.name]||"#9AAFC4")+'">'+fmt(value)+'</strong><span>'+sub+'</span></div>';
  const rankCard=(player)=>'<div class="h2h-stat h2h-topic-rank"><small>TOPIC RANKING</small><strong><span class="h2h-rank-pill" style="background:'+player.rankColour+'">#'+player.rank+' / 8</span></strong><span>'+(player.rank===1?'Strongest topic':player.rank===8?'Lowest-ranked topic':'Ranked by points per answer')+'</span></div>';
  const colourA=colours[pair[0]]||"#9AAFC4",colourB=colours[pair[1]]||"#9AAFC4";
  const resultBlock=(title,wins,draws,sample)=>'<section class="h2h-result"><div class="h2h-section-heading"><strong>'+title+'</strong><small>'+sample+'</small></div><div class="h2h-result-score"><strong style="color:'+colourA+'">'+wins[0]+'</strong><span>–</span><strong style="color:'+colourB+'">'+wins[1]+'</strong></div><div class="h2h-result-labels"><span>'+esc(pair[0])+'</span><span>'+esc(pair[1])+'</span></div>'+(draws?'<p>'+draws+' tied results</p>':'')+'</section>';
  const topicPairRaw=topicMode?(d.topicH2hPairs?.[keyForward]?.[topics[topic]]||d.topicH2hPairs?.[keyReverse]?.[topics[topic]]||[0,0,0,0]):null;
  const topicPairReversed=topicMode&&!d.topicH2hPairs?.[keyForward]?.[topics[topic]]&&!!d.topicH2hPairs?.[keyReverse]?.[topics[topic]];
  const topicQuestionWins=topicPairRaw?(topicPairReversed?[topicPairRaw[1],topicPairRaw[0]]:[topicPairRaw[0],topicPairRaw[1]]):[0,0];
  const topicQuestionDraws=topicPairRaw?topicPairRaw[2]:0,topicQuestionCount=topicPairRaw?topicPairRaw[3]:0;
  const questionLabel=questionCount+' comparable '+(questionCount===1?'question':'questions');
  const gameLabel=roundsCount+' matched '+(roundsCount===1?'game':'games');
  const topicHeading=topicMode?esc(topics[topic])+' · TOPIC COMPARISON':'ALL TOPICS · OVERALL COMPARISON';
  const contests=topicMode?'<div class="h2h-contests h2h-topic-contests">'+resultBlock("QUESTION HEAD TO HEAD",topicQuestionWins,topicQuestionDraws,topicQuestionCount+" matched questions")+"</div>":'<div class="h2h-contests">'+resultBlock("GAME HEAD TO HEAD",gameWins,gameDraws,gameLabel)+resultBlock("QUESTION HEAD TO HEAD",questionWins,questionDraws,questionLabel)+'</div>';
  const cards=topicMode?statCard(playerStats[0],"AVERAGE POINTS / ANSWER",playerStats[0].avgAnswer,fmt(playerStats[0].answers)+" answers in this topic")+statCard(playerStats[1],"AVERAGE POINTS / ANSWER",playerStats[1].avgAnswer,fmt(playerStats[1].answers)+" answers in this topic")+rankCard(playerStats[0])+rankCard(playerStats[1]):statCard(playerStats[0],"AVERAGE POINTS / ANSWER",playerStats[0].avgAnswer,fmt(playerStats[0].answers)+" answers in source snapshot")+statCard(playerStats[1],"AVERAGE POINTS / ANSWER",playerStats[1].avgAnswer,fmt(playerStats[1].answers)+" answers in source snapshot")+statCard(playerStats[0],"AVERAGE POINTS / <span class=\"h2h-game-word\">GAME</span>",playerStats[0].avgGame,fmt(playerStats[0].answers)+" answers in source snapshot")+statCard(playerStats[1],"AVERAGE POINTS / <span class=\"h2h-game-word\">GAME</span>",playerStats[1].avgGame,fmt(playerStats[1].answers)+" answers in source snapshot");
  $("topic-detail-panel").innerHTML='<div class="h2h-panel"><p class="eyebrow">'+topicHeading+'</p><h3 class="topic-detail-title">HEAD TO HEAD</h3><div class="h2h-player-headings"><strong style="color:'+colourA+'">'+esc(pair[0])+'</strong><strong style="color:'+colourB+'">'+esc(pair[1])+'</strong></div><div class="h2h-average-grid">'+cards+'</div>'+contests+(pair.includes('Neil')&&period!=='pre'?'<p class="topic-record-count">'+esc(d.estimateNote)+'</p>':'')+'<section class="h2h-category-section"><div class="h2h-section-heading"><strong>ANSWER CATEGORY BREAKDOWN</strong><small>Count · share of '+(topicMode?'this topic’s':'each player’s')+' answers</small></div><div class="h2h-category-legend"><span style="color:'+colourA+'">● '+esc(pair[0])+'</span><span style="color:'+colourB+'">● '+esc(pair[1])+'</span></div>'+categoryRows+'</section></div>';
  return;
 }
 let p=players[0]||null,row=p?(all?null:d.players[p][topic]):(all?null:d.team[topic]),base=p?(all?overall(p):{responses:row[0],points:row[1],average:row[2]}):(all?teamOverall():{responses:row[0],points:row[1],average:row[2]}),m=p?(all?mixAll(p):mixFor(p,topic)):(all?mixAll(null):mixFor(null,topic)),ext=all?topicExtremes(p):null;
 const gameStats=p?overall(p):teamOverall(),games=p?gameStats.responses/7:d.playerGames,avgGame=gameStats.points/games;
 const stat=(name,value,cls="")=>'<div'+(cls?' class="'+cls+'"':'')+'><small>'+name+'</small><strong>'+value+'</strong></div>';
 const topicStat=(name,item,cls)=>'<div class="topic-highlight '+cls+'"><small>'+name+'</small><strong><span>'+esc(item.name)+'</span><b>'+fmt(item.average)+' pts / answer</b></strong></div>';
 let stats;
 if(all){stats=stat("Average points / answer",fmt(base.average))+stat("Average score / game",fmt(avgGame));if(ext)stats+=topicStat("Strongest Topic",ext.strong,"topic-strongest")+topicStat("Weakest Topic",ext.weak,"topic-weakest")}
 else if(!p){let ranked=d.team.map((r,i)=>({name:topics[i],average:r[2]})).sort((a,b)=>b.average-a.average),rank=ranked.findIndex(x=>x.name===topics[topic])+1,rankHue=Math.round(8-(rank-1))*120/7,rankColour="hsl("+rankHue+",58%,38%)";stats=stat("Average points / answer",fmt(base.average))+'<div class="h2h-topic-rank"><small>Crew topic rank</small><strong><span class="h2h-rank-pill" style="background:'+rankColour+'">#'+rank+' / '+topics.length+'</span></strong><span>Ranked by points per answer</span></div>'}
 else stats=stat("Average points / answer",fmt(base.average))+stat("Average score / game",fmt(avgGame));
  $("topic-detail-panel").innerHTML=`<p class="eyebrow">SELECTED PERFORMANCE · ${fmt(questionTotal())} QUESTIONS · ${period==="pre"?"PRE-TOURNAMENT":period==="tournament"?"TOURNAMENT ONLY":"ALL AVAILABLE DATA"}</p><h3 class="topic-detail-title">${playerTitle}</h3><div class="topic-detail-stats">${stats}</div><div class="topic-category-heading"><span>ANSWER CATEGORY BREAKDOWN</span><small>${crew?"QUESTIONS":"ANSWERS"} · ${fmt(crew?questionCountFor(topic):m[7])}</small></div><div class="topic-category-list">${bars(m)}</div><p class="topic-record-count">${p?"Questions answered":"Distinct questions"} ${all?"across all topics":"in topic"}: ${fmt(p?base.responses:questionCountFor(topic))}</p>`}
 function periodControls(){
 const el=$("topic-period-filter");if(!el)return;
 el.innerHTML='<button type="button" data-period="all" aria-pressed="true">ALL AVAILABLE DATA</button><button type="button" data-period="pre" aria-pressed="false">PRE-TOURNAMENT</button><button type="button" data-period="tournament" aria-pressed="false">TOURNAMENT ONLY</button>';
 el.addEventListener("click",e=>{const b=e.target.closest("button[data-period]");if(!b)return;period=b.dataset.period;d=periodData(period);el.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));chart();details()});
}
 function setup(){$("topic-player-controls").innerHTML=''+names.map(n=>'<button type="button" data-player="'+n+'" aria-pressed="false"><i style="background:'+(colours[n]||"#9AAFC4")+'"></i>'+n+'</button>').join("")+'<button type="button" data-all aria-pressed="true">ALL CREW</button><span class="topic-selection-status" data-selection-status aria-live="polite">No players selected · choose up to two</span>';$("topic-player-controls").querySelectorAll("[data-player]").forEach(b=>b.addEventListener("click",()=>{let n=b.dataset.player;if(players.includes(n))players=players.filter(x=>x!==n);else if(players.length<2)players.push(n);highlight();details();b.blur()}));$("topic-player-controls").querySelector("[data-all]").addEventListener("click",()=>{players=[];highlight();details()});chart();controls();details()}
 periodControls();d=periodData(period);setup();
})();