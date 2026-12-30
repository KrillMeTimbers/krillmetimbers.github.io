// Offline only. Extracted unchanged Monte Carlo model from app.js blob 7f8f7fb11e9e3d4012dce04f58334651cd5cfdbc.
// Run after private workbook reconciliation: node tools/generate-forecast-data.cjs
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");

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


function buildForecast(D,existing=null){
 const players=D.players,days=D.tournamentDays;
 if(players.length!==7||new Set(players.map(p=>p.name)).size!==7||days.length>31||D.tournament.days!==31||D.forecastMeta.simulationCount!==500000||D.forecastMeta.randomSeed!==42||D.forecastMeta.pooledSD!==65.16||D.forecastMeta.variancePrior!==5)throw Error("Unexpected model metadata");
 for(let i=0;i<days.length;i++){
  const d=days[i];
  const manualTotals={Ant:415,Sammy:410,Ben:385,Ali:340,Neil:325,James:300,Jon:265};
  const reconciled=s=>{
   const total=s.total??s.points;
   if(!players.some(p=>p.name===s.name)||!Number.isFinite(total))return false;
   if(d.scoresOnly)return d.puzzle===165&&manualTotals[s.name]===total&&!s.answers&&!s.estimatedAnswers;
   if(d.puzzle===143&&s.name==="Neil"&&total===220)return true;
   return s.answers?.length===7&&s.answers.reduce((a,b)=>a+b.points,0)===total;
  };
  if(d.puzzle!==139+i||d.date!=="2026-12-"+String(i+1).padStart(2,"0")||d.scores.length!==7||new Set(d.scores.map(s=>s.name)).size!==7||!d.scores.every(reconciled))throw Error("Unreconciled public scores at round "+(i+1));
 }
  function liveMonteCarlo(windowSize,seedSalt,asOfDays=days,trackRanks=false){
 const meta=D.forecastMeta||{},runs=Math.max(1,Number(meta.simulationCount)||500000),priorSD=Number(meta.pooledSD)||65.16,priorWeight=Math.max(0,Number(meta.variancePrior)||5);
 const sampleDays=windowSize?asOfDays.slice(-windowSize):asOfDays,remaining=Math.max(0,Number(D.tournament?.days||31)-asOfDays.length);
 const model=players.map(player=>{
  const scores=sampleDays.map(day=>{const s=(day.scores||[]).find(x=>x.name===player.name);return Number(s?.total??s?.points??0);});
  const n=scores.length,mean=n?scores.reduce((sum,v)=>sum+v,0)/n:0;
  const sampleVariance=n>1?scores.reduce((sum,v)=>sum+(v-mean)*(v-mean),0)/(n-1):0;
  const denominator=Math.max(1,(n-1)+priorWeight);
  const variance=((n-1)*sampleVariance+priorWeight*priorSD*priorSD)/denominator;
  return {name:player.name,banked:asOfDays.reduce((sum,day)=>{const s=(day.scores||[]).find(x=>x.name===player.name);return sum+Number(s?.total??s?.points??0);},0),mean,sd:Math.sqrt(Math.max(0,variance))};
 });
 let seed=(Number(meta.randomSeed)||42)>>>0;
 const seedText=seedSalt+"|"+sampleDays.map(day=>day.date+":"+day.puzzle+":"+(day.scores||[]).map(s=>s.name+"="+(s.total??s.points??0)).join(",")).join("|");
 for(let i=0;i<seedText.length;i++)seed=Math.imul(seed^seedText.charCodeAt(i),16777619)>>>0;
 let state=seed||0x6d2b79f5;
 const random=()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 const count=model.length,wins=new Array(count).fill(0),futureScale=Math.sqrt(remaining);
 const finishCounts=trackRanks?model.map(()=>new Array(count).fill(0)):null;
 const scores=new Float64Array(count),above=new Int32Array(count),ties=new Int32Array(count);
 for(let run=0;run<runs;run++){
  let best=-Infinity,winners=[];
  for(let i=0;i<count;i++){
   const u=Math.max(1e-12,random()),v=random();
   const z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
   const future=Math.max(0,model[i].mean*remaining+model[i].sd*futureScale*z);
   const finalScore=model[i].banked+future;
   scores[i]=finalScore;
   if(finalScore>best+1e-9){best=finalScore;winners=[i];}
   else if(Math.abs(finalScore-best)<=1e-9)winners.push(i);
  }
  const share=1/winners.length;for(const i of winners)wins[i]+=share;
  if(finishCounts){
   above.fill(0);ties.fill(1);
   for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
    const diff=scores[i]-scores[j];
    if(diff>1e-9)above[j]++;
    else if(diff< -1e-9)above[i]++;
    else{ties[i]++;ties[j]++;}
   }
   // Shared scores divide probability equally over the occupied positions.
   for(let i=0;i<count;i++)for(let p=above[i];p<above[i]+ties[i];p++)finishCounts[i][p]+=1/ties[i];
  }
 }
 return {rows:model.map((p,i)=>({...p,probability:wins[i]/runs*100,...(finishCounts?{finishProbabilities:finishCounts[i].map(n=>n/runs*100),expectedPlace:finishCounts[i].reduce((sum,n,j)=>sum+n*(j+1),0)/runs}:{})})),runs,remaining,window:sampleDays.length,windowSize};
}
 function predictedOrder(result){
 return [...result.rows].sort((a,b)=>a.expectedPlace-b.expectedPlace||b.probability-a.probability||a.name.localeCompare(b.name)).map((p,i)=>({...p,place:i+1,exactProbability:p.finishProbabilities[i]}));
}

 const out={schema:1,modelVersion:FORECAST_VERSION,modelKey:modelKey(D),rounds:[]};
 let retaining=existing?.schema===1&&existing.modelVersion===FORECAST_VERSION&&existing.modelKey===out.modelKey;
 if(existing?.rounds?.length>days.length)throw Error("Refusing to truncate existing history");
 for(let i=0;i<days.length;i++){
  const day=days[i],round=i+1,prefix=days.slice(0,round),previous=out.rounds.at(-1);
  if(retaining&&validRound(existing.rounds?.[i],D,i,previous)){out.rounds.push(existing.rounds[i]);continue;}
  retaining=false;
  const same=round<=5,hotSalt=same?"shared-first-five":"hot-streak",tideSalt=same?hotSalt:"final-tide";
  const hot=liveMonteCarlo(5,hotSalt,prefix,true),tide=same?hot:liveMonteCarlo(0,tideSalt,prefix,true);
  function decorate(result,salt,sample,old){
   const ranked=predictedOrder(result);
   return {...result,seedSalt:salt,seed:seedFor(D,salt,sample),rows:result.rows.map(p=>{const r=ranked.find(q=>q.name===p.name),prev=old?.rows.find(q=>q.name===p.name);return {...r,movement:prev?prev.place-r.place:null};})};
  }
  const origin=!existing?"historically reconstructed":i<(existing.rounds?.length||0)?"reconstructed correction":"daily snapshot";
  out.rounds.push({round,puzzle:day.puzzle,date:day.date,inputKey:inputKey(day),origin,hot:decorate(hot,hotSalt,prefix.slice(-5),previous?.hot),tide:decorate(tide,tideSalt,prefix,previous?.tide)});
 }
 if(!validForecast(out,D))throw Error("Forecast validation failed");
 return out;
}

function readGlobal(file,key){const ctx={window:{}};vm.runInNewContext(fs.readFileSync(file,"utf8"),ctx,{timeout:1000});return ctx.window[key];}
if(require.main===module){
 const root=path.resolve(__dirname,".."),source=path.join(root,"data.js"),dest=path.join(root,"forecast-data.js");
 const D=readGlobal(source,"KRILL_DATA"),existing=fs.existsSync(dest)?readGlobal(dest,"KRILL_FORECAST_DATA"):null;
 const result=buildForecast(D,existing);
 const next="window.KRILL_FORECAST_DATA = "+JSON.stringify(result)+";\n";
 if(!fs.existsSync(dest)||fs.readFileSync(dest,"utf8")!==next){fs.writeFileSync(dest+".tmp",next);fs.renameSync(dest+".tmp",dest);}
 console.log("Validated "+result.rounds.length+" rounds, "+result.rounds.length*14+" model/player records.");
}
module.exports={buildForecast,validForecast,seedFor,inputKey,modelKey};
