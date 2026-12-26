'use strict';
globalThis.Daily=(()=>{
  const key='my-cows:daily:'+Cows.version;
  let previous=false;
  const today=()=>new Date().toISOString().slice(0,10);
  let book={seen:false,days:{},attempt:null};
  let offline=false, raw=null, stale=false;
  try {
    raw=localStorage.getItem(key);
    if(raw) {
      const data=JSON.parse(raw);
      if(!data.days) throw Error('Unknown save format');
      book=data;
    } else {
      // The old three-minute scores and unfinished routes stay intact in v1.
      const legacy=JSON.parse(localStorage.getItem('my-cows:daily') || 'null');
      previous=Boolean(legacy?.attempt || legacy?.days?.[today()]?.length);
      book.seen=Boolean(legacy?.seen);
    }
  } catch { offline=true; }
  function persist() {
    if(offline || stale) return;
    try {
      if(localStorage.getItem(key)!==raw) { stale=true; return; }
      raw=JSON.stringify(book);
      localStorage.setItem(key,raw);
    } catch { offline=true; }
  }
  const scores=date=>book.days[date]||[];
  const sum=date=>scores(date).reduce((n,d)=>n+d.score,0);
  const practiceKey='my-cows:practice:'+Cows.version;
  function retry(date,level) {
    if(book.attempt || date!==today() || !Number.isInteger(level) || !scores(date)[level]) return;
    return {...Cows.start(date,level),practice:true};
  }
  function restorePractice() {
    if(book.attempt) return;
    try {
      const s=JSON.parse(sessionStorage.getItem(practiceKey));
      if(s?.practice && s.version===Cows.version && scores(s.date)[s.level]) return s;
    } catch { /* Tab storage can be disabled. Official saves remain independent. */ }
  }
  function clearPractice() {
    try { sessionStorage.removeItem(practiceKey); } catch { /* Storage unavailable */ }
  }
  function begin(date) {
    if(book.attempt) return book.attempt;
    if(date!==today() || scores(date).length>=3) return;
    return Cows.start(date,scores(date).length);
  }
  function record(s) {
    // A retry never reaches the official score or progress writer.
    if(s?.practice) {
      if(s.mode==='done') clearPractice();
      else try { sessionStorage.setItem(practiceKey,JSON.stringify(s)); } catch { /* In-memory only */ }
      return;
    }
    if(!s || s.level!==scores(s.date).length || s.level>=3) return;
    if(s.mode==='done'){
      const list=book.days[s.date]??=[];
      list.push({active:s.active,bank:s.bank,score:Cows.score(s),correct:s.correct,
        answered:s.answered,spotted:s.spotted,missed:s.missed,version:s.version});
      book.attempt=null;
    } else book.attempt=s;
    persist();
  }
  function shareText(date) {
    return ['🐄 My Cows! — '+date+' UTC',...scores(date).map((s,i)=>Cows.levels[i]+': '+s.score),
      '🏆 Total: '+sum(date)+' cows','Can you beat me?'].join('\n');
  }
  async function share(date) {
    const text=shareText(date);
    if(navigator.share) {
      try { await navigator.share({text}); return ''; }
      catch(e) { if(e.name==='AbortError') return ''; }
    }
    try { await navigator.clipboard.writeText(text); return 'Results copied!'; }
    catch { return text; }
  }
  return {key,today,scores,sum,begin,retry,restorePractice,clearPractice,record,share,shareText,
    get previous(){return previous && !raw;},get attempt(){return book.attempt;},get seen(){return book.seen;},
    get offline(){return offline;},get stale(){return stale;},
    dismiss(){book.seen=true;persist();}};
})();
